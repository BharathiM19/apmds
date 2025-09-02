import React from 'react';
import { useAuth } from '../contexts/AuthContext';

export const AuthDebug: React.FC = () => {
  const { currentUser, loading } = useAuth();

  return (
    <div className="fixed bottom-4 right-4 bg-black/80 text-white p-4 rounded-lg text-xs font-mono z-50">
      <div>Loading: {loading ? 'true' : 'false'}</div>
      <div>User: {currentUser ? 'Logged in' : 'Not logged in'}</div>
      {currentUser && (
        <div>
          <div>UID: {currentUser.uid}</div>
          <div>Email: {currentUser.email}</div>
          <div>Name: {currentUser.displayName}</div>
        </div>
      )}
    </div>
  );
};