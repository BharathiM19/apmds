import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  arrayUnion, 
  arrayRemove,
  query,
  where,
  orderBy,
  limit,
  getDocs
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { AnalysisResult } from '../types';

import { 
  AnalysisResult, 
  Achievement, 
  DailyGoal, 
  StreakData, 
  XPData, 
  PracticeSession, 
  UserStats 
} from '../types';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  createdAt: string;
  lastLoginAt: string;
  
  // Practice data
  practiceHistory: AnalysisResult[];
  practiceSessions: PracticeSession[];
  favoriteLanguages: string[];
  
  // Duolingo-inspired features
  xpData: XPData;
  streakData: StreakData;
  achievements: Achievement[];
  dailyGoals: DailyGoal[];
  userStats: UserStats;
  
  // Legacy fields (for backward compatibility)
  totalPracticeSessions: number;
  streakDays: number;
  lastPracticeDate: string;
  
  preferences: {
    theme: 'light' | 'dark';
    notifications: boolean;
    autoPlay: boolean;
    dailyGoalXP: number;
    soundEffects: boolean;
  };
}

export const createUserProfile = async (user: any): Promise<void> => {
  try {
    console.log('Creating/updating user profile for:', user.uid);
    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) {
      console.log('Creating new user profile...');
      const today = new Date().toISOString().split('T')[0];
      
      const userProfile: UserProfile = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || 'User',
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
        
        // Practice data
        practiceHistory: [],
        practiceSessions: [],
        favoriteLanguages: [],
        
        // Duolingo-inspired features
        xpData: {
          totalXP: 0,
          dailyXP: 0,
          weeklyXP: 0,
          level: 1,
          xpToNextLevel: 100
        },
        streakData: {
          currentStreak: 0,
          longestStreak: 0,
          lastPracticeDate: '',
          streakFreezeUsed: false
        },
        achievements: [
          {
            id: 'welcome',
            title: 'Welcome!',
            description: 'Started your pronunciation journey',
            icon: '🎉',
            unlockedAt: new Date().toISOString()
          }
        ],
        dailyGoals: [
          {
            date: today,
            target: 50, // 50 XP daily goal
            completed: 0,
            achieved: false
          }
        ],
        userStats: {
          totalSessions: 0,
          totalSentences: 0,
          averageScore: 0,
          timeSpent: 0,
          favoriteLanguage: 'en-US',
          languageStats: {}
        },
        
        // Legacy fields (for backward compatibility)
        totalPracticeSessions: 0,
        streakDays: 0,
        lastPracticeDate: '',
        
        preferences: {
          theme: 'dark',
          notifications: true,
          autoPlay: true,
          dailyGoalXP: 50,
          soundEffects: true
        }
      };
      
      await setDoc(userRef, userProfile);
      console.log('User profile created successfully');
    } else {
      console.log('User profile exists, updating last login...');
      // Update last login
      await updateDoc(userRef, {
        lastLoginAt: new Date().toISOString()
      });
      console.log('Last login updated');
    }
  } catch (error) {
    console.error('Error in createUserProfile:', error);
    // Don't throw the error to prevent login from failing
    // The user can still use the app even if profile creation fails
  }
};

export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef);
  
  if (userSnap.exists()) {
    return userSnap.data() as UserProfile;
  }
  return null;
};

export const updateUserProfile = async (uid: string, updates: Partial<UserProfile>): Promise<void> => {
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, updates);
};

export const addPracticeResult = async (uid: string, result: AnalysisResult): Promise<void> => {
  const userRef = doc(db, 'users', uid);
  const userProfile = await getUserProfile(uid);
  
  if (userProfile) {
    const today = new Date().toDateString();
    const lastPracticeDate = new Date(userProfile.lastPracticeDate).toDateString();
    
    let newStreakDays = userProfile.streakDays;
    if (lastPracticeDate !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      if (lastPracticeDate === yesterday.toDateString()) {
        newStreakDays += 1;
      } else {
        newStreakDays = 1;
      }
    }
    
    await updateDoc(userRef, {
      practiceHistory: arrayUnion(result),
      totalPracticeSessions: userProfile.totalPracticeSessions + 1,
      lastPracticeDate: new Date().toISOString(),
      streakDays: newStreakDays
    });
    
    // Check for achievements
    await checkAndAwardAchievements(uid, userProfile.totalPracticeSessions + 1, newStreakDays);
  }
};

export const addFavoriteLanguage = async (uid: string, languageCode: string): Promise<void> => {
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, {
    favoriteLanguages: arrayUnion(languageCode)
  });
};

export const removeFavoriteLanguage = async (uid: string, languageCode: string): Promise<void> => {
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, {
    favoriteLanguages: arrayRemove(languageCode)
  });
};

const checkAndAwardAchievements = async (uid: string, totalSessions: number, streakDays: number): Promise<void> => {
  const achievements: string[] = [];
  
  if (totalSessions === 1) achievements.push('first_practice');
  if (totalSessions === 10) achievements.push('dedicated_learner');
  if (totalSessions === 50) achievements.push('practice_master');
  if (totalSessions === 100) achievements.push('pronunciation_expert');
  
  if (streakDays === 3) achievements.push('three_day_streak');
  if (streakDays === 7) achievements.push('week_warrior');
  if (streakDays === 30) achievements.push('monthly_master');
  
  if (achievements.length > 0) {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      achievements: arrayUnion(...achievements)
    });
  }
};

export const getLeaderboard = async (): Promise<UserProfile[]> => {
  const usersRef = collection(db, 'users');
  const q = query(
    usersRef,
    orderBy('totalPracticeSessions', 'desc'),
    limit(10)
  );
  
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => doc.data() as UserProfile);
};