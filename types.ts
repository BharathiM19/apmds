export interface Language {
  code: string;
  name: string;
}

export interface WordAnalysis {
  word: string;
  isCorrect: boolean;
  feedback: string;
  phoneticSpelling: string;
  confidence?: number;
  stress?: {
    pattern?: string; // e.g., "ˈre.cord" vs "reˈcord"
    isStressCorrect?: boolean;
    feedback?: string;
  };
  phonemes?: Array<{
    symbol: string; // IPA symbol
    isCorrect: boolean;
    feedback?: string;
    confidence?: number; // 0-100
  }>;
}

export interface AnalysisResult {
  transcribedText: string;
  score: number;
  overallFeedback: string;
  wordAnalysis: WordAnalysis[];
  sentence: string;
  timestamp: string;
  languageCode: string;
  referenceText?: string;
  referenceIPA?: string;
  prosody?: {
    speechRateWpm?: number;
    pitchAvg?: number;
    pitchVariance?: number;
  };
}

// Duolingo-inspired features
export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  progress?: number;
  target?: number;
}

// Adaptive Learning features
export interface AdaptivePracticeSession {
  id: string;
  userId: string;
  practiceSetId: string;
  languageCode: string;
  startTime: string;
  endTime?: string;
  results: AnalysisResult[];
  mistakesIdentified: string[];
  improvementAreas: string[];
  nextRecommendation: 'continue' | 'review' | 'advance';
}

export interface DailyGoal {
  date: string;
  target: number;
  completed: number;
  achieved: boolean;
}

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastPracticeDate: string;
  streakFreezeUsed: boolean;
}

export interface XPData {
  totalXP: number;
  dailyXP: number;
  weeklyXP: number;
  level: number;
  xpToNextLevel: number;
}

export interface PracticeSession {
  id: string;
  languageCode: string;
  sentencesCompleted: number;
  averageScore: number;
  xpEarned: number;
  duration: number; // in seconds
  timestamp: string;
  achievements: string[]; // achievement IDs unlocked in this session
}

export interface UserStats {
  totalSessions: number;
  totalSentences: number;
  averageScore: number;
  timeSpent: number; // total time in seconds
  favoriteLanguage: string;
  languageStats: Record<string, {
    sessions: number;
    sentences: number;
    averageScore: number;
    timeSpent: number;
    level: number;
  }>;
}

// Enhanced Feature Types for Roadmap Integration

// Daily Challenge System
export interface DailyChallenge {
  id: string;
  date: Date;
  type: 'word' | 'phrase' | 'tongue-twister' | 'speed' | 'phoneme-drill';
  content: string;
  targetLanguage: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  xpReward: number;
  timeLimit?: number;
  completed: boolean;
  progress: number;
  description: string;
  targetText: string;
  audioExample?: string;
}

// Enhanced Phoneme Analysis
export interface PhonemeAnalysis {
  phoneme: string;
  accuracy: number;
  position: number;
  feedback: string;
  correctSound: string;
  userSound: string;
  difficulty: number;
  improvementTip: string;
}

// Error Heatmap Data
export interface ErrorHeatmap {
  phoneme: string;
  errorFrequency: number;
  commonMistakes: string[];
  improvementTips: string[];
  heatmapData: number[][];
  userSpecificErrors: number;
  lastUpdated: Date;
}

// Session Replay System
export interface SessionReplay {
  sessionId: string;
  userId: string;
  audioUrl: string;
  transcript: string;
  analysisData: PhonemeAnalysis[];
  improvements: string[];
  nextSteps: string[];
  timestamp: Date;
  duration: number;
  overallScore: number;
  targetText: string;
}

// Enhanced Achievement System
export interface EnhancedAchievement extends Achievement {
  category: 'practice' | 'streak' | 'score' | 'milestone' | 'social';
  requirements: {
    type: string;
    value: number;
    current?: number;
  };
  xpReward: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlockedAt?: Date;
}

// Mini-Games
export interface MiniGame {
  id: string;
  name: string;
  description: string;
  type: 'speed' | 'accuracy' | 'memory' | 'rhythm';
  difficulty: number;
  xpReward: number;
  bestScore?: number;
  timesPlayed: number;
  icon: string;
  instructions: string;
}

export interface GameResults {
  score: number;
  accuracy: number;
  correctAnswers: number;
  totalAnswers: number;
  timeSpent: number;
  mistakes: Array<{
    word: string;
    expected: string;
    actual: string;
    phoneme?: string;
  }>;
  xpEarned: number;
}

// Peer Feedback System
export interface PeerFeedback {
  id: string;
  sessionId: string;
  reviewerId: string;
  reviewerName: string;
  rating: number;
  comments: string;
  helpfulVotes: number;
  timestamp: Date;
  audioTimestamp?: number;
  tags: string[];
  isHelpful?: boolean;
}

// Study Buddy Matching
export interface StudyBuddy {
  userId: string;
  displayName: string;
  targetLanguage: string;
  skillLevel: number;
  practiceTime: string;
  goals: string[];
  compatibility: number;
  avatar?: string;
  isOnline: boolean;
  lastActive: Date;
  timezone: string;
}

// Enhanced User Profile
export interface EnhancedUserStats extends UserStats {
  currentStreak: number;
  longestStreak: number;
  totalXP: number;
  currentLevel: number;
  xpToNextLevel: number;
  achievementsUnlocked: number;
  weeklyProgress: number[];
  strongPhonemes: string[];
  weakPhonemes: string[];
  improvementRate: number;
  lastPracticeDate: Date;
}

// Notification System
export interface AppNotification {
  id: string;
  type: 'practice_reminder' | 'achievement' | 'streak_warning' | 'peer_feedback' | 'challenge_available';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
  data?: any;
  priority: 'low' | 'medium' | 'high';
}

// Quick Practice Widget
export interface QuickPractice {
  type: 'word-of-the-day' | 'phoneme-drill' | 'speed-round';
  content: string;
  duration: number;
  xpReward: number;
  targetLanguage: string;
  difficulty: number;
}
