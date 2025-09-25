import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { getUserProfile, UserProfile as UserProfileType } from '../services/userService';
import { GithubIcon, InfoIcon, TrophyIcon, UserIcon, HistoryIcon } from './Icons';

interface AppHeaderProps {
  onOpenAbout: () => void;
  onOpenDashboard: () => void;
  onOpenProfile: () => void;
  onOpenHistory: () => void;
  onOpenChallenges?: () => void;
  onOpenProHub?: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  onOpenAbout,
  onOpenDashboard,
  onOpenProfile,
  onOpenHistory,
  onOpenChallenges,
  onOpenProHub
}) => {
  const { currentUser, logout } = useAuth();
  const [profile, setProfile] = useState<UserProfileType | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    if (currentUser) {
      loadProfile();
    }
  }, [currentUser]);

  const loadProfile = async () => {
    if (!currentUser) return;
    try {
      const userProfile = await getUserProfile(currentUser.uid);
      setProfile(userProfile);
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setShowDropdown(false);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="flex justify-between items-center mb-6">
      <motion.h1 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="text-3xl sm:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-300"
      >
        PronouncePro AI
      </motion.h1>
      
      <div className="flex items-center gap-4">
        {/* Action Buttons */}
        {onOpenProHub && (
          <button 
            onClick={onOpenProHub} 
            className="text-gray-200 bg-blue-600/80 hover:bg-blue-600 px-3 py-1.5 rounded-full font-semibold hidden md:block" 
            aria-label="Open Pronunciation Pro"
          >
            Pronunciation Pro
          </button>
        )}
        {onOpenChallenges && (
          <button 
            onClick={onOpenChallenges} 
            className="text-gray-400 hover:text-white transition-colors text-sm bg-gray-700/60 px-3 py-1 rounded-full hidden sm:block" 
            aria-label="Open challenges"
          >
            🎮 Challenges
          </button>
        )}
        <button 
          onClick={onOpenDashboard} 
          className="text-gray-400 hover:text-white transition-colors" 
          aria-label="View dashboard"
        >
          <TrophyIcon className="w-7 h-7" />
        </button>
        
        <button 
          onClick={onOpenHistory} 
          className="text-gray-400 hover:text-white transition-colors" 
          aria-label="View practice history"
        >
          <HistoryIcon className="w-7 h-7" />
        </button>
        
        <button 
          onClick={onOpenAbout} 
          className="text-gray-400 hover:text-white transition-colors" 
          aria-label="About this project"
        >
          <InfoIcon className="w-7 h-7" />
        </button>
        
        <a 
          href="https://github.com/google-gemini-pro/react-pronunciation-mistake-detection" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="text-gray-400 hover:text-white transition-colors" 
          aria-label="View on GitHub"
        >
          <GithubIcon className="w-7 h-7" />
        </a>

        {/* User Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-3 bg-gray-700 hover:bg-gray-600 rounded-full px-4 py-2 transition-colors"
          >
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
              {currentUser?.displayName ? getInitials(currentUser.displayName) : 'U'}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-white font-medium text-sm">
                {currentUser?.displayName || 'User'}
              </p>
              {profile && (
                <p className="text-gray-400 text-xs">
                  {profile.totalPracticeSessions} sessions • {profile.streakDays} day streak
                </p>
              )}
            </div>
          </button>

          <AnimatePresence>
            {showDropdown && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="absolute right-0 mt-2 w-64 bg-gray-800 rounded-xl shadow-2xl border border-gray-700 z-50"
              >
                <div className="p-4 border-b border-gray-700">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
                      {currentUser?.displayName ? getInitials(currentUser.displayName) : 'U'}
                    </div>
                    <div>
                      <p className="text-white font-medium">
                        {currentUser?.displayName || 'User'}
                      </p>
                      <p className="text-gray-400 text-sm">
                        {currentUser?.email}
                      </p>
                    </div>
                  </div>
                  
                  {profile && (
                    <div className="mt-3 grid grid-cols-2 gap-2 text-center">
                      <div className="bg-gray-700 rounded-lg p-2">
                        <p className="text-blue-400 font-semibold text-lg">
                          {profile.totalPracticeSessions}
                        </p>
                        <p className="text-gray-400 text-xs">Sessions</p>
                      </div>
                      <div className="bg-gray-700 rounded-lg p-2">
                        <p className="text-orange-400 font-semibold text-lg">
                          {profile.streakDays}
                        </p>
                        <p className="text-gray-400 text-xs">Day Streak</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-2">
                  <button
                    onClick={() => {
                      onOpenProfile();
                      setShowDropdown(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    <UserIcon className="w-5 h-5" />
                    Profile Settings
                  </button>
                  
                  <button
                    onClick={() => {
                      onOpenDashboard();
                      setShowDropdown(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    <TrophyIcon className="w-5 h-5" />
                    Dashboard
                  </button>
                  
                  <hr className="my-2 border-gray-700" />
                  
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2 text-red-400 hover:text-red-300 hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Sign Out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};