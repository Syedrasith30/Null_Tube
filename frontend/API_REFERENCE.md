# NullTube Frontend - API Reference

All API calls are made through the `api.js` service file. Below is a complete reference of all available endpoints.

## 📍 Base URL
```
http://localhost:8000/api/v1
```

## 🔐 Authentication Header
All requests (except Register/Login) automatically include:
```
Authorization: Bearer {accessToken}
```

---

## 👤 User APIs (`userAPI`)

### Register User
```javascript
userAPI.register(data)
```
**Method:** POST `/users/register`
**Content-Type:** multipart/form-data
**Request:**
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "username": "johndoe",
  "password": "password123",
  "avatar": File (required),
  "coverImage": File (optional)
}
```
**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "user_id",
    "username": "johndoe",
    "email": "john@example.com",
    "fullName": "John Doe",
    "avatar": "cloudinary_url",
    "coverImage": "cloudinary_url",
    "createdAt": "2024-12-02T..."
  }
}
```

### Login User
```javascript
userAPI.login(credentials)
```
**Method:** POST `/users/login`
**Request:**
```json
{
  "username": "johndoe",
  "password": "password123"
}
```
**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "user_id",
      "username": "johndoe",
      "email": "john@example.com"
    },
    "accessToken": "jwt_token",
    "refreshToken": "refresh_token"
  }
}
```

### Logout User
```javascript
userAPI.logout()
```
**Method:** POST `/users/logout`
**Response:** `{ "success": true, "data": {} }`

### Update Email
```javascript
userAPI.updateEmail(newEmail)
```
**Method:** PUT `/users/update-email`
**Request:** `{ "newEmail": "newemail@example.com" }`

### Get All Users
```javascript
userAPI.getAllUsers()
```
**Method:** GET `/users/all`
**Response:** Array of user objects

---

## 🎬 Video APIs (`videoAPI`)

### Publish Video
```javascript
videoAPI.publishVideo(data)
```
**Method:** POST `/videos/publishVideo`
**Content-Type:** multipart/form-data
**Request:**
```json
{
  "title": "My Awesome Video",
  "description": "Video description",
  "videoFile": File (required),
  "thumbnail": File (required)
}
```
**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "video_id",
    "title": "My Awesome Video",
    "description": "Video description",
    "videoFile": "cloudinary_url",
    "thumbnail": "cloudinary_url",
    "duration": 180,
    "views": 0,
    "isPublished": true,
    "owner": "user_id",
    "createdAt": "2024-12-02T..."
  }
}
```

### Get All Videos
```javascript
videoAPI.getAllVideos(params)
```
**Method:** GET `/videos/getAllVideos`
**Query Parameters:**
```javascript
{
  page: 1,              // Page number
  limit: 10,            // Videos per page
  query: "search term", // Search by title (optional)
  sortBy: "createdAt",  // Field to sort by
  sortType: "desc",     // "asc" or "desc"
  userId: "user_id"     // Filter by owner (optional)
}
```
**Response:**
```json
{
  "success": true,
  "data": {
    "docs": [ { video objects } ],
    "totalDocs": 50,
    "totalPages": 5,
    "page": 1
  }
}
```

### Get Video By ID
```javascript
videoAPI.getVideoById(videoId)
```
**Method:** GET `/videos/getVideoById/:videoId`
**Response:** Single video object with populated owner details

### Update Video
```javascript
videoAPI.updateVideo(videoId, data)
```
**Method:** PATCH `/videos/updateVideo/:videoId`
**Content-Type:** multipart/form-data
**Request:**
```json
{
  "title": "Updated Title (optional)",
  "description": "Updated description (optional)",
  "thumbnail": File (optional)
}
```

### Delete Video
```javascript
videoAPI.deleteVideo(videoId)
```
**Method:** DELETE `/videos/deleteVideo/:videoId`
**Response:** `{ "success": true, "data": {} }`

### Toggle Publish Status
```javascript
videoAPI.togglePublishStatus(videoId)
```
**Method:** PATCH `/videos/togglePublish/:videoId`
**Response:** Updated video object with `isPublished` toggled

---

## 💬 Comment APIs (`commentAPI`)

### Get Video Comments
```javascript
commentAPI.getVideoComments(videoId, params)
```
**Method:** GET `/comments/video/:videoId`
**Query Parameters:**
```javascript
{
  page: 1,
  limit: 10
}
```
**Response:**
```json
{
  "success": true,
  "data": {
    "docs": [
      {
        "_id": "comment_id",
        "content": "Great video!",
        "video": "video_id",
        "owner": "user_id",
        "ownerDetails": {
          "username": "user",
          "avatar": "url",
          "fullname": "Full Name"
        },
        "createdAt": "2024-12-02T..."
      }
    ]
  }
}
```

### Add Comment
```javascript
commentAPI.addComment(videoId, content)
```
**Method:** POST `/comments/video/:videoId`
**Request:** `{ "content": "My comment" }`

### Update Comment
```javascript
commentAPI.updateComment(commentId, content)
```
**Method:** PATCH `/comments/comment/:commentId`
**Request:** `{ "content": "Updated comment" }`
**Note:** Only comment owner can update

### Delete Comment
```javascript
commentAPI.deleteComment(commentId)
```
**Method:** DELETE `/comments/comment/:commentId`
**Note:** Only comment owner can delete

