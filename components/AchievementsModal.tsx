import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { getUserProfile, UserProfile } from '../services/userService';
import { Achievement } from '../types';
import { ACHIEVEMENTS } from '../services/gamificationService';

interface AchievementsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface AchievementCardProps {
  achievement: Achievement;
  isUnlocked: boolean;
  progress?: number;
  target?: number;
}

const AchievementCard: React.FC<AchievementCardProps> = ({ 
  achievement, 
  isUnlocked, 
  progress = 0, 
  target = 1 
}) => {
  const progressPercentage = target > 1 ? Math.min((progress / target) * 100, 100) : 100;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotateX: -15 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      whileHover={{ 
        scale: 1.05, 
        rotateY: 5,
        z: 50,
        transition: { type: "spring", stiffness: 300, damping: 20 }
      }}
      className={`relative p-8 rounded-3xl border transition-all duration-500 transform-gpu ${
        isUnlocked 
          ? 'bg-gradient-to-br from-yellow-500/30 via-orange-500/20 to-red-500/30 border-yellow-400/60 shadow-2xl shadow-yellow-500/40' 
          : 'bg-gray-800/50 border-gray-600/50 opacity-60 backdrop-blur-sm'
      }`}
      style={{
        transformStyle: 'preserve-3d'
      }}
    >
      {/* Unlock indicator */}
      {isUnlocked && (
        <div className="absolute -top-2 -right-2 bg-yellow-500 text-black text-xs px-2 py-1 rounded-full font-bold">
          ✓
        </div>
      )}
      
      <div className="text-center">
        <div className={`text-6xl mb-4 ${isUnlocked ? '' : 'grayscale'}`}>
          {achievement.icon}
        </div>
        
        <h3 className={`text-xl font-bold mb-2 ${isUnlocked ? 'text-yellow-400' : 'text-gray-400'}`}>
          {achievement.title}
        </h3>
        
        <p className={`text-sm mb-4 ${isUnlocked ? 'text-gray-300' : 'text-gray-500'}`}>
          {achievement.description}
        </p>
        
        {/* Progress bar for achievements with targets */}
        {target > 1 && (
          <div className="mb-4">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-400">Progress</span>
              <span className="text-gray-400">{progress}/{target}</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all duration-500 ${
                  isUnlocked ? 'bg-gradient-to-r from-yellow-400 to-orange-500' : 'bg-gray-600'
                }`}
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        )}
        
        {/* Unlock date */}
        {isUnlocked && achievement.unlockedAt && (
          <p className="text-xs text-blue-400">
            Unlocked {new Date(achievement.unlockedAt).toLocaleDateString()}
          </p>
        )}
        
        {/* Locked message */}
        {!isUnlocked && (
          <p className="text-xs text-gray-500 italic">
            {target > 1 ? `${target - progress} more to unlock` : 'Keep practicing to unlock!'}
          </p>
        )}
      </div>
    </motion.div>
  );
};

export const AchievementsModal: React.FC<AchievementsModalProps> = ({ isOpen, onClose }) => {
  const { currentUser } = useAuth();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  useEffect(() => {
    const loadUserProfile = async () => {
      if (currentUser && isOpen) {
        try {
          const profile = await getUserProfile(currentUser.uid);
          setUserProfile(profile);
        } catch (error) {
          console.error('Error loading user profile:', error);
        } finally {
          setLoading(false);
        }
      }
    };

    loadUserProfile();
  }, [currentUser, isOpen]);

  if (!isOpen) return null;

  const getAchievementProgress = (achievementId: string) => {
    if (!userProfile) return { progress: 0, target: 1 };
    
    const stats = userProfile.userStats;
    const streak = userProfile.streakData;
    const xp = userProfile.xpData;
    
    switch (achievementId) {
      case 'dedicated_learner':
        return { progress: stats?.totalSessions || 0, target: 10 };
      case 'practice_master':
        return { progress: stats?.totalSessions || 0, target: 50 };
      case 'pronunciation_expert':
        return { progress: stats?.totalSessions || 0, target: 100 };
      case 'three_day_streak':
        return { progress: streak?.currentStreak || 0, target: 3 };
      case 'week_warrior':
        return { progress: streak?.currentStreak || 0, target: 7 };
      case 'monthly_master':
        return { progress: streak?.currentStreak || 0, target: 30 };
      case 'high_achiever':
        const highScores = userProfile.practiceHistory?.filter(p => p.score >= 90).length || 0;
        return { progress: highScores, target: 10 };
      case 'polyglot_beginner':
        const languages1 = Object.keys(stats?.languageStats || {}).length;
        return { progress: languages1, target: 3 };
      case 'polyglot_master':
        const languages2 = Object.keys(stats?.languageStats || {}).length;
        return { progress: languages2, target: 6 };
      case 'xp_collector':
        return { progress: xp?.totalXP || 0, target: 1000 };
      case 'xp_master':
        return { progress: xp?.totalXP || 0, target: 5000 };
      default:
        return { progress: 1, target: 1 };
    }
  };

  const allAchievements = Object.values(ACHIEVEMENTS);
  const unlockedIds = userProfile?.achievements?.map(a => a.id) || [];
  
  const filteredAchievements = allAchievements.filter(achievement => {
    const isUnlocked = unlockedIds.includes(achievement.id);
    if (filter === 'unlocked') return isUnlocked;
    if (filter === 'locked') return !isUnlocked;
    return true;
  });

  const unlockedCount = unlockedIds.length;
  const totalCount = allAchievements.length;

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
          <div className="bg-gradient-to-r from-yellow-500 to-orange-600 p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold flex items-center">
                  🏆 Achievements
                </h2>
                <p className="text-yellow-100 mt-1">
                  {unlockedCount} of {totalCount} achievements unlocked
                </p>
              </div>
              <button
                onClick={onClose}
                className="text-white hover:text-yellow-200 text-2xl font-bold"
              >
                ×
              </button>
            </div>
            
            {/* Progress bar */}
            <div className="mt-4">
              <div className="flex justify-between text-sm mb-2">
                <span>Overall Progress</span>
                <span>{Math.round((unlockedCount / totalCount) * 100)}%</span>
              </div>
              <div className="w-full bg-yellow-600/30 rounded-full h-2">
                <div 
                  className="bg-white h-2 rounded-full transition-all duration-500"
                  style={{ width: `${(unlockedCount / totalCount) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Filter tabs */}
          <div className="flex border-b border-gray-700">
            {[
              { id: 'all', label: 'All', count: totalCount },
              { id: 'unlocked', label: 'Unlocked', count: unlockedCount },
              { id: 'locked', label: 'Locked', count: totalCount - unlockedCount },
            ].map(({ id, label, count }) => (
              <button
                key={id}
                onClick={() => setFilter(id as any)}
                className={`flex-1 py-4 px-6 transition-colors ${
                  filter === id
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700'
                }`}
              >
                {label} ({count})
              </button>
            ))}
          </div>

          {/* Achievements grid */}
          <div className="p-6 max-h-96 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAchievements.map((achievement) => {
                  const isUnlocked = unlockedIds.includes(achievement.id);
                  const { progress, target } = getAchievementProgress(achievement.id);
                  const unlockedAchievement = userProfile?.achievements?.find(a => a.id === achievement.id);
                  
                  return (
                    <AchievementCard
                      key={achievement.id}
                      achievement={unlockedAchievement || { ...achievement, unlockedAt: undefined }}
                      isUnlocked={isUnlocked}
                      progress={progress}
                      target={target}
                    />
                  );
                })}
              </div>
            )}
            
            {filteredAchievements.length === 0 && !loading && (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🎯</div>
                <p className="text-gray-400 text-lg">
                  {filter === 'unlocked' ? 'No achievements unlocked yet!' : 'No achievements found'}
                </p>
                <p className="text-gray-500 text-sm mt-2">
                  Keep practicing to unlock amazing achievements!
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};