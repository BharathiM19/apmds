import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { getUserProfile, UserProfile } from '../services/userService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { MagicCard } from './ui/magic-card';
import { BorderBeam } from './ui/border-beam';
import { AnimatedGridPattern } from './ui/animated-grid-pattern';
import { ShimmerButton } from './ui/shimmer-button';
import { NeonGradientCard } from './ui/neon-gradient-card';
import { RippleButton } from './ui/ripple-button';
import { PulsatingButton } from './ui/pulsating-button';
import { InteractiveHoverButton } from './ui/interactive-hover-button';
import { ModernLoader } from './ui/modern-loader';
import { ModernHeader } from './ui/modern-header';
import {
  Trophy,
  Target,
  Zap,
  Globe,
  Crown,
  Award,
  TrendingUp,
  Calendar,
  Star,
  User,
  Settings,
  BarChart3,
  Bell,
  Gamepad2
} from 'lucide-react';
import { Header } from './Header';
import { PracticeSession } from './PracticeSession';
import DailyChallengeCard from './DailyChallengeCard';
import ErrorHeatmap from './ErrorHeatmap';
import AchievementShowcase from './AchievementShowcase';
import MiniGamesHub from './MiniGamesHub';
import MiniGamePlayer from './MiniGamePlayer';
import NotificationCenter from './NotificationCenter';
import {
  DailyChallenge,
  ErrorHeatmap as ErrorHeatmapType,
  EnhancedAchievement,
  MiniGame,
  AppNotification
} from '../types';
import { useNavigate } from 'react-router-dom';

interface StudentDashboardProps {
  onNavigate?: (page: string) => void;
}

