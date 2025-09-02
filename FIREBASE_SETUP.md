# Firebase Setup Guide

Follow these steps to set up Firebase for PronouncePro AI:

## 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project"
3. Enter project name: `pronouncepro-ai` (or your preferred name)
4. Enable Google Analytics (optional)
5. Click "Create project"

## 2. Enable Authentication

1. In your Firebase project, go to **Authentication** > **Sign-in method**
2. Enable the following providers:
   - **Email/Password**: Click and toggle "Enable"
   - **Google**: Click, toggle "Enable", and add your project's support email

## 3. Create Firestore Database

1. Go to **Firestore Database**
2. Click "Create database"
3. Choose "Start in test mode" (we'll update rules later)
4. Select your preferred location
5. Click "Done"

## 4. Update Security Rules

1. In **Firestore Database**, go to **Rules** tab
2. Replace the default rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only access their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

3. Click "Publish"

## 5. Get Configuration

1. Go to **Project Settings** (gear icon)
2. Scroll down to "Your apps"
3. Click "Web app" icon (`</>`)
4. Register your app with name: `PronouncePro AI`
5. Copy the configuration object

## 6. Update Environment Variables

Create/update your `.env.local` file with the Firebase config:

```env
# Gemini AI API Key
VITE_GEMINI_API_KEY=your_gemini_api_key_here

# Firebase Configuration
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

## 7. Test the Setup

1. Start your development server: `npm run dev`
2. Try creating an account
3. Check the Firebase Console to see if users are being created
4. Test the authentication flow

## 8. Optional: Set up Firebase Hosting

1. Install Firebase CLI: `npm install -g firebase-tools`
2. Login: `firebase login`
3. Initialize hosting: `firebase init hosting`
4. Build your app: `npm run build`
5. Deploy: `firebase deploy`

## Troubleshooting

### Common Issues:

1. **"Firebase config not found"**: Make sure all environment variables are set correctly
2. **"Auth domain not authorized"**: Add your domain to authorized domains in Authentication settings
3. **"Permission denied"**: Check Firestore security rules
4. **"Google sign-in not working"**: Ensure Google provider is enabled and configured

### Support:
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Console](https://console.firebase.google.com/)
- [Firebase Support](https://firebase.google.com/support)

---

Once you complete these steps, your PronouncePro AI app will have full authentication and data persistence capabilities!