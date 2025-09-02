import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { AuthModal } from './AuthModal';

export const LandingPage: React.FC = () => {
  const { currentUser, loading } = useAuth();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [isHeaderScrolled, setIsHeaderScrolled] = useState(false);

  console.log('LandingPage - currentUser:', currentUser, 'loading:', loading);

  // Always call useEffect - never conditionally
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsHeaderScrolled(true);
      } else {
        setIsHeaderScrolled(false);
      }
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Show loading while checking auth state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to app if already logged in
  if (currentUser) {
    console.log('Redirecting to /app because user is logged in');
    return <Navigate to="/app" replace />;
  }

  const openAuthModal = (mode: 'login' | 'signup') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  return (
    <div className="font-sans bg-gray-50 text-gray-800">
      <header className={`fixed top-0 left-0 right-0 z-30 transition-all duration-300 ${isHeaderScrolled ? 'bg-white/80 shadow-md backdrop-blur-sm' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto flex justify-between items-center px-6 py-4">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-3xl font-bold text-gray-900"
          >
            PronouncePro AI
          </motion.h1>
          
          <nav className="hidden md:flex space-x-8 text-lg font-medium text-gray-700">
            <a href="#features" className="hover:text-blue-600 transition-colors">Features</a>
            <a href="#languages" className="hover:text-blue-600 transition-colors">Languages</a>
            <a href="#about" className="hover:text-blue-600 transition-colors">About</a>
          </nav>
          
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-x-2"
          >
            <button 
              onClick={() => openAuthModal('login')} 
              className="text-blue-600 font-semibold rounded-full px-5 py-2 hover:bg-blue-50 transition-colors"
            >
              Log In
            </button>
            <button 
              onClick={() => openAuthModal('signup')} 
              className="bg-blue-600 text-white rounded-full px-5 py-2 font-semibold hover:bg-blue-700 transition-shadow shadow-md hover:shadow-lg"
            >
              Sign Up
            </button>
          </motion.div>
        </div>
      </header>

      <main>
        <section className="relative flex flex-col items-center justify-center text-center min-h-screen px-6 lg:px-20 py-10 pt-24 md:pt-10 overflow-hidden">
          {/* Enhanced animated background */}
          <div className="absolute inset-0 overflow-hidden">
            {/* Floating particles */}
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 bg-blue-400/30 rounded-full"
                animate={{
                  y: [0, -100, 0],
                  x: [0, Math.random() * 50 - 25],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 8 + Math.random() * 4,
                  repeat: Infinity,
                  delay: Math.random() * 5,
                  ease: "easeInOut"
                }}
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`
                }}
              />
            ))}
            
            {/* Gradient blobs with enhanced animation */}
            <motion.div 
              animate={{ 
                scale: [1, 1.2, 1],
                rotate: [0, 180, 360],
                x: [0, 50, 0],
                y: [0, -30, 0]
              }}
              transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-20 -left-20 w-96 h-96 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full mix-blend-multiply filter blur-2xl opacity-60"
            />
            <motion.div 
              animate={{ 
                scale: [1.2, 1, 1.2],
                rotate: [360, 180, 0],
                x: [0, -40, 0],
                y: [0, 40, 0]
              }}
              transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-0 -right-24 w-80 h-80 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full mix-blend-multiply filter blur-2xl opacity-60"
            />
            <motion.div 
              animate={{ 
                scale: [1, 1.3, 1],
                rotate: [0, -180, -360],
                x: [0, 30, 0],
                y: [0, -50, 0]
              }}
              transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-20 left-1/3 w-72 h-72 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full mix-blend-multiply filter blur-2xl opacity-60"
            />
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="relative z-10"
          >
            <motion.h2 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-5xl lg:text-7xl font-black leading-tight mb-6 text-gray-900"
            >
              Speak with{' '}
              <motion.span 
                initial={{ backgroundPosition: '0% 50%' }}
                animate={{ backgroundPosition: '100% 50%' }}
                transition={{ duration: 3, repeat: Infinity, repeatType: "reverse" }}
                className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent bg-300% underline-highlight"
                style={{ backgroundSize: '300% 300%' }}
              >
                Confidence
              </motion.span>
              .<br />
              <motion.span
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.6 }}
              >
                Master Any Language.
              </motion.span>
            </motion.h2>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed"
            >
              Get instant, AI-powered feedback on your pronunciation. Practice English, Spanish, Hindi, Kannada and more to perfect your accent and speak like a native.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 1, duration: 0.8, type: "spring", stiffness: 200 }}
            >
              <motion.button 
                onClick={() => openAuthModal('signup')} 
                whileHover={{ 
                  scale: 1.05, 
                  y: -5,
                  boxShadow: "0 20px 40px rgba(59, 130, 246, 0.4)"
                }}
                whileTap={{ scale: 0.95 }}
                className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white px-12 py-5 rounded-full font-black text-xl shadow-2xl relative overflow-hidden group"
              >
                {/* Button shine effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                
                <span className="relative z-10 flex items-center">
                  <motion.span 
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                    className="mr-3 text-2xl"
                  >
                    🎉
                  </motion.span>
                  Start Practicing Now
                </span>
              </motion.button>
            </motion.div>
            
            {/* Floating elements around the CTA */}
            <div className="absolute inset-0 pointer-events-none">
              {['🎯', '🌟', '💎', '🚀', '⚡', '🏆'].map((emoji, i) => (
                <motion.div
                  key={i}
                  className="absolute text-2xl"
                  animate={{
                    y: [0, -20, 0],
                    rotate: [0, 360],
                    opacity: [0.5, 1, 0.5]
                  }}
                  transition={{
                    duration: 4 + i,
                    repeat: Infinity,
                    delay: i * 0.5,
                    ease: "easeInOut"
                  }}
                  style={{
                    left: `${20 + i * 12}%`,
                    top: `${30 + (i % 2) * 40}%`
                  }}
                >
                  {emoji}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h3 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
                Why Choose PronouncePro AI?
              </h3>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Advanced AI technology meets intuitive design to give you the best pronunciation practice experience.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: "🎯",
                  title: "AI-Powered Analysis",
                  description: "Get detailed feedback on every word with advanced speech recognition technology."
                },
                {
                  icon: "🌍",
                  title: "13+ Languages",
                  description: "Practice pronunciation in English, Spanish, French, German, and many more languages."
                },
                {
                  icon: "📊",
                  title: "Track Progress",
                  description: "Monitor your improvement with detailed analytics and achievement badges."
                }
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.2, duration: 0.6 }}
                  className="text-center p-6 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"
                >
                  <div className="text-4xl mb-4">{feature.icon}</div>
                  <h4 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h4>
                  <p className="text-gray-600">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl mx-auto text-center px-6"
          >
            <h3 className="text-3xl lg:text-4xl font-bold mb-4">
              Ready to Perfect Your Pronunciation?
            </h3>
            <p className="text-xl mb-8 text-blue-100">
              Join thousands of learners who are already improving their speaking skills with AI-powered feedback.
            </p>
            <button 
              onClick={() => openAuthModal('signup')}
              className="bg-white text-blue-600 px-8 py-4 rounded-full font-bold text-lg hover:bg-gray-100 shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all"
            >
              Get Started Free
            </button>
          </motion.div>
        </section>
      </main>

      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h4 className="text-2xl font-bold text-white mb-4">PronouncePro AI</h4>
          <p className="mb-4">Master pronunciation with the power of artificial intelligence.</p>
          <p className="text-sm text-gray-500">© 2024 PronouncePro AI. All rights reserved.</p>
        </div>
      </footer>

      <AuthModal 
        isOpen={authModalOpen} 
        onClose={() => setAuthModalOpen(false)} 
        initialMode={authMode}
      />
    </div>
  );
};