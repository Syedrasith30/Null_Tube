# NullTube Frontend - Complete Setup Guide

## 🎉 Project Overview

A complete React + Vite + Tailwind CSS frontend for a YouTube-like video platform. This frontend is fully integrated with the NullTube backend API and includes all features for user authentication, video management, comments, likes, and playlists.

## 📁 Project Structure

```
frontend/
├── src/
│   ├── pages/
│   │   ├── Home.jsx              # Browse and search videos
│   │   ├── Login.jsx             # User login page
│   │   ├── Register.jsx          # User registration page
│   │   ├── Profile.jsx           # User profile with video management
│   │   ├── WatchVideo.jsx        # Video player with comments/likes
│   │   └── Playlists.jsx         # Playlist management
│   ├── components/
│   │   └── ProtectedRoute.jsx    # Route protection with auth
│   ├── services/
│   │   └── api.js                # Axios API service with all endpoints
│   ├── App.jsx                   # Main app with routing
│   ├── App.css                   # Global styles
│   ├── index.css                 # Tailwind CSS import
│   └── main.jsx                  # React entry point
├── tailwind.config.js            # Tailwind configuration
├── postcss.config.js             # PostCSS configuration
├── vite.config.js                # Vite configuration
└── package.json                  # Dependencies
```

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ installed
- Backend running on http://localhost:8000
- MongoDB running for backend

### Installation

1. **Install Dependencies**
```bash
cd frontend
npm install
```

The frontend comes pre-configured with:
- React Router for navigation
- Axios for API requests
- Tailwind CSS for styling
- All necessary dependencies

### Running the Development Server

```bash
npm run dev
```

The frontend will be available at `http://localhost:5173/`

### Building for Production

```bash
npm run build
```

Output will be in the `dist/` folder.

## 🔧 API Configuration

The frontend is pre-configured to communicate with your backend at:
```
http://localhost:8000/api/v1
```

All API endpoints are centralized in `src/services/api.js`:
- User APIs (Register, Login, Logout)
- Video APIs (Publish, Get, Update, Delete, Toggle Status)
- Comment APIs (Add, Get, Update, Delete)
- Like APIs (Toggle Video, Comment, Tweet)
- Playlist APIs (Create, Get, Update, Delete, Add/Remove Videos)
- Subscription APIs (Subscribe, Get Subscribers, Get Channels)

## 📄 Pages & Features

### 1. **Home Page** (`/`)
- Browse all published videos
- Search videos by title
- Sort by creation date or views
- Filter by ascending/descending order
- Pagination support
- Click any video to watch (requires authentication)
- Login/Register buttons for unauthenticated users
- Navigation to Profile and Playlists

### 2. **Register Page** (`/register`)
- Full name input
- Email input
- Username input
- Password input
- Avatar upload (required)
- Cover image upload (optional)
- Automatic redirect to login on success
- Link to login page

**Request Body:**
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "username": "johndoe",
  "password": "password123",
  "avatar": File,
  "coverImage": File (optional)
}
```

### 3. **Login Page** (`/login`)
- Username input (or email)
- Password input
- JWT token saved in localStorage
- Automatic redirect to profile on success
- Link to register page

**Request Body:**
```json
{
  "username": "johndoe",
  "password": "password123"
}
```

### 4. **Profile Page** (`/profile`) - Protected
- Display user information (avatar, username, email)
- Show subscriber count
- **Video Operations:**
  - ✅ **Publish Video** - Upload video file and thumbnail
  - ✅ **Get All Videos** - View all your published videos
  - ✅ **Get Video By ID** - Search for specific video
  - ✅ **Update Video** - Edit title, description, thumbnail
  - ✅ **Toggle Publish Status** - Change video visibility
  - ✅ **Delete Video** - Remove video permanently
- View all your videos in a grid
- Quick actions for each video

**Publish Video Request:**
```json
{
  "title": "My Video",
  "description": "Video description",
  "videoFile": File,
  "thumbnail": File
}
```

**Update Video Request:**
```json
{
  "title": "Updated Title" (optional),
  "description": "Updated description" (optional),
  "thumbnail": File (optional)
}
```

### 5. **Watch Video Page** (`/watch/:videoId`) - Protected
- Video player with controls
- Video title and description
- Channel owner information
- **Like System:**
  - Toggle like/unlike button
  - Display like count
- **Comment System:**
  - Add new comments
  - View all comments with pagination
  - Edit/delete your own comments
  - Display comment author details
- **Playlist Integration:**
  - Dropdown to select playlist
  - Add video to selected playlist
- Share/tweet functionality ready

**Comment Request:**
```json
{
  "content": "This is my comment"
}
```

### 6. **Playlists Page** (`/playlists`) - Protected
- Create new playlists with name and description
- View all your playlists
- Click on playlist to view videos
- **Playlist Operations:**
  - Edit playlist name/description
  - Delete playlist
  - Add videos to playlist
  - Remove videos from playlist
  - View all videos in playlist

**Create Playlist Request:**
```json
{
  "name": "My Playlist",
  "description": "Playlist description"
}
```

## 🔐 Authentication

- JWT token stored in `localStorage` as `accessToken`
- Automatic token refresh on 401 responses
- Protected routes redirect to login if not authenticated
- Logout clears tokens and user data

## 🎨 Styling

- **Tailwind CSS** for all UI components
- Fully responsive design (mobile, tablet, desktop)
- Consistent color scheme (blue, green, red, purple)
- Hover effects and transitions
- Error and success alerts
- Modal dialogs for forms

## 📡 API Integration

### Axios Instance Configuration
```javascript
- Automatic Bearer token injection
- CORS enabled with credentials
- 401 response handling with auto-redirect
- Error interceptors
```

### Example API Calls
```javascript
// Login
const response = await userAPI.login({ 
  username: "user", 
  password: "pass" 
});

