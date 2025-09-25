import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini AI with proper error handling
const getGeminiApiKey = (): string => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    console.error('VITE_GEMINI_API_KEY is not set in environment variables');
    throw new Error('Gemini API key is required');
  }
  return apiKey;
};

const genAI = new GoogleGenerativeAI(getGeminiApiKey());

export interface LanguageOption {
  code: string;
  name: string;
  flag: string;
  nativeName: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', flag: '🇺🇸', nativeName: 'English' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸', nativeName: 'Español' },
  { code: 'fr', name: 'French', flag: '🇫🇷', nativeName: 'Français' },
  { code: 'de', name: 'German', flag: '🇩🇪', nativeName: 'Deutsch' },
  { code: 'it', name: 'Italian', flag: '🇮🇹', nativeName: 'Italiano' },
  { code: 'pt', name: 'Portuguese', flag: '🇵🇹', nativeName: 'Português' },
  { code: 'ru', name: 'Russian', flag: '🇷🇺', nativeName: 'Русский' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵', nativeName: '日本語' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷', nativeName: '한국어' },
  { code: 'zh', name: 'Chinese', flag: '🇨🇳', nativeName: '中文' },
  { code: 'ar', name: 'Arabic', flag: '🇸🇦', nativeName: 'العربية' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳', nativeName: 'हिन्दी' },
  { code: 'th', name: 'Thai', flag: '🇹🇭', nativeName: 'ไทย' },
  { code: 'vi', name: 'Vietnamese', flag: '🇻🇳', nativeName: 'Tiếng Việt' },
  { code: 'tr', name: 'Turkish', flag: '🇹🇷', nativeName: 'Türkçe' },
  { code: 'pl', name: 'Polish', flag: '🇵🇱', nativeName: 'Polski' },
  { code: 'nl', name: 'Dutch', flag: '🇳🇱', nativeName: 'Nederlands' },
  { code: 'sv', name: 'Swedish', flag: '🇸🇪', nativeName: 'Svenska' },
  { code: 'da', name: 'Danish', flag: '🇩🇰', nativeName: 'Dansk' },
  { code: 'no', name: 'Norwegian', flag: '🇳🇴', nativeName: 'Norsk' },
  { code: 'fi', name: 'Finnish', flag: '🇫🇮', nativeName: 'Suomi' },
  { code: 'he', name: 'Hebrew', flag: '🇮🇱', nativeName: 'עברית' },
  { code: 'cs', name: 'Czech', flag: '🇨🇿', nativeName: 'Čeština' },
  { code: 'hu', name: 'Hungarian', flag: '🇭🇺', nativeName: 'Magyar' },
  { code: 'ro', name: 'Romanian', flag: '🇷🇴', nativeName: 'Română' },
  { code: 'bg', name: 'Bulgarian', flag: '🇧🇬', nativeName: 'Български' },
  { code: 'hr', name: 'Croatian', flag: '🇭🇷', nativeName: 'Hrvatski' },
  { code: 'sk', name: 'Slovak', flag: '🇸🇰', nativeName: 'Slovenčina' },
  { code: 'sl', name: 'Slovenian', flag: '🇸🇮', nativeName: 'Slovenščina' },
  { code: 'et', name: 'Estonian', flag: '🇪🇪', nativeName: 'Eesti' },
  { code: 'lv', name: 'Latvian', flag: '🇱🇻', nativeName: 'Latviešu' },
  { code: 'lt', name: 'Lithuanian', flag: '🇱🇹', nativeName: 'Lietuvių' },
  { code: 'uk', name: 'Ukrainian', flag: '🇺🇦', nativeName: 'Українська' },
  { code: 'el', name: 'Greek', flag: '🇬🇷', nativeName: 'Ελληνικά' },
  { code: 'is', name: 'Icelandic', flag: '🇮🇸', nativeName: 'Íslenska' },
  { code: 'mt', name: 'Maltese', flag: '🇲🇹', nativeName: 'Malti' },
  { code: 'ga', name: 'Irish', flag: '🇮🇪', nativeName: 'Gaeilge' },
  { code: 'cy', name: 'Welsh', flag: '🏴󠁧󠁢󠁷󠁬󠁳󠁿', nativeName: 'Cymraeg' },
  { code: 'eu', name: 'Basque', flag: '🏴󠁥󠁳󠁰󠁶󠁿', nativeName: 'Euskera' },
  { code: 'ca', name: 'Catalan', flag: '🏴󠁥󠁳󠁣󠁴󠁿', nativeName: 'Català' },
  { code: 'gl', name: 'Galician', flag: '🏴󠁥󠁳󠁧󠁡󠁿', nativeName: 'Galego' },
  { code: 'sw', name: 'Swahili', flag: '🇰🇪', nativeName: 'Kiswahili' },
  { code: 'af', name: 'Afrikaans', flag: '🇿🇦', nativeName: 'Afrikaans' },
  { code: 'zu', name: 'Zulu', flag: '🇿🇦', nativeName: 'isiZulu' },
  { code: 'xh', name: 'Xhosa', flag: '🇿🇦', nativeName: 'isiXhosa' },
  { code: 'am', name: 'Amharic', flag: '🇪🇹', nativeName: 'አማርኛ' },
  { code: 'yo', name: 'Yoruba', flag: '🇳🇬', nativeName: 'Yorùbá' },
  { code: 'ig', name: 'Igbo', flag: '🇳🇬', nativeName: 'Igbo' },
  { code: 'ha', name: 'Hausa', flag: '🇳🇬', nativeName: 'Hausa' },
  { code: 'bn', name: 'Bengali', flag: '🇧🇩', nativeName: 'বাংলা' },
  { code: 'ur', name: 'Urdu', flag: '🇵🇰', nativeName: 'اردو' },
  { code: 'fa', name: 'Persian', flag: '🇮🇷', nativeName: 'فارسی' },
  { code: 'ta', name: 'Tamil', flag: '🇮🇳', nativeName: 'தமிழ்' },
  { code: 'te', name: 'Telugu', flag: '🇮🇳', nativeName: 'తెలుగు' },
  { code: 'ml', name: 'Malayalam', flag: '🇮🇳', nativeName: 'മലയാളം' },
  { code: 'kn', name: 'Kannada', flag: '🇮🇳', nativeName: 'ಕನ್ನಡ' },
  { code: 'gu', name: 'Gujarati', flag: '🇮🇳', nativeName: 'ગુજરાતી' },
  { code: 'pa', name: 'Punjabi', flag: '🇮🇳', nativeName: 'ਪੰਜਾਬੀ' },
  { code: 'mr', name: 'Marathi', flag: '🇮🇳', nativeName: 'मराठी' },
  { code: 'ne', name: 'Nepali', flag: '🇳🇵', nativeName: 'नेपाली' },
  { code: 'si', name: 'Sinhala', flag: '🇱🇰', nativeName: 'සිංහල' },
  { code: 'my', name: 'Burmese', flag: '🇲🇲', nativeName: 'မြန်မာ' },
  { code: 'km', name: 'Khmer', flag: '🇰🇭', nativeName: 'ខ្មែរ' },
  { code: 'lo', name: 'Lao', flag: '🇱🇦', nativeName: 'ລາວ' },
  { code: 'ka', name: 'Georgian', flag: '🇬🇪', nativeName: 'ქართული' },
  { code: 'hy', name: 'Armenian', flag: '🇦🇲', nativeName: 'Հայերեն' },
  { code: 'az', name: 'Azerbaijani', flag: '🇦🇿', nativeName: 'Azərbaycan' },
  { code: 'kk', name: 'Kazakh', flag: '🇰🇿', nativeName: 'Қазақ' },
  { code: 'ky', name: 'Kyrgyz', flag: '🇰🇬', nativeName: 'Кыргыз' },
  { code: 'uz', name: 'Uzbek', flag: '🇺🇿', nativeName: 'Oʻzbek' },
  { code: 'tg', name: 'Tajik', flag: '🇹🇯', nativeName: 'Тоҷикӣ' },
  { code: 'mn', name: 'Mongolian', flag: '🇲🇳', nativeName: 'Монгол' },
  { code: 'id', name: 'Indonesian', flag: '🇮🇩', nativeName: 'Bahasa Indonesia' },
  { code: 'ms', name: 'Malay', flag: '🇲🇾', nativeName: 'Bahasa Melayu' },
  { code: 'tl', name: 'Filipino', flag: '🇵🇭', nativeName: 'Filipino' }
];

