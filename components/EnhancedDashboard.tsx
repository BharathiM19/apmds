import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { getUserProfile, UserProfile } from '../services/userService';
import { Achievement, DailyGoal } from '../types';
import '../styles/animations.css';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: string;
  color: string;
  subtitle?: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon, color, subtitle }) => (
  <motion.div
    whileHover={{ scale: 1.05, y: -5 }}
    whileTap={{ scale: 0.95 }}
    className={`bg-gradient-to-br ${color} rounded-2xl p-6 text-white shadow-2xl hover:shadow-3xl transition-all duration-300 card-hover glass border border-white/20 relative overflow-hidden`}
  >
    {/* Animated background pattern */}
    <div className="absolute inset-0 opacity-10">
      <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full -translate-y-16 translate-x-16"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-white rounded-full translate-y-12 -translate-x-12"></div>
    </div>
    
    <div className="relative z-10 flex items-center justify-between">
      <div className="flex-1">
        <p className="text-white/90 text-sm font-semibold tracking-wide uppercase">{title}</p>
        <p className="text-3xl font-black mt-2 holographic">{value}</p>
        {subtitle && (
          <p className="text-white/80 text-xs mt-2 font-medium">{subtitle}</p>
        )}
      </div>
      <div className="text-4xl float ml-4">{icon}</div>
    </div>
    
    {/* Shine effect */}
    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 -translate-x-full hover:translate-x-full transition-transform duration-1000"></div>
  </motion.div>
);

