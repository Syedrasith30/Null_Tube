# NullTube Frontend - Architecture & Data Flow

## 🏗️ Application Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     NullTube Frontend                        │
│                   (React + Vite + Tailwind)                 │
└─────────────────────────────────────────────────────────────┘

                              │
                              ▼
        ┌───────────────────────────────────────┐
        │        React Router (v6)               │
        │     ┌─────────────────────────────┐   │
        │     │ Routes Configuration        │   │
        │     ├─ / (Home)                   │   │
        │     ├─ /register                  │   │
        │     ├─ /login                     │   │
        │     ├─ /profile (Protected)       │   │
        │     ├─ /watch/:videoId (Protected)│   │
        │     └─ /playlists (Protected)     │   │
        └─────────────────────────────────────┘
                              │
                              ▼
        ┌───────────────────────────────────────┐
        │      ProtectedRoute Component         │
        │   (Checks localStorage for token)     │
        └─────────────────────────────────────┘
                              │
                              ▼
        ┌───────────────────────────────────────┐
        │          Page Components              │
        │  (Home, Profile, WatchVideo, etc)     │
        └─────────────────────────────────────┘
                              │
                              ▼
        ┌───────────────────────────────────────┐
        │      API Service (api.js)             │
        │   ┌─────────────────────────────────┐ │
        │   │ Axios Instance                  │ │
        │   │ ├─ Request Interceptor (JWT)    │ │
        │   │ └─ Response Interceptor (Error) │ │
        │   └─────────────────────────────────┘ │
        │   ┌─────────────────────────────────┐ │
        │   │ API Methods (25+)               │ │
        │   │ ├─ userAPI (5)                  │ │
        │   │ ├─ videoAPI (6)                 │ │
        │   │ ├─ commentAPI (4)               │ │
        │   │ ├─ likeAPI (4)                  │ │
        │   │ ├─ playlistAPI (7)              │ │
        │   │ └─ subscriptionAPI (3)          │ │
        │   └─────────────────────────────────┘ │
        └─────────────────────────────────────┘
                              │
                              ▼
        ┌───────────────────────────────────────┐
        │     NullTube Backend API              │
        │  http://localhost:8000/api/v1         │
        │                                       │
        │  ├─ User Routes (5 endpoints)         │
        │  ├─ Video Routes (6 endpoints)        │
        │  ├─ Comment Routes (4 endpoints)      │
        │  ├─ Like Routes (4 endpoints)         │
        │  ├─ Playlist Routes (7 endpoints)     │
        │  └─ Subscription Routes (3 endpoints) │
        └─────────────────────────────────────┘
                              │
                              ▼
        ┌───────────────────────────────────────┐
        │         MongoDB Database              │
        │    (User, Video, Comment, etc)        │
        └─────────────────────────────────────┘
```

---

## 🔄 Authentication Flow

```
User Registration/Login
│
├─ User fills form (Register/Login page)
│
├─ Form submission to userAPI.register() or userAPI.login()
│
├─ API call sent to backend (POST /users/register or /users/login)
│
├─ Backend validates and returns:
│  ├─ User object
│  ├─ accessToken (JWT)
│  └─ refreshToken
│
├─ Frontend stores in localStorage:
│  ├─ localStorage.setItem('user', JSON.stringify(user))
│  ├─ localStorage.setItem('accessToken', token)
│  └─ localStorage.setItem('refreshToken', refreshToken)
│
├─ Axios interceptor adds header to all requests:
│  └─ Authorization: Bearer {accessToken}
│
└─ Auto-redirect to protected pages (Profile, WatchVideo, Playlists)

Protected Route Check
│
├─ User navigates to protected route
│
├─ ProtectedRoute component checks:
│  └─ localStorage.getItem('accessToken')
│
├─ If token exists → render page
│
└─ If no token → redirect to /login
```

---

## 📊 Data Flow - Video Publishing Example

```
User publishes video:

1. User fills video form (Profile.jsx)
   ├─ Title: "My Awesome Video"
   ├─ Description: "Video description"
   ├─ Video File: selected_file.mp4
   └─ Thumbnail: selected_thumbnail.jpg

2. Form submission → videoAPI.publishVideo(data)

3. API creates FormData and sends:
   POST http://localhost:8000/api/v1/videos/publishVideo
   
   Headers:
   ├─ Authorization: Bearer {jwt_token}
   └─ Content-Type: multipart/form-data
   
   Body:
   ├─ title: "My Awesome Video"
   ├─ description: "Video description"
   ├─ videoFile: File
   └─ thumbnail: File

