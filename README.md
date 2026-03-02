# Story Platform - A Collaborative Story Writing Social Platform

A modern web application where users can write, share, and branch stories in a collaborative environment. Create your own narratives or continue from existing stories through an innovative branching system.

## ✨ Features

### Core Features

- **User Authentication**: Secure signup/login with JWT authentication
- **Story Creation**: Write and publish stories with rich formatting options
- **Multiple Visibility Modes**: Public, private, or friends-only stories
- **Story Branching**: Create alternative continuations without affecting the original story
- **Suggestion System**: Get feedback and suggestions from the community
- **Like & View Tracking**: Engagement metrics for stories
- **Genre Categorization**: Organize stories by genre
- **Search & Filter**: Find stories by keywords, genre, or author
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile

### User Features

- Personal dashboard with story management
- Profile customization with bio and avatar
- Track your published stories and drafts
- View story branches in a tree structure

## 🛠️ Tech Stack

### Backend

- **Node.js** & **Express.js**: Server framework
- **Firebase Firestore**: Cloud NoSQL database
- **JWT**: Authentication
- **bcryptjs**: Password hashing
- **express-validator**: Input validation

### Frontend

- **React 18**: UI library
- **React Router**: Navigation
- **Axios**: HTTP client
- **React Icons**: Icon library
- **React Toastify**: Notifications
- **Vite**: Build tool

## 📋 Prerequisites

Before running this application, make sure you have:

- Node.js (v16 or higher)
- Firebase account (free tier available)
- npm or yarn package manager

## 🚀 Installation & Setup

### 1. Clone or navigate to the project directory

```bash
cd story_app
```

### 2. Install dependencies

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
cd ..
```

### 3. Set Up Firebase Firestore

**For detailed Firebase setup instructions, see [FIREBASE_SETUP.md](FIREBASE_SETUP.md)**

Quick steps:

1. Create a Firebase project at https://console.firebase.google.com/
2. Enable Firestore Database
3. Generate a service account key (Project Settings > Service Accounts)
4. Download the JSON credentials file

### 4. Configure Environment Variables

Create a `.env` file in the `backend` directory:

```env
PORT=5000
JWT_SECRET=your_secure_jwt_secret_key_change_this
NODE_ENV=development

# Firebase Configuration
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour private key here\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
```

**Important**:

- Change the `JWT_SECRET` to a secure random string
- Copy the credentials from your Firebase service account JSON file
- Keep the private key formatting with `\n` characters

### 5. Run the Application

#### Option 1: Run both frontend and backend concurrently (Recommended)

```bash
npm run dev
```

This will start:

- Backend server on http://localhost:5000
- Frontend development server on http://localhost:3000

#### Option 2: Run separately

**Terminal 1 - Backend:**

```bash
npm run server
```

**Terminal 2 - Frontend:**

```bash
npm run client
```

## 📱 Usage

### Getting Started

1. **Register an Account**
   - Navigate to http://localhost:3000
   - Click "Sign Up" and create your account
   - You'll be automatically logged in after registration

2. **Create Your First Story**
   - Click "Write Story" button
   - Fill in the title, content, genre, and other details
   - Choose visibility mode (public, private, friends-only)
   - Click "Publish Story" or "Save as Draft"

3. **Explore Stories**
   - Browse public stories on the home page
   - Use search bar to find specific stories
   - Filter by genre

4. **Branch a Story**
   - Open any public story
   - Click "Create Branch" button
   - Write your own continuation
   - Your branch won't affect the original story

5. **Add Suggestions**
   - View any story
   - Click "Add Suggestion"
   - Choose suggestion type (improvement, plot, character, grammar, general)
   - Submit your feedback

6. **Manage Your Stories**
   - Go to Dashboard to see all your stories
   - Edit or delete your stories
   - See engagement metrics (likes, views, branches)

## 🔑 API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)
- `PUT /api/auth/profile` - Update profile (protected)

### Stories

- `GET /api/stories` - Get all public stories (paginated)
- `GET /api/stories/:id` - Get specific story
- `POST /api/stories` - Create new story (protected)
- `PUT /api/stories/:id` - Update story (protected)
- `DELETE /api/stories/:id` - Delete story (protected)
- `POST /api/stories/:id/like` - Like/unlike story (protected)
- `GET /api/stories/user/:userId` - Get user's stories

### Branches

- `POST /api/branches/:storyId` - Create branch (protected)
- `GET /api/branches/:storyId` - Get all branches of a story
- `GET /api/branches/:storyId/tree` - Get story tree

### Suggestions

- `GET /api/suggestions/:storyId` - Get suggestions for a story
- `POST /api/suggestions/:storyId` - Create suggestion (protected)
- `POST /api/suggestions/:suggestionId/reply` - Reply to suggestion (protected)
- `POST /api/suggestions/:suggestionId/like` - Like suggestion (protected)
- `PUT /api/suggestions/:suggestionId/resolve` - Mark as resolved (protected)
- `DELETE /api/suggestions/:suggestionId` - Delete suggestion (protected)

## 📁 Project Structure

```
story_app/
├── backend/
│   ├── models/           # Database models
│   │   ├── User.js
│   │   ├── Story.js
│   │   └── Suggestion.js
│   ├── routes/           # API routes
│   │   ├── auth.js
│   │   ├── stories.js
│   │   ├── branches.js
│   │   └── suggestions.js
│   ├── middleware/       # Custom middleware
│   │   └── auth.js
│   ├── .env             # Environment variables
│   ├── server.js        # Entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── pages/        # Page components
│   │   ├── context/      # React context
│   │   ├── utils/        # Utility functions
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── package.json          # Root package.json
```

## 🎨 Key Features Explained

### Story Branching System

The branching system allows users to create alternative continuations of existing stories. When a user creates a branch:

- The original story remains unchanged
- The branch references the parent story
- The parent story displays all its branches
- Users can navigate between parent and branch stories
- Each branch can have its own branches, creating a tree structure

### Suggestion System

Users can provide feedback on stories through suggestions:

- **Types**: Improvement, Plot, Character, Grammar, General
- **Interactions**: Like suggestions, reply to them
- **Resolution**: Story authors can mark suggestions as resolved

### Visibility Modes

- **Public**: Anyone can view and branch the story
- **Private**: Only the author can see the story
- **Friends-only**: Only friends can view (can be extended with friend system)

## 🔒 Security Features

- Password hashing with bcryptjs
- JWT token authentication
- Protected API routes
- Input validation with express-validator
- CORS configuration
- Environment variable protection

## 🚧 Future Enhancements

- [ ] Rich text editor for story writing
- [ ] Image upload for cover images and avatars
- [ ] Friend/Follow system
- [ ] Notifications system
- [ ] Story collaboration (multiple authors)
- [ ] Story rating system
- [ ] Advanced search with tags
- [ ] Export stories (PDF, EPUB)
- [ ] Social sharing
- [ ] Story templates
- [ ] Writing contests
- [ ] Analytics dashboard

## 🐛 Troubleshooting

### MongoDB Connection Issues

- Ensure MongoDB is running
- Check if the connection string in `.env` is correct
- For Atlas, check IP whitelist settings

### Port Already in Use

- Change the PORT in `backend/.env`
- Update proxy in `frontend/vite.config.js`

### Dependencies Issues

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Feel free to:

- Report bugs
- Suggest new features
- Submit pull requests

## 👨‍💻 Development

To contribute to this project:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📧 Support

For support, please open an issue in the GitHub repository.

---

**Happy Story Writing! ✍️📚**
