# NullTube Frontend - Quick Start Guide

## ⚡ 5-Minute Quick Start

### 1️⃣ Start the Frontend (Already Running!)
The frontend is already running on **http://localhost:5173/**

```bash
cd d:\Nulltube\frontend
npm run dev
```

### 2️⃣ Make Sure Backend is Running
Backend should be running on **http://localhost:8000**

```bash
cd d:\Nulltube\backend
npm install
npm run dev
```

### 3️⃣ Open the Application
Navigate to: **http://localhost:5173/**

---

## 🔄 Complete User Flow

### Step 1: Register New Account
1. Go to **http://localhost:5173/register**
2. Fill in:
   - Full Name: `John Doe`
   - Email: `john@example.com`
   - Username: `johndoe`
   - Password: `password123`
   - Avatar: Select an image file (required)
   - Cover Image: Select an image file (optional)
3. Click **Register**
4. You'll be redirected to login page

### Step 2: Login
1. Go to **http://localhost:5173/login**
2. Enter:
   - Username: `johndoe`
   - Password: `password123`
3. Click **Login**
4. You'll be redirected to **Profile Page**

### Step 3: Publish a Video
1. On Profile page, click **📤 Publish Video**
2. Fill in:
   - Title: `My First Video`
   - Description: `This is my first video on NullTube`
   - Video File: Select a .mp4 file (required)
   - Thumbnail: Select a .jpg/.png file (required)
3. Click **Publish**
4. Success! Your video appears in "Your Videos" section

### Step 4: Browse Videos
1. Click **Home** in the navigation
2. See all published videos
3. Use search to find videos by title
4. Sort by newest, most views, or title
5. Click any video to watch (requires login)

### Step 5: Watch Video
1. Click on any video in Home
2. You'll see:
   - Video player with controls
   - Like button (toggle like)
   - Add to Playlist dropdown
   - Comments section
3. **Add Comment:**
   - Type in comment box
   - Click **Post**
4. **Like Video:**
   - Click 👍 button
   - Like count increases

### Step 6: Manage Playlists
1. Click **Playlists** in navigation
2. Click **➕ Create Playlist**
3. Enter name and description
4. Click **Create**
5. Click playlist to view videos
6. Click **Add** to add videos to playlist
7. Click **Remove** to remove videos

### Step 7: Update Your Profile
1. Go to **Profile**
2. Click **📺 Get All Videos** to see all your videos
3. For each video:
   - **Edit**: Click **Edit** to change title, description, thumbnail
   - **Toggle**: Click **Toggle** to publish/unpublish
   - **Delete**: Click **Delete** to remove video
4. Click **🔍 Get Video By ID** to search for specific video

---

## 🎯 Page Navigation

```
Home (/)
├── Unauthenticated:
│   ├── Login
│   └── Register
└── Authenticated:
    ├── Profile (/profile)
    ├── Watch Video (/watch/:videoId)
    └── Playlists (/playlists)
```

---

## 📱 UI Components & Features

### Buttons
- **Blue buttons**: Primary actions (Login, Publish, etc.)
- **Green buttons**: Positive actions (Register, Add)
- **Red buttons**: Destructive actions (Delete, Remove)
- **Yellow buttons**: Toggle actions (Toggle Status)
- **Purple buttons**: Navigation (Profile, Playlists)

### Forms
- All forms have input validation
- File uploads with accept filters
- Error messages displayed in red
- Success messages displayed in green
- Loading state disables submit button

### Modals
- Overlay-based dialogs for forms
- Click outside to close (some have close button)
- Responsive on mobile devices

### Video Cards
- Thumbnail image
- Video duration (bottom right)
- Title and description
- Owner avatar, username, view count
- Unpublished badge (if not published)
- Hover effect scales up card

---

## 🔧 File Structure Reference

```
frontend/
├── src/
│   ├── pages/                    # All page components
│   │   ├── Home.jsx              # Browse/search videos
│   │   ├── Login.jsx             # Authentication
│   │   ├── Register.jsx          # New account creation
│   │   ├── Profile.jsx           # User profile + video ops
│   │   ├── WatchVideo.jsx        # Video player
│   │   └── Playlists.jsx         # Playlist management
│   │
│   ├── components/
│   │   └── ProtectedRoute.jsx    # Auth guard
│   │
│   ├── services/
│   │   └── api.js                # ALL API functions
│   │
│   ├── App.jsx                   # Routes setup
│   ├── App.css                   # Global styles
│   ├── index.css                 # Tailwind import
│   └── main.jsx                  # Entry point
│
├── tailwind.config.js            # CSS config
├── postcss.config.js             # PostCSS config
├── vite.config.js                # Build config
├── package.json                  # Dependencies
├── SETUP.md                       # Detailed setup guide
└── API_REFERENCE.md              # API documentation
```

