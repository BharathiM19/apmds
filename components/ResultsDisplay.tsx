
import React from 'react';
import { AnalysisResult, WordAnalysis } from '../types';
import { SpeakerIcon } from './Icons';

const RadialProgress: React.FC<{ score: number }> = ({ score }) => {
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  
  let strokeColor = 'stroke-red-500';
  if (score >= 75) {
    strokeColor = 'stroke-green-400';
  } else if (score >= 50) {
    strokeColor = 'stroke-yellow-400';
  }

  return (
    <div className="relative w-32 h-32">
      <svg className="w-full h-full" viewBox="0 0 100 100">
        <circle className="radial-progress-bg" cx="50" cy="50" r={radius}></circle>
        <circle
          className={`radial-progress-fg ${strokeColor}`}
          cx="50"
          cy="50"
          r={radius}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        ></circle>
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-3xl font-bold text-white">{score}</span>
        <span className="text-sm font-bold text-gray-400 mt-1">%</span>
      </div>
    </div>
  );
};


const Word: React.FC<{ analysis: WordAnalysis }> = ({ analysis }) => {
  const { word, isCorrect, feedback, phoneticSpelling } = analysis;
  const wordColor = isCorrect ? 'text-green-400' : 'text-red-400';
  const bgColor = isCorrect ? 'bg-green-900/40' : 'bg-red-900/40';

  return (
    <div className="relative group flex flex-col items-center">
      <div className={`px-2 py-1 rounded-md ${bgColor} ${wordColor} font-medium`}>
        {word}
      </div>
      {phoneticSpelling && (
        <div className="text-xs text-gray-400 mt-1 italic">{phoneticSpelling}</div>
      )}
      {!isCorrect && feedback && (
        <div className="absolute bottom-full mb-2 w-max max-w-xs p-3 text-sm text-white bg-gray-900 border border-gray-700 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
          {feedback}
           <svg className="absolute text-gray-900 h-2 w-full left-0 top-full" x="0px" y="0px" viewBox="0 0 255 255">
            <polygon className="fill-current" points="0,0 127.5,127.5 255,0"/>
          </svg>
        </div>
      )}
    </div>
  );
};

interface AnalysisViewProps {
  result: AnalysisResult;
  onPlayAudio: (text: string, lang: string) => void;
}

export const AnalysisView: React.FC<AnalysisViewProps> = ({ result, onPlayAudio }) => {
  return (
    <div className="bg-gray-800/50 rounded-2xl p-6 space-y-6 animate-fade-in h-full flex flex-col">
      <div className="flex flex-col md:flex-row items-center md:items-start gap-6 text-center md:text-left">
        <div className="flex flex-col items-center flex-shrink-0">
            <h3 className="text-xl font-bold text-gray-200 mb-2">Your Score</h3>
            <RadialProgress score={result.score} />
        </div>
        <div className="flex-grow space-y-4">
            <div>
                <div className="flex justify-between items-center mb-1">
                    <h3 className="text-lg font-semibold text-gray-200">Your Speech:</h3>
                    {result.sentence && (
                        <button
                            onClick={() => onPlayAudio(result.sentence, result.languageCode)}
                            className="text-gray-400 hover:text-blue-400 transition-colors p-1 rounded-full"
                            aria-label="Hear correct pronunciation"
                            title="Hear it"
                        >
                            <SpeakerIcon className="w-6 h-6"/>
                        </button>
                    )}
                </div>
                <p className="text-gray-300 bg-gray-900/50 p-3 rounded-lg text-lg italic">
                    {result.sentence ? `"${result.sentence}"` : <span className="text-gray-500">No speech was detected.</span>}
                </p>
            </div>
            <div>
                <h3 className="text-lg font-semibold text-gray-200">Overall Feedback:</h3>
                <p className="text-gray-300 bg-gray-700/50 p-3 rounded-lg text-sm">{result.overallFeedback}</p>
            </div>
        </div>
      </div>
      
      <div className="space-y-2 flex-grow flex flex-col min-h-0">
        <h3 className="text-lg font-semibold text-gray-200">Word-by-Word Analysis</h3>
        <div className="flex flex-wrap gap-x-3 gap-y-4 items-start p-3 bg-gray-700/50 rounded-lg overflow-y-auto flex-grow min-h-[100px]">
          {result.wordAnalysis.length > 0 ? (
            result.wordAnalysis.map((word, index) => (
                <Word key={`${word.word}-${index}`} analysis={word} />
            ))
          ) : (
            <p className="text-gray-500 italic">No words to analyze.</p>
          )}
        </div>
      </div>

       <div className="flex space-x-4 text-xs text-gray-400 pt-2 border-t border-gray-700">
            <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span>
                <span>Correct</span>
            </div>
            <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                <span>Needs Improvement</span>
            </div>
        </div>
    </div>
  );
};
