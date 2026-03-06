# ColabStro — Collaborative Story Writing Platform

> A social storytelling platform where writers create, branch, and evolve stories together. Write your own narratives, fork existing tales into alternate paths, chat with the community, and earn badges — all in a modern, real-time web experience.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Pages & Routes](#pages--routes)
- [Authentication Flow](#authentication-flow)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Security](#security)
- [License](#license)

---

## Overview

ColabStro is a full-stack web application built for collaborative creative writing. Users can publish stories with a rich-text editor, create branching alternate storylines from any existing story, suggest improvements, and interact through a real-time community chat. The platform features a gamification layer with 15+ unlockable badges, private encrypted stories, Google OAuth, email-based OTP verification, dark/light theming, and more.

---

## Features

### Story Creation & Rich Text Editing

- Full rich-text editor powered by **TipTap** (bold, italic, headings, lists, links, images, code blocks, blockquotes)
- Genre tagging with 15+ genres (Fantasy, Sci-Fi, Romance, Horror, Mystery, etc.)
- Three visibility modes: **Public**, **Private** (AES-256-GCM encrypted), and **Friends-only**
- Save as draft or publish immediately
- Cover image upload via **ImgBB** integration
- View count and like tracking

### Story Branching System

- Fork any public story to create an alternative continuation
- The original story is never modified — branches live independently
- Branches can themselves be branched, forming a **tree structure**
- Navigate the full branch tree visually from any story
- Each branch tracks its own likes, views, and suggestions

### Suggestion & Feedback System

- Leave suggestions on any story with categories: **Improvement**, **Plot**, **Character**, **Grammar**, **General**
- Like and reply to suggestions (threaded discussions)
- Story authors can mark suggestions as **resolved**

### Community Chat

- Real-time community chat room (polling-based)
- Accessible to all authenticated users
- Persistent message history stored in Firestore

### Badge & Achievement System

ColabStro features **15 unlockable badges** to reward engagement:

| Badge              | Requirement                        |
| ------------------ | ---------------------------------- |
| First Story        | Publish your first story           |
| Prolific Writer    | Publish 5 stories                  |
| Master Storyteller | Publish 10 stories                 |
| Branch Creator     | Create your first branch           |
| Branch Master      | Create 5 branches                  |
| First Like         | Receive your first like            |
| Popular Author     | Receive 10 likes                   |
| Viral Story        | Receive 50 likes on a single story |
| Helpful Critic     | Make 5 suggestions                 |
| First Suggestion   | Make your first suggestion         |
| Community Helper   | Make 20 suggestions                |
| Story Explorer     | Read 10 stories                    |
| Bookworm           | Read 50 stories                    |
| Chat Starter       | Send first chat message            |
| Social Butterfly   | Send 50 chat messages              |

Badges appear as animated popups when unlocked, and are displayed on user profiles.

### User Profiles & Dashboard

- Personal dashboard showing all your stories, drafts, likes, and stats
- Public user profiles with bio, avatar, published stories, and earned badges
- Profile customization (username, bio, avatar)
- Account settings with password change and account deletion

### Authentication

- **Email + Password** registration with **6-digit OTP email verification** (via Gmail SMTP / Nodemailer)
- **Google OAuth** (one-click sign-in via Firebase Authentication)
- JWT-based session tokens (7-day expiry)
- Unverified accounts are automatically cleaned up on re-registration

### Additional Features

- **Dark / Light theme** toggle (persisted in localStorage)
- **Offline indicator** — detects and displays connectivity status
- **Rate limiting** on the frontend to prevent API abuse
- **Cookie consent** banner
- **Legal pages** — Privacy Policy and Terms of Service
- **Profanity filter** on user-generated content
- **Responsive design** — mobile, tablet, and desktop
- **Error boundaries** for graceful crash recovery
- Custom **404 Not Found** page

---

## Tech Stack

| Layer                  | Technology                                                               |
| ---------------------- | ------------------------------------------------------------------------ |
| **Frontend**           | React 18, Vite 7, React Router v6                                        |
| **Rich Text Editor**   | TipTap (with StarterKit, Image, Link, Underline, Placeholder extensions) |
| **Styling**            | Custom CSS with CSS variables (theme-aware)                              |
| **State Management**   | React Context API (Auth, Theme, Badge contexts)                          |
| **Backend**            | Node.js, Express.js                                                      |
| **Database**           | Firebase Cloud Firestore                                                 |
| **Authentication**     | JWT + bcryptjs (email/password), Firebase Auth (Google OAuth)            |
| **Email Verification** | Nodemailer with Gmail SMTP, 6-digit OTP                                  |
| **Encryption**         | AES-256-GCM (for private story content)                                  |
| **Image Hosting**      | ImgBB API                                                                |
| **Notifications**      | react-toastify                                                           |
| **Icons**              | react-icons (FontAwesome set)                                            |
| **HTML Sanitization**  | DOMPurify                                                                |
| **Build Tool**         | Vite                                                                     |
| **Deployment**         | Firebase Hosting (optional)                                              |

---

## Pages & Routes

| Route               | Page             | Auth Required | Description                                         |
| ------------------- | ---------------- | :-----------: | --------------------------------------------------- |
| `/`                 | Landing          |      No       | Marketing landing page with feature highlights      |
| `/home`             | Home             |      Yes      | Browse all public stories, search & filter by genre |
| `/login`            | Login            |      No       | Email/password login + Google OAuth                 |
| `/register`         | Register         |      No       | Create new account                                  |
| `/verify-email`     | Verify Email     |      No       | Enter 6-digit OTP to verify email                   |
| `/create`           | Create Story     |      Yes      | Write a new story with TipTap editor                |
| `/story/:id`        | Story Detail     |    Partial    | View a story, its branches, and suggestions         |
| `/story/:id/branch` | Create Branch    |      Yes      | Fork an existing story                              |
| `/dashboard`        | Dashboard        |      Yes      | Manage your stories, view stats                     |
| `/profile`          | Profile          |      Yes      | Edit your own profile                               |
| `/user/:id`         | User Profile     |      Yes      | View another user's public profile & badges         |
| `/settings`         | Settings         |      Yes      | Change password, theme, delete account              |
| `/chat`             | Community Chat   |      Yes      | Real-time community chat room                       |
| `/privacy`          | Privacy Policy   |      No       | Privacy policy                                      |
| `/terms`            | Terms of Service |      No       | Terms of service                                    |
| `*`                 | 404 Not Found    |      No       | Custom not-found page                               |

---

## Authentication Flow

### Email Registration

```
1. User fills in username, email, password
2. Backend creates user with emailVerified: false
3. 6-digit OTP is generated and sent to email via Gmail SMTP
4. User enters OTP on the verification page
5. Backend verifies OTP, sets emailVerified: true
6. User receives JWT token and is logged in
```

### Google OAuth

```
1. User clicks "Sign in with Google"
2. Firebase Auth handles the Google popup flow
3. On success, frontend sends Firebase ID token to backend
4. Backend verifies token, creates/finds user in Firestore
5. JWT is issued and user is logged in
```

### OTP Details

- 6-digit numeric code
- Expires after **10 minutes**
- Maximum **5 verification attempts** per OTP
- **60-second cooldown** between resend requests
- Stored in Firestore `emailVerifications` collection

---

## Getting Started

### Prerequisites

- **Node.js** v16 or higher
- **Firebase** account (free Spark plan works)
- **Gmail** account (for sending OTP emails via App Password)
- **ImgBB** account (free, for image uploads — optional)

### 1. Install Dependencies

```bash
# Root (installs concurrently for running both servers)
npm install

# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 2. Set Up Firebase

1. Create a project at [Firebase Console](https://console.firebase.google.com/)
2. Enable **Cloud Firestore** (start in test mode)
3. Enable **Authentication** → Sign-in method → **Google**
4. Go to **Project Settings → Service Accounts** → Generate new private key
5. Copy credentials into your `.env` file (see below)

For detailed instructions, see [FIREBASE_SETUP.md](FIREBASE_SETUP.md).

### 3. Set Up Gmail SMTP

1. Enable **2-Step Verification** on your Google Account
2. Go to [App Passwords](https://myaccount.google.com/apppasswords)
3. Create an app password for "Mail"
4. Copy the 16-character password into `SMTP_PASS`

### 4. Configure Environment Variables

Create a `ColabStro.env` file in the project root (or rename the existing one):

```env
# Server
PORT=5000
JWT_SECRET=your_secure_random_string_here
NODE_ENV=development

# Firebase Admin SDK
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com

# Firebase Client (for frontend Google OAuth)
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef

# Gmail SMTP (for OTP emails)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-char-app-password

# Image Upload (optional)
IMGBB_API_KEY=your-imgbb-api-key

# Encryption
ENCRYPTION_KEY=your-64-char-hex-key
```

### 5. Run the Application

```bash
# Run both frontend and backend concurrently
npm run dev
```

- **Backend**: http://localhost:5000
- **Frontend**: http://localhost:5173 (Vite default)

Or run separately:

```bash
npm run server   # backend only
npm run client   # frontend only
```

---

## Environment Variables

| Variable                            | Required | Description                                   |
| ----------------------------------- | :------: | --------------------------------------------- |
| `PORT`                              |   Yes    | Backend server port (default: 5000)           |
| `JWT_SECRET`                        |   Yes    | Secret key for signing JWT tokens             |
| `NODE_ENV`                          |    No    | `development` or `production`                 |
| `FIREBASE_PROJECT_ID`               |   Yes    | Firebase project ID                           |
| `FIREBASE_PRIVATE_KEY`              |   Yes    | Firebase Admin SDK private key                |
| `FIREBASE_CLIENT_EMAIL`             |   Yes    | Firebase Admin SDK client email               |
| `VITE_FIREBASE_API_KEY`             |   Yes    | Firebase client API key (for Google OAuth)    |
| `VITE_FIREBASE_AUTH_DOMAIN`         |   Yes    | Firebase Auth domain                          |
| `VITE_FIREBASE_PROJECT_ID`          |   Yes    | Firebase project ID (client-side)             |
| `VITE_FIREBASE_STORAGE_BUCKET`      |    No    | Firebase storage bucket                       |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` |    No    | Firebase messaging sender ID                  |
| `VITE_FIREBASE_APP_ID`              |   Yes    | Firebase app ID                               |
| `SMTP_HOST`                         |   Yes    | SMTP server hostname (e.g., `smtp.gmail.com`) |
| `SMTP_PORT`                         |   Yes    | SMTP port (587 for TLS)                       |
| `SMTP_USER`                         |   Yes    | SMTP email address                            |
| `SMTP_PASS`                         |   Yes    | SMTP password or app password                 |
| `IMGBB_API_KEY`                     |    No    | ImgBB API key for image uploads               |
| `ENCRYPTION_KEY`                    |    No    | 64-char hex key for AES-256-GCM encryption    |

---

## Project Structure

```
story_app/
├── backend/
│   ├── server.js                  # Express app entry point
│   ├── package.json
│   ├── firestore.indexes.json     # Firestore index definitions
│   ├── config/
│   │   └── firebase.js            # Firebase Admin SDK initialization
│   ├── middleware/
│   │   └── auth.js                # JWT authentication middleware
│   ├── models/
│   │   ├── User.js                # User model (CRUD, email verification)
│   │   ├── Story.js               # Story model (with encryption support)
│   │   ├── Suggestion.js          # Suggestion model
│   │   └── Badge.js               # Badge definitions & awarding logic
│   ├── routes/
│   │   ├── auth.js                # Auth routes (register, login, OTP, Google)
│   │   ├── stories.js             # Story CRUD routes
│   │   ├── branches.js            # Branching routes
│   │   ├── suggestions.js         # Suggestion routes
│   │   ├── badges.js              # Badge routes
│   │   ├── chat.js                # Community chat routes
│   │   └── upload.js              # Image upload routes (ImgBB)
│   └── utils/
│       ├── emailVerification.js   # OTP generation, storage & sending
│       ├── encryption.js          # AES-256-GCM encrypt/decrypt
│       └── profanityFilter.js     # Content moderation filter
│
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js             # Vite config with API proxy
│   ├── public/                    # Static assets
│   └── src/
│       ├── App.jsx                # Root component with routes
│       ├── main.jsx               # React entry point
│       ├── index.css              # Global styles & CSS variables
│       ├── config/
│       │   └── firebase.js        # Firebase client SDK config
│       ├── context/
│       │   ├── AuthContext.jsx     # Auth state & methods
│       │   ├── ThemeContext.jsx    # Dark/light theme toggle
│       │   └── BadgeContext.jsx    # Badge checking & popup state
│       ├── components/
│       │   ├── Navbar.jsx         # Navigation bar
│       │   ├── Footer.jsx         # Site footer
│       │   ├── StoryCard.jsx      # Story preview card
│       │   ├── StoryEditor.jsx    # TipTap rich text editor wrapper
│       │   ├── ImageUpload.jsx    # Drag-and-drop image upload
│       │   ├── BadgeDisplay.jsx   # Badge grid component
│       │   ├── BadgePopup.jsx     # Animated badge unlock popup
│       │   ├── ConfirmModal.jsx   # Reusable confirmation dialog
│       │   ├── CookieConsent.jsx  # Cookie consent banner
│       │   ├── ErrorBoundary.jsx  # React error boundary
│       │   ├── OfflineIndicator.jsx # Connectivity status
│       │   └── PrivateRoute.jsx   # Auth-guarded route wrapper
│       ├── pages/
│       │   ├── Landing.jsx        # Marketing landing page
│       │   ├── Home.jsx           # Story feed with search/filter
│       │   ├── Login.jsx          # Login form + Google OAuth
│       │   ├── Register.jsx       # Registration form
│       │   ├── VerifyEmail.jsx    # OTP verification (6-digit input)
│       │   ├── CreateStory.jsx    # Story creation page
│       │   ├── StoryDetail.jsx    # Full story view + branches + suggestions
│       │   ├── CreateBranch.jsx   # Branch creation page
│       │   ├── Dashboard.jsx      # User's story management
│       │   ├── Profile.jsx        # Edit own profile
│       │   ├── UserProfile.jsx    # View other user's profile
│       │   ├── Settings.jsx       # Account settings
│       │   ├── CommunityChat.jsx  # Chat room
│       │   ├── PrivacyPolicy.jsx  # Privacy policy page
│       │   ├── TermsOfService.jsx # Terms of service page
│       │   └── NotFound.jsx       # 404 page
│       └── utils/
│           ├── api.js             # Axios instance with auth interceptor
│           └── rateLimit.js       # Client-side rate limiting
│
├── ColabStro.env                  # Environment variables template
├── firebase.json                  # Firebase deployment config
├── firestore.rules                # Firestore security rules
└── package.json                   # Root package (concurrently scripts)
```

---

## API Endpoints

### Authentication

| Method | Endpoint                    | Auth | Description                           |
| ------ | --------------------------- | :--: | ------------------------------------- |
| POST   | `/api/auth/register`        |  No  | Register with email, sends OTP        |
| POST   | `/api/auth/verify-otp`      |  No  | Verify email with 6-digit OTP         |
| POST   | `/api/auth/resend-otp`      |  No  | Resend OTP email                      |
| POST   | `/api/auth/login`           |  No  | Login with email/password             |
| POST   | `/api/auth/google`          |  No  | Google OAuth login                    |
| GET    | `/api/auth/me`              | Yes  | Get current user profile              |
| PUT    | `/api/auth/profile`         | Yes  | Update profile                        |
| PUT    | `/api/auth/change-password` | Yes  | Change password                       |
| DELETE | `/api/auth/delete-account`  | Yes  | Permanently delete account + all data |

### Stories

| Method | Endpoint                    |  Auth   | Description                                 |
| ------ | --------------------------- | :-----: | ------------------------------------------- |
| GET    | `/api/stories`              |   No    | List public stories (paginated, filterable) |
| GET    | `/api/stories/:id`          | Partial | Get story detail                            |
| POST   | `/api/stories`              |   Yes   | Create new story                            |
| PUT    | `/api/stories/:id`          |   Yes   | Update own story                            |
| DELETE | `/api/stories/:id`          |   Yes   | Delete own story                            |
| POST   | `/api/stories/:id/like`     |   Yes   | Toggle like on story                        |
| GET    | `/api/stories/user/:userId` | Partial | Get user's stories                          |

### Branches

| Method | Endpoint                      | Auth | Description             |
| ------ | ----------------------------- | :--: | ----------------------- |
| POST   | `/api/branches/:storyId`      | Yes  | Create a branch         |
| GET    | `/api/branches/:storyId`      |  No  | Get branches of a story |
| GET    | `/api/branches/:storyId/tree` |  No  | Get full branch tree    |

### Suggestions

| Method | Endpoint                       | Auth | Description                 |
| ------ | ------------------------------ | :--: | --------------------------- |
| GET    | `/api/suggestions/:storyId`    |  No  | Get suggestions for a story |
| POST   | `/api/suggestions/:storyId`    | Yes  | Add suggestion              |
| POST   | `/api/suggestions/:id/reply`   | Yes  | Reply to suggestion         |
| POST   | `/api/suggestions/:id/like`    | Yes  | Like suggestion             |
| PUT    | `/api/suggestions/:id/resolve` | Yes  | Mark resolved               |
| DELETE | `/api/suggestions/:id`         | Yes  | Delete suggestion           |

### Badges

| Method | Endpoint            | Auth | Description               |
| ------ | ------------------- | :--: | ------------------------- |
| GET    | `/api/badges`       | Yes  | Get current user's badges |
| GET    | `/api/badges/check` | Yes  | Check & award new badges  |

### Chat

| Method | Endpoint    | Auth | Description       |
| ------ | ----------- | :--: | ----------------- |
| GET    | `/api/chat` | Yes  | Get chat messages |
| POST   | `/api/chat` | Yes  | Send chat message |

### Upload

| Method | Endpoint            | Auth | Description           |
| ------ | ------------------- | :--: | --------------------- |
| POST   | `/api/upload/image` | Yes  | Upload image to ImgBB |

---

## Security

- **Password hashing** — bcryptjs with salt rounds
- **JWT authentication** — 7-day token expiry, HTTP-only considerations
- **Email verification** — 6-digit OTP with 10-minute expiry and attempt limiting
- **AES-256-GCM encryption** — Private story content is encrypted at rest in Firestore
- **Input validation** — express-validator on all routes
- **HTML sanitization** — DOMPurify on all rendered user content
- **Profanity filter** — Server-side content moderation
- **CORS configuration** — Restricted to allowed origins
- **Rate limiting** — Client-side rate limiter to prevent API abuse
- **Firestore security rules** — Defined in `firestore.rules`
- **Environment variable protection** — Secrets never exposed to client

---

## License

This project is open source and available under the **MIT License**.

---

**Happy Collaborative Writing! ✍️📚**