---

## 🚀 Common Tasks

### Add a New Page
1. Create file in `src/pages/MyPage.jsx`
2. Add route in `src/App.jsx`:
```javascript
<Route path="/mypage" element={<MyPage />} />
```
3. Use `useNavigate()` from react-router-dom to navigate to it

### Make an API Call
```javascript
import { videoAPI } from '../services/api';

const response = await videoAPI.getAllVideos({ page: 1 });
console.log(response.data.data);
```

### Add Tailwind Styling
```javascript
<div className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
  Styled Button
</div>
```

### Check Authentication
```javascript
const user = JSON.parse(localStorage.getItem('user'));
const token = localStorage.getItem('accessToken');
```

### Navigate Programmatically
```javascript
import { useNavigate } from 'react-router-dom';

const navigate = useNavigate();
navigate('/profile');
```

---

## 🐛 Debugging Tips

### Check Network Requests
1. Open DevTools (F12)
2. Go to **Network** tab
3. Perform action (login, upload video, etc.)
4. Look for red failed requests
5. Click request to see request/response

### Check Console Errors
1. Open DevTools (F12)
2. Go to **Console** tab
3. Look for red error messages
4. Error stack trace helps identify issue

### Check LocalStorage
1. Open DevTools (F12)
2. Go to **Application** > **Local Storage**
3. Look for `accessToken` and `user` keys
4. These should exist after login

### Clear Cache
```bash
# Hard refresh (clear cache)
Ctrl + Shift + R  (Windows/Linux)
Cmd + Shift + R   (Mac)
```

---

## 📊 Testing Checklist

✅ **Authentication**
- [ ] Register new user with avatar
- [ ] Login with username
- [ ] Logout clears token
- [ ] Protected routes redirect to login

✅ **Videos**
- [ ] Publish video with file upload
- [ ] View all videos on Home
- [ ] Search videos by title
- [ ] Sort videos
- [ ] Get video by ID
- [ ] Update video details
- [ ] Toggle publish status
- [ ] Delete video

✅ **Comments**
- [ ] Add comment on video
- [ ] View comments with pagination
- [ ] Edit own comment
- [ ] Delete own comment

✅ **Likes**
- [ ] Like/unlike video
- [ ] Like counter updates
- [ ] Like state toggles

✅ **Playlists**
- [ ] Create playlist
- [ ] Add video to playlist
- [ ] Remove video from playlist
- [ ] Update playlist info
- [ ] Delete playlist

✅ **UI/UX**
- [ ] Responsive on mobile
- [ ] Error messages show correctly
- [ ] Loading states work
- [ ] Navigation works
- [ ] All buttons clickable

---

## 🔑 Important Notes

### Local Storage Keys
```javascript
localStorage.getItem('accessToken')  // JWT token
localStorage.getItem('refreshToken')  // Refresh token
localStorage.getItem('user')          // User object
```

### API Base URL
Backend: `http://localhost:8000/api/v1`
Frontend: `http://localhost:5173`

### CORS
Backend must have CORS enabled to allow requests from `http://localhost:5173`

### File Uploads
- Avatar, Cover Image, Video, Thumbnail uploaded to Cloudinary
- Backend handles upload, returns URL
- Frontend displays URL in img/video tags

---

## 💡 Pro Tips

1. **Keyboard Shortcuts in DevTools:**
   - Ctrl + Shift + J: Open Console
   - Ctrl + Shift + I: Open DevTools
   - Ctrl + Shift + C: Element inspector

2. **React DevTools:**
   - Install "React Developer Tools" browser extension
   - Inspect component state and props
   - Great for debugging

3. **Network Throttling:**
   - Open DevTools > Network tab
   - Dropdown to simulate slow connection
   - Test loading states

4. **Test Account:**
   - Username: `testuser`
   - Password: `test123`
   - Ready for testing!

---

## 📞 Troubleshooting

| Problem | Solution |
|---------|----------|
| Blank page on load | Check browser console for JS errors |
| Can't login | Backend must be running on port 8000 |
| Videos not loading | Check if backend is accessible |
| Images not showing | Ensure Cloudinary URLs are valid |
| Styles look wrong | Hard refresh (Ctrl+Shift+R) to clear cache |
| API errors 401 | Token expired, login again |
| CORS errors | Backend CORS not configured |

---

## 🎉 You're All Set!

The NullTube frontend is ready to use. Start exploring:

1. **Register** a new account
2. **Publish** your first video
3. **Browse** videos on Home
4. **Watch** and **comment** on videos
5. **Create** playlists
6. **Manage** your profile

Have fun! 🚀

---

**Need Help?**
- Check `SETUP.md` for detailed setup
- Check `API_REFERENCE.md` for API details
- Open browser DevTools (F12) for debugging
- Check backend logs for server-side issues
