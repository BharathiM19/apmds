import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { TrendingDown, TrendingUp, AlertCircle } from 'lucide-react';
import { ErrorHeatmap as ErrorHeatmapType } from '../types';

interface ErrorHeatmapProps {
  data: ErrorHeatmapType[];
  className?: string;
}

const ErrorHeatmap: React.FC<ErrorHeatmapProps> = ({ data, className = '' }) => {
  const getHeatmapColor = (errorRate: number): string => {
    if (errorRate === 0) return 'bg-green-100 border-green-200';
    if (errorRate < 20) return 'bg-green-200 border-green-300';
    if (errorRate < 40) return 'bg-yellow-200 border-yellow-300';
    if (errorRate < 60) return 'bg-orange-200 border-orange-300';
    if (errorRate < 80) return 'bg-red-200 border-red-300';
    return 'bg-red-400 border-red-500';
  };

  const getIntensityClass = (errorRate: number): string => {
    if (errorRate === 0) return 'opacity-30';
    if (errorRate < 20) return 'opacity-50';
    if (errorRate < 40) return 'opacity-70';
    if (errorRate < 60) return 'opacity-85';
    return 'opacity-100';
  };

  const mostProblematicPhonemes = data
    .sort((a, b) => b.errorFrequency - a.errorFrequency)
    .slice(0, 5);

  const leastProblematicPhonemes = data
    .filter(item => item.errorFrequency < 20)
    .sort((a, b) => a.errorFrequency - b.errorFrequency)
    .slice(0, 3);

  return (
    <div className={`space-y-6 ${className}`}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertCircle className="w-5 h-5 text-orange-600" />
            <span>Pronunciation Error Analysis</span>
          </CardTitle>
          <p className="text-sm text-gray-600">
            Visual representation of your pronunciation challenges
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Heatmap Grid */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3">
                Phoneme Error Frequency
              </h4>
              <div className="grid grid-cols-8 md:grid-cols-12 gap-1">
                {data.map((item, index) => (
                  <TooltipProvider key={index}>
                    <Tooltip>
                      <TooltipTrigger>
                        <div 
                          className={`
                            w-8 h-8 rounded border-2 cursor-pointer transition-all duration-200 hover:scale-110
                            ${getHeatmapColor(item.errorFrequency)}
                            ${getIntensityClass(item.errorFrequency)}
                          `}
                        >
                          <div className="w-full h-full flex items-center justify-center text-xs font-bold">
                            {item.phoneme}
                          </div>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        <div className="space-y-2">
                          <p className="font-semibold">Phoneme: /{item.phoneme}/</p>
                          <p>Error rate: {item.errorFrequency}%</p>
                          <p>User-specific errors: {item.userSpecificErrors}</p>
                          {item.commonMistakes.length > 0 && (
                            <div>
                              <p className="font-medium">Common mistakes:</p>
                              <ul className="text-xs">
                                {item.commonMistakes.slice(0, 2).map((mistake, i) => (
                                  <li key={i}>• {mistake}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                ))}
              </div>
              
              {/* Legend */}
              <div className="flex items-center justify-center space-x-4 mt-4 text-xs">
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-green-200 rounded border"></div>
                  <span>Low errors</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-yellow-200 rounded border"></div>
                  <span>Medium errors</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-red-200 rounded border"></div>
                  <span>High errors</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Problem Areas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-red-600" />
              <span>Focus Areas</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mostProblematicPhonemes.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-100">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center font-bold text-red-700">
                      {item.phoneme}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">/{item.phoneme}/</p>
                      <p className="text-xs text-gray-600">
                        {item.improvementTips[0] || 'Practice more'}
                      </p>
                    </div>
                  </div>
                  <Badge variant="destructive" className="text-xs">
                    {item.errorFrequency}% errors
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center space-x-2">
              <TrendingDown className="w-4 h-4 text-green-600" />
              <span>Strong Areas</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {leastProblematicPhonemes.length > 0 ? (
                leastProblematicPhonemes.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-100">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center font-bold text-green-700">
                        {item.phoneme}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">/{item.phoneme}/</p>
                        <p className="text-xs text-gray-600">Well mastered!</p>
                      </div>
                    </div>
                    <Badge className="bg-green-100 text-green-700 text-xs">
                      {item.errorFrequency}% errors
                    </Badge>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>Keep practicing to build your strong areas!</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ErrorHeatmap;