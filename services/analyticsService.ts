import { 
  collection, 
  query, 
  where, 
  orderBy, 
  getDocs, 
  doc, 
  getDoc 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { AnalysisResult } from '../types';
import { getUserProfile } from './userService';
import { getUserLearningProfile } from './adaptiveLearningService';

export interface AccuracyDataPoint {
  date: string;
  score: number;
  sessionCount: number;
  language: string;
}

export interface ErrorHeatmapData {
  sound: string;
  phonetic: string;
  errorCount: number;
  totalAttempts: number;
  errorRate: number;
  difficulty: 'low' | 'medium' | 'high';
  commonWords: string[];
  lastError: string;
}

export interface ProgressReport {
  userId: string;
  userName: string;
  generatedAt: string;
  timeRange: {
    start: string;
    end: string;
  };
  summary: {
    totalSessions: number;
    totalSentences: number;
    averageScore: number;
    timeSpent: number; // in minutes
    streakDays: number;
    languagesStudied: number;
  };
  accuracyTrend: AccuracyDataPoint[];
  errorHeatmap: ErrorHeatmapData[];
  languageBreakdown: Record<string, {
    sessions: number;
    averageScore: number;
    improvement: number;
    timeSpent: number;
    commonMistakes: string[];
  }>;
  achievements: {
    unlocked: number;
    recent: Array<{
      title: string;
      unlockedAt: string;
      icon: string;
    }>;
  };
  recommendations: string[];
}

// Get accuracy growth data for charts
export const getAccuracyGrowthData = async (
  userId: string,
  languageCode?: string,
  days: number = 30
): Promise<AccuracyDataPoint[]> => {
  try {
    const userProfile = await getUserProfile(userId);
    if (!userProfile) return [];

    const practiceHistory = userProfile.practiceHistory || [];
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    // Filter by language and date range
    const filteredHistory = practiceHistory.filter(result => {
      const resultDate = new Date(result.timestamp);
      const matchesLanguage = !languageCode || result.languageCode === languageCode;
      const withinRange = resultDate >= cutoffDate;
      return matchesLanguage && withinRange;
    });

    // Group by date and calculate daily averages
    const dailyData: Record<string, { scores: number[]; language: string }> = {};
    
    filteredHistory.forEach(result => {
      const date = new Date(result.timestamp).toISOString().split('T')[0];
      if (!dailyData[date]) {
        dailyData[date] = { scores: [], language: result.languageCode };
      }
      dailyData[date].scores.push(result.score);
    });

    // Convert to chart data points
    const dataPoints: AccuracyDataPoint[] = Object.entries(dailyData).map(([date, data]) => ({
      date,
      score: Math.round(data.scores.reduce((a, b) => a + b, 0) / data.scores.length),
      sessionCount: data.scores.length,
      language: data.language
    }));

    // Sort by date
    return dataPoints.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  } catch (error) {
    console.error('Error getting accuracy growth data:', error);
    return [];
  }
};

// Generate error heatmap data
export const generateErrorHeatmap = async (
  userId: string,
  languageCode?: string
): Promise<ErrorHeatmapData[]> => {
  try {
    const [userProfile, learningProfile] = await Promise.all([
      getUserProfile(userId),
      getUserLearningProfile(userId)
    ]);

    if (!userProfile) return [];

    const practiceHistory = userProfile.practiceHistory || [];
    const mistakePatterns = learningProfile?.mistakePatterns || [];

    // Filter by language if specified
    const filteredHistory = languageCode 
      ? practiceHistory.filter(r => r.languageCode === languageCode)
      : practiceHistory;

    const filteredMistakes = languageCode
      ? mistakePatterns.filter(m => m.languageCode === languageCode)
      : mistakePatterns;

    // Analyze phonetic patterns and errors
    const phoneticErrors: Record<string, {
      errorCount: number;
      totalAttempts: number;
      words: Set<string>;
      lastError: string;
    }> = {};

    // Process practice history for phonetic patterns
    filteredHistory.forEach(result => {
      result.wordAnalysis.forEach(wordAnalysis => {
        const phonetic = wordAnalysis.phoneticSpelling;
        if (!phonetic) return;

        // Extract individual sounds (simplified)
        const sounds = extractPhoneticSounds(phonetic);
        
        sounds.forEach(sound => {
          if (!phoneticErrors[sound]) {
            phoneticErrors[sound] = {
              errorCount: 0,
              totalAttempts: 0,
              words: new Set(),
              lastError: ''
            };
          }

          phoneticErrors[sound].totalAttempts++;
          phoneticErrors[sound].words.add(wordAnalysis.word);

          if (!wordAnalysis.isCorrect) {
            phoneticErrors[sound].errorCount++;
            phoneticErrors[sound].lastError = result.timestamp;
          }
        });
      });
    });

    // Convert to heatmap data
    const heatmapData: ErrorHeatmapData[] = Object.entries(phoneticErrors)
      .map(([sound, data]) => {
        const errorRate = data.totalAttempts > 0 ? (data.errorCount / data.totalAttempts) * 100 : 0;
        
        return {
          sound,
          phonetic: sound,
          errorCount: data.errorCount,
          totalAttempts: data.totalAttempts,
          errorRate: Math.round(errorRate * 100) / 100,
          difficulty: getDifficultyLevel(errorRate),
          commonWords: Array.from(data.words).slice(0, 5),
          lastError: data.lastError
        };
      })
      .filter(item => item.totalAttempts >= 3) // Only include sounds with enough data
      .sort((a, b) => b.errorRate - a.errorRate);

    return heatmapData;
  } catch (error) {
    console.error('Error generating error heatmap:', error);
    return [];
  }
};

// Extract phonetic sounds from IPA notation (simplified)
const extractPhoneticSounds = (phonetic: string): string[] => {
  // Remove common IPA brackets and stress markers
  const cleaned = phonetic.replace(/[\/\[\]ˈˌ]/g, '');
  
  // Split into individual sounds (this is a simplified approach)
  // In a real implementation, you'd use a proper IPA parser
  const sounds: string[] = [];
  let i = 0;
  
  while (i < cleaned.length) {
    let sound = cleaned[i];
    
    // Check for common two-character sounds
    if (i < cleaned.length - 1) {
      const twoChar = cleaned.substring(i, i + 2);
      if (['θ', 'ð', 'ʃ', 'ʒ', 'tʃ', 'dʒ', 'ŋ'].includes(twoChar)) {
        sound = twoChar;
        i += 2;
      } else {
        i += 1;
      }
    } else {
      i += 1;
    }
    
    if (sound.trim()) {
      sounds.push(sound);
    }
  }
  
  return sounds;
};

// Determine difficulty level based on error rate
const getDifficultyLevel = (errorRate: number): 'low' | 'medium' | 'high' => {
  if (errorRate >= 60) return 'high';
  if (errorRate >= 30) return 'medium';
  return 'low';
};

// Generate comprehensive progress report
export const generateProgressReport = async (
  userId: string,
  days: number = 30
): Promise<ProgressReport> => {
  try {
    const [userProfile, learningProfile] = await Promise.all([
      getUserProfile(userId),
      getUserLearningProfile(userId)
    ]);

    if (!userProfile) {
      throw new Error('User profile not found');
    }

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Filter practice history by date range
    const practiceHistory = userProfile.practiceHistory?.filter(result => {
      const resultDate = new Date(result.timestamp);
      return resultDate >= startDate && resultDate <= endDate;
    }) || [];

    // Calculate summary statistics
    const totalSessions = practiceHistory.length;
    const totalSentences = practiceHistory.reduce((sum, result) => sum + 1, 0);
    const averageScore = totalSessions > 0 
      ? Math.round(practiceHistory.reduce((sum, result) => sum + result.score, 0) / totalSessions)
      : 0;

    // Estimate time spent (assuming 1.5 minutes per sentence)
    const timeSpent = Math.round(totalSentences * 1.5);

    // Get language breakdown
    const languageStats: Record<string, any> = {};
    practiceHistory.forEach(result => {
      const lang = result.languageCode;
      if (!languageStats[lang]) {
        languageStats[lang] = {
          sessions: 0,
          scores: [],
          timeSpent: 0,
          mistakes: new Set()
        };
      }
      
      languageStats[lang].sessions++;
      languageStats[lang].scores.push(result.score);
      languageStats[lang].timeSpent += 1.5;
      
      // Collect mistakes
      result.wordAnalysis.forEach(word => {
        if (!word.isCorrect) {
          languageStats[lang].mistakes.add(word.word);
        }
      });
    });

    // Process language breakdown
    const languageBreakdown: Record<string, any> = {};
    Object.entries(languageStats).forEach(([lang, stats]: [string, any]) => {
      const avgScore = stats.scores.reduce((a: number, b: number) => a + b, 0) / stats.scores.length;
      
      // Calculate improvement (compare first half vs second half of period)
      const midPoint = Math.floor(stats.scores.length / 2);
      const firstHalf = stats.scores.slice(0, midPoint);
      const secondHalf = stats.scores.slice(midPoint);
      
      const firstHalfAvg = firstHalf.length > 0 
        ? firstHalf.reduce((a: number, b: number) => a + b, 0) / firstHalf.length 
        : avgScore;
      const secondHalfAvg = secondHalf.length > 0 
        ? secondHalf.reduce((a: number, b: number) => a + b, 0) / secondHalf.length 
        : avgScore;
      
      languageBreakdown[lang] = {
        sessions: stats.sessions,
        averageScore: Math.round(avgScore),
        improvement: Math.round(secondHalfAvg - firstHalfAvg),
        timeSpent: Math.round(stats.timeSpent),
        commonMistakes: Array.from(stats.mistakes).slice(0, 5)
      };
    });

    // Get accuracy trend
    const accuracyTrend = await getAccuracyGrowthData(userId, undefined, days);

    // Get error heatmap
    const errorHeatmap = await generateErrorHeatmap(userId);

    // Get recent achievements
    const recentAchievements = userProfile.achievements?.filter(achievement => {
      if (!achievement.unlockedAt) return false;
      const unlockedDate = new Date(achievement.unlockedAt);
      return unlockedDate >= startDate;
    }).slice(0, 5) || [];

    // Generate recommendations
    const recommendations = generateRecommendations(
      averageScore,
      errorHeatmap,
      languageBreakdown,
      userProfile.streakData?.currentStreak || 0
    );

    const report: ProgressReport = {
      userId,
      userName: userProfile.displayName,
      generatedAt: new Date().toISOString(),
      timeRange: {
        start: startDate.toISOString(),
        end: endDate.toISOString()
      },
      summary: {
        totalSessions,
        totalSentences,
        averageScore,
        timeSpent,
        streakDays: userProfile.streakData?.currentStreak || 0,
        languagesStudied: Object.keys(languageBreakdown).length
      },
      accuracyTrend,
      errorHeatmap: errorHeatmap.slice(0, 10), // Top 10 problem areas
      languageBreakdown,
      achievements: {
        unlocked: userProfile.achievements?.length || 0,
        recent: recentAchievements.map(a => ({
          title: a.title,
          unlockedAt: a.unlockedAt || '',
          icon: a.icon
        }))
      },
      recommendations
    };

    return report;
  } catch (error) {
    console.error('Error generating progress report:', error);
    throw error;
  }
};

// Generate personalized recommendations
const generateRecommendations = (
  averageScore: number,
  errorHeatmap: ErrorHeatmapData[],
  languageBreakdown: Record<string, any>,
  streakDays: number
): string[] => {
  const recommendations: string[] = [];

  // Score-based recommendations
  if (averageScore >= 90) {
    recommendations.push("Excellent work! Consider trying more advanced content or a new language.");
  } else if (averageScore >= 80) {
    recommendations.push("Great progress! Focus on consistency to reach the next level.");
  } else if (averageScore >= 70) {
    recommendations.push("Good improvement! Work on your most challenging sounds for better scores.");
  } else {
    recommendations.push("Keep practicing! Focus on accuracy over speed for better results.");
  }

  // Error-based recommendations
  const topErrors = errorHeatmap.slice(0, 3);
  if (topErrors.length > 0) {
    recommendations.push(`Focus on these challenging sounds: ${topErrors.map(e => e.sound).join(', ')}`);
  }

  // Streak-based recommendations
  if (streakDays === 0) {
    recommendations.push("Start a daily practice streak to see faster improvement!");
  } else if (streakDays < 7) {
    recommendations.push(`Great ${streakDays}-day streak! Aim for a full week of practice.`);
  } else {
    recommendations.push(`Amazing ${streakDays}-day streak! You're building excellent habits.`);
  }

  // Language-specific recommendations
  const languages = Object.keys(languageBreakdown);
  if (languages.length === 1) {
    recommendations.push("Consider trying a second language to expand your skills!");
  } else if (languages.length > 3) {
    recommendations.push("You're studying many languages! Focus on 1-2 for deeper improvement.");
  }

  return recommendations.slice(0, 5);
};

// Export progress report as JSON
export const exportProgressReportJSON = (report: ProgressReport): string => {
  return JSON.stringify(report, null, 2);
};

// Export progress report as CSV
export const exportProgressReportCSV = (report: ProgressReport): string => {
  const lines: string[] = [];
  
  // Header
  lines.push('PronouncePro AI - Progress Report');
  lines.push(`Generated: ${new Date(report.generatedAt).toLocaleDateString()}`);
  lines.push(`User: ${report.userName}`);
  lines.push(`Period: ${new Date(report.timeRange.start).toLocaleDateString()} - ${new Date(report.timeRange.end).toLocaleDateString()}`);
  lines.push('');

  // Summary
  lines.push('SUMMARY');
  lines.push('Metric,Value');
  lines.push(`Total Sessions,${report.summary.totalSessions}`);
  lines.push(`Total Sentences,${report.summary.totalSentences}`);
  lines.push(`Average Score,${report.summary.averageScore}%`);
  lines.push(`Time Spent,${report.summary.timeSpent} minutes`);
  lines.push(`Current Streak,${report.summary.streakDays} days`);
  lines.push(`Languages Studied,${report.summary.languagesStudied}`);
  lines.push('');

  // Accuracy Trend
  lines.push('ACCURACY TREND');
  lines.push('Date,Score,Sessions');
  report.accuracyTrend.forEach(point => {
    lines.push(`${point.date},${point.score},${point.sessionCount}`);
  });
  lines.push('');

  // Error Heatmap
  lines.push('ERROR ANALYSIS');
  lines.push('Sound,Error Rate,Error Count,Total Attempts,Difficulty');
  report.errorHeatmap.forEach(error => {
    lines.push(`${error.sound},${error.errorRate}%,${error.errorCount},${error.totalAttempts},${error.difficulty}`);
  });
  lines.push('');

  // Language Breakdown
  lines.push('LANGUAGE BREAKDOWN');
  lines.push('Language,Sessions,Average Score,Improvement,Time Spent');
  Object.entries(report.languageBreakdown).forEach(([lang, stats]) => {
    lines.push(`${lang},${stats.sessions},${stats.averageScore}%,${stats.improvement > 0 ? '+' : ''}${stats.improvement},${stats.timeSpent}m`);
  });

  return lines.join('\n');
};

// Get weekly summary for quick insights
export const getWeeklySummary = async (userId: string) => {
  const report = await generateProgressReport(userId, 7);
  
  return {
    sessionsThisWeek: report.summary.totalSessions,
    averageScore: report.summary.averageScore,
    timeSpent: report.summary.timeSpent,
    improvement: report.accuracyTrend.length >= 2 
      ? report.accuracyTrend[report.accuracyTrend.length - 1].score - report.accuracyTrend[0].score
      : 0,
    topProblemArea: report.errorHeatmap[0]?.sound || 'None',
    streak: report.summary.streakDays
  };
};