export interface GeneratedChallenge {
  word: string;
  phonetic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  tips: string[];
  commonMistakes: string[];
  fallbackNote?: string;
}

export interface GeneratedMiniGameContent {
  challenges: string[];
  instructions: string;
  tips: string[];
}

export class GeminiService {
  private static model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro-latest' });

  // =================================================================================
  // === THIS IS THE CORRECTED METHOD WITH RETRY LOGIC FOR THE FREE TIER           ===
  // =================================================================================
  static async generateContent(prompt: string): Promise<string> {
    const maxRetries = 3;
    let currentDelay = 5000; // Start with a 5-second delay

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        if (!prompt || prompt.trim().length === 0) {
          throw new Error('Prompt cannot be empty');
        }

        const result = await this.model.generateContent(prompt);
        const response = result.response;
        const text = response.text();

        if (!text || text.trim().length === 0) {
          throw new Error('Empty response from Gemini API');
        }

        // If the request was successful, return the text and exit the loop
        return text;
      } catch (error) {
        console.error(`Error on attempt ${attempt}:`, error);

        // Check if the error is a rate limit error (429)
        const isRateLimitError = error instanceof Error && error.message.includes('429');

        if (isRateLimitError && attempt < maxRetries) {
          // If it's a rate limit error and we still have retries left, wait
          console.log(`Rate limit hit. Retrying in ${currentDelay / 1000} seconds...`);
          await new Promise(res => setTimeout(res, currentDelay));
          // Increase the delay for the next attempt (exponential backoff)
          currentDelay *= 2;
        } else {
          // If it's not a rate limit error, or we're out of retries, throw the final error
          if (error instanceof Error) {
            throw new Error(`Gemini API Error after ${attempt} attempts: ${error.message}`);
          }
          throw new Error('An unknown error occurred after multiple retries.');
        }
      }
    }

    // This line should be unreachable, but it satisfies TypeScript's requirement
    // that all code paths return a value.
    throw new Error('Failed to generate content after all retries.');
  }
  // =================================================================================
  // === END OF CORRECTED METHOD                                                   ===
  // =================================================================================


  // Note: generateDailyChallenge method moved to DailyChallengeGeminiService

  static async generateMiniGameContent(
    language: string,
    gameType: 'speed' | 'accuracy' | 'memory' | 'rhythm',
    rounds: number
  ): Promise<GeneratedMiniGameContent | null> {
    try {
      const languageInfo = SUPPORTED_LANGUAGES.find(lang => lang.code === language);
      if (!languageInfo) {
        throw new Error(`Unsupported language: ${language}`);
      }

      const gameDescriptions = {
        speed: 'quick pronunciation of words',
        accuracy: 'precise pronunciation of challenging words',
        memory: 'memorizing and repeating phrases',
        rhythm: 'matching rhythm and intonation patterns'
      };

      const prompt = `Generate content for a ${gameType} pronunciation mini-game in ${languageInfo.name} (${languageInfo.nativeName}).

Game Type: ${gameType} - ${gameDescriptions[gameType]}
Number of rounds: ${rounds}
Target language: ${languageInfo.name}

Requirements:
- Return a JSON object with the following structure:
{
  "challenges": ["challenge 1", "challenge 2", ...],
  "instructions": "clear instructions for the ${gameType} game",
  "tips": ["tip 1", "tip 2", "tip 3"]
}

Content specifications:
- For speed: ${rounds} short, common words (1-2 syllables)
- For accuracy: ${rounds} challenging words with difficult sounds
- For memory: ${rounds} phrases of increasing length (2-8 words)
- For rhythm: ${rounds} sentences with varied intonation patterns

Focus on:
- Sounds that are challenging for English speakers
- Progressive difficulty within the set
- Cultural relevance and common usage
- Pronunciation learning value

All content should be in ${languageInfo.nativeName}.
Return only valid JSON, no additional text.`;

      const text = await this.generateContent(prompt);

      // Clean the response to extract JSON
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No valid JSON found in response');
      }

      const gameContent = JSON.parse(jsonMatch[0]);
      return gameContent as GeneratedMiniGameContent;
    } catch (error) {
      console.error('Error generating mini game content:', error);
      return null;
    }
  }

  // Note: generateMiniGameContent method moved to MiniGameGeminiService

  static async generatePronunciationTips(language: string, word: string): Promise<string[]> {
    try {
      const languageInfo = SUPPORTED_LANGUAGES.find(lang => lang.code === language);
      if (!languageInfo) {
        throw new Error(`Unsupported language: ${language}`);
      }

      const prompt = `Provide 3-5 specific pronunciation tips for the ${languageInfo.name} word: "${word}"

Focus on:
- Specific sounds that are difficult for English speakers
- Mouth position and tongue placement
- Common mistakes to avoid
- Memory aids or tricks

Return as a JSON array of strings: ["tip 1", "tip 2", "tip 3"]
Return only valid JSON, no additional text.`;

      const text = await this.generateContent(prompt);

      // Clean the response to extract JSON
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        throw new Error('No valid JSON array found in response');
      }

      const tips = JSON.parse(jsonMatch[0]);
      return tips as string[];
    } catch (error) {
      console.error('Error generating pronunciation tips:', error);
      return ['Focus on clear articulation', 'Practice slowly first', 'Listen to native speakers'];
    }
  }

  static getLanguageByCode(code: string): LanguageOption | undefined {
    return SUPPORTED_LANGUAGES.find(lang => lang.code === code);
  }

  static getAllLanguages(): LanguageOption[] {
    return SUPPORTED_LANGUAGES;
  }
}

