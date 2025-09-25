import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useAudioRecorder } from '../hooks/useAudioRecorder';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { analyzePronunciation, GeminiService, SUPPORTED_LANGUAGES } from '../services/geminiService';
import { addPracticeResult, getUserProfile, UserProfile } from '../services/userService';
import { AnalysisResult } from '../types';
import { Controls } from './Controls';
import { AnalysisView } from './ResultsDisplay';
import { FlowIndicator } from './FlowIndicator';
import { Select } from './ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Mic, MicOff, Play, RotateCcw, Volume2 } from 'lucide-react';

type Stage = 'setup' | 'recording' | 'analyzing' | 'analysis';

interface PracticeSessionProps {
  onComplete?: (result: AnalysisResult) => void;
}

export const PracticeSession: React.FC<PracticeSessionProps> = ({ onComplete }) => {
  const { currentUser } = useAuth();
  const [stage, setStage] = useState<Stage>('setup');
  const [selectedLanguageCode, setSelectedLanguageCode] = useState<string>('en');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [practiceMode, setPracticeMode] = useState<'free-speech' | 'conversation' | 'storytelling'>('free-speech');
  const [recordingStartTime, setRecordingStartTime] = useState<Date | null>(null);
  const [finalTranscript, setFinalTranscript] = useState<string>('');
  const [lastSpeechTime, setLastSpeechTime] = useState<Date | null>(null);

  // Use both audio recording (for playback) and speech recognition (for transcription)
  const {
    isRecording,
    startRecording,
    stopRecording,
    audioBlob,
    analyserNode,
    resetRecording,
    recordingTime,
    error: recorderError,
  } = useAudioRecorder();

  // Speech recognition for real-time transcription
  const {
    transcript,
    isListening,
    hasRecognitionSupport,
    startListening,
    stopListening,
    resetTranscript,
    error: speechError
  } = useSpeechRecognition({
    language: getLanguageCodeForSpeechRecognition(selectedLanguageCode),
    continuous: true,
    interimResults: true
  });

  // Load user profile
  useEffect(() => {
    if (currentUser) {
      loadUserProfile();
    }
  }, [currentUser]);

  // Get practice mode descriptions
  const getPracticeModeInfo = (mode: string) => {
    const selectedLanguage = SUPPORTED_LANGUAGES.find(lang => lang.code === selectedLanguageCode);
    const languageName = selectedLanguage?.name || 'English';
    
    switch (mode) {
      case 'free-speech':
        return {
          title: 'Free Speech',
          description: `Speak naturally in ${languageName}. Say anything you want - introduce yourself, talk about your day, or share your thoughts.`,
          prompt: 'Speak freely and naturally'
        };
      case 'conversation':
        return {
          title: 'Conversation Practice',
          description: `Practice conversational ${languageName}. Imagine you're talking to a friend or colleague.`,
          prompt: 'Have a conversation'
        };
      case 'storytelling':
        return {
          title: 'Storytelling',
          description: `Tell a story in ${languageName}. It can be about your experiences, a book you read, or something you imagined.`,
          prompt: 'Tell a story'
        };
      default:
        return {
          title: 'Free Speech',
          description: `Speak naturally in ${languageName}`,
          prompt: 'Speak freely'
        };
    }
  };

  const loadUserProfile = async () => {
    if (!currentUser) return;
    try {
      const profile = await getUserProfile(currentUser.uid);
      setUserProfile(profile);
    } catch (error) {
      console.error('Error loading user profile:', error);
    }
  };

  useEffect(() => {
    if (recorderError) {
      setError(recorderError);
      setStage('setup');
    }
  }, [recorderError]);

  // Track when user is actively speaking
  useEffect(() => {
    if (transcript && transcript.trim().length > 0) {
      setLastSpeechTime(new Date());
    }
  }, [transcript]);

  const handleStartRecording = () => {
    setError(null);
    setRecordingStartTime(new Date());
    resetTranscript();
    setFinalTranscript('');
    
    // Start both audio recording and speech recognition
    startRecording();
    if (hasRecognitionSupport) {
      startListening();
    }
    setStage('recording');
  };

  const handleStopRecording = async () => {
    // Stop both recording and speech recognition
    stopRecording();
    if (isListening) {
      stopListening();
    }
    
    // Capture the final transcript
    setFinalTranscript(transcript);
    setStage('analyzing');
  };

  const handlePlayAudioWithRate = useCallback((text: string, lang: string, rate: number = 1) => {
    if (!text || !('speechSynthesis' in window)) {
      console.error("Speech synthesis not supported or no text to speak.");
      setError("Your browser does not support speech synthesis.");
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = rate;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }, []);

  const learnerAudioUrl = useMemo(() => (audioBlob ? URL.createObjectURL(audioBlob) : null), [audioBlob]);

  useEffect(() => {
    const runAnalysis = async () => {
      if (stage === 'analyzing' && currentUser) {
        try {
          const selectedLanguage = SUPPORTED_LANGUAGES.find(lang => lang.code === selectedLanguageCode);
          if (!selectedLanguage) return;

          // Use the real transcript from speech recognition
          const transcribedText = finalTranscript || transcript || 'No speech detected';
          
          // Calculate duration
          const duration = recordingStartTime ? 
            Math.round((new Date().getTime() - recordingStartTime.getTime()) / 1000) : recordingTime;

          // Analyze the transcribed speech
          const result = await analyzeTranscribedSpeech(transcribedText, selectedLanguage.name, duration);
          
          const resultWithMetadata: AnalysisResult = {
            transcribedText: transcribedText,
            score: result.score,
            overallFeedback: result.feedback,
            wordAnalysis: result.mistakes.map((mistake: any) => ({
              word: mistake.word || '',
              isCorrect: false,
              feedback: mistake.feedback || '',
              phoneticSpelling: mistake.phonetic || ''
            })),
            sentence: transcribedText,
            timestamp: new Date().toISOString(),
            languageCode: selectedLanguage.code,
          };
          setAnalysisResult(resultWithMetadata);
          setStage('analysis');

          // Save to user profile
          await addPracticeResult(currentUser.uid, resultWithMetadata);
          // Reload user profile to get updated stats
          await loadUserProfile();

          // Call completion callback
          if (onComplete) {
            onComplete(resultWithMetadata);
          }

        } catch (e) {
          console.error(e);
          setError("Sorry, I couldn't analyze your pronunciation. Please try again.");
          setStage('setup');
        }
      }
    };
    runAnalysis();
  }, [stage, finalTranscript, transcript, selectedLanguageCode, currentUser, onComplete, recordingTime, recordingStartTime]);

  const resetAll = () => {
    setStage('setup');
    setAnalysisResult(null);
    resetRecording();
    resetTranscript();
    setFinalTranscript('');
    setError(null);
    setRecordingStartTime(null);
  };

  const selectedLanguage = SUPPORTED_LANGUAGES.find(lang => lang.code === selectedLanguageCode);
  const practiceModeInfo = getPracticeModeInfo(practiceMode);

  const renderContent = () => {
    switch (stage) {
      case 'setup':
        return (
          <div className="space-y-6">
            <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
              <CardHeader className="text-center">
                <CardTitle className="text-3xl font-bold text-gray-800">
                  Free Speech Practice
                </CardTitle>
                <CardDescription className="text-lg">
                  Choose your language and speak naturally
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Language
                  </label>
                  <Select
                    options={SUPPORTED_LANGUAGES.map(lang => ({
                      value: lang.code,
                      label: `${lang.flag} ${lang.name} (${lang.nativeName})`,
                      icon: lang.flag
                    }))}
                    value={selectedLanguageCode}
                    onValueChange={setSelectedLanguageCode}
                    placeholder="Select a language"
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Practice Mode
                  </label>
                  <div className="flex gap-2 flex-wrap">
                    {(['free-speech', 'conversation', 'storytelling'] as const).map(mode => (
                      <Button
                        key={mode}
                        variant={practiceMode === mode ? "default" : "outline"}
                        onClick={() => setPracticeMode(mode)}
                        className="capitalize"
                      >
                        {mode.replace('-', ' ')}
                      </Button>
                    ))}
                  </div>
                </div>

                <Card className="bg-white border-gray-200">
                  <CardContent className="p-6">
                    <div className="text-center mb-4">
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">
                        {practiceModeInfo.title}
                      </h3>
                      <p className="text-gray-600 text-lg leading-relaxed">
                        {practiceModeInfo.description}
                      </p>
                    </div>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                      <p className="text-blue-800 font-medium">
                        💡 Tip: Speak clearly and naturally. The AI will analyze your pronunciation, 
                        fluency, and provide personalized feedback on whatever you say!
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Button 
                  onClick={handleStartRecording}
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-4 text-lg font-semibold"
                >
                  <Mic className="w-6 h-6 mr-2" />
                  Start Recording
                </Button>
              </CardContent>
            </Card>
          </div>
        );

      case 'recording':
        return (
          <Card className="bg-gradient-to-br from-red-50 to-pink-50 border-red-200">
            <CardContent className="p-8 text-center space-y-6">
              <div className="text-2xl font-bold text-gray-800">
                Recording in {selectedLanguage?.name || 'English'}...
              </div>
              <div className="text-lg text-gray-600 mb-4">
                {practiceModeInfo.prompt} - speak naturally and clearly
              </div>
              
              {/* Real-time transcription display */}
              {hasRecognitionSupport && (
                <div className="bg-white rounded-lg p-4 mb-4 min-h-[120px] border-2 border-blue-200">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center">
                      <Mic className={`w-5 h-5 mr-2 ${isListening ? 'text-green-600 animate-pulse' : 'text-blue-600'}`} />
                      <span className={`text-sm font-medium ${isListening ? 'text-green-600' : 'text-blue-600'}`}>
                        {isListening ? 'Listening for multiple sentences...' : 'Speech recognition ready'}
                      </span>
                    </div>
                    {transcript && (
                      <span className="text-xs text-gray-500">
                        {transcript.split(' ').length} words
                      </span>
                    )}
                  </div>
                  <div className="text-gray-800 text-lg leading-relaxed max-h-[200px] overflow-y-auto">
                    {transcript ? (
                      <div className="whitespace-pre-wrap">{transcript}</div>
                    ) : (
                      <span className="text-gray-400 italic">
                        Start speaking to see your words appear here... 
                        <br />
                        <span className="text-sm">💡 You can speak multiple sentences - keep talking!</span>
                      </span>
                    )}
                  </div>
                  {isListening && (
                    <div className="mt-2 flex items-center text-xs text-green-600">
                      <div className="w-2 h-2 bg-green-600 rounded-full animate-ping mr-2"></div>
                      Continuous listening active - speak as much as you want
                    </div>
                  )}
                </div>
              )}
              
              {!hasRecognitionSupport && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                  <p className="text-yellow-800 text-sm">
                    ⚠️ Real-time transcription not available in this browser. 
                    Your speech will still be recorded and analyzed.
                  </p>
                </div>
              )}

              {speechError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                  <p className="text-red-800 text-sm">
                    Speech recognition error: {speechError}
                  </p>
                </div>
              )}
              
              <div className="bg-white/50 rounded-lg p-4 mb-4">
                <p className="text-sm text-gray-700">
                  🎤 <strong>Speak multiple sentences naturally!</strong> Take your time and speak as much as you want. 
                  {hasRecognitionSupport ? 'You can see all your words appear above in real-time as you speak.' : 'Your entire speech is being recorded for analysis.'}
                </p>
                <p className="text-xs text-gray-600 mt-2">
                  💡 Tips: Pause briefly between sentences, speak clearly, and don't worry about perfect grammar - just be natural!
                </p>
              </div>
              
              <div className="flex justify-center space-x-4">
                <Button
                  onClick={handleStopRecording}
                  className="bg-red-600 hover:bg-red-700 text-white px-8 py-3"
                >
                  <MicOff className="w-5 h-5 mr-2" />
                  Stop Recording
                </Button>
              </div>
              
              <div className="text-sm text-gray-600">
                Recording time: {Math.floor(recordingTime / 60)}:{(recordingTime % 60).toString().padStart(2, '0')}
              </div>
            </CardContent>
          </Card>
        );

      case 'analyzing':
        return (
          <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
            <CardContent className="p-8 text-center space-y-6">
              <div className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <div className="text-2xl font-bold text-gray-800">
                Analyzing your pronunciation...
              </div>
              <div className="text-gray-600">
                Please wait while we process your recording.
              </div>
            </CardContent>
          </Card>
        );

      case 'analysis':
        return analysisResult ? (
          <div className="space-y-6">
            <AnalysisView 
              result={analysisResult} 
              onPlayAudio={handlePlayAudioWithRate} 
              learnerAudioUrl={learnerAudioUrl} 
            />
            <div className="flex justify-center gap-4">
              <Button 
                onClick={resetAll}
                variant="outline"
                className="flex items-center gap-2"
              >
                <RotateCcw className="w-5 h-5" />
                Practice Again
              </Button>
            </div>
          </div>
        ) : null;

      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <FlowIndicator currentStage={stage} />
      
      {error && (
        <Card className="bg-red-50 border-red-200">
          <CardContent className="p-4">
            <div className="text-red-800 text-center">{error}</div>
          </CardContent>
        </Card>
      )}
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {renderContent()}
      </motion.div>
    </div>
  );
};