4. Backend processes:
   ├─ Uploads files to Cloudinary
   ├─ Gets returned URLs
   ├─ Creates Video document in MongoDB
   └─ Returns video object with URLs

5. Frontend response handling:
   ├─ Shows success message
   ├─ Closes modal
   ├─ Refreshes video list
   └─ Updates UI

Result: Video now visible on Home page ✅
```

---

## 🎨 Component Hierarchy

```
App.jsx (Root)
│
├─ Router Setup
│
└─ Routes
    │
    ├─ Public Routes
    │  ├─ / → Home.jsx
    │  ├─ /login → Login.jsx
    │  └─ /register → Register.jsx
    │
    └─ Protected Routes (via ProtectedRoute.jsx)
       ├─ /profile → Profile.jsx
       │   ├─ PublishModal
       │   ├─ UpdateModal
       │   ├─ GetVideoByIdModal
       │   └─ VideoGrid
       │
       ├─ /watch/:videoId → WatchVideo.jsx
       │   ├─ VideoPlayer
       │   ├─ VideoInfo
       │   ├─ LikeButton
       │   ├─ PlaylistSelector
       │   └─ CommentSection
       │
       └─ /playlists → Playlists.jsx
           ├─ CreatePlaylistModal
           ├─ EditPlaylistModal
           ├─ PlaylistGrid
           └─ PlaylistVideosModal
```

---

## 🔐 State Management

```
User State (localStorage)
├─ user: {
│   ├─ _id
│   ├─ username
│   ├─ email
│   ├─ fullName
│   ├─ avatar (URL)
│   └─ coverImage (URL)
│  }
├─ accessToken (JWT)
└─ refreshToken

Component State (React Hooks)
├─ Form states (useState)
│   ├─ formData: {title, description, videoFile, thumbnail}
│   └─ credentials: {username, password}
│
├─ Data states (useState)
│   ├─ videos: []
│   ├─ comments: []
│   ├─ playlists: []
│   └─ selectedVideo: {}
│
└─ UI states (useState)
    ├─ loading: boolean
    ├─ error: string
    ├─ success: string
    ├─ showModal: boolean
    └─ page: number
```

---

## 🔄 API Call Pattern

```
All API calls follow this pattern:

try {
    // 1. Set loading state
    setLoading(true);
    setError('');
    setSuccess('');
    
    // 2. Call API method from api.js
    const response = await videoAPI.publishVideo(formData);
    
    // 3. Check success flag
    if (response.data.success) {
        
        // 4. Process data
        setSuccess('Video published!');
        setVideos([...videos, response.data.data]);
        
        // 5. Update UI
        setShowModal(false);
        setFormData({...initial});
    }
    
} catch (error) {
    
    // 6. Handle errors
    setError(error.response?.data?.message || 'Error message');
    
} finally {
    
    // 7. Clear loading state
    setLoading(false);
}
```

---

## 📡 Axios Interceptor Configuration

```
Request Interceptor:
└─ Before sending request
   └─ Get token from localStorage
   └─ Add to header: Authorization: Bearer {token}
   └─ Send request to backend

Response Interceptor:
├─ Success response (2xx)
│   └─ Return response data
│
└─ Error response
    ├─ Check if 401 (Unauthorized)
    │   ├─ Remove tokens from localStorage
    │   ├─ Redirect to /login
    │   └─ Show "Session expired" message
    │
    └─ Other errors
        └─ Reject with error for component to handle
```

---

## 🗂️ File Organization

```
src/
│
├─ pages/ (6 files - User-facing screens)
│  ├─ Home.jsx - Browse/search videos
│  ├─ Login.jsx - Authentication
│  ├─ Register.jsx - New accounts
│  ├─ Profile.jsx - User profile + video ops
│  ├─ WatchVideo.jsx - Video player + comments
│  └─ Playlists.jsx - Playlist management
│
├─ components/ (Reusable components)
│  └─ ProtectedRoute.jsx - Auth guard
│
├─ services/ (Business logic)
│  └─ api.js - Axios instance + all API methods
│
├─ App.jsx (Router setup)
├─ main.jsx (Entry point)
├─ App.css (Global styles)
└─ index.css (Tailwind import)
```

---

## 🎨 Tailwind CSS Usage Pattern

```
<div className="flex items-center justify-between p-4 bg-white rounded-lg shadow-lg hover:shadow-xl transition">
│                                                      └─ Interactive states
│                                                  └─ Smooth animations
│                                              └─ Professional shadows
│                                          └─ Border radius
│                                      └─ Padding
│                                  └─ Flexbox alignment
└─ Display property

