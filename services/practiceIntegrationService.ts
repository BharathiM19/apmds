import { 
  analyzeMistakes, 
  completePracticeSet, 
  PracticeSet,
  createDailyPracticeSet,
  createSpacedRepetitionSet
} from './adaptiveLearningService';
import { addPracticeResult } from './userService';
import { AnalysisResult, AdaptivePracticeSession } from '../types';
import { completePracticeSession } from './gamificationService';

// Enhanced practice session that includes adaptive learning
export class AdaptivePracticeManager {
  private currentSession: AdaptivePracticeSession | null = null;
  private practiceSet: PracticeSet | null = null;

  // Start a new adaptive practice session
  async startAdaptiveSession(
    userId: string, 
    practiceSet: PracticeSet
  ): Promise<AdaptivePracticeSession> {
    this.practiceSet = practiceSet;
    this.currentSession = {
      id: `session_${Date.now()}_${userId}`,
      userId,
      practiceSetId: practiceSet.id,
      languageCode: practiceSet.languageCode,
      startTime: new Date().toISOString(),
      results: [],
      mistakesIdentified: [],
      improvementAreas: [],
      nextRecommendation: 'continue'
    };

    return this.currentSession;
  }

  // Add a practice result to the current session
  async addPracticeResult(
    userId: string, 
    result: AnalysisResult
  ): Promise<{
    mistakesFound: string[];
    recommendations: string[];
    shouldContinue: boolean;
  }> {
    if (!this.currentSession) {
      throw new Error('No active practice session');
    }

    // Add result to session
    this.currentSession.results.push(result);

    // Analyze mistakes from this result
    const newMistakes = await analyzeMistakes(userId, result);
    const mistakeWords = newMistakes.map(m => m.word);
    
    // Update session with new mistakes
    this.currentSession.mistakesIdentified.push(...mistakeWords);

    // Generate recommendations based on performance
    const recommendations = this.generateRecommendations(result);
    
    // Determine if user should continue or needs focused practice
    const shouldContinue = this.shouldContinuePractice(result);

    return {
      mistakesFound: mistakeWords,
      recommendations,
      shouldContinue
    };
  }

  // Complete the current practice session
  async completeSession(userId: string): Promise<{
    sessionSummary: AdaptivePracticeSession;
    xpEarned: number;
    achievementsUnlocked: any[];
    nextRecommendation: string;
  }> {
    if (!this.currentSession || !this.practiceSet) {
      throw new Error('No active practice session');
    }

    // Mark session as complete
    this.currentSession.endTime = new Date().toISOString();
    this.currentSession.nextRecommendation = this.getNextRecommendation();

    // Complete the practice set in adaptive learning system
    await completePracticeSet(
      userId, 
      this.practiceSet.id, 
      this.currentSession.results
    );

    // Add results to user's practice history
    for (const result of this.currentSession.results) {
      await addPracticeResult(userId, result);
    }

    // Complete gamification session
    const gamificationResults = await completePracticeSession(userId, {
      languageCode: this.currentSession.languageCode,
      sentencesCompleted: this.currentSession.results.length,
      averageScore: this.calculateAverageScore(),
      duration: this.calculateSessionDuration(),
      results: this.currentSession.results
    });

    const sessionSummary = { ...this.currentSession };
    
    // Reset session
    this.currentSession = null;
    this.practiceSet = null;

    return {
      sessionSummary,
      xpEarned: gamificationResults.xpEarned,
      achievementsUnlocked: gamificationResults.newAchievements,
      nextRecommendation: sessionSummary.nextRecommendation
    };
  }

  // Generate personalized recommendations based on performance
  private generateRecommendations(result: AnalysisResult): string[] {
    const recommendations: string[] = [];
    const score = result.score;
    const mistakes = result.wordAnalysis.filter(w => !w.isCorrect);

    if (score < 60) {
      recommendations.push("Focus on slower, clearer pronunciation");
      recommendations.push("Practice individual word sounds");
    } else if (score < 80) {
      recommendations.push("Work on sentence flow and rhythm");
      recommendations.push("Pay attention to word stress patterns");
    } else {
      recommendations.push("Great job! Try more challenging sentences");
      recommendations.push("Focus on natural intonation");
    }

    // Specific recommendations based on mistake patterns
    const commonErrors = mistakes.map(m => m.feedback.toLowerCase());
    
    if (commonErrors.some(e => e.includes('th'))) {
      recommendations.push("Practice 'th' sounds - place tongue between teeth");
    }
    
    if (commonErrors.some(e => e.includes('r'))) {
      recommendations.push("Work on 'r' pronunciation - curl tongue slightly");
    }
    
    if (commonErrors.some(e => e.includes('vowel'))) {
      recommendations.push("Focus on vowel clarity and length");
    }

    return recommendations.slice(0, 3); // Limit to top 3 recommendations
  }

  // Determine if user should continue current practice or switch focus
  private shouldContinuePractice(result: AnalysisResult): boolean {
    const score = result.score;
    const sessionResults = this.currentSession?.results || [];
    
    // If user is consistently scoring well, they can continue
    if (score >= 80) return true;
    
    // If user has multiple low scores, suggest focused practice
    const recentScores = sessionResults.slice(-3).map(r => r.score);
    const averageRecentScore = recentScores.reduce((a, b) => a + b, 0) / recentScores.length;
    
    return averageRecentScore >= 70;
  }

