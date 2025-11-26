import React, { useState, useEffect } from 'react';
import { XIcon, SearchIcon, UsersIcon, TrashIcon } from './Icons';
import { useTranslation } from '../translations/TranslationContext';
import { eventsAPI, usersAPI } from '../api';

const ParticipantManagementModal = ({ event, onClose, onUpdateEvent, onSuccess, onError }) => {
  const [participants, setParticipants] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState('');
  const [addingParticipant, setAddingParticipant] = useState(false);

  // Fetch participants and all users
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Get event participants
        const eventParticipants = await eventsAPI.getEventParticipants(event.id);
        setParticipants(eventParticipants);
        
        // Get all users for the add participant dropdown
        const users = await usersAPI.getAllUsers();
        setAllUsers(users);
      } catch (error) {
        console.error('Error fetching data:', error);
        if (typeof onError === 'function') {
          onError('Erreur', 'Erreur lors du chargement des données');
        } else {
          console.error('Erreur lors du chargement des données');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [event.id]);

  // Filter users who are not already participants
  const availableUsers = allUsers.filter(user => 
    !participants.some(participant => participant.id === user.id) &&
    user.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Add a participant to the event
  const handleAddParticipant = async () => {
    if (!selectedUser) {
      if (typeof onError === 'function') {
        onError('Erreur', 'Veuillez sélectionner un utilisateur');
      } else {
        console.log('Veuillez sélectionner un utilisateur');
      }
      return;
    }

    try {
      setAddingParticipant(true);
      // Add participant to event
      await eventsAPI.addParticipant(event.id, selectedUser);
      
      // Refresh participants list
      const updatedParticipants = await eventsAPI.getEventParticipants(event.id);
      setParticipants(updatedParticipants);
      
      // Update the event in the parent component
      if (onUpdateEvent) {
        const updatedEvent = { ...event, participants: updatedParticipants.length };
        onUpdateEvent(updatedEvent);
      }
      
      // Reset selection
      setSelectedUser('');
      setSearchQuery('');
      if (typeof onSuccess === 'function') {
        onSuccess('Succès', 'Participant ajouté avec succès');
      } else {
        console.log('Participant ajouté avec succès');
      }
    } catch (error) {
      console.error('Error adding participant:', error);
      if (typeof onError === 'function') {
        onError('Erreur', 'Erreur lors de l\'ajout du participant: ' + error.message);
      } else {
        console.error('Erreur lors de l\'ajout du participant: ' + error.message);
      }
    } finally {
      setAddingParticipant(false);
    }
  };

  // Remove a participant from the event
  const handleRemoveParticipant = async (userId, userName) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir retirer ${userName} de cet événement ?`)) {
      return;
    }

    try {
      // Remove participant from event
      await eventsAPI.removeParticipant(event.id, userId);
      
      // Refresh participants list
      const updatedParticipants = await eventsAPI.getEventParticipants(event.id);
      setParticipants(updatedParticipants);
      
      // Update the event in the parent component
      if (onUpdateEvent) {
        const updatedEvent = { ...event, participants: updatedParticipants.length };
        onUpdateEvent(updatedEvent);
      }
      
      if (typeof onSuccess === 'function') {
        onSuccess('Succès', 'Participant retiré avec succès');
      } else {
        console.log('Participant retiré avec succès');
      }
    } catch (error) {
      console.error('Error removing participant:', error);
      if (typeof onError === 'function') {
        onError('Erreur', 'Erreur lors du retrait du participant: ' + error.message);
      } else {
        console.error('Erreur lors du retrait du participant: ' + error.message);
      }
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-2xl w-full p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Gestion des participants</h2>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <XIcon className="w-6 h-6" />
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
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Gestion des participants</h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XIcon className="w-6 h-6" />
          </button>
        </div>
        
        <div className="mb-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-2">{event.title}</h3>
          <p className="text-gray-600 mb-4">
            {participants.length} participant{participants.length !== 1 ? 's' : ''} inscrit{participants.length !== 1 ? 's' : ''}
          </p>
          
          {/* Add participant section */}
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <h4 className="font-medium text-gray-900 mb-3">Ajouter un participant</h4>
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <SearchIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Rechercher un utilisateur..."
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            
            {searchQuery && availableUsers.length > 0 && (
              <div className="mt-2 max-h-40 overflow-y-auto border border-gray-200 rounded-md">
                {availableUsers.map(user => (
                  <div 
                    key={user.id}
                    className={`p-2 hover:bg-gray-100 cursor-pointer ${selectedUser === user.id ? 'bg-blue-50' : ''}`}
                    onClick={() => setSelectedUser(user.id)}
                  >
                    <div className="flex items-center">
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900">{user.name}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            <div className="mt-3 flex gap-2">
              <select
                value={selectedUser}
                onChange={(e) => setSelectedUser(e.target.value)}
                className="flex-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
              >
                <option value="">Sélectionner un utilisateur</option>
                {availableUsers.map(user => (
                  <option key={user.id} value={user.id}>
                    {user.name} ({user.email})
                  </option>
                ))}
              </select>
              <button
                onClick={handleAddParticipant}
                disabled={addingParticipant || !selectedUser}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {addingParticipant ? 'Ajout...' : 'Ajouter'}
              </button>
            </div>
          </div>
          
          {/* Participants list */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Participants inscrits</h4>
            {participants.length === 0 ? (
              <div className="text-center py-8">
                <UsersIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun participant</h3>
                <p className="mt-1 text-sm text-gray-500">Aucun participant n'est inscrit à cet événement.</p>
              </div>
            ) : (
              <div className="border border-gray-200 rounded-md overflow-hidden">
                <ul className="divide-y divide-gray-200">
                  {participants.map(participant => (
                    <li key={participant.id} className="px-4 py-4 flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-900">{participant.name}</p>
                          <p className="text-sm text-gray-500">{participant.email}</p>
                          <p className="text-xs text-gray-400">
                            Inscrit le {new Date(participant.registration_date).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemoveParticipant(participant.id, participant.name)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="ml-3 inline-flex justify-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};

export default ParticipantManagementModal;