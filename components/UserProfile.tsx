import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { getUserProfile, updateUserProfile, UserProfile as UserProfileType } from '../services/userService';
import { UserIcon, TrophyIcon, FireIcon, CalendarIcon, SettingsIcon } from './Icons';

interface UserProfileProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({ isOpen, onClose }) => {
  const { currentUser, logout } = useAuth();
  const [profile, setProfile] = useState<UserProfileType | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'achievements' | 'settings'>('overview');

  useEffect(() => {
    if (currentUser && isOpen) {
      loadProfile();
    }
  }, [currentUser, isOpen]);

  const loadProfile = async () => {
    if (!currentUser) return;
    
    try {
      const userProfile = await getUserProfile(currentUser.uid);
      setProfile(userProfile);
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      onClose();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const updatePreferences = async (preferences: Partial<UserProfileType['preferences']>) => {
    if (!currentUser || !profile) return;
    
    const updatedPreferences = { ...profile.preferences, ...preferences };
    await updateUserProfile(currentUser.uid, { preferences: updatedPreferences });
    setProfile({ ...profile, preferences: updatedPreferences });
  };

  if (!isOpen || !currentUser) return null;

  const achievements = [
    { id: 'first_practice', name: 'First Steps', description: 'Complete your first practice session', icon: '🎯' },
    { id: 'dedicated_learner', name: 'Dedicated Learner', description: 'Complete 10 practice sessions', icon: '📚' },
    { id: 'practice_master', name: 'Practice Master', description: 'Complete 50 practice sessions', icon: '🏆' },
    { id: 'pronunciation_expert', name: 'Pronunciation Expert', description: 'Complete 100 practice sessions', icon: '👑' },
    { id: 'three_day_streak', name: 'Getting Started', description: 'Practice for 3 days in a row', icon: '🔥' },
    { id: 'week_warrior', name: 'Week Warrior', description: 'Practice for 7 days in a row', icon: '⚡' },
    { id: 'monthly_master', name: 'Monthly Master', description: 'Practice for 30 days in a row', icon: '💎' },
  ];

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
        className="bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <UserIcon className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{profile?.displayName || currentUser.displayName}</h2>
              <p className="text-blue-100">{currentUser.email}</p>
            </div>
          </div>
        </div>

        <div className="flex border-b border-gray-700">
          {[
            { id: 'overview', label: 'Overview', icon: UserIcon },
            { id: 'achievements', label: 'Achievements', icon: TrophyIcon },
            { id: 'settings', label: 'Settings', icon: SettingsIcon },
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
              {activeTab === 'overview' && profile && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-700 rounded-lg p-4 text-center">
                      <div className="flex items-center justify-center mb-2">
                        <CalendarIcon className="w-6 h-6 text-blue-400" />
                      </div>
                      <div className="text-2xl font-bold text-white">{profile.totalPracticeSessions}</div>
                      <div className="text-gray-400 text-sm">Practice Sessions</div>
                    </div>
                    <div className="bg-gray-700 rounded-lg p-4 text-center">
                      <div className="flex items-center justify-center mb-2">
                        <FireIcon className="w-6 h-6 text-orange-400" />
                      </div>
                      <div className="text-2xl font-bold text-white">{profile.streakDays}</div>
                      <div className="text-gray-400 text-sm">Day Streak</div>
                    </div>
                  </div>

                  <div className="bg-gray-700 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-white mb-3">Recent Activity</h3>
                    {profile.practiceHistory.length > 0 ? (
                      <div className="space-y-2">
                        {profile.practiceHistory.slice(0, 5).map((session, index) => (
                          <div key={index} className="flex justify-between items-center py-2 border-b border-gray-600 last:border-b-0">
                            <div>
                              <div className="text-white font-medium">{session.languageCode}</div>
                              <div className="text-gray-400 text-sm">
                                {new Date(session.timestamp).toLocaleDateString()}
                              </div>
                            </div>
                            <div className="text-green-400 font-semibold">
                              {session.overallScore}%
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-400">No practice sessions yet. Start practicing to see your progress!</p>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'achievements' && profile && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white mb-4">Your Achievements</h3>
                  <div className="grid gap-3">
                    {achievements.map((achievement) => {
                      const isUnlocked = profile.achievements.includes(achievement.id);
                      return (
                        <div
                          key={achievement.id}
                          className={`flex items-center gap-4 p-4 rounded-lg transition-colors ${
                            isUnlocked
                              ? 'bg-gradient-to-r from-yellow-600/20 to-orange-600/20 border border-yellow-500/30'
                              : 'bg-gray-700 opacity-60'
                          }`}
                        >
                          <div className="text-2xl">{achievement.icon}</div>
                          <div className="flex-1">
                            <div className={`font-semibold ${isUnlocked ? 'text-yellow-400' : 'text-gray-400'}`}>
                              {achievement.name}
                            </div>
                            <div className="text-gray-400 text-sm">{achievement.description}</div>
                          </div>
                          {isUnlocked && (
                            <TrophyIcon className="w-6 h-6 text-yellow-400" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'settings' && profile && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Preferences</h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-white font-medium">Notifications</div>
                        <div className="text-gray-400 text-sm">Receive practice reminders</div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={profile.preferences.notifications}
                          onChange={(e) => updatePreferences({ notifications: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-white font-medium">Auto-play Audio</div>
                        <div className="text-gray-400 text-sm">Automatically play pronunciation examples</div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={profile.preferences.autoPlay}
                          onChange={(e) => updatePreferences({ autoPlay: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-gray-700">
                    <button
                      onClick={handleLogout}
                      className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};