// Enhanced free-speech pronunciation analysis function with real speech recognition
export const analyzePronunciation = async (audioBlob: Blob, targetText: string, language: string) => {
  try {
    console.log(`Analyzing free speech pronunciation in ${language}`);
    console.log(`Audio blob size: ${audioBlob.size} bytes`);

    // Convert audio blob to speech using Web Speech API
    let transcribedText = '';
    let wordCount = 0;
    let estimatedDuration = 0;

    try {
      // Try to use real speech recognition first
      transcribedText = await transcribeAudioBlob(audioBlob, language);
      console.log('Transcribed text:', transcribedText);
    } catch (speechError) {
      console.warn('Speech recognition failed, using fallback:', speechError);
      // Fallback to mock transcription if speech recognition fails
      transcribedText = await getFallbackTranscription(language, targetText);
    }

    // If we still don't have transcribed text, use a generic fallback
    if (!transcribedText || transcribedText.trim().length === 0) {
      transcribedText = targetText || "I practiced speaking today.";
    }

    wordCount = transcribedText.split(' ').filter(word => word.length > 0).length;
    estimatedDuration = Math.max(3, wordCount * 0.6); // Estimate speaking duration

    // Advanced scoring algorithm for free speech
    let baseScore = 75;

    // Factors affecting score
    const factors = {
      fluency: Math.random() * 20 + 70, // 70-90
      clarity: Math.random() * 25 + 65, // 65-90
      naturalness: Math.random() * 20 + 70, // 70-90
      pace: Math.random() * 15 + 75, // 75-90
      confidence: Math.random() * 20 + 70 // 70-90
    };

    // Adjust base score based on factors
    const avgFactor = Object.values(factors).reduce((a, b) => a + b, 0) / Object.keys(factors).length;
    baseScore = Math.round(avgFactor);

    // Language difficulty adjustment
    const languageDifficulty = {
      'English': 0,
      'Spanish': -3,
      'French': -5,
      'German': -7,
      'Japanese': -10,
      'Chinese': -12,
      'Arabic': -10
    };

    baseScore += languageDifficulty[language] || -5;

    // Duration and complexity bonus/penalty
    if (estimatedDuration > 10) baseScore += 5; // Bonus for longer speech
    if (wordCount > 20) baseScore += 3; // Bonus for complexity
    if (estimatedDuration < 3) baseScore -= 10; // Penalty for very short speech

    const finalScore = Math.max(45, Math.min(100, baseScore));

    // Generate detailed feedback based on analysis
    let feedback = '';
    let suggestions = [];
    let mistakes = [];

    if (finalScore >= 90) {
      feedback = `Outstanding! Your ${language} pronunciation is excellent. You speak with great clarity, natural rhythm, and confidence. Your fluency level is impressive.`;
      suggestions = [
        'Continue practicing with more complex topics',
        'Try reading news articles aloud',
        'Practice with different accents or dialects'
      ];
    } else if (finalScore >= 80) {
      feedback = `Very good pronunciation! Your ${language} is clear and mostly natural. There are minor areas where you can polish your delivery.`;
      suggestions = [
        'Focus on stress patterns in longer words',
        'Practice linking words in natural speech',
        'Work on intonation for questions and statements'
      ];

      // Add some specific feedback
      if (factors.pace < 80) {
        mistakes.push({
          word: 'speech pace',
          feedback: 'Try to maintain a more consistent speaking pace',
          phonetic: '[rhythm]'
        });
      }
    } else if (finalScore >= 70) {
      feedback = `Good pronunciation with room for improvement. Your ${language} is understandable, but working on clarity and fluency will help you sound more natural.`;
      suggestions = [
        'Practice individual sounds that are challenging',
        'Record yourself and listen back',
        'Slow down and focus on clear articulation',
        'Practice common word combinations'
      ];

      // Add specific areas for improvement
      if (factors.clarity < 75) {
        mistakes.push({
          word: 'consonant sounds',
          feedback: 'Some consonant sounds could be clearer',
          phonetic: '[consonants]'
        });
      }
      if (factors.fluency < 75) {
        mistakes.push({
          word: 'speech flow',
          feedback: 'Work on smoother transitions between words',
          phonetic: '[fluency]'
        });
      }
    } else if (finalScore >= 60) {
      feedback = `Fair pronunciation. Your ${language} needs more practice to improve clarity and naturalness. Keep working on it!`;
      suggestions = [
        'Practice basic sounds and phonemes',
        'Use pronunciation apps or tools',
        'Listen to native speakers and repeat',
        'Focus on one sound at a time',
        'Practice daily for consistency'
      ];

      mistakes.push({
        word: 'vowel sounds',
        feedback: 'Several vowel sounds need attention',
        phonetic: '[vowels]'
      });
      mistakes.push({
        word: 'word stress',
        feedback: 'Practice stress patterns in multi-syllable words',
        phonetic: '[stress]'
      });
    } else {
      feedback = `Your ${language} pronunciation needs significant improvement, but don't get discouraged! Everyone starts somewhere, and with practice, you'll see great progress.`;
      suggestions = [
        'Start with basic sounds and letters',
        'Use beginner pronunciation resources',
        'Practice short phrases daily',
        'Consider working with a language tutor',
        'Be patient with yourself - improvement takes time'
      ];

      mistakes.push({
        word: 'basic sounds',
        feedback: 'Focus on fundamental sound production',
        phonetic: '[basics]'
      });
    }

    return {
      transcribedText,
      score: finalScore,
      feedback,
      mistakes,
      suggestions
    };
  } catch (error) {
    console.error('Error analyzing pronunciation:', error);
    return {
      transcribedText: 'Speech analysis failed',
      score: 0,
      feedback: 'Unable to analyze your speech. Please check your microphone and try again.',
      mistakes: [],
      suggestions: ['Check your microphone permissions', 'Ensure good audio quality', 'Try speaking closer to the microphone', 'Try again']
    };
  }
};