  // Get recommendation for next practice session
  private getNextRecommendation(): string {
    if (!this.currentSession) return 'continue';
    
    const averageScore = this.calculateAverageScore();
    const mistakeCount = this.currentSession.mistakesIdentified.length;
    
    if (averageScore >= 85 && mistakeCount <= 2) {
      return 'advance'; // User is ready for more challenging content
    } else if (averageScore < 70 || mistakeCount > 5) {
      return 'review'; // User needs to review and practice mistakes
    } else {
      return 'continue'; // User should continue at current level
    }
  }

  // Calculate average score for the session
  private calculateAverageScore(): number {
    if (!this.currentSession || this.currentSession.results.length === 0) return 0;
    
    const totalScore = this.currentSession.results.reduce((sum, result) => sum + result.score, 0);
    return Math.round(totalScore / this.currentSession.results.length);
  }

  // Calculate session duration in seconds
  private calculateSessionDuration(): number {
    if (!this.currentSession || !this.currentSession.endTime) return 0;
    
    const start = new Date(this.currentSession.startTime).getTime();
    const end = new Date(this.currentSession.endTime).getTime();
    
    return Math.round((end - start) / 1000);
  }

  // Get current session info
  getCurrentSession(): AdaptivePracticeSession | null {
    return this.currentSession;
  }

  // Get practice set info
  getCurrentPracticeSet(): PracticeSet | null {
    return this.practiceSet;
  }
}

// Singleton instance for global use
export const adaptivePracticeManager = new AdaptivePracticeManager();

// Helper functions for creating smart practice recommendations
export const getSmartPracticeRecommendation = async (
  userId: string,
  languageCode: string
): Promise<{
  recommendationType: 'daily' | 'spaced_repetition' | 'continue_current';
  reason: string;
  practiceSet?: PracticeSet;
}> => {
  try {
    // Check if there's spaced repetition content due
    const spacedRepetitionSet = await createSpacedRepetitionSet(userId, languageCode);
    
    if (spacedRepetitionSet) {
      return {
        recommendationType: 'spaced_repetition',
        reason: 'You have words due for review using spaced repetition',
        practiceSet: spacedRepetitionSet
      };
    }

    // Otherwise, recommend daily practice
    const dailySet = await createDailyPracticeSet(userId, languageCode);
    
    return {
      recommendationType: 'daily',
      reason: 'Continue your daily practice routine',
      practiceSet: dailySet
    };
  } catch (error) {
    console.error('Error getting smart practice recommendation:', error);
    
    return {
      recommendationType: 'daily',
      reason: 'Start with daily practice to build consistency'
    };
  }
};

// Generate personalized feedback based on user's learning history
export const generatePersonalizedFeedback = (
  currentResult: AnalysisResult,
  userHistory: AnalysisResult[]
): {
  encouragement: string;
  specificTips: string[];
  progressNote: string;
} => {
  const currentScore = currentResult.score;
  const recentScores = userHistory.slice(-5).map(r => r.score);
  const averageRecentScore = recentScores.length > 0 
    ? recentScores.reduce((a, b) => a + b, 0) / recentScores.length 
    : currentScore;

  // Generate encouragement
  let encouragement = '';
  if (currentScore >= 90) {
    encouragement = "Excellent pronunciation! You're speaking like a native! 🌟";
  } else if (currentScore >= 80) {
    encouragement = "Great job! Your pronunciation is really improving! 👏";
  } else if (currentScore >= 70) {
    encouragement = "Good work! Keep practicing and you'll see more improvement! 💪";
  } else if (currentScore >= 60) {
    encouragement = "You're making progress! Focus on the areas that need work! 📈";
  } else {
    encouragement = "Don't give up! Every practice session makes you better! 🚀";
  }

  // Generate specific tips
  const specificTips: string[] = [];
  const mistakes = currentResult.wordAnalysis.filter(w => !w.isCorrect);
  
  if (mistakes.length > 0) {
    const commonIssues = mistakes.map(m => m.feedback).slice(0, 2);
    specificTips.push(...commonIssues);
  }

  // Add general tips based on score
  if (currentScore < 70) {
    specificTips.push("Try speaking more slowly and clearly");
    specificTips.push("Focus on mouth position for each sound");
  }

  // Generate progress note
  let progressNote = '';
  if (recentScores.length >= 3) {
    const improvement = currentScore - averageRecentScore;
    if (improvement > 5) {
      progressNote = `You've improved by ${Math.round(improvement)} points recently! 📈`;
    } else if (improvement < -5) {
      progressNote = "Your scores have dipped recently. Take your time and focus on accuracy. 🎯";
    } else {
      progressNote = "You're maintaining consistent performance. Keep it up! ⚡";
    }
  } else {
    progressNote = "Keep practicing to track your progress over time! 📊";
  }

  return {
    encouragement,
    specificTips: specificTips.slice(0, 3),
    progressNote
  };
};