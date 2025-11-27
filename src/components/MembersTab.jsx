import React, { useState, useMemo } from 'react';
import { SearchIcon, UsersIcon, ShieldIcon, EditIcon, TrashIcon } from './Icons';
import UserEditModal from './UserEditModal';
import UserCreateModal from './UserCreateModal';
import { useTranslation } from '../translations/TranslationContext';

const MembersTab = ({ members, searchQuery, setSearchQuery, onUpdateMember, onDeleteMember, onCreateMember, onError, currentUser }) => {
  const { t } = useTranslation();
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
    if (window.confirm(t('members.confirmDelete', { name: member.name, email: member.email }))) {
      onDeleteMember(member.id);
    }
  };

  const handleSaveMember = async (updatedMemberData) => {
    try {
      await onUpdateMember(editingMember.id, updatedMemberData);
      setEditingMember(null);
    } catch (error) {
      console.error('Error saving member:', error);
      if (typeof onError === 'function') {
        onError(t('common.error'), t('members.errorSaving') + error.message);
      } else {
        console.error(t('members.errorSaving') + error.message);
      }
    }
  };

  const handleCreateMember = async (newMemberData) => {
    try {
      await onCreateMember(newMemberData);
      setShowCreateModal(false);
    } catch (error) {
      console.error('Error creating member:', error);
      if (typeof onError === 'function') {
        onError(t('common.error'), t('members.errorCreating') + error.message);
      } else {
        console.error(t('members.errorCreating') + error.message);
      }
    }
  };

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t('members.title')}</h2>
          <p className="text-gray-600">{t('members.description')}</p>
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
              placeholder={t('members.search')}
              autoComplete="off"
            />
          </div>
          
          <button 
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700" 
            aria-label={t('members.addMember')}
            onClick={() => setShowCreateModal(true)}
          >
            <UsersIcon className="w-4 h-4" aria-hidden="true" />
            <span>{t('members.addMember')}</span>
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
                {t('members.user')}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('members.role')}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('members.status')}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('members.lastActivity')}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('members.actions')}
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredMembers.map(member => (
              <tr key={member.id} className={`hover:bg-gray-50 ${(member.role === 'super-admin') ? 'opacity-70' : ''}`}>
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
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    member.role === 'super-admin' ? 'bg-purple-100 text-purple-800' :
                    member.role === 'admin' ? 'bg-red-100 text-red-800' :
                    member.role === 'organizer' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {t(`members.roles.${member.role === 'super-admin' ? 'superAdmin' : member.role}`)}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    member.status === 'active' ? 'bg-green-100 text-green-800' : 
                    member.status === 'inactive' ? 'bg-yellow-100 text-yellow-800' : 
                    'bg-red-100 text-red-800'
                  }`}>
                    {member.status === 'active' ? t('members.active') : 
                     member.status === 'inactive' ? t('members.inactive') : 
                     t('members.suspended')}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {member.lastActivity ? new Date(member.lastActivity).toLocaleDateString(t('members.locale')) : t('members.never')}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button 
                    className="text-blue-600 hover:text-blue-900 mr-3" 
                    aria-label={t('common.edit')}
                    onClick={() => handleEditMember(member)}
                  >
                    <EditIcon className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button 
                    className="text-red-600 hover:text-red-900" 
                    aria-label={t('common.delete')}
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
            <p className="text-gray-500">{t('members.noMembersFound')}</p>
          </div>
        )}
      </div>
      
      {selectedMembers.length > 0 && (
        <div className="mt-4 flex justify-between items-center">
          <p className="text-sm text-gray-600">
            {t('members.selectedCount', { count: selectedMembers.length })}
          </p>
          <div className="flex gap-2">
            <button 
              className="px-3 py-1 text-sm bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
              onClick={() => setSelectedMembers([])}
            >
              {t('common.cancel')}
            </button>
            <button 
              className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700"
              onClick={() => {
                if (window.confirm(t('members.confirmDeleteSelected', { count: selectedMembers.length }))) {
                  selectedMembers.forEach(id => onDeleteMember(id));
                  setSelectedMembers([]);
                }
              }}
            >
              {t('members.deleteSelected')}
            </button>
          </div>
        </div>
      )}
      
      {editingMember && (
        <UserEditModal
          user={editingMember}
          currentUser={currentUser}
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