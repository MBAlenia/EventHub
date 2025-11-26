import React, { useState, useEffect } from 'react';
import { XIcon } from './Icons';
import { useTranslation } from '../translations/TranslationContext';
import { notificationsAPI } from '../api';

const NotificationPreferencesModal = ({ onClose, currentUser }) => {
  const [preferences, setPreferences] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Default notification types
  const notificationTypes = [
    { id: 'event_created', name: 'Nouvel événement créé' },
    { id: 'event_updated', name: 'Événement mis à jour' },
    { id: 'event_cancelled', name: 'Événement annulé' },
    { id: 'proposal_submitted', name: 'Nouvelle proposition soumise' },
    { id: 'proposal_approved', name: 'Proposition approuvée' },
    { id: 'reminder', name: 'Rappels d\'événement' },
    { id: 'general', name: 'Annonces générales' }
  ];

  // Initialize preferences
  useEffect(() => {
    const fetchPreferences = async () => {
      try {
        const userPreferences = await api.notificationsAPI.getPreferences();
        
        // Convert array to object for easier access
        const prefsObj = {};
        userPreferences.forEach(pref => {
          prefsObj[pref.eventtype] = {
            emailEnabled: pref.emailenabled,
            pushEnabled: pref.pushenabled,
            inAppEnabled: pref.inappenabled
          };
        });
        
        // Set default preferences for any missing types
        notificationTypes.forEach(type => {
          if (!prefsObj[type.id]) {
            prefsObj[type.id] = {
              emailEnabled: true,
              pushEnabled: true,
              inAppEnabled: true
            };
          }
        });
        
        setPreferences(prefsObj);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching preferences:', err);
        // Set default preferences if fetch fails
        const defaultPrefs = {};
        notificationTypes.forEach(type => {
          defaultPrefs[type.id] = {
            emailEnabled: true,
            pushEnabled: true,
            inAppEnabled: true
          };
        });
        setPreferences(defaultPrefs);
        setLoading(false);
      }
    };
    
    fetchPreferences();
  }, []);

  const handlePreferenceChange = (eventType, channel, value) => {
    setPreferences(prev => ({
      ...prev,
      [eventType]: {
        ...prev[eventType],
        [channel]: value
      }
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Save each preference
      const savePromises = Object.keys(preferences).map(eventType => {
        return api.notificationsAPI.updatePreferences(eventType, preferences[eventType]);
      });
      
      await Promise.all(savePromises);
      
      // Close the modal after saving
      onClose();
    } catch (err) {
      console.error('Error saving preferences:', err);
      if (typeof onSaveError === 'function') {
        onSaveError('Erreur', 'Erreur lors de l\'enregistrement des préférences');
      } else {
        console.error('Erreur lors de l\'enregistrement des préférences');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Préférences de notification</h2>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
              aria-label="Fermer"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>
          <div className="flex justify-center items-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">Préférences de notification</h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            aria-label="Fermer"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>
        
        <div className="space-y-6">
          <p className="text-gray-600">
            Choisissez comment vous souhaitez recevoir les notifications pour chaque type d'événement.
          </p>
          
          <div className="space-y-4">
            {notificationTypes.map(type => (
              <div key={type.id} className="border border-gray-200 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-3">{type.name}</h3>
                
                <div className="grid grid-cols-3 gap-3">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id={`${type.id}-email`}
                      checked={preferences[type.id]?.emailEnabled}
                      onChange={(e) => handlePreferenceChange(type.id, 'emailEnabled', e.target.checked)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor={`${type.id}-email`} className="ml-2 text-sm text-gray-700">
                      Email
                    </label>
                  </div>
                  
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id={`${type.id}-push`}
                      checked={preferences[type.id]?.pushEnabled}
                      onChange={(e) => handlePreferenceChange(type.id, 'pushEnabled', e.target.checked)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor={`${type.id}-push`} className="ml-2 text-sm text-gray-700">
                      Push
                    </label>
                  </div>
                  
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id={`${type.id}-inapp`}
                      checked={preferences[type.id]?.inAppEnabled}
                      onChange={(e) => handlePreferenceChange(type.id, 'inAppEnabled', e.target.checked)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor={`${type.id}-inapp`} className="ml-2 text-sm text-gray-700">
                      Dans l'app
                    </label>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Annuler
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationPreferencesModal;