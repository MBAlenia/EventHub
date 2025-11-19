import React, { useState, useMemo } from 'react';
import { SearchIcon, UsersIcon, ShieldIcon, EditIcon, TrashIcon } from './Icons';
import UserEditModal from './UserEditModal';
import UserCreateModal from './UserCreateModal';

const MembersTab = ({ members, searchQuery, setSearchQuery, onUpdateMember, onDeleteMember, onCreateMember }) => {
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [editingMember, setEditingMember] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Filter members based on search query
  const filteredMembers = useMemo(() => {
    if (!searchQuery) return members;
    
    const query = searchQuery.toLowerCase();
    return members.filter(member => 
      member.name.toLowerCase().includes(query) || 
      member.email.toLowerCase().includes(query) ||
      (member.department && member.department.toLowerCase().includes(query)) ||
      member.role.toLowerCase().includes(query)
    );
  }, [members, searchQuery]);

  const handleSelectMember = (memberId) => {
    if (selectedMembers.includes(memberId)) {
      setSelectedMembers(selectedMembers.filter(id => id !== memberId));
    } else {
      setSelectedMembers([...selectedMembers, memberId]);
    }
  };

  const handleSelectAll = () => {
    if (selectedMembers.length === filteredMembers.length) {
      setSelectedMembers([]);
    } else {
      setSelectedMembers(filteredMembers.map(member => member.id));
    }
  };

  const handleEditMember = (member) => {
    setEditingMember(member);
  };

  const handleDeleteMember = (member) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur ${member.name} (${member.email}) ?`)) {
      onDeleteMember(member.id);
    }
  };

  const handleSaveMember = async (updatedMemberData) => {
    try {
      await onUpdateMember(editingMember.id, updatedMemberData);
      setEditingMember(null);
    } catch (error) {
      console.error('Error saving member:', error);
      alert('Erreur lors de l\'enregistrement du membre: ' + error.message);
    }
  };

  const handleCreateMember = async (newMemberData) => {
    try {
      await onCreateMember(newMemberData);
      setShowCreateModal(false);
    } catch (error) {
      console.error('Error creating member:', error);
      alert('Erreur lors de la création du membre: ' + error.message);
    }
  };

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gestion des membres</h2>
          <p className="text-gray-600">Gérez les utilisateurs et leurs permissions</p>
        </div>
        
        <div className="flex flex-wrap gap-3">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <SearchIcon className="h-4 w-4 text-gray-400" aria-hidden="true" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Rechercher des membres..."
              autoComplete="off"
            />
          </div>
          
          <button 
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700" 
            aria-label="Ajouter un membre"
            onClick={() => setShowCreateModal(true)}
          >
            <UsersIcon className="w-4 h-4" aria-hidden="true" />
            <span>Ajouter un membre</span>
          </button>
        </div>
      </div>
      
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <input
                  type="checkbox"
                  checked={selectedMembers.length === filteredMembers.length && filteredMembers.length > 0}
                  onChange={handleSelectAll}
                  className="h-4 w-4 text-blue-600 rounded"
                />
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Utilisateur
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Rôle
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Statut
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Dernière activité
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredMembers.map(member => (
              <tr key={member.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={selectedMembers.includes(member.id)}
                    onChange={() => handleSelectMember(member.id)}
                    className="h-4 w-4 text-blue-600 rounded"
                  />
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="text-2xl mr-3">
                      {member.avatar || '👤'}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">{member.name}</div>
                      <div className="text-sm text-gray-500">{member.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                    {member.role}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                    Actif
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {member.lastActivity ? new Date(member.lastActivity).toLocaleDateString('fr-FR') : 'N/A'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button 
                    className="text-blue-600 hover:text-blue-900 mr-3" 
                    aria-label="Modifier"
                    onClick={() => handleEditMember(member)}
                  >
                    <EditIcon className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button 
                    className="text-red-600 hover:text-red-900" 
                    aria-label="Supprimer"
                    onClick={() => handleDeleteMember(member)}
                  >
                    <TrashIcon className="w-4 h-4" aria-hidden="true" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {filteredMembers.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">Aucun membre trouvé</p>
          </div>
        )}
      </div>
      
      {selectedMembers.length > 0 && (
        <div className="mt-4 flex justify-between items-center">
          <p className="text-sm text-gray-600">
            {selectedMembers.length} membre(s) sélectionné(s)
          </p>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">
              Modifier le rôle
            </button>
            <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
              Supprimer
            </button>
          </div>
        </div>
      )}

      {editingMember && (
        <UserEditModal
          user={editingMember}
          onClose={() => setEditingMember(null)}
          onSave={handleSaveMember}
        />
      )}
      
      {showCreateModal && (
        <UserCreateModal
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreateMember}
        />
      )}
    </div>
  );
};

export default MembersTab;