interface ProgressBarProps {
  current: number;
  target: number;
  color: string;
  label: string;
  showPercentage?: boolean;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ current, target, color, label, showPercentage = false }) => {
  const percentage = Math.min((current / target) * 100, 100);
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6"
    >
      <div className="flex justify-between items-center mb-3">
        <span className="text-sm font-semibold text-gray-200 tracking-wide">{label}</span>
        <span className="text-sm text-gray-400 font-mono bg-gray-800 px-2 py-1 rounded-full">
          {showPercentage ? `${Math.round(percentage)}%` : `${current}/${target}`}
        </span>
      </div>
      <div className="relative">
        <div className="w-full bg-gray-800 rounded-full h-4 shadow-inner border border-gray-700">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className={`${color} h-4 rounded-full relative overflow-hidden progress-bar shadow-lg`}
          >
            {/* Animated shine effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse"></div>
            {/* Particle effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-white/10 via-transparent to-white/10"></div>
          </motion.div>
        </div>
        {/* Glow effect */}
        <div 
          className={`absolute top-0 ${color} h-4 rounded-full blur-sm opacity-50 transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </motion.div>
  );
};

interface AchievementBadgeProps {
  achievement: Achievement;
  isNew?: boolean;
}

const AchievementBadge: React.FC<AchievementBadgeProps> = ({ achievement, isNew = false }) => (
  <motion.div
    whileHover={{ scale: 1.1, rotateY: 5 }}
    whileTap={{ scale: 0.95 }}
    className={`glass rounded-2xl p-4 border transition-all duration-300 card-hover relative overflow-hidden ${
      isNew 
        ? 'border-yellow-400 shadow-2xl shadow-yellow-500/30 bg-gradient-to-br from-yellow-500/20 to-orange-500/20' 
        : 'border-gray-600 hover:border-blue-400 bg-gray-800/50'
    }`}
  >
    {/* Holographic background */}
    <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-blue-500/10 to-pink-500/10 opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
    
    <div className="text-center relative z-10">
      {isNew && (
        <motion.div
          animate={{ rotate: [0, -10, 10, -10, 0] }}
          transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
          className="absolute -top-3 -right-3 bg-gradient-to-r from-yellow-400 to-orange-500 text-black text-xs px-3 py-1 rounded-full font-bold shadow-lg neon-glow"
        >
          ✨ NEW!
        </motion.div>
      )}
      
      <motion.div 
        whileHover={{ scale: 1.2, rotate: 360 }}
        transition={{ duration: 0.5 }}
        className="text-4xl mb-3 filter drop-shadow-lg"
      >
        {achievement.icon}
      </motion.div>
      
      <h4 className="font-bold text-white text-sm mb-1 tracking-wide">{achievement.title}</h4>
      <p className="text-xs text-gray-300 leading-relaxed">{achievement.description}</p>
      
      {achievement.unlockedAt && (
        <p className="text-xs text-blue-400 mt-3 font-mono bg-blue-500/10 px-2 py-1 rounded-full">
          {new Date(achievement.unlockedAt).toLocaleDateString()}
        </p>
      )}
    </div>
    
    {/* Sparkle effect for new achievements */}
    {isNew && (
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-2 left-2 w-1 h-1 bg-yellow-400 rounded-full animate-ping"></div>
        <div className="absolute top-4 right-4 w-1 h-1 bg-blue-400 rounded-full animate-ping" style={{ animationDelay: '0.5s' }}></div>
        <div className="absolute bottom-3 left-4 w-1 h-1 bg-pink-400 rounded-full animate-ping" style={{ animationDelay: '1s' }}></div>
      </div>
    )}
  </motion.div>
);

interface StreakDisplayProps {
  currentStreak: number;
  longestStreak: number;
}

const StreakDisplay: React.FC<StreakDisplayProps> = ({ currentStreak, longestStreak }) => {
  const getStreakEmoji = (streak: number) => {
    if (streak === 0) return '😴';
    if (streak < 3) return '🌱';
    if (streak < 7) return '🔥';
    if (streak < 30) return '⚡';
    return '👑';
  };

  const getStreakMessage = (streak: number) => {
    if (streak === 0) return "Start your streak today!";
    if (streak === 1) return "Great start! Keep it up!";
    if (streak < 7) return "Building momentum!";
    if (streak < 30) return "You're on fire!";
    return "Legendary dedication!";
  };

  const getStreakGradient = (streak: number) => {
    if (streak === 0) return 'from-gray-600 to-gray-700';
    if (streak < 3) return 'from-green-500 to-emerald-600';
    if (streak < 7) return 'from-orange-500 to-red-600';
    if (streak < 30) return 'from-purple-500 to-pink-600';
    return 'from-yellow-400 to-orange-500';
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`bg-gradient-to-br ${getStreakGradient(currentStreak)} rounded-2xl p-8 text-white glass border border-white/20 relative overflow-hidden shadow-2xl`}
    >
      {/* Animated background elements */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white rounded-full -translate-y-20 translate-x-20"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white rounded-full translate-y-16 -translate-x-16"></div>
      </div>
      
      {/* Fire particles for active streaks */}
      {currentStreak > 0 && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-yellow-400 rounded-full"
              animate={{
                y: [0, -100],
                x: [0, Math.random() * 20 - 10],
                opacity: [1, 0],
                scale: [1, 0]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 0.4,
                ease: "easeOut"
              }}
              style={{
                left: `${20 + i * 15}%`,
                bottom: '20%'
              }}
            />
          ))}
        </div>
      )}
      
      <div className="text-center relative z-10">
        <motion.div 
          animate={{ 
            scale: currentStreak > 0 ? [1, 1.1, 1] : 1,
            rotate: currentStreak > 7 ? [0, 5, -5, 0] : 0
          }}
          transition={{ 
            duration: 2, 
            repeat: currentStreak > 0 ? Infinity : 0,
            repeatDelay: 1 
          }}
          className="text-8xl mb-4 filter drop-shadow-2xl"
        >
          {getStreakEmoji(currentStreak)}
        </motion.div>
        
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 10 }}
          className="text-5xl font-black mb-2 neon-glow"
        >
          {currentStreak}
        </motion.div>
        
        <div className="text-white/90 text-lg font-semibold mb-4 tracking-wide">
          {getStreakMessage(currentStreak)}
        </div>
        
        <div className="bg-white/20 rounded-full px-4 py-2 backdrop-blur-sm">
          <div className="text-white/80 text-sm font-medium">
            🏆 Best: {longestStreak} days
          </div>
        </div>
      </div>
      
      {/* Shine effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 -translate-x-full hover:translate-x-full transition-transform duration-1000"></div>
    </motion.div>
  );
};

export const EnhancedDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUserProfile = async () => {
      if (currentUser) {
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
  }, [currentUser]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400 text-lg">Loading your progress...</p>
        </div>
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😔</div>
          <p className="text-gray-400 text-lg">Unable to load profile data</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const today = new Date().toISOString().split('T')[0];
  const todayGoal = userProfile.dailyGoals?.find(goal => goal.date === today);
  const recentAchievements = userProfile.achievements?.slice(-6) || [];
  const newAchievements = userProfile.achievements?.filter(a => {
    const unlocked = new Date(a.unlockedAt || '');
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    return unlocked > threeDaysAgo;
  }) || [];

  // Calculate level progress
  const currentLevelXP = (userProfile.xpData?.totalXP || 0) % ((userProfile.xpData?.level || 1) * 100);
  const nextLevelXP = (userProfile.xpData?.level || 1) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-purple-900/20 text-white relative overflow-hidden">
      {/* Animated background particles */}
      <div className="particles">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="particle"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 20}s`,
              animationDuration: `${15 + Math.random() * 10}s`
            }}
          />
        ))}
      </div>
      
      {/* Main content */}
      <div className="relative z-10 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div 
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="mb-12"
          >
            <div className="flex items-center justify-between">
              <div>
                <motion.h1 
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                  className="text-6xl font-black mb-4 holographic leading-tight"
                >
                  Welcome back, {currentUser?.displayName}! 👋
                </motion.h1>
                <motion.p 
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, delay: 0.4 }}
                  className="text-gray-300 text-xl font-medium"
                >
                  Keep up the amazing work on your pronunciation journey ✨
                </motion.p>
              </div>
              
              <motion.div 
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.6 }}
                className="text-right"
              >
                <div className="glass rounded-2xl p-6 border border-white/20">
                  <div className="text-4xl font-black neon-blue mb-2">
                    Level {userProfile.xpData?.level || 1}
                  </div>
                  <div className="text-gray-300 font-mono">
                    {(userProfile.xpData?.totalXP || 0).toLocaleString()} total XP
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Main Stats Grid */}
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12"
          >
            {[
              {
                title: "Daily XP",
                value: userProfile.xpData?.dailyXP || 0,
                icon: "💎",
                color: "from-blue-500 via-purple-500 to-pink-500",
                subtitle: `${userProfile.xpData?.weeklyXP || 0} this week`
              },
              {
                title: "Total Sessions",
                value: userProfile.userStats?.totalSessions || 0,
                icon: "📚",
                color: "from-green-400 via-emerald-500 to-teal-600",
                subtitle: `${userProfile.userStats?.totalSentences || 0} sentences`
              },
              {
                title: "Average Score",
                value: `${userProfile.userStats?.averageScore || 0}%`,
                icon: "🎯",
                color: "from-yellow-400 via-orange-500 to-red-500"
              },
              {
                title: "Time Practiced",
                value: `${Math.round((userProfile.userStats?.timeSpent || 0) / 60)}m`,
                icon: "⏱️",
                color: "from-pink-400 via-rose-500 to-purple-600"
              }
            ].map((stat, index) => (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.8 + index * 0.1 }}
              >
                <StatsCard {...stat} />
              </motion.div>
            ))}
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Progress Section */}
            <div className="lg:col-span-2 space-y-8">
              {/* Daily Goal */}
              <motion.div 
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 1.2 }}
                className="glass rounded-3xl p-8 border border-white/20 shadow-2xl relative overflow-hidden"
              >
                {/* Background gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10"></div>
                
                <div className="relative z-10">
                  <motion.h3 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 1.4 }}
                    className="text-3xl font-black mb-6 flex items-center neon-blue"
                  >
                    🎯 Daily Goal
                  </motion.h3>
                  {todayGoal? (
                    <iv
                      initial=
                      animate={{ opacity: 1, y: 0
                      transition={{ duration:}
                    >
                      <ProgressBar
                    ompleted}
                        target={todayGoal
                        color="bg-gradient-to-r from-green-400 via-blue-500 to-purple-600"
                        label={`${todayGoal.completed}/${today`}
                      />
                      {todayGoal.achieved ? (
                        <motion.div 
                       }}
                          animate={{ scale: 1, opacity}}
                          transition={{ type: "spring", sti}}
                          className="text-center py-6 glass rounded-2xl bo
                        >
                          
                    s-none">
                       => (
                   div
                                key={i}
                                className="absolute w-2 h
                                animate={{
                       -50, 0],
                 - 20],
                  : [1, 0],
: [1, 0]
                                }}
                                transition={{
                                  duration: 2,
                                 ,
                    0.2,
                                  ease: "easeOut"
                                }}
                                style={{
                                  left: `${10 + i * 
                        %'
                       
                              />
                            ))}
                          </div>
                          
                        
                       0] }}
                     }}
                          "
                          >
                            🎉
                          </motion.div>
                          <p className="text-g!</p>
                          <p classNam
                
                  ) : (

                          initial=city: 0 }}
                          animate={{ opacity: 1 }}
                          className="text-center py-4"
                        >
                          <p className="text-gray-300 font-medium bg-grk">
                            💪 {todayGoal.target - todayGoal.completed} XP to go!
                          </p>
                        </motion.div>
                      )}
                    </motion.div>
                  ) : (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.6, delay: 1.6 }}
                      classN
                    >
                     
                      , 0] }}
                   ty }}
                        className="text-6xl mb-4"
                      >
                        🚀
                      >
                </p>
                  v>
                  )}
 </div>
              </motion.div>               </motion.di   goal!y'sset todato ng  practiciartmedium">Stxt-lg font- te00y-3-grae="textssNam  <p cla    ivtion.d</moeat: Infini rep: 2,ration{{ dusition=   tran  , -10te={{ y: [0ima  anon.div moti <12"ter py-ext-cenme="tainline-blocfull ed-y-2 round4 px-/50 pay-800{{ opamotion.div         <                    v>n.di</motio        ts! ✨</p>mazing habig abuildin>You're old"t-semibeen-300 fon"text-gre=completedDaily goal en"> neon-grexl mb-2black text-2n-400 font-reext-6xl mb-3e="teassNam  clay: 2elity, repeatD Infin, repeat:ation: 0.5 durion={{   transit     , 10, -10,e: [0ate={{ rotatim      andiv on. <moti     }}     op: '50     t     8}%`,lay: i *        de       finityepeat: In rcale           s                         opacity              () * 40ath.random    x: [0, M              
            </div>

            {/* Level Progress */}
            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
              <h3 className="text-2xl font-bold mb-4 flex items-center">
                📈 Level Progress
              </h3>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center text-2xl font-bold text-white">
                    {userProfile.xpData?.level || 1}
                  </div>
                  <div>
                    <div className="text-xl font-semibold">Level {userProfile.xpData?.level || 1}</div>
                    <div className="text-gray-400 text-sm">
                      {userProfile.xpData?.xpToNextLevel || 100} XP to Level {(userProfile.xpData?.level || 1) + 1}
                    </div>
                  </div>
                </div>
              </div>
              <ProgressBar
                current={currentLevelXP}
                target={nextLevelXP}
                color="bg-gradient-to-r from-purple-400 to-pink-500"
                label="Progress to next level"
                showPercentage={true}
              />
            </div>

            {/* Language Stats */}
            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
              <h3 className="text-2xl font-bold mb-4">🌍 Language Progress</h3>
              {Object.keys(userProfile.userStats?.languageStats || {}).length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(userProfile.userStats?.languageStats || {}).map(([lang, stats]) => (
                    <div key={lang} className="bg-gray-700 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold">{lang.toUpperCase()}</span>
                        <span className="text-sm text-gray-400">Level {stats.level}</span>
                      </div>
                      <div className="text-sm text-gray-300 space-y-1">
                        <div>Sessions: {stats.sessions}</div>
                        <div>Avg Score: {stats.averageScore}%</div>
                        <div>Time: {Math.round(stats.timeSpent / 60)}m</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-4xl mb-2">🗣️</div>
                  <p className="text-gray-400">Start practicing to see language progress!</p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Streak Display */}
            <StreakDisplay 
              currentStreak={userProfile.streakData?.currentStreak || 0}
              longestStreak={userProfile.streakData?.longestStreak || 0}
            />

            {/* Achievements */}
            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
              <h3 className="text-xl font-bold mb-4 flex items-center justify-between">
                🏆 Achievements
                <span className="text-sm text-gray-400">
                  {userProfile.achievements?.length || 0} unlocked
                </span>
              </h3>
              {recentAchievements.length > 0 ? (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {recentAchievements.map((achievement, index) => (
                    <AchievementBadge 
                      key={achievement.id || index} 
                      achievement={achievement}
                      isNew={newAchievements.some(a => a.id === achievement.id)}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-4xl mb-2">🎯</div>
                  <p className="text-gray-400 text-sm">
                    Start practicing to unlock achievements!
                  </p>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
              <h3 className="text-xl font-bold mb-4">🚀 Quick Actions</h3>
              <div className="space-y-3">
                <button className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 px-4 rounded-lg font-semibold hover:from-blue-600 hover:to-purple-700 transition-all transform hover:scale-105">
                  Continue Practice
                </button>
                <button className="w-full bg-gray-700 text-white py-3 px-4 rounded-lg font-semibold hover:bg-gray-600 transition-all">
                  View All Achievements
                </button>
                <button className="w-full bg-gray-700 text-white py-3 px-4 rounded-lg font-semibold hover:bg-gray-600 transition-all">
                  Practice History
                </button>
                <button className="w-full bg-gray-700 text-white py-3 px-4 rounded-lg font-semibold hover:bg-gray-600 transition-all">
                  Settings
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};