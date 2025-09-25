import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  onSnapshot, 
  increment,
  arrayUnion,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { 
  DailyChallenge, 
  ErrorHeatmap, 
  EnhancedAchievement, 
  MiniGame, 
  AppNotification,
  SessionReplay,
  UserProfile
} from '../types';

// User Analytics Data Interface
export interface UserAnalytics {
  userId: string;
  totalSessions: number;
  totalPracticeTime: number; // in minutes
  averageScore: number;
  currentStreak: number;
  longestStreak: number;
  totalXP: number;
  level: number;
  languagesStudied: string[];
  weakPhonemes: string[];
  strongPhonemes: string[];
  dailyChallengesCompleted: number;
  miniGamesPlayed: number;
  achievementsUnlocked: string[];
  lastActiveDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Game Session Result Interface
export interface GameSessionResult {
  sessionId: string;
  userId: string;
  gameType: 'daily-challenge' | 'mini-game' | 'practice';
  gameId: string;
  language: string;
  startTime: Date;
  endTime: Date;
  duration: number; // in seconds
  score: number;
  accuracy: number;
  correctAnswers: number;
  totalAnswers: number;
  mistakes: Array<{
    word: string;
    expected: string;
    actual: string;
    phoneme?: string;
  }>;
  xpEarned: number;
  achievements?: string[];
}

// Language Configuration Interface
export interface LanguageConfig {
  code: string;
  name: string;
  flag: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  phonemes: string[];
  commonWords: string[];
  challenges: {
    words: string[];
    phrases: string[];
    tongueTwisters: string[];
  };
}

// Firebase Collections
const COLLECTIONS = {
  USERS: 'users',
  USER_ANALYTICS: 'userAnalytics',
  DAILY_CHALLENGES: 'dailyChallenges',
  MINI_GAMES: 'miniGames',
  GAME_SESSIONS: 'gameSessions',
  ACHIEVEMENTS: 'achievements',
  NOTIFICATIONS: 'notifications',
  ERROR_ANALYTICS: 'errorAnalytics',
  LANGUAGES: 'languages'
};

// User Analytics Service
export class UserAnalyticsService {
  static async getUserAnalytics(userId: string): Promise<UserAnalytics | null> {
    try {
      const docRef = doc(db, COLLECTIONS.USER_ANALYTICS, userId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        return {
          ...data,
          lastActiveDate: data.lastActiveDate?.toDate(),
          createdAt: data.createdAt?.toDate(),
          updatedAt: data.updatedAt?.toDate()
        } as UserAnalytics;
      }
      
      // Create initial analytics if doesn't exist
      const initialAnalytics: UserAnalytics = {
        userId,
        totalSessions: 0,
        totalPracticeTime: 0,
        averageScore: 0,
        currentStreak: 0,
        longestStreak: 0,
        totalXP: 0,
        level: 1,
        languagesStudied: [],
        weakPhonemes: [],
        strongPhonemes: [],
        dailyChallengesCompleted: 0,
        miniGamesPlayed: 0,
        achievementsUnlocked: [],
        lastActiveDate: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      await setDoc(docRef, {
        ...initialAnalytics,
        lastActiveDate: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      return initialAnalytics;
    } catch (error) {
      console.error('Error fetching user analytics:', error);
      return null;
    }
  }

  static async updateUserAnalytics(userId: string, updates: Partial<UserAnalytics>): Promise<boolean> {
    try {
      const docRef = doc(db, COLLECTIONS.USER_ANALYTICS, userId);
      await updateDoc(docRef, {
        ...updates,
        updatedAt: serverTimestamp()
      });
      return true;
    } catch (error) {
      console.error('Error updating user analytics:', error);
      return false;
    }
  }

  static subscribeToUserAnalytics(userId: string, callback: (analytics: UserAnalytics | null) => void) {
    const docRef = doc(db, COLLECTIONS.USER_ANALYTICS, userId);
    return onSnapshot(docRef, (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        callback({
          ...data,
          lastActiveDate: data.lastActiveDate?.toDate(),
          createdAt: data.createdAt?.toDate(),
          updatedAt: data.updatedAt?.toDate()
        } as UserAnalytics);
      } else {
        callback(null);
      }
    });
  }
}

// Game Session Service
export class GameSessionService {
  static async recordGameSession(sessionResult: GameSessionResult): Promise<boolean> {
    try {
      const sessionRef = doc(db, COLLECTIONS.GAME_SESSIONS, sessionResult.sessionId);
      await setDoc(sessionRef, {
        ...sessionResult,
        startTime: Timestamp.fromDate(sessionResult.startTime),
        endTime: Timestamp.fromDate(sessionResult.endTime),
        createdAt: serverTimestamp()
      });

      // Update user analytics
      await this.updateAnalyticsFromSession(sessionResult);
      
      return true;
    } catch (error) {
      console.error('Error recording game session:', error);
      return false;
    }
  }

  private static async updateAnalyticsFromSession(session: GameSessionResult): Promise<void> {
    const userId = session.userId;
    const analytics = await UserAnalyticsService.getUserAnalytics(userId);
    
    if (!analytics) return;

    const updates: Partial<UserAnalytics> = {
      totalSessions: analytics.totalSessions + 1,
      totalPracticeTime: analytics.totalPracticeTime + Math.round(session.duration / 60),
      totalXP: analytics.totalXP + session.xpEarned,
      averageScore: Math.round(((analytics.averageScore * analytics.totalSessions) + session.score) / (analytics.totalSessions + 1)),
      lastActiveDate: new Date()
    };

    // Update language studied
    if (!analytics.languagesStudied.includes(session.language)) {
      updates.languagesStudied = [...analytics.languagesStudied, session.language];
    }

    // Update game-specific counters
    if (session.gameType === 'daily-challenge') {
      updates.dailyChallengesCompleted = analytics.dailyChallengesCompleted + 1;
    } else if (session.gameType === 'mini-game') {
      updates.miniGamesPlayed = analytics.miniGamesPlayed + 1;
    }

    // Calculate level based on XP (every 1000 XP = 1 level)
    updates.level = Math.floor((analytics.totalXP + session.xpEarned) / 1000) + 1;

    // Update streak
    const today = new Date().toDateString();
    const lastActive = analytics.lastActiveDate.toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    
    if (lastActive === today) {
      // Already practiced today, keep streak
      updates.currentStreak = analytics.currentStreak;
    } else if (lastActive === yesterday) {
      // Practiced yesterday, increment streak
      updates.currentStreak = analytics.currentStreak + 1;
      updates.longestStreak = Math.max(analytics.longestStreak, updates.currentStreak);
    } else {
      // Streak broken, reset to 1
      updates.currentStreak = 1;
    }

    await UserAnalyticsService.updateUserAnalytics(userId, updates);
  }

  static async getUserGameSessions(userId: string, limitCount: number = 10): Promise<GameSessionResult[]> {
    try {
      const q = query(
        collection(db, COLLECTIONS.GAME_SESSIONS),
        where('userId', '==', userId),
        orderBy('endTime', 'desc'),
        limit(limitCount)
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          ...data,
          startTime: data.startTime.toDate(),
          endTime: data.endTime.toDate()
        } as GameSessionResult;
      });
    } catch (error) {
      console.error('Error fetching game sessions:', error);
      return [];
    }
  }
}

// Daily Challenge Service
export class FirebaseDailyChallengeService {
  static async getTodaysChallenge(userId: string, language: string): Promise<DailyChallenge | null> {
    try {
      const today = new Date().toISOString().split('T')[0];
      const challengeId = `${userId}-${today}-${language}`;
      
      const docRef = doc(db, COLLECTIONS.DAILY_CHALLENGES, challengeId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        return {
          ...data,
          date: data.date.toDate()
        } as DailyChallenge;
      }
      
      // Generate new challenge
      const newChallenge = await this.generateDailyChallenge(userId, language);
      if (newChallenge) {
        await setDoc(docRef, {
          ...newChallenge,
          date: Timestamp.fromDate(newChallenge.date),
          createdAt: serverTimestamp()
        });
      }
      
      return newChallenge;
    } catch (error) {
      console.error('Error fetching daily challenge:', error);
      return null;
    }
  }

