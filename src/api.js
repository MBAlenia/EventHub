// API service for EventHub application
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || '/api';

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
    
    // Check if response is JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      // If it's not JSON, it's likely an HTML error page
      const text = await response.text();
      throw new Error(`Server returned non-JSON response (status: ${response.status}): ${text.substring(0, 200)}...`);
    }
    
    const data = await response.json();
    
    if (!response.ok) {
      // Handle validation errors
      if (response.status === 400 && data.error === 'Validation failed') {
        throw new Error(`Validation failed: ${data.details ? data.details.join(', ') : data.message}`);
      }
      throw new Error(data.error || `API request failed with status ${response.status}`);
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
    return apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },
  
  // Login user
  login: async (credentials) => {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },
  
  // Windows SSO login
  ssoLogin: async (ssoData) => {
    return apiRequest('/auth/sso-login', {
      method: 'POST',
      body: JSON.stringify(ssoData),
    });
  },
  
  // Get current user
  getCurrentUser: async () => {
    return apiRequest('/auth/user');
  },
  
  // Update user profile
  updateUser: async (userData) => {
    return apiRequest('/auth/user', {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  },
  
  // Change user password
  changePassword: async (currentPassword, newPassword) => {
    return apiRequest('/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },
};

// Users API
export const usersAPI = {
  // Get all users (admin only)
  getAllUsers: async () => {
    return apiRequest('/users');
  },
  
  // Create a new user (admin only)
  createUser: async (userData) => {
    return apiRequest('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },
  
  // Update a user (admin only)
  updateUser: async (id, userData) => {
    return apiRequest(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  },
  
  // Delete a user (admin only)
  deleteUser: async (id) => {
    return apiRequest(`/users/${id}`, {
      method: 'DELETE',
    });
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
  // Get all events with optional filtering
  getAllEvents: async (filters = {}) => {
    const params = new URLSearchParams();
    
    // Add filters to query parameters
    Object.keys(filters).forEach(key => {
      if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
        params.append(key, filters[key]);
      }
    });
    
    const queryString = params.toString();
    const url = queryString ? `/events?${queryString}` : '/events';
    
    return apiRequest(url);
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
  
  // Update an event
  updateEvent: async (id, eventData) => {
    return apiRequest(`/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(eventData),
    });
  },
  
  // Delete an event
  deleteEvent: async (id) => {
    return apiRequest(`/events/${id}`, {
      method: 'DELETE',
    });
  },
  
  // Register for an event
  registerForEvent: async (eventId, userId) => {
    return apiRequest(`/event-registrations/${eventId}/register`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  },
  
  // Unregister from an event
  unregisterFromEvent: async (eventId, userId) => {
    return apiRequest(`/event-registrations/${eventId}/unregister`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  },
  
  // Add event to favorites
  addToFavorites: async (eventId, userId) => {
    return apiRequest(`/event-registrations/${eventId}/favorite`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  },
  
  // Remove event from favorites
  removeFromFavorites: async (eventId, userId) => {
    return apiRequest(`/event-registrations/${eventId}/unfavorite`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  },
  
  // Get user's favorite events
  getUserFavorites: async (userId) => {
    return apiRequest(`/event-registrations/user/${userId}/favorites`);
  },
  
  // Get event participants (admin only)
  getEventParticipants: async (eventId) => {
    return apiRequest(`/event-registrations/${eventId}/participants`);
  },
  
  // Add participant to event (admin only)
  addParticipant: async (eventId, userId) => {
    return apiRequest(`/event-registrations/${eventId}/participants`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  },
  
  // Remove participant from event (admin only)
  removeParticipant: async (eventId, userId) => {
    return apiRequest(`/event-registrations/${eventId}/participants/${userId}`, {
      method: 'DELETE',
    });
  },
  
  // Cancel an event
  cancelEvent: async (id) => {
    return apiRequest(`/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status: 'cancelled' }),
    });
  },
  
  // Vote for an event
  voteForEvent: async (eventId, userId) => {
    return apiRequest(`/events/${eventId}/vote`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  },
  
  // Get events for a specific user
  getUserEvents: async (userId) => {
    return apiRequest(`/event-registrations/user/${userId}/events`);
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
  
  // Update a proposal
  updateProposal: async (id, proposalData) => {
    return apiRequest(`/proposals/${id}`, {
      method: 'PUT',
      body: JSON.stringify(proposalData),
    });
  },
  
  // Delete a proposal
  deleteProposal: async (id) => {
    return apiRequest(`/proposals/${id}`, {
      method: 'DELETE',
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
  
  // Mark a notification as unread
  markAsUnread: async (id) => {
    return apiRequest(`/notifications/${id}/unread`, {
      method: 'PUT',
    });
  },
  
  // Mark all notifications as read
  markAllAsRead: async () => {
    return apiRequest('/notifications/read-all', {
      method: 'PUT',
    });
  },
  
  // Get notification preferences
  getPreferences: async () => {
    return apiRequest('/notifications/preferences');
  },
  
  // Update notification preferences
  updatePreferences: async (eventType, preferences) => {
    return apiRequest(`/notifications/preferences/${eventType}`, {
      method: 'PUT',
      body: JSON.stringify(preferences),
    });
  },
  
  // Create a notification
  createNotification: async (notificationData) => {
    return apiRequest('/notifications', {
      method: 'POST',
      body: JSON.stringify(notificationData),
    });
  },
};

// Analytics API
export const analyticsAPI = {
  // Get all analytics data
  getAllAnalytics: async () => {
    return apiRequest('/analytics');
  },
  
  // Get detailed analytics data for advanced visualization
  getDetailedAnalytics: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `/analytics/detailed?${queryString}` : '/analytics/detailed';
    return apiRequest(url);
  },
  
  // Generate custom report
  generateReport: async (reportData) => {
    return apiRequest('/analytics/reports', {
      method: 'POST',
      body: JSON.stringify(reportData),
    });
  },
  
  // Export data as CSV
  exportCSV: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `/analytics/export/csv?${queryString}` : '/analytics/export/csv';
    
    const response = await fetch(`${API_BASE_URL}${url}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
    
    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }
    
    return await response.blob();
  },
};

// Gamification API
export const gamificationAPI = {
  // Add points to a user
  addPoints: async (userId, points, reason) => {
    return apiRequest(`/gamification/${userId}/points`, {
      method: 'POST',
      body: JSON.stringify({ points, reason }),
    });
  },
  
  // Get user gamification data
  getUserData: async (userId) => {
    return apiRequest(`/gamification/${userId}`);
  },
  
  // Get leaderboard
  getLeaderboard: async () => {
    return apiRequest('/gamification/leaderboard');
  },
};

// Saved Searches API
export const savedSearchesAPI = {
  // Get all saved searches for current user
  getAllSavedSearches: async () => {
    return apiRequest('/saved-searches');
  },
  
  // Create a new saved search
  createSavedSearch: async (savedSearchData) => {
    return apiRequest('/saved-searches', {
      method: 'POST',
      body: JSON.stringify(savedSearchData),
    });
  },
  
  // Update a saved search
  updateSavedSearch: async (id, savedSearchData) => {
    return apiRequest(`/saved-searches/${id}`, {
      method: 'PUT',
      body: JSON.stringify(savedSearchData),
    });
  },
  
  // Delete a saved search
  deleteSavedSearch: async (id) => {
    return apiRequest(`/saved-searches/${id}`, {
      method: 'DELETE',
    });
  },
  
  // Apply a saved search
  applySavedSearch: async (id) => {
    return apiRequest(`/saved-searches/${id}/apply`, {
      method: 'POST',
    });
  },
};

// Admin API
export const adminAPI = {
  // Get system settings
  getSystemSettings: async () => {
    return apiRequest('/settings/system');
  },
  
  // Update system settings
  updateSystemSettings: async (settingsData) => {
    return apiRequest('/settings/system', {
      method: 'PUT',
      body: JSON.stringify(settingsData),
    });
  },
  
  // Export data
  exportData: async () => {
    const response = await fetch(`${API_BASE_URL}/settings/export`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
    
    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }
    
    return await response.blob();
  },
  
  // Import data
  importData: async (data) => {
    return apiRequest('/settings/import', {
      method: 'POST',
      body: JSON.stringify({ data }),
    });
  },
  
  // Get system statistics
  getSystemStats: async (params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const url = queryString ? `/settings/stats?${queryString}` : '/settings/stats';
      return await apiRequest(url);
    } catch (error) {
      console.error('API request failed:', error.message);
      throw new Error('Internal server error');
    }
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
  gamificationAPI,
  savedSearchesAPI,
  adminAPI,
};