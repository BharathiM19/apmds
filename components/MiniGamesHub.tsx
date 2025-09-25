import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Select } from './ui/select';
import { motion } from 'framer-motion';
import { 
  Zap, 
  Target, 
  Brain, 
  Trophy, 
  Play, 
  Star,
  Repeat,
  Globe,
  Music
} from 'lucide-react';
import { MiniGame } from '../types';
import { SUPPORTED_LANGUAGES } from '../services/geminiService';

interface MiniGamesHubProps {
  games: MiniGame[];
  onGameStart: (gameId: string, selectedLanguage?: string) => void;
  className?: string;
}

const MiniGamesHub: React.FC<MiniGamesHubProps> = ({
  games,
  onGameStart,
  className = ''
}) => {
  const [selectedGame, setSelectedGame] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<string>('en');

  const getGameIcon = (type: string) => {
    switch (type) {
      case 'speed': return Zap;
      case 'accuracy': return Target;
      case 'memory': return Brain;
      case 'rhythm': return Music;
      default: return Play;
    }
  };

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty <= 2) return 'bg-green-100 text-green-700 border-green-200';
    if (difficulty <= 4) return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    if (difficulty <= 6) return 'bg-orange-100 text-orange-700 border-orange-200';
    return 'bg-red-100 text-red-700 border-red-200';
  };

  const getDifficultyText = (difficulty: number) => {
    if (difficulty <= 2) return 'Easy';
    if (difficulty <= 4) return 'Medium';
    if (difficulty <= 6) return 'Hard';
    return 'Expert';
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'speed': return 'bg-blue-100 text-blue-700';
      case 'accuracy': return 'bg-purple-100 text-purple-700';
      case 'memory': return 'bg-pink-100 text-pink-700';
      case 'rhythm': return 'bg-indigo-100 text-indigo-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  // Language selector options
  const languageOptions = SUPPORTED_LANGUAGES.map(lang => ({
    value: lang.code,
    label: `${lang.flag} ${lang.name}`,
    icon: lang.flag
  }));

  const handleGameStart = (gameId: string) => {
    if (!selectedLanguage) {
      console.warn('No language selected');
      return;
    }
    
    console.log('Game starting:', gameId, 'with language:', selectedLanguage);
    onGameStart(gameId, selectedLanguage);
  };



  return (
    <div className={`space-y-6 ${className}`}>
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Mini-Games</h2>
        <p className="text-gray-600">Fun pronunciation challenges to boost your skills</p>
      </div>

      {/* Language Selector */}
      <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <Globe className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Target Language</h3>
                <p className="text-sm text-gray-600">Choose your language for pronunciation practice</p>
              </div>
            </div>
            <div className="w-64">
              <Select
                options={languageOptions}
                value={selectedLanguage}
                onValueChange={setSelectedLanguage}
                placeholder="Select a language..."
                className="w-full"
              />
            </div>
          </div>
          {selectedLanguage && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200"
            >
              <div className="flex items-center space-x-2">
                <span className="text-lg">
                  {SUPPORTED_LANGUAGES.find(l => l.code === selectedLanguage)?.flag}
                </span>
                <span className="font-medium text-blue-900">
                  {SUPPORTED_LANGUAGES.find(l => l.code === selectedLanguage)?.name}
                </span>
                <span className="text-sm text-blue-700">
                  ({SUPPORTED_LANGUAGES.find(l => l.code === selectedLanguage)?.nativeName})
                </span>
              </div>
              <p className="text-xs text-blue-700 mt-1">
                All mini-games will generate challenges in this language
              </p>
            </motion.div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {games.map((game, index) => {
          const IconComponent = getGameIcon(game.type);
          const isSelected = selectedGame === game.id;
          
          return (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Card 
                className={`
                  transition-all duration-300 hover:shadow-lg
                  ${isSelected ? 'ring-2 ring-blue-500 border-blue-300' : ''}
                `}
              >
                <CardHeader 
                  className="pb-3 cursor-pointer"
                  onClick={() => setSelectedGame(isSelected ? null : game.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg">
                        <IconComponent className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{game.name}</CardTitle>
                        <p className="text-sm text-gray-600 capitalize">{game.type} Game</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge className={getTypeColor(game.type)}>
                        {game.type}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {game.description}
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline" className={getDifficultyColor(game.difficulty)}>
                        {getDifficultyText(game.difficulty)}
                      </Badge>
                      <Badge variant="secondary" className="bg-yellow-100 text-yellow-700">
                        +{game.xpReward} XP
                      </Badge>
                    </div>
                  </div>

                  {game.bestScore && game.bestScore > 0 && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Best Score:</span>
                      <div className="flex items-center space-x-1">
                        <Trophy className="w-4 h-4 text-yellow-600" />
                        <span className="font-semibold text-gray-900">{game.bestScore}</span>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>Times Played: {game.timesPlayed || 0}</span>
                    <div className="flex items-center space-x-1">
                      <Star className="w-4 h-4 text-yellow-500" />
                      <span>4.8</span>
                    </div>
                  </div>

                  {isSelected && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="border-t pt-4 space-y-3"
                    >
                      <div className="bg-blue-50 p-3 rounded-lg">
                        <h4 className="font-medium text-blue-900 mb-2">How to Play:</h4>
                        <p className="text-sm text-blue-800">{game.instructions}</p>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button 
                          onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            console.log('Expanded start button clicked for game:', game.id, 'language:', selectedLanguage);
                            handleGameStart(game.id);
                          }}
                          disabled={!selectedLanguage}
                          className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed relative z-10"
                          style={{ pointerEvents: selectedLanguage ? 'auto' : 'none' }}
                        >
                          <Play className="w-4 h-4 mr-2" />
                          Start Game
                        </Button>
                        
                        {game.timesPlayed > 0 && (
                          <Button 
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              console.log('Repeat button clicked for game:', game.id, 'language:', selectedLanguage);
                              handleGameStart(game.id);
                            }}
                            disabled={!selectedLanguage}
                            className="disabled:opacity-50 disabled:cursor-not-allowed relative z-10"
                            style={{ pointerEvents: selectedLanguage ? 'auto' : 'none' }}
                          >
                            <Repeat className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                      
                      {!selectedLanguage && (
                        <p className="text-xs text-amber-600 text-center">
                          Please select a language to start playing
                        </p>
                      )}
                    </motion.div>
                  )}

                  <Button 
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      console.log('Bottom quick start clicked for game:', game.id, 'language:', selectedLanguage);
                      handleGameStart(game.id);
                    }}
                    disabled={!selectedLanguage}
                    className="w-full disabled:bg-gray-400 disabled:cursor-not-allowed relative z-10"
                    variant={isSelected ? "default" : "outline"}
                    style={{ pointerEvents: selectedLanguage ? 'auto' : 'none' }}
                  >
                    <Play className="w-4 h-4 mr-2" />
                    {isSelected ? 'Start Game' : 'Quick Start'}
                  </Button>
                  
                  {!selectedLanguage && (
                    <p className="text-xs text-amber-600 text-center">
                      Please select a language above
                    </p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {games.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Play className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Games Available</h3>
          <p className="text-gray-600">Check back later for new mini-games!</p>
        </div>
      )}
    </div>
  );
};

export default MiniGamesHub;