export interface Language {
  code: string;
  name: string;
}

export interface WordAnalysis {
  word: string;
  isCorrect: boolean;
  feedback: string;
  phoneticSpelling: string;
}

export interface AnalysisResult {
  transcribedText: string;
  score: number;
  overallFeedback: string;
  wordAnalysis: WordAnalysis[];
  sentence: string;
  timestamp: string;
  languageCode: string;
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
