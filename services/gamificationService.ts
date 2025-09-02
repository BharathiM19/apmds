import { 
  doc, 
  updateDoc, 
  arrayUnion, 
  getDoc 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Achievement, XPData, StreakData, DailyGoal, PracticeSession } from '../types';
import { getUserProfile } from './userService';

// XP calculation based on performance
export const calculateXP = (score: number, sentenceLength: number): number => {
  const baseXP = 10;
  const scoreMultiplier = score / 100;
  const lengthBonus = Math.min(sentenceLength / 10, 2); // Max 2x bonus for long sentences
  
  return Math.round(baseXP * scoreMultiplier * lengthBonus);
};

// Level calculation (similar to Duolingo)
export const calculateLevel = (totalXP: number): { level: number; xpToNextLevel: number } => {
  // Level formula: each level requires more XP (100, 200, 300, 400, etc.)
  let level = 1;
  let xpRequired = 0;
  let nextLevelXP = 100;
  
  while (totalXP >= xpRequired + nextLevelXP) {
    xpRequired += nextLevelXP;
    level++;
    nextLevelXP = level * 100; // Each level requires level * 100 XP
  }
  
  const xpToNextLevel = (xpRequired + nextLevelXP) - totalXP;
  return { level, xpToNextLevel };
};

// Predefined achievements
export const ACHIEVEMENTS: Record<string, Omit<Achievement, 'unlockedAt'>> = {
  // Practice milestones
  'first_practice': {
    id: 'first_practice',
    title: 'First Steps',
    description: 'Complete your first practice session',
    icon: '👶'
  },
  'dedicated_learner': {
    id: 'dedicated_learner',
    title: 'Dedicated Learner',
    description: 'Complete 10 practice sessions',
    icon: '📚'
  },
  'practice_master': {
    id: 'practice_master',
    title: 'Practice Master',
    description: 'Complete 50 practice sessions',
    icon: '🎯'
  },
  'pronunciation_expert': {
    id: 'pronunciation_expert',
    title: 'Pronunciation Expert',
    description: 'Complete 100 practice sessions',
    icon: '🏆'
  },
  
  // Streak achievements
  'three_day_streak': {
    id: 'three_day_streak',
    title: 'Getting Started',
    description: 'Practice for 3 days in a row',
    icon: '🔥'
  },
  'week_warrior': {
    id: 'week_warrior',
    title: 'Week Warrior',
    description: 'Practice for 7 days in a row',
    icon: '⚡'
  },
  'monthly_master': {
    id: 'monthly_master',
    title: 'Monthly Master',
    description: 'Practice for 30 days in a row',
    icon: '👑'
  },
  
  // Score achievements
  'perfect_score': {
    id: 'perfect_score',
    title: 'Perfect!',
    description: 'Get a perfect score (100%)',
    icon: '💯'
  },
  'high_achiever': {
    id: 'high_achiever',
    title: 'High Achiever',
    description: 'Get 90%+ score 10 times',
    icon: '⭐'
  },
  
  // Language achievements
  'polyglot_beginner': {
    id: 'polyglot_beginner',
    title: 'Polyglot Beginner',
    description: 'Practice in 3 different languages',
    icon: '🌍'
  },
  'polyglot_master': {
    id: 'polyglot_master',
    title: 'Polyglot Master',
    description: 'Practice in all 6 languages',
    icon: '🌎'
  },
  
  // XP achievements
  'xp_collector': {
    id: 'xp_collector',
    title: 'XP Collector',
    description: 'Earn 1000 total XP',
    icon: '💎'
  },
  'xp_master': {
    id: 'xp_master',
    title: 'XP Master',
    description: 'Earn 5000 total XP',
    icon: '💰'
  },
  
  // Daily goal achievements
  'goal_crusher': {
    id: 'goal_crusher',
    title: 'Goal Crusher',
    description: 'Complete daily goal 7 days in a row',
    icon: '🎪'
  }
};

