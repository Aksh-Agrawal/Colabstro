# 🔥 Firebase Web Configuration Setup Guide

## Step 1: Enable Firebase Storage

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project: **stories-79574**
3. Click **"Storage"** in the left menu (under "Build" section)
4. Click **"Get Started"**
5. Choose **"Start in test mode"** (for development)
6. Click **"Next"** and **"Done"**

## Step 2: Get Web App Configuration

1. In Firebase Console, click the **⚙️ gear icon** (Project Settings)
2. Scroll down to **"Your apps"** section
3. If you don't have a web app:
   - Click the **web icon** (</>) to add a web app
   - Give it a nickname (e.g., "Story Platform Web")
   - Check **"Also set up Firebase Hosting"** (optional)
   - Click **"Register app"**

4. You'll see your Firebase configuration:

```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "stories-79574.firebaseapp.com",
  projectId: "stories-79574",
  storageBucket: "stories-79574.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123",
};
```

## Step 3: Create Frontend Environment File

1. Navigate to `frontend` folder
2. Create a file named `.env` (copy from `.env.example`)
3. Add your Firebase config values:

```env
VITE_FIREBASE_API_KEY=AIza...your_actual_key
VITE_FIREBASE_AUTH_DOMAIN=stories-79574.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=stories-79574
VITE_FIREBASE_STORAGE_BUCKET=stories-79574.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

**Important**: Don't commit `.env` to git! It's already in `.gitignore`.

## Step 4: Enable Google OAuth (Optional)

1. In Firebase Console → **Authentication** → **Sign-in method**
2. Click on **Google**
3. Toggle **Enable**
4. Select a support email
5. Click **Save**

## Step 5: Configure Storage Security Rules

1. Go to Firebase Console → **Storage** → **Rules** tab
2. Replace the rules with:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /story-covers/{fileName} {
      // Allow read access to all
      allow read: if true;

      // Allow write access to authenticated users only
      allow write: if request.auth != null
                   && request.resource.size < 5 * 1024 * 1024  // 5MB limit
                   && request.resource.contentType.matches('image/.*');

      // Allow delete only for the file uploader
      allow delete: if request.auth != null
                    && resource.metadata.uploadedBy == request.auth.uid;
    }
  }
}
```

3. Click **"Publish"**

## Step 6: Test Image Upload

1. Make sure both backend and frontend servers are running:

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

2. Go to http://localhost:3000
3. Login and create a new story
4. Try uploading a cover image
5. You should see the image preview and it will be stored in Firebase Storage

## Features Now Available

### ✅ Image Upload

- **File Upload**: Click to upload images (PNG, JPG, GIF, WebP)
- **Size Limit**: 5MB maximum
- **Auto Storage**: Images stored in Firebase Storage
- **Preview**: See image before publishing
- **Delete**: Remove uploaded images

### 🔄 Coming Next

- **Email Verification**: Verify user emails on signup
- **Google OAuth**: Login with Google account
- **Password Reset**: Forgot password functionality

## Troubleshooting

### "Failed to upload image"

- Check that Firebase Storage is enabled
- Verify storage rules allow uploads
- Check file size is under 5MB
- Ensure file is an image format

### "Firebase configuration not found"

- Make sure `.env` file exists in `frontend` folder
- Check all VITE*FIREBASE*\* variables are set
- Restart the Vite dev server after adding .env

### Storage rules error

- Go to Firebase Console → Storage → Rules
- Apply the security rules from Step 5
- Click "Publish"

## Next Steps

Once image upload is working, we'll add:

1. **Email Verification** - Send verification emails on signup
2. **Google OAuth** - One-click login with Google
3. **Password Reset** - Email-based password recovery
4. **Profile Pictures** - Upload avatar images for user profiles

See [AUTHENTICATION_SETUP.md](AUTHENTICATION_SETUP.md) for auth enhancement guide.
