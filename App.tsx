

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { LandingPage } from './components/LandingPage';
import { PracticeApp } from './components/PracticeApp';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthModal } from './components/AuthModal';
import { AuthDebug } from './components/AuthDebug';

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/auth" replace />} />
        <Route path="/auth" element={<LandingPage />} />
        <Route 
          path="/app" 
          element={
            <ProtectedRoute>
              <PracticeApp />
            </ProtectedRoute>
          } 
        />
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
      
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#374151',
            color: '#fff',
          },
        }}
      />
      <AuthDebug />
    </Router>
  );
};

export default App;