import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Token in Header hinzufügen
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth Services
export const authService = {
  register: (username, email, password, phone = '', city = '') =>
    api.post('/auth/register', { username, email, password, phone, city }),
  
  login: (email, password) =>
    api.post('/auth/login', { email, password }),
  
  getProfile: () =>
    api.get('/auth/profile'),
  
  updateProfile: (data) =>
    api.put('/auth/profile', data),
};

// Listings Services
export const listingsService = {
  getListings: (params = {}) =>
    api.get('/listings', { params }),
  
  getListingById: (id) =>
    api.get(`/listings/${id}`),
  
  createListing: (data) =>
    api.post('/listings', data),
  
  updateListing: (id, data) =>
    api.put(`/listings/${id}`, data),
  
  deleteListing: (id) =>
    api.delete(`/listings/${id}`),
};

// Messages Services
export const messagesService = {
  sendMessage: (receiver_id, content, listing_id = null) =>
    api.post('/messages', { receiver_id, content, listing_id }),
  
  getConversation: (user_id) =>
    api.get(`/messages/conversation/${user_id}`),
  
  getInbox: () =>
    api.get('/messages/inbox'),
};

export default api;
