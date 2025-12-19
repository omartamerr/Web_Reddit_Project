# Troubleshooting: "Failed to load posts" Error

## Common Causes and Solutions

### 1. Backend Server Not Running
**Problem**: The frontend cannot connect to the backend API.

**Solution**:
```bash
# Navigate to backend directory
cd backend

# Start the backend server
npm run dev
```

You should see: `Server started on port 5000`

### 2. Database Connection Issue
**Problem**: MongoDB is not connected or the connection string is incorrect.

**Solution**:
- Check your `backend/.env` file has the correct `MONGO_URI`
- Make sure MongoDB is running (if using local MongoDB)
- Verify the connection string format: `mongodb://localhost:27017/reddit-clone` or your MongoDB Atlas connection string

### 3. CORS Issues
**Problem**: Browser blocking requests due to CORS policy.

**Solution**: 
- The backend already has CORS enabled with `app.use(cors())`
- If issues persist, check that the backend is running on `http://localhost:5000`

### 4. No Posts in Database
**Problem**: The API is working but there are no posts in the database.

**Solution**: 
- This is normal for a new database
- The frontend will show "No posts found. Create a post to get started!"
- You can create posts through the API or add sample data

### 5. Wrong API URL
**Problem**: Frontend is trying to connect to the wrong URL.

**Solution**:
- Check `frontend/src/services/api.js` - it defaults to `http://localhost:5000/api`
- Create a `frontend/.env` file with: `VITE_API_URL=http://localhost:5000/api`
- Restart the frontend dev server after creating `.env`

## Testing the Connection

### Test Backend Directly
Open your browser and go to: `http://localhost:5000`

You should see: `API is running...`

### Test Posts Endpoint
Go to: `http://localhost:5000/api/posts`

You should see: `[]` (empty array) or an array of posts

### Check Browser Console
Open browser DevTools (F12) and check the Console tab for detailed error messages.

## Quick Checklist

- [ ] Backend server is running (`npm run dev` in backend folder)
- [ ] MongoDB is connected (check backend terminal for connection message)
- [ ] Frontend server is running (`npm run dev` in frontend folder)
- [ ] Backend is accessible at `http://localhost:5000`
- [ ] No firewall blocking port 5000
- [ ] Check browser console for specific error messages

