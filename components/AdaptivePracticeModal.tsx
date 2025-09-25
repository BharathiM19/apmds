import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { 
  createDailyPracticeSet, 
  createWeeklyPracticeSet, 
  createSpacedRepetitionSet,
  getActivePracticeSets,
  getUserLearningProfile,
  PracticeSet,
  MistakePattern,
  UserLearningProfile
} from '../services/adaptiveLearningService';
import { Language } from '../types';

interface AdaptivePracticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedLanguage: Language;
  onStartPractice: (practiceSet: PracticeSet) => void;
}

interface PracticeSetCardProps {
  practiceSet: PracticeSet;
  onStart: () => void;
  isRecommended?: boolean;
}

const PracticeSetCard: React.FC<PracticeSetCardProps> = ({ practiceSet, onStart, isRecommended = false }) => {
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'daily': return '📅';
      case 'weekly': return '🗓️';
      case 'spaced_repetition': return '🧠';
      case 'mistake_focused': return '🎯';
      default: return '📚';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'daily': return 'from-blue-500 to-cyan-500';
      case 'weekly': return 'from-purple-500 to-pink-500';
      case 'spaced_repetition': return 'from-green-500 to-emerald-500';
      case 'mistake_focused': return 'from-orange-500 to-red-500';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'text-green-400';
      case 'intermediate': return 'text-yellow-400';
      case 'advanced': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ scale: 1.02, y: -5 }}
      className={`relative p-6 rounded-2xl border transition-all duration-300 cursor-pointer ${
        isRecommended 
          ? 'bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-400/60 shadow-2xl shadow-yellow-500/20' 
          : 'bg-gray-800/70 border-gray-600/50 hover:border-blue-400/50'
      }`}
      onClick={onStart}
    >
      {/* Recommended badge */}
      {isRecommended && (
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          className="absolute -top-3 -right-3 bg-gradient-to-r from-yellow-400 to-orange-500 text-black text-xs px-3 py-1 rounded-full font-black shadow-lg"
        >
          ⭐ RECOMMENDED
        </motion.div>
      )}

      {/* Background pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-20 h-20 bg-white rounded-full -translate-y-10 translate-x-10"></div>
        <div className="absolute bottom-0 left-0 w-16 h-16 bg-white rounded-full translate-y-8 -translate-x-8"></div>
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getTypeColor(practiceSet.type)} flex items-center justify-center text-2xl shadow-lg`}>
              {getTypeIcon(practiceSet.type)}
            </div>
            <div>
              <h3 className="text-lg font-bold text-white capitalize">
                {practiceSet.type.replace('_', ' ')} Practice
              </h3>
              <p className={`text-sm font-semibold ${getDifficultyColor(practiceSet.difficulty)}`}>
                {practiceSet.difficulty.toUpperCase()}
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-400">Duration</div>
            <div className="text-lg font-bold text-white">{practiceSet.estimatedDuration}m</div>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-gray-300 text-sm">Sentences</span>
            <span className="text-white font-semibold">{practiceSet.sentences.length}</span>
          </div>
          
          {practiceSet.targetMistakes.length > 0 && (
            <div>
              <div className="text-gray-300 text-sm mb-2">Focus Words</div>
              <div className="flex flex-wrap gap-2">
                {practiceSet.targetMistakes.slice(0, 3).map((word, index) => (
                  <span 
                    key={index}
                    className="bg-blue-500/20 text-blue-300 px-2 py-1 rounded-full text-xs font-medium"
                  >
                    {word}
                  </span>
                ))}
                {practiceSet.targetMistakes.length > 3 && (
                  <span className="text-gray-400 text-xs">
                    +{practiceSet.targetMistakes.length - 3} more
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Expires info */}
          <div className="pt-3 border-t border-gray-700">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-400">
                Expires: {new Date(practiceSet.expiresAt).toLocaleDateString()}
              </span>
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full font-semibold transition-colors"
              >
                Start Practice →
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

interface MistakeInsightProps {
  mistakes: MistakePattern[];
}

