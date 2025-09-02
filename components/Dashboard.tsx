import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { getUserProfile, getLeaderboard, UserProfile as UserProfileType } from '../services/userService';
import { TrophyIcon, FireIcon, CalendarIcon, UserIcon } from './Icons';

interface DashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ isOpen, onClose }) => {
  const { currentUser } = useAuth();
  const [profile, setProfile] = useState<UserProfileType | null>(null);
  const [leaderboard, setLeaderboard] = useState<UserProfileType[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'stats' | 'leaderboard'>('stats');

  useEffect(() => {
    if (currentUser && isOpen) {
      loadData();
    }
  }, [currentUser, isOpen]);

  const loadData = async () => {
    if (!currentUser) return;
    
    try {
      const [userProfile, leaderboardData] = await Promise.all([
        getUserProfile(currentUser.uid),
        getLeaderboard()
      ]);
      
      setProfile(userProfile);
      setLeaderboard(leaderboardData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !currentUser) return null;

  const getStreakMessage = (streak: number) => {
    if (streak === 0) return "Start your streak today!";
    if (streak === 1) return "Great start! Keep it up!";
    if (streak < 7) return "Building momentum!";
    if (streak < 30) return "You're on fire! 🔥";
    return "Incredible dedication! 🏆";
  };

  const getProgressPercentage = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  return (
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
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
          <h2 className="text-3xl font-bold">Your Progress Dashboard</h2>
          <p className="text-blue-100 mt-1">Track your pronunciation journey</p>
        </div>

        <div className="flex border-b border-gray-700">
          {[
            { id: 'stats', label: 'Your Stats', icon: CalendarIcon },
            { id: 'leaderboard', label: 'Leaderboard', icon: TrophyIcon },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`flex-1 flex items-center justify-center gap-2 py-4 px-6 transition-colors ${
                activeTab === id
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-700'
              }`}
            >
              <Icon className="w-5 h-5" />
              {label}
            </button>
          ))}
        </div>

        <div className="p-6 max-h-96 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <>
              {activeTab === 'stats' && profile && (
                <div className="space-y-6">
                  {/* Key Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 text-white">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-blue-100 text-sm">Total Sessions</p>
                          <p className="text-3xl font-bold">{profile.totalPracticeSessions}</p>
                        </div>
                        <CalendarIcon className="w-8 h-8 text-blue-200" />
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-orange-500 to-red-600 rounded-xl p-6 text-white">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-orange-100 text-sm">Current Streak</p>
                          <p className="text-3xl font-bold">{profile.streakDays}</p>
                          <p className="text-orange-200 text-xs mt-1">{getStreakMessage(profile.streakDays)}</p>
                        </div>
                        <FireIcon className="w-8 h-8 text-orange-200" />
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl p-6 text-white">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-green-100 text-sm">Achievements</p>
                          <p className="text-3xl font-bold">{profile.achievements.length}</p>
                        </div>
                        <TrophyIcon className="w-8 h-8 text-green-200" />
                      </div>
                    </div>
                  </div>

                  {/* Progress Goals */}
                  <div className="bg-gray-700 rounded-xl p-6">
                    <h3 className="text-xl font-semibold text-white mb-4">Progress Goals</h3>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-gray-300">Weekly Goal (7 sessions)</span>
                          <span className="text-gray-300">{Math.min(profile.totalPracticeSessions % 7, 7)}/7</span>
                        </div>
                        <div className="w-full bg-gray-600 rounded-full h-2">
                          <div 
                            className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${getProgressPercentage(profile.totalPracticeSessions % 7, 7)}%` }}
                          ></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-gray-300">Monthly Goal (30 sessions)</span>
                          <span className="text-gray-300">{Math.min(profile.totalPracticeSessions % 30, 30)}/30</span>
                        </div>
                        <div className="w-full bg-gray-600 rounded-full h-2">
                          <div 
                            className="bg-purple-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${getProgressPercentage(profile.totalPracticeSessions % 30, 30)}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Recent Activity */}
                  <div className="bg-gray-700 rounded-xl p-6">
                    <h3 className="text-xl font-semibold text-white mb-4">Recent Activity</h3>
                    {profile.practiceHistory.length > 0 ? (
                      <div className="space-y-3">
                        {profile.practiceHistory.slice(0, 5).map((session, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-gray-600 rounded-lg">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                                {session.languageCode.toUpperCase()}
                              </div>
                              <div>
                                <p className="text-white font-medium">{session.languageCode} Practice</p>
                                <p className="text-gray-400 text-sm">
                                  {new Date(session.timestamp).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-green-400 font-semibold">{session.overallScore}%</p>
                              <p className="text-gray-400 text-sm">Score</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-400 text-center py-8">
                        No practice sessions yet. Start practicing to see your progress!
                      </p>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'leaderboard' && (
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-white mb-4">Top Practitioners</h3>
                  {leaderboard.length > 0 ? (
                    <div className="space-y-3">
                      {leaderboard.map((user, index) => (
                        <div 
                          key={user.uid} 
                          className={`flex items-center gap-4 p-4 rounded-xl transition-colors ${
                            user.uid === currentUser?.uid 
                              ? 'bg-blue-600/20 border border-blue-500/30' 
                              : 'bg-gray-700'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                            index === 0 ? 'bg-yellow-500 text-yellow-900' :
                            index === 1 ? 'bg-gray-400 text-gray-900' :
                            index === 2 ? 'bg-orange-600 text-orange-100' :
                            'bg-gray-600 text-gray-300'
                          }`}>
                            {index + 1}
                          </div>
                          
                          <div className="flex items-center gap-3 flex-1">
                            <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center">
                              <UserIcon className="w-6 h-6 text-gray-300" />
                            </div>
                            <div>
                              <p className="text-white font-medium">
                                {user.displayName}
                                {user.uid === currentUser?.uid && (
                                  <span className="text-blue-400 text-sm ml-2">(You)</span>
                                )}
                              </p>
                              <p className="text-gray-400 text-sm">
                                {user.streakDays} day streak
                              </p>
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <p className="text-white font-semibold">{user.totalPracticeSessions}</p>
                            <p className="text-gray-400 text-sm">sessions</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-400 text-center py-8">
                      No leaderboard data available yet.
                    </p>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};