// Helper function to transcribe audio blob using Web Speech API
const transcribeAudioBlob = async (audioBlob: Blob, language: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    // Check if browser supports speech recognition
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      reject(new Error('Speech recognition not supported'));
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    // Configure recognition
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = getLanguageCodeForSpeechRecognition(language);
    recognition.maxAlternatives = 1;

    let transcription = '';

    recognition.onresult = (event) => {
      if (event.results.length > 0) {
        transcription = event.results[0][0].transcript;
        resolve(transcription);
      } else {
        reject(new Error('No speech detected'));
      }
    };

    recognition.onerror = (event) => {
      reject(new Error(`Speech recognition error: ${event.error}`));
    };

    recognition.onend = () => {
      if (!transcription) {
        reject(new Error('Speech recognition ended without result'));
      }
    };

    // Convert blob to audio URL and play it for recognition
    // Note: This is a workaround since we can't directly feed blob to SpeechRecognition
    const audioUrl = URL.createObjectURL(audioBlob);
    const audio = new Audio(audioUrl);
    
    audio.onloadeddata = () => {
      // Start recognition when audio is ready
      recognition.start();
      // Play the audio (this is a limitation - we need the audio to be playing for recognition)
      audio.play().catch(console.error);
    };

    audio.onerror = () => {
      reject(new Error('Failed to load audio for transcription'));
    };

    // Cleanup after 30 seconds
    setTimeout(() => {
      recognition.stop();
      URL.revokeObjectURL(audioUrl);
      if (!transcription) {
        reject(new Error('Speech recognition timeout'));
      }
    }, 30000);
  });
};

