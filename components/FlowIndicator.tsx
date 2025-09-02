
import React from 'react';

type Stage = 'setup' | 'recording' | 'analyzing' | 'analysis';

interface FlowIndicatorProps {
  currentStage: Stage;
}

const STAGES: { id: Stage; name: string }[] = [
  { id: 'setup', name: 'Ready' },
  { id: 'recording', name: 'Record' },
  { id: 'analysis', name: 'Analyze' },
];

export const FlowIndicator: React.FC<FlowIndicatorProps> = ({ currentStage }) => {
  const currentStageIndex = STAGES.findIndex(s => 
    s.id === currentStage || (currentStage === 'analyzing' && s.id === 'analysis')
  );

  return (
    <div className="flex items-center w-full mb-6">
      {STAGES.map((stage, index) => {
        const isActive = index === currentStageIndex;
        const isCompleted = index < currentStageIndex;
        
        return (
          <React.Fragment key={stage.id}>
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold border-2 transition-all duration-300 ${
                  isActive ? 'bg-blue-500 border-blue-400 text-white' : isCompleted ? 'bg-green-500 border-green-400 text-white' : 'bg-gray-700 border-gray-600 text-gray-400'
                }`}
              >
                {isCompleted ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  index + 1
                )}
              </div>
              <p className={`mt-2 text-sm font-semibold transition-colors duration-300 ${isActive || isCompleted ? 'text-white' : 'text-gray-500'}`}>
                {stage.name}
              </p>
            </div>
            {index < STAGES.length - 1 && (
              <div className={`flex-1 h-1 mx-2 rounded-full relative overflow-hidden transition-colors duration-300 ${isCompleted ? 'bg-green-500' : 'bg-gray-700'}`}>
                {(isActive && stage.id !== 'analysis') && <div className="absolute top-0 left-0 h-full bg-blue-500 step-bar-active" style={{ animationDuration: '2s' }} />}
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
