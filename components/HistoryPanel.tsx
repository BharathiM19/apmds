import React from 'react';
import { AnalysisResult } from '../types';
import { XIcon } from './Icons';

interface HistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  history: AnalysisResult[];
  onSelect: (item: AnalysisResult) => void;
  onClear: () => void;
}

const HistoryItem: React.FC<{ item: AnalysisResult; onSelect: () => void }> = ({ item, onSelect }) => {
  const date = new Date(item.timestamp);
  let scoreColor = 'border-red-500';
  if (item.score >= 75) {
    scoreColor = 'border-green-400';
  } else if (item.score >= 50) {
    scoreColor = 'border-yellow-400';
  }

  return (
    <button
      onClick={onSelect}
      className="w-full text-left p-4 bg-gray-800 hover:bg-gray-700/80 rounded-lg transition-colors duration-200 flex items-center gap-4"
    >
      <div className={`flex-shrink-0 w-12 h-12 flex items-center justify-center text-xl font-bold text-white rounded-full border-2 ${scoreColor}`}>
        {item.score}
      </div>
      <div className="flex-grow overflow-hidden">
        <p className="text-gray-200 font-medium truncate" title={item.sentence}>
          "{item.sentence || 'No speech detected'}"
        </p>
        <p className="text-gray-400 text-sm">
          {date.toLocaleString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}
        </p>
      </div>
    </button>
  );
};

export const HistoryPanel: React.FC<HistoryPanelProps> = ({ isOpen, onClose, history, onSelect, onClear }) => {
  return (
    <>
      <div
        className={`fixed inset-0 bg-black/60 z-40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-gray-800 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          <header className="flex items-center justify-between p-4 border-b border-gray-700 flex-shrink-0">
            <h2 className="text-xl font-bold text-white">Practice History</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors"
              aria-label="Close history panel"
            >
              <XIcon className="w-6 h-6" />
            </button>
          </header>
          
          {history.length > 0 ? (
             <div className="flex-grow p-4 overflow-y-auto space-y-3">
                {history.map((item) => (
                    <HistoryItem
                        key={item.timestamp}
                        item={item}
                        onSelect={() => onSelect(item)}
                    />
                ))}
            </div>
          ) : (
            <div className="flex-grow flex flex-col items-center justify-center text-center p-4">
                <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                </div>
                <h3 className="text-lg font-semibold text-white">No History Yet</h3>
                <p className="text-gray-400 mt-1 max-w-xs">Your practice sessions will appear here once you complete them.</p>
            </div>
          )}

          {history.length > 0 && (
            <footer className="p-4 border-t border-gray-700 flex-shrink-0">
              <button
                onClick={onClear}
                className="w-full py-2 px-4 bg-red-800/50 text-red-300 rounded-lg hover:bg-red-800/80 hover:text-red-200 transition-colors"
              >
                Clear All History
              </button>
            </footer>
          )}
        </div>
      </div>
    </>
  );
};