// Update user XP and check for level up
export const updateUserXP = async (uid: string, xpEarned: number): Promise<{ leveledUp: boolean; newLevel?: number }> => {
  const userRef = doc(db, 'users', uid);
  const userProfile = await getUserProfile(uid);
  
  if (!userProfile) return { leveledUp: false };
  
  const newTotalXP = userProfile.xpData.totalXP + xpEarned;
  const newDailyXP = userProfile.xpData.dailyXP + xpEarned;
  const newWeeklyXP = userProfile.xpData.weeklyXP + xpEarned;
  
  const { level: newLevel, xpToNextLevel } = calculateLevel(newTotalXP);
  const leveledUp = newLevel > userProfile.xpData.level;
  
  const updatedXPData: XPData = {
    totalXP: newTotalXP,
    dailyXP: newDailyXP,
    weeklyXP: newWeeklyXP,
    level: newLevel,
    xpToNextLevel
  };
  
  await updateDoc(userRef, {
    xpData: updatedXPData
  });
  
  return { leveledUp, newLevel: leveledUp ? newLevel : undefined };
};

// Update streak data
export const updateStreak = async (uid: string): Promise<{ streakIncreased: boolean; newStreak: number }> => {
  const userRef = doc(db, 'users', uid);
  const userProfile = await getUserProfile(uid);
  
  if (!userProfile) return { streakIncreased: false, newStreak: 0 };
  
  const today = new Date().toDateString();
  const lastPracticeDate = userProfile.streakData.lastPracticeDate ? 
    new Date(userProfile.streakData.lastPracticeDate).toDateString() : '';
  
  let newStreak = userProfile.streakData.currentStreak;
  let streakIncreased = false;
  
  if (lastPracticeDate !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (lastPracticeDate === yesterday.toDateString()) {
      // Continuing streak
      newStreak += 1;
      streakIncreased = true;
    } else if (lastPracticeDate === '') {
      // First practice
      newStreak = 1;
      streakIncreased = true;
    } else {
      // Streak broken
      newStreak = 1;
    }
    
    const updatedStreakData: StreakData = {
      currentStreak: newStreak,
      longestStreak: Math.max(newStreak, userProfile.streakData.longestStreak),
      lastPracticeDate: new Date().toISOString(),
      streakFreezeUsed: false
    };
    
    await updateDoc(userRef, {
      streakData: updatedStreakData
    });
  }
  
  return { streakIncreased, newStreak };
};

// Update daily goal progress
export const updateDailyGoal = async (uid: string, xpEarned: number): Promise<{ goalCompleted: boolean }> => {
  const userRef = doc(db, 'users', uid);
  const userProfile = await getUserProfile(uid);
  
  if (!userProfile) return { goalCompleted: false };
  
  const today = new Date().toISOString().split('T')[0];
  const todayGoal = userProfile.dailyGoals.find(goal => goal.date === today);
  
  if (todayGoal) {
    const newCompleted = todayGoal.completed + xpEarned;
    const goalCompleted = !todayGoal.achieved && newCompleted >= todayGoal.target;
    
    // Update the specific daily goal
    const updatedGoals = userProfile.dailyGoals.map(goal => 
      goal.date === today 
        ? { ...goal, completed: newCompleted, achieved: newCompleted >= goal.target }
        : goal
    );
    
    await updateDoc(userRef, {
      dailyGoals: updatedGoals
    });
    
    return { goalCompleted };
  } else {
    // Create today's goal
    const newGoal: DailyGoal = {
      date: today,
      target: userProfile.preferences.dailyGoalXP,
      completed: xpEarned,
      achieved: xpEarned >= userProfile.preferences.dailyGoalXP
    };
    
    await updateDoc(userRef, {
      dailyGoals: arrayUnion(newGoal)
    });
    
    return { goalCompleted: newGoal.achieved };
  }
};

