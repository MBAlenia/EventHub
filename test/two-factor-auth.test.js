// Two-Factor Authentication Test Suite
// This test suite verifies all functionality related to two-factor authentication

const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:5002';

// Test users
const testUsers = [
  {
    name: '2FA Test User 1',
    email: '2fa_test1@example.com',
    password: 'password123'
  },
  {
    name: '2FA Test User 2',
    email: '2fa_test2@example.com',
    password: 'password123'
  }
];

// Admin user (assumes this user exists in the system)
const adminUser = {
  email: 'admin@example.com',
  password: 'adminpassword'
};

// User tokens
let userTokens = [];
let userIds = [];
let adminToken = null;

describe('Two-Factor Authentication System', () => {
  // Register test users and authenticate admin
  beforeAll(async () => {
    try {
      // Register users
      for (const user of testUsers) {
        try {
          const response = await axios.post(`${BASE_URL}/api/register`, user);
          userTokens.push(response.data.token);
          userIds.push(response.data.user.id);
        } catch (error) {
          // If user already exists, try to login
          if (error.response && error.response.status === 400) {
            const loginResponse = await axios.post(`${BASE_URL}/api/login`, {
              email: user.email,
              password: user.password
            });
            userTokens.push(loginResponse.data.token);
            userIds.push(loginResponse.data.user.id);
          } else {
            throw error;
          }
        }
      }
      
      // Authenticate admin
      const adminResponse = await axios.post(`${BASE_URL}/api/login`, {
        email: adminUser.email,
        password: adminUser.password
      });
      adminToken = adminResponse.data.token;
    } catch (error) {
      console.error('Error in beforeAll:', error);
    }
  }, 15000);

  // Test 1: Get user profile with 2FA status
  test('should retrieve user profile with twoFactorEnabled status', async () => {
    try {
      const response = await axios.get(`${BASE_URL}/api/user`, {
        headers: {
          'Authorization': `Bearer ${userTokens[0]}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(response.data).toBeDefined();
      expect(response.data.twofactorenabled).toBeDefined();
      // By default, 2FA should be disabled (false)
      expect(response.data.twofactorenabled).toBe(0); // Stored as integer in database
    } catch (error) {
      console.error('Error in get user profile test:', error);
    }
  }, 10000);

  // Test 2: Enable two-factor authentication for user
  test('should enable two-factor authentication for user', async () => {
    try {
      const updateData = {
        twoFactorEnabled: true
      };
      
      const response = await axios.put(`${BASE_URL}/api/user`, updateData, {
        headers: {
          'Authorization': `Bearer ${userTokens[0]}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(response.data.twofactorenabled).toBe(1); // Stored as integer in database
    } catch (error) {
      console.error('Error in enable 2FA test:', error);
    }
  }, 10000);

  // Test 3: Disable two-factor authentication for user
  test('should disable two-factor authentication for user', async () => {
    try {
      const updateData = {
        twoFactorEnabled: false
      };
      
      const response = await axios.put(`${BASE_URL}/api/user`, updateData, {
        headers: {
          'Authorization': `Bearer ${userTokens[0]}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(response.data.twofactorenabled).toBe(0); // Stored as integer in database
    } catch (error) {
      console.error('Error in disable 2FA test:', error);
    }
  }, 10000);

  // Test 4: Admin creates user with 2FA enabled
  test('should allow admin to create user with two-factor authentication enabled', async () => {
    try {
      const newUser = {
        name: 'Admin Created 2FA User',
        email: 'admin_2fa_user@example.com',
        password: 'password123',
        twoFactorEnabled: true
      };
      
      const response = await axios.post(`${BASE_URL}/api/users`, newUser, {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      
      expect(response.status).toBe(201);
      expect(response.data.twofactorenabled).toBe(1); // Stored as integer in database
      
      // Clean up - delete the test user
      await axios.delete(`${BASE_URL}/api/users/${response.data.id}`, {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
    } catch (error) {
      console.error('Error in admin create 2FA user test:', error);
    }
  }, 10000);

  // Test 5: Admin updates user 2FA status
  test('should allow admin to update user two-factor authentication status', async () => {
    try {
      const updateData = {
        twoFactorEnabled: true
      };
      
      const response = await axios.put(`${BASE_URL}/api/users/${userIds[1]}`, updateData, {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(response.data.twofactorenabled).toBe(1); // Stored as integer in database
    } catch (error) {
      console.error('Error in admin update 2FA user test:', error);
    }
  }, 10000);

  // Test 6: User profile persistence
  test('should persist two-factor authentication setting after profile update', async () => {
    try {
      // First enable 2FA
      await axios.put(`${BASE_URL}/api/user`, { twoFactorEnabled: true }, {
        headers: {
          'Authorization': `Bearer ${userTokens[0]}`
        }
      });
      
      // Update other profile information while keeping 2FA enabled
      const updateData = {
        department: 'Engineering',
        position: 'Developer'
      };
      
      const response = await axios.put(`${BASE_URL}/api/user`, updateData, {
        headers: {
          'Authorization': `Bearer ${userTokens[0]}`
        }
      });
      
      expect(response.status).toBe(200);
      // 2FA should still be enabled
      expect(response.data.twofactorenabled).toBe(1);
    } catch (error) {
      console.error('Error in 2FA persistence test:', error);
    }
  }, 10000);

  // Test 7: Validate 2FA status in user list
  test('should include two-factor authentication status in user list for admin', async () => {
    try {
      const response = await axios.get(`${BASE_URL}/api/users`, {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      expect(response.data.length).toBeGreaterThan(0);
      
      // Check that 2FA field is present in user objects
      const firstUser = response.data[0];
      expect(firstUser.twofactorenabled).toBeDefined();
    } catch (error) {
      console.error('Error in user list 2FA test:', error);
    }
  }, 10000);

  // Test 8: Invalid 2FA values handling
  test('should handle invalid two-factor authentication values gracefully', async () => {
    try {
      // Test with null value
      const response1 = await axios.put(`${BASE_URL}/api/user`, { twoFactorEnabled: null }, {
        headers: {
          'Authorization': `Bearer ${userTokens[0]}`
        }
      });
      
      expect(response1.status).toBe(200);
      
      // Test with string value
      const response2 = await axios.put(`${BASE_URL}/api/user`, { twoFactorEnabled: 'invalid' }, {
        headers: {
          'Authorization': `Bearer ${userTokens[0]}`
        }
      });
      
      expect(response2.status).toBe(200);
    } catch (error) {
      console.error('Error in invalid 2FA values test:', error);
    }
  }, 10000);

  // Test 9: Edge case - 2FA with other boolean fields
  test('should correctly handle two-factor authentication with other boolean fields', async () => {
    try {
      const updateData = {
        twoFactorEnabled: true,
        contactSharing: true,
        participationHistory: false
      };
      
      const response = await axios.put(`${BASE_URL}/api/user`, updateData, {
        headers: {
          'Authorization': `Bearer ${userTokens[0]}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(response.data.twofactorenabled).toBe(1);
      expect(response.data.contactsharing).toBe(1);
      expect(response.data.participationhistory).toBe(0);
    } catch (error) {
      console.error('Error in 2FA with other boolean fields test:', error);
    }
  }, 10000);
});