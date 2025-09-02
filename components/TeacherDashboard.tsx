import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { 
  generateProgressReport,
  exportProgressReportJSON,
  exportProgressReportCSV,
  ProgressReport
} from '../services/analyticsService';

interface TeacherDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

interface StudentProgress {
  userId: string;
  name: string;
  email: string;
  averageScore: number;
  sessionsCompleted: number;
  timeSpent: number;
  streak: number;
  lastActive: string;
  improvement: number;
  problemAreas: string[];
}

interface ClassAnalytics {
  totalStudents: number;
  activeStudents: number;
  averageClassScore: number;
  totalSessions: number;
  commonMistakes: Array<{
    sound: string;
    frequency: number;
    affectedStudents: number;
  }>;
  languageDistribution: Record<string, number>;
}

const StudentCard: React.FC<{ student: StudentProgress; onViewDetails: () => void }> = ({ 
  student, 
  onViewDetails 
}) => {
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-400';
    if (score >= 80) return 'text-blue-400';
    if (score >= 70) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getImprovementIcon = (improvement: number) => {
    if (improvement > 5) return '📈';
    if (improvement < -5) return '📉';
    return '➡️';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02, y: -2 }}
      className="bg-gray-800/70 rounded-xl p-4 border border-gray-600/50 hover:border-blue-400/50 transition-all cursor-pointer"
      onClick={onViewDetails}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
            {student.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="font-semibold text-white">{student.name}</h3>
            <p className="text-sm text-gray-400">{student.email}</p>
          </div>
        </div>
        <div className="text-right">
          <div className={`text-lg font-bold ${getScoreColor(student.averageScore)}`}>
            {student.averageScore}%
          </div>
          <div className="text-xs text-gray-400">Avg Score</div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3 mb-3">
        <div className="text-center">
          <div className="text-sm font-semibold text-white">{student.sessionsCompleted}</div>
          <div className="text-xs text-gray-400">Sessions</div>
        </div>
        <div className="text-center">
          <div className="text-sm font-semibold text-white">{student.timeSpent}m</div>
          <div className="text-xs text-gray-400">Time</div>
        </div>
        <div className="text-center">
          <div className="text-sm font-semibold text-orange-400">{student.streak}d</div>
          <div className="text-xs text-gray-400">Streak</div>
        </div>
        <div className="text-center">
          <div className="text-sm font-semibold text-white flex items-center justify-center">
            {getImprovementIcon(student.improvement)}
            {Math.abs(student.improvement)}%
          </div>
          <div className="text-xs text-gray-400">Change</div>
        </div>
      </div>

      {student.problemAreas.length > 0 && (
        <div className="pt-3 border-t border-gray-700">
          <div className="text-xs text-gray-400 mb-1">Focus Areas:</div>
          <div className="flex flex-wrap gap-1">
            {student.problemAreas.slice(0, 3).map((area, index) => (
              <span 
                key={index}
                className="bg-red-500/20 text-red-300 px-2 py-1 rounded-full text-xs"
              >
                {area}
              </span>
            ))}
            {student.problemAreas.length > 3 && (
              <span className="text-gray-500 text-xs">+{student.problemAreas.length - 3}</span>
            )}
          </div>
        </div>
      )}

      <div className="mt-3 text-xs text-gray-500">
        Last active: {new Date(student.lastActive).toLocaleDateString()}
      </div>
    </motion.div>
  );
};

