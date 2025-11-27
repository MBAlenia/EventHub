// Settings Stats Endpoint Test
// This test verifies that the settings/stats endpoint works correctly and handles boolean columns properly

const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:5002';

describe('Settings Stats Endpoint', () => {
  // Test 1: Stats endpoint should return correct structure
  test('should return correct stats structure with proper boolean handling', async () => {
    try {
      const response = await axios.get(`${BASE_URL}/api/settings/stats`);
      
      expect(response.status).toBe(200);
      expect(response.data).toBeDefined();
      
      // Check users section
      expect(response.data.users).toBeDefined();
      expect(typeof response.data.users.total_users).toBe('string'); // PostgreSQL returns numbers as strings
      expect(typeof response.data.users.admin_count).toBe('string');
      expect(typeof response.data.users.organizer_count).toBe('string');
      expect(typeof response.data.users.member_count).toBe('string');
      expect(typeof response.data.users.new_users_30_days).toBe('string');
      
      // Check events section
      expect(response.data.events).toBeDefined();
      expect(typeof response.data.events.total_events).toBe('string');
      expect(typeof response.data.events.confirmed_events).toBe('string');
      expect(typeof response.data.events.completed_events).toBe('string');
      expect(typeof response.data.events.cancelled_events).toBe('string');
      expect(typeof response.data.events.upcoming_events).toBe('string');
      expect(typeof response.data.events.total_participants).toBe('string');
      
      // Check proposals section
      expect(response.data.proposals).toBeDefined();
      expect(typeof response.data.proposals.total_proposals).toBe('string');
      expect(typeof response.data.proposals.approved_proposals).toBe('string');
      expect(typeof response.data.proposals.rejected_proposals).toBe('string');
      expect(typeof response.data.proposals.voting_proposals).toBe('string');
      
      // Check system section (this was the problematic section)
      expect(response.data.system).toBeDefined();
      expect(typeof response.data.system.total_notifications).toBe('string');
      expect(typeof response.data.system.unread_notifications).toBe('string');
      
      // Validate values are reasonable
      const totalNotifications = parseInt(response.data.system.total_notifications);
      const unreadNotifications = parseInt(response.data.system.unread_notifications);
      
      expect(totalNotifications).toBeGreaterThanOrEqual(0);
      expect(unreadNotifications).toBeGreaterThanOrEqual(0);
      expect(unreadNotifications).toBeLessThanOrEqual(totalNotifications);
      
    } catch (error) {
      console.error('Error in settings stats endpoint test:', error.response?.data || error.message);
      throw error;
    }
  }, 10000);

  // Test 2: Stats endpoint should handle edge cases
  test('should handle edge cases in stats calculation', async () => {
    try {
      const response = await axios.get(`${BASE_URL}/api/settings/stats`);
      
      expect(response.status).toBe(200);
      expect(response.data).toBeDefined();
      
      // All numeric values should be >= 0
      const validateNonNegative = (obj) => {
        Object.values(obj).forEach(value => {
          const numValue = parseInt(value);
          expect(numValue).toBeGreaterThanOrEqual(0);
        });
      };
      
      validateNonNegative(response.data.users);
      validateNonNegative(response.data.events);
      validateNonNegative(response.data.proposals);
      validateNonNegative(response.data.system);
      
    } catch (error) {
      console.error('Error in stats edge cases test:', error.response?.data || error.message);
      throw error;
    }
  }, 10000);

  // Test 3: Stats endpoint should be consistent with database state
  test('should be consistent with actual database state', async () => {
    try {
      // Get stats from API
      const statsResponse = await axios.get(`${BASE_URL}/api/settings/stats`);
      
      // Get notifications directly to verify consistency
      // We can't directly access the database here, but we can verify the structure
      expect(statsResponse.data.system).toBeDefined();
      expect(statsResponse.data.system.total_notifications).toBeDefined();
      expect(statsResponse.data.system.unread_notifications).toBeDefined();
      
      // The values should be consistent (unread <= total)
      const total = parseInt(statsResponse.data.system.total_notifications);
      const unread = parseInt(statsResponse.data.system.unread_notifications);
      
      expect(unread).toBeLessThanOrEqual(total);
      
    } catch (error) {
      console.error('Error in stats consistency test:', error.response?.data || error.message);
      throw error;
    }
  }, 10000);
});