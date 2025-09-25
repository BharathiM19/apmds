import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { analyzePronunciation } from '../services/geminiService';
import { AnalysisResult } from '../types';
import { useAudioRecorder } from '../hooks/useAudioRecorder';

interface ChallengesDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  languageCode: string;
}

type Tab = 'words' | 'twisters' | 'speed';

const DEFAULT_WORDS = [
  'colonel', 'wednesday', 'receipt', 'debt', 'subtle', 'salmon', 'choir', 'kernel', 'gauge', 'coup'
];

const DEFAULT_TWISTERS = [
  'She sells seashells by the seashore',
  'Peter Piper picked a peck of pickled peppers',
  'How can a clam cram in a clean cream can?'
];

const SPEED_ROUND_DURATION = 30; // seconds

export const ChallengesDashboard: React.FC<ChallengesDashboardProps> = ({ isOpen, onClose, languageCode }) => {
  const { currentUser } = useAuth();
  const [active, setActive] = useState<Tab>('words');
  const [words, setWords] = useState<string[]>(DEFAULT_WORDS);
  const [twisters] = useState<string[]>(DEFAULT_TWISTERS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<AnalysisResult[]>([]);
  const [speedMode, setSpeedMode] = useState<'accuracy' | 'fluency'>('accuracy');
  const [timeLeft, setTimeLeft] = useState<number>(SPEED_ROUND_DURATION);
  const [isSpeedActive, setIsSpeedActive] = useState(false);

  const {
    isRecording,
    startRecording,
    stopRecording,
    audioBlob,
    analyserNode,
    recordingTime,
    resetRecording,
    error: recorderError,
  } = useAudioRecorder();

  useEffect(() => {
    if (!isOpen) {
      // reset
      setResults([]);
      setCurrentIndex(0);
      setTimeLeft(SPEED_ROUND_DURATION);
      setIsSpeedActive(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (recorderError) {
      console.error(recorderError);
    }
  }, [recorderError]);

  // Speed timer
  useEffect(() => {
    if (!isSpeedActive) return;
    if (timeLeft <= 0) {
      setIsSpeedActive(false);
      return;
    }
    const t = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(t);
  }, [isSpeedActive, timeLeft]);

  const currentPrompt = useMemo(() => {
    if (active === 'words') return words[currentIndex % words.length];
    if (active === 'twisters') return twisters[currentIndex % twisters.length];
    // speed: alternate words/twisters short
    return (currentIndex % 2 === 0) ? words[(currentIndex/2) % words.length | 0] : twisters[(currentIndex/2) % twisters.length | 0];
  }, [active, words, twisters, currentIndex]);

  const handleAnalyze = async () => {
    if (!audioBlob || !currentUser) return;
    try {
      const base = await analyzePronunciation(audioBlob, languageCode);
      const result: AnalysisResult = {
        ...base,
        sentence: base.transcribedText,
        timestamp: new Date().toISOString(),
        languageCode,
      };
      setResults(prev => [result, ...prev].slice(0, 20));
    } catch (e) {
      console.error(e);
    }
  };

  const handleNext = () => {
    setCurrentIndex(i => i + 1);
    resetRecording();
  };

  const correctCount = useMemo(() => results.reduce((acc, r) => acc + (r.wordAnalysis.every(w => w.isCorrect) ? 1 : 0), 0), [results]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-gray-100 text-gray-800 rounded-2xl shadow-2xl w-full max-w-7xl max-h-[92vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between px-6 py-4 bg-white border-b">
            <div className="flex items-center gap-3">
              <div className="text-blue-600 text-2xl">🎮</div>
              <h2 className="text-xl font-semibold text-gray-800">Challenges</h2>
            </div>
            <div className="flex items-center gap-3">
              <input placeholder="Search..." className="px-3 py-2 rounded-lg border bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <button onClick={onClose} className="px-3 py-2 rounded-lg border text-gray-600 hover:bg-gray-50">Close</button>
            </div>
          </div>

          <div className="grid grid-cols-12 h-[calc(92vh-56px)]">
            {/* Sidebar */}
            <aside className="col-span-3 lg:col-span-2 bg-white border-r p-4 space-y-3 overflow-y-auto">
              {(['words','twisters','speed'] as const).map(t => (
                <button key={t} onClick={() => setActive(t)} className={`w-full text-left px-3 py-2 rounded-lg font-medium ${active===t ? 'bg-blue-600 text-white' : 'hover:bg-gray-100 text-gray-700'}`}>
                  {t === 'words' ? 'Word Challenges' : t === 'twisters' ? 'Tongue Twisters' : 'Speed Rounds'}
                </button>
              ))}

              {/* Small stats cards */}
              <div className="grid grid-cols-1 gap-3 mt-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 border">
                  <div className="text-xs text-gray-600">Total attempts</div>
                  <div className="text-xl font-bold text-blue-700">{results.length}</div>
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-br from-green-50 to-emerald-50 border">
                  <div className="text-xs text-gray-600">All-correct</div>
                  <div className="text-xl font-bold text-green-700">{correctCount}</div>
                </div>
                {active==='speed' && (
                  <div className="p-3 rounded-xl bg-gradient-to-br from-yellow-50 to-orange-50 border">
                    <div className="text-xs text-gray-600">Time left</div>
                    <div className="text-xl font-bold text-yellow-700">{timeLeft}s</div>
                  </div>
                )}
              </div>
            </aside>

            {/* Content */}
            <main className="col-span-9 lg:col-span-10 p-6 overflow-y-auto">
              {/* Top cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-white border rounded-xl p-4">
                  <div className="text-sm text-gray-500">Current Challenge</div>
                  <div className="text-lg font-semibold text-gray-900 mt-1">{active==='words' ? 'Words' : active==='twisters' ? 'Twisters' : 'Speed Rounds'}</div>
                </div>
                <div className="bg-white border rounded-xl p-4">
                  <div className="text-sm text-gray-500">Mode</div>
                  <div className="flex gap-2 mt-2">
                    {active==='speed' ? (
                      (['accuracy','fluency'] as const).map(m => (
                        <button key={m} onClick={() => setSpeedMode(m)} className={`px-3 py-1 rounded text-sm ${speedMode===m? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>{m === 'accuracy' ? 'Accuracy' : 'Fluency'}</button>
                      ))
                    ) : (
                      <span className="px-3 py-1 rounded text-sm bg-gray-100 text-gray-700">Guided</span>
                    )}
                  </div>
                </div>
                <div className="bg-white border rounded-xl p-4">
                  <div className="text-sm text-gray-500">Language</div>
                  <div className="text-lg font-semibold text-gray-900 mt-1">{languageCode.toUpperCase()}</div>
                </div>
              </div>

              {/* Prompt & Controls */}
              <div className="bg-white border rounded-2xl p-6 mb-6">
                <div className="text-gray-600 font-medium mb-2">Say this</div>
                <div className="text-2xl text-gray-900 italic">“{currentPrompt}”</div>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {!isRecording ? (
                    <button onClick={() => { if (active==='speed' && !isSpeedActive) { setIsSpeedActive(true); setTimeLeft(SPEED_ROUND_DURATION);} startRecording(); }} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-white font-semibold">Start</button>
                  ) : (
                    <button onClick={async () => { stopRecording(); }} className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded text-white font-semibold">Stop</button>
                  )}
                  <button onClick={async () => { await handleAnalyze(); if (active==='speed') handleNext(); }} className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded text-white font-semibold">Check</button>
                  <button onClick={handleNext} className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded text-gray-800 font-semibold">Next</button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 bg-white border rounded-2xl p-4">
                  <div className="text-gray-700 font-semibold mb-2">Recent Results</div>
                  {results.length === 0 ? (
                    <div className="text-gray-400 text-sm">No results yet</div>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {results.map((r, idx) => (
                        <div key={idx} className="bg-gray-50 border rounded p-2 text-sm text-gray-700 flex items-center justify-between">
                          <span className="truncate mr-3">{r.sentence || r.transcribedText || '(no speech)'}</span>
                          <span className={`px-2 py-0.5 rounded text-xs ${r.wordAnalysis.every(w=>w.isCorrect)?'bg-green-100 text-green-700 border border-green-200':'bg-red-100 text-red-700 border border-red-200'}`}>{r.score}%</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="bg-white border rounded-2xl p-4">
                  <div className="text-gray-700 font-semibold mb-2">List</div>
                  <ul className="max-h-64 overflow-y-auto text-sm text-gray-700 space-y-1">
                    {(active==='words' ? words : twisters).map((w, i) => (
                      <li key={i} className={`px-2 py-1 rounded ${i===currentIndex%((active==='words'?words.length:twisters.length))? 'bg-blue-50 text-blue-800 border border-blue-200' : 'bg-gray-50 border'}`}>{w}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </main>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};