  private static async generateDailyChallenge(userId: string, language: string): Promise<DailyChallenge | null> {
    try {
      const languageConfig = await LanguageService.getLanguageConfig(language);
      if (!languageConfig) return null;

      const today = new Date().toISOString().split('T')[0];
      const challengeTypes = ['word', 'phrase', 'tongue-twister'] as const;
      const difficulties = ['easy', 'medium', 'hard'] as const;
      
      // Use date as seed for consistent daily challenges
      const seed = new Date().getDate();
      const type = challengeTypes[seed % challengeTypes.length];
      const difficulty = difficulties[seed % difficulties.length];
      
      let content = '';
      let xpReward = 25;
      
      switch (type) {
        case 'word':
          content = languageConfig.challenges.words[seed % languageConfig.challenges.words.length];
          xpReward = 25;
          break;
        case 'phrase':
          content = languageConfig.challenges.phrases[seed % languageConfig.challenges.phrases.length];
          xpReward = 35;
          break;
        case 'tongue-twister':
          content = languageConfig.challenges.tongueTwisters[seed % languageConfig.challenges.tongueTwisters.length];
          xpReward = 50;
          break;
      }

      return {
        id: `${userId}-${today}-${language}`,
        date: new Date(),
        type,
        content,
        targetLanguage: languageConfig.name,
        difficulty,
        xpReward,
        timeLimit: type === 'tongue-twister' ? 90 : 60,
        completed: false,
        progress: 0,
        description: `Master this ${difficulty} ${type} in ${languageConfig.name}!`,
        targetText: content,
        audioExample: `/audio/${language}/${type}/${content.replace(/\s+/g, '_').toLowerCase()}.mp3`
      };
    } catch (error) {
      console.error('Error generating daily challenge:', error);
      return null;
    }
  }

