# Firebase Firestore Setup Guide

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or select an existing project
3. Enter your project name (e.g., "story-platform")
4. Follow the setup wizard and create the project

## Step 2: Enable Firestore Database

1. In your Firebase project, go to "Build" > "Firestore Database"
2. Click "Create database"
3. Choose "Start in test mode" (for development) or "Start in production mode"
4. Select a Cloud Firestore location (choose closest to your users)
5. Click "Enable"

## Step 3: Get Firebase Admin SDK Credentials

1. In Firebase Console, go to Project Settings (gear icon)
2. Navigate to the "Service accounts" tab
3. Click "Generate new private key"
4. Save the downloaded JSON file securely

## Step 4: Configure Backend Environment

1. Open the downloaded JSON file
2. Find these values:
   - `project_id`
   - `private_key`
   - `client_email`

3. Update your `backend/.env` file:

```env
PORT=5000
JWT_SECRET=your_secure_jwt_secret_here
NODE_ENV=development

# Firebase Configuration
FIREBASE_PROJECT_ID=your-project-id-from-json
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour private key here\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
```

**Important Notes:**

- Keep the entire `private_key` including `-----BEGIN PRIVATE KEY-----` and `-----END PRIVATE KEY-----`
- The private key contains `\n` characters - keep them as-is
- Wrap the private key in double quotes in the .env file

## Step 5: Install Dependencies

```bash
cd backend
npm install
```

This will install `firebase-admin` package that was added to package.json.

## Step 6: Firestore Security Rules (Optional but Recommended)

In Firebase Console, go to Firestore Database > Rules and add:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read: if true;
      allow write: if request.auth != null;
    }

    // Stories collection
    match /stories/{storyId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null &&
        resource.data.author == request.auth.uid;
    }

    // Suggestions collection
    match /suggestions/{suggestionId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null &&
        resource.data.author == request.auth.uid;
    }
  }
}
```

## Step 7: Create Firestore Indexes

For better query performance, create these indexes in Firestore:

1. Go to Firestore Database > Indexes
2. Click "Add index" and create:

**Stories Index:**

- Collection: `stories`
- Fields to index:
  - `status` (Ascending)
  - `mode` (Ascending)
  - `createdAt` (Descending)

**Stories by Author Index:**

- Collection: `stories`
- Fields to index:
  - `author` (Ascending)
  - `createdAt` (Descending)

**Suggestions Index:**

- Collection: `suggestions`
- Fields to index:
  - `story` (Ascending)
  - `createdAt` (Descending)

## Step 8: Test the Connection

1. Start the backend server:

```bash
cd backend
npm run dev
```

2. You should see:

```
✓ Firebase initialized successfully
✓ Server running on port 5000
```

3. Test the API:

```bash
curl http://localhost:5000/api/health
```

## Firestore vs MongoDB Differences

### Data Structure

- **MongoDB**: Uses collections with documents (BSON)
- **Firestore**: Uses collections with documents (JSON)

### Querying

- **MongoDB**: Rich query language with operators like `$or`, `$text`, etc.
- **Firestore**: Simpler queries, compound queries require indexes

### Relationships

- **MongoDB**: Can use `$lookup` for joins
- **Firestore**: No joins - must fetch related documents separately

### IDs

- **MongoDB**: Uses `_id` (ObjectId)
- **Firestore**: Uses auto-generated string IDs

## Pricing (As of 2026)

**Firebase Free Tier (Spark Plan):**

- 1 GiB storage
- 50,000 document reads/day
- 20,000 document writes/day
- 20,000 document deletes/day

**Paid Tier (Blaze Plan):**

- Pay as you go
- $0.18/GB stored
- $0.06 per 100,000 reads
- $0.18 per 100,000 writes
- $0.02 per 100,000 deletes

## Troubleshooting

### Error: "Failed to initialize Firebase"

- Check that FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY are set correctly
- Ensure the private key includes `\n` characters and is properly formatted
- Verify the service account JSON was downloaded from the correct project

### Error: "Permission denied"

- Check Firestore security rules
- Ensure the service account has proper permissions

### Error: "Collection not found"

- Firestore creates collections automatically when first document is added
- No need to manually create collections

### Slow queries

- Create appropriate indexes in Firebase Console
- Indexes are required for compound queries

## migration from MongoDB

If you're migrating existing MongoDB data:

1. Export data from MongoDB:

```bash
mongoexport --db story_platform --collection users --out users.json
mongoexport --db story_platform --collection stories --out stories.json
mongoexport --db story_platform --collection suggestions --out suggestions.json
```

2. Use Firebase Admin SDK or a migration script to import data
3. Update `_id` fields to match Firestore document IDs
4. Update references between documents

## Additional Resources

- [Firestore Documentation](https://firebase.google.com/docs/firestore)
- [Firebase Admin SDK](https://firebase.google.com/docs/admin/setup)
- [Firestore Pricing](https://firebase.google.com/pricing)
- [Firestore Best Practices](https://firebase.google.com/docs/firestore/best-practices)

## Need Help?

- Check Firestore logs in Firebase Console
- Enable debug logging: Set `NODE_ENV=development`
- Review backend console output for Firebase connection status
