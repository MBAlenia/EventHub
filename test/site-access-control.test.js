// Site Access Control Test
// This test verifies that site-based access control works correctly

const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:5002';

// Test users from different sites
const testUsers = [
  {
    name: 'France Admin',
    email: 'france.admin@example.com',
    password: 'password123',
    role: 'admin',
    site: 'France'
  },
  {
    name: 'Spain Admin',
    email: 'spain.admin@example.com',
    password: 'password123',
    role: 'admin',
    site: 'Spain'
  },
  {
    name: 'France Organizer',
    email: 'france.organizer@example.com',
    password: 'password123',
    role: 'organizer',
    site: 'France'
  }
];

// User tokens and IDs
let tokens = {};
let userIds = {};
let userSites = {};

describe('Site Access Control', () => {
  // Increase timeout for integration tests
  jest.setTimeout(30000);

  // Test 1: User Registration with Sites
  describe('User Registration with Sites', () => {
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
          userSites[user.role + user.site] = user.site;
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
            userSites[user.role + user.site] = user.site;
          } else {
            throw error;
          }
        }
      }
    });
  });

  // Test 2: Site-based Event Creation
  describe('Site-based Event Creation', () => {
    let franceEventId = null;
    let spainEventId = null;
    
    test('France admin should create event for France site', async () => {
      const eventData = {
        title: 'France Site Event',
        description: 'This is a test event for France site',
        date: '2025-12-01',
        time: '14:00',
        endDate: '2025-12-01',
        endTime: '16:00',
        location: 'Paris',
        maxParticipants: 50,
        minParticipants: 10,
        budget: 1000.00,
        category: 'training',
        pricePerParticipant: 20.00,
        eventType: 'onsite',
        site: 'France',
        siteColor: '#0055A4',
        siteFlag: '🇫🇷'
      };
      
      const response = await axios.post(`${BASE_URL}/api/events`, eventData, {
        headers: {
          'Authorization': `Bearer ${tokens.adminFrance}`
        }
      });
      
      expect(response.status).toBe(201);
      expect(response.data.title).toBe(eventData.title);
      expect(response.data.site).toBe('France');
      expect(response.data.siteColor).toBe('#0055A4');
      expect(response.data.siteFlag).toBe('🇫🇷');
      expect(response.data.id).toBeDefined();
      
      franceEventId = response.data.id;
    });
    
    test('Spain admin should create event for Spain site', async () => {
      const eventData = {
        title: 'Spain Site Event',
        description: 'This is a test event for Spain site',
        date: '2025-12-02',
        time: '15:00',
        endDate: '2025-12-02',
        endTime: '17:00',
        location: 'Madrid',
        maxParticipants: 40,
        minParticipants: 5,
        budget: 800.00,
        category: 'seminar',
        pricePerParticipant: 25.00,
        eventType: 'onsite',
        site: 'Spain',
        siteColor: '#AA151B',
        siteFlag: '🇪🇸'
      };
      
      const response = await axios.post(`${BASE_URL}/api/events`, eventData, {
        headers: {
          'Authorization': `Bearer ${tokens.adminSpain}`
        }
      });
      
      expect(response.status).toBe(201);
      expect(response.data.title).toBe(eventData.title);
      expect(response.data.site).toBe('Spain');
      expect(response.data.siteColor).toBe('#AA151B');
      expect(response.data.siteFlag).toBe('🇪🇸');
      expect(response.data.id).toBeDefined();
      
      spainEventId = response.data.id;
    });
    
    test('France admin should not be able to create event for Spain site', async () => {
      const eventData = {
        title: 'Unauthorized Spain Event',
        description: 'This event should not be created by France admin',
        date: '2025-12-03',
        time: '16:00',
        endDate: '2025-12-03',
        endTime: '18:00',
        location: 'Barcelona',
        maxParticipants: 30,
        minParticipants: 5,
        budget: 600.00,
        category: 'eventParty',
        pricePerParticipant: 30.00,
        eventType: 'onsite',
        site: 'Spain' // Trying to create event for Spain site
      };
      
      try {
        await axios.post(`${BASE_URL}/api/events`, eventData, {
          headers: {
            'Authorization': `Bearer ${tokens.adminFrance}`
          }
        });
        
        // If we reach here, the test should fail
        expect(true).toBe(false);
      } catch (error) {
        expect(error.response.status).toBe(403);
        expect(error.response.data.error).toBe('Access denied. Admins can only create events for their own site.');
      }
    });
  });

  // Test 3: Site-based Event Management
  describe('Site-based Event Management', () => {
    let franceEventId = null;
    
    // Create a France event first
    beforeAll(async () => {
      const eventData = {
        title: 'France Event for Management Test',
        description: 'This is a test event for management',
        date: '2025-12-04',
        time: '17:00',
        endDate: '2025-12-04',
        endTime: '19:00',
        location: 'Lyon',
        maxParticipants: 25,
        minParticipants: 5,
        budget: 500.00,
        category: 'salon',
        pricePerParticipant: 15.00,
        eventType: 'onsite',
        site: 'France'
      };
      
      const response = await axios.post(`${BASE_URL}/api/events`, eventData, {
        headers: {
          'Authorization': `Bearer ${tokens.adminFrance}`
        }
      });
      
      franceEventId = response.data.id;
    });
    
    test('France admin should be able to update France event', async () => {
      const updateData = {
        title: 'Updated France Event',
        description: 'This event has been updated',
        location: 'Marseille'
      };
      
      const response = await axios.put(`${BASE_URL}/api/events/${franceEventId}`, updateData, {
        headers: {
          'Authorization': `Bearer ${tokens.adminFrance}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(response.data.title).toBe(updateData.title);
      expect(response.data.description).toBe(updateData.description);
      expect(response.data.location).toBe(updateData.location);
    });
    
    test('Spain admin should not be able to update France event', async () => {
      const updateData = {
        title: 'Unauthorized Update',
        description: 'This update should be rejected'
      };
      
      try {
        await axios.put(`${BASE_URL}/api/events/${franceEventId}`, updateData, {
          headers: {
            'Authorization': `Bearer ${tokens.adminSpain}`
          }
        });
        
        // If we reach here, the test should fail
        expect(true).toBe(false);
      } catch (error) {
        expect(error.response.status).toBe(403);
        expect(error.response.data.error).toBe('Access denied. Admins can only update events from their own site.');
      }
    });
    
    test('France admin should be able to delete France event', async () => {
      const response = await axios.delete(`${BASE_URL}/api/events/${franceEventId}`, {
        headers: {
          'Authorization': `Bearer ${tokens.adminFrance}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(response.data.message).toBe('Event deleted successfully');
      expect(response.data.event.id).toBe(franceEventId);
    });
  });

  // Test 4: Site-based Event Filtering
  describe('Site-based Event Filtering', () => {
    test('should filter events by site', async () => {
      // Get events for France site only
      const response = await axios.get(`${BASE_URL}/api/events?site=France`);
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      
      // Check that all returned events are from France site
      if (response.data.length > 0) {
        response.data.forEach(event => {
          expect(event.site).toBe('France');
        });
      }
    });
  });
});