// API service - centralized axios configuration and API endpoints
import axios from 'axios';

// Normalize base URL to prevent double slashes
// Strip trailing slashes from VITE_API_URL, then append "/api"
const rawBase = import.meta.env.VITE_API_URL || '';
const base = rawBase.replace(/\/+$/, ''); // Remove trailing slashes
const baseURL = base ? `${base}/api` : 'http://localhost:5000/api';

// Create axios instance with normalized base URL
const API = axios.create({
  baseURL: baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Dev-only debug log to verify baseURL
if (import.meta.env.DEV) {
  console.log('API baseURL:', API.defaults.baseURL);
}

// Request interceptor - automatically adds JWT token to all requests
API.interceptors.request.use(
  (config) => {
    // Get user token from localStorage and add to Authorization header
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (user && user.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
    // Remove Content-Type header for FormData (browser sets it automatically with boundary)
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData) => API.post('/users/register', userData),
  login: (userData) => API.post('/users/login', userData),
  updateProfile: (userData) => API.put('/users/profile', userData),
  searchUsers: (query) => API.get(`/users/search?q=${encodeURIComponent(query)}`),
  deleteAccount: () => API.delete('/users/account'),
};

// Communities API
export const communitiesAPI = {
  getAll: (params = {}) => API.get('/communities', { params }),
  getByName: (name) => API.get(`/communities/${name}`),
  create: (communityData) => API.post('/communities', communityData),
  getPopular: () => API.get('/communities?popular=true'),
  join: (name) => API.put(`/communities/${name}/join`),
  update: (name, communityData) => API.put(`/communities/${name}`, communityData),
  delete: (name) => API.delete(`/communities/${name}`),
  requestToPost: (name) => API.post(`/communities/${name}/request-post`),
  approvePostRequest: (name, userId) => API.put(`/communities/${name}/approve-post/${userId}`),
  declinePostRequest: (name, userId) => API.put(`/communities/${name}/decline-post/${userId}`),
};

// Drafts API
export const draftsAPI = {
  getAll: () => API.get('/drafts'),
  getById: (id) => API.get(`/drafts/${id}`),
  create: (draftData) => API.post('/drafts', draftData),
  delete: (id) => API.delete(`/drafts/${id}`),
};

// Posts API
export const postsAPI = {
  getAll: (params = {}) => API.get('/posts', { params }),
  getById: (id) => API.get(`/posts/${id}`),
  create: (postData) => API.post('/posts', postData),
  upvote: (id) => API.put(`/posts/${id}/upvote`),
  downvote: (id) => API.put(`/posts/${id}/downvote`),
  delete: (id) => API.delete(`/posts/${id}`),
};

// Comments API
export const commentsAPI = {
  getByPostId: (postId) => API.get(`/comments/${postId}`),
  getByAuthor: (username) => API.get(`/comments?author=${username}`),
  create: (postId, commentData) => API.post(`/comments/${postId}`, commentData),
  delete: (id) => API.delete(`/comments/${id}`),
  upvote: (id) => API.put(`/comments/${id}/upvote`),
  downvote: (id) => API.put(`/comments/${id}/downvote`),
};

// Messages API
export const messagesAPI = {
  send: (recipientId, content) => API.post('/messages', { recipientId, content }),
  getConversations: () => API.get('/messages/conversations'),
  getConversation: (userId) => API.get(`/messages/conversation/${userId}`),
};

// Notifications API
export const notificationsAPI = {
  getAll: () => API.get('/notifications'),
  getUnreadCount: () => API.get('/notifications/unread-count'),
  markAsRead: (id) => API.put(`/notifications/${id}/read`),
  markAllAsRead: () => API.put('/notifications/read-all'),
  clearAll: () => API.delete('/notifications'),
};

// AI API
export const aiAPI = {
  summarize: (title, content) => API.post('/ai/summarize', { title, content }),
};

export default API;

