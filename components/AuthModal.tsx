import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { EnvelopeIcon, LockIcon, UserIcon, EyeIcon, EyeSlashIcon } from './Icons';
import { GoogleIcon } from './Icons';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'signup';
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, initialMode = 'login' }) => {
  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const { login, signup, loginWithGoogle, resetPassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    
    setLoading(true);
    try {
      if (mode === 'login') {
        console.log('Attempting login...');
        await login(email, password);
        console.log('Login successful!');
      } else if (mode === 'signup') {
        console.log('Attempting signup...');
        await signup(email, password, displayName);
        console.log('Signup successful!');
      } else if (mode === 'reset') {
        await resetPassword(email);
        setMode('login');
      }
      console.log('Closing auth modal...');
      onClose();
    } catch (error) {
      console.error('Auth error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (loading) return;
    setLoading(true);
    try {
      await loginWithGoogle();
      // Don't close modal immediately for redirect method
      // onClose(); // This will happen after redirect
    } catch (error) {
      console.error('Google auth error:', error);
      setLoading(false);
    }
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
          className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white text-center">
            <h2 className="text-2xl font-bold">
              {mode === 'login' && 'Welcome Back!'}
              {mode === 'signup' && 'Join PronouncePro'}
              {mode === 'reset' && 'Reset Password'}
            </h2>
            <p className="text-blue-100 mt-1">
              {mode === 'login' && 'Continue your pronunciation journey'}
              {mode === 'signup' && 'Start mastering pronunciation today'}
              {mode === 'reset' && 'Enter your email to reset password'}
            </p>
          </div>

          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div className="relative">
                  <UserIcon className="w-5 h-5 text-gray-400 absolute top-1/2 -translate-y-1/2 left-3" />
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    required
                  />
                </div>
              )}

              <div className="relative">
                <EnvelopeIcon className="w-5 h-5 text-gray-400 absolute top-1/2 -translate-y-1/2 left-3" />
                <input
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  required
                />
              </div>

              {mode !== 'reset' && (
                <div className="relative">
                  <LockIcon className="w-5 h-5 text-gray-400 absolute top-1/2 -translate-y-1/2 left-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeSlashIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                  </button>
                </div>
              )}

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Processing...
                  </div>
                ) : (
                  <>
                    {mode === 'login' && 'Log In'}
                    {mode === 'signup' && 'Create Account'}
                    {mode === 'reset' && 'Send Reset Email'}
                  </>
                )}
              </motion.button>
            </form>

            {mode !== 'reset' && (
              <>
                <div className="flex items-center my-6">
                  <hr className="flex-grow border-gray-300" />
                  <span className="mx-4 text-sm font-medium text-gray-500">OR</span>
                  <hr className="flex-grow border-gray-300" />
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleGoogleLogin}
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-3 border border-gray-300 py-3 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  <GoogleIcon className="w-6 h-6" />
                  <span className="font-semibold text-gray-700">
                    {loading ? 'Redirecting...' : 'Continue with Google'}
                  </span>
                </motion.button>
                
                <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-xs text-blue-700 text-center">
                    <strong>Note:</strong> Google sign-in will redirect to Google's page. 
                    For fastest access, use email/password above.
                  </p>
                </div>
              </>
            )}

            <div className="mt-6 text-center text-sm text-gray-600">
              {mode === 'login' && (
                <>
                  <button
                    onClick={() => setMode('reset')}
                    className="text-blue-600 hover:underline mr-4"
                  >
                    Forgot password?
                  </button>
                  <br />
                  Don't have an account?{' '}
                  <button
                    onClick={() => setMode('signup')}
                    className="font-semibold text-blue-600 hover:underline"
                  >
                    Sign Up
                  </button>
                </>
              )}
              {mode === 'signup' && (
                <>
                  Already have an account?{' '}
                  <button
                    onClick={() => setMode('login')}
                    className="font-semibold text-blue-600 hover:underline"
                  >
                    Log In
                  </button>
                </>
              )}
              {mode === 'reset' && (
                <>
                  Remember your password?{' '}
                  <button
                    onClick={() => setMode('login')}
                    className="font-semibold text-blue-600 hover:underline"
                  >
                    Log In
                  </button>
                </>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};