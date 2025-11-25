# PronouncePro AI - Enhanced Edition

A comprehensive React-based pronunciation practice application powered by Google's Gemini AI with full user authentication, progress tracking, and social features. Practice your pronunciation in multiple languages and get instant, detailed feedback on your speech.

## 🚀 New Features

### Authentication & User Management
- **Firebase Authentication**: Secure login/signup with email and Google OAuth
- **User Profiles**: Personalized profiles with preferences and settings
- **Progress Tracking**: Comprehensive statistics and achievement system
- **Cloud Sync**: All practice history synced across devices

### Enhanced User Experience
- **Dashboard**: Beautiful analytics dashboard with progress visualization
- **Achievements System**: Unlock badges and track milestones
- **Streak Tracking**: Daily practice streaks with motivational messages
- **Leaderboard**: Compete with other users (anonymous)
- **Responsive Design**: Optimized for all devices with smooth animations
- **Share & Export**: Copy a concise session summary to clipboard, download full analysis as JSON, and download your recorded audio from the results view

### Advanced Features
- **Smart History**: Cloud-based practice history with detailed analytics
- **Goal Setting**: Weekly and monthly practice goals
- **Personalized Feedback**: AI-powered recommendations based on your progress
- **Social Features**: Compare progress with other learners

## 🌟 Core Features

- **Multi-language Support**: Practice pronunciation in 13+ languages
- **Real-time Audio Recording**: High-quality browser-based recording
- **AI-Powered Analysis**: Detailed pronunciation feedback using Google's Gemini AI
- **Word-by-word Breakdown**: Precise feedback on individual words
- **Phonetic Transcription**: IPA pronunciation guides
- **Progress Analytics**: Comprehensive tracking and visualization

## 🛠️ Technology Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS, Framer Motion
- **Authentication**: Firebase Auth
- **Database**: Firestore
- **AI Service**: Google Gemini AI
- **Audio Processing**: Web Audio API
- **Build Tool**: Vite
- **UI Components**: Custom components with smooth animations
- **Notifications**: React Hot Toast

## 📋 Prerequisites

- Node.js (version 16 or higher)
- A Google AI API key (for Gemini)
- Firebase project with Authentication and Firestore enabled

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd pronouncepro-ai
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Firebase Setup
1. Create a new Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Authentication with Email/Password and Google providers
3. Enable Firestore Database
4. Get your Firebase configuration from Project Settings

### 4. Environment Configuration
Create a `.env.local` file in the root directory:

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

### 5. Start Development Server
```bash
npm run dev
```

### 6. Open Application
Navigate to `http://localhost:5173` in your browser

## 🎯 How to Use

### For New Users
1. **Sign Up**: Create an account or sign in with Google
2. **Complete Profile**: Set up your learning preferences
3. **Start Practicing**: Choose a language and begin your first session

### Practice Session
1. **Select Language**: Choose from 13+ supported languages
2. **Record Speech**: Click the microphone and speak clearly
3. **Get Analysis**: Receive detailed AI-powered feedback
4. **Track Progress**: View your improvement over time
5. **Earn Achievements**: Unlock badges as you practice

### Dashboard Features
- **Progress Overview**: See your total sessions, current streak, and achievements
- **Goal Tracking**: Monitor weekly and monthly progress
- **Recent Activity**: Review your latest practice sessions
- **Leaderboard**: Compare your progress with other users

## 🏆 Achievement System

Unlock achievements by:
- **First Steps**: Complete your first practice session
- **Dedicated Learner**: Complete 10 practice sessions
- **Practice Master**: Complete 50 practice sessions
- **Pronunciation Expert**: Complete 100 practice sessions
- **Streak Achievements**: Practice consistently for 3, 7, or 30 days

## 🔧 Configuration

### Firebase Security Rules
Update your Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### Authentication Providers
Enable these providers in Firebase Console:
- Email/Password
- Google

## 📱 Responsive Design

The application is fully responsive and optimized for:
- Desktop computers
- Tablets
- Mobile phones
- Touch interfaces

## 🔒 Privacy & Security

- **Secure Authentication**: Firebase Auth with industry-standard security
- **Data Privacy**: User data is encrypted and stored securely
- **Audio Processing**: Audio is processed client-side and sent securely to AI service
- **GDPR Compliant**: User data handling follows privacy best practices

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

## 🤝 Contributing

We welcome contributions! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **Google Gemini AI** for pronunciation analysis capabilities
- **Firebase** for authentication and database services
- **React & TypeScript** communities for excellent tooling
- **Tailwind CSS** for the utility-first CSS framework
- **Framer Motion** for smooth animations

## 📞 Support

For support, please:
1. Check the documentation
2. Search existing issues
3. Create a new issue with detailed information

---

**Start your pronunciation journey today with PronouncePro AI!** 🎤✨
