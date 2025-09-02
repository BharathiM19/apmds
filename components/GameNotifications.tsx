import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Achievement } from '../types';

interface NotificationData {
  id: string;
  type: 'xp' | 'levelUp' | 'achievement' | 'streak' | 'goal';
  title: string;
  message: string;
  icon: string;
  color: string;
  duration?: number;
  data?: any;
}

interface GameNotificationsProps {
  notifications: NotificationData[];
  onDismiss: (id: string) => void;
}

interface NotificationCardProps {
  notification: NotificationData;
  onDismiss: (id: string) => void;
}

const NotificationCard: React.FC<NotificationCardProps> = ({ notification, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(notification.id);
    }, notification.duration || 4000);

    return () => clearTimeout(timer);
  }, [notification.id, notification.duration, onDismiss]);

  const getNotificationStyle = (type: string) => {
    switch (type) {
      case 'xp':
        return 'from-blue-500 via-purple-500 to-pink-500';
      case 'levelUp':
        return 'from-yellow-400 via-orange-500 to-red-500';
      case 'achievement':
        return 'from-green-400 via-emerald-500 to-teal-500';
      case 'streak':
        return 'from-orange-500 via-red-500 to-pink-500';
      case 'goal':
        return 'from-pink-500 via-rose-500 to-purple-500';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'levelUp':
        return '⭐';
      case 'achievement':
        return '🏆';
      case 'streak':
        return '🔥';
      case 'goal':
        return '🎯';
      default:
        return notification.icon;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 400, scale: 0.8, rotateY: 90 }}
      animate={{ opacity: 1, x: 0, scale: 1, rotateY: 0 }}
      exit={{ opacity: 0, x: 400, scale: 0.8, rotateY: -90 }}
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
      className={`bg-gradient-to-r ${getNotificationStyle(notification.type)} rounded-2xl p-5 shadow-2xl border border-white/30 backdrop-blur-xl max-w-sm relative overflow-hidden`}
    >
      {/* Animated background pattern */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-0 right-0 w-20 h-20 bg-white rounded-full -translate-y-10 translate-x-10"></div>
        <div className="absolute bottom-0 left-0 w-16 h-16 bg-white rounded-full translate-y-8 -translate-x-8"></div>
      </div>
      
      {/* Sparkle effects */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full"
            animate={{
              scale: [0, 1, 0],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: i * 0.3,
              ease: "easeInOut"
            }}
            style={{
              left: `${20 + i * 12}%`,
              top: `${10 + (i % 2) * 70}%`
            }}
          />
        ))}
      </div>
      
      <div className="flex items-center space-x-4 relative z-10">
        <motion.div 
          animate={{ 
            rotate: notification.type === 'levelUp' ? [0, 360] : 0,
            scale: [1, 1.2, 1]
          }}
          transition={{ 
            duration: notification.type === 'levelUp' ? 2 : 1,
            repeat: notification.type === 'levelUp' ? Infinity : 0,
            repeatDelay: 1
          }}
          className="text-4xl filter drop-shadow-lg"
        >
          {getNotificationIcon(notification.type)}
        </motion.div>
        
        <div className="flex-1 min-w-0">
          <motion.h4 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-white font-black text-base tracking-wide"
          >
            {notification.title}
          </motion.h4>
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-white/95 text-sm mt-1 font-medium"
          >
            {notification.message}
          </motion.p>
        </div>
        
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => onDismiss(notification.id)}
          className="text-white/80 hover:text-white text-xl font-bold bg-white/20 rounded-full w-8 h-8 flex items-center justify-center backdrop-blur-sm"
        >
          ×
        </motion.button>
      </div>
      
      {/* Special content for different notification types */}
      {notification.type === 'levelUp' && notification.data && (
        <div className="mt-3 pt-3 border-t border-white/20">
          <div className="flex items-center justify-between text-white text-xs">
            <span>Level {notification.data.oldLevel} → {notification.data.newLevel}</span>
            <span className="font-bold">+{notification.data.xpEarned} XP</span>
          </div>
        </div>
      )}
      
      {notification.type === 'achievement' && notification.data && (
        <div className="mt-3 pt-3 border-t border-white/20">
          <p className="text-white/80 text-xs italic">
            "{notification.data.description}"
          </p>
        </div>
      )}
    </motion.div>
  );
};

export const GameNotifications: React.FC<GameNotificationsProps> = ({ notifications, onDismiss }) => {
  return (
    <div className="fixed top-4 right-4 z-50 space-y-3 pointer-events-none">
      <AnimatePresence>
        {notifications.map((notification) => (
          <div key={notification.id} className="pointer-events-auto">
            <NotificationCard notification={notification} onDismiss={onDismiss} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
};

// Hook for managing game notifications
export const useGameNotifications = () => {
  const [notifications, setNotifications] = useState<NotificationData[]>([]);

  const addNotification = (notification: Omit<NotificationData, 'id'>) => {
    const id = Date.now().toString();
    setNotifications(prev => [...prev, { ...notification, id }]);
  };

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const showXPGain = (xpEarned: number) => {
    addNotification({
      type: 'xp',
      title: 'XP Earned!',
      message: `You earned ${xpEarned} XP`,
      icon: '💎',
      color: 'blue',
      duration: 3000
    });
  };

  const showLevelUp = (oldLevel: number, newLevel: number, xpEarned: number) => {
    addNotification({
      type: 'levelUp',
      title: 'Level Up!',
      message: `Congratulations! You reached Level ${newLevel}`,
      icon: '⭐',
      color: 'yellow',
      duration: 5000,
      data: { oldLevel, newLevel, xpEarned }
    });
  };

  const showAchievement = (achievement: Achievement) => {
    addNotification({
      type: 'achievement',
      title: 'Achievement Unlocked!',
      message: achievement.title,
      icon: achievement.icon,
      color: 'green',
      duration: 6000,
      data: achievement
    });
  };

  const showStreakIncrease = (newStreak: number) => {
    addNotification({
      type: 'streak',
      title: 'Streak Extended!',
      message: `${newStreak} day${newStreak > 1 ? 's' : ''} in a row!`,
      icon: '🔥',
      color: 'orange',
      duration: 4000
    });
  };

  const showGoalCompleted = () => {
    addNotification({
      type: 'goal',
      title: 'Daily Goal Complete!',
      message: 'You crushed your daily XP goal!',
      icon: '🎯',
      color: 'pink',
      duration: 5000
    });
  };

  return {
    notifications,
    dismissNotification,
    showXPGain,
    showLevelUp,
    showAchievement,
    showStreakIncrease,
    showGoalCompleted
  };
};