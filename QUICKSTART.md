# Story Platform - Quick Start Guide

## Prerequisites

- Node.js (v16+)
- MongoDB (local or Atlas)

## Quick Installation

### 1. Install Dependencies

```bash
npm install
cd backend && npm install
cd ../frontend && npm install
cd ..
```

### 2. Configure Backend

Create `backend/.env`:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/story_platform
JWT_SECRET=change_this_to_a_secure_random_string
NODE_ENV=development
```

### 3. Start MongoDB

```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
```

### 4. Run Application

```bash
# Start both frontend and backend
npm run dev
```

Visit http://localhost:3000

## First Steps

1. **Register Account**: Click "Sign Up" on the homepage
2. **Create Story**: Click "Write Story" after logging in
3. **Explore**: Browse stories on the home page
4. **Branch**: Click "Create Branch" on any public story
5. **Suggest**: Add suggestions to help improve stories

## Troubleshooting

**MongoDB not connecting?**

- Check if MongoDB is running
- Verify connection string in `.env`

**Port already in use?**

- Change PORT in `backend/.env`
- Update proxy in `frontend/vite.config.js`

**Dependencies error?**

```bash
rm -rf node_modules package-lock.json
npm install
```

## Project Structure

- `backend/` - Express API server
- `frontend/` - React application
- `backend/models/` - Database schemas
- `backend/routes/` - API endpoints
- `frontend/src/pages/` - Main pages
- `frontend/src/components/` - Reusable components

## Key Features

✅ User authentication
✅ Story creation & editing
✅ Story branching system
✅ Suggestion & feedback
✅ Search & filter
✅ Multiple visibility modes
✅ Like & view tracking

## API Endpoints

### Auth

- POST `/api/auth/register` - Register
- POST `/api/auth/login` - Login
- GET `/api/auth/me` - Current user

### Stories

- GET `/api/stories` - List stories
- GET `/api/stories/:id` - Get story
- POST `/api/stories` - Create story
- PUT `/api/stories/:id` - Update story
- DELETE `/api/stories/:id` - Delete story

### Branches

- POST `/api/branches/:storyId` - Create branch
- GET `/api/branches/:storyId` - List branches

### Suggestions

- POST `/api/suggestions/:storyId` - Add suggestion
- GET `/api/suggestions/:storyId` - List suggestions

For detailed documentation, see README.md
