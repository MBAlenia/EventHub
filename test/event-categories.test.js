// Event Categories Test
// This test verifies that the new event categories work correctly

const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:5002';

// Test users
const testUsers = [
  {
    name: 'Category Test Organizer',
    email: 'category.test.organizer@example.com',
    password: 'password123',
    role: 'organizer'
  }
];

// User tokens and IDs
let tokens = {};
let userIds = {};

describe('Event Categories', () => {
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
  });

  // Test 2: New Event Categories
  describe('New Event Categories', () => {
    let testEventId = null;
    
    const newCategories = [
      { value: 'training', label: 'Training' },
      { value: 'eventParty', label: 'Event/Party' },
      { value: 'seminar', label: 'Seminar' },
      { value: 'salon', label: 'Salon' }
    ];
    
    // Test each new category
    newCategories.forEach(category => {
      test(`should create event with ${category.label} category`, async () => {
        const eventData = {
          title: `${category.label} Test Event`,
          description: `This is a test event with ${category.label} category`,
          date: '2025-12-01',
          time: '14:00',
          endDate: '2025-12-01',
          endTime: '16:00',
          location: 'Test Location',
          maxParticipants: 50,
          minParticipants: 10,
          budget: 1000.00,
          category: category.value,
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
        expect(response.data.category).toBe(category.value);
        expect(response.data.id).toBeDefined();
        
        testEventId = response.data.id;
      });
    });
    
    // Test that existing categories still work
    test('should still support existing categories', async () => {
      const eventData = {
        title: 'Existing Category Test Event',
        description: 'This is a test event with existing category',
        date: '2025-12-02',
        time: '14:00',
        endDate: '2025-12-02',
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
      expect(response.data.category).toBe('professional');
      expect(response.data.id).toBeDefined();
    });
  });

  // Test 3: Event Filtering by New Categories
  describe('Event Filtering by Categories', () => {
    test('should filter events by new categories', async () => {
      // Get events filtered by training category
      const response = await axios.get(`${BASE_URL}/api/events?category=training`);
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      
      // Check that all returned events have the training category
      if (response.data.length > 0) {
        response.data.forEach(event => {
          expect(event.category).toBe('training');
        });
      }
    });
  });
});