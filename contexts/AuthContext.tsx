import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithRedirect,
  getRedirectResult,
  updateProfile,
  sendPasswordResetEmail
} from 'firebase/auth';
import { auth } from '../config/firebase';
import { createUserProfile } from '../services/userService';
import toast from 'react-hot-toast';

interface AuthContextType {
  currentUser: User | null;
  loading: boolean;
  signup: (email: string, password: string, displayName: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const signup = async (email: string, password: string, displayName: string) => {
    try {
      console.log('Creating user account...');
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      console.log('User account created, updating profile...');
      await updateProfile(user, { displayName });
      console.log('Profile updated, creating user profile in Firestore...');
      await createUserProfile(user);
      console.log('Signup process completed successfully');
      toast.success('Account created successfully!');
    } catch (error: any) {
      console.error('Signup error:', error);
      toast.error(error.message || 'Failed to create account');
      throw error;
    }
  };

  const login = async (email: string, password: string) => {
    try {
      console.log('Attempting to log in user...');
      const { user } = await signInWithEmailAndPassword(auth, email, password);
      console.log('User logged in successfully:', user.uid);
      await createUserProfile(user); // Ensure profile exists
      console.log('Login process completed');
      toast.success('Welcome back!');
    } catch (error: any) {
      console.error('Login error:', error);
      toast.error(error.message || 'Failed to log in');
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      toast.success('Logged out successfully');
    } catch (error: any) {
      toast.error('Failed to log out');
      throw error;
    }
  };

  const loginWithGoogle = async () => {
    try {
      console.log('Starting Google sign-in...');
      console.log('Current domain:', window.location.hostname);
      console.log('Auth domain:', 'atmc-98360.firebaseapp.com');
      
      const provider = new GoogleAuthProvider();
      provider.addScope('email');
      provider.addScope('profile');
      
      // Add custom parameters for better UX
      provider.setCustomParameters({
        prompt: 'select_account'
      });
      
      // Try popup first (better for development)
      const { signInWithPopup } = await import('firebase/auth');
      
      console.log('Attempting popup sign-in...');
      const result = await signInWithPopup(auth, provider);
      
      console.log('Google sign-in successful:', result.user.uid);
      console.log('User info:', {
        displayName: result.user.displayName,
        email: result.user.email,
        photoURL: result.user.photoURL
      });
      
      await createUserProfile(result.user);
      toast.success(`Welcome, ${result.user.displayName || 'User'}!`);
    } catch (error: any) {
      console.error('Google sign-in error:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      console.error('Error details:', error.customData);
      
      // Provide specific error messages
      if (error.code === 'auth/unauthorized-domain') {
        toast.error(`Domain '${window.location.hostname}' is not authorized. Please contact support.`);
        console.error('Add this domain to Firebase Console: Authentication > Settings > Authorized domains');
      } else if (error.code === 'auth/popup-blocked') {
        toast.error('Popup was blocked by your browser. Please allow popups and try again.');
      } else if (error.code === 'auth/popup-closed-by-user') {
        toast.error('Sign-in was cancelled.');
      } else if (error.code === 'auth/network-request-failed') {
        toast.error('Network error. Please check your internet connection.');
      } else if (error.code === 'auth/internal-error') {
        toast.error('Internal error. Please try again or use email login.');
      } else {
        toast.error(`Google sign-in failed: ${error.message}`);
      }
      throw error;
    }
  };

  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
      toast.success('Password reset email sent!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to send reset email');
      throw error;
    }
  };

  useEffect(() => {
    console.log('AuthProvider: Setting up auth state listener...');
    
    // Handle redirect result from Google sign-in
    const handleRedirectResult = async () => {
      try {
        const result = await getRedirectResult(auth);
        if (result) {
          // User successfully signed in via redirect
          toast.success('Welcome!');
        }
      } catch (error: any) {
        console.error('Redirect result error:', error);
        toast.error('Sign-in failed. Please try again.');
      }
    };

    handleRedirectResult();

    // Set a timeout to ensure loading doesn't get stuck
    const loadingTimeout = setTimeout(() => {
      console.log('AuthProvider: Loading timeout reached, setting loading to false');
      setLoading(false);
    }, 10000); // 10 second timeout

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log('Auth state changed:', user ? 'User logged in' : 'User logged out');
      clearTimeout(loadingTimeout); // Clear timeout since we got a response
      
      if (user) {
        console.log('User details:', { uid: user.uid, email: user.email, displayName: user.displayName });
        // Ensure user profile exists
        try {
          await createUserProfile(user);
        } catch (error) {
          console.error('Error creating user profile:', error);
        }
      }
      setCurrentUser(user);
      setLoading(false);
    });

    return () => {
      unsubscribe();
      clearTimeout(loadingTimeout);
    };
  }, []);

  const value = {
    currentUser,
    loading,
    signup,
    login,
    logout,
    loginWithGoogle,
    resetPassword
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};