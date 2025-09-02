import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { 
  getAccuracyGrowthData, 
  generateErrorHeatmap, 
  generateProgressReport,
  exportProgressReportJSON,
  exportProgressReportCSV,
  AccuracyDataPoint,
  ErrorHeatmapData,
  ProgressReport
} from '../services/analyticsService';

interface AnalyticsDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

interface LineChartProps {
  data: AccuracyDataPoint[];
  title: string;
}

const LineChart: React.FC<LineChartProps> = ({ data, title }) => {
  if (data.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-4xl mb-2">📊</div>
        <p className="text-gray-400">No data available</p>
      </div>
    );
  }

  const maxScore = Math.max(...data.map(d => d.score));
  const minScore = Math.min(...data.map(d => d.score));
  const scoreRange = maxScore - minScore || 1;

  return (
    <div className="bg-gray-800/70 rounded-2xl p-6 border border-gray-600/50">
      <h3 className="text-xl font-bold text-white mb-6">{title}</h3>
      
      <div className="relative h-64 mb-4">
        {/* Y-axis labels */}
        <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-gray-400">
          <span>{maxScore}%</span>
          <span>{Math.round((maxScore + minScore) / 2)}%</span>
          <span>{minScore}%</span>
        </div>
        
        {/* Chart area */}
        <div className="ml-8 h-full relative">
          {/* Grid lines */}
          <div className="absolute inset-0">
            {[0, 25, 50, 75, 100].map(line => (
              <div 
                key={line}
                className="absolute w-full border-t border-gray-700/50"
                style={{ top: `${100 - line}%` }}
              />
            ))}
          </div>
          
          {/* Data line */}
          <svg className="absolute inset-0 w-full h-full">
            <defs>
              <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="50%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#ec4899" />
              </linearGradient>
              <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.05" />
              </linearGradient>
            </defs>
            
            {/* Area under curve */}
            <path
              d={`M 0,100 ${data.map((point, index) => {
                const x = (index / (data.length - 1)) * 100;
                const y = 100 - ((point.score - minScore) / scoreRange) * 100;
                return `L ${x},${y}`;
              }).join(' ')} L 100,100 Z`}
              fill="url(#areaGradient)"
            />
            
            {/* Main line */}
            <path
              d={`M ${data.map((point, index) => {
                const x = (index / (data.length - 1)) * 100;
                const y = 100 - ((point.score - minScore) / scoreRange) * 100;
                return `${x},${y}`;
              }).join(' L ')}`}
              stroke="url(#lineGradient)"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            
            {/* Data points */}
            {data.map((point, index) => {
              const x = (index / (data.length - 1)) * 100;
              const y = 100 - ((point.score - minScore) / scoreRange) * 100;
              
              return (
                <motion.circle
                  key={index}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  cx={`${x}%`}
                  cy={`${y}%`}
                  r="4"
                  fill="#ffffff"
                  stroke="url(#lineGradient)"
                  strokeWidth="2"
                  className="drop-shadow-lg"
                />
              );
            })}
          </svg>
          
          {/* X-axis labels */}
          <div className="absolute -bottom-6 left-0 right-0 flex justify-between text-xs text-gray-400">
            <span>{new Date(data[0].date).toLocaleDateString()}</span>
            {data.length > 2 && (
              <span>{new Date(data[Math.floor(data.length / 2)].date).toLocaleDateString()}</span>
            )}
            <span>{new Date(data[data.length - 1].date).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
      
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mt-6">
        <div className="text-center">
          <div className="text-2xl font-bold text-green-400">{maxScore}%</div>
          <div className="text-xs text-gray-400">Best Score</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-400">
            {Math.round(data.reduce((sum, d) => sum + d.score, 0) / data.length)}%
          </div>
          <div className="text-xs text-gray-400">Average</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-purple-400">{data.length}</div>
          <div className="text-xs text-gray-400">Sessions</div>
        </div>
      </div>
    </div>
  );
};

interface ErrorHeatmapProps {
  data: ErrorHeatmapData[];
}

