import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface PronunciationProHubProps {
  isOpen: boolean;
  onClose: () => void;
  onStartPractice: () => void;
  onOpenChallenges: () => void;
  onOpenAnalytics: () => void;
  onOpenLeaderboard?: () => void;
}

export const PronunciationProHub: React.FC<PronunciationProHubProps> = ({
  isOpen,
  onClose,
  onStartPractice,
  onOpenChallenges,
  onOpenAnalytics,
  onOpenLeaderboard
}) => {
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
          className="bg-gray-900 text-gray-100 rounded-2xl shadow-2xl w-full max-w-6xl max-h-[92vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-gray-950">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-2xl">🗣️</div>
              <h2 className="text-xl font-semibold">Pronunciation Pro</h2>
            </div>
            <button onClick={onClose} className="px-3 py-1.5 rounded-lg border border-gray-700 hover:bg-gray-800">Close</button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 p-6 overflow-y-auto">
            {/* Quick Start */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-gray-800/70 border border-gray-700 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold">Quick Practice</h3>
                </div>
                <p className="text-sm text-gray-400 mb-4">Jump straight into recording and feedback.</p>
                <button onClick={() => { onClose(); onStartPractice(); }} className="px-5 py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold">Start Practice</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-800/70 border border-gray-700 rounded-2xl p-5">
                  <div className="text-sm text-gray-400 mb-1">Training</div>
                  <div className="text-lg font-semibold mb-3">Challenges</div>
                  <p className="text-sm text-gray-400 mb-4">Words, tongue twisters, and speed rounds.</p>
                  <button onClick={() => { onClose(); onOpenChallenges(); }} className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold">Open Challenges</button>
                </div>
                <div className="bg-gray-800/70 border border-gray-700 rounded-2xl p-5">
                  <div className="text-sm text-gray-400 mb-1">Insights</div>
                  <div className="text-lg font-semibold mb-3">Progress & Analytics</div>
                  <p className="text-sm text-gray-400 mb-4">See trend charts, heatmaps, and reports.</p>
                  <button onClick={() => { onClose(); onOpenAnalytics(); }} className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">Open Analytics</button>
                </div>
              </div>
            </div>

            {/* Sidebar cards */}
            <div className="space-y-4">
              <div className="bg-gray-800/70 border border-gray-700 rounded-2xl p-5">
                <div className="text-sm text-gray-400 mb-1">Today</div>
                <div className="text-lg font-semibold">Daily Challenge</div>
                <div className="mt-2 text-sm text-gray-300">Pronounce 20 words</div>
              </div>
              <div className="bg-gray-800/70 border border-gray-700 rounded-2xl p-5">
                <div className="text-sm text-gray-400 mb-1">Community</div>
                <div className="text-lg font-semibold mb-3">Leaderboard</div>
                <p className="text-sm text-gray-400 mb-4">See where you stand among learners.</p>
                {onOpenLeaderboard && (
                  <button onClick={() => { onClose(); onOpenLeaderboard(); }} className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold">View Leaderboard</button>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};