// Check and award achievements
export const checkAchievements = async (
  uid: string, 
  sessionData: {
    score: number;
    languageCode: string;
    totalSessions: number;
    totalXP: number;
    currentStreak: number;
    languagesUsed: string[];
    perfectScores: number;
    highScores: number;
  }
): Promise<Achievement[]> => {
  const userRef = doc(db, 'users', uid);
  const userProfile = await getUserProfile(uid);
  
  if (!userProfile) return [];
  
  const newAchievements: Achievement[] = [];
  const existingAchievementIds = userProfile.achievements.map(a => a.id);
  
  // Check each achievement
  const checks = [
    // Practice milestones
    { condition: sessionData.totalSessions === 1, id: 'first_practice' },
    { condition: sessionData.totalSessions === 10, id: 'dedicated_learner' },
    { condition: sessionData.totalSessions === 50, id: 'practice_master' },
    { condition: sessionData.totalSessions === 100, id: 'pronunciation_expert' },
    
    // Streak achievements
    { condition: sessionData.currentStreak === 3, id: 'three_day_streak' },
    { condition: sessionData.currentStreak === 7, id: 'week_warrior' },
    { condition: sessionData.currentStreak === 30, id: 'monthly_master' },
    
    // Score achievements
    { condition: sessionData.score === 100, id: 'perfect_score' },
    { condition: sessionData.highScores >= 10, id: 'high_achiever' },
    
    // Language achievements
    { condition: sessionData.languagesUsed.length >= 3, id: 'polyglot_beginner' },
    { condition: sessionData.languagesUsed.length >= 6, id: 'polyglot_master' },
    
    // XP achievements
    { condition: sessionData.totalXP >= 1000, id: 'xp_collector' },
    { condition: sessionData.totalXP >= 5000, id: 'xp_master' }
  ];
  
  for (const check of checks) {
    if (check.condition && !existingAchievementIds.includes(check.id)) {
      const achievement: Achievement = {
        ...ACHIEVEMENTS[check.id],
        unlockedAt: new Date().toISOString()
      };
      newAchievements.push(achievement);
    }
  }
  
  if (newAchievements.length > 0) {
    await updateDoc(userRef, {
      achievements: arrayUnion(...newAchievements)
    });
  }
  
  return newAchievements;
};

// Complete practice session with all gamification updates
export const completePracticeSession = async (
  uid: string,
  sessionData: {
    languageCode: string;
    sentencesCompleted: number;
    averageScore: number;
    duration: number;
    results: any[];
  }
): Promise<{
  xpEarned: number;
  leveledUp: boolean;
  newLevel?: number;
  streakIncreased: boolean;
  newStreak: number;
  goalCompleted: boolean;
  newAchievements: Achievement[];
}> => {
  // Calculate XP
  const xpEarned = sessionData.results.reduce((total, result) => {
    return total + calculateXP(result.score, result.sentence.length);
  }, 0);
  
  // Update XP and check level up
  const { leveledUp, newLevel } = await updateUserXP(uid, xpEarned);
  
  // Update streak
  const { streakIncreased, newStreak } = await updateStreak(uid);
  
  // Update daily goal
  const { goalCompleted } = await updateDailyGoal(uid, xpEarned);
  
  // Get user data for achievement checking
  const userProfile = await getUserProfile(uid);
  if (!userProfile) {
    return {
      xpEarned,
      leveledUp,
      newLevel,
      streakIncreased,
      newStreak,
      goalCompleted,
      newAchievements: []
    };
  }
  
  // Prepare data for achievement checking
  const languagesUsed = [...new Set([
    ...userProfile.practiceHistory.map(p => p.languageCode),
    sessionData.languageCode
  ])];
  
  const perfectScores = userProfile.practiceHistory.filter(p => p.score === 100).length + 
    (sessionData.averageScore === 100 ? 1 : 0);
  
  const highScores = userProfile.practiceHistory.filter(p => p.score >= 90).length + 
    (sessionData.averageScore >= 90 ? 1 : 0);
  
  // Check achievements
  const newAchievements = await checkAchievements(uid, {
    score: sessionData.averageScore,
    languageCode: sessionData.languageCode,
    totalSessions: userProfile.userStats.totalSessions + 1,
    totalXP: userProfile.xpData.totalXP + xpEarned,
    currentStreak: newStreak,
    languagesUsed,
    perfectScores,
    highScores
  });
  
  return {
    xpEarned,
    leveledUp,
    newLevel,
    streakIncreased,
    newStreak,
    goalCompleted,
    newAchievements
  };
};