  static async completeChallenge(challengeId: string, score: number): Promise<boolean> {
    try {
      const docRef = doc(db, COLLECTIONS.DAILY_CHALLENGES, challengeId);
      await updateDoc(docRef, {
        completed: true,
        progress: 100,
        completedAt: serverTimestamp(),
        finalScore: score
      });
      return true;
    } catch (error) {
      console.error('Error completing challenge:', error);
      return false;
    }
  }
}

// Language Service
export class LanguageService {
  static async getAvailableLanguages(): Promise<LanguageConfig[]> {
    try {
      const querySnapshot = await getDocs(collection(db, COLLECTIONS.LANGUAGES));
      return querySnapshot.docs.map(doc => doc.data() as LanguageConfig);
    } catch (error) {
      console.error('Error fetching languages:', error);
      return this.getDefaultLanguages();
    }
  }

  static async getLanguageConfig(languageCode: string): Promise<LanguageConfig | null> {
    try {
      const docRef = doc(db, COLLECTIONS.LANGUAGES, languageCode);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return docSnap.data() as LanguageConfig;
      }
      
      // Return default if not found
      const defaultLanguages = this.getDefaultLanguages();
      return defaultLanguages.find(lang => lang.code === languageCode) || null;
    } catch (error) {
      console.error('Error fetching language config:', error);
      return null;
    }
  }