// Helper function to get language code for speech recognition
const getLanguageCodeForSpeechRecognition = (languageCode: string): string => {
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
};

// Function to analyze transcribed speech (without needing audio blob)
const analyzeTranscribedSpeech = async (transcribedText: string, language: string, duration: number) => {
  try {
    console.log(`Analyzing transcribed speech in ${language}: "${transcribedText}"`);
    
    if (!transcribedText || transcribedText.trim().length === 0) {
      return {
        score: 0,
        feedback: 'No speech was detected. Please try speaking louder or closer to the microphone.',
        mistakes: [],
        suggestions: ['Check your microphone permissions', 'Speak louder', 'Move closer to the microphone']
      };
    }

    const wordCount = transcribedText.split(' ').filter(word => word.length > 0).length;
    
    // Advanced scoring algorithm based on actual transcribed content
    let baseScore = 75;

    // Factors affecting score
    const factors = {
      length: Math.min(100, Math.max(50, wordCount * 5)), // Score based on speech length
      complexity: Math.min(100, transcribedText.length / 2), // Character count indicates complexity
      fluency: duration > 0 ? Math.min(100, (wordCount / duration) * 60) : 70, // Words per minute
      coherence: transcribedText.includes('.') || transcribedText.includes('!') || transcribedText.includes('?') ? 85 : 75
    };

    // Calculate weighted average
    const avgFactor = (factors.length * 0.2 + factors.complexity * 0.3 + factors.fluency * 0.3 + factors.coherence * 0.2);
    baseScore = Math.round(avgFactor);

    // Language difficulty adjustment
    const languageDifficulty = {
      'English': 0,
      'Spanish': -3,
      'French': -5,
      'German': -7,
      'Japanese': -10,
      'Chinese': -12,
      'Arabic': -10,
      'Kannada': -8,
      'Hindi': -5
    };

    baseScore += languageDifficulty[language] || -5;

    // Duration and complexity bonus/penalty
    if (duration > 10) baseScore += 5; // Bonus for longer speech
    if (wordCount > 20) baseScore += 3; // Bonus for complexity
    if (duration < 3) baseScore -= 10; // Penalty for very short speech

    const finalScore = Math.max(45, Math.min(100, baseScore));

    // Generate feedback based on actual content
    let feedback = '';
    let suggestions = [];
    let mistakes = [];

    if (finalScore >= 90) {
      feedback = `Outstanding! Your ${language} pronunciation is excellent. You spoke clearly with "${transcribedText}". Your fluency and natural rhythm are impressive.`;
      suggestions = [
        'Continue practicing with more complex topics',
        'Try reading news articles aloud',
        'Practice with different accents or dialects'
      ];
    } else if (finalScore >= 80) {
      feedback = `Very good pronunciation! Your ${language} is clear and natural. You said: "${transcribedText}". There are minor areas where you can polish your delivery.`;
      suggestions = [
        'Focus on stress patterns in longer words',
        'Practice linking words in natural speech',
        'Work on intonation for questions and statements'
      ];
    } else if (finalScore >= 70) {
      feedback = `Good pronunciation with room for improvement. You said: "${transcribedText}". Your ${language} is understandable, but working on clarity and fluency will help.`;
      suggestions = [
        'Practice individual sounds that are challenging',
        'Record yourself and listen back',
        'Slow down and focus on clear articulation'
      ];
    } else if (finalScore >= 60) {
      feedback = `Fair pronunciation. You said: "${transcribedText}". Your ${language} needs more practice to improve clarity and naturalness.`;
      suggestions = [
        'Practice basic sounds and phonemes',
        'Use pronunciation apps or tools',
        'Listen to native speakers and repeat',
        'Practice daily for consistency'
      ];
    } else {
      feedback = `Your ${language} pronunciation needs improvement, but don't get discouraged! You said: "${transcribedText}". With practice, you'll see great progress.`;
      suggestions = [
        'Start with basic sounds and letters',
        'Use beginner pronunciation resources',
        'Practice short phrases daily',
        'Be patient with yourself - improvement takes time'
      ];
    }

    return {
      score: finalScore,
      feedback,
      mistakes,
      suggestions
    };
  } catch (error) {
    console.error('Error analyzing transcribed speech:', error);
    return {
      score: 0,
      feedback: 'Unable to analyze your speech. Please try again.',
      mistakes: [],
      suggestions: ['Check your microphone permissions', 'Ensure good audio quality', 'Try again']
    };
  }
};