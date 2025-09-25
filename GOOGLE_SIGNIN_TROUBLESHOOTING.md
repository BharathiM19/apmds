# Google Sign-In Troubleshooting Guide

## Common Issues and Solutions

### 1. Domain Not Authorized Error
**Error:** `auth/unauthorized-domain`

**Solution:**
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `atmc-98360`
3. Go to **Authentication** > **Settings** > **Authorized domains**
4. Add your current domain:
   - For local development: `localhost`
   - For production: your actual domain (e.g., `yourapp.com`)

### 2. Popup Blocked Error
**Error:** `auth/popup-blocked`

**Solution:**
1. Allow popups in your browser for this site
2. Try again
3. If still blocked, use email/password login instead

### 3. OAuth Not Configured
**Error:** Various OAuth errors

**Solution:**
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `atmc-98360`
3. Go to **Authentication** > **Sign-in method**
4. Enable **Google** sign-in provider
5. Add your domain to authorized domains

### 4. Network/Connection Issues
**Error:** `auth/network-request-failed`

**Solution:**
1. Check your internet connection
2. Try refreshing the page
3. Clear browser cache and cookies
4. Try a different browser

## Debug Steps

### Step 1: Check Browser Console
1. Open Developer Tools (F12)
2. Go to Console tab
3. Look for Firebase-related errors
4. Check the error codes and messages

### Step 2: Test Firebase Configuration
1. Open `debug-auth.html` in your browser
2. Click "Test Google Sign-In"
3. Check the console for detailed error information

### Step 3: Verify Firebase Project Settings
1. Confirm project ID: `atmc-98360`
2. Confirm auth domain: `atmc-98360.firebaseapp.com`
3. Check that Google sign-in is enabled
4. Verify authorized domains include your current domain

## Environment Variables Check
Make sure these are set in `.env.local`:
```
VITE_FIREBASE_API_KEY=AIzaSyAxCcGZyNdj_DT4uRKgjhB8pe7k4N1cReU
VITE_FIREBASE_AUTH_DOMAIN=atmc-98360.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=atmc-98360
VITE_FIREBASE_STORAGE_BUCKET=atmc-98360.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=783514020704
VITE_FIREBASE_APP_ID=1:783514020704:web:3a22ee67e1e0480f748c05
```

## Quick Fixes to Try

1. **Clear browser data:**
   - Clear cookies and cache for your site
   - Try incognito/private browsing mode

2. **Check popup settings:**
   - Ensure popups are allowed for your domain
   - Try disabling popup blockers temporarily

3. **Try different browsers:**
   - Test in Chrome, Firefox, Safari, Edge
   - Some browsers have stricter popup policies

4. **Use email login as fallback:**
   - If Google sign-in fails, users can still create accounts with email

## Contact Support
If issues persist:
1. Check the browser console for specific error codes
2. Note your current domain and browser version
3. Try the debug HTML file to isolate the issue