const MistakeInsights: React.FC<MistakeInsightProps> = ({ mistakes }) => {
  const topMistakes = mistakes
    .sort((a, b) => b.mistakeCount - a.mistakeCount)
    .slice(0, 5);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-gray-800/70 rounded-2xl p-6 border border-gray-600/50"
    >
      <h3 className="text-xl font-bold text-white mb-4 flex items-center">
        🎯 Your Focus Areas
      </h3>
      
      {topMistakes.length > 0 ? (
        <div className="space-y-3">
          {topMistakes.map((mistake, index) => (
            <motion.div
              key={mistake.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg"
            >
              <div className="flex-1">
                <div className="font-semibold text-white">{mistake.word}</div>
                <div className="text-sm text-gray-400">{mistake.commonError}</div>
              </div>
              <div className="text-right">
                <div className={`text-sm font-semibold ${
                  mistake.difficulty === 'hard' ? 'text-red-400' :
                  mistake.difficulty === 'medium' ? 'text-yellow-400' : 'text-green-400'
                }`}>
                  {mistake.difficulty.toUpperCase()}
                </div>
                <div className="text-xs text-gray-500">
                  {mistake.mistakeCount} mistakes
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <div className="text-4xl mb-2">🎉</div>
          <p className="text-gray-400">No common mistakes yet!</p>
          <p className="text-sm text-gray-500">Keep practicing to get personalized insights</p>
        </div>
      )}
    </motion.div>
  );
};

export const AdaptivePracticeModal: React.FC<AdaptivePracticeModalProps> = ({ 
  isOpen, 
  onClose, 
  selectedLanguage,
  onStartPractice 
}) => {
  const { currentUser } = useAuth();
  const [practiceSets, setPracticeSets] = useState<PracticeSet[]>([]);
  const [learningProfile, setLearningProfile] = useState<UserLearningProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && currentUser) {
      loadData();
    }
  }, [isOpen, currentUser, selectedLanguage]);

  const loadData = async () => {
    if (!currentUser) return;

    try {
      setLoading(true);
      const [activeSets, profile] = await Promise.all([
        getActivePracticeSets(currentUser.uid),
        getUserLearningProfile(currentUser.uid)
      ]);

      // Filter sets for current language
      const languageSets = activeSets.filter(set => set.languageCode === selectedLanguage.code);
      setPracticeSets(languageSets);
      setLearningProfile(profile);
    } catch (error) {
      console.error('Error loading adaptive practice data:', error);
    } finally {
      setLoading(false);
    }
  };

  const createPracticeSet = async (type: 'daily' | 'weekly' | 'spaced_repetition') => {
    if (!currentUser) return;

    try {
      setCreating(type);
      let newSet: PracticeSet | null = null;

      switch (type) {
        case 'daily':
          newSet = await createDailyPracticeSet(currentUser.uid, selectedLanguage.code);
          break;
        case 'weekly':
          newSet = await createWeeklyPracticeSet(currentUser.uid, selectedLanguage.code);
          break;
        case 'spaced_repetition':
          newSet = await createSpacedRepetitionSet(currentUser.uid, selectedLanguage.code);
          break;
      }

      if (newSet) {
        setPracticeSets(prev => [...prev, newSet]);
      }
    } catch (error) {
      console.error('Error creating practice set:', error);
    } finally {
      setCreating(null);
    }
  };

  const handleStartPractice = (practiceSet: PracticeSet) => {
    onStartPractice(practiceSet);
    onClose();
  };

  if (!isOpen) return null;

  const languageMistakes = learningProfile?.mistakePatterns?.filter(
    m => m.languageCode === selectedLanguage.code
  ) || [];

  const hasSpacedRepetitionDue = languageMistakes.some(
    m => new Date(m.nextReviewDate) <= new Date() && !m.mastered
  );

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
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold flex items-center">
                  🧠 Smart Practice
                </h2>
                <p className="text-blue-100 mt-1">
                  Personalized practice sets for {selectedLanguage.name}
                </p>
              </div>
              <button
                onClick={onClose}
                className="text-white hover:text-blue-200 text-2xl font-bold"
              >
                ×
              </button>
            </div>
          </div>

          <div className="p-6 max-h-96 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Practice Sets */}
                <div className="lg:col-span-2 space-y-6">
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-4">Available Practice Sets</h3>
                    
                    {practiceSets.length > 0 ? (
                      <div className="space-y-4">
                        {practiceSets.map((set, index) => (
                          <PracticeSetCard
                            key={set.id}
                            practiceSet={set}
                            onStart={() => handleStartPractice(set)}
                            isRecommended={index === 0}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <div className="text-4xl mb-4">📚</div>
                        <p className="text-gray-400 text-lg mb-4">No active practice sets</p>
                        <p className="text-gray-500 text-sm">Create a new practice set to get started!</p>
                      </div>
                    )}
                  </div>

                  {/* Create New Sets */}
                  <div>
                    <h3 className="text-xl font-bold text-white mb-4">Create New Practice Set</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {[
                        { type: 'daily', label: 'Daily Practice', icon: '📅', desc: '5 sentences, 15 min' },
                        { type: 'weekly', label: 'Weekly Challenge', icon: '🗓️', desc: '10 sentences, 30 min' },
                        { type: 'spaced_repetition', label: 'Review Session', icon: '🧠', desc: 'Focus on mistakes' },
                        { type: 'conversation', label: 'Free Conversation', icon: '💬', desc: 'Natural dialogue practice' },
                        { type: 'storytelling', label: 'Story Practice', icon: '📖', desc: 'Narrative practice' }
                      ].map(({ type, label, icon, desc, disabled }) => (
                        <motion.button
                          key={type}
                          whileHover={!disabled ? { scale: 1.02 } : {}}
                          whileTap={!disabled ? { scale: 0.98 } : {}}
                          onClick={() => !disabled && createPracticeSet(type as any)}
                          disabled={disabled || creating === type}
                          className={`p-4 rounded-xl border transition-all ${
                            disabled 
                              ? 'bg-gray-700/50 border-gray-600 opacity-50 cursor-not-allowed'
                              : 'bg-gray-700 border-gray-600 hover:border-blue-500 hover:bg-blue-600/50 hover:shadow-lg hover:shadow-blue-500/20'
                          }`}
                        >
                          <div className="text-2xl mb-2">{icon}</div>
                          <div className="font-semibold text-white text-sm">{label}</div>
                          <div className="text-xs text-gray-400 mt-1">{desc}</div>
                          {creating === type && (
                            <div className="mt-2">
                              <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
                            </div>
                          )}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Mistake Insights Sidebar */}
                <div>
                  <MistakeInsights mistakes={languageMistakes} />
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};