import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

// Add token to request headers
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ==================== USER APIS ====================

export const userAPI = {
  // Register new user
  register: (data) => {
    const formData = new FormData();
    formData.append('fullName', data.fullName);
    formData.append('email', data.email);
    formData.append('username', data.username);
    formData.append('password', data.password);
    if (data.avatar) formData.append('avatar', data.avatar);
    if (data.coverImage) formData.append('coverImage', data.coverImage);
    
    return api.post('/users/register', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Login user
  login: (credentials) => {
    return api.post('/users/login', credentials);
  },

  // Logout user
  logout: () => {
    return api.post('/users/logout');
  },

  // Update email
  updateEmail: (newEmail) => {
    return api.put('/users/update-email', { newEmail });
  },

  // Update account details
  updateAccount: (data) => {
    return api.patch('/users/update-account', data);
  },

  // Get all users
  getAllUsers: () => {
    return api.get('/users/all');
  },
};

// ==================== VIDEO APIS ====================

export const videoAPI = {
  // Publish a video
  publishVideo: (data) => {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);
    if (data.videoFile) formData.append('videoFile', data.videoFile);
    if (data.thumbnail) formData.append('thumbnail', data.thumbnail);
    
    return api.post('/videos/publishVideo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Get all videos with pagination and filters
  getAllVideos: (params) => {
    return api.get('/videos/getAllVideos', { params });
  },

  // Get my videos (logged-in user's videos)
  getMyVideos: (params) => {
    return api.get('/videos/getMyVideos', { params });
  },

  // Get video by ID
  getVideoById: (videoId) => {
    return api.get(`/videos/getVideoById/${videoId}`);
  },

  // Update video
  updateVideo: (videoId, data) => {
    const formData = new FormData();
    if (data.title) formData.append('title', data.title);
    if (data.description) formData.append('description', data.description);
    if (data.thumbnail) formData.append('thumbnail', data.thumbnail);
    
    return api.patch(`/videos/updateVideo/${videoId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Delete video
  deleteVideo: (videoId) => {
    return api.delete(`/videos/deleteVideo/${videoId}`);
  },

  // Toggle publish status
  togglePublishStatus: (videoId) => {
    return api.patch(`/videos/togglePublish/${videoId}`);
  },
};

// ==================== COMMENT APIS ====================

export const commentAPI = {
  // Get comments for a video
  getVideoComments: (videoId, params) => {
    return api.get(`/comments/video/${videoId}`, { params });
  },

  // Add comment to a video
  addComment: (videoId, content) => {
    return api.post(`/comments/video/${videoId}`, { content });
  },

  // Update a comment
  updateComment: (commentId, content) => {
    return api.patch(`/comments/comment/${commentId}`, { content });
  },

  // Delete a comment
  deleteComment: (commentId) => {
    return api.delete(`/comments/comment/${commentId}`);
  },
};

// ==================== LIKE APIS ====================

export const likeAPI = {
  // Toggle like on video
  toggleVideoLike: (videoId) => {
    return api.post(`/likes/video/${videoId}/toggle`);
  },

  // Toggle like on comment
  toggleCommentLike: (commentId) => {
    return api.post(`/likes/comment/${commentId}/toggle`);
  },

  // Toggle like on tweet
  toggleTweetLike: (tweetId) => {
    return api.post(`/likes/tweet/${tweetId}/toggle`);
  },

  // Get all liked videos
  getLikedVideos: () => {
    return api.get('/likes/videos');
  },
};

// ==================== PLAYLIST APIS ====================

export const playlistAPI = {
  // Create playlist
  createPlaylist: (name, description) => {
    return api.post('/playlists/create', { name, description });
  },

  // Get user playlists
  getUserPlaylists: (userId) => {
    return api.get(`/playlists/user/${userId}`);
  },

  // Get playlist by ID
  getPlaylistById: (playlistId) => {
    return api.get(`/playlists/${playlistId}`);
  },

  // Update playlist
  updatePlaylist: (playlistId, name, description) => {
    return api.patch(`/playlists/update/${playlistId}`, { name, description });
  },

  // Delete playlist
  deletePlaylist: (playlistId) => {
    return api.delete(`/playlists/delete/${playlistId}`);
  },

  // Add video to playlist
  addVideoToPlaylist: (playlistId, videoId) => {
    return api.patch(`/playlists/${playlistId}/add/${videoId}`);
  },

  // Remove video from playlist
  removeVideoFromPlaylist: (playlistId, videoId) => {
    return api.patch(`/playlists/${playlistId}/remove/${videoId}`);
  },
};

// ==================== SUBSCRIPTION APIS ====================

export const subscriptionAPI = {
  // Toggle subscription to a channel
  toggleSubscription: (channelId) => {
    return api.post(`/subscriptions/subscribe/${channelId}`);
  },

  // Get channel subscribers
  getChannelSubscribers: (channelId) => {
    return api.get(`/subscriptions/channel/${channelId}`);
  },

  // Get subscribed channels
  getSubscribedChannels: (subscriberId) => {
    return api.get(`/subscriptions/user/${subscriberId}/channels`);
  },
};

export default api;