Classes used:
├─ Layout: flex, grid, block, inline-block
├─ Spacing: p-4, m-2, gap-3, px-4, py-2
├─ Colors: bg-blue-600, text-white, text-gray-600
├─ Sizing: w-full, h-12, max-w-md, min-h-screen
├─ Typography: text-lg, font-bold, font-semibold
├─ States: hover:bg-blue-700, focus:ring-2, disabled:opacity-50
├─ Responsive: md:grid-cols-2, lg:grid-cols-3
└─ Effects: shadow-lg, rounded-lg, transition, opacity-50
```

---

## 🔄 Form Submission Flow

```
1. User fills form
2. onClick/onSubmit → handleSubmit()
3. e.preventDefault() (stop page reload)
4. Form validation (client-side)
5. setLoading(true) (disable submit)
6. API call (videoAPI.publishVideo(), etc)
7. Response:
   ├─ Success:
   │  ├─ setSuccess() → show green alert
   │  ├─ Update state with new data
   │  ├─ Clear form fields
   │  ├─ Close modal
   │  └─ Refresh UI
   │
   └─ Error:
       ├─ setError() → show red alert
       ├─ Keep form data
       └─ Keep modal open
8. setLoading(false) (enable submit)
```

---

## 🎯 State Update Pattern

```
Form Data Management:
├─ useState for form inputs
├─ onChange handler updates state piece by piece
└─ onSubmit sends entire form object

Video List Management:
├─ Fetch videos with videoAPI.getAllVideos()
├─ setVideos(response.data)
├─ User action triggers API call
├─ Update local state with result
└─ UI re-renders automatically

Modal Management:
├─ showPublishModal: boolean
├─ onClick → setShowPublishModal(true)
├─ Form submission:
│   ├─ Call API
│   ├─ If success → setShowPublishModal(false)
│   └─ Clear form data
└─ Close button → setShowPublishModal(false)
```

---

## 🚀 Performance Optimization

```
1. Code Splitting (Built-in with Vite)
   └─ Each route loaded on-demand

2. Image Optimization
   ├─ Cloudinary URLs (optimized CDN)
   └─ Thumbnail previews at smaller sizes

3. API Pagination
   ├─ Videos: limit=10 per page
   ├─ Comments: limit=10 per page
   └─ Prevents loading entire dataset

4. Lazy Loading
   ├─ Video player loads on demand
   ├─ Images load as needed
   └─ Comments loaded per page

5. Caching
   ├─ Browser cache for static assets
   ├─ localStorage for user/tokens
   └─ API responses used directly

6. Bundle Size
   └─ ~302KB total (93KB gzipped)
```

---

## 🔒 Security Measures

```
1. Authentication
   └─ JWT token-based (backend verified)

2. Protected Routes
   └─ ProtectedRoute checks for token

3. Token Management
   ├─ Stored in localStorage
   ├─ Sent in Authorization header
   └─ Auto-cleared on logout

4. Error Handling
   ├─ 401 → Auto-redirect to login
   ├─ 403 → Show permission error
   └─ 5xx → Show generic error

5. Input Validation
   ├─ Client-side form validation
   └─ Backend validates again

6. Data Protection
   ├─ Passwords hashed on backend
   ├─ Sensitive data not logged
   └─ HTTPS ready (use in production)
```

---

## 📈 Scalability

```
Easy to Scale:
├─ Add more pages
│   └─ Create in src/pages/
│   └─ Add route in App.jsx
│
├─ Add more API methods
│   └─ Add to api.js
│   └─ Use in components
│
├─ Add more features
│   └─ Create components
│   └─ Add routes
│   └─ Call APIs
│
└─ Improve performance
    ├─ Add caching
    ├─ Optimize images
    ├─ Reduce bundle size
    └─ Implement virtual scrolling
```

---

## 🎓 Learning Flow for Developers

```
1. Start with understanding:
   ├─ /pages structure
   ├─ /components/ProtectedRoute
   └─ /services/api

2. Learn how:
   ├─ Routes work
   ├─ Authentication flows
   ├─ API calls are made
   └─ State management works

3. Modify existing features:
   ├─ Change colors in Tailwind
   ├─ Add form fields
   ├─ Update API calls
   └─ Modify validation

4. Add new features:
   ├─ Create new page in /pages
   ├─ Add API methods if needed
   ├─ Add route in App.jsx
   └─ Test thoroughly
```

---

This architecture is:
- ✅ Scalable
- ✅ Maintainable
- ✅ Well-organized
- ✅ Easy to understand
- ✅ Production-ready
- ✅ Extensible