  private static getDefaultLanguages(): LanguageConfig[] {
    return [
      {
        code: 'en-US',
        name: 'English (US)',
        flag: '🇺🇸',
        difficulty: 'beginner',
        phonemes: ['θ', 'ð', 'r', 'l', 'w', 'v', 'f', 'ʃ', 'ʒ', 'tʃ', 'dʒ', 'ŋ'],
        commonWords: ['hello', 'world', 'pronunciation', 'practice', 'language', 'learning'],
        challenges: {
          words: ['pronunciation', 'thoroughly', 'strength', 'rhythm', 'sixth'],
          phrases: ['The quick brown fox', 'She sells seashells', 'How much wood would'],
          tongueTwisters: [
            'She sells seashells by the seashore',
            'Peter Piper picked a peck of pickled peppers',
            'How much wood would a woodchuck chuck'
          ]
        }
      },
      {
        code: 'en-GB',
        name: 'English (UK)',
        flag: '🇬🇧',
        difficulty: 'intermediate',
        phonemes: ['θ', 'ð', 'r', 'l', 'w', 'v', 'f', 'ʃ', 'ʒ', 'tʃ', 'dʒ', 'ŋ'],
        commonWords: ['colour', 'favour', 'centre', 'theatre', 'realise', 'organise'],
        challenges: {
          words: ['aluminium', 'schedule', 'privacy', 'controversy', 'laboratory'],
          phrases: ['Mind the gap', 'Bob\'s your uncle', 'It\'s raining cats and dogs'],
          tongueTwisters: [
            'Red lorry, yellow lorry',
            'Unique New York',
            'The sixth sick sheik\'s sixth sheep\'s sick'
          ]
        }
      },
      {
        code: 'es',
        name: 'Spanish',
        flag: '🇪🇸',
        difficulty: 'intermediate',
        phonemes: ['r', 'rr', 'ñ', 'j', 'x', 'θ', 'β', 'ð', 'ɣ'],
        commonWords: ['hola', 'mundo', 'pronunciación', 'práctica', 'idioma', 'aprender'],
        challenges: {
          words: ['rápidamente', 'extraordinario', 'pronunciación', 'desarrollar', 'tranquilidad'],
          phrases: ['Buenos días', 'Mucho gusto', 'Por favor y gracias'],
          tongueTwisters: [
            'Tres tristes tigres tragaban trigo',
            'El perro de San Roque no tiene rabo',
            'Pablito clavó un clavito'
          ]
        }
      },
      {
        code: 'fr',
        name: 'French',
        flag: '🇫🇷',
        difficulty: 'advanced',
        phonemes: ['r', 'y', 'ø', 'œ', 'ɛ̃', 'ɑ̃', 'ɔ̃', 'ɲ', 'ʃ', 'ʒ'],
        commonWords: ['bonjour', 'monde', 'prononciation', 'pratique', 'langue', 'apprendre'],
        challenges: {
          words: ['extraordinaire', 'développement', 'prononciation', 'tranquillité', 'philosophie'],
          phrases: ['Bonjour tout le monde', 'Comment allez-vous', 'Je vous en prie'],
          tongueTwisters: [
            'Les chaussettes de l\'archiduchesse',
            'Un chasseur sachant chasser',
            'Panier piano, panier piano'
          ]
        }
      }
    ];
  }

  static async initializeDefaultLanguages(): Promise<void> {
    try {
      const defaultLanguages = this.getDefaultLanguages();
      const batch = [];
      
      for (const language of defaultLanguages) {
        const docRef = doc(db, COLLECTIONS.LANGUAGES, language.code);
        batch.push(setDoc(docRef, language));
      }
      
      await Promise.all(batch);
      console.log('Default languages initialized');
    } catch (error) {
      console.error('Error initializing default languages:', error);
    }
  }
}

// Error Analytics Service
export class ErrorAnalyticsService {
  static async getUserErrorAnalytics(userId: string): Promise<ErrorHeatmap[]> {
    try {
      const q = query(
        collection(db, COLLECTIONS.ERROR_ANALYTICS),
        where('userId', '==', userId),
        orderBy('errorFrequency', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          ...data,
          lastUpdated: data.lastUpdated.toDate()
        } as ErrorHeatmap;
      });
    } catch (error) {
      console.error('Error fetching error analytics:', error);
      return [];
    }
  }

  static async updateErrorAnalytics(userId: string, mistakes: Array<{ phoneme?: string; word: string }>): Promise<void> {
    try {
      const phonemeErrors = mistakes.filter(m => m.phoneme);
      
      for (const mistake of phonemeErrors) {
        if (!mistake.phoneme) continue;
        
        const docId = `${userId}-${mistake.phoneme}`;
        const docRef = doc(db, COLLECTIONS.ERROR_ANALYTICS, docId);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          await updateDoc(docRef, {
            userSpecificErrors: increment(1),
            lastUpdated: serverTimestamp()
          });
        } else {
          // Create new error analytics entry
          const errorData: Partial<ErrorHeatmap> = {
            phoneme: mistake.phoneme,
            errorFrequency: 1,
            userSpecificErrors: 1,
            commonMistakes: [`Error with word: ${mistake.word}`],
            improvementTips: [`Practice ${mistake.phoneme} sound more`],
            heatmapData: [[1]],
            lastUpdated: new Date()
          };
          
          await setDoc(docRef, {
            ...errorData,
            userId,
            lastUpdated: serverTimestamp()
          });
        }
      }
    } catch (error) {
      console.error('Error updating error analytics:', error);
    }
  }
}

// Initialize default data
export const initializeFirebaseData = async (): Promise<void> => {
  try {
    await LanguageService.initializeDefaultLanguages();
    console.log('Firebase data initialized successfully');
  } catch (error) {
    console.error('Error initializing Firebase data:', error);
  }
};