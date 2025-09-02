import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { 
  getUserLearningProfile, 
  UserLearningProfile, 
  MistakePattern 
} from '../services/adaptiveLearningService';

interface LearningInsightsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface MistakeAnalysisProps {
  mistakes: MistakePattern[];
  languageCode: string;
}

const MistakeAnalysis: React.FC<MistakeAnalysisProps> = ({ mistakes, languageCode }) => {
  const languageMistakes = mistakes.filter(m => m.languageCode === languageCode);
  
  const getDifficultyStats = () => {
    const stats = { easy: 0, medium: 0, hard: 0 };
    languageMistakes.forEach(m => stats[m.difficulty]++);
    return stats;
  };

  const getMostCommonErrors = () => {
    const errorMap: Record<string, number> = {};
    languageMistakes.forEach(m => {
      errorMap[m.commonError] = (errorMap[m.commonError] || 0) + 1;
    });
    
    return Object.entries(errorMap)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5);
  };

  const getImprovementTrend = () => {
    // Calculate improvement based on mistake frequency over time
    const recentMistakes = languageMistakes.filter(m => {
      const daysSinceLastMistake = (Date.now() - new Date(m.lastMistake).getTime()) / (1000 * 60 * 60 * 24);
      return daysSinceLastMistake <= 7;
    });
    
    return {
      recent: recentMistakes.length,
      total: languageMistakes.length,
      improving: recentMistakes.length < languageMistakes.length * 0.3
    };
  };

  const difficultyStats = getDifficultyStats();
  const commonErrors = getMostCommonErrors();
  const trend = getImprovementTrend();

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-xl p-4 border border-blue-400/30"
        >
          <div className="text-2xl mb-2">📊</div>
          <div className="text-lg font-bold text-white">{languageMistakes.length}</div>
          <div className="text-sm text-gray-300">Total Patterns</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={`rounded-xl p-4 border ${
            trend.improving 
              ? 'bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-400/30'
              : 'bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-400/30'
          }`}
        >
          <div className="text-2xl mb-2">{trend.improving ? '📈' : '📊'}</div>
          <div className="text-lg font-bold text-white">{trend.recent}</div>
          <div className="text-sm text-gray-300">Recent Mistakes</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl p-4 border border-purple-400/30"
        >
          <div className="text-2xl mb-2">🎯</div>
          <div className="text-lg font-bold text-white">{difficultyStats.hard}</div>
          <div className="text-sm text-gray-300">Hard Words</div>
        </motion.div>
      </div>

      {/* Difficulty Breakdown */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-gray-800/70 rounded-xl p-6 border border-gray-600/50"
      >
        <h3 className="text-xl font-bold text-white mb-4 flex items-center">
          📈 Difficulty Breakdown
        </h3>
        
        <div className="space-y-3">
          {[
            { level: 'easy', count: difficultyStats.easy, color: 'bg-green-500', label: 'Easy' },
            { level: 'medium', count: difficultyStats.medium, color: 'bg-yellow-500', label: 'Medium' },
            { level: 'hard', count: difficultyStats.hard, color: 'bg-red-500', label: 'Hard' }
          ].map(({ level, count, color, label }) => {
            const percentage = languageMistakes.length > 0 ? (count / languageMistakes.length) * 100 : 0;
            
            return (
              <div key={level} className="flex items-center space-x-4">
                <div className="w-16 text-sm text-gray-300">{label}</div>
                <div className="flex-1 bg-gray-700 rounded-full h-3 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className={`h-full ${color} rounded-full`}
                  />
                </div>
                <div className="w-12 text-sm text-gray-400 text-right">{count}</div>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Common Error Types */}
      {commonErrors.length > 0 && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gray-800/70 rounded-xl p-6 border border-gray-600/50"
        >
          <h3 className="text-xl font-bold text-white mb-4 flex items-center">
            🔍 Common Error Types
          </h3>
          
          <div className="space-y-3">
            {commonErrors.map(([error, count], index) => (
              <motion.div
                key={error}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg"
              >
                <div className="flex-1">
                  <div className="text-white font-medium">{error}</div>
                </div>
                <div className="bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full text-sm font-semibold">
                  {count} words
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Improvement Suggestions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-gradient-to-br from-green-500/10 to-blue-500/10 rounded-xl p-6 border border-green-400/30"
      >
        <h3 className="text-xl font-bold text-white mb-4 flex items-center">
          💡 Personalized Tips
        </h3>
        
        <div className="space-y-3">
          {trend.improving ? (
            <div className="flex items-start space-x-3">
              <div className="text-2xl">🎉</div>
              <div>
                <div className="text-green-400 font-semibold">Great Progress!</div>
                <div className="text-gray-300 text-sm">
                  You're making fewer mistakes recently. Keep up the consistent practice!
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-start space-x-3">
              <div className="text-2xl">🎯</div>
              <div>
                <div className="text-yellow-400 font-semibold">Focus Needed</div>
                <div className="text-gray-300 text-sm">
                  Try the spaced repetition practice to work on your challenging words.
                </div>
              </div>
            </div>
          )}
          
          {difficultyStats.hard > 0 && (
            <div className="flex items-start space-x-3">
              <div className="text-2xl">🔥</div>
              <div>
                <div className="text-orange-400 font-semibold">Challenge Mode</div>
                <div className="text-gray-300 text-sm">
                  You have {difficultyStats.hard} hard words. Practice them daily for faster improvement.
                </div>
              </div>
            </div>
          )}
          
          <div className="flex items-start space-x-3">
            <div className="text-2xl">⏰</div>
            <div>
              <div className="text-blue-400 font-semibold">Consistency Tip</div>
              <div className="text-gray-300 text-sm">
                Practice for 15 minutes daily rather than long sessions once a week.
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

interface SpacedRepetitionScheduleProps {
  mistakes: MistakePattern[];
}

const SpacedRepetitionSchedule: React.FC<SpacedRepetitionScheduleProps> = ({ mistakes }) => {
  const getDueWords = () => {
    const now = new Date();
    const due = mistakes.filter(m => new Date(m.nextReviewDate) <= now && !m.mastered);
    const upcoming = mistakes.filter(m => {
      const reviewDate = new Date(m.nextReviewDate);
      const daysDiff = (reviewDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
      return daysDiff > 0 && daysDiff <= 7 && !m.mastered;
    });
    
    return { due, upcoming };
  };

  const { due, upcoming } = getDueWords();

  return (
    <div className="space-y-6">
      {/* Due for Review */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-red-500/10 to-orange-500/10 rounded-xl p-6 border border-red-400/30"
      >
        <h3 className="text-xl font-bold text-white mb-4 flex items-center">
          🚨 Due for Review ({due.length})
        </h3>
        
        {due.length > 0 ? (
          <div className="space-y-3">
            {due.slice(0, 5).map((mistake, index) => (
              <motion.div
                key={mistake.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center justify-between p-3 bg-red-500/10 rounded-lg border border-red-400/20"
              >
                <div>
                  <div className="font-semibold text-white">{mistake.word}</div>
                  <div className="text-sm text-gray-400">{mistake.commonError}</div>
                </div>
                <div className="text-right">
                  <div className="text-red-400 font-semibold text-sm">OVERDUE</div>
                  <div className="text-xs text-gray-500">
                    {Math.floor((Date.now() - new Date(mistake.nextReviewDate).getTime()) / (1000 * 60 * 60 * 24))} days
                  </div>
                </div>
              </motion.div>
            ))}
            {due.length > 5 && (
              <div className="text-center text-gray-400 text-sm">
                +{due.length - 5} more words due for review
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-4">
            <div className="text-4xl mb-2">✅</div>
            <p className="text-gray-400">All caught up!</p>
          </div>
        )}
      </motion.div>

      {/* Upcoming Reviews */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-gray-800/70 rounded-xl p-6 border border-gray-600/50"
      >
        <h3 className="text-xl font-bold text-white mb-4 flex items-center">
          📅 Upcoming This Week ({upcoming.length})
        </h3>
        
        {upcoming.length > 0 ? (
          <div className="space-y-3">
            {upcoming.slice(0, 5).map((mistake, index) => {
              const daysUntilReview = Math.ceil(
                (new Date(mistake.nextReviewDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
              );
              
              return (
                <motion.div
                  key={mistake.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg"
                >
                  <div>
                    <div className="font-semibold text-white">{mistake.word}</div>
                    <div className="text-sm text-gray-400">{mistake.commonError}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-blue-400 font-semibold text-sm">
                      {daysUntilReview} day{daysUntilReview !== 1 ? 's' : ''}
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(mistake.nextReviewDate).toLocaleDateString()}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-4">
            <div className="text-4xl mb-2">🎯</div>
            <p className="text-gray-400">No reviews scheduled this week</p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export const LearningInsightsModal: React.FC<LearningInsightsModalProps> = ({ isOpen, onClose }) => {
  const { currentUser } = useAuth();
  const [learningProfile, setLearningProfile] = useState<UserLearningProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'insights' | 'schedule'>('insights');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('en-US');

  useEffect(() => {
    if (isOpen && currentUser) {
      loadLearningProfile();
    }
  }, [isOpen, currentUser]);

  const loadLearningProfile = async () => {
    if (!currentUser) return;

    try {
      setLoading(true);
      const profile = await getUserLearningProfile(currentUser.uid);
      setLearningProfile(profile);
      
      // Set default language to first one with mistakes
      if (profile?.mistakePatterns && profile.mistakePatterns.length > 0) {
        const firstLanguage = profile.mistakePatterns[0].languageCode;
        setSelectedLanguage(firstLanguage);
      }
    } catch (error) {
      console.error('Error loading learning profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const availableLanguages = [...new Set(learningProfile?.mistakePatterns?.map(m => m.languageCode) || [])];
  const languageMistakes = learningProfile?.mistakePatterns?.filter(m => m.languageCode === selectedLanguage) || [];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-gray-800 rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold flex items-center">
                  🧠 Learning Insights
                </h2>
                <p className="text-purple-100 mt-1">
                  Track your progress and optimize your practice
                </p>
              </div>
              <button
                onClick={onClose}
                className="text-white hover:text-purple-200 text-2xl font-bold"
              >
                ×
              </button>
            </div>
          </div>

          {/* Language Selector */}
          {availableLanguages.length > 1 && (
            <div className="border-b border-gray-700 p-4">
              <div className="flex space-x-2">
                {availableLanguages.map(lang => (
                  <button
                    key={lang}
                    onClick={() => setSelectedLanguage(lang)}
                    className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                      selectedLanguage === lang
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    {lang.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="flex border-b border-gray-700">
            {[
              { id: 'insights', label: 'Mistake Analysis', icon: '📊' },
              { id: 'schedule', label: 'Review Schedule', icon: '📅' }
            ].map(({ id, label, icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id as any)}
                className={`flex-1 flex items-center justify-center gap-2 py-4 px-6 transition-colors ${
                  activeTab === id
                    ? 'bg-purple-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700'
                }`}
              >
                <span>{icon}</span>
                {label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="p-6 max-h-96 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : learningProfile && languageMistakes.length > 0 ? (
              <>
                {activeTab === 'insights' && (
                  <MistakeAnalysis mistakes={learningProfile.mistakePatterns} languageCode={selectedLanguage} />
                )}
                {activeTab === 'schedule' && (
                  <SpacedRepetitionSchedule mistakes={languageMistakes} />
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📚</div>
                <p className="text-gray-400 text-lg mb-2">No learning data yet</p>
                <p className="text-gray-500 text-sm">
                  Start practicing to get personalized insights and mistake analysis!
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};