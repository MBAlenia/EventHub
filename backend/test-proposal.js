const http = require('http');

// First, let's login to get a token
const loginData = JSON.stringify({
  email: 'jean.dupont@example.com',
  password: 'password123'
});

const loginOptions = {
  hostname: 'localhost',
  port: 5002,
  path: '/api/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': loginData.length
  }
};

const loginReq = http.request(loginOptions, res => {
  let loginData = '';
  res.on('data', d => {
    loginData += d;
  });
  
  res.on('end', () => {
    const loginResponse = JSON.parse(loginData);
    console.log('Login Status:', res.statusCode);
    
    if (res.statusCode === 200) {
      const token = loginResponse.token;
      console.log('Token received');
      
      // Now test creating a proposal
      const proposalData = JSON.stringify({
        title: 'Test Proposal',
        description: 'This is a test proposal for validation',
        justification: 'Testing the proposal creation functionality',
        estimatedBudget: 1000,
        proposedDates: 'Week-end du 15-16 janvier 2026',
        targetParticipants: 20,
        suggestedVendors: 'Test Vendor',
        attachments: '',
        submittedBy: 'Jean Dupont',
        anonymous: false,
        private: false
      });
      
      const proposalOptions = {
        hostname: 'localhost',
        port: 5002,
        path: '/api/proposals',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'Content-Length': proposalData.length
        }
      };
      
      const proposalReq = http.request(proposalOptions, res => {
        let proposalResponseData = '';
        res.on('data', d => {
          proposalResponseData += d;
        });
        
        res.on('end', () => {
          console.log('Proposal Creation Status:', res.statusCode);
          if (res.statusCode === 201) {
            console.log('Proposal created successfully');
            console.log('Response:', proposalResponseData);
            
            // Now test getting all proposals
            const getProposalsOptions = {
              hostname: 'localhost',
              port: 5002,
              path: '/api/proposals',
              method: 'GET',
              headers: {
                'Authorization': `Bearer ${token}`
              }
            };
            
            const getProposalsReq = http.request(getProposalsOptions, res => {
              let proposalsData = '';
              res.on('data', d => {
                proposalsData += d;
              });
              
              res.on('end', () => {
                console.log('Get Proposals Status:', res.statusCode);
                if (res.statusCode === 200) {
                  console.log('Proposals retrieved successfully');
                  const proposals = JSON.parse(proposalsData);
                  console.log(`Found ${proposals.length} proposals`);
                } else {
                  console.log('Error retrieving proposals:', proposalsData);
                }
              });
            });
            
            getProposalsReq.on('error', error => {
              console.error('Error getting proposals:', error);
            });
            
            getProposalsReq.end();
          } else {
            console.log('Error creating proposal:', proposalResponseData);
          }
        });
      });
      
      proposalReq.on('error', error => {
        console.error('Error creating proposal:', error);
      });
      
      proposalReq.write(proposalData);
      proposalReq.end();
    } else {
      console.log('Login failed:', loginData);
    }
  });
});

loginReq.on('error', error => {
  console.error('Login error:', error);
});

loginReq.write(loginData);
loginReq.end();