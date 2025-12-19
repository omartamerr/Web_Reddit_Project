# Cloudinary Migration Complete ✅

## Summary
All user-uploaded images now use Cloudinary instead of local file storage.

## Changes Made

### Backend
1. ✅ **Removed local upload system**
   - Deleted `backend/middleware/uploadMiddleware.js` (old multer diskStorage)
   - Removed static file serving from `backend/index.js`
   - Removed uploads directory creation from Dockerfile

2. ✅ **Added Cloudinary**
   - Installed `cloudinary` and `multer-storage-cloudinary`
   - Created `backend/config/cloudinary.js` for configuration
   - Created `backend/middleware/cloudinaryUpload.js` with transformations:
     - Posts: max width 1600, format auto, quality auto
     - Avatars: 512x512 square crop with face detection
     - Community icons: 512x512 square crop
     - Community banners: 1600x400 crop fill

3. ✅ **Updated routes**
   - New endpoints in `backend/routes/uploadRoutes.js`:
     - `POST /api/uploads/post-image`
     - `POST /api/uploads/avatar`
     - `POST /api/uploads/community-icon`
     - `POST /api/uploads/community-banner`
   - All routes return: `{ url, publicId, width, height, format }`

4. ✅ **Updated MongoDB schemas**
   - `Post.image`: Changed from `String` to `{ url: String, publicId: String }`
   - `User.avatar`: Changed from `String` to `{ url: String, publicId: String }`
   - `Community.icon`: Changed from `String` to `{ url: String, publicId: String }`
   - `Community.banner`: Changed from `String` to `{ url: String, publicId: String }`

5. ✅ **Updated controllers**
   - `postController.js`: Now uses `post.image.url` instead of `post.imageUrl`
   - `communityController.js`: Handles Cloudinary image objects

### Frontend
1. ✅ **Updated upload service**
   - `frontend/src/services/uploadAPI.js`:
     - `uploadPostImage()` - for post images
     - `uploadAvatar()` - for user avatars
     - `uploadCommunityIcon()` - for community icons
     - `uploadCommunityBanner()` - for community banners
   - All return Cloudinary URLs directly

2. ✅ **Updated components**
   - `CommunityHeader.jsx`: Uses `community.icon?.url` and `community.banner?.url`
   - `CreateCommunityPage.jsx`: Uploads to Cloudinary and stores objects
   - `ImageUpload.jsx`: Uses `uploadPostImage()` for posts
   - `RightSidebar.jsx`: Uses `community.icon?.url`

3. ✅ **Static assets unchanged**
   - UI icons/logos in `frontend/src/assets/images/` remain bundled by Vite
   - No changes to static asset handling

### Docker
1. ✅ **Removed upload volumes**
   - Removed `./backend/uploads:/app/uploads` from `docker-compose.yml`
   - Removed uploads directory creation from `backend/Dockerfile`

### Environment Variables
1. ✅ **Added Cloudinary config**
   - Created `backend/.env.example` with:
     - `CLOUDINARY_CLOUD_NAME`
     - `CLOUDINARY_API_KEY`
     - `CLOUDINARY_API_SECRET`

## Setup Instructions

1. **Install dependencies** (already done):
   ```bash
   cd backend
   npm install cloudinary multer-storage-cloudinary
   ```

2. **Add Cloudinary credentials to `backend/.env`**:
   ```env
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```

3. **Restart backend server**:
   ```bash
   npm run dev
   ```

## API Usage

### Upload Post Image
```javascript
const formData = new FormData();
formData.append('image', file);

const response = await API.post('/uploads/post-image', formData);
// Returns: { url, publicId, width, height, format }
```

### Create Post with Image
```javascript
// 1. Upload image first
const imageData = await uploadPostImage(file);

// 2. Create post with image object
await postsAPI.create({
  title: 'My Post',
  content: 'Post content',
  community: 'communityname',
  image: {
    url: imageData.url,
    publicId: imageData.publicId
  }
});
```

## Notes
- All images are stored in Cloudinary folders: `reddit-clone/posts`, `reddit-clone/avatars`, `reddit-clone/communities`
- Images are automatically optimized (format auto, quality auto)
- File size limit: 5MB
- Allowed formats: jpeg, jpg, png, gif, webp
- Old local upload system completely removed
- No dependency on local filesystem for user uploads

