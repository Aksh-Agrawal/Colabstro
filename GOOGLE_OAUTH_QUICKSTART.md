# 🚀 Google OAuth Quick Start (30 Minutes)

## What You'll Get

- "Sign in with Google" button on login page
- One-click account creation and login
- Automatic user profile from Google
- Works alongside existing email/password login

## Step 1: Enable Google Sign-In in Firebase (5 min)

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select project: **stories-79574**
3. Click **"Authentication"** → **"Sign-in method"** tab
4. Click on **"Google"**
5. Toggle **"Enable"**
6. Select your email as **Project support email**
7. Click **"Save"**

✅ Google OAuth is now enabled!

## Step 2: Make Sure Frontend .env is Set Up (2 min)

Make sure `frontend/.env` exists with Firebase config:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=stories-79574.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=stories-79574
VITE_FIREBASE_STORAGE_BUCKET=stories-79574.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

Get these from Firebase Console → Project Settings → General → Your apps

## Step 3: Backend Code is Ready! ✅

The backend route `/api/auth/google-login` is already created and handles:

- Verifying Google sign-in token from Firebase
- Creating new user if first-time Google login
- Finding existing user if already registered
- Returning JWT token for your app

## Step 4: Frontend Code is Ready! ✅

The Login page now has:

- "Sign in with Google" button
- Automatic account creation on first login
- JWT token handling
- Error messages

## Step 5: Test It! (5 min)

1. **Start your servers** (if not already running):

```bash
# Terminal 1
cd backend
npm run dev

# Terminal 2
cd frontend
npm run dev
```

2. **Go to** http://localhost:3000/login

3. **Click "Sign in with Google"** button

4. **Select your Google account**

5. **You should be logged in!**

Check Firebase Console → Authentication → Users to see your new user.

## How It Works

```
1. User clicks "Sign in with Google"
   ↓
2. Google login popup appears
   ↓
3. User selects Google account
   ↓
4. Firebase Auth creates user (if new) and returns token
   ↓
5. Frontend sends token to your backend
   ↓
6. Backend verifies token with Firebase Admin SDK
   ↓
7. Backend creates/finds user in Firestore
   ↓
8. Backend returns your app's JWT token
   ↓
9. User is logged in and redirected to dashboard
```

## Troubleshooting

### "Firebase configuration error"

→ Make sure `frontend/.env` file exists and is filled out
→ Restart Vite dev server: `Ctrl+C` then `npm run dev`

### "Google sign-in popup blocked"

→ Allow popups for localhost in your browser
→ Click the popup icon in address bar

### "Unauthorized domain"

→ Go to Firebase Console → Authentication → Settings
→ Add `localhost` to Authorized domains
→ Add your production domain when deploying

### Button doesn't appear

→ Check browser console for errors
→ Make sure Firebase is imported correctly
→ Try refresh

page (Ctrl+Shift+R)

## What's Next?

### ✅ You now have:

- Google OAuth login working
- Automatic account creation
- Seamless user experience

### 🔜 Add next (optional):

1. **Email verification** for email/password signups
2. **Password reset** functionality
3. **GitHub/Twitter OAuth** (same process as Google)
4. **Profile pictures** from Google account

## Pro Tips

### Display Google Profile Picture

In your frontend, after Google login:

```javascript
const user = result.user;
console.log(user.photoURL); // Google profile picture URL
console.log(user.displayName); // User's Google name
```

You can store these in your user profile!

### Multiple Sign-In Methods

Users can have both:

- Email/password login (existing)
- Google login (new)

Both link to same account if email matches!

### Production Deployment

When deploying:

1. Add your domain to Firebase → Authentication → Settings → Authorized domains
2. Update `authDomain` in Firebase config to your domain
3. Test on production URL

## Summary

✅ **Done in 30 minutes:**

- Google OAuth integrated
- Users can sign in with Google
- Works with existing system
- No breaking changes

🎉 **Test it now at** http://localhost:3000/login

📚 **Next:** Read [AUTHENTICATION_SETUP.md](AUTHENTICATION_SETUP.md) for email verification and password reset.
