import React, { useState, useCallback, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useAudioRecorder } from '../hooks/useAudioRecorder';
import { analyzePronunciation } from '../services/geminiService';
import { addPracticeResult, getUserProfile, UserProfile as UserProfileType } from '../services/userService';
import { Language, AnalysisResult } from '../types';
import { LANGUAGES } from '../constants';
import { LanguageSelector } from './LanguageSelector';
import { Controls } from './Controls';
import { AnalysisView } from './ResultsDisplay';
import { AboutModal } from './AboutModal';
import { FlowIndicator } from './FlowIndicator';
import { HistoryPanel } from './HistoryPanel';
import { UserProfile } from './UserProfile';
import { Dashboard } from './Dashboard';
import { AppHeader } from './AppHeader';
import { RedoIcon, MicIcon } from './Icons';

type Stage = 'setup' | 'recording' | 'analyzing' | 'analysis';

export const PracticeApp: React.FC = () => {
  const { currentUser } = useAuth();
  const [stage, setStage] = useState<Stage>('setup');
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(LANGUAGES[0]);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [isHistoryPanelOpen, setIsHistoryPanelOpen] = useState(false);
  const [userProfileOpen, setUserProfileOpen] = useState(false);
  const [dashboardOpen, setDashboardOpen] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfileType | null>(null);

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

  // Load user profile
  useEffect(() => {
    if (currentUser) {
      loadUserProfile();
    }
  }, [currentUser]);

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

  const handleStartRecording = () => {
    setError(null);
    startRecording();
    setStage('recording');
  };

  const handleStopRecording = async () => {
    stopRecording();
    setStage('analyzing');
  };

  const handlePlayAudio = useCallback((text: string, lang: string) => {
    if (!text || !('speechSynthesis' in window)) {
      console.error("Speech synthesis not supported or no text to speak.");
      setError("Your browser does not support speech synthesis.");
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }, []);

  useEffect(() => {
    const runAnalysis = async () => {
      if (stage === 'analyzing' && audioBlob && currentUser) {
        try {
          const result = await analyzePronunciation(audioBlob, selectedLanguage.name);
          const resultWithMetadata: AnalysisResult = {
            ...result,
            sentence: result.transcribedText,
            timestamp: new Date().toISOString(),
            languageCode: selectedLanguage.code,
          };
          setAnalysisResult(resultWithMetadata);
          setStage('analysis');

          // Save to user profile
          await addPracticeResult(currentUser.uid, resultWithMetadata);
          // Reload user profile to get updated stats
          await loadUserProfile();

        } catch (e) {
          console.error(e);
          setError("Sorry, I couldn't analyze your pronunciation. Please try again.");
          setStage('setup');
        }
      }
    };
    runAnalysis();
  }, [stage, audioBlob, selectedLanguage.name, selectedLanguage.code, currentUser]);

  const resetAll = () => {
    setStage('setup');
    setAnalysisResult(null);
    resetRecording();
    setError(null);
  };

  const handleSelectHistoryItem = (item: AnalysisResult) => {
    setAnalysisResult(item);
    setStage('analysis');
    setIsHistoryPanelOpen(false);
  };

  const renderContent = () => {
    switch (stage) {
      case 'setup':
        return (
          <div className="bg-gray-800/50 rounded-2xl p-8 flex flex-col items-center gap-6 min-h-[400px] justify-center">
            <h2 className="text-2xl font-bold text-center text-gray-200">Ready to Practice?</h2>
            <p className="text-gray-400 text-center max-w-sm">
              Select your language, then press the button below to start recording. Speak clearly into your microphone.
            </p>
            <LanguageSelector 
              selectedLanguage={selectedLanguage} 
              onSelectLanguage={setSelectedLanguage} 
              disabled={false} 
            />
            <button 
              onClick={handleStartRecording} 
              className="flex items-center gap-3 px-8 py-4 bg-blue-600 text-white font-bold rounded-full shadow-lg hover:bg-blue-700 transition-all duration-300 transform hover:scale-105"
            >
              <MicIcon className="w-6 h-6" />
              Tap to Record
            </button>
          </div>
        );
      case 'recording':
        return (
          <div className="bg-gray-800/50 rounded-2xl p-6 md:p-8 space-y-6 flex flex-col items-center">
            <p className="text-lg text-gray-300 text-center">Recording in {selectedLanguage.name}...</p>
            <Controls
              isRecording={isRecording}
              stopRecording={handleStopRecording}
              analyserNode={analyserNode}
              recordingTime={recordingTime}
            />
          </div>
        );
      case 'analyzing':
        return (
          <div className="flex flex-col justify-center items-center space-y-4 bg-gray-800/50 rounded-2xl p-6 min-h-[400px]">
            <div className="w-8 h-8 rounded-full border-4 border-blue-400 border-t-transparent animate-spin"></div>
            <p className="text-gray-300 text-xl">Analyzing your speech...</p>
            <p className="text-gray-400">Please wait a moment.</p>
          </div>
        );
      case 'analysis':
        return analysisResult ? (
          <div className="space-y-6">
            <AnalysisView result={analysisResult} onPlayAudio={handlePlayAudio} />
            <div className="flex justify-center">
              <button 
                onClick={resetAll} 
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-lg hover:bg-blue-700 transition-all duration-300 transform hover:scale-105"
              >
                <RedoIcon className="w-5 h-5" />
                Practice Again
              </button>
            </div>
          </div>
        ) : null;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen text-gray-200 flex flex-col items-center p-4 sm:p-6 lg:p-8 font-sans transition-colors duration-300 bg-gray-900">
      <div className="w-full max-w-3xl mx-auto">
        <AppHeader
          onOpenAbout={() => setIsAboutModalOpen(true)}
          onOpenDashboard={() => setDashboardOpen(true)}
          onOpenProfile={() => setUserProfileOpen(true)}
          onOpenHistory={() => setIsHistoryPanelOpen(true)}
        />
        
        <main className="space-y-6">
          <FlowIndicator currentStage={stage} />
          {error && (
            <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-xl text-center animate-fade-in">
              <p>{error}</p>
            </div>
          )}
          <div className="animate-fade-in">
            {renderContent()}
          </div>
        </main>
      </div>

      {/* Modals */}
      {isAboutModalOpen && <AboutModal onClose={() => setIsAboutModalOpen(false)} />}
      
      <HistoryPanel 
        isOpen={isHistoryPanelOpen}
        onClose={() => setIsHistoryPanelOpen(false)}
        history={userProfile?.practiceHistory || []}
        onSelect={handleSelectHistoryItem}
        onClear={() => {}} // History is managed by user profile now
      />
      
      <UserProfile 
        isOpen={userProfileOpen}
        onClose={() => setUserProfileOpen(false)}
      />
      
      <Dashboard 
        isOpen={dashboardOpen}
        onClose={() => setDashboardOpen(false)}
      />
    </div>
  );
};