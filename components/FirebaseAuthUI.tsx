import React, { useEffect, useRef } from 'react';
import { auth } from '../config/firebase';
import { 
  GoogleAuthProvider, 
  EmailAuthProvider,
  FacebookAuthProvider,
  TwitterAuthProvider
} from 'firebase/auth';
import * as firebaseui from 'firebaseui';
import 'firebaseui/dist/firebaseui.css';

interface FirebaseAuthUIProps {
  onSignInSuccess?: () => void;
  signInFlow?: 'popup' | 'redirect';
}

const FirebaseAuthUI: React.FC<FirebaseAuthUIProps> = ({ 
  onSignInSuccess,
  signInFlow = 'popup'
}) => {
  const uiRef = useRef<HTMLDivElement>(null);
  const uiInstanceRef = useRef<firebaseui.auth.AuthUI | null>(null);

  useEffect(() => {
    if (!uiRef.current) return;

    // Initialize Firebase UI
    if (!uiInstanceRef.current) {
      uiInstanceRef.current = new firebaseui.auth.AuthUI(auth);
    }

    const uiConfig: firebaseui.auth.Config = {
      signInFlow: signInFlow,
      signInOptions: [
        {
          provider: GoogleAuthProvider.PROVIDER_ID,
          customParameters: {
            prompt: 'select_account'
          }
        },
        {
          provider: EmailAuthProvider.PROVIDER_ID,
          requireDisplayName: true,
          signInMethod: EmailAuthProvider.EMAIL_PASSWORD_SIGN_IN_METHOD
        }
      ],
      callbacks: {
        signInSuccessWithAuthResult: (authResult) => {
          console.log('Firebase UI sign-in successful:', authResult.user);
          if (onSignInSuccess) {
            onSignInSuccess();
          }
          return false; // Don't redirect automatically
        },
        signInFailure: (error) => {
          console.error('Firebase UI sign-in error:', error);
          return Promise.resolve();
        }
      },
      credentialHelper: firebaseui.auth.CredentialHelper.GOOGLE_YOLO,
      tosUrl: '/terms',
      privacyPolicyUrl: '/privacy'
    };

    // Start the Firebase UI
    if (uiInstanceRef.current.isPendingRedirect()) {
      uiInstanceRef.current.start(uiRef.current, uiConfig);
    } else {
      uiInstanceRef.current.start(uiRef.current, uiConfig);
    }

    // Cleanup function
    return () => {
      if (uiInstanceRef.current) {
        uiInstanceRef.current.reset();
      }
    };
  }, [onSignInSuccess, signInFlow]);

  return (
    <div className="firebase-auth-container">
      <div ref={uiRef} className="firebase-ui-auth-container" />
      <style jsx>{`
        .firebase-auth-container {
          width: 100%;
          max-width: 400px;
          margin: 0 auto;
        }
        
        /* Custom styling for Firebase UI */
        :global(.firebaseui-container) {
          background-color: transparent !important;
          box-shadow: none !important;
          max-width: none !important;
        }
        
        :global(.firebaseui-card-content) {
          padding: 0 !important;
        }
        
        :global(.firebaseui-button) {
          border-radius: 8px !important;
          height: 44px !important;
          font-weight: 500 !important;
        }
        
        :global(.firebaseui-idp-google .firebaseui-button) {
          background-color: #4285f4 !important;
        }
        
        :global(.firebaseui-idp-google .firebaseui-button:hover) {
          background-color: #357ae8 !important;
        }
        
        :global(.firebaseui-textfield) {
          border-radius: 8px !important;
          border: 1px solid #d1d5db !important;
          height: 44px !important;
        }
        
        :global(.firebaseui-textfield:focus) {
          border-color: #3b82f6 !important;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1) !important;
        }
        
        :global(.firebaseui-title) {
          font-size: 24px !important;
          font-weight: 700 !important;
          color: #111827 !important;
          margin-bottom: 24px !important;
        }
        
        :global(.firebaseui-subtitle) {
          color: #6b7280 !important;
          margin-bottom: 24px !important;
        }
      `}</style>
    </div>
  );
};

export default FirebaseAuthUI;