const ClassOverview: React.FC<{ analytics: ClassAnalytics }> = ({ analytics }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {[
        {
          title: 'Total Students',
          value: analytics.totalStudents,
          icon: '👥',
          color: 'from-blue-500 to-cyan-500'
        },
        {
          title: 'Active This Week',
          value: analytics.activeStudents,
          icon: '🎯',
          color: 'from-green-500 to-emerald-500'
        },
        {
          title: 'Class Average',
          value: `${analytics.averageClassScore}%`,
          icon: '📊',
          color: 'from-yellow-500 to-orange-500'
        },
        {
          title: 'Total Sessions',
          value: analytics.totalSessions,
          icon: '📚',
          color: 'from-purple-500 to-pink-500'
        }
      ].map((stat, index) => (
        <motion.div
          key={stat.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className={`bg-gradient-to-br ${stat.color} rounded-xl p-6 text-white`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/80 text-sm font-medium">{stat.title}</p>
              <p className="text-2xl font-bold mt-1">{stat.value}</p>
            </div>
            <div className="text-3xl">{stat.icon}</div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

const CommonMistakesChart: React.FC<{ mistakes: ClassAnalytics['commonMistakes'] }> = ({ mistakes }) => {
  if (mistakes.length === 0) {
    return (
      <div className="bg-gray-800/70 rounded-xl p-6 border border-gray-600/50">
        <h3 className="text-xl font-bold text-white mb-4">🎯 Common Class Mistakes</h3>
        <div className="text-center py-8">
          <div className="text-4xl mb-2">📈</div>
          <p className="text-gray-400">No common mistakes identified yet</p>
        </div>
      </div>
    );
  }

  const maxFrequency = Math.max(...mistakes.map(m => m.frequency));

  return (
    <div className="bg-gray-800/70 rounded-xl p-6 border border-gray-600/50">
      <h3 className="text-xl font-bold text-white mb-6">🎯 Common Class Mistakes</h3>
      
      <div className="space-y-4">
        {mistakes.slice(0, 8).map((mistake, index) => {
          const percentage = (mistake.frequency / maxFrequency) * 100;
          
          return (
            <motion.div
              key={mistake.sound}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center space-x-4"
            >
              <div className="w-16 text-sm text-gray-300 font-mono">
                {mistake.sound}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-400">
                    {mistake.affectedStudents} students affected
                  </span>
                  <span className="text-sm text-gray-400">
                    {mistake.frequency} errors
                  </span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 1, delay: 0.5 + index * 0.1 }}
                    className="bg-gradient-to-r from-red-500 to-orange-500 h-2 rounded-full"
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ isOpen, onClose }) => {
  const { currentUser } = useAuth();
  const [students, setStudents] = useState<StudentProgress[]>([]);
  const [classAnalytics, setClassAnalytics] = useState<ClassAnalytics | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<StudentProgress | null>(null);
  const [studentReport, setStudentReport] = useState<ProgressReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'overview' | 'student-details'>('overview');

  useEffect(() => {
    if (isOpen && currentUser) {
      loadClassData();
    }
  }, [isOpen, currentUser]);

  const loadClassData = async () => {
    try {
      setLoading(true);
      
      // In a real implementation, you would fetch actual student data
      // For demo purposes, we'll generate mock data
      const mockStudents: StudentProgress[] = [
        {
          userId: '1',
          name: 'Alice Johnson',
          email: 'alice@school.edu',
          averageScore: 87,
          sessionsCompleted: 24,
          timeSpent: 180,
          streak: 7,
          lastActive: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
          improvement: 12,
          problemAreas: ['θ', 'ð', 'r']
        },
        {
          userId: '2',
          name: 'Bob Smith',
          email: 'bob@school.edu',
          averageScore: 72,
          sessionsCompleted: 18,
          timeSpent: 135,
          streak: 3,
          lastActive: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
          improvement: -3,
          problemAreas: ['v', 'w', 'l']
        },
        {
          userId: '3',
          name: 'Carol Davis',
          email: 'carol@school.edu',
          averageScore: 94,
          sessionsCompleted: 31,
          timeSpent: 240,
          streak: 12,
          lastActive: new Date().toISOString(),
          improvement: 8,
          problemAreas: ['ʃ']
        },
        {
          userId: '4',
          name: 'David Wilson',
          email: 'david@school.edu',
          averageScore: 65,
          sessionsCompleted: 12,
          timeSpent: 90,
          streak: 0,
          lastActive: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
          improvement: -8,
          problemAreas: ['θ', 'r', 'ŋ', 'dʒ']
        }
      ];

      const mockAnalytics: ClassAnalytics = {
        totalStudents: mockStudents.length,
        activeStudents: mockStudents.filter(s => 
          new Date(s.lastActive) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        ).length,
        averageClassScore: Math.round(
          mockStudents.reduce((sum, s) => sum + s.averageScore, 0) / mockStudents.length
        ),
        totalSessions: mockStudents.reduce((sum, s) => sum + s.sessionsCompleted, 0),
        commonMistakes: [
          { sound: 'θ', frequency: 45, affectedStudents: 2 },
          { sound: 'r', frequency: 38, affectedStudents: 2 },
          { sound: 'ð', frequency: 32, affectedStudents: 1 },
          { sound: 'v', frequency: 28, affectedStudents: 1 },
          { sound: 'w', frequency: 25, affectedStudents: 1 },
          { sound: 'l', frequency: 22, affectedStudents: 1 },
          { sound: 'ŋ', frequency: 18, affectedStudents: 1 },
          { sound: 'ʃ', frequency: 15, affectedStudents: 1 }
        ],
        languageDistribution: {
          'en-US': 85,
          'es-ES': 10,
          'fr-FR': 5
        }
      };

      setStudents(mockStudents);
      setClassAnalytics(mockAnalytics);
    } catch (error) {
      console.error('Error loading class data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewStudentDetails = async (student: StudentProgress) => {
    try {
      setSelectedStudent(student);
      setView('student-details');
      
      // Generate detailed report for the student
      const report = await generateProgressReport(student.userId, 30);
      setStudentReport(report);
    } catch (error) {
      console.error('Error loading student details:', error);
    }
  };

  const handleExportClassReport = () => {
    if (!classAnalytics) return;

    const classReport = {
      generatedAt: new Date().toISOString(),
      classAnalytics,
      students: students.map(s => ({
        name: s.name,
        email: s.email,
        averageScore: s.averageScore,
        sessionsCompleted: s.sessionsCompleted,
        timeSpent: s.timeSpent,
        streak: s.streak,
        improvement: s.improvement,
        problemAreas: s.problemAreas
      }))
    };

    const content = JSON.stringify(classReport, null, 2);
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `class-report-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportStudentReport = (format: 'json' | 'csv') => {
    if (!studentReport) return;

    let content: string;
    let filename: string;
    let mimeType: string;

    if (format === 'json') {
      content = exportProgressReportJSON(studentReport);
      filename = `student-report-${selectedStudent?.name.replace(/\s+/g, '-')}-${Date.now()}.json`;
      mimeType = 'application/json';
    } else {
      content = exportProgressReportCSV(studentReport);
      filename = `student-report-${selectedStudent?.name.replace(/\s+/g, '-')}-${Date.now()}.csv`;
      mimeType = 'text/csv';
    }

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
          <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold flex items-center">
                  🎓 Teacher Dashboard
                </h2>
                <p className="text-emerald-100 mt-1">
                  {view === 'overview' 
                    ? 'Monitor your class progress and identify learning opportunities'
                    : `Detailed analysis for ${selectedStudent?.name}`
                  }
                </p>
              </div>
              <div className="flex items-center space-x-2">
                {view === 'student-details' && (
                  <button
                    onClick={() => setView('overview')}
                    className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg font-semibold transition-colors"
                  >
                    ← Back to Class
                  </button>
                )}
                <button
                  onClick={view === 'overview' ? handleExportClassReport : () => handleExportStudentReport('json')}
                  className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg font-semibold transition-colors"
                >
                  📊 Export Report
                </button>
                <button
                  onClick={onClose}
                  className="text-white hover:text-emerald-200 text-2xl font-bold"
                >
                  ×
                </button>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 max-h-96 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : view === 'overview' ? (
              <div className="space-y-8">
                {/* Class Overview */}
                {classAnalytics && <ClassOverview analytics={classAnalytics} />}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Common Mistakes */}
                  {classAnalytics && (
                    <CommonMistakesChart mistakes={classAnalytics.commonMistakes} />
                  )}

                  {/* Language Distribution */}
                  {classAnalytics && (
                    <div className="bg-gray-800/70 rounded-xl p-6 border border-gray-600/50">
                      <h3 className="text-xl font-bold text-white mb-6">🌍 Language Focus</h3>
                      <div className="space-y-4">
                        {Object.entries(classAnalytics.languageDistribution).map(([lang, percentage]) => (
                          <div key={lang} className="flex items-center space-x-4">
                            <div className="w-16 text-sm text-gray-300 font-mono">
                              {lang.toUpperCase()}
                            </div>
                            <div className="flex-1">
                              <div className="w-full bg-gray-700 rounded-full h-3">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${percentage}%` }}
                                  transition={{ duration: 1, delay: 0.5 }}
                                  className="bg-gradient-to-r from-emerald-500 to-teal-500 h-3 rounded-full"
                                />
                              </div>
                            </div>
                            <div className="w-12 text-sm text-gray-400 text-right">
                              {percentage}%
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Student List */}
                <div>
                  <h3 className="text-2xl font-bold text-white mb-6">👥 Student Progress</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {students.map(student => (
                      <StudentCard
                        key={student.userId}
                        student={student}
                        onViewDetails={() => handleViewStudentDetails(student)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              // Student Details View
              <div className="space-y-6">
                {selectedStudent && studentReport && (
                  <>
                    {/* Student Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 text-white">
                      <div className="flex items-center space-x-4">
                        <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-2xl font-bold">
                          {selectedStudent.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold">{selectedStudent.name}</h3>
                          <p className="text-blue-100">{selectedStudent.email}</p>
                        </div>
                      </div>
                    </div>

                    {/* Student Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {[
                        { label: 'Average Score', value: `${selectedStudent.averageScore}%`, color: 'from-green-500 to-emerald-500' },
                        { label: 'Sessions', value: selectedStudent.sessionsCompleted, color: 'from-blue-500 to-cyan-500' },
                        { label: 'Time Spent', value: `${selectedStudent.timeSpent}m`, color: 'from-purple-500 to-pink-500' },
                        { label: 'Current Streak', value: `${selectedStudent.streak}d`, color: 'from-orange-500 to-red-500' }
                      ].map((stat, index) => (
                        <motion.div
                          key={stat.label}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className={`bg-gradient-to-br ${stat.color} rounded-xl p-4 text-white text-center`}
                        >
                          <div className="text-2xl font-bold">{stat.value}</div>
                          <div className="text-sm opacity-90">{stat.label}</div>
                        </motion.div>
                      ))}
                    </div>

                    {/* Problem Areas */}
                    <div className="bg-gray-800/70 rounded-xl p-6 border border-gray-600/50">
                      <h4 className="text-xl font-bold text-white mb-4">🎯 Areas for Improvement</h4>
                      <div className="flex flex-wrap gap-3">
                        {selectedStudent.problemAreas.map((area, index) => (
                          <motion.span
                            key={area}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-red-500/20 text-red-300 px-4 py-2 rounded-full font-semibold border border-red-400/30"
                          >
                            {area}
                          </motion.span>
                        ))}
                      </div>
                    </div>

                    {/* Export Options */}
                    <div className="flex justify-center space-x-4">
                      <button
                        onClick={() => handleExportStudentReport('json')}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                      >
                        📄 Export JSON
                      </button>
                      <button
                        onClick={() => handleExportStudentReport('csv')}
                        className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                      >
                        📊 Export CSV
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};