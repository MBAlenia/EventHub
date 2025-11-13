// API service for EventHub application
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5002/api';

// Helper function to make API requests
const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };
  
  // Add authentication token if available
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  try {
    const response = await fetch(url, config);
    
    // Handle authentication errors
    if (response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
      throw new Error('Authentication required');
    }
    
    // Handle successful responses with no content
    if (response.status === 204) {
      return null;
    }
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'API request failed');
    }
    
    return data;
  } catch (error) {
    console.error(`API request failed: ${error.message}`);
    throw error;
  }
};

// Authentication API
export const authAPI = {
  // Register a new user
  register: async (userData) => {
    return apiRequest('/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },
  
  // Login user
  login: async (credentials) => {
    return apiRequest('/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },
  
  // Get current user
  getCurrentUser: async () => {
    return apiRequest('/user');
  },
  
  // Update user profile
  updateUser: async (userData) => {
    return apiRequest('/user', {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  },
};

// Users API
export const usersAPI = {
  // Get all users (admin only)
  getAllUsers: async () => {
    return apiRequest('/users');
  },
};

// Members API
export const membersAPI = {
  // Get all members (admin only)
  getAllMembers: async () => {
    return apiRequest('/users');
  },
};

// Events API
export const eventsAPI = {
  // Get all events
  getAllEvents: async () => {
    return apiRequest('/events');
  },
  
  // Get event by ID
  getEventById: async (id) => {
    return apiRequest(`/events/${id}`);
  },
  
  // Create a new event
  createEvent: async (eventData) => {
    return apiRequest('/events', {
      method: 'POST',
      body: JSON.stringify(eventData),
    });
  },
};

// Proposals API
export const proposalsAPI = {
  // Get all proposals
  getAllProposals: async () => {
    return apiRequest('/proposals');
  },
  
  // Create a new proposal
  createProposal: async (proposalData) => {
    return apiRequest('/proposals', {
      method: 'POST',
      body: JSON.stringify(proposalData),
    });
  },
};

// Notifications API
export const notificationsAPI = {
  // Get all notifications for current user
  getAllNotifications: async () => {
    return apiRequest('/notifications');
  },
  
  // Mark a notification as read
  markAsRead: async (id) => {
    return apiRequest(`/notifications/${id}/read`, {
      method: 'PUT',
    });
  },
  
  // Mark all notifications as read
  markAllAsRead: async () => {
    return apiRequest('/notifications/read-all', {
      method: 'PUT',
    });
  },
};

// Analytics API
export const analyticsAPI = {
  // Get all analytics data
  getAllAnalytics: async () => {
    return apiRequest('/analytics');
  },
};

// Export the base API functions
export default {
  authAPI,
  usersAPI,
  eventsAPI,
  proposalsAPI,
  notificationsAPI,
  analyticsAPI,
};