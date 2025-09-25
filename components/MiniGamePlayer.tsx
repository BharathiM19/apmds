import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Select } from './ui/select';
import { motion } from 'framer-motion';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import {
  Play,
  Pause,
  Square,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  RotateCcw,
  Trophy,
  Star,
  Clock,
  Target,
  Zap,
  Brain,
  Music,
  CheckCircle,
  XCircle,
  ArrowRight,
  Home,
  Globe,
  Loader2
} from 'lucide-react';
import { MiniGame, GameResults } from '../types';
import { GameSessionService } from '../services/firebaseDataService';
import { useAuth } from '../contexts/AuthContext';
import { SUPPORTED_LANGUAGES } from '../services/geminiService';
import { MiniGameGeminiService } from '../services/miniGameGeminiService';

interface MiniGamePlayerProps {
  game: MiniGame;
  onGameComplete: (gameId: string, score: number, results: GameResults) => void;
  onExit: () => void;
  className?: string;
  quickStart?: boolean;
}

interface GameState {
  status: 'waiting' | 'playing' | 'paused' | 'completed';
  currentRound: number;
  totalRounds: number;
  score: number;
  timeRemaining: number;
  currentChallenge: string;
  userResponse: string;
  isRecording: boolean;
  results: GameResults;
}

const MiniGamePlayer: React.FC<MiniGamePlayerProps> = ({
  game,
  onGameComplete,
  onExit,
  className = '',
  quickStart = false
}) => {
  const { currentUser } = useAuth();
  const [selectedLanguage, setSelectedLanguage] = useState<string>(() => {
    const storedLanguage = localStorage.getItem('selectedGameLanguage');
    return storedLanguage || 'en';
  });
  const [showLanguageSelector, setShowLanguageSelector] = useState(() => {
    const storedLanguage = localStorage.getItem('selectedGameLanguage');
    return !storedLanguage && !quickStart;
  });
  const [loadingChallenges, setLoadingChallenges] = useState(false);
  const [gameState, setGameState] = useState<GameState>({
    status: 'waiting',
    currentRound: 0,
    totalRounds: getGameRounds(game.type),
    score: 0,
    timeRemaining: getGameTimeLimit(game.type),
    currentChallenge: '',
    userResponse: '',
    isRecording: false,
    results: {
      score: 0,
      accuracy: 0,
      correctAnswers: 0,
      totalAnswers: 0,
      timeSpent: 0,
      mistakes: [],
      xpEarned: 0
    }
  });

  const [challenges, setChallenges] = useState<string[]>([]);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const recordingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const processingRef = useRef<boolean>(false);

  const {
    transcript,
    isListening,
    hasRecognitionSupport,
    startListening,
    stopListening,
    resetTranscript,
    error: speechError
  } = useSpeechRecognition({
    language: getLanguageCode(selectedLanguage),
    continuous: false,
    interimResults: false,
    maxAlternatives: 1
  });

  useEffect(() => {
    const loadChallenges = async () => {
      if (showLanguageSelector) return;

      setLoadingChallenges(true);

      try {
        const geminiService = MiniGameGeminiService.getInstance();
        const geminiContent = await geminiService.generateMiniGameContent(
          selectedLanguage,
          game.type as 'speed' | 'accuracy' | 'memory' | 'rhythm',
          gameState.totalRounds
        );

        if (geminiContent && geminiContent.challenges && geminiContent.challenges.length > 0) {
          setChallenges(geminiContent.challenges);
          setGameState(prev => ({
            ...prev,
            currentChallenge: geminiContent.challenges[0]
          }));
        } else {
          const gameChallenges = generateGameChallenges(game.type, gameState.totalRounds);
          setChallenges(gameChallenges);
          if (gameChallenges.length > 0) {
            setGameState(prev => ({ ...prev, currentChallenge: gameChallenges[0] }));
          }
        }
      } catch (error) {
        console.error('Error loading challenges from Gemini:', error);
        const gameChallenges = generateGameChallenges(game.type, gameState.totalRounds);
        setChallenges(gameChallenges);
        if (gameChallenges.length > 0) {
          setGameState(prev => ({ ...prev, currentChallenge: gameChallenges[0] }));
        }
      } finally {
        setLoadingChallenges(false);
      }
    };

    loadChallenges();
  }, [game.type, gameState.totalRounds, selectedLanguage, showLanguageSelector]);

  useEffect(() => {
    if (gameState.status === 'playing' && gameState.timeRemaining > 0) {
      timerRef.current = setTimeout(() => {
        setGameState(prev => ({ ...prev, timeRemaining: prev.timeRemaining - 1 }));
      }, 1000);
    } else if (gameState.timeRemaining === 0 && gameState.status === 'playing') {
      handleTimeUp();
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      if (recordingTimeoutRef.current) {
        clearTimeout(recordingTimeoutRef.current);
      }
    };
  }, [gameState.status, gameState.timeRemaining]);

  // Process speech recognition results
  const processTranscript = useCallback((finalTranscript: string, currentChallenge: string) => {
    if (processingRef.current) {
      console.log('Already processing, skipping...');
      return;
    }

    processingRef.current = true;
    console.log('Processing transcript:', finalTranscript, 'for challenge:', currentChallenge);

    if (finalTranscript && finalTranscript.trim()) {
      const userSaid = finalTranscript.trim().toLowerCase();
      const expectedText = currentChallenge.toLowerCase();

      console.log('Comparing:', { userSaid, expectedText });

      const similarity = calculateSimilarity(userSaid, expectedText);
      const isCorrect = similarity > 0.7;

      console.log('Similarity score:', similarity, 'Is correct:', isCorrect);

      setGameState(prev => ({
        ...prev,
        userResponse: finalTranscript.trim(),
        isRecording: false
      }));

      // Auto-advance after showing result
      setTimeout(() => {
        processingRef.current = false;
        nextRound(isCorrect);
      }, 2500);
    } else {
      // No transcript received
      console.log('No transcript received');
      setGameState(prev => ({
        ...prev,
        isRecording: false,
        userResponse: 'No speech detected'
      }));

      setTimeout(() => {
        processingRef.current = false;
        nextRound(false);
      }, 2000);
    }
  }, []);

  useEffect(() => {
    // Only process when we have a final transcript and we're in recording state
    if (transcript && 
        !isListening && 
        gameState.isRecording && 
        gameState.status === 'playing' &&
        !processingRef.current) {
      
      console.log('Final transcript received:', transcript);
      
      // Clear recording timeout since we got a result
      if (recordingTimeoutRef.current) {
        clearTimeout(recordingTimeoutRef.current);
        recordingTimeoutRef.current = null;
      }

      processTranscript(transcript, gameState.currentChallenge);
    }
  }, [transcript, isListening, gameState.isRecording, gameState.currentChallenge, gameState.status, processTranscript]);

  const startGame = () => {
    if (!challenges || challenges.length === 0) {
      const fallbackChallenges = generateGameChallenges(game.type, gameState.totalRounds);
      setChallenges(fallbackChallenges);

      setStartTime(new Date());
      setGameState(prev => ({
        ...prev,
        status: 'playing',
        currentRound: 1,
        currentChallenge: fallbackChallenges[0] || 'Practice word',
        timeRemaining: getGameTimeLimit(game.type)
      }));
    } else {
      setStartTime(new Date());
      setGameState(prev => ({
        ...prev,
        status: 'playing',
        currentRound: 1,
        currentChallenge: challenges[0] || 'Practice word',
        timeRemaining: getGameTimeLimit(game.type)
      }));
    }
  };

  const pauseGame = () => {
    setGameState(prev => ({ ...prev, status: 'paused' }));
  };

  const resumeGame = () => {
    setGameState(prev => ({ ...prev, status: 'playing' }));
  };

  const handleTimeUp = () => {
    if (gameState.currentRound < gameState.totalRounds) {
      nextRound(false);
    } else {
      completeGame();
    }
  };

  const nextRound = (correct: boolean) => {
    // Reset processing flag
    processingRef.current = false;

    const newScore = correct ? gameState.score + getScoreForCorrect(game.type) : gameState.score;
    const nextRoundIndex = gameState.currentRound;

    if (nextRoundIndex < gameState.totalRounds) {
      const nextChallenge = challenges[nextRoundIndex] || challenges[0] || 'Practice word';

      setGameState(prev => ({
        ...prev,
        currentRound: prev.currentRound + 1,
        score: newScore,
        currentChallenge: nextChallenge,
        timeRemaining: getGameTimeLimit(game.type),
        userResponse: '',
        results: {
          ...prev.results,
          correctAnswers: correct ? prev.results.correctAnswers + 1 : prev.results.correctAnswers,
          totalAnswers: prev.results.totalAnswers + 1,
          mistakes: correct ? prev.results.mistakes : [...prev.results.mistakes, {
            word: gameState.currentChallenge,
            expected: gameState.currentChallenge,
            actual: gameState.userResponse,
            phoneme: undefined
          }]
        }
      }));
    } else {
      setGameState(prev => ({
        ...prev,
        score: newScore,
        results: {
          ...prev.results,
          correctAnswers: correct ? prev.results.correctAnswers + 1 : prev.results.correctAnswers,
          totalAnswers: prev.results.totalAnswers + 1,
          mistakes: correct ? prev.results.mistakes : [...prev.results.mistakes, {
            word: gameState.currentChallenge,
            expected: gameState.currentChallenge,
            actual: gameState.userResponse,
            phoneme: undefined
          }]
        }
      }));
      completeGame();
    }
  };

  const completeGame = async () => {
    const endTime = new Date();
    const timeSpent = startTime ? Math.round((endTime.getTime() - startTime.getTime()) / 1000) : 0;
    const accuracy = gameState.results.totalAnswers > 0
      ? Math.round((gameState.results.correctAnswers / gameState.results.totalAnswers) * 100)
      : 0;
    const xpEarned = Math.round(gameState.score * (accuracy / 100) * game.xpReward / 100);

    const finalResults: GameResults = {
      ...gameState.results,
      score: gameState.score,
      accuracy,
      timeSpent,
      xpEarned
    };

    setGameState(prev => ({
      ...prev,
      status: 'completed',
      results: finalResults
    }));

    if (currentUser && startTime) {
      try {
        const sessionResult = {
          sessionId: `${currentUser.uid}-${Date.now()}`,
          userId: currentUser.uid,
          gameType: 'mini-game' as const,
          gameId: game.id,
          language: selectedLanguage,
          startTime: startTime,
          endTime: endTime,
          duration: timeSpent,
          score: gameState.score,
          accuracy: accuracy,
          correctAnswers: gameState.results.correctAnswers,
          totalAnswers: gameState.results.totalAnswers,
          mistakes: gameState.results.mistakes,
          xpEarned: xpEarned
        };

        await GameSessionService.recordGameSession(sessionResult);
      } catch (error) {
        console.error('Error saving game session:', error);
      }
    }

    onGameComplete(game.id, gameState.score, finalResults);
  };

  const startRecording = () => {
    if (!hasRecognitionSupport) {
      console.error('Speech recognition not supported');
      return;
    }

    if (processingRef.current) {
      console.log('Still processing previous result, please wait...');
      return;
    }

    console.log('Starting recording for challenge:', gameState.currentChallenge);

    // Reset states
    processingRef.current = false;
    resetTranscript();
    
    setGameState(prev => ({
      ...prev,
      isRecording: true,
      userResponse: ''
    }));

    // Start listening after a brief delay
    setTimeout(() => {
      startListening();
    }, 200);

    // Set a timeout to automatically stop recording after 8 seconds
    recordingTimeoutRef.current = setTimeout(() => {
      console.log('Recording timeout reached, stopping automatically');
      stopRecording();
    }, 8000);
  };

  const stopRecording = () => {
    console.log('Stopping recording...');

    // Clear the recording timeout
    if (recordingTimeoutRef.current) {
      clearTimeout(recordingTimeoutRef.current);
      recordingTimeoutRef.current = null;
    }

    // Stop the speech recognition
    stopListening();

    // If we already have a transcript, process it immediately
    if (transcript && transcript.trim()) {
      console.log('Processing existing transcript:', transcript);
      processTranscript(transcript, gameState.currentChallenge);
    } else {
      // Wait a moment for final transcript, then process
      setTimeout(() => {
        if (transcript && transcript.trim()) {
          console.log('Processing delayed transcript:', transcript);
          processTranscript(transcript, gameState.currentChallenge);
        } else {
          console.log('No transcript after timeout');
          processTranscript('', gameState.currentChallenge);
        }
      }, 1000);
    }
  };

  const calculateSimilarity = (str1: string, str2: string): number => {
    const clean1 = str1.replace(/[^\w\s]/g, '').replace(/\s+/g, ' ').trim();
    const clean2 = str2.replace(/[^\w\s]/g, '').replace(/\s+/g, ' ').trim();

    if (clean1 === clean2) return 1.0;

    const words1 = clean1.split(' ');
    const words2 = clean2.split(' ');

    if (words1.length === 1 && words2.length === 1) {
      return getLevenshteinSimilarity(clean1, clean2);
    }

    const commonWords = words1.filter(word => words2.includes(word));
    return commonWords.length / Math.max(words1.length, words2.length);
  };

  const getLevenshteinSimilarity = (str1: string, str2: string): number => {
    const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));

    for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;

    for (let j = 1; j <= str2.length; j++) {
      for (let i = 1; i <= str1.length; i++) {
        const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1,
          matrix[j - 1][i] + 1,
          matrix[j - 1][i - 1] + indicator
        );
      }
    }

    const distance = matrix[str2.length][str1.length];
    const maxLength = Math.max(str1.length, str2.length);
    return maxLength === 0 ? 1 : (maxLength - distance) / maxLength;
  };

  const getGameIcon = (type: string) => {
    switch (type) {
      case 'speed': return Zap;
      case 'accuracy': return Target;
      case 'memory': return Brain;
      case 'rhythm': return Music;
      default: return Play;
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const GameIcon = getGameIcon(game.type);

  const handleExit = () => {
    localStorage.removeItem('selectedGameLanguage');
    onExit();
  };

  const languageOptions = SUPPORTED_LANGUAGES.map(lang => ({
    value: lang.code,
    label: `${lang.flag} ${lang.name}`,
    icon: lang.flag
  }));

  if (showLanguageSelector) {
    return (
      <div className={`max-w-2xl mx-auto ${className}`}>
        <Card className="border-0 bg-white/60 backdrop-blur-sm">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Globe className="w-8 h-8 text-blue-600" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900">Choose Language</CardTitle>
            <p className="text-gray-600 mt-2">
              Select your target language for {game.name}
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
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
                className="p-4 bg-blue-50 rounded-lg border border-blue-200"
              >
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-2xl">
                    {SUPPORTED_LANGUAGES.find(l => l.code === selectedLanguage)?.flag}
                  </span>
                  <span className="font-medium text-blue-900">
                    {SUPPORTED_LANGUAGES.find(l => l.code === selectedLanguage)?.name}
                  </span>
                </div>
                <p className="text-sm text-blue-700">
                  AI will generate pronunciation challenges in {SUPPORTED_LANGUAGES.find(l => l.code === selectedLanguage)?.nativeName}
                </p>
              </motion.div>
            )}

            <div className="flex space-x-3">
              <Button
                variant="outline"
                onClick={handleExit}
                className="flex-1 flex items-center justify-center space-x-2"
              >
                <ArrowRight className="w-4 h-4 rotate-180" />
                <span>Back</span>
              </Button>
              <Button
                onClick={() => setShowLanguageSelector(false)}
                disabled={!selectedLanguage}
                className="flex-1 flex items-center justify-center space-x-2"
              >
                <Play className="w-4 h-4" />
                <span>Start Game</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loadingChallenges) {
    return (
      <div className={`max-w-2xl mx-auto ${className}`}>
        <Card className="border-0 bg-white/60 backdrop-blur-sm">
          <CardContent className="text-center py-12">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Generating Challenges
            </h3>
            <p className="text-gray-600 mb-4">
              AI is creating personalized pronunciation challenges in{' '}
              {SUPPORTED_LANGUAGES.find(l => l.code === selectedLanguage)?.name}...
            </p>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (gameState.status === 'waiting') {
    return (
      <div className={`max-w-2xl mx-auto ${className}`}>
        <Card className="border-0 bg-white/60 backdrop-blur-sm">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <GameIcon className="w-8 h-8 text-blue-600" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900">{game.name}</CardTitle>
            <p className="text-gray-600 mt-2">{game.description}</p>
            <div className="flex items-center justify-center space-x-4 mt-4">
              <Badge variant="secondary" className="flex items-center space-x-1">
                <Star className="w-3 h-3" />
                <span>Difficulty: {game.difficulty}/5</span>
              </Badge>
              <Badge variant="secondary" className="flex items-center space-x-1">
                <Trophy className="w-3 h-3" />
                <span>{game.xpReward} XP</span>
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="bg-blue-50 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-2">How to Play:</h4>
              <p className="text-sm text-gray-700">{game.instructions}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="text-2xl font-bold text-gray-900">{gameState.totalRounds}</div>
                <div className="text-sm text-gray-600">Rounds</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="text-2xl font-bold text-gray-900">{formatTime(getGameTimeLimit(game.type))}</div>
                <div className="text-sm text-gray-600">Per Round</div>
              </div>
            </div>

            <div className="flex space-x-3">
              <Button
                onClick={startGame}
                disabled={loadingChallenges || (!challenges || challenges.length === 0)}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <Play className="w-4 h-4 mr-2" />
                {loadingChallenges ? 'Loading...' : 'Start Game'}
              </Button>
              <Button variant="outline" onClick={handleExit}>
                <Home className="w-4 h-4 mr-2" />
                Exit
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (gameState.status === 'completed') {
    return (
      <div className={`max-w-2xl mx-auto ${className}`}>
        <Card className="border-0 bg-white/60 backdrop-blur-sm">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trophy className="w-8 h-8 text-green-600" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900">Game Complete!</CardTitle>
            <p className="text-gray-600 mt-2">Great job on completing {game.name}!</p>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center bg-blue-50 rounded-lg p-4">
                <div className="text-3xl font-bold text-blue-600">{gameState.results.score}</div>
                <div className="text-sm text-gray-600">Final Score</div>
              </div>
              <div className="text-center bg-green-50 rounded-lg p-4">
                <div className="text-3xl font-bold text-green-600">{gameState.results.accuracy}%</div>
                <div className="text-sm text-gray-600">Accuracy</div>
              </div>
              <div className="text-center bg-purple-50 rounded-lg p-4">
                <div className="text-3xl font-bold text-purple-600">{gameState.results.xpEarned}</div>
                <div className="text-sm text-gray-600">XP Earned</div>
              </div>
              <div className="text-center bg-orange-50 rounded-lg p-4">
                <div className="text-3xl font-bold text-orange-600">{formatTime(gameState.results.timeSpent)}</div>
                <div className="text-sm text-gray-600">Time Spent</div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-2">Performance Summary:</h4>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Correct Answers:</span>
                  <span className="font-medium">{gameState.results.correctAnswers}/{gameState.results.totalAnswers}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Mistakes:</span>
                  <span className="font-medium">{gameState.results.mistakes.length}</span>
                </div>
              </div>
            </div>

            <div className="flex space-x-3">
              <Button onClick={() => window.location.reload()} className="flex-1 bg-blue-600 hover:bg-blue-700">
                <RotateCcw className="w-4 h-4 mr-2" />
                Play Again
              </Button>
              <Button variant="outline" onClick={handleExit}>
                <Home className="w-4 h-4 mr-2" />
                Back to Games
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className={`max-w-2xl mx-auto ${className}`}>
      <Card className="border-0 bg-white/60 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <GameIcon className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-lg font-semibold">{game.name}</CardTitle>
                <p className="text-sm text-gray-600">Round {gameState.currentRound} of {gameState.totalRounds}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setAudioEnabled(!audioEnabled)}
              >
                {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </Button>
              {gameState.status === 'playing' && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={pauseGame}
                >
                  <Pause className="w-4 h-4" />
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={handleExit}>
                <Square className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center space-x-4">
              <Badge variant="secondary" className="flex items-center space-x-1">
                <Trophy className="w-3 h-3" />
                <span>{gameState.score}</span>
              </Badge>
              <Badge variant="secondary" className="flex items-center space-x-1">
                <Clock className="w-3 h-3" />
                <span>{formatTime(gameState.timeRemaining)}</span>
              </Badge>
            </div>
            <Progress value={(gameState.currentRound / gameState.totalRounds) * 100} className="w-32" />
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {gameState.status === 'paused' && (
            <div className="text-center py-8">
              <Pause className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Game Paused</h3>
              <Button onClick={resumeGame} className="bg-blue-600 hover:bg-blue-700">
                <Play className="w-4 h-4 mr-2" />
                Resume
              </Button>
            </div>
          )}

          {gameState.status === 'playing' && (
            <div className="space-y-6">
              <div className="text-center py-8">
                <div className="bg-blue-50 rounded-lg p-6 mb-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {getGamePrompt(game.type)}
                  </h3>
                  <div className="text-2xl font-bold text-blue-600">
                    {gameState.currentChallenge}
                  </div>
                </div>

                {speechError && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-4"
                  >
                    <div className="p-3 rounded-lg bg-red-50 text-red-700">
                      <div className="flex items-center justify-center space-x-2">
                        <XCircle className="w-5 h-5" />
                        <span>Speech recognition error: {speechError}</span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {transcript && gameState.isRecording && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-4"
                  >
                    <div className="p-3 rounded-lg bg-blue-50 text-blue-700">
                      <div className="flex items-center justify-center space-x-2">
                        <Mic className="w-5 h-5 animate-pulse" />
                        <div className="text-center">
                          <div className="font-medium">
                            {isListening ? 'Listening...' : 'Processing...'}
                          </div>
                          <div className="text-sm mt-1">
                            You said: "{transcript}"
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {gameState.userResponse && !gameState.isRecording && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-4"
                  >
                    <div className={`p-3 rounded-lg ${calculateSimilarity(gameState.userResponse.toLowerCase(), gameState.currentChallenge.toLowerCase()) > 0.7
                      ? 'bg-green-50 text-green-700'
                      : 'bg-red-50 text-red-700'
                      }`}>
                      <div className="flex items-center justify-center space-x-2">
                        {calculateSimilarity(gameState.userResponse.toLowerCase(), gameState.currentChallenge.toLowerCase()) > 0.7 ? (
                          <CheckCircle className="w-5 h-5" />
                        ) : (
                          <XCircle className="w-5 h-5" />
                        )}
                        <div className="text-center">
                          <div>You said: "{gameState.userResponse}"</div>
                          <div className="text-xs mt-1 opacity-75">
                            Expected: "{gameState.currentChallenge}"
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>

              <div className="flex justify-center space-x-4">
                <Button
                  onClick={gameState.isRecording ? stopRecording : startRecording}
                  className={`${gameState.isRecording || isListening
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-blue-600 hover:bg-blue-700'
                    }`}
                  disabled={!!gameState.userResponse || !hasRecognitionSupport || processingRef.current}
                >
                  {gameState.isRecording ? (
                    <>
                      <MicOff className="w-4 h-4 mr-2" />
                      Stop Recording
                    </>
                  ) : processingRef.current ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4 mr-2" />
                      Start Recording
                    </>
                  )}
                </Button>

                {!hasRecognitionSupport && (
                  <Button
                    onClick={() => nextRound(true)}
                    variant="outline"
                    className="bg-gray-100 hover:bg-gray-200"
                  >
                    <ArrowRight className="w-4 h-4 mr-2" />
                    Skip Round
                  </Button>
                )}

                {hasRecognitionSupport && !gameState.isRecording && !isListening && !gameState.userResponse && !processingRef.current && (
                  <Button
                    onClick={() => nextRound(false)}
                    variant="outline"
                    className="bg-gray-100 hover:bg-gray-200"
                  >
                    <ArrowRight className="w-4 h-4 mr-2" />
                    Skip
                  </Button>
                )}
              </div>

              {gameState.isRecording && (
                <div className="text-center mt-4">
                  <p className="text-sm text-blue-600">
                    🎤 Recording... Speak clearly: "{gameState.currentChallenge}"
                  </p>
                </div>
              )}

              {!hasRecognitionSupport && (
                <div className="text-center mt-4">
                  <p className="text-sm text-amber-600">
                    ⚠️ Speech recognition not supported in this browser. Use Skip Round to continue.
                  </p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

// Helper functions
function getGameRounds(gameType: string): number {
  switch (gameType) {
    case 'speed': return 10;
    case 'accuracy': return 5;
    case 'memory': return 8;
    case 'rhythm': return 6;
    default: return 5;
  }
}

function getGameTimeLimit(gameType: string): number {
  switch (gameType) {
    case 'speed': return 10;
    case 'accuracy': return 30;
    case 'memory': return 20;
    case 'rhythm': return 25;
    default: return 30;
  }
}

function getScoreForCorrect(gameType: string): number {
  switch (gameType) {
    case 'speed': return 100;
    case 'accuracy': return 200;
    case 'memory': return 150;
    case 'rhythm': return 175;
    default: return 100;
  }
}

function generateGameChallenges(gameType: string, rounds: number, languageConfig?: any): string[] {
  let challenges: Record<string, string[]>;

  if (languageConfig) {
    challenges = {
      speed: languageConfig.commonWords || languageConfig.challenges.words || [],
      accuracy: languageConfig.challenges.words || [],
      memory: languageConfig.challenges.phrases || [],
      rhythm: languageConfig.challenges.tongueTwisters || languageConfig.challenges.phrases || []
    };
  } else {
    challenges = {
      speed: [
        'cat', 'dog', 'house', 'tree', 'water', 'light', 'music', 'happy', 'quick', 'bright',
        'strong', 'gentle', 'smooth', 'rough', 'sweet'
      ],
      accuracy: [
        'thoroughly', 'strength', 'rhythm', 'sixth', 'clothes',
        'months', 'width', 'depth', 'length', 'breath'
      ],
      memory: [
        'red apple', 'blue sky water', 'green tree house door',
        'yellow sun bright warm day', 'purple flower garden beautiful morning',
        'orange cat sleeping peacefully under tree', 'white snow falling gently on mountain',
        'black bird singing sweetly in forest'
      ],
      rhythm: [
        'Hello, how are you?', 'What a beautiful day!', 'I love learning languages.',
        'Practice makes perfect.', 'The quick brown fox jumps.',
        'She sells seashells by the seashore.'
      ]
    };
  }

  const gameWords = challenges[gameType] || challenges.speed;
  const selectedChallenges: string[] = [];

  for (let i = 0; i < rounds; i++) {
    const randomIndex = Math.floor(Math.random() * gameWords.length);
    selectedChallenges.push(gameWords[randomIndex]);
  }

  return selectedChallenges;
}

function getGamePrompt(gameType: string): string {
  switch (gameType) {
    case 'speed': return 'Pronounce this word quickly:';
    case 'accuracy': return 'Pronounce this word accurately:';
    case 'memory': return 'Remember and pronounce:';
    case 'rhythm': return 'Match the rhythm and say:';
    default: return 'Pronounce:';
  }
}

function getLanguageCode(languageCode: string): string {
  const languageMap: Record<string, string> = {
    'en': 'en-US',
    'es': 'es-ES',
    'fr': 'fr-FR',
    'de': 'de-DE',
    'it': 'it-IT',
    'pt': 'pt-PT',
    'ru': 'ru-RU',
    'ja': 'ja-JP',
    'ko': 'ko-KR',
    'zh': 'zh-CN',
    'ar': 'ar-SA',
    'hi': 'hi-IN',
    'kn': 'kn-IN',
    'ta': 'ta-IN',
    'te': 'te-IN',
    'ml': 'ml-IN',
    'bn': 'bn-IN',
    'gu': 'gu-IN',
    'mr': 'mr-IN',
    'pa': 'pa-IN',
    'or': 'or-IN',
    'as': 'as-IN',
    'ne': 'ne-NP',
    'si': 'si-LK',
    'my': 'my-MM',
    'th': 'th-TH',
    'vi': 'vi-VN',
    'id': 'id-ID',
    'ms': 'ms-MY',
    'tl': 'tl-PH'
  };

  return languageMap[languageCode] || 'en-US';
}

export default MiniGamePlayer;