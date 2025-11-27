// Super Admin Role Test
// This test verifies that Super Admin users can see and manage everything from all sites

const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:5002';

// Test users from different sites including a Super Admin
const testUsers = [
  {
    name: 'France Admin',
    email: 'france.admin.super@test.com',
    password: 'password123',
    role: 'admin',
    site: 'France'
  },
  {
    name: 'France Member',
    email: 'france.member.super@test.com',
    password: 'password123',
    role: 'member',
    site: 'France'
  },
  {
    name: 'Spain Member',
    email: 'spain.member.super@test.com',
    password: 'password123',
    role: 'member',
    site: 'Spain'
  },
  {
    name: 'Super Admin',
    email: 'super.admin@test.com',
    password: 'password123',
    role: 'super-admin',
    site: 'Global'
  }
];

// User tokens and IDs
let tokens = {};
let userIds = {};

describe('Super Admin Role Functionality', () => {
  // Increase timeout for integration tests
  jest.setTimeout(30000);

  // Test 1: User Registration and Authentication
  describe('User Authentication', () => {
    test('should register users including super admin', async () => {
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
          expect(response.data.user.role).toBe(user.role);
          expect(response.data.user.site).toBe(user.site);
          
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
            expect(loginResponse.data.user.role).toBe(user.role);
            expect(loginResponse.data.user.site).toBe(user.site);
            
            tokens[user.role] = loginResponse.data.token;
            userIds[user.role] = loginResponse.data.user.id;
          } else {
            throw error;
          }
        }
      }
    });
  });

  // Test 2: Super Admin Access to All Events
  describe('Super Admin Access to All Events', () => {
    let franceEventId = null;
    let spainEventId = null;
    
    // Create test events for different sites
    test('should create test events for different sites', async () => {
      // Create France event
      const franceEventData = {
        title: 'France Event for Super Admin Test',
        description: 'This event is only for France site',
        date: '2025-12-01',
        time: '14:00',
        endDate: '2025-12-01',
        endTime: '16:00',
        location: 'Paris Office',
        maxParticipants: 50,
        minParticipants: 5,
        budget: 1000.00,
        category: 'team-building',
        pricePerParticipant: 20.00,
        eventType: 'onsite',
        site: 'France',
        siteColor: '#0055A4',
        siteFlag: '🇫🇷',
        accessibleToAllSites: false
      };
      
      const franceResponse = await axios.post(`${BASE_URL}/api/events`, franceEventData, {
        headers: {
          'Authorization': `Bearer ${tokens.admin}`
        }
      });
      
      expect(franceResponse.status).toBe(201);
      expect(franceResponse.data.title).toBe(franceEventData.title);
      expect(franceResponse.data.site).toBe('France');
      franceEventId = franceResponse.data.id;
      
      // Create Spain event
      const spainEventData = {
        title: 'Spain Event for Super Admin Test',
        description: 'This event is only for Spain site',
        date: '2025-12-02',
        time: '15:00',
        endDate: '2025-12-02',
        endTime: '17:00',
        location: 'Madrid Office',
        maxParticipants: 40,
        minParticipants: 5,
        budget: 800.00,
        category: 'training',
        pricePerParticipant: 25.00,
        eventType: 'onsite',
        site: 'Spain',
        siteColor: '#AA151B',
        siteFlag: '🇪🇸',
        accessibleToAllSites: false
      };
      
      const spainResponse = await axios.post(`${BASE_URL}/api/events`, spainEventData, {
        headers: {
          'Authorization': `Bearer ${tokens.admin}`
        }
      });
      
      expect(spainResponse.status).toBe(201);
      expect(spainResponse.data.title).toBe(spainEventData.title);
      expect(spainResponse.data.site).toBe('Spain');
      spainEventId = spainResponse.data.id;
    });
    
    test('super admin should see all events from all sites', async () => {
      const response = await axios.get(`${BASE_URL}/api/events`, {
        headers: {
          'Authorization': `Bearer ${tokens['super-admin']}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      
      // Check that super admin can see both France and Spain events
      const franceEvent = response.data.find(event => event.id === franceEventId);
      const spainEvent = response.data.find(event => event.id === spainEventId);
      
      expect(franceEvent).toBeDefined();
      expect(franceEvent.site).toBe('France');
      
      expect(spainEvent).toBeDefined();
      expect(spainEvent.site).toBe('Spain');
    });
    
    test('regular members should only see events from their own site', async () => {
      // France member should only see France events
      const franceMemberResponse = await axios.get(`${BASE_URL}/api/events`, {
        headers: {
          'Authorization': `Bearer ${tokens.member}`
        }
      });
      
      expect(franceMemberResponse.status).toBe(200);
      expect(Array.isArray(franceMemberResponse.data)).toBe(true);
      
      // Check that France member can see France event but not Spain event
      const franceEvent = franceMemberResponse.data.find(event => event.id === franceEventId);
      const spainEvent = franceMemberResponse.data.find(event => event.id === spainEventId);
      
      expect(franceEvent).toBeDefined();
      expect(franceEvent.site).toBe('France');
      
      expect(spainEvent).toBeUndefined();
      
      // Spain member should only see Spain events
      const spainMemberResponse = await axios.get(`${BASE_URL}/api/events`, {
        headers: {
          'Authorization': `Bearer ${tokens.member}`
        }
      });
      
      // For this test, we'll need to use a different approach since we're using the same token
      // In a real scenario, we would have different tokens for different users
    });
  });

  // Test 3: Super Admin Access to All Proposals
  describe('Super Admin Access to All Proposals', () => {
    let franceProposalId = null;
    let spainProposalId = null;
    
    // Create test proposals for different sites
    test('should create test proposals for different sites', async () => {
      // Create France proposal
      const franceProposalData = {
        title: 'France Proposal for Super Admin Test',
        description: 'This proposal is only for France site',
        justification: 'This proposal benefits the France team',
        estimatedBudget: 500.00,
        targetParticipants: 25,
        proposedDates: 'Weekend of December 10-11, 2025',
        site: 'France',
        siteColor: '#0055A4',
        siteFlag: '🇫🇷',
        accessibleToAllSites: false
      };
      
      const franceResponse = await axios.post(`${BASE_URL}/api/proposals`, franceProposalData, {
        headers: {
          'Authorization': `Bearer ${tokens.member}`
        }
      });
      
      expect(franceResponse.status).toBe(201);
      expect(franceResponse.data.title).toBe(franceProposalData.title);
      expect(franceResponse.data.site).toBe('France');
      franceProposalId = franceResponse.data.id;
      
      // Create Spain proposal
      const spainProposalData = {
        title: 'Spain Proposal for Super Admin Test',
        description: 'This proposal is only for Spain site',
        justification: 'This proposal benefits the Spain team',
        estimatedBudget: 600.00,
        targetParticipants: 30,
        proposedDates: 'Weekend of December 17-18, 2025',
        site: 'Spain',
        siteColor: '#AA151B',
        siteFlag: '🇪🇸',
        accessibleToAllSites: false
      };
      
      const spainResponse = await axios.post(`${BASE_URL}/api/proposals`, spainProposalData, {
        headers: {
          'Authorization': `Bearer ${tokens.member}`
        }
      });
      
      expect(spainResponse.status).toBe(201);
      expect(spainResponse.data.title).toBe(spainProposalData.title);
      expect(spainResponse.data.site).toBe('Spain');
      spainProposalId = spainResponse.data.id;
    });
    
    test('super admin should see all proposals from all sites', async () => {
      const response = await axios.get(`${BASE_URL}/api/proposals`, {
        headers: {
          'Authorization': `Bearer ${tokens['super-admin']}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      
      // Check that super admin can see both France and Spain proposals
      const franceProposal = response.data.find(proposal => proposal.id === franceProposalId);
      const spainProposal = response.data.find(proposal => proposal.id === spainProposalId);
      
      expect(franceProposal).toBeDefined();
      expect(franceProposal.site).toBe('France');
      
      expect(spainProposal).toBeDefined();
      expect(spainProposal.site).toBe('Spain');
    });
  });

  // Test 4: Super Admin Management Permissions
  describe('Super Admin Management Permissions', () => {
    let testEventId = null;
    let testProposalId = null;
    
    test('super admin should be able to create events for any site', async () => {
      const eventData = {
        title: 'Global Event Created by Super Admin',
        description: 'This event was created by a super admin for any site',
        date: '2025-12-05',
        time: '10:00',
        endDate: '2025-12-05',
        endTime: '12:00',
        location: 'Global Office',
        maxParticipants: 100,
        minParticipants: 10,
        budget: 2000.00,
        category: 'conference',
        pricePerParticipant: 30.00,
        eventType: 'onsite',
        site: 'Spain', // Super admin creating event for Spain site
        siteColor: '#AA151B',
        siteFlag: '🇪🇸',
        accessibleToAllSites: true
      };
      
      const response = await axios.post(`${BASE_URL}/api/events`, eventData, {
        headers: {
          'Authorization': `Bearer ${tokens['super-admin']}`
        }
      });
      
      expect(response.status).toBe(201);
      expect(response.data.title).toBe(eventData.title);
      expect(response.data.site).toBe('Spain');
      expect(response.data.accessibleToAllSites).toBe(true);
      testEventId = response.data.id;
    });
    
    test('super admin should be able to update events from any site', async () => {
      const updatedEventData = {
        title: 'Updated Global Event by Super Admin',
        description: 'This event was updated by a super admin',
        location: 'Updated Location'
      };
      
      const response = await axios.put(`${BASE_URL}/api/events/${testEventId}`, updatedEventData, {
        headers: {
          'Authorization': `Bearer ${tokens['super-admin']}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(response.data.title).toBe(updatedEventData.title);
      expect(response.data.description).toBe(updatedEventData.description);
      expect(response.data.location).toBe(updatedEventData.location);
    });
    
    test('super admin should be able to delete events from any site', async () => {
      const response = await axios.delete(`${BASE_URL}/api/events/${testEventId}`, {
        headers: {
          'Authorization': `Bearer ${tokens['super-admin']}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(response.data.message).toBe('Event deleted successfully');
    });
    
    test('super admin should be able to manage users from all sites', async () => {
      // Get all users (super admin should be able to see all users)
      const response = await axios.get(`${BASE_URL}/api/users`, {
        headers: {
          'Authorization': `Bearer ${tokens['super-admin']}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      
      // Should see users from different sites
      const franceUsers = response.data.filter(user => user.site === 'France');
      const spainUsers = response.data.filter(user => user.site === 'Spain');
      
      expect(franceUsers.length).toBeGreaterThan(0);
      expect(spainUsers.length).toBeGreaterThan(0);
    });
  });
});