import React, { useState, useCallback, useEffect, useMemo } from 'react';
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
import { Header } from './Header';
import { RedoIcon, MicIcon } from './Icons';
import { ChallengesDashboard } from './ChallengesDashboard';
import { PronunciationProHub } from './PronunciationProHub';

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
  const [challengesOpen, setChallengesOpen] = useState(false);
  const [proHubOpen, setProHubOpen] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfileType | null>(null);
  const [practiceMode, setPracticeMode] = useState<'word' | 'sentence' | 'paragraph'>('sentence');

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
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 w-full">
            {/* Left: Practice card */}
            <div className="lg:col-span-2 bg-indigo-900/40 rounded-2xl p-6 border border-indigo-800">
              <h2 className="text-2xl font-bold text-gray-100 mb-4">Practice</h2>
              <div className="mb-4">
                <LanguageSelector
                  selectedLanguage={selectedLanguage}
                  onSelectLanguage={setSelectedLanguage}
                  disabled={false}
                />
              </div>
              <button
                onClick={handleStartRecording}
                className="w-full flex items-center justify-center gap-3 px-8 py-4 bg-green-600 text-white font-bold rounded-xl shadow-lg hover:bg-green-700 transition-all"
              >
                <MicIcon className="w-6 h-6" />
                Tap to Record
              </button>
              <div className="mt-8 text-center">
                <div className="text-5xl font-extrabold text-white">hello</div>
                <div className="text-indigo-200 italic">/həˈloʊ/</div>
              </div>
              {/* waveform placeholder */}
              <div className="mt-6 h-16 flex items-end gap-1">
                {[...Array(24)].map((_, i) => (
                  <div key={i} className="bg-green-400/80 w-2 rounded" style={{ height: `${20 + (i % 6) * 12}%` }} />
                ))}
              </div>
              <div className="mt-6 p-4 rounded-xl bg-indigo-800/50 text-indigo-100 flex items-start gap-3">
                <div className="w-3 h-3 rounded-full bg-green-400 mt-1"></div>
                <div>
                  <div className="font-semibold">Great!</div>
                  <div className="text-sm opacity-90">Pronounced correctly. Try stressing the vowel in syllable 2.</div>
                </div>
              </div>
            </div>

            {/* Right: Progress & Challenges */}
            <div className="space-y-4">
              <div className="bg-gray-800/60 rounded-2xl p-4 border border-gray-700">
                <h3 className="text-lg font-semibold text-gray-100 mb-3">Progress</h3>
                <div className="flex items-center gap-4">
                  {/* progress ring */}
                  <svg className="w-28 h-28" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" strokeWidth="10" fill="none" className="stroke-gray-700" />
                    <circle cx="50" cy="50" r="40" strokeWidth="10" fill="none" strokeDasharray={2 * Math.PI * 40} strokeDashoffset={(2 * Math.PI * 40) - (0.85 * (2 * Math.PI * 40))} className="stroke-green-500" />
                    <text x="50" y="55" textAnchor="middle" className="fill-white" style={{ fontSize: '20px', fontWeight: 700 }}>85</text>
                  </svg>
                  <div className="flex-1">
                    <div className="text-sm text-gray-300 mb-2">Pronunciation Score</div>
                    <div className="flex items-end gap-1 h-16">
                      {[30, 55, 45, 70, 40, 65, 50].map((h, i) => (
                        <div key={i} className="bg-blue-400/70 rounded" style={{ width: '10%', height: `${h}%` }} />
                      ))}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">Mon Tu We Th Fr Sa</div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-800/60 rounded-2xl p-4 border border-gray-700">
                <h3 className="text-lg font-semibold text-gray-100 mb-2">Challenges</h3>
                <div className="space-y-2 text-sm">
                  <div className="bg-gray-900/40 rounded p-2 flex items-center justify-between text-gray-300">
                    <span>Day 3 Challenge</span>
                    <span className="px-2 py-0.5 rounded bg-purple-600 text-white text-xs">Pronounce 20 words</span>
                  </div>
                </div>
                <button onClick={() => setChallengesOpen(true)} className="mt-3 w-full px-3 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 text-sm font-semibold">Open Challenges</button>
              </div>
            </div>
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
          <div className="space-y-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 space-y-6">
              <AnalysisView result={analysisResult} onPlayAudio={handlePlayAudioWithRate} learnerAudioUrl={learnerAudioUrl} />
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

            {/* Sidebar with extra features */}
            <div className="space-y-4">
              <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-gray-200 font-semibold">Practice Mode</h4>
                </div>
                <div className="flex gap-2">
                  {(['word', 'sentence', 'paragraph'] as const).map(m => (
                    <button key={m} onClick={() => setPracticeMode(m)} className={`px-3 py-1 rounded text-sm ${practiceMode === m ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>{m}</button>
                  ))}
                </div>
              </div>

              <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
                <h4 className="text-gray-200 font-semibold mb-2">Personalized Words</h4>
                <ul className="text-sm text-gray-300 space-y-1 max-h-40 overflow-y-auto">
                  {(analysisResult.wordAnalysis.filter(w => !w.isCorrect).slice(0, 6)).map((w, i) => (
                    <li key={i} className="flex items-center justify-between bg-gray-700/40 rounded px-2 py-1">
                      <span>{w.word}</span>
                      <button className="text-xs bg-gray-600 px-2 py-0.5 rounded hover:bg-gray-500">Save</button>
                    </li>
                  ))}
                  {analysisResult.wordAnalysis.every(w => w.isCorrect) && (
                    <li className="text-gray-500">No mispronounced words in this attempt.</li>
                  )}
                </ul>
              </div>

              <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
                <h4 className="text-gray-200 font-semibold mb-2">Insights</h4>
                <div className="text-xs text-gray-400 space-y-1">
                  <div>Score: <span className="text-gray-200 font-semibold">{analysisResult.score}%</span></div>
                  <div>Words analyzed: <span className="text-gray-200 font-semibold">{analysisResult.wordAnalysis.length}</span></div>
                  <div>Language: <span className="text-gray-200 font-semibold">{selectedLanguage.name}</span></div>
                </div>
              </div>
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
        <Header
          onOpenAbout={() => setIsAboutModalOpen(true)}
          onOpenDashboard={() => setDashboardOpen(true)}
          onOpenProfile={() => setUserProfileOpen(true)}
          onOpenHistory={() => setIsHistoryPanelOpen(true)}
          onOpenChallenges={() => setChallengesOpen(true)}
          onOpenProHub={() => setProHubOpen(true)}
          onStartPractice={() => setStage('setup')}
          showPracticeButton={stage === 'analysis'}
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
        onClear={() => { }} // History is managed by user profile now
      />

      <UserProfile
        isOpen={userProfileOpen}
        onClose={() => setUserProfileOpen(false)}
      />

      <Dashboard
        isOpen={dashboardOpen}
        onClose={() => setDashboardOpen(false)}
      />

      {/* Challenges */}
      <ChallengesDashboard
        isOpen={challengesOpen}
        onClose={() => setChallengesOpen(false)}
        languageCode={selectedLanguage.code}
      />

      {/* Pronunciation Pro Hub */}
      <PronunciationProHub
        isOpen={proHubOpen}
        onClose={() => setProHubOpen(false)}
        onStartPractice={() => setStage('setup')}
        onOpenChallenges={() => setChallengesOpen(true)}
        onOpenAnalytics={() => setDashboardOpen(true)}
      />
    </div>
  );
};