// EventHub Jest Regression Test Suite
// This test suite uses Jest to verify all major functionality of the EventHub application

const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:5002';

// Test users
const testUsers = [
  {
    name: 'Jest Test Member',
    email: 'jest.member@example.com',
    password: 'password123',
    role: 'member'
  },
  {
    name: 'Jest Test Organizer',
    email: 'jest.organizer@example.com',
    password: 'password123',
    role: 'organizer'
  },
  {
    name: 'Jest Test Admin',
    email: 'jest.admin@example.com',
    password: 'password123',
    role: 'admin'
  }
];

// User tokens and IDs
let tokens = {};
let userIds = {};

describe('EventHub Regression Test Suite', () => {
  // Increase timeout for integration tests
  jest.setTimeout(30000);

  // Test 1: User Registration and Authentication
  describe('User Authentication', () => {
    test('should register new users successfully', async () => {
      for (const user of testUsers) {
        try {
          const response = await axios.post(`${BASE_URL}/api/register`, {
            name: user.name,
            email: user.email,
            password: user.password,
            role: user.role
          });
          
          expect(response.status).toBe(201);
          expect(response.data.token).toBeDefined();
          expect(response.data.user).toBeDefined();
          expect(response.data.user.email).toBe(user.email);
          
          tokens[user.role] = response.data.token;
          userIds[user.role] = response.data.user.id;
        } catch (error) {
          // If user already exists, try to login
          if (error.response && error.response.status === 400) {
            const loginResponse = await axios.post(`${BASE_URL}/api/login`, {
              email: user.email,
              password: user.password
            });
            
            expect(loginResponse.status).toBe(200);
            expect(loginResponse.data.token).toBeDefined();
            expect(loginResponse.data.user).toBeDefined();
            expect(loginResponse.data.user.email).toBe(user.email);
            
            tokens[user.role] = loginResponse.data.token;
            userIds[user.role] = loginResponse.data.user.id;
          } else {
            throw error;
          }
        }
      }
    });

    test('should reject invalid login credentials', async () => {
      try {
        await axios.post(`${BASE_URL}/api/login`, {
          email: 'invalid@example.com',
          password: 'wrongpassword'
        });
        
        // Should not reach here
        expect(true).toBe(false);
      } catch (error) {
        expect(error.response.status).toBe(401);
      }
    });
  });

  // Test 2: User Profile Management
  describe('User Profile Management', () => {
    test('should retrieve current user profile', async () => {
      const response = await axios.get(`${BASE_URL}/api/user`, {
        headers: {
          'Authorization': `Bearer ${tokens.member}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(response.data.email).toBe(testUsers[0].email);
    });

    test('should update user profile successfully', async () => {
      const updateData = {
        name: 'Updated Jest Test Member',
        department: 'Engineering',
        position: 'Developer'
      };
      
      const response = await axios.put(`${BASE_URL}/api/user`, updateData, {
        headers: {
          'Authorization': `Bearer ${tokens.member}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(response.data.name).toBe(updateData.name);
      expect(response.data.department).toBe(updateData.department);
      expect(response.data.position).toBe(updateData.position);
    });

    test('should manage two-factor authentication settings', async () => {
      // Enable 2FA
      const enableResponse = await axios.put(`${BASE_URL}/api/user`, 
        { twoFactorEnabled: true },
        {
          headers: {
            'Authorization': `Bearer ${tokens.member}`
          }
        }
      );
      
      expect(enableResponse.status).toBe(200);
      expect(enableResponse.data.twofactorenabled).toBe(1);
      
      // Disable 2FA
      const disableResponse = await axios.put(`${BASE_URL}/api/user`, 
        { twoFactorEnabled: false },
        {
          headers: {
            'Authorization': `Bearer ${tokens.member}`
          }
        }
      );
      
      expect(disableResponse.status).toBe(200);
      expect(disableResponse.data.twofactorenabled).toBe(0);
    });
  });

  // Test 3: Event Management
  describe('Event Management', () => {
    let testEventId = null;
    
    test('should create new event (organizer role)', async () => {
      const eventData = {
        title: 'Jest Test Event',
        description: 'This is a test event created by Jest',
        date: '2025-12-01',
        time: '14:00',
        endDate: '2025-12-01',
        endTime: '16:00',
        location: 'Test Location',
        maxParticipants: 50,
        minParticipants: 10,
        budget: 1000.00,
        category: 'professional',
        pricePerParticipant: 20.00,
        eventType: 'onsite'
      };
      
      const response = await axios.post(`${BASE_URL}/api/events`, eventData, {
        headers: {
          'Authorization': `Bearer ${tokens.organizer}`
        }
      });
      
      expect(response.status).toBe(201);
      expect(response.data.title).toBe(eventData.title);
      expect(response.data.id).toBeDefined();
      
      testEventId = response.data.id;
    });

    test('should retrieve events list', async () => {
      const response = await axios.get(`${BASE_URL}/api/events`, {
        headers: {
          'Authorization': `Bearer ${tokens.member}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
    });

    test('should search events', async () => {
      const response = await axios.get(`${BASE_URL}/api/events?search=Jest`, {
        headers: {
          'Authorization': `Bearer ${tokens.member}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
    });
  });

  // Test 4: Proposal Management
  describe('Proposal Management', () => {
    let testProposalId = null;
    
    test('should create new proposal', async () => {
      const proposalData = {
        title: 'Jest Test Proposal',
        description: 'This is a test proposal created by Jest',
        justification: 'This event would benefit the community',
        estimatedBudget: 500,
        targetParticipants: 25,
        proposedDates: 'December 2025',
        suggestedVendors: 'Test Vendor'
      };
      
      const response = await axios.post(`${BASE_URL}/api/proposals`, proposalData, {
        headers: {
          'Authorization': `Bearer ${tokens.member}`
        }
      });
      
      expect(response.status).toBe(201);
      expect(response.data.title).toBe(proposalData.title);
      expect(response.data.id).toBeDefined();
      
      testProposalId = response.data.id;
    });

    test('should retrieve proposals list', async () => {
      const response = await axios.get(`${BASE_URL}/api/proposals`, {
        headers: {
          'Authorization': `Bearer ${tokens.member}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
    });
  });

  // Test 5: Admin Functionality
  describe('Admin Functionality', () => {
    test('should retrieve users list (admin only)', async () => {
      const response = await axios.get(`${BASE_URL}/api/users`, {
        headers: {
          'Authorization': `Bearer ${tokens.admin}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
    });

    test('should retrieve system statistics (admin only)', async () => {
      const response = await axios.get(`${BASE_URL}/api/analytics/stats`, {
        headers: {
          'Authorization': `Bearer ${tokens.admin}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(response.data).toBeDefined();
    });
  });

  // Test 6: Notification System
  describe('Notification System', () => {
    test('should retrieve user notifications', async () => {
      const response = await axios.get(`${BASE_URL}/api/notifications`, {
        headers: {
          'Authorization': `Bearer ${tokens.member}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
    });
  });

  // Test 7: Gamification System
  describe('Gamification System', () => {
    test('should retrieve user gamification data', async () => {
      const response = await axios.get(`${BASE_URL}/api/gamification`, {
        headers: {
          'Authorization': `Bearer ${tokens.member}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(response.data).toBeDefined();
    });
  });

  // Test 8: Calendar Functionality
  describe('Calendar Functionality', () => {
    test('should retrieve calendar data', async () => {
      const response = await axios.get(`${BASE_URL}/api/events/calendar?month=12&year=2025`, {
        headers: {
          'Authorization': `Bearer ${tokens.member}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(response.data).toBeDefined();
    });
  });

  // Test 9: Settings Management
  describe('Settings Management', () => {
    test('should retrieve system settings (admin only)', async () => {
      const response = await axios.get(`${BASE_URL}/api/settings`, {
        headers: {
          'Authorization': `Bearer ${tokens.admin}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(response.data).toBeDefined();
    });
  });

  // Test 10: Error Handling
  describe('Error Handling', () => {
    test('should handle unauthorized access attempts', async () => {
      try {
        await axios.get(`${BASE_URL}/api/users`);
        // Should not reach here
        expect(true).toBe(false);
      } catch (error) {
        expect(error.response.status).toBe(401);
      }
    });

    test('should handle forbidden access attempts', async () => {
      try {
        // Member trying to access admin-only endpoint
        await axios.get(`${BASE_URL}/api/users`, {
          headers: {
            'Authorization': `Bearer ${tokens.member}`
          }
        });
        // Should not reach here
        expect(true).toBe(false);
      } catch (error) {
        expect([401, 403]).toContain(error.response.status);
      }
    });

    test('should handle invalid data submissions', async () => {
      try {
        // Submit event with missing required fields
        const invalidEventData = {
          title: 'Incomplete Event'
          // Missing other required fields
        };
        
        await axios.post(`${BASE_URL}/api/events`, invalidEventData, {
          headers: {
            'Authorization': `Bearer ${tokens.organizer}`
          }
        });
        // Should not reach here
        expect(true).toBe(false);
      } catch (error) {
        expect(error.response.status).toBe(400);
      }
    });
  });
});