// Site Member Filtering Test
// This test verifies that members can only see events and proposals from their own site

const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:5002';

// Test users from different sites
const testUsers = [
  {
    name: 'France Member',
    email: 'france.member@test.com',
    password: 'password123',
    role: 'member',
    site: 'France'
  },
  {
    name: 'Spain Member',
    email: 'spain.member@test.com',
    password: 'password123',
    role: 'member',
    site: 'Spain'
  }
];

// User tokens and IDs
let tokens = {};
let userIds = {};

describe('Site Member Filtering', () => {
  // Increase timeout for integration tests
  jest.setTimeout(30000);

  // Test 1: User Registration and Authentication
  describe('User Authentication', () => {
    test('should register users with site information', async () => {
      for (const user of testUsers) {
        try {
          const response = await axios.post(`${BASE_URL}/api/register`, {
            name: user.name,
            email: user.email,
            password: user.password,
            role: user.role,
            site: user.site
          });
          
          expect(response.status).toBe(201);
          expect(response.data.token).toBeDefined();
          expect(response.data.user).toBeDefined();
          expect(response.data.user.email).toBe(user.email);
          expect(response.data.user.site).toBe(user.site);
          
          tokens[user.role + user.site] = response.data.token;
          userIds[user.role + user.site] = response.data.user.id;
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
            expect(loginResponse.data.user.site).toBe(user.site);
            
            tokens[user.role + user.site] = loginResponse.data.token;
            userIds[user.role + user.site] = loginResponse.data.user.id;
          } else {
            throw error;
          }
        }
      }
    });
  });

  // Test 2: Site-based Event Filtering for Members
  describe('Site-based Event Filtering for Members', () => {
    test('France member should only see France events or events accessible to all sites', async () => {
      const response = await axios.get(`${BASE_URL}/api/events`, {
        headers: {
          'Authorization': `Bearer ${tokens.memberFrance}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      
      // Check that all returned events are from France site or accessible to all sites
      if (response.data.length > 0) {
        response.data.forEach(event => {
          expect(event.site === 'France' || event.accessibleToAllSites === true).toBe(true);
        });
      }
    });
    
    test('Spain member should only see Spain events or events accessible to all sites', async () => {
      const response = await axios.get(`${BASE_URL}/api/events`, {
        headers: {
          'Authorization': `Bearer ${tokens.memberSpain}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      
      // Check that all returned events are from Spain site or accessible to all sites
      if (response.data.length > 0) {
        response.data.forEach(event => {
          expect(event.site === 'Spain' || event.accessibleToAllSites === true).toBe(true);
        });
      }
    });
  });

  // Test 3: Site-based Proposal Filtering for Members
  describe('Site-based Proposal Filtering for Members', () => {
    test('France member should only see France proposals or proposals accessible to all sites', async () => {
      const response = await axios.get(`${BASE_URL}/api/proposals`, {
        headers: {
          'Authorization': `Bearer ${tokens.memberFrance}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      
      // Check that all returned proposals are from France site or accessible to all sites
      if (response.data.length > 0) {
        response.data.forEach(proposal => {
          expect(proposal.site === 'France' || proposal.accessibleToAllSites === true).toBe(true);
        });
      }
    });
    
    test('Spain member should only see Spain proposals or proposals accessible to all sites', async () => {
      const response = await axios.get(`${BASE_URL}/api/proposals`, {
        headers: {
          'Authorization': `Bearer ${tokens.memberSpain}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      
      // Check that all returned proposals are from Spain site or accessible to all sites
      if (response.data.length > 0) {
        response.data.forEach(proposal => {
          expect(proposal.site === 'Spain' || proposal.accessibleToAllSites === true).toBe(true);
        });
      }
    });
  });
});