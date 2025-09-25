import { GoogleGenerativeAI } from '@google/generative-ai';
import { GeneratedChallenge } from './geminiService';

export class DailyChallengeGeminiService {
  private static instance: DailyChallengeGeminiService;
  private genAI: GoogleGenerativeAI;
  private apiKey: string;

  private constructor() {
    this.apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
    if (!this.apiKey) {
      console.warn('Gemini API key not found. Daily challenges will use fallback content.');
    }
    this.genAI = new GoogleGenerativeAI(this.apiKey);
  }

  public static getInstance(): DailyChallengeGeminiService {
    if (!DailyChallengeGeminiService.instance) {
      DailyChallengeGeminiService.instance = new DailyChallengeGeminiService();
    }
    return DailyChallengeGeminiService.instance;
  }

  // Fallback challenges for when API quota is exceeded
  private getFallbackChallenge(language: string, difficulty: 'easy' | 'medium' | 'hard'): GeneratedChallenge | null {
    const fallbackChallenges: Record<string, Record<string, GeneratedChallenge[]>> = {
      'en': {
        'easy': [
          {
            word: "Hello",
            phonetic: "/həˈloʊ/",
            difficulty: "easy",
            tips: [
              "The 'h' sound should be pronounced softly",
              "The 'e' is pronounced like 'uh'",
              "The 'llo' sounds like 'low'"
            ],
            commonMistakes: ["Skipping the 'h' sound", "Pronouncing it as 'heh-LOW'"]
          },
          {
            word: "Thank you",
            phonetic: "/θæŋk juː/",
            difficulty: "easy",
            tips: [
              "The 'th' sound is made by placing tongue between teeth",
              "'Thank' rhymes with 'bank'",
              "Stress the first syllable"
            ],
            commonMistakes: ["Pronouncing 'th' as 'f' or 's'", "Adding extra syllables"]
          }
        ],
        'medium': [
          {
            word: "Pronunciation",
            phonetic: "/prəˌnʌnsiˈeɪʃən/",
            difficulty: "medium",
            tips: [
              "Break it into syllables: pro-nun-ci-a-tion",
              "The 'ci' sounds like 'sh'",
              "Stress is on the third syllable"
            ],
            commonMistakes: ["Pronouncing 'ci' as 'ki'", "Wrong stress placement"]
          },
          {
            word: "Comfortable",
            phonetic: "/ˈkʌmfərtəbəl/",
            difficulty: "medium",
            tips: [
              "The 'or' is often silent in fast speech",
              "Sounds like 'comf-tuh-bul'",
              "Stress the first syllable"
            ],
            commonMistakes: ["Pronouncing all syllables clearly", "Over-emphasizing 'or'"]
          }
        ],
        'hard': [
          {
            word: "Worcestershire",
            phonetic: "/ˈwʊstərʃər/",
            difficulty: "hard",
            tips: [
              "Pronounced 'WUSS-ter-sher'",
              "The 'shire' is silent",
              "Very fast pronunciation"
            ],
            commonMistakes: ["Trying to pronounce every letter", "Saying 'wor-ces-ter-shire'"]
          },
          {
            word: "Sixth",
            phonetic: "/sɪksθ/",
            difficulty: "hard",
            tips: [
              "The 'xth' combination is tricky",
              "Ends with 'th' sound",
              "Practice the 'ksθ' sound combination"
            ],
            commonMistakes: ["Adding extra syllables", "Mispronouncing the 'th' ending"]
          }
        ]
      },
      'kn': {
        'easy': [
          {
            word: "ನಮಸ್ಕಾರ",
            phonetic: "/nəməskɑːr/",
            difficulty: "easy",
            tips: [
              "Stress on the first syllable",
              "The 'ನ' sound is like 'na' in 'narrow'",
              "Practice the retroflex sounds"
            ],
            commonMistakes: ["Not pronouncing retroflex consonants", "Wrong stress placement"]
          },
          {
            word: "ಧನ್ಯವಾದ",
            phonetic: "/dʰənjəvɑːd/",
            difficulty: "easy",
            tips: [
              "The 'ಧ' is aspirated 'dh' sound",
              "Stress on the second syllable",
              "Practice aspirated consonants"
            ],
            commonMistakes: ["Not aspirating consonants", "Wrong syllable stress"]
          }
        ],
        'medium': [
          {
            word: "ವಿಶ್ವವಿದ್ಯಾನಿಲಯ",
            phonetic: "/viʃvəvidjɑːnijə/",
            difficulty: "medium",
            tips: [
              "Break into syllables: ವಿ-ಶ್ವ-ವಿ-ದ್ಯಾ-ನಿ-ಲಯ",
              "Practice the 'ಶ್ವ' consonant cluster",
              "Stress on the fourth syllable"
            ],
            commonMistakes: ["Not pronouncing consonant clusters", "Wrong stress pattern"]
          }
        ],
        'hard': [
          {
            word: "ಸಂವಿಧಾನ",
            phonetic: "/səmvɪdʰɑːn/",
            difficulty: "hard",
            tips: [
              "The 'ಂ' is anusvara (nasal sound)",
              "Practice nasal consonants",
              "Complex syllable structure"
            ],
            commonMistakes: ["Not pronouncing nasal sounds", "Syllable division errors"]
          }
        ]
      }
    };

    // First try to get challenge for the specific language
    let challenges = fallbackChallenges[language]?.[difficulty];
    
    // If not available, fall back to English as a universal fallback
    if (!challenges || challenges.length === 0) {
      challenges = fallbackChallenges['en']?.[difficulty];
    }
    
    if (!challenges || challenges.length === 0) {
      return null;
    }

    // Return a random challenge from the available ones
    const randomIndex = Math.floor(Math.random() * challenges.length);
    const selectedChallenge = challenges[randomIndex];
    
    // If we're using English fallback for a non-English language, add a note
    if (language !== 'en' && challenges === fallbackChallenges['en']?.[difficulty]) {
      selectedChallenge.fallbackNote = `Using English challenge as fallback for ${language}`;
    }
    
    return selectedChallenge;
  }