// Publish Video
const response = await videoAPI.publishVideo({
  title: "My Video",
  description: "Description",
  videoFile: File,
  thumbnail: File
});

// Add Comment
const response = await commentAPI.addComment(videoId, "Great video!");

// Toggle Like
const response = await likeAPI.toggleVideoLike(videoId);

// Add to Playlist
const response = await playlistAPI.addVideoToPlaylist(playlistId, videoId);
```

## ⚙️ Configuration

### Environment Variables
Modify `API_BASE_URL` in `src/services/api.js` to change backend URL:

```javascript
const API_BASE_URL = 'http://localhost:8000/api/v1';
```

### Tailwind CSS
Customization available in `tailwind.config.js`:
- Colors
- Spacing
- Typography
- Responsive breakpoints

## 🐛 Common Issues & Solutions

### Issue: Backend API not responding
**Solution:** Ensure backend is running on `http://localhost:8000` and CORS is configured correctly.

### Issue: Authentication not working
**Solution:** Clear localStorage and try logging in again. Check network tab in DevTools for API errors.

### Issue: Images not loading
**Solution:** Ensure Cloudinary URLs in backend are accessible and not expired.

## 📚 Additional Features

- **Search Functionality** - Real-time video search across title
- **Pagination** - Handle large video lists efficiently
- **Error Handling** - User-friendly error messages
- **Loading States** - Visual feedback during API calls
- **Form Validation** - Client-side validation for all forms
- **Responsive Design** - Works on all device sizes
- **Session Management** - Persistent login across page refreshes

## 🔄 Data Flow

1. User registers/logs in → JWT stored in localStorage
2. User navigates to protected pages → ProtectedRoute checks token
3. All API requests include Authorization header with JWT
4. On 401 response → Auto-redirect to login
5. User can perform CRUD operations on videos, comments, playlists
6. Real-time updates reflected in UI

## 🚀 Deployment

1. Build the frontend:
```bash
npm run build
```

2. Deploy `dist` folder to:
   - Vercel
   - Netlify
   - AWS S3 + CloudFront
   - Docker container
   - Any static hosting service

3. Update `API_BASE_URL` to production backend URL

## 📞 Support

For issues or questions, check:
- Browser DevTools Console for errors
- Network tab to inspect API requests
- Backend logs for server-side errors

## 📦 Technologies Used

- **React 18** - UI library
- **Vite** - Build tool & dev server
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Tailwind CSS** - Utility-first CSS framework
- **JavaScript (ES6+)** - Modern JavaScript

## ✅ Features Checklist

- [x] User Authentication (Register/Login/Logout)
- [x] User Profile with subscriber count
- [x] Video Publishing with file uploads
- [x] Video Management (Create, Read, Update, Delete)
- [x] Video Search and Filtering
- [x] Video Player with controls
- [x] Comment System (Add, View, Edit, Delete)
- [x] Like System (Toggle likes)
- [x] Playlist Management (Create, Update, Delete)
- [x] Add/Remove Videos from Playlists
- [x] Protected Routes
- [x] Error Handling
- [x] Loading States
- [x] Responsive Design
- [x] Tailwind CSS Styling

---

**Ready to use!** Start the dev server and enjoy building. 🎉
