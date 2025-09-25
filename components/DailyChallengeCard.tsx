import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Button } from './ui/button';
import { Select } from './ui/select';
import { Trophy, Clock, Target, Zap, Volume2, Globe, Loader2, Lightbulb } from 'lucide-react';
import { motion } from 'framer-motion';
import { DailyChallenge } from '../types';
import { FirebaseDailyChallengeService } from '../services/firebaseDataService';
import { useAuth } from '../contexts/AuthContext';
import { SUPPORTED_LANGUAGES } from '../services/geminiService';
import { DailyChallengeGeminiService } from '../services/dailyChallengeGeminiService';

interface DailyChallengeCardProps {
  challenge?: DailyChallenge;
  onStart: (challengeId: string) => void;
  onComplete: (challengeId: string, score: number) => void;
}

const DailyChallengeCard: React.FC<DailyChallengeCardProps> = ({
  challenge: propChallenge,
  onStart,
  onComplete
}) => {
  const { user } = useAuth();
  const [selectedLanguage, setSelectedLanguage] = useState<string>('en');
  const [showLanguageSelector, setShowLanguageSelector] = useState(true);
  const [generatedChallenge, setGeneratedChallenge] = useState<GeneratedChallenge | null>(null);
  const [loadingChallenge, setLoadingChallenge] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  // Generate challenge using Gemini AI when language is selected
  useEffect(() => {
    const generateChallenge = async () => {
      if (showLanguageSelector || !selectedLanguage) return;
      
      setLoadingChallenge(true);
      try {
        const difficulty = ['easy', 'medium', 'hard'][Math.floor(Math.random() * 3)] as 'easy' | 'medium' | 'hard';
        const challenge = await DailyChallengeGeminiService.getInstance().generateDailyChallenge(selectedLanguage, difficulty);
        
        if (challenge) {
          setGeneratedChallenge(challenge);
        } else {
          // If no challenge is returned (including fallback), show an error state
          console.warn('No challenge available for', selectedLanguage, difficulty);
        }
      } catch (error) {
        console.error('Error generating challenge:', error);
        // The error is already handled in the service with fallback challenges
      } finally {
        setLoadingChallenge(false);
      }
    };

    generateChallenge();
  }, [selectedLanguage, showLanguageSelector]);

  const getChallengeIcon = (challengeType?: string) => {
    switch (challengeType) {
      case 'word': return <Target className="w-5 h-5" />;
      case 'phrase': return <Volume2 className="w-5 h-5" />;
      case 'tongue-twister': return <Zap className="w-5 h-5" />;
      case 'speed': return <Clock className="w-5 h-5" />;
      case 'phoneme-drill': return <Trophy className="w-5 h-5" />;
      default: return <Target className="w-5 h-5" />;
    }
  };

  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-700 border-green-200';
      case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'hard': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'expert': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const handleStart = () => {
    setIsStarted(true);
    const challengeId = generatedChallenge ? `ai-${selectedLanguage}-${Date.now()}` : (propChallenge?.id || 'default');
    onStart(challengeId);
  };

  const handleComplete = () => {
    const mockScore = Math.floor(Math.random() * 40) + 60; // 60-100 score
    setIsCompleted(true);
    const challengeId = generatedChallenge ? `ai-${selectedLanguage}-${Date.now()}` : (propChallenge?.id || 'default');
    onComplete(challengeId, mockScore);
  };

  // Language selector options
  const languageOptions = SUPPORTED_LANGUAGES.map(lang => ({
    value: lang.code,
    label: `${lang.flag} ${lang.name}`,
    icon: lang.flag
  }));

  // Show language selector first
  if (showLanguageSelector) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Card className="border-0 bg-white/60 backdrop-blur-sm">
          <CardHeader className="text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Globe className="w-6 h-6 text-blue-600" />
            </div>
            <CardTitle className="text-lg font-bold text-gray-900">Daily Challenge</CardTitle>
            <p className="text-sm text-gray-600 mt-1">
              Choose your language for today's AI-generated challenge
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Language
              </label>
              <Select
                options={languageOptions}
                value={selectedLanguage}
                onValueChange={setSelectedLanguage}
                placeholder="Select a language..."
                className="w-full"
              />
            </div>
            
            {selectedLanguage && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-blue-50 rounded-lg border border-blue-200"
              >
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-lg">
                    {SUPPORTED_LANGUAGES.find(l => l.code === selectedLanguage)?.flag}
                  </span>
                  <span className="font-medium text-blue-900 text-sm">
                    {SUPPORTED_LANGUAGES.find(l => l.code === selectedLanguage)?.name}
                  </span>
                </div>
                <p className="text-xs text-blue-700">
                  AI will create a personalized challenge
                </p>
              </motion.div>
            )}

            <Button
              onClick={() => setShowLanguageSelector(false)}
              disabled={!selectedLanguage}
              className="w-full flex items-center justify-center space-x-2"
            >
              <Zap className="w-4 h-4" />
              <span>Generate Challenge</span>
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  // Show loading state while generating challenge
  if (loadingChallenge) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Card className="border-0 bg-white/60 backdrop-blur-sm">
          <CardContent className="text-center py-8">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Creating Your Challenge
            </h3>
            <p className="text-sm text-gray-600">
              AI is generating a personalized pronunciation challenge in{' '}
              {SUPPORTED_LANGUAGES.find(l => l.code === selectedLanguage)?.name}...
            </p>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  // Use generated challenge or fallback to prop challenge
  const currentChallenge = generatedChallenge || propChallenge;
  
  if (!currentChallenge) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Card className="border-red-200 bg-red-50">
          <CardContent className="text-center py-8">
            <Trophy className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-red-800 mb-2">Challenge Unavailable</h3>
            <p className="text-red-600 text-sm mb-4">
              Unable to generate challenge. Please try again.
            </p>
            <Button
              variant="outline"
              onClick={() => setShowLanguageSelector(true)}
              className="border-red-300 text-red-700 hover:bg-red-100"
            >
              <Globe className="w-4 h-4 mr-2" />
              Try Different Language
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className="w-full max-w-md"
    >
      <Card className={`relative overflow-hidden ${isCompleted ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-200' : 'hover:shadow-lg transition-all duration-300'}`}>
        {isCompleted && (
          <div className="absolute top-2 right-2">
            <Badge className="bg-green-600 text-white">
              <Trophy className="w-3 h-3 mr-1" />
              Completed
            </Badge>
          </div>
        )}
        
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-blue-100 rounded-lg">
                {generatedChallenge ? <Target className="w-5 h-5" /> : getChallengeIcon(currentChallenge?.type)}
              </div>
              <div>
                <CardTitle className="text-lg">
                  {generatedChallenge ? 'AI Pronunciation Challenge' : (currentChallenge.type?.replace('-', ' ') + ' Challenge')}
                </CardTitle>
                <p className="text-sm text-gray-600">
                  {generatedChallenge 
                    ? `${SUPPORTED_LANGUAGES.find(l => l.code === selectedLanguage)?.name} • ${generatedChallenge.difficulty}`
                    : currentChallenge.description
                  }
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2 mt-2">
            <Badge variant="outline" className={getDifficultyColor(generatedChallenge ? generatedChallenge.difficulty : currentChallenge?.difficulty)}>
              {generatedChallenge ? generatedChallenge.difficulty : currentChallenge.difficulty}
            </Badge>
            <Badge variant="secondary" className="bg-blue-100 text-blue-700">
              +{generatedChallenge ? '50' : currentChallenge.xpReward} XP
            </Badge>
            {!generatedChallenge && currentChallenge.timeLimit && (
              <Badge variant="outline" className="text-gray-600">
                <Clock className="w-3 h-3 mr-1" />
                {currentChallenge.timeLimit}s
              </Badge>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="font-medium text-gray-900 mb-2">Practice Text:</p>
            <p className="text-lg font-semibold text-blue-700">
              "{generatedChallenge ? generatedChallenge.word : currentChallenge.content}"
            </p>
            {generatedChallenge && (
              <p className="text-sm text-gray-600 mt-1">
                Phonetic: {generatedChallenge.phonetic}
              </p>
            )}
            <p className="text-sm text-gray-600 mt-1">
              Language: {generatedChallenge 
                ? SUPPORTED_LANGUAGES.find(l => l.code === selectedLanguage)?.name 
                : currentChallenge.targetLanguage
              }
            </p>
          </div>

          {generatedChallenge && generatedChallenge.tips.length > 0 && (
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Lightbulb className="w-4 h-4 text-blue-600" />
                <p className="font-medium text-blue-900">Pronunciation Tips:</p>
              </div>
              <ul className="text-sm text-blue-800 space-y-1">
                {generatedChallenge.tips.map((tip, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <span className="text-blue-600 mt-0.5">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
              {/* Show fallback indicator */}
              {(generatedChallenge.word === "Hello" || generatedChallenge.word === "Thank you" || 
               generatedChallenge.word === "Pronunciation" || generatedChallenge.word === "Comfortable" ||
               generatedChallenge.word === "Worcestershire" || generatedChallenge.word === "Sixth" ||
               generatedChallenge.word === "Hola" || generatedChallenge.word === "Aeropuerto" ||
               generatedChallenge.word === "Desarrollador" || generatedChallenge.word === "ನಮಸ್ಕಾರ" ||
               generatedChallenge.word === "ಧನ್ಯವಾದ" || generatedChallenge.word === "ವಿಶ್ವವಿದ್ಯಾನಿಲಯ" ||
               generatedChallenge.word === "ಸಂವಿಧಾನ" || generatedChallenge.word === "नमस्ते" ||
               generatedChallenge.word === "विश्वविद्यालय" || generatedChallenge.word === "संविधान" ||
               generatedChallenge.word === "Bonjour" || generatedChallenge.word === "Université" ||
               generatedChallenge.word === "République" || generatedChallenge.fallbackNote) ? (
                <div className="mt-2 p-2 bg-yellow-100 border border-yellow-200 rounded text-xs text-yellow-800">
                  <span className="font-medium">💡 Note:</span> {generatedChallenge.fallbackNote || 
                    "Using predefined challenge due to API quota limits. Full AI generation will resume when quota resets."}
                </div>
              ) : null}
            </div>
          )}

          {isStarted && !isCompleted && (
            <div className="space-y-3">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Progress</span>
                <span>{generatedChallenge ? '0' : currentChallenge.progress}% completed</span>
              </div>
              <Progress value={generatedChallenge ? 0 : currentChallenge.progress} className="h-2" />
            </div>
          )}

          <div className="flex space-x-2">
            {!isStarted && !isCompleted && (
              <Button 
                onClick={handleStart}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
                Start Challenge
              </Button>
            )}
            
            {isStarted && !isCompleted && (
              <Button 
                onClick={handleComplete}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                Complete Challenge
              </Button>
            )}
            
            {isCompleted && (
              <Button 
                variant="outline" 
                className="flex-1"
                disabled
              >
                <Trophy className="w-4 h-4 mr-2" />
                Challenge Complete!
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default DailyChallengeCard;