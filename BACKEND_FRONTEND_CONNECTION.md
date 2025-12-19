# Backend-Frontend Connection Guide

## Overview
The frontend is now connected to the backend API. All API calls are centralized through the `api.js` service file.

## Backend API Endpoints

### Authentication
- `POST /api/users/register` - Register a new user
- `POST /api/users/login` - Login user

### Communities
- `GET /api/communities` - Get all communities (Public)
- `POST /api/communities` - Create a community (Protected)

### Posts
- `GET /api/posts` - Get all posts (Public)
  - Query params: `sort` (new/hot/best), `limit`, `community`
- `GET /api/posts/:id` - Get a single post (Public)
- `POST /api/posts` - Create a post (Protected)
- `PUT /api/posts/:id/upvote` - Upvote a post (Protected)
- `PUT /api/posts/:id/downvote` - Downvote a post (Protected)

## Frontend API Service

All API calls are made through `frontend/src/services/api.js`:

```javascript
import { authAPI, communitiesAPI, postsAPI } from '../services/api';

// Authentication
await authAPI.register({ username, email, password });
await authAPI.login({ email, password });

// Communities
await communitiesAPI.getAll();
await communitiesAPI.create({ name, description });

// Posts
await postsAPI.getAll({ sort: 'new', limit: 25 });
await postsAPI.getById(id);
await postsAPI.create({ title, content, community });
await postsAPI.upvote(id);
await postsAPI.downvote(id);
```

## Environment Variables

Create a `.env` file in the `frontend` directory:

```
VITE_API_URL=http://localhost:5000/api
```

The backend uses `.env` in the `backend` directory (already configured):
```
MONGO_URI=your_mongodb_connection_string
PORT=5000
JWT_SECRET=your_jwt_secret
```

## Authentication

- User tokens are stored in `localStorage` under the key `'user'`
- The API service automatically adds the token to all requests via axios interceptors
- Token format: `Bearer <token>`

## Data Flow

1. **HomePage**: Fetches posts with `sort: 'new'`
2. **PopularPage**: Fetches posts with `sort: 'best'` and trending posts
3. **RightSidebar**: Fetches popular communities
4. **PostCard**: Handles upvote/downvote actions and displays post data
5. **LoginPage/RegisterPage**: Handle authentication

## Running the Application

1. **Backend**: 
   ```bash
   cd backend
   npm run dev
   ```

2. **Frontend**:
   ```bash
   cd frontend
   npm run dev
   ```

Both servers should be running simultaneously for the full application to work.

