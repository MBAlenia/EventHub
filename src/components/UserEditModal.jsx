import React, { useState, useEffect } from 'react';
import { XIcon } from './Icons';
import { formatDateForInput } from '../utils/dateUtils';
import { useTranslation } from '../translations/TranslationContext';

const UserEditModal = ({ user, onClose, onSave }) => {
  const { t } = useTranslation();
  const [userData, setUserData] = useState({
    name: '',
    email: '',
    role: 'member',
    department: '',
    position: '',
    phone: '',
    joinDate: '',
    location: '',
    budgetPreference: '',
    profileVisibility: 'public',
    contactSharing: false,
    participationHistory: false,
    twoFactorEnabled: false,
    status: 'active'
  });

  useEffect(() => {
    if (user) {
      setUserData({
        name: user.name || '',
        email: user.email || '',
        role: user.role || 'member',
        department: user.department || '',
        position: user.position || '',
        phone: user.phone || '',
        joinDate: formatDateForInput(user.joinDate || user.joindate || ''),
        location: user.location || '',
        budgetPreference: user.budgetPreference || user.budgetpreference || '',
        profileVisibility: user.profileVisibility || user.profilevisibility || 'public',
        contactSharing: user.contactSharing !== undefined ? user.contactSharing : (user.contactsharing === 1),
        participationHistory: user.participationHistory !== undefined ? user.participationHistory : (user.participationhistory === 1),
        twoFactorEnabled: user.twoFactorEnabled !== undefined ? user.twoFactorEnabled : (user.twofactorenabled === 1),
        status: user.status || 'active'
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setUserData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(userData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">{t('members.editUser')}</h2>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-500"
              aria-label={t('common.close')}
            >
              <XIcon className="h-6 w-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('profileEdit.name')}</label>
                <input
                  type="text"
                  name="name"
                  value={userData.name}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  id="edit-user-name"
                  placeholder={t('profileEdit.namePlaceholder')}
                  autoComplete="name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('profileEdit.email')}</label>
                <input
                  type="email"
                  name="email"
                  value={userData.email}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  id="edit-user-email"
                  placeholder={t('common.emailPlaceholder')}
                  autoComplete="email"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('members.role')}</label>
                <select
                  name="role"
                  value={userData.role}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  id="edit-user-role"
                  aria-label={t('members.role')}
                >
                  <option value="member">{t('members.member')}</option>
                  <option value="organizer">{t('members.organizer')}</option>
                  <option value="admin">{t('members.admin')}</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('profileEdit.department')}</label>
                <input
                  type="text"
                  name="department"
                  value={userData.department}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  id="edit-user-department"
                  placeholder={t('profileEdit.departmentPlaceholder')}
                  autoComplete="organization"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('profileEdit.position')}</label>
                <input
                  type="text"
                  name="position"
                  value={userData.position}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  id="edit-user-position"
                  placeholder={t('profileEdit.positionPlaceholder')}
                  autoComplete="organization-title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('profileEdit.budgetPreference')}</label>
                <input
                  type="number"
                  name="budgetPreference"
                  value={userData.budgetPreference}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  id="edit-user-budget"
                  placeholder={t('profileEdit.budgetPreferencePlaceholder')}
                  autoComplete="transaction-currency"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('profileEdit.location')}</label>
                <input
                  type="text"
                  name="location"
                  value={userData.location}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  id="edit-user-location"
                  placeholder={t('profileEdit.locationPlaceholder')}
                  autoComplete="address-level2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('profileEdit.profileVisibility')}</label>
                <select
                  name="profileVisibility"
                  value={userData.profileVisibility}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  id="edit-user-visibility"
                  aria-label={t('profileEdit.profileVisibility')}
                >
                  <option value="public">{t('profileEdit.public')}</option>
                  <option value="members">{t('profileEdit.membersOnly')}</option>
                  <option value="private">{t('profileEdit.private')}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="contactSharing"
                  checked={userData.contactSharing}
                  onChange={handleChange}
                  className="h-4 w-4 text-blue-600 rounded"
                />
                <label className="ml-2 text-sm text-gray-700">{t('profileEdit.contactSharing')}</label>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="participationHistory"
                  checked={userData.participationHistory}
                  onChange={handleChange}
                  className="h-4 w-4 text-blue-600 rounded"
                />
                <label className="ml-2 text-sm text-gray-700">{t('profileEdit.participationHistory')}</label>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="twoFactorEnabled"
                  checked={userData.twoFactorEnabled}
                  onChange={handleChange}
                  className="h-4 w-4 text-blue-600 rounded"
                />
                <label className="ml-2 text-sm text-gray-700">{t('profileEdit.twoFactorAuth')}</label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('members.status')}</label>
              <select
                name="status"
                value={userData.status}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                id="edit-user-status"
                aria-label={t('members.status')}
              >
                <option value="active">{t('members.active')}</option>
                <option value="inactive">{t('members.inactive')}</option>
                <option value="suspended">{t('members.suspended')}</option>
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                {t('common.save')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UserEditModal;