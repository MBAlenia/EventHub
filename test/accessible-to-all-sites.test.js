// Accessible To All Sites Test
// This test verifies that events and proposals with accessibleToAllSites flag can be seen by members from all sites

const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:5002';

// Test users from different sites
const testUsers = [
  {
    name: 'France Admin',
    email: 'france.admin.accessible@test.com',
    password: 'password123',
    role: 'admin',
    site: 'France'
  },
  {
    name: 'France Member',
    email: 'france.member.accessible@test.com',
    password: 'password123',
    role: 'member',
    site: 'France'
  },
  {
    name: 'Spain Member',
    email: 'spain.member.accessible@test.com',
    password: 'password123',
    role: 'member',
    site: 'Spain'
  }
];

// User tokens and IDs
let tokens = {};
let userIds = {};

describe('Accessible To All Sites Feature', () => {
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

  // Test 2: Create Event Accessible To All Sites
  describe('Create Event Accessible To All Sites', () => {
    let testEventId = null;
    
    test('France admin should create event accessible to all sites', async () => {
      const eventData = {
        title: 'Global Event Accessible To All Sites',
        description: 'This event is accessible to all sites',
        date: '2025-12-01',
        time: '14:00',
        endDate: '2025-12-01',
        endTime: '16:00',
        location: 'Global Location',
        maxParticipants: 100,
        minParticipants: 10,
        budget: 5000.00,
        category: 'training',
        pricePerParticipant: 50.00,
        eventType: 'onsite',
        site: 'France',
        siteColor: '#0055A4',
        siteFlag: '🇫🇷',
        accessibleToAllSites: true
      };
      
      const response = await axios.post(`${BASE_URL}/api/events`, eventData, {
        headers: {
          'Authorization': `Bearer ${tokens.adminFrance}`
        }
      });
      
      expect(response.status).toBe(201);
      expect(response.data.title).toBe(eventData.title);
      expect(response.data.accessibleToAllSites).toBe(true);
      expect(response.data.id).toBeDefined();
      
      testEventId = response.data.id;
    });
    
    test('France member should see the global event', async () => {
      const response = await axios.get(`${BASE_URL}/api/events`, {
        headers: {
          'Authorization': `Bearer ${tokens.memberFrance}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      
      // Check that the global event is in the list
      const globalEvent = response.data.find(event => event.id === testEventId);
      expect(globalEvent).toBeDefined();
      expect(globalEvent.accessibleToAllSites).toBe(true);
    });
    
    test('Spain member should see the global event', async () => {
      const response = await axios.get(`${BASE_URL}/api/events`, {
        headers: {
          'Authorization': `Bearer ${tokens.memberSpain}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      
      // Check that the global event is in the list
      const globalEvent = response.data.find(event => event.id === testEventId);
      expect(globalEvent).toBeDefined();
      expect(globalEvent.accessibleToAllSites).toBe(true);
    });
  });

  // Test 3: Create Proposal Accessible To All Sites
  describe('Create Proposal Accessible To All Sites', () => {
    let testProposalId = null;
    
    test('France member should create proposal accessible to all sites', async () => {
      const proposalData = {
        title: 'Global Proposal Accessible To All Sites',
        description: 'This proposal is accessible to all sites',
        justification: 'This proposal benefits the entire organization',
        estimatedBudget: 2000.00,
        targetParticipants: 50,
        proposedDates: 'Weekend of December 15-16, 2025',
        site: 'France',
        siteColor: '#0055A4',
        siteFlag: '🇫🇷',
        accessibleToAllSites: true
      };
      
      const response = await axios.post(`${BASE_URL}/api/proposals`, proposalData, {
        headers: {
          'Authorization': `Bearer ${tokens.memberFrance}`
        }
      });
      
      expect(response.status).toBe(201);
      expect(response.data.title).toBe(proposalData.title);
      expect(response.data.accessibleToAllSites).toBe(true);
      expect(response.data.id).toBeDefined();
      
      testProposalId = response.data.id;
    });
    
    test('France member should see the global proposal', async () => {
      const response = await axios.get(`${BASE_URL}/api/proposals`, {
        headers: {
          'Authorization': `Bearer ${tokens.memberFrance}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      
      // Check that the global proposal is in the list
      const globalProposal = response.data.find(proposal => proposal.id === testProposalId);
      expect(globalProposal).toBeDefined();
      expect(globalProposal.accessibleToAllSites).toBe(true);
    });
    
    test('Spain member should see the global proposal', async () => {
      const response = await axios.get(`${BASE_URL}/api/proposals`, {
        headers: {
          'Authorization': `Bearer ${tokens.memberSpain}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      
      // Check that the global proposal is in the list
      const globalProposal = response.data.find(proposal => proposal.id === testProposalId);
      expect(globalProposal).toBeDefined();
      expect(globalProposal.accessibleToAllSites).toBe(true);
    });
  });
});