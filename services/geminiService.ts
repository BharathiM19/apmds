
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from '../types';

if (!import.meta.env.VITE_GEMINI_API_KEY) {
  throw new Error("VITE_GEMINI_API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    transcribedText: {
        type: Type.STRING,
        description: "A plain text transcription of the user's speech from the audio. Transcribe as accurately as possible."
    },
    score: {
      type: Type.INTEGER,
      description: "An overall pronunciation score from 0 to 100, where 100 is perfect. Base this on the clarity, accuracy, and flow of the speech in the provided audio."
    },
    overallFeedback: {
      type: Type.STRING,
      description: "A brief, encouraging summary of the user's performance (1-2 sentences) in the SAME LANGUAGE as the speech being analyzed, highlighting strengths and key areas for improvement."
    },
    wordAnalysis: {
      type: Type.ARRAY,
      description: "An analysis for each word in the transcribed text.",
      items: {
        type: Type.OBJECT,
        properties: {
          word: {
            type: Type.STRING,
            description: "The word from the transcribed text."
          },
          isCorrect: {
            type: Type.BOOLEAN,
            description: "A boolean indicating if the word was pronounced clearly and accurately for a native speaker. Mark as false for unclear speech or mispronunciation."
          },
          feedback: {
            type: Type.STRING,
            description: "A short, helpful tip in the SAME LANGUAGE as the speech being analyzed if the word was mispronounced, or an empty string if correct."
          },
          phoneticSpelling: {
            type: Type.STRING,
            description: "The International Phonetic Alphabet (IPA) spelling for this word (e.g., /həˈloʊ/). Provide this for all words."
          }
        },
        required: ["word", "isCorrect", "feedback", "phoneticSpelling"]
      }
    }
  },
  required: ["transcribedText", "score", "overallFeedback", "wordAnalysis"]
};

// Helper to convert Blob to base64
const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64data = reader.result as string;
      // remove the data URL prefix: 'data:audio/webm;base64,'
      resolve(base64data.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(blob);
  });
};


export const analyzePronunciation = async (
  audioBlob: Blob,
  language: string
): Promise<Omit<AnalysisResult, 'sentence' | 'timestamp' | 'languageCode'>> => {
  
  // Language-specific instructions for feedback
  const getLanguageInstructions = (lang: string) => {
    const languageMap: Record<string, { name: string; feedbackLang: string; script?: string }> = {
      'en-US': { name: 'English', feedbackLang: 'English' },
      'es-ES': { name: 'Spanish', feedbackLang: 'Spanish' },
      'hi-IN': { name: 'Hindi', feedbackLang: 'Hindi', script: 'Devanagari' },
      'kn-IN': { name: 'Kannada', feedbackLang: 'Kannada', script: 'Kannada' },
      'ta-IN': { name: 'Tamil', feedbackLang: 'Tamil', script: 'Tamil' },
      'fr-FR': { name: 'French', feedbackLang: 'French' }
    };
    
    return languageMap[lang] || { name: 'English', feedbackLang: 'English' };
  };

  const langInfo = getLanguageInstructions(language);
  
  const prompt = `
    You are an expert pronunciation coach. Your task is to analyze a user's speech from an audio recording.

    **Language Context:** The user is practicing ${langInfo.name} pronunciation.
    **Important:** Provide ALL feedback and analysis in ${langInfo.feedbackLang}. This includes:
    - overallFeedback: Write in ${langInfo.feedbackLang}
    - feedback for each word: Write in ${langInfo.feedbackLang}
    ${langInfo.script ? `- Use ${langInfo.script} script for ${langInfo.name} text` : ''}

    **Methodology:**
    1.  **Transcribe:** Listen to the audio and transcribe the user's speech in the original language (${langInfo.name}).
    2.  **Analyze Pronunciation:** For ${langInfo.name}, analyze the transcribed text. Evaluate each word for phonetic accuracy, clarity, and natural flow.
    3.  **Provide Feedback:** Generate feedback in ${langInfo.feedbackLang} language.

    **Instructions:**
    - The 'transcribedText' field must contain your accurate transcription of the audio in ${langInfo.name}.
    - The 'wordAnalysis' array should correspond to the words in your transcription.
    - For each word, determine if it was pronounced clearly and correctly ('isCorrect'). 
    - Provide specific feedback for any mispronounced words IN ${langInfo.feedbackLang}.
    - The 'overallFeedback' should be written IN ${langInfo.feedbackLang}.
    - If the audio is silent or unintelligible, 'transcribedText' should be empty, score should be 0, and 'wordAnalysis' should be an empty array.
    
    **Example for Kannada:**
    - overallFeedback: "ನಿಮ್ಮ ಉಚ್ಚಾರಣೆ ಚೆನ್ನಾಗಿದೆ. ಕೆಲವು ಅಕ್ಷರಗಳನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಹೇಳಬೇಕು."
    - word feedback: "ಈ ಪದದ ಉಚ್ಚಾರಣೆಯಲ್ಲಿ ಸುಧಾರಣೆ ಬೇಕು"
  `;
  
  try {
    const audioBase64 = await blobToBase64(audioBlob);

    const audioPart = {
      inlineData: {
        mimeType: audioBlob.type,
        data: audioBase64,
      },
    };

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{
        parts: [
          { text: prompt },
          audioPart
        ]
      }],
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
      },
    });

    const jsonText = response.text.trim();
    // The response can sometimes be wrapped in markdown, so we clean it.
    const cleanedJsonText = jsonText.replace(/^```json\n?/, '').replace(/```$/, '');
    const result = JSON.parse(cleanedJsonText) as Omit<AnalysisResult, 'sentence' | 'timestamp' | 'languageCode'>;
    return result;

  } catch (error) {
    console.error("Error analyzing pronunciation with Gemini:", error);
    throw new Error("Failed to get analysis from AI service.");
  }
};
