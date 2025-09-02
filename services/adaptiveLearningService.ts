import { 
  doc, 
  updateDoc, 
  arrayUnion, 
  getDoc,
  setDoc 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { AnalysisResult } from '../types';

// Spaced repetition intervals (in days)
const SPACED_REPETITION_INTERVALS = [1, 3, 7, 14, 30, 90];

export interface MistakePattern {
  id: string;
  word: string;
  languageCode: string;
  phoneticPattern: string;
  commonError: string;
  correctPronunciation: string;
  mistakeCount: number;
  lastMistake: string;
  difficulty: 'easy' | 'medium' | 'hard';
  nextReviewDate: string;
  intervalIndex: number;
  mastered: boolean;
}

export interface PracticeSet {
  id: string;
  userId: string;
  type: 'daily' | 'weekly' | 'mistake_focused' | 'spaced_repetition';
  languageCode: string;
  sentences: string[];
  targetMistakes: string[];
  createdAt: string;
  expiresAt: string;
  completed: boolean;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedDuration: number; // in minutes
}

export interface UserLearningProfile {
  userId: string;
  mistakePatterns: MistakePattern[];
  practiceSets: PracticeSet[];
  learningPreferences: {
    dailyGoalMinutes: number;
    preferredDifficulty: 'adaptive' | 'beginner' | 'intermediate' | 'advanced';
    focusAreas: string[];
    spacedRepetitionEnabled: boolean;
  };
  languageProgress: Record<string, {
    level: 'beginner' | 'intermediate' | 'advanced';
    commonMistakes: string[];
    masteredWords: string[];
    weakAreas: string[];
    lastPracticeDate: string;
  }>;
}

// Analyze mistakes from practice results
export const analyzeMistakes = async (
  userId: string, 
  analysisResult: AnalysisResult
): Promise<MistakePattern[]> => {
  const newMistakes: MistakePattern[] = [];
  
  for (const wordAnalysis of analysisResult.wordAnalysis) {
    if (!wordAnalysis.isCorrect && wordAnalysis.feedback) {
      const mistakeId = `${analysisResult.languageCode}_${wordAnalysis.word.toLowerCase()}`;
      
      const mistake: MistakePattern = {
        id: mistakeId,
        word: wordAnalysis.word,
        languageCode: analysisResult.languageCode,
        phoneticPattern: wordAnalysis.phoneticSpelling,
        commonError: wordAnalysis.feedback,
        correctPronunciation: wordAnalysis.phoneticSpelling,
        mistakeCount: 1,
        lastMistake: new Date().toISOString(),
        difficulty: 'medium',
        nextReviewDate: getNextReviewDate(0),
        intervalIndex: 0,
        mastered: false
      };
      
      newMistakes.push(mistake);
    }
  }
  
  // Update user's mistake patterns
  await updateUserMistakePatterns(userId, newMistakes);
  
  return newMistakes;
};

// Update user's mistake patterns in database
const updateUserMistakePatterns = async (
  userId: string, 
  newMistakes: MistakePattern[]
): Promise<void> => {
  const userRef = doc(db, 'learningProfiles', userId);
  const userDoc = await getDoc(userRef);
  
  if (!userDoc.exists()) {
    // Create new learning profile
    const newProfile: UserLearningProfile = {
      userId,
      mistakePatterns: newMistakes,
      practiceSets: [],
      learningPreferences: {
        dailyGoalMinutes: 15,
        preferredDifficulty: 'adaptive',
        focusAreas: [],
        spacedRepetitionEnabled: true
      },
      languageProgress: {}
    };
    
    await setDoc(userRef, newProfile);
  } else {
    const profile = userDoc.data() as UserLearningProfile;
    const existingMistakes = profile.mistakePatterns || [];
    
    // Merge new mistakes with existing ones
    const updatedMistakes = [...existingMistakes];
    
    for (const newMistake of newMistakes) {
      const existingIndex = updatedMistakes.findIndex(m => m.id === newMistake.id);
      
      if (existingIndex >= 0) {
        // Update existing mistake
        const existing = updatedMistakes[existingIndex];
        updatedMistakes[existingIndex] = {
          ...existing,
          mistakeCount: existing.mistakeCount + 1,
          lastMistake: newMistake.lastMistake,
          difficulty: calculateDifficulty(existing.mistakeCount + 1),
          nextReviewDate: getNextReviewDate(existing.intervalIndex)
        };
      } else {
        // Add new mistake
        updatedMistakes.push(newMistake);
      }
    }
    
    await updateDoc(userRef, {
      mistakePatterns: updatedMistakes
    });
  }
};

// Calculate difficulty based on mistake frequency
const calculateDifficulty = (mistakeCount: number): 'easy' | 'medium' | 'hard' => {
  if (mistakeCount >= 5) return 'hard';
  if (mistakeCount >= 3) return 'medium';
  return 'easy';
};

// Get next review date using spaced repetition
const getNextReviewDate = (intervalIndex: number): string => {
  const days = SPACED_REPETITION_INTERVALS[Math.min(intervalIndex, SPACED_REPETITION_INTERVALS.length - 1)];
  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate.toISOString();
};

// Create daily practice set
export const createDailyPracticeSet = async (
  userId: string,
  languageCode: string
): Promise<PracticeSet> => {
  const userRef = doc(db, 'learningProfiles', userId);
  const userDoc = await getDoc(userRef);
  
  let mistakePatterns: MistakePattern[] = [];
  let difficulty: 'beginner' | 'intermediate' | 'advanced' = 'beginner';
  
  if (userDoc.exists()) {
    const profile = userDoc.data() as UserLearningProfile;
    mistakePatterns = profile.mistakePatterns?.filter(m => m.languageCode === languageCode) || [];
    
    // Determine user's level based on mistake patterns and history
    const languageProgress = profile.languageProgress?.[languageCode];
    if (languageProgress) {
      difficulty = languageProgress.level;
    }
  }
  
  // Get sentences for practice (mix of new and review)
  const sentences = await generatePracticeSentences(languageCode, mistakePatterns, difficulty);
  
  const practiceSet: PracticeSet = {
    id: `daily_${userId}_${languageCode}_${Date.now()}`,
    userId,
    type: 'daily',
    languageCode,
    sentences,
    targetMistakes: mistakePatterns.slice(0, 5).map(m => m.word),
    createdAt: new Date().toISOString(),
    expiresAt: getEndOfDay(),
    completed: false,
    difficulty,
    estimatedDuration: Math.ceil(sentences.length * 1.5) // 1.5 minutes per sentence
  };
  
  // Save practice set
  await savePracticeSet(userId, practiceSet);
  
  return practiceSet;
};

// Create weekly practice set
export const createWeeklyPracticeSet = async (
  userId: string,
  languageCode: string
): Promise<PracticeSet> => {
  const userRef = doc(db, 'learningProfiles', userId);
  const userDoc = await getDoc(userRef);
  
  let mistakePatterns: MistakePattern[] = [];
  let difficulty: 'beginner' | 'intermediate' | 'advanced' = 'intermediate';
  
  if (userDoc.exists()) {
    const profile = userDoc.data() as UserLearningProfile;
    mistakePatterns = profile.mistakePatterns?.filter(m => m.languageCode === languageCode) || [];
    
    const languageProgress = profile.languageProgress?.[languageCode];
    if (languageProgress) {
      difficulty = languageProgress.level;
    }
  }
  
  // Get more challenging sentences for weekly practice
  const sentences = await generateWeeklyPracticeSentences(languageCode, mistakePatterns, difficulty);
  
  const practiceSet: PracticeSet = {
    id: `weekly_${userId}_${languageCode}_${Date.now()}`,
    userId,
    type: 'weekly',
    languageCode,
    sentences,
    targetMistakes: mistakePatterns.slice(0, 10).map(m => m.word),
    createdAt: new Date().toISOString(),
    expiresAt: getEndOfWeek(),
    completed: false,
    difficulty,
    estimatedDuration: Math.ceil(sentences.length * 2) // 2 minutes per sentence
  };
  
  await savePracticeSet(userId, practiceSet);
  
  return practiceSet;
};

// Create spaced repetition practice set
export const createSpacedRepetitionSet = async (
  userId: string,
  languageCode: string
): Promise<PracticeSet | null> => {
  const userRef = doc(db, 'learningProfiles', userId);
  const userDoc = await getDoc(userRef);
  
  if (!userDoc.exists()) return null;
  
  const profile = userDoc.data() as UserLearningProfile;
  const mistakePatterns = profile.mistakePatterns?.filter(m => 
    m.languageCode === languageCode && 
    new Date(m.nextReviewDate) <= new Date() &&
    !m.mastered
  ) || [];
  
  if (mistakePatterns.length === 0) return null;
  
  // Create sentences focusing on words due for review
  const sentences = await generateSpacedRepetitionSentences(languageCode, mistakePatterns);
  
  const practiceSet: PracticeSet = {
    id: `spaced_${userId}_${languageCode}_${Date.now()}`,
    userId,
    type: 'spaced_repetition',
    languageCode,
    sentences,
    targetMistakes: mistakePatterns.map(m => m.word),
    createdAt: new Date().toISOString(),
    expiresAt: getEndOfDay(),
    completed: false,
    difficulty: 'intermediate',
    estimatedDuration: Math.ceil(sentences.length * 1.2)
  };
  
  await savePracticeSet(userId, practiceSet);
  
  return practiceSet;
};

// Generate practice sentences based on user's mistakes and difficulty
const generatePracticeSentences = async (
  languageCode: string,
  mistakePatterns: MistakePattern[],
  difficulty: 'beginner' | 'intermediate' | 'advanced'
): Promise<string[]> => {
  // Import sentences from constants
  const { SENTENCES } = await import('../constants');
  const allSentences = SENTENCES[languageCode] || [];
  
  if (allSentences.length === 0) return [];
  
  // Filter sentences based on difficulty and mistakes
  let selectedSentences: string[] = [];
  
  // Add sentences containing mistake words
  for (const mistake of mistakePatterns.slice(0, 3)) {
    const sentencesWithMistake = allSentences.filter(sentence => 
      sentence.toLowerCase().includes(mistake.word.toLowerCase())
    );
    selectedSentences.push(...sentencesWithMistake.slice(0, 1));
  }
  
  // Add random sentences based on difficulty
  const difficultyMap = {
    beginner: { min: 0, max: Math.ceil(allSentences.length * 0.3) },
    intermediate: { min: Math.ceil(allSentences.length * 0.3), max: Math.ceil(allSentences.length * 0.7) },
    advanced: { min: Math.ceil(allSentences.length * 0.7), max: allSentences.length }
  };
  
  const range = difficultyMap[difficulty];
  const availableSentences = allSentences.slice(range.min, range.max);
  
  // Add 2-3 more sentences
  const additionalCount = 5 - selectedSentences.length;
  for (let i = 0; i < additionalCount && i < availableSentences.length; i++) {
    const randomIndex = Math.floor(Math.random() * availableSentences.length);
    const sentence = availableSentences[randomIndex];
    if (!selectedSentences.includes(sentence)) {
      selectedSentences.push(sentence);
    }
  }
  
  return selectedSentences.slice(0, 5); // Limit to 5 sentences for daily practice
};

// Generate weekly practice sentences (more challenging)
const generateWeeklyPracticeSentences = async (
  languageCode: string,
  mistakePatterns: MistakePattern[],
  difficulty: 'beginner' | 'intermediate' | 'advanced'
): Promise<string[]> => {
  const { SENTENCES } = await import('../constants');
  const allSentences = SENTENCES[languageCode] || [];
  
  if (allSentences.length === 0) return [];
  
  let selectedSentences: string[] = [];
  
  // Include more mistake-focused sentences
  for (const mistake of mistakePatterns.slice(0, 5)) {
    const sentencesWithMistake = allSentences.filter(sentence => 
      sentence.toLowerCase().includes(mistake.word.toLowerCase())
    );
    selectedSentences.push(...sentencesWithMistake.slice(0, 2));
  }
  
  // Add challenging sentences
  const challengingSentences = allSentences
    .filter(s => s.length > 50) // Longer sentences
    .sort(() => Math.random() - 0.5)
    .slice(0, 5);
  
  selectedSentences.push(...challengingSentences);
  
  return [...new Set(selectedSentences)].slice(0, 10); // Remove duplicates, limit to 10
};

// Generate spaced repetition sentences
const generateSpacedRepetitionSentences = async (
  languageCode: string,
  mistakePatterns: MistakePattern[]
): Promise<string[]> => {
  const { SENTENCES } = await import('../constants');
  const allSentences = SENTENCES[languageCode] || [];
  
  const sentences: string[] = [];
  
  // Create sentences for each mistake word
  for (const mistake of mistakePatterns.slice(0, 5)) {
    const sentencesWithWord = allSentences.filter(sentence => 
      sentence.toLowerCase().includes(mistake.word.toLowerCase())
    );
    
    if (sentencesWithWord.length > 0) {
      sentences.push(sentencesWithWord[0]);
    } else {
      // Create a simple sentence with the word if no existing sentence found
      sentences.push(`Practice saying "${mistake.word}" clearly.`);
    }
  }
  
  return sentences;
};

// Save practice set to database
const savePracticeSet = async (userId: string, practiceSet: PracticeSet): Promise<void> => {
  const userRef = doc(db, 'learningProfiles', userId);
  const userDoc = await getDoc(userRef);
  
  if (userDoc.exists()) {
    await updateDoc(userRef, {
      practiceSets: arrayUnion(practiceSet)
    });
  } else {
    const newProfile: UserLearningProfile = {
      userId,
      mistakePatterns: [],
      practiceSets: [practiceSet],
      learningPreferences: {
        dailyGoalMinutes: 15,
        preferredDifficulty: 'adaptive',
        focusAreas: [],
        spacedRepetitionEnabled: true
      },
      languageProgress: {}
    };
    
    await setDoc(userRef, newProfile);
  }
};

// Mark practice set as completed and update spaced repetition
export const completePracticeSet = async (
  userId: string,
  practiceSetId: string,
  results: AnalysisResult[]
): Promise<void> => {
  const userRef = doc(db, 'learningProfiles', userId);
  const userDoc = await getDoc(userRef);
  
  if (!userDoc.exists()) return;
  
  const profile = userDoc.data() as UserLearningProfile;
  const updatedPracticeSets = profile.practiceSets?.map(set => 
    set.id === practiceSetId ? { ...set, completed: true } : set
  ) || [];
  
  // Update spaced repetition intervals for practiced words
  const updatedMistakes = profile.mistakePatterns?.map(mistake => {
    const wasCorrect = results.some(result => 
      result.wordAnalysis.some(word => 
        word.word.toLowerCase() === mistake.word.toLowerCase() && word.isCorrect
      )
    );
    
    if (wasCorrect) {
      // Increase interval for correct answers
      const newIntervalIndex = Math.min(mistake.intervalIndex + 1, SPACED_REPETITION_INTERVALS.length - 1);
      return {
        ...mistake,
        intervalIndex: newIntervalIndex,
        nextReviewDate: getNextReviewDate(newIntervalIndex),
        mastered: newIntervalIndex >= SPACED_REPETITION_INTERVALS.length - 1
      };
    } else {
      // Reset interval for incorrect answers
      return {
        ...mistake,
        intervalIndex: 0,
        nextReviewDate: getNextReviewDate(0)
      };
    }
  }) || [];
  
  await updateDoc(userRef, {
    practiceSets: updatedPracticeSets,
    mistakePatterns: updatedMistakes
  });
};

// Get user's learning profile
export const getUserLearningProfile = async (userId: string): Promise<UserLearningProfile | null> => {
  const userRef = doc(db, 'learningProfiles', userId);
  const userDoc = await getDoc(userRef);
  
  if (userDoc.exists()) {
    return userDoc.data() as UserLearningProfile;
  }
  
  return null;
};

// Get active practice sets for user
export const getActivePracticeSets = async (userId: string): Promise<PracticeSet[]> => {
  const profile = await getUserLearningProfile(userId);
  
  if (!profile) return [];
  
  const now = new Date();
  return profile.practiceSets?.filter(set => 
    !set.completed && new Date(set.expiresAt) > now
  ) || [];
};

// Utility functions
const getEndOfDay = (): string => {
  const date = new Date();
  date.setHours(23, 59, 59, 999);
  return date.toISOString();
};

const getEndOfWeek = (): string => {
  const date = new Date();
  const daysUntilSunday = 7 - date.getDay();
  date.setDate(date.getDate() + daysUntilSunday);
  date.setHours(23, 59, 59, 999);
  return date.toISOString();
};