// Modern Stats Card Component with Magic UI
const StatCard: React.FC<{
  icon: React.ElementType;
  value: string | number;
  label: string;
  trend?: string;
  color?: string;
}> = ({ icon: Icon, value, label, trend, color = "blue" }) => {
  const gradientColors = {
    blue: { from: "#3b82f6", to: "#8b5cf6" },
    green: { from: "#10b981", to: "#059669" },
    orange: { from: "#f59e0b", to: "#d97706" },
    purple: { from: "#8b5cf6", to: "#7c3aed" }
  };

  const colors = gradientColors[color as keyof typeof gradientColors] || gradientColors.blue;

  return (
    <MagicCard
      className="group hover:shadow-xl transition-all duration-300 border-0 bg-white/80 backdrop-blur-sm relative overflow-hidden"
      gradientFrom={colors.from}
      gradientTo={colors.to}
      gradientOpacity={0.1}
    >
      <BorderBeam className="opacity-50" size={100} duration={12} delay={0} />
      <CardContent className="p-6 relative z-10">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-600">{label}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            {trend && (
              <motion.p
                className={`text-xs font-medium ${color === 'green' ? 'text-green-600' : 'text-blue-600'}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                {trend}
              </motion.p>
            )}
          </div>
          <motion.div
            className={`p-3 rounded-xl ${color === 'green' ? 'bg-green-50' :
              color === 'orange' ? 'bg-orange-50' :
                color === 'purple' ? 'bg-purple-50' : 'bg-blue-50'
              }`}
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
          >
            <Icon className={`w-6 h-6 ${color === 'green' ? 'text-green-600' :
              color === 'orange' ? 'text-orange-600' :
                color === 'purple' ? 'text-purple-600' : 'text-blue-600'
              }`} />
          </motion.div>
        </div>
      </CardContent>
    </MagicCard>
  );
};

// Modern Progress Chart with Magic UI
const ProgressChart: React.FC<{ userProfile: UserProfile | null }> = ({ userProfile }) => {
  const weeklyData = [65, 72, 78, 85, 88, 92, 89];
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const currentScore = userProfile?.userStats?.averageScore || 85;

  return (
    <MagicCard className="border-0 bg-white/80 backdrop-blur-sm relative overflow-hidden">
      <BorderBeam className="opacity-40" size={120} duration={10} delay={1} />
      <CardHeader className="pb-4 relative z-10">
        <CardTitle className="text-lg font-semibold text-gray-900">Weekly Progress</CardTitle>
        <CardDescription className="text-sm text-gray-600">Your pronunciation scores this week</CardDescription>
      </CardHeader>
      <CardContent className="relative z-10">
        <div className="space-y-6">
          {/* Current Score Circle */}
          <div className="flex items-center justify-center">
            <div className="relative w-32 h-32">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="#f3f4f6"
                  strokeWidth="8"
                  fill="none"
                />
                <motion.circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="url(#gradient)"
                  strokeWidth="8"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 40}`}
                  initial={{ strokeDashoffset: 2 * Math.PI * 40 }}
                  animate={{ strokeDashoffset: 2 * Math.PI * 40 * (1 - currentScore / 100) }}
                  transition={{ duration: 2, ease: "easeOut" }}
                />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <motion.div
                    className="text-2xl font-bold text-gray-900"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.5, delay: 1 }}
                  >
                    {currentScore}%
                  </motion.div>
                  <div className="text-xs text-gray-600">Average</div>
                </div>
              </div>
            </div>
          </div>

          {/* Weekly Bar Chart */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-gray-700">Daily Scores</h4>
            <div className="flex items-end justify-between h-20 space-x-2">
              {weeklyData.map((score, index) => (
                <div key={index} className="flex flex-col items-center flex-1 space-y-2">
                  <motion.div
                    className="bg-gradient-to-t from-blue-500 to-purple-500 rounded-t-sm w-full"
                    initial={{ height: 0 }}
                    animate={{ height: `${(score / 100) * 60}px` }}
                    transition={{ duration: 1, delay: index * 0.1 }}
                  />
                  <div className="text-xs text-gray-600">{days[index]}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </MagicCard>
  );
};

// Modern Achievement Badge with Magic UI
const AchievementBadge: React.FC<{
  icon: React.ElementType;
  title: string;
  unlocked: boolean;
}> = ({ icon: Icon, title, unlocked }) => (
  <motion.div
    className={`p-4 rounded-xl text-center transition-all duration-300 relative overflow-hidden ${unlocked
      ? 'bg-gradient-to-br from-blue-50 to-purple-50 hover:from-blue-100 hover:to-purple-100 cursor-pointer border border-blue-200/50'
      : 'bg-gray-50 opacity-50'
      }`}
    whileHover={unlocked ? { scale: 1.05, y: -2 } : {}}
    whileTap={unlocked ? { scale: 0.95 } : {}}
    transition={{ type: "spring", stiffness: 400, damping: 17 }}
  >
    {unlocked && (
      <div className="absolute inset-0 opacity-20">
        <AnimatedGridPattern numSquares={20} maxOpacity={0.3} duration={6} />
      </div>
    )}
    <motion.div
      initial={{ scale: 0, rotate: -180 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="relative z-10"
    >
      <Icon className={`w-8 h-8 mx-auto mb-2 ${unlocked ? 'text-blue-600' : 'text-gray-400'
        }`} />
      <p className={`text-sm font-medium ${unlocked ? 'text-gray-900' : 'text-gray-500'
        }`}>{title}</p>
    </motion.div>
  </motion.div>
);

export const StudentDashboard: React.FC<StudentDashboardProps> = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  // New feature states
  const [dailyChallenge, setDailyChallenge] = useState<DailyChallenge | null>(null);
  const [errorHeatmapData, setErrorHeatmapData] = useState<ErrorHeatmapType[]>([]);
  const [achievements, setAchievements] = useState<EnhancedAchievement[]>([]);
  const [miniGames, setMiniGames] = useState<MiniGame[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [currentGame, setCurrentGame] = useState<MiniGame | null>(null);
  const [isPlayingGame, setIsPlayingGame] = useState(false);
  const [isQuickStart, setIsQuickStart] = useState(false);

  useEffect(() => {
    const loadUserProfile = async () => {
      if (currentUser) {
        try {
          const profile = await getUserProfile(currentUser.uid);
          setUserProfile(profile);

          // Load additional feature data
          loadDailyChallenge();
          loadErrorHeatmapData();
          loadAchievements();
          loadMiniGames();
          loadNotifications();
        } catch (error) {
          console.error('Error loading user profile:', error);
        } finally {
          setLoading(false);
        }
      }
    };

    loadUserProfile();
  }, [currentUser]);

  // Mock data loaders - replace with actual API calls
  const loadDailyChallenge = () => {
    const mockChallenge: DailyChallenge = {
      id: 'daily-' + new Date().toISOString().split('T')[0],
      date: new Date(),
      type: 'tongue-twister',
      content: 'She sells seashells by the seashore',
      targetLanguage: 'English (US)',
      difficulty: 'medium',
      xpReward: 50,
      timeLimit: 60,
      completed: false,
      progress: 0,
      description: 'Master this tricky tongue-twister!',
      targetText: 'She sells seashells by the seashore',
      audioExample: '/audio/example.mp3'
    };
    setDailyChallenge(mockChallenge);
  };

  const loadErrorHeatmapData = () => {
    const mockHeatmapData: ErrorHeatmapType[] = [
      {
        phoneme: 'θ',
        errorFrequency: 75,
        commonMistakes: ['Pronounced as /s/', 'Pronounced as /f/'],
        improvementTips: ['Place tongue between teeth', 'Practice with "think" and "thank"'],
        heatmapData: [[75, 80, 70, 65]],
        userSpecificErrors: 12,
        lastUpdated: new Date()
      },
      {
        phoneme: 'ð',
        errorFrequency: 60,
        commonMistakes: ['Pronounced as /d/', 'Pronounced as /z/'],
        improvementTips: ['Vibrate vocal cords', 'Practice with "this" and "that"'],
        heatmapData: [[60, 55, 65, 58]],
        userSpecificErrors: 8,
        lastUpdated: new Date()
      },
      {
        phoneme: 'r',
        errorFrequency: 45,
        commonMistakes: ['Too rolled', 'Not enough curl'],
        improvementTips: ['Curl tongue tip back', 'Practice with "red" and "right"'],
        heatmapData: [[45, 40, 50, 42]],
        userSpecificErrors: 6,
        lastUpdated: new Date()
      },
      {
        phoneme: 'l',
        errorFrequency: 20,
        commonMistakes: ['Tongue position'],
        improvementTips: ['Touch tongue to roof of mouth'],
        heatmapData: [[20, 18, 22, 19]],
        userSpecificErrors: 2,
        lastUpdated: new Date()
      }
    ];
    setErrorHeatmapData(mockHeatmapData);
  };

  const loadAchievements = () => {
    const mockAchievements: EnhancedAchievement[] = [
      {
        id: 'first-steps',
        title: 'First Steps',
        description: 'Complete your first practice session',
        icon: '🎯',
        category: 'practice',
        requirements: { type: 'sessions', value: 1, current: 1 },
        xpReward: 10,
        unlockedAt: new Date(Date.now() - 86400000), // 1 day ago
        rarity: 'common'
      },
      {
        id: 'week-warrior',
        title: 'Week Warrior',
        description: 'Practice for 7 days in a row',
        icon: '🔥',
        category: 'streak',
        requirements: { type: 'streak', value: 7, current: 5 },
        xpReward: 50,
        unlockedAt: null,
        rarity: 'rare'
      },
      {
        id: 'perfect-score',
        title: 'Perfect Score',
        description: 'Achieve 100% accuracy in a session',
        icon: '🏆',
        category: 'score',
        requirements: { type: 'perfect_sessions', value: 1, current: 0 },
        xpReward: 100,
        unlockedAt: null,
        rarity: 'epic'
      }
    ];
    setAchievements(mockAchievements);
  };

  const loadMiniGames = () => {
    const mockGames: MiniGame[] = [
      {
        id: 'speed-round',
        name: 'Speed Round',
        description: 'Pronounce words as quickly and accurately as possible',
        type: 'speed',
        difficulty: 3,
        xpReward: 25,
        bestScore: 850,
        timesPlayed: 12,
        icon: '⚡',
        instructions: 'You\'ll see words appear on screen. Pronounce them as quickly and accurately as possible. You have 30 seconds!'
      },
      {
        id: 'phoneme-master',
        name: 'Phoneme Master',
        description: 'Focus on perfecting specific phoneme sounds',
        type: 'accuracy',
        difficulty: 4,
        xpReward: 35,
        bestScore: 95,
        timesPlayed: 8,
        icon: '🎯',
        instructions: 'Listen to the target phoneme and repeat it as accurately as possible. Get feedback on your pronunciation precision.'
      },
      {
        id: 'memory-chain',
        name: 'Memory Chain',
        description: 'Remember and pronounce increasingly long word sequences',
        type: 'memory',
        difficulty: 5,
        xpReward: 40,
        timesPlayed: 3,
        icon: '🧠',
        instructions: 'Listen to a sequence of words, then pronounce them back in the correct order. Sequences get longer each round!'
      },
      {
        id: 'rhythm-master',
        name: 'Rhythm Master',
        description: 'Match the rhythm and intonation patterns of phrases',
        type: 'rhythm',
        difficulty: 4,
        xpReward: 30,
        bestScore: 720,
        timesPlayed: 6,
        icon: '🎵',
        instructions: 'Listen to phrases and match their rhythm and intonation patterns. Focus on stress patterns and natural flow!'
      }
    ];
    setMiniGames(mockGames);
  };

  const loadNotifications = () => {
    const mockNotifications: AppNotification[] = [
      {
        id: 'notif-1',
        type: 'achievement',
        title: 'New Achievement Unlocked!',
        message: 'You\'ve earned the "First Steps" achievement for completing your first practice session.',
        timestamp: new Date(Date.now() - 3600000), // 1 hour ago
        read: false,
        priority: 'medium',
        data: { achievementId: 'first-steps' }
      },
      {
        id: 'notif-2',
        type: 'practice_reminder',
        title: 'Time to Practice!',
        message: 'Keep your streak alive! You haven\'t practiced today yet.',
        timestamp: new Date(Date.now() - 7200000), // 2 hours ago
        read: false,
        priority: 'low'
      },
      {
        id: 'notif-3',
        type: 'challenge_available',
        title: 'New Daily Challenge',
        message: 'A new tongue-twister challenge is available. Earn 50 XP!',
        timestamp: new Date(Date.now() - 10800000), // 3 hours ago
        read: true,
        priority: 'medium'
      }
    ];
    setNotifications(mockNotifications);
  };

  // Event handlers
  const handleChallengeStart = (challengeId: string) => {
    console.log('Starting challenge:', challengeId);
    // Implement challenge start logic
  };

  const handleChallengeComplete = (challengeId: string, score: number) => {
    console.log('Challenge completed:', challengeId, 'Score:', score);
    if (dailyChallenge && dailyChallenge.id === challengeId) {
      setDailyChallenge({ ...dailyChallenge, completed: true, progress: 100 });
    }
  };

  const handleGameStart = (gameId: string, selectedLanguage?: string) => {
    console.log('Starting mini-game:', gameId, 'with language:', selectedLanguage);
    const game = miniGames.find(g => g.id === gameId);
    if (game) {
      setCurrentGame(game);
      setIsPlayingGame(true);
      setIsQuickStart(true); // Mark as quick start
      // Store the selected language for the game to use
      const languageToStore = selectedLanguage || 'en';
      console.log('Storing language in localStorage:', languageToStore);
      localStorage.setItem('selectedGameLanguage', languageToStore);
    } else {
      console.error('Game not found:', gameId);
    }
  };

  const handleGameComplete = (gameId: string, score: number, results: any) => {
    console.log('Game completed:', gameId, 'Score:', score, 'Results:', results);

    // Update the game's best score if this is better
    setMiniGames(prev => prev.map(game =>
      game.id === gameId
        ? {
          ...game,
          bestScore: Math.max(game.bestScore || 0, score),
          timesPlayed: game.timesPlayed + 1
        }
        : game
    ));

    // Add XP to user profile (mock implementation)
    if (userProfile) {
      // In a real app, this would update the backend
      console.log(`User earned ${results.xpEarned} XP from ${gameId}`);
    }

    // Exit game player
    setIsPlayingGame(false);
    setCurrentGame(null);
  };

  const handleGameExit = () => {
    setIsPlayingGame(false);
    setCurrentGame(null);
    setIsQuickStart(false);
    // Clear the stored language when exiting
    localStorage.removeItem('selectedGameLanguage');
  };

  const handleNotificationClick = (notification: AppNotification) => {
    console.log('Notification clicked:', notification);
    // Handle notification action
  };

  const handleMarkAsRead = (notificationId: string) => {
    setNotifications(prev =>
      prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleDismissNotification = (notificationId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  };

  // Logout handler
  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Calculate stats from userProfile
  const averageScore = userProfile?.userStats?.averageScore || 0;
  const totalSessions = userProfile?.userStats?.totalSessions || 0;
  const currentStreak = userProfile?.streakData?.currentStreak || 0;
  const totalXP = userProfile?.xpData?.totalXP || 0;

  // Calculate sessions this week
  let sessionsThisWeek = 0;
  if (userProfile?.practiceSessions) {
    const now = new Date();
    const weekAgo = new Date();
    weekAgo.setDate(now.getDate() - 7);
    sessionsThisWeek = userProfile.practiceSessions.filter(s => {
      const d = new Date(s.timestamp);
      return d >= weekAgo && d <= now;
    }).length;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <AnimatedGridPattern
            numSquares={30}
            maxOpacity={0.2}
            duration={4}
            className="[mask-image:radial-gradient(400px_circle_at_center,white,transparent)]"
          />
        </div>
        <div className="relative z-10">
          <ModernLoader
            size="lg"
            text="Loading dashboard..."
            className="text-center"
          />
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'practice', label: 'Practice', icon: Target },
    { id: 'challenges', label: 'Challenges', icon: Calendar },
    { id: 'games', label: 'Mini-Games', icon: Gamepad2 },
    { id: 'progress', label: 'Progress', icon: TrendingUp },
    { id: 'achievements', label: 'Achievements', icon: Trophy },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  const unreadNotifications = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-30">
        <AnimatedGridPattern
          numSquares={50}
          maxOpacity={0.1}
          duration={3}
          className="[mask-image:radial-gradient(300px_circle_at_center,white,transparent)]"
        />
      </div>

      {/* Header */}
      <ModernHeader
        title="PronouncePro AI"
        subtitle="Master pronunciation with AI-powered learning"
        userDisplayName={currentUser?.displayName || 'Student'}
        userStats={`${totalSessions} sessions completed`}
        onLogout={handleLogout}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Dashboard Navigation</h2>
            <div className="text-sm text-gray-500">
              Choose a section to explore
            </div>
          </div>

          <nav className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3 p-4 bg-white/60 backdrop-blur-sm rounded-2xl border border-gray-200/50 shadow-sm">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <motion.div
                  key={tab.id}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                  className="relative"
                >
                  <button
                    onClick={() => setActiveTab(tab.id)}
                    className={`
                      w-full flex flex-col items-center justify-center p-4 rounded-xl text-sm font-medium relative transition-all duration-200 group
                      ${isActive
                        ? 'bg-blue-500 text-white'
                        : 'bg-white/80 text-gray-700 hover:bg-blue-50 hover:text-blue-700 border border-gray-200/60 hover:border-blue-200'
                      }
                    `}
                  >
                    <div className={`
                      p-2 rounded-lg mb-2 transition-all duration-200
                      ${isActive
                        ? 'bg-white/20'
                        : 'bg-gray-100 group-hover:bg-blue-100'
                      }
                    `}>
                      <Icon className={`
                        w-5 h-5 transition-all duration-200
                        ${isActive ? 'text-white' : 'text-gray-600 group-hover:text-blue-600'}
                      `} />
                    </div>
                    <span className={`text-xs font-medium leading-tight text-center ${isActive ? 'text-white' : ''}`}>
                      {tab.label}
                    </span>

                    {/* Active indicator */}
                    {isActive && (
                      <motion.div
                        className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-8 h-1 bg-white rounded-full"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 400, damping: 17 }}
                      />
                    )}

                    {/* Notification badge */}
                    {tab.id === 'notifications' && unreadNotifications > 0 && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 400, damping: 17 }}
                        className="absolute -top-1 -right-1"
                      >
                        <div className="bg-red-500 text-white text-xs h-6 w-6 rounded-full flex items-center justify-center font-bold shadow-lg">
                          {unreadNotifications > 9 ? '9+' : unreadNotifications}
                        </div>
                      </motion.div>
                    )}
                  </button>
                </motion.div>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Welcome Section */}
              <NeonGradientCard
                className="relative overflow-hidden"
                neonColors={{
                  firstColor: "#3b82f6",
                  secondColor: "#8b5cf6"
                }}
              >
                <div className="absolute inset-0 opacity-10">
                  <AnimatedGridPattern
                    numSquares={30}
                    maxOpacity={0.2}
                    duration={4}
                  />
                </div>
                <div className="text-center relative z-10">
                  <motion.h2
                    className="text-3xl font-bold text-gray-900 mb-2"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                  >
                    Welcome back, {currentUser?.displayName?.split(' ')[0] || 'Student'}!
                  </motion.h2>
                  <motion.p
                    className="text-gray-600 mb-6"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                  >
                    Ready to continue your pronunciation journey?
                  </motion.p>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                  >
                    <ShimmerButton
                      onClick={() => setActiveTab('practice')}
                      className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-lg font-medium"
                    >
                      Start Practice Session
                    </ShimmerButton>
                  </motion.div>
                </div>
              </NeonGradientCard>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                  icon={Trophy}
                  value={`${averageScore}%`}
                  label="Average Score"
                  trend={sessionsThisWeek > 0 ? `+${sessionsThisWeek} this week` : undefined}
                  color="blue"
                />
                <StatCard
                  icon={Target}
                  value={totalSessions}
                  label="Total Sessions"
                  trend={sessionsThisWeek > 0 ? `${sessionsThisWeek} this week` : undefined}
                  color="green"
                />
                <StatCard
                  icon={Calendar}
                  value={currentStreak}
                  label="Current Streak"
                  trend={currentStreak > 0 ? "Keep it up!" : undefined}
                  color="orange"
                />
                <StatCard
                  icon={Star}
                  value={totalXP}
                  label="Total XP"
                  trend={sessionsThisWeek > 0 ? `+${sessionsThisWeek * 10} this week` : undefined}
                  color="purple"
                />
              </div>

              {/* Daily Challenge Preview */}
              {dailyChallenge && (
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">Today's Challenge</h3>
                  <DailyChallengeCard
                    challenge={dailyChallenge}
                    onStart={handleChallengeStart}
                    onComplete={handleChallengeComplete}
                  />
                </div>
              )}

              {/* Progress and Quick Actions */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <ProgressChart userProfile={userProfile} />

                {/* Quick Actions */}
                <MagicCard className="border-0 bg-white/80 backdrop-blur-sm relative overflow-hidden">
                  <BorderBeam className="opacity-60" size={150} duration={15} delay={2} />
                  <CardHeader className="relative z-10">
                    <CardTitle className="text-lg font-semibold text-gray-900">Quick Actions</CardTitle>
                    <CardDescription className="text-sm text-gray-600">
                      Jump into your learning activities
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4 relative z-10">
                    <InteractiveHoverButton
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => setActiveTab('practice')}
                    >
                      <Target className="w-4 h-4 mr-2" />
                      Start Practice Session
                    </InteractiveHoverButton>
                    <InteractiveHoverButton
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => setActiveTab('challenges')}
                    >
                      <Calendar className="w-4 h-4 mr-2" />
                      Daily Challenges
                    </InteractiveHoverButton>
                    <InteractiveHoverButton
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => setActiveTab('games')}
                    >
                      <Gamepad2 className="w-4 h-4 mr-2" />
                      Mini-Games
                    </InteractiveHoverButton>
                    <InteractiveHoverButton
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => setActiveTab('progress')}
                    >
                      <TrendingUp className="w-4 h-4 mr-2" />
                      View Progress
                    </InteractiveHoverButton>
                  </CardContent>
                </MagicCard>
              </div>

              {/* Recent Achievements */}
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Recent Achievements</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <AchievementBadge icon={Trophy} title="First Steps" unlocked={true} />
                  <AchievementBadge icon={Target} title="Accuracy Pro" unlocked={true} />
                  <AchievementBadge icon={Zap} title="Speed Demon" unlocked={false} />
                  <AchievementBadge icon={Crown} title="Perfect Week" unlocked={false} />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'practice' && (
            <div className="space-y-8">
              <motion.div
                className="text-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Practice Session</h2>
                <p className="text-gray-600">Improve your pronunciation with AI feedback</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative"
              >
                <div className="absolute inset-0 opacity-20">
                  <AnimatedGridPattern
                    numSquares={40}
                    maxOpacity={0.15}
                    duration={4}
                    className="[mask-image:radial-gradient(400px_circle_at_center,white,transparent)]"
                  />
                </div>
                <div className="relative z-10">
                  <PracticeSession
                    onComplete={(result) => {
                      console.log('Practice completed:', result);
                    }}
                  />
                </div>
              </motion.div>
            </div>
          )}

          {activeTab === 'challenges' && (
            <div className="space-y-8">
              <motion.div
                className="text-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Daily Challenges</h2>
                <p className="text-gray-600">Complete challenges to earn XP and improve your skills</p>
              </motion.div>

              {dailyChallenge && (
                <motion.div
                  className="flex justify-center"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                >
                  <div className="relative">
                    <BorderBeam className="opacity-60" size={200} duration={8} delay={0} />
                    <DailyChallengeCard
                      challenge={dailyChallenge}
                      onStart={handleChallengeStart}
                      onComplete={handleChallengeComplete}
                    />
                  </div>
                </motion.div>
              )}
            </div>
          )}

          {activeTab === 'games' && (
            <div className="space-y-8">
              {isPlayingGame && currentGame ? (
                <MiniGamePlayer
                  game={currentGame}
                  onGameComplete={handleGameComplete}
                  onExit={handleGameExit}
                  quickStart={isQuickStart}
                />
              ) : (
                <MiniGamesHub
                  games={miniGames}
                  onGameStart={handleGameStart}
                />
              )}
            </div>
          )}

          {activeTab === 'progress' && (
            <div className="space-y-8">
              <motion.div
                className="text-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Your Progress</h2>
                <p className="text-gray-600">Track your improvement over time</p>
              </motion.div>

              {/* Error Heatmap */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                <ErrorHeatmap data={errorHeatmapData} />
              </motion.div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                >
                  <ProgressChart userProfile={userProfile} />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                >
                  <MagicCard className="border-0 bg-white/80 backdrop-blur-sm relative overflow-hidden">
                    <BorderBeam className="opacity-50" size={100} duration={12} delay={3} />
                    <CardHeader className="relative z-10">
                      <CardTitle className="text-lg font-semibold text-gray-900">Recent Activity</CardTitle>
                    </CardHeader>
                    <CardContent className="relative z-10">
                      <div className="space-y-4">
                        {[
                          { day: 'Yesterday', accuracy: '92%', color: 'green' },
                          { day: '2 days ago', accuracy: '88%', color: 'blue' },
                          { day: '3 days ago', accuracy: '85%', color: 'orange' }
                        ].map((activity, index) => (
                          <motion.div
                            key={index}
                            className="flex items-center justify-between py-2"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.4, delay: 0.4 + index * 0.1 }}
                          >
                            <span className="text-sm text-gray-600">{activity.day}</span>
                            <Badge
                              className={`${activity.color === 'green' ? 'bg-green-100 text-green-800' :
                                activity.color === 'blue' ? 'bg-blue-100 text-blue-800' :
                                  'bg-orange-100 text-orange-800'
                                }`}
                            >
                              {activity.accuracy} accuracy
                            </Badge>
                          </motion.div>
                        ))}
                      </div>
                    </CardContent>
                  </MagicCard>
                </motion.div>
              </div>
            </div>
          )}

          {activeTab === 'achievements' && (
            <div className="space-y-8">
              <motion.div
                className="text-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Achievements</h2>
                <p className="text-gray-600">Your learning milestones and accomplishments</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative"
              >
                <div className="absolute inset-0 opacity-10">
                  <AnimatedGridPattern
                    numSquares={35}
                    maxOpacity={0.2}
                    duration={5}
                    className="[mask-image:radial-gradient(500px_circle_at_center,white,transparent)]"
                  />
                </div>
                <div className="relative z-10">
                  <AchievementShowcase
                    achievements={achievements}
                    onAchievementClick={(achievement) => {
                      console.log('Achievement clicked:', achievement);
                    }}
                    showProgress={true}
                  />
                </div>
              </motion.div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-8">
              <NotificationCenter
                notifications={notifications}
                onMarkAsRead={handleMarkAsRead}
                onMarkAllAsRead={handleMarkAllAsRead}
                onNotificationClick={handleNotificationClick}
                onDismiss={handleDismissNotification}
              />
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};