const ErrorHeatmap: React.FC<ErrorHeatmapProps> = ({ data }) => {
  if (data.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-4xl mb-2">🎯</div>
        <p className="text-gray-400">No error patterns found</p>
        <p className="text-sm text-gray-500">Keep practicing to see detailed analysis</p>
      </div>
    );
  }

  const getHeatmapColor = (errorRate: number) => {
    if (errorRate >= 70) return 'bg-red-500';
    if (errorRate >= 50) return 'bg-orange-500';
    if (errorRate >= 30) return 'bg-yellow-500';
    if (errorRate >= 15) return 'bg-blue-500';
    return 'bg-green-500';
  };

  const getHeatmapIntensity = (errorRate: number) => {
    const intensity = Math.min(errorRate / 100, 1);
    return `opacity-${Math.round(intensity * 100)}`;
  };

  return (
    <div className="bg-gray-800/70 rounded-2xl p-6 border border-gray-600/50">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center">
        🔥 Error Heatmap
        <span className="ml-2 text-sm text-gray-400">({data.length} sounds analyzed)</span>
      </h3>
      
      {/* Heatmap Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-6">
        {data.slice(0, 12).map((error, index) => (
          <motion.div
            key={error.sound}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            className={`relative p-4 rounded-xl border-2 transition-all hover:scale-105 cursor-pointer ${
              error.difficulty === 'high' 
                ? 'border-red-400/50 bg-red-500/20' 
                : error.difficulty === 'medium'
                ? 'border-yellow-400/50 bg-yellow-500/20'
                : 'border-green-400/50 bg-green-500/20'
            }`}
            title={`${error.sound}: ${error.errorRate}% error rate`}
          >
            {/* Heat intensity indicator */}
            <div 
              className={`absolute inset-0 rounded-xl ${getHeatmapColor(error.errorRate)}`}
              style={{ opacity: error.errorRate / 100 }}
            />
            
            <div className="relative z-10 text-center">
              <div className="text-2xl font-bold text-white mb-1">
                {error.sound}
              </div>
              <div className="text-sm text-white/90 font-semibold">
                {error.errorRate}%
              </div>
              <div className="text-xs text-white/70">
                {error.errorCount}/{error.totalAttempts}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      
      {/* Legend */}
      <div className="flex items-center justify-center space-x-6 text-sm">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-green-500 rounded"></div>
          <span className="text-gray-300">Low (0-15%)</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-yellow-500 rounded"></div>
          <span className="text-gray-300">Medium (15-50%)</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-red-500 rounded"></div>
          <span className="text-gray-300">High (50%+)</span>
        </div>
      </div>
      
      {/* Top Problem Areas */}
      <div className="mt-6 pt-6 border-t border-gray-700">
        <h4 className="text-lg font-semibold text-white mb-4">🎯 Focus Areas</h4>
        <div className="space-y-3">
          {data.slice(0, 5).map((error, index) => (
            <motion.div
              key={error.sound}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg"
            >
              <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${getHeatmapColor(error.errorRate)}`}></div>
                <div>
                  <div className="font-semibold text-white">{error.sound}</div>
                  <div className="text-sm text-gray-400">
                    Common in: {error.commonWords.slice(0, 3).join(', ')}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-white">{error.errorRate}%</div>
                <div className="text-xs text-gray-400">{error.errorCount} errors</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface ProgressReportProps {
  report: ProgressReport;
  onExport: (format: 'json' | 'csv') => void;
}

const ProgressReportView: React.FC<ProgressReportProps> = ({ report, onExport }) => {
  return (
    <div className="space-y-6">
      {/* Report Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-bold">Progress Report</h3>
            <p className="text-blue-100">
              {new Date(report.timeRange.start).toLocaleDateString()} - {new Date(report.timeRange.end).toLocaleDateString()}
            </p>
          </div>
          <div className="flex space-x-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onExport('json')}
              className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg font-semibold transition-colors"
            >
              📄 JSON
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onExport('csv')}
              className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg font-semibold transition-colors"
            >
              📊 CSV
            </motion.button>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Sessions', value: report.summary.totalSessions, icon: '📚', color: 'from-blue-500 to-cyan-500' },
          { label: 'Sentences', value: report.summary.totalSentences, icon: '💬', color: 'from-green-500 to-emerald-500' },
          { label: 'Avg Score', value: `${report.summary.averageScore}%`, icon: '🎯', color: 'from-yellow-500 to-orange-500' },
          { label: 'Time Spent', value: `${report.summary.timeSpent}m`, icon: '⏱️', color: 'from-purple-500 to-pink-500' },
          { label: 'Streak', value: `${report.summary.streakDays}d`, icon: '🔥', color: 'from-red-500 to-orange-500' },
          { label: 'Languages', value: report.summary.languagesStudied, icon: '🌍', color: 'from-indigo-500 to-purple-500' }
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`bg-gradient-to-br ${stat.color} rounded-xl p-4 text-white text-center`}
          >
            <div className="text-2xl mb-1">{stat.icon}</div>
            <div className="text-xl font-bold">{stat.value}</div>
            <div className="text-xs opacity-90">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Language Breakdown */}
      <div className="bg-gray-800/70 rounded-2xl p-6 border border-gray-600/50">
        <h3 className="text-xl font-bold text-white mb-4">📈 Language Progress</h3>
        <div className="space-y-4">
          {Object.entries(report.languageBreakdown).map(([lang, stats]) => (
            <div key={lang} className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center text-white font-bold">
                  {lang.toUpperCase()}
                </div>
                <div>
                  <div className="font-semibold text-white">{lang}</div>
                  <div className="text-sm text-gray-400">
                    {stats.sessions} sessions • {stats.timeSpent}m practiced
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center space-x-2">
                  <span className="text-lg font-bold text-white">{stats.averageScore}%</span>
                  {stats.improvement !== 0 && (
                    <span className={`text-sm font-semibold ${
                      stats.improvement > 0 ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {stats.improvement > 0 ? '+' : ''}{stats.improvement}%
                    </span>
                  )}
                </div>
                <div className="text-xs text-gray-400">Average Score</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-gradient-to-br from-green-500/10 to-blue-500/10 rounded-2xl p-6 border border-green-400/30">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center">
          💡 Personalized Recommendations
        </h3>
        <div className="space-y-3">
          {report.recommendations.map((rec, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-start space-x-3"
            >
              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white text-sm font-bold mt-0.5">
                {index + 1}
              </div>
              <p className="text-gray-300 flex-1">{rec}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ isOpen, onClose }) => {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'charts' | 'heatmap' | 'report'>('charts');
  const [timeRange, setTimeRange] = useState<7 | 30 | 90>(30);
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all');
  
  const [accuracyData, setAccuracyData] = useState<AccuracyDataPoint[]>([]);
  const [heatmapData, setHeatmapData] = useState<ErrorHeatmapData[]>([]);
  const [progressReport, setProgressReport] = useState<ProgressReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && currentUser) {
      loadAnalyticsData();
    }
  }, [isOpen, currentUser, timeRange, selectedLanguage]);

  const loadAnalyticsData = async () => {
    if (!currentUser) return;

    try {
      setLoading(true);
      
      const [accuracy, heatmap, report] = await Promise.all([
        getAccuracyGrowthData(
          currentUser.uid, 
          selectedLanguage === 'all' ? undefined : selectedLanguage, 
          timeRange
        ),
        generateErrorHeatmap(
          currentUser.uid,
          selectedLanguage === 'all' ? undefined : selectedLanguage
        ),
        generateProgressReport(currentUser.uid, timeRange)
      ]);

      setAccuracyData(accuracy);
      setHeatmapData(heatmap);
      setProgressReport(report);
    } catch (error) {
      console.error('Error loading analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportReport = (format: 'json' | 'csv') => {
    if (!progressReport) return;

    let content: string;
    let filename: string;
    let mimeType: string;

    if (format === 'json') {
      content = exportProgressReportJSON(progressReport);
      filename = `progress-report-${Date.now()}.json`;
      mimeType = 'application/json';
    } else {
      content = exportProgressReportCSV(progressReport);
      filename = `progress-report-${Date.now()}.csv`;
      mimeType = 'text/csv';
    }

    // Create and download file
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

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
          className="bg-gray-800 rounded-2xl shadow-2xl w-full max-w-7xl max-h-[90vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold flex items-center">
                  📊 Analytics Dashboard
                </h2>
                <p className="text-indigo-100 mt-1">
                  Detailed insights into your pronunciation progress
                </p>
              </div>
              <button
                onClick={onClose}
                className="text-white hover:text-indigo-200 text-2xl font-bold"
              >
                ×
              </button>
            </div>
          </div>

          {/* Controls */}
          <div className="border-b border-gray-700 p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              {/* Tabs */}
              <div className="flex space-x-2">
                {[
                  { id: 'charts', label: 'Growth Charts', icon: '📈' },
                  { id: 'heatmap', label: 'Error Heatmap', icon: '🔥' },
                  { id: 'report', label: 'Full Report', icon: '📋' }
                ].map(({ id, label, icon }) => (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id as any)}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-semibold transition-colors ${
                      activeTab === id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    <span>{icon}</span>
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              {/* Time Range */}
              <div className="flex items-center space-x-2">
                <span className="text-gray-300 text-sm">Time Range:</span>
                {[7, 30, 90].map(days => (
                  <button
                    key={days}
                    onClick={() => setTimeRange(days as any)}
                    className={`px-3 py-1 rounded-lg text-sm font-semibold transition-colors ${
                      timeRange === days
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    {days}d
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 max-h-96 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : (
              <>
                {activeTab === 'charts' && (
                  <LineChart 
                    data={accuracyData} 
                    title={`Accuracy Growth (Last ${timeRange} days)`}
                  />
                )}
                
                {activeTab === 'heatmap' && (
                  <ErrorHeatmap data={heatmapData} />
                )}
                
                {activeTab === 'report' && progressReport && (
                  <ProgressReportView 
                    report={progressReport} 
                    onExport={handleExportReport}
                  />
                )}
              </>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};