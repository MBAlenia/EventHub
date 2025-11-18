# Profile Edit Implementation Plan

This document details the implementation plan for the ProfileEditModal component.

## Current State Analysis

1. **Backend**: PUT endpoint for updating user profiles is already implemented
2. **Frontend**: ProfileModal component exists for viewing profiles
3. **Missing**: ProfileEditModal component for editing profiles

## Implementation Steps

### Step 1: Create ProfileEditModal Component

**File**: src/components/ProfileEditModal.jsx

**Features to Implement**:
1. Form fields for all user profile information
2. Form validation
3. Save and cancel functionality
4. Integration with the existing API

### Step 2: Update EventHub Component

**File**: src/components/EventHub.jsx

**Changes**:
1. Add state for showProfileEditModal
2. Add ProfileEditModal component to render conditionally
3. Update the "Modifier" button in ProfileModal to open ProfileEditModal

### Step 3: Add Form Validation

**Features**:
1. Client-side validation for required fields
2. Email format validation
3. Phone number format validation
4. Date format validation
5. Proper error messaging

### Step 4: Test Implementation

**Testing Scenarios**:
1. Successful profile update
2. Validation error handling
3. API error handling
4. Cancel functionality
5. Data persistence

## Component Structure

### ProfileEditModal.jsx

```jsx
import React, { useState, useEffect } from 'react';
import { XIcon, MailIcon, PhoneIcon, CalendarIcon, MapPinIcon, BriefcaseIcon, DollarSignIcon } from './Icons';

const ProfileEditModal = ({ user, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    joinDate: '',
    location: '',
    department: '',
    position: '',
    budgetPreference: '',
    profileVisibility: 'public',
    contactSharing: false,
    participationHistory: false
  });
  
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Initialize form data with user data
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        joinDate: user.joinDate || '',
        location: user.location || '',
        department: user.department || '',
        position: user.position || '',
        budgetPreference: user.budgetPreference || '',
        profileVisibility: user.profileVisibility || 'public',
        contactSharing: user.contactSharing || false,
        participationHistory: user.participationHistory || false
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Le nom est requis';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'L\'email est requis';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'L\'email n\'est pas valide';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setSaving(true);
    
    try {
      await onSave(formData);
      onClose();
    } catch (err) {
      console.error('Error saving profile:', err);
      // Handle error (show message to user)
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Modifier le Profil</h2>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              disabled={saving}
            >
              <XIcon />
            </button>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column - Personal Information */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Informations personnelles</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.name ? 'border-red-500' : 'border-gray-300'
                      }`}
                      disabled={saving}
                    />
                    {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <MailIcon className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          errors.email ? 'border-red-500' : 'border-gray-300'
                        }`}
                        disabled={saving}
                      />
                    </div>
                    {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <PhoneIcon className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={saving}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date d'arrivée</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <CalendarIcon className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="date"
                        name="joinDate"
                        value={formData.joinDate}
                        onChange={handleChange}
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={saving}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Localisation</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <MapPinIcon className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={saving}
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Right Column - Professional Information */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Informations professionnelles</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Département</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <BriefcaseIcon className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        name="department"
                        value={formData.department}
                        onChange={handleChange}
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={saving}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Poste</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <BriefcaseIcon className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        name="position"
                        value={formData.position}
                        onChange={handleChange}
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={saving}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Budget préféré (€/mois)</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <DollarSignIcon className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="number"
                        name="budgetPreference"
                        value={formData.budgetPreference}
                        onChange={handleChange}
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={saving}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Visibilité du profil</label>
                    <select
                      name="profileVisibility"
                      value={formData.profileVisibility}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={saving}
                    >
                      <option value="public">Public</option>
                      <option value="members">Membres uniquement</option>
                      <option value="private">Privé</option>
                    </select>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        name="contactSharing"
                        checked={formData.contactSharing}
                        onChange={handleChange}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        disabled={saving}
                      />
                      <label className="ml-2 block text-sm text-gray-700">
                        Partager mes coordonnées
                      </label>
                    </div>
                    
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        name="participationHistory"
                        checked={formData.participationHistory}
                        onChange={handleChange}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        disabled={saving}
                      />
                      <label className="ml-2 block text-sm text-gray-700">
                        Rendre visible mon historique de participation
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-8 flex justify-end gap-3">
              <button 
                type="button"
                className="px-4 py-2 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                onClick={onClose}
                disabled={saving}
              >
                Annuler
              </button>
              <button 
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Enregistrement...
                  </>
                ) : 'Enregistrer'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfileEditModal;
```

## Integration with EventHub Component

### Changes to EventHub.jsx

1. Add new state:
```jsx
const [showProfileEditModal, setShowProfileEditModal] = useState(false);
```

2. Add ProfileEditModal to render:
```jsx
{/* Profile Edit Modal */}
{showProfileEditModal && currentUser && (
  <ProfileEditModal 
    user={currentUser} 
    onClose={() => setShowProfileEditModal(false)}
    onSave={handleSaveProfile}
  />
)}
```

3. Add save handler function:
```jsx
const handleSaveProfile = async (profileData) => {
  try {
    const updatedUser = await api.authAPI.updateUser(profileData);
    
    // Update current user state
    setCurrentUser(prev => ({
      ...prev,
      ...updatedUser
    }));
    
    // Show success message
    alert('Profil mis à jour avec succès');
  } catch (err) {
    console.error('Error updating profile:', err);
    alert('Erreur lors de la mise à jour du profil');
    throw err;
  }
};
```

4. Update the "Modifier" button in ProfileModal to open the edit modal:
```jsx
<button 
  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
  onClick={() => {
    onClose(); // Close the view modal
    // We'll need to trigger the edit modal from EventHub
    // This will require passing a callback to ProfileModal
  }}
>
  Modifier
</button>
```

Actually, a better approach would be to modify the ProfileModal to accept an onEdit callback:

In EventHub.jsx, update the ProfileModal usage:
```jsx
<ProfileModal 
  user={currentUser} 
  onClose={() => setShowProfileModal(false)} 
  onEdit={() => {
    setShowProfileModal(false);
    setShowProfileEditModal(true);
  }}
/>
```

And update ProfileModal.jsx to use the onEdit callback:
```jsx
const ProfileModal = ({ user, onClose, onEdit }) => {
  
  <button 
    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
    onClick={onEdit}
  >
    Modifier
  </button>
```

## Testing Plan

1. **Unit Tests**:
   - Form validation functions
   - API integration tests
   - Error handling

2. **Integration Tests**:
   - Profile viewing to editing flow
   - Data persistence
   - UI state management

3. **User Acceptance Tests**:
   - Successful profile update
   - Form validation errors
   - Cancel operation
   - Loading states

## Rollback Plan

If issues are encountered:
1. Revert ProfileEditModal.jsx
2. Revert changes to EventHub.jsx
3. Restore database from backup if needed
4. Revert any API changes (though the PUT endpoint is already implemented and working)