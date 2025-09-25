import { GoogleGenerativeAI } from '@google/generative-ai';
import { GeneratedMiniGameContent } from './geminiService';

export class MiniGameGeminiService {
  private static instance: MiniGameGeminiService;
  private genAI: GoogleGenerativeAI;
  private apiKey: string;

  private constructor() {
    this.apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
    if (!this.apiKey) {
      console.warn('Gemini API key not found. Mini games will use fallback content.');
    }
    this.genAI = new GoogleGenerativeAI(this.apiKey);
  }

  public static getInstance(): MiniGameGeminiService {
    if (!MiniGameGeminiService.instance) {
      MiniGameGeminiService.instance = new MiniGameGeminiService();
    }
    return MiniGameGeminiService.instance;
  }

  // Fallback challenges for mini games when API quota is exceeded
  private getFallbackMiniGameContent(language: string, gameType: 'speed' | 'accuracy' | 'memory' | 'rhythm', rounds: number): GeneratedMiniGameContent | null {
    const fallbackContent: Record<string, Record<string, any>> = {
      'en': {
        'speed': {
          challenges: [
            'cat', 'dog', 'house', 'tree', 'water', 'light', 'music', 'happy', 'quick', 'bright',
            'strong', 'gentle', 'smooth', 'rough', 'sweet', 'fast', 'slow', 'high', 'low', 'new'
          ],
          instructions: 'Pronounce each word as quickly and clearly as possible.',
          tips: [
            'Focus on clear articulation',
            'Don\'t sacrifice clarity for speed',
            'Practice tongue twisters to improve speed'
          ]
        },
        'accuracy': {
          challenges: [
            'thoroughly', 'strength', 'rhythm', 'sixth', 'clothes',
            'months', 'width', 'depth', 'length', 'breath',
            'through', 'though', 'tough', 'rough', 'enough'
          ],
          instructions: 'Pronounce each word with perfect accuracy, paying attention to difficult sounds.',
          tips: [
            'Break down difficult words into syllables',
            'Practice the "th" sound by placing tongue between teeth',
            'Focus on consonant clusters like "ngth" and "ths"'
          ]
        },
        'memory': {
          challenges: [
            'red apple', 'blue sky water', 'green tree house door',
            'yellow sun bright warm day', 'purple flower garden beautiful morning',
            'orange cat sleeping peacefully under tree', 'white snow falling gently on mountain',
            'black bird singing sweetly in forest'
          ],
          instructions: 'Listen carefully and repeat the phrase exactly as you heard it.',
          tips: [
            'Break long phrases into smaller chunks',
            'Use visualization to remember the sequence',
            'Focus on the rhythm and flow of the words'
          ]
        },
        'rhythm': {
          challenges: [
            'Hello, how are you?', 'What a beautiful day!', 'I love learning languages.',
            'Practice makes perfect.', 'The quick brown fox jumps.',
            'She sells seashells by the seashore.', 'How much wood would a woodchuck chuck?'
          ],
          instructions: 'Match the rhythm and intonation pattern of each phrase.',
          tips: [
            'Pay attention to stressed and unstressed syllables',
            'Practice with a metronome to develop rhythm',
            'Listen to native speakers for natural intonation'
          ]
        }
      },
      'kn': {
        'speed': {
          challenges: [
            'ನಾವು', 'ನೀವು', 'ಅವರು', 'ಇದು', 'ಅದು', 'ಇಲ್ಲಿ', 'ಅಲ್ಲಿ', 'ಇಂದು', 'ನಾಳೆ', 'ನಿನ್ನೆ',
            'ಹೇಗೆ', 'ಏಕೆ', 'ಎಲ್ಲಿ', 'ಯಾವಾಗ', 'ಎಷ್ಟು', 'ಬಹಳ', 'ಸ್ವಲ್ಪ', 'ಅತ್ಯಂತ', 'ಪೂರ್ಣ', 'ಖಾಲಿ'
          ],
          instructions: 'ಕನ್ನಡದಲ್ಲಿ ಪ್ರತಿ ಪದವನ್ನು ವೇಗವಾಗಿ ಮತ್ತು ಸ್ಪಷ್ಟವಾಗಿ ಉಚ್ಚರಿಸಿ.',
          tips: [
            'ಸ್ಪಷ್ಟ ಉಚ್ಚಾರಣೆಗೆ ಗಮನ ಕೊಡಿ',
            'ವೇಗಕ್ಕೆ ಬದಲಾಗಿ ಸ್ಪಷ್ಟತೆಗೆ ಆದ್ಯತೆ ನೀಡಿ',
            'ವೇಗ ಸುಧಾರಿಸಲು ಜಿಹ್ವಾ ತಿರುಚುಗಳನ್ನು ಅಭ್ಯಾಸ ಮಾಡಿ'
          ]
        },
        'accuracy': {
          challenges: [
            'ವಿಶ್ವವಿದ್ಯಾನಿಲಯ', 'ಸಂವಿಧಾನ', 'ಅಧ್ಯಕ್ಷ', 'ಮಂತ್ರಿಮಂಡಲ', 'ಸಂಸತ್ತು',
            'ನ್ಯಾಯಾಲಯ', 'ಪೋಲೀಸ್', 'ಅಗ್ನಿಶಾಮಕ', 'ಆಸ್ಪತ್ರೆ', 'ವಿದ್ಯಾರ್ಥಿ'
          ],
          instructions: 'ಕನ್ನಡದಲ್ಲಿ ಪ್ರತಿ ಪದವನ್ನು ಪರಿಪೂರ್ಣ ನಿಖರತೆಯಿಂದ ಉಚ್ಚರಿಸಿ.',
          tips: [
            'ಕಷ್ಟಕರ ಪದಗಳನ್ನು ವರ್ಣಗಳಾಗಿ ವಿಭಜಿಸಿ',
            'ರೆಟ್ರೋಫ್ಲೆಕ್ಸ್ ವ್ಯಂಜನಗಳನ್ನು ಅಭ್ಯಾಸ ಮಾಡಿ',
            'ವ್ಯಂಜನ ಸಮೂಹಗಳು ಮತ್ತು ಉಚ್ಚಾರಣೆಗೆ ಗಮನ ಕೊಡಿ'
          ]
        },
        'memory': {
          challenges: [
            'ಕೆಂಪು ಹಣ್ಣು', 'ನೀಲಿ ಆಕಾಶ ನೀರು', 'ಹಸಿರು ಮರ ಮನೆ ಬಾಗಿಲು',
            'ಹಳದಿ ಸೂರ್ಯ ಪ್ರಕಾಶಮಾನ ಬೆಚ್ಚನೆಯ ದಿನ', 'ನೇರಳೆ ಹೂವು ತೋಟ ಸುಂದರ ಬೆಳಗು',
            'ಕಿತ್ತಳೆ ಬೆಕ್ಕು ಶಾಂತಿಯಿಂದ ಮರದ ಕೆಳಗೆ ಮಲಗಿದೆ'
          ],
          instructions: 'ಎಚ್ಚರಿಕೆಯಿಂದ ಕೇಳಿ ಮತ್ತು ನೀವು ಕೇಳಿದಂತೆಯೇ ನಿಖರವಾಗಿ ಪುನರಾವರ್ತಿಸಿ.',
          tips: [
            'ದೀರ್ಘ ಪದಗಳನ್ನು ಸಣ್ಣ ಭಾಗಗಳಾಗಿ ವಿಭಜಿಸಿ',
            'ಕ್ರಮವನ್ನು ನೆನಪಿಡಲು ಕಲ್ಪನೆಯನ್ನು ಬಳಸಿ',
            'ಪದಗಳ ಲಯ ಮತ್ತು ಹರಿವಿನ ಮೇಲೆ ಕೇಂದ್ರೀಕರಿಸಿ'
          ]
        },
        'rhythm': {
          challenges: [
            'ನಮಸ್ಕಾರ, ನೀವು ಹೇಗಿದ್ದೀರಿ?', 'ಇಂದು ಎಷ್ಟು ಸುಂದರವಾದ ದಿನ!',
            'ನಾನು ಭಾಷೆಗಳನ್ನು ಕಲಿಯುವುದನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ.', 'ಅಭ್ಯಾಸ ಪರಿಪೂರ್ಣತೆ ತರುತ್ತದೆ.',
            'ಅದು ಎಷ್ಟು ಸುಂದರವಾದ ಸಂಜೆ!', 'ನಾವು ಭಾಷೆಗಳನ್ನು ಕಲಿಯುವುದು ಮುಖ್ಯ.'
          ],
          instructions: 'ಪ್ರತಿ ಪದಗುಚ್ಛದ ಲಯ ಮತ್ತು ಸ್ವರಲಯದ ಮಾದರಿಯನ್ನು ಹೊಂದಿಸಿ.',
          tips: [
            'ಒತ್ತು ಮತ್ತು ಒತ್ತಿಲ್ಲದ ವರ್ಣಗಳ ಮೇಲೆ ಗಮನ ಕೊಡಿ',
            'ಲಯ ಅಭಿವೃದ್ಧಿಸಲು ಮೆಟ್ರೋನೋಮ್ನೊಂದಿಗೆ ಅಭ್ಯಾಸ ಮಾಡಿ',
            'ಸಹಜ ಸ್ವರಲಯಕ್ಕಾಗಿ ಸ್ಥಳೀಯ ಭಾಷಿಗರನ್ನು ಕೇಳಿ'
          ]
        }
      }
    };

    let languageContent = fallbackContent[language]?.[gameType];
    if (!languageContent) {
      // Fall back to English if language not available
      const englishContent = fallbackContent['en']?.[gameType];
      if (!englishContent) {
        return null;
      }
      languageContent = englishContent;
    }

    // Select random challenges based on rounds needed
    const selectedChallenges = [];
    const availableChallenges = languageContent.challenges;
    
    for (let i = 0; i < rounds; i++) {
      const randomIndex = Math.floor(Math.random() * availableChallenges.length);
      selectedChallenges.push(availableChallenges[randomIndex]);
    }

    return {
      challenges: selectedChallenges,
      instructions: languageContent.instructions,
      tips: languageContent.tips
    };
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

  async generateMiniGameContent(
    language: string,
    gameType: 'speed' | 'accuracy' | 'memory' | 'rhythm',
    rounds: number
  ): Promise<GeneratedMiniGameContent | null> {
    try {
      const languageInfo = this.getLanguageInfo(language);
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
- Generate ${rounds} pronunciation challenges appropriate for ${gameType} game
- Return a JSON object with the following structure:
{
  "challenges": ["challenge 1", "challenge 2", ...],
  "instructions": "Clear instructions for the game",
  "tips": ["tip 1", "tip 2", "tip 3"]
}

For ${gameType} games:
- speed: Short, common words (1-2 syllables) that can be pronounced quickly
- accuracy: Challenging words with difficult sounds or consonant clusters
- memory: Phrases of increasing length (2-8 words) to test memory
- rhythm: Phrases with clear rhythm patterns and natural intonation

Focus on sounds and patterns that are challenging for learners of ${languageInfo.name}.
Provide practical pronunciation tips specific to ${languageInfo.name}.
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
      console.error('Error generating mini-game content:', error);
      console.log('Falling back to predefined mini-game content...');
      
      // Try to get fallback content
      const fallbackContent = this.getFallbackMiniGameContent(language, gameType, rounds);
      if (fallbackContent) {
        console.log('Using fallback mini-game content for', gameType, 'in', language);
        return fallbackContent;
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