  private async generateContent(prompt: string, maxRetries: number = 3): Promise<string> {
    if (!this.apiKey) {
      throw new Error('Gemini API key not configured');
    }

    const model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-pro-latest' });
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
      } catch (error: any) {
        console.error(`Error on attempt ${attempt}:`, error);
        
        if (attempt === maxRetries) {
          throw new Error(`Gemini API Error after ${maxRetries} attempts: ${error.message}`);
        }
        
        // Check if it's a rate limit error
        if (error.message?.includes('429') || error.message?.includes('quota')) {
          const retryDelay = Math.min(1000 * Math.pow(2, attempt), 30000); // Exponential backoff, max 30s
          console.log(`Rate limit hit. Retrying in ${retryDelay/1000} seconds...`);
          await new Promise(resolve => setTimeout(resolve, retryDelay));
        } else {
          // For other errors, wait a bit before retrying
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      }
    }
    
    throw new Error('Unexpected error in generateContent');
  }

  async generateDailyChallenge(language: string, difficulty: 'easy' | 'medium' | 'hard'): Promise<GeneratedChallenge | null> {
    try {
      const languageInfo = this.getLanguageInfo(language);
      if (!languageInfo) {
        throw new Error(`Unsupported language: ${language}`);
      }

      const prompt = `Generate a pronunciation challenge for learning ${languageInfo.name} (${languageInfo.nativeName}).

Requirements:
- Difficulty level: ${difficulty}
- Return a JSON object with the following structure:
{
  "word": "challenging word or phrase in ${languageInfo.nativeName}",
  "phonetic": "IPA phonetic transcription",
  "difficulty": "${difficulty}",
  "tips": ["tip 1", "tip 2", "tip 3"],
  "commonMistakes": ["mistake 1", "mistake 2"]
}

For ${difficulty} difficulty:
- easy: Common everyday words with 1-2 syllables
- medium: Moderately complex words with 3-4 syllables or tricky sounds
- hard: Complex words, tongue twisters, or words with difficult sound combinations

Focus on sounds that are typically challenging for English speakers learning ${languageInfo.name}.
Provide practical pronunciation tips and common mistakes to avoid.
Return only valid JSON, no additional text.`;

      const text = await this.generateContent(prompt);

      // Clean the response to extract JSON
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No valid JSON found in response');
      }

      const challengeData = JSON.parse(jsonMatch[0]);
      return challengeData as GeneratedChallenge;
    } catch (error) {
      console.error('Error generating daily challenge:', error);
      console.log('Falling back to predefined challenges...');
      
      // Try to get a fallback challenge
      const fallbackChallenge = this.getFallbackChallenge(language, difficulty);
      if (fallbackChallenge) {
        console.log('Using fallback challenge:', fallbackChallenge.word);
        return fallbackChallenge;
      }
      
      return null;
    }
  }

  private getLanguageInfo(code: string) {
    const languages = [
      { code: 'en', name: 'English', nativeName: 'English' },
      { code: 'es', name: 'Spanish', nativeName: 'Español' },
      { code: 'fr', name: 'French', nativeName: 'Français' },
      { code: 'de', name: 'German', nativeName: 'Deutsch' },
      { code: 'it', name: 'Italian', nativeName: 'Italiano' },
      { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
      { code: 'ru', name: 'Russian', nativeName: 'Русский' },
      { code: 'ja', name: 'Japanese', nativeName: '日本語' },
      { code: 'ko', name: 'Korean', nativeName: '한국어' },
      { code: 'zh', name: 'Chinese', nativeName: '中文' },
      { code: 'ar', name: 'Arabic', nativeName: 'العربية' },
      { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
      { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
      { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
      { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
      { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം' },
      { code: 'bn', name: 'Bengali', nativeName: 'বাংলা' },
      { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી' },
      { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
      { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ' },
      { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ' },
      { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া' },
      { code: 'ne', name: 'Nepali', nativeName: 'नेपाली' },
      { code: 'si', name: 'Sinhala', nativeName: 'සිංහල' },
      { code: 'my', name: 'Burmese', nativeName: 'မြန်မာ' },
      { code: 'th', name: 'Thai', nativeName: 'ไทย' },
      { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt' },
      { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia' },
      { code: 'ms', name: 'Malay', nativeName: 'Bahasa Melayu' },
      { code: 'tl', name: 'Filipino', nativeName: 'Filipino' }
    ];

    return languages.find(lang => lang.code === code);
  }
}
