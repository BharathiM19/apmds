

import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import PracticeApp from './components/PracticeApp';
import LandingPage from './components/LandingPage';
import AdvancedFeaturesHub from './components/AdvancedFeaturesHub';
import { StudentDashboard } from './components/StudentDashboard';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthModal } from './components/AuthModal';
import { AuthDebug } from './components/AuthDebug';
import { initializeFirebaseData } from './services/firebaseDataService';
import { ThemeProvider } from './contexts/ThemeContext';


const App: React.FC = () => {
  // Initialize Firebase data on app start
  useEffect(() => {
    const initializeData = async () => {
      try {
        await initializeFirebaseData();
        console.log('Firebase data initialized successfully');
      } catch (error) {
        console.error('Error initializing Firebase data:', error);
      }
    };

    initializeData();
  }, []);

  return (
    <ThemeProvider>
      <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/auth" replace />} />
        <Route path="/auth" element={<LandingPage />} />
        <Route 
          path="/app" 
          element={
            <ProtectedRoute>
              <StudentDashboard onNavigate={(page) => console.log('Navigate to:', page)} />
            </ProtectedRoute>
          } 
        />
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
      
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          className: 'bg-card text-card-foreground border-border',
        }}
      />
        <AuthDebug />
      </Router>
    </ThemeProvider>
  );
};

export default App;