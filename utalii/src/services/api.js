// src/services/api.js
import axios from 'axios';

// Safely get API URL (works with Create React App's build process)
const getApiUrl = () => {
  // This will be replaced by Create React App at build time
  // The check for process.env is safe here because this file is processed by webpack
  if (typeof process !== 'undefined' && process.env && process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL;
  }
  // Default fallback for development
  return 'http://localhost:5000/api';
};

export const API_BASE_URL = getApiUrl();

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds timeout
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    // Safe localStorage access (only in browser)
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

// ==================== DESTINATIONS API ====================
export const destinationsAPI = {
  // Get all destinations with optional filters
  getAll: (params = {}) => {
    const queryParams = new URLSearchParams();
    if (params.category) queryParams.append('category', params.category);
    if (params.region) queryParams.append('region', params.region);
    if (params.search) queryParams.append('search', params.search);
    
    const url = `/destinations/${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return api.get(url);
  },
  
  // Get single destination by ID
  getOne: (id) => api.get(`/destinations/${id}`),
  
  // Get all destination categories
  getCategories: () => api.get('/destinations/categories'),
  
  // Get all regions
  getRegions: () => api.get('/destinations/regions'),
  
  // Add review to destination
  addReview: (id, reviewData) => api.post(`/destinations/${id}/reviews`, reviewData),
};

// ==================== HOTELS API ====================
export const hotelsAPI = {
  // Get all hotels with filters
  getAll: (params = {}) => {
    const queryParams = new URLSearchParams();
    if (params.destination_id) queryParams.append('destination_id', params.destination_id);
    if (params.price_range) queryParams.append('price_range', params.price_range);
    if (params.min_rating) queryParams.append('min_rating', params.min_rating);
    if (params.amenities && params.amenities.length) {
      params.amenities.forEach(a => queryParams.append('amenities[]', a));
    }
    
    const url = `/hotels/${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return api.get(url);
  },
  
  // Get single hotel by ID
  getOne: (id) => api.get(`/hotels/${id}`),
  
  // Get all hotel amenities
  getAmenities: () => api.get('/hotels/amenities'),
  
  // Check room availability
  checkAvailability: (hotelId, checkIn, checkOut) => {
    return api.get(`/hotels/${hotelId}/rooms/available`, {
      params: { check_in: checkIn, check_out: checkOut }
    });
  },
  
  // Add review to hotel
  addReview: (id, reviewData) => api.post(`/hotels/${id}/reviews`, reviewData),
};

// ==================== BOOKINGS API ====================
export const bookingsAPI = {
  // Get all bookings for current user
  getUserBookings: (params = {}) => {
    const queryParams = new URLSearchParams();
    if (params.status) queryParams.append('status', params.status);
    
    const url = `/bookings/${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return api.get(url);
  },
  
  // Get single booking by ID
  getBooking: (id) => api.get(`/bookings/${id}`),
  
  // Create hotel booking
  createHotelBooking: (data) => api.post('/bookings/hotel', data),
  
  // Create destination booking
  createDestinationBooking: (data) => api.post('/bookings/destination', data),
  
  // Cancel booking
  cancelBooking: (id) => api.post(`/bookings/${id}/cancel`),
};

// ==================== AUTH API ====================
export const authAPI = {
  // Login user
  login: (credentials) => api.post('/auth/login', credentials),
  
  // Register new user
  register: (userData) => api.post('/auth/register', userData),
  
  // Get user profile
  getProfile: () => api.get('/auth/profile'),
  
  // Update user profile
  updateProfile: (data) => api.put('/auth/profile', data),
  
  // Verify token
  verifyToken: (token) => api.post('/auth/verify-token', { token }),
};

// ==================== HEALTH CHECK ====================
export const healthAPI = {
  check: () => api.get('/health'),
};

// Export default for convenience
export default api;