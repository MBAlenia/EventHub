// Test script for proposal editing and deletion functionality
const fs = require('fs');

console.log('Proposal Editing and Deletion Test Script');
console.log('========================================');

// Test data for proposal creation
const testProposalData = {
  title: 'Test Proposal',
  description: 'This is a test proposal for validation',
  justification: 'This proposal is beneficial for the community',
  estimatedBudget: '500.00',
  proposedDates: 'Week-end du 15-16 mars 2026',
  targetParticipants: '20',
  suggestedVendors: 'Test Vendor',
  attachments: 'https://example.com/attachment.pdf'
};

// Test data for proposal update
const updatedProposalData = {
  title: 'Updated Test Proposal',
  description: 'This is an updated test proposal for validation',
  justification: 'This updated proposal is beneficial for the community',
  estimatedBudget: '750.00',
  proposedDates: 'Week-end du 22-23 mars 2026',
  targetParticipants: '25',
  suggestedVendors: 'Updated Test Vendor',
  attachments: 'https://example.com/updated-attachment.pdf'
};

// Function to simulate login and get token
async function login() {
  try {
    const response = await fetch('http://localhost:5002/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'jean.dupont@example.com',
        password: 'password123'
      })
    });
    
    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Login successful');
      return data.token;
    } else {
      console.log('❌ Login failed:', data.error);
      return null;
    }
  } catch (error) {
    console.log('❌ Login error:', error.message);
    return null;
  }
}

// Function to create a test proposal
async function createTestProposal(token) {
  try {
    const response = await fetch('http://localhost:5002/api/proposals', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(testProposalData)
    });
    
    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Test proposal creation successful');
      return data.id;
    } else {
      console.log('❌ Test proposal creation failed:', data.error);
      return null;
    }
  } catch (error) {
    console.log('❌ Test proposal creation error:', error.message);
    return null;
  }
}

// Function to update a proposal
async function updateProposal(token, proposalId) {
  try {
    const response = await fetch(`http://localhost:5002/api/proposals/${proposalId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(updatedProposalData)
    });
    
    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Proposal update successful');
      return true;
    } else {
      console.log('❌ Proposal update failed:', data.error);
      return false;
    }
  } catch (error) {
    console.log('❌ Proposal update error:', error.message);
    return false;
  }
}

// Function to delete a proposal
async function deleteProposal(token, proposalId) {
  try {
    const response = await fetch(`http://localhost:5002/api/proposals/${proposalId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Proposal deletion successful');
      return true;
    } else {
      console.log('❌ Proposal deletion failed:', data.error);
      return false;
    }
  } catch (error) {
    console.log('❌ Proposal deletion error:', error.message);
    return false;
  }
}

// Function to get all proposals
async function getAllProposals(token) {
  try {
    const response = await fetch('http://localhost:5002/api/proposals', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Get all proposals successful');
      return data;
    } else {
      console.log('❌ Get all proposals failed:', data.error);
      return null;
    }
  } catch (error) {
    console.log('❌ Get all proposals error:', error.message);
    return null;
  }
}

// Function to test if values are equal (handling numeric formats)
function valuesEqual(backendValue, expectedValue, key) {
  // For numeric fields, convert both to numbers for comparison
  if (key === 'estimatedBudget' || key === 'targetParticipants') {
    const backendNum = parseFloat(backendValue);
    const expectedNum = parseFloat(expectedValue);
    return backendNum === expectedNum;
  }
  
  // For other fields, use string comparison
  return String(backendValue) === String(expectedValue);
}

// Main test function
async function runTest() {
  console.log('Starting proposal editing and deletion test...\n');
  
  // Step 1: Login
  console.log('Step 1: Logging in...');
  const token = await login();
  
  if (!token) {
    console.log('Test failed: Could not login');
    return;
  }
  
  // Step 2: Create test proposal
  console.log('\nStep 2: Creating test proposal...');
  const proposalId = await createTestProposal(token);
  
  if (!proposalId) {
    console.log('Test failed: Could not create test proposal');
    return;
  }
  
  // Step 3: Update proposal
  console.log('\nStep 3: Updating proposal...');
  const updateSuccess = await updateProposal(token, proposalId);
  
  if (!updateSuccess) {
    console.log('Test failed: Could not update proposal');
    return;
  }
  
  // Step 4: Verify updated proposal
  console.log('\nStep 4: Verifying updated proposal...');
  const proposals = await getAllProposals(token);
  
  if (!proposals) {
    console.log('Test failed: Could not get proposals');
    return;
  }
  
  const updatedProposal = proposals.find(p => p.id === proposalId);
  if (!updatedProposal) {
    console.log('Test failed: Updated proposal not found');
    return;
  }
  
  // Check if the proposal was updated correctly
  let isUpdatedCorrectly = true;
  for (const [key, value] of Object.entries(updatedProposalData)) {
    // Handle field name differences between frontend and backend
    const backendKey = key === 'estimatedBudget' ? 'estimatedbudget' :
                      key === 'proposedDates' ? 'proposeddates' :
                      key === 'targetParticipants' ? 'targetparticipants' :
                      key === 'suggestedVendors' ? 'suggestedvendors' : key;
    
    if (!valuesEqual(updatedProposal[backendKey], value, key)) {
      console.log(`❌ Field mismatch - ${key}: expected "${value}", got "${updatedProposal[backendKey]}"`);
      isUpdatedCorrectly = false;
    }
  }
  
  if (isUpdatedCorrectly) {
    console.log('✅ Proposal was updated correctly');
  } else {
    console.log('❌ Proposal was not updated correctly');
    return;
  }
  
  // Step 5: Delete proposal
  console.log('\nStep 5: Deleting proposal...');
  const deleteSuccess = await deleteProposal(token, proposalId);
  
  if (!deleteSuccess) {
    console.log('Test failed: Could not delete proposal');
    return;
  }
  
  // Step 6: Verify deletion
  console.log('\nStep 6: Verifying deletion...');
  const proposalsAfterDelete = await getAllProposals(token);
  
  if (!proposalsAfterDelete) {
    console.log('Test failed: Could not get proposals after deletion');
    return;
  }
  
  const deletedProposal = proposalsAfterDelete.find(p => p.id === proposalId);
  if (deletedProposal) {
    console.log('❌ Proposal was not deleted');
    return;
  } else {
    console.log('✅ Proposal was deleted successfully');
  }
  
  console.log('\n✅ All tests passed! Proposal editing and deletion functionality is working correctly.');
}

// Run the test
runTest().catch(console.error);