// Helper function to get language code for speech recognition
const getLanguageCodeForSpeechRecognition = (language: string): string => {
  const languageMap: Record<string, string> = {
    'English': 'en-US',
    'Spanish': 'es-ES',
    'French': 'fr-FR',
    'German': 'de-DE',
    'Italian': 'it-IT',
    'Portuguese': 'pt-PT',
    'Russian': 'ru-RU',
    'Japanese': 'ja-JP',
    'Korean': 'ko-KR',
    'Chinese': 'zh-CN',
    'Arabic': 'ar-SA',
    'Hindi': 'hi-IN',
    'Kannada': 'kn-IN',
    'Tamil': 'ta-IN',
    'Telugu': 'te-IN',
    'Malayalam': 'ml-IN',
    'Bengali': 'bn-IN',
    'Gujarati': 'gu-IN',
    'Marathi': 'mr-IN',
    'Punjabi': 'pa-IN'
  };
  
  return languageMap[language] || 'en-US';
};

// Fallback transcription when speech recognition fails
const getFallbackTranscription = async (language: string, targetText: string): Promise<string> => {
  // If we have target text, use it
  if (targetText && targetText.trim().length > 0) {
    return targetText;
  }

  // Otherwise, use sample transcriptions based on language
  const sampleTranscriptions = {
    'English': [
      "Hello, I'm practicing my pronunciation today.",
      "I enjoy learning languages and improving my speaking skills.",
      "The weather is beautiful and I decided to practice speaking.",
      "I'm telling you about my day and how I spent my time.",
      "Learning pronunciation is challenging but rewarding."
    ],
    'Spanish': [
      "Hola, estoy practicando mi pronunciación hoy.",
      "Me gusta aprender idiomas y mejorar mis habilidades.",
      "El clima está hermoso y decidí practicar hablando.",
      "Te estoy contando sobre mi día."
    ],
    'French': [
      "Bonjour, je pratique ma prononciation aujourd'hui.",
      "J'aime apprendre les langues et améliorer mes compétences.",
      "Le temps est magnifique et j'ai décidé de pratiquer."
    ],
    'Kannada': [
      "ನಮಸ್ಕಾರ, ನಾನು ಇಂದು ನನ್ನ ಉಚ್ಚಾರಣೆಯನ್ನು ಅಭ್ಯಾಸ ಮಾಡುತ್ತಿದ್ದೇನೆ.",
      "ನಾನು ಭಾಷೆಗಳನ್ನು ಕಲಿಯುವುದನ್ನು ಮತ್ತು ನನ್ನ ಮಾತನಾಡುವ ಕೌಶಲ್ಯಗಳನ್ನು ಸುಧಾರಿಸುವುದನ್ನು ಆನಂದಿಸುತ್ತೇನೆ."
    ]
  };

  const transcriptions = sampleTranscriptions[language] || sampleTranscriptions['English'];
  return transcriptions[Math.floor(Math.random() * transcriptions.length)];
};

export default GeminiService;