import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { getLeaderboard, UserProfile } from '../services/userService';

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface LeaderboardEntryProps {
  user: UserProfile;
  rank: number;
  currentUserId?: string;
  metric: 'xp' | 'streak' | 'sessions';
}

const LeaderboardEntry: React.FC<LeaderboardEntryProps> = ({ user, rank, currentUserId, metric }) => {
  const isCurrentUser = user.uid === currentUserId;
  
  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return `#${rank}`;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1: return 'from-yellow-400 via-yellow-500 to-orange-500';
      case 2: return 'from-gray-300 via-gray-400 to-gray-500';
      case 3: return 'from-orange-400 via-orange-500 to-red-500';
      default: return 'from-gray-600 to-gray-700';
    }
  };

  const getRankGlow = (rank: number) => {
    switch (rank) {
      case 1: return 'shadow-yellow-500/50';
      case 2: return 'shadow-gray-400/50';
      case 3: return 'shadow-orange-500/50';
      default: return 'shadow-gray-600/30';
    }
  };

  const getMetricValue = (user: UserProfile, metric: string) => {
    switch (metric) {
      case 'xp':
        return user.xpData?.totalXP || 0;
      case 'streak':
        return user.streakData?.currentStreak || 0;
      case 'sessions':
        return user.userStats?.totalSessions || 0;
      default:
        return 0;
    }
  };

  const getMetricLabel = (metric: string) => {
    switch (metric) {
      case 'xp': return 'XP';
      case 'streak': return 'day streak';
      case 'sessions': return 'sessions';
      default: return '';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, x: -50 }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      transition={{ 
        delay: rank * 0.05,
        type: "spring",
        stiffness: 200,
        damping: 20
      }}
      whileHover={{ 
        scale: 1.02, 
        y: -2,
        transition: { type: "spring", stiffness: 400, damping: 25 }
      }}
      className={`flex items-center p-6 rounded-2xl transition-all duration-300 relative overflow-hidden ${
        isCurrentUser 
          ? 'bg-gradient-to-r from-blue-600/30 via-purple-600/20 to-pink-600/30 border-2 border-blue-400/60 shadow-2xl shadow-blue-500/30' 
          : 'bg-gray-800/70 hover:bg-gray-700/80 border border-gray-600/50 backdrop-blur-sm'
      }`}
    >
      {/* Rank */}
      <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-white bg-gradient-to-br ${getRankColor(rank)} mr-4`}>
        {typeof getRankIcon(rank) === 'string' && getRankIcon(rank).startsWith('#') ? (
          <span className="text-sm">{getRankIcon(rank)}</span>
        ) : (
          <span className="text-lg">{getRankIcon(rank)}</span>
        )}
      </div>

      {/* User info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center space-x-2">
          <h3 className={`font-semibold truncate ${isCurrentUser ? 'text-blue-400' : 'text-white'}`}>
            {user.displayName}
          </h3>
          {isCurrentUser && (
            <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full font-bold">
              YOU
            </span>
          )}
        </div>
        <div className="flex items-center space-x-4 mt-1">
          <span className="text-gray-400 text-sm">
            Level {user.xpData?.level || 1}
          </span>
          {user.streakData?.currentStreak && user.streakData.currentStreak > 0 && (
            <span className="text-orange-400 text-sm flex items-center">
              🔥 {user.streakData.currentStreak}
            </span>
          )}
        </div>
      </div>

      {/* Metric value */}
      <div className="text-right">
        <div className={`text-xl font-bold ${isCurrentUser ? 'text-blue-400' : 'text-white'}`}>
          {getMetricValue(user, metric).toLocaleString()}
        </div>
        <div className="text-gray-400 text-sm">
          {getMetricLabel(metric)}
        </div>
      </div>
    </motion.div>
  );
};

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({ isOpen, onClose }) => {
  const { currentUser } = useAuth();
  const [leaderboard, setLeaderboard] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [metric, setMetric] = useState<'xp' | 'streak' | 'sessions'>('xp');
  const [timeframe, setTimeframe] = useState<'all' | 'week' | 'month'>('all');

  useEffect(() => {
    const loadLeaderboard = async () => {
      if (isOpen) {
        try {
          setLoading(true);
          const data = await getLeaderboard();
          
          // Sort based on selected metric
          const sortedData = [...data].sort((a, b) => {
            switch (metric) {
              case 'xp':
                return (b.xpData?.totalXP || 0) - (a.xpData?.totalXP || 0);
              case 'streak':
                return (b.streakData?.currentStreak || 0) - (a.streakData?.currentStreak || 0);
              case 'sessions':
                return (b.userStats?.totalSessions || 0) - (a.userStats?.totalSessions || 0);
              default:
                return 0;
            }
          });
          
          setLeaderboard(sortedData);
        } catch (error) {
          console.error('Error loading leaderboard:', error);
        } finally {
          setLoading(false);
        }
      }
    };

    loadLeaderboard();
  }, [isOpen, metric, timeframe]);

  if (!isOpen) return null;

  const currentUserRank = leaderboard.findIndex(user => user.uid === currentUser?.uid) + 1;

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
          className="bg-gray-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold flex items-center">
                  🏆 Leaderboard
                </h2>
                <p className="text-purple-100 mt-1">
                  See how you stack up against other learners
                </p>
                {currentUserRank > 0 && (
                  <p className="text-purple-200 text-sm mt-2">
                    You're ranked #{currentUserRank} out of {leaderboard.length} users
                  </p>
                )}
              </div>
              <button
                onClick={onClose}
                className="text-white hover:text-purple-200 text-2xl font-bold"
              >
                ×
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="border-b border-gray-700">
            <div className="flex">
              {/* Metric selector */}
              <div className="flex flex-1">
                {[
                  { id: 'xp', label: 'Total XP', icon: '💎' },
                  { id: 'streak', label: 'Current Streak', icon: '🔥' },
                  { id: 'sessions', label: 'Total Sessions', icon: '📚' },
                ].map(({ id, label, icon }) => (
                  <button
                    key={id}
                    onClick={() => setMetric(id as any)}
                    className={`flex-1 flex items-center justify-center gap-2 py-4 px-4 transition-colors ${
                      metric === id
                        ? 'bg-purple-600 text-white'
                        : 'text-gray-400 hover:text-white hover:bg-gray-700'
                    }`}
                  >
                    <span>{icon}</span>
                    <span className="text-sm font-medium">{label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Leaderboard */}
          <div className="p-6 max-h-96 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : leaderboard.length > 0 ? (
              <div className="space-y-3">
                {leaderboard.slice(0, 50).map((user, index) => (
                  <LeaderboardEntry
                    key={user.uid}
                    user={user}
                    rank={index + 1}
                    currentUserId={currentUser?.uid}
                    metric={metric}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🏆</div>
                <p className="text-gray-400 text-lg">No leaderboard data available</p>
                <p className="text-gray-500 text-sm mt-2">
                  Be the first to start practicing and claim the top spot!
                </p>
              </div>
            )}
          </div>

          {/* Footer with user's position if not in top 10 */}
          {currentUserRank > 10 && (
            <div className="border-t border-gray-700 p-4">
              <div className="text-center text-gray-400 text-sm mb-3">Your Position</div>
              {leaderboard.find(u => u.uid === currentUser?.uid) && (
                <LeaderboardEntry
                  user={leaderboard.find(u => u.uid === currentUser?.uid)!}
                  rank={currentUserRank}
                  currentUserId={currentUser?.uid}
                  metric={metric}
                />
              )}
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};