---

## 👍 Like APIs (`likeAPI`)

### Toggle Video Like
```javascript
likeAPI.toggleVideoLike(videoId)
```
**Method:** POST `/likes/video/:videoId/toggle`
**Response:**
```json
{
  "success": true,
  "data": {
    "liked": true,
    "like": { like object }
  }
}
```

### Toggle Comment Like
```javascript
likeAPI.toggleCommentLike(commentId)
```
**Method:** POST `/likes/comment/:commentId/toggle`

### Toggle Tweet Like
```javascript
likeAPI.toggleTweetLike(tweetId)
```
**Method:** POST `/likes/tweet/:tweetId/toggle`

### Get Liked Videos
```javascript
likeAPI.getLikedVideos()
```
**Method:** GET `/likes/videos`
**Response:** Array of liked video objects

---

## 📋 Playlist APIs (`playlistAPI`)

### Create Playlist
```javascript
playlistAPI.createPlaylist(name, description)
```
**Method:** POST `/playlists/create`
**Request:**
```json
{
  "name": "My Playlist",
  "description": "Playlist description"
}
```

### Get User Playlists
```javascript
playlistAPI.getUserPlaylists(userId)
```
**Method:** GET `/playlists/user/:userId`
**Response:** Array of playlist objects with populated videos

### Get Playlist By ID
```javascript
playlistAPI.getPlaylistById(playlistId)
```
**Method:** GET `/playlists/:playlistId`

### Update Playlist
```javascript
playlistAPI.updatePlaylist(playlistId, name, description)
```
**Method:** PATCH `/playlists/update/:playlistId`
**Request:**
```json
{
  "name": "Updated Name (optional)",
  "description": "Updated description (optional)"
}
```

### Delete Playlist
```javascript
playlistAPI.deletePlaylist(playlistId)
```
**Method:** DELETE `/playlists/delete/:playlistId`

### Add Video to Playlist
```javascript
playlistAPI.addVideoToPlaylist(playlistId, videoId)
```
**Method:** PATCH `/playlists/:playlistId/add/:videoId`
**Note:** Prevents duplicate videos

### Remove Video from Playlist
```javascript
playlistAPI.removeVideoFromPlaylist(playlistId, videoId)
```
**Method:** PATCH `/playlists/:playlistId/remove/:videoId`

---

## 🔔 Subscription APIs (`subscriptionAPI`)

### Toggle Subscription
```javascript
subscriptionAPI.toggleSubscription(channelId)
```
**Method:** POST `/subscriptions/subscribe/:channelId`
**Response:**
```json
{
  "success": true,
  "data": {
    "subscribed": true,
    "subscription": { subscription object }
  }
}
```

### Get Channel Subscribers
```javascript
subscriptionAPI.getChannelSubscribers(channelId)
```
**Method:** GET `/subscriptions/channel/:channelId`
**Response:** Array of subscriber objects with user details

### Get Subscribed Channels
```javascript
subscriptionAPI.getSubscribedChannels(subscriberId)
```
**Method:** GET `/subscriptions/user/:subscriberId/channels`
**Response:** Array of subscribed channel objects

---

## 🔄 Error Handling

All API calls return either success or error responses:

**Success Response:**
```json
{
  "statusCode": 200,
  "success": true,
  "data": { /* response data */ },
  "message": "Success message"
}
```

**Error Response:**
```json
{
  "statusCode": 400,
  "success": false,
  "message": "Error message",
  "errors": []
}
```

Common error codes:
- `400` - Bad Request (invalid data)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (permission denied)
- `404` - Not Found (resource doesn't exist)
- `409` - Conflict (duplicate data)
- `500` - Internal Server Error

---

## 🛠️ Using API Service

### Example: Complete workflow

```javascript
import { userAPI, videoAPI, commentAPI, likeAPI, playlistAPI } from '../services/api';

// 1. Register
const registerRes = await userAPI.register({
  fullName: "John",
  email: "john@example.com",
  username: "john",
  password: "pass123",
  avatar: avatarFile
});

// 2. Login
const loginRes = await userAPI.login({
  username: "john",
  password: "pass123"
});
localStorage.setItem('accessToken', loginRes.data.data.accessToken);

// 3. Publish Video
const videoRes = await videoAPI.publishVideo({
  title: "My Video",
  description: "A great video",
  videoFile: videoFile,
  thumbnail: thumbnailFile
});

// 4. Get Videos
const videosRes = await videoAPI.getAllVideos({ page: 1, limit: 10 });

// 5. Add Comment
const commentRes = await commentAPI.addComment(videoId, "Great!");

// 6. Like Video
const likeRes = await likeAPI.toggleVideoLike(videoId);

// 7. Create Playlist
const playlistRes = await playlistAPI.createPlaylist("Favorites", "My favorites");

// 8. Add to Playlist
await playlistAPI.addVideoToPlaylist(playlistId, videoId);
```

---

## 📝 Notes

- All file uploads use `multipart/form-data` content type
- JWT token is automatically added to all requests
- 401 responses trigger automatic redirect to login
- Use the provided API service instead of direct axios calls
- All dates are returned as ISO 8601 strings

---

Last Updated: December 2024
