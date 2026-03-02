const admin = require("firebase-admin");
const dotenv = require("dotenv");

dotenv.config();

// Initialize Firebase Admin SDK
const initializeFirebase = () => {
  try {
    // Parse the private key (handle escaped newlines and possible JSON wrapping)
    let privateKey = process.env.FIREBASE_PRIVATE_KEY;
    if (privateKey) {
      // If the value is JSON-quoted (starts with "), parse it
      if (privateKey.startsWith('"')) {
        try {
          privateKey = JSON.parse(privateKey);
        } catch (e) {
          // not valid JSON, continue
        }
      }
      // Replace literal \n with actual newlines
      privateKey = privateKey.replace(/\\n/g, "\n");
    }

    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        privateKey: privateKey,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      }),
      storageBucket: `${process.env.FIREBASE_PROJECT_ID}.appspot.com`,
    });

    console.log("✓ Firebase initialized successfully");
  } catch (error) {
    console.error("Firebase initialization error:", error.message);
    console.log(
      "ENV check - PROJECT_ID:",
      !!process.env.FIREBASE_PROJECT_ID,
      "CLIENT_EMAIL:",
      !!process.env.FIREBASE_CLIENT_EMAIL,
      "PRIVATE_KEY set:",
      !!process.env.FIREBASE_PRIVATE_KEY,
      "PRIVATE_KEY length:",
      process.env.FIREBASE_PRIVATE_KEY?.length || 0,
    );
  }
};

// Get Firestore instance
const getFirestore = () => admin.firestore();

// Get Auth instance
const getAuth = () => admin.auth();

// Get Storage instance
const getStorage = () => admin.storage();

module.exports = {
  initializeFirebase,
  getFirestore,
  getAuth,
  getStorage,
  admin,
};
