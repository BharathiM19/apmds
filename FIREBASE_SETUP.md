# Firebase Setup Guide - Fix Google Sign-In

## Current Status ✅
- Firebase config is loaded correctly
- Current domain: `localhost`
- Auth domain: `atmc-98360.firebaseapp.com`
- All environment variables are set

## Issue 🔍
The Google sign-in is failing because `localhost` is not authorized in your Firebase project.

## Step-by-Step Fix 🛠️

### Step 1: Access Firebase Console
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Sign in with your Google account
3. Select your project: **atmc-98360**

### Step 2: Enable Google Authentication
1. In the left sidebar, click **Authentication**
2. Click on the **Sign-in method** tab
3. Find **Google** in the list of providers
4. If it's disabled, click on it and toggle **Enable**
5. Make sure you have a **Web SDK configuration** set up
6. Click **Save**

### Step 3: Add Authorized Domains
1. Still in **Authentication**, click on **Settings** tab
2. Scroll down to **Authorized domains**
3. You should see `atmc-98360.firebaseapp.com` already listed
4. Click **Add domain**
5. Add: `localhost`
6. Click **Add**

### Step 4: Verify OAuth Configuration
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project: **atmc-98360**
3. Go to **APIs & Services** > **Credentials**
4. Find your **OAuth 2.0 Client IDs**
5. Click on the Web client
6. Under **Authorized JavaScript origins**, add:
   - `http://localhost:3000`
   - `http://localhost:5173` (for Vite dev server)
   - `http://localhost:8080`
7. Under **Authorized redirect URIs**, add:
   - `http://localhost:3000/__/auth/handler`
   - `http://localhost:5173/__/auth/handler`
8. Click **Save**

### Step 5: Test the Fix
1. Restart your development server: `npm run dev`
2. Open your app in the browser
3. Try Google sign-in again
4. Check browser console for any remaining errors

## Alternative: Test with Debug File
1. Open `debug-auth.html` in your browser
2. Click "Test Google Sign-In"
3. This will show you the exact error if there are still issues

## Common Issues After Setup

### Issue: "Popup blocked"
**Solution:** Allow popups for localhost in your browser

### Issue: "OAuth client not found"
**Solution:** Make sure the OAuth client is properly configured in Google Cloud Console

### Issue: "Invalid origin"
**Solution:** Double-check that localhost is added to both Firebase and Google Cloud Console

## Expected Result ✅
After completing these steps:
1. Google sign-in popup should open
2. User can select their Google account
3. Authentication completes successfully
4. User is redirected to the dashboard

## Need Help?
If you're still having issues:
1. Check the browser console for specific error codes
2. Verify all domains are added correctly
3. Make sure Google sign-in provider is enabled
4. Try clearing browser cache and cookies

## Quick Checklist
- [ ] Google provider enabled in Firebase Authentication
- [ ] `localhost` added to Firebase authorized domains
- [ ] OAuth client configured in Google Cloud Console
- [ ] JavaScript origins include localhost URLs
- [ ] Development server restarted after changes