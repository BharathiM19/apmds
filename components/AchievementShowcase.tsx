import React from 'react';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { motion } from 'framer-motion';
import { Trophy, Target, Zap, Globe, Crown, Award, Calendar, Star } from 'lucide-react';
import { EnhancedAchievement } from '../types';

interface AchievementShowcaseProps {
  achievements: EnhancedAchievement[];
  onAchievementClick?: (achievement: EnhancedAchievement) => void;
  showProgress?: boolean;
  className?: string;
}

const AchievementShowcase: React.FC<AchievementShowcaseProps> = ({
  achievements,
  onAchievementClick,
  showProgress = true,
  className = ''
}) => {
  const getAchievementIcon = (category: string) => {
    switch (category) {
      case 'practice': return Target;
      case 'streak': return Calendar;
      case 'score': return Trophy;
      case 'milestone': return Star;
      case 'social': return Globe;
      default: return Award;
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'from-gray-100 to-gray-200 border-gray-300';
      case 'rare': return 'from-blue-100 to-blue-200 border-blue-300';
      case 'epic': return 'from-purple-100 to-purple-200 border-purple-300';
      case 'legendary': return 'from-yellow-100 to-yellow-200 border-yellow-300';
      default: return 'from-gray-100 to-gray-200 border-gray-300';
    }
  };

  const getRarityBadgeColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'bg-gray-100 text-gray-700';
      case 'rare': return 'bg-blue-100 text-blue-700';
      case 'epic': return 'bg-purple-100 text-purple-700';
      case 'legendary': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getProgressPercentage = (achievement: EnhancedAchievement) => {
    if (!achievement.requirements.current || !achievement.requirements.value) return 0;
    return Math.min((achievement.requirements.current / achievement.requirements.value) * 100, 100);
  };

  return (
    <div className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 ${className}`}>
      {achievements.map((achievement, index) => {
        const IconComponent = getAchievementIcon(achievement.category);
        const progressPercentage = getProgressPercentage(achievement);
        
        return (
          <motion.div
            key={achievement.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: achievement.unlocked ? 1.05 : 1.02 }}
            whileTap={{ scale: 0.95 }}
          >
            <Card 
              className={`
                cursor-pointer transition-all duration-300 relative overflow-hidden
                ${achievement.unlocked 
                  ? `bg-gradient-to-br ${getRarityColor(achievement.rarity)} hover:shadow-lg` 
                  : 'bg-gray-50 opacity-60 hover:opacity-80'
                }
              `}
              onClick={() => onAchievementClick?.(achievement)}
            >
              {achievement.unlocked && (
                <div className="absolute top-2 right-2">
                  <Badge className={`text-xs ${getRarityBadgeColor(achievement.rarity)}`}>
                    {achievement.rarity}
                  </Badge>
                </div>
              )}
              
              <CardContent className="p-4 text-center space-y-3">
                <div className="flex justify-center">
                  <div className={`
                    p-3 rounded-full transition-all duration-300
                    ${achievement.unlocked 
                      ? 'bg-white/80 shadow-md' 
                      : 'bg-gray-200'
                    }
                  `}>
                    <IconComponent 
                      className={`
                        w-6 h-6 
                        ${achievement.unlocked 
                          ? achievement.rarity === 'legendary' ? 'text-yellow-600' :
                            achievement.rarity === 'epic' ? 'text-purple-600' :
                            achievement.rarity === 'rare' ? 'text-blue-600' : 'text-gray-700'
                          : 'text-gray-400'
                        }
                      `} 
                    />
                  </div>
                </div>

                <div>
                  <h3 className={`
                    font-semibold text-sm mb-1
                    ${achievement.unlocked ? 'text-gray-900' : 'text-gray-500'}
                  `}>
                    {achievement.title}
                  </h3>
                  <p className={`
                    text-xs leading-tight
                    ${achievement.unlocked ? 'text-gray-600' : 'text-gray-400'}
                  `}>
                    {achievement.description}
                  </p>
                </div>

                {achievement.unlocked ? (
                  <div className="space-y-2">
                    <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">
                      <Trophy className="w-3 h-3 mr-1" />
                      Unlocked!
                    </Badge>
                    {achievement.xpReward > 0 && (
                      <Badge variant="outline" className="text-xs">
                        +{achievement.xpReward} XP
                      </Badge>
                    )}
                    {achievement.unlockedAt && (
                      <p className="text-xs text-gray-500">
                        {new Date(achievement.unlockedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {showProgress && achievement.requirements.current !== undefined && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs text-gray-500">
                          <span>Progress</span>
                          <span>
                            {achievement.requirements.current}/{achievement.requirements.value}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div 
                            className="bg-blue-500 h-1.5 rounded-full transition-all duration-300"
                            style={{ width: `${progressPercentage}%` }}
                          />
                        </div>
                      </div>
                    )}
                    <Badge variant="outline" className="text-xs text-gray-500">
                      {achievement.requirements.value} {achievement.requirements.type}
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
};

export default AchievementShowcase;