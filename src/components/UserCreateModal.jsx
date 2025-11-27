import React, { useState, useEffect } from 'react';
import { XIcon } from './Icons';
import { formatDateForInput } from '../utils/dateUtils';
import { useTranslation } from '../translations/TranslationContext';

const UserCreateModal = ({ onClose, onCreate, onError }) => {
  const { t } = useTranslation();
  const [sites, setSites] = useState([]);
  const [loadingSites, setLoadingSites] = useState(true);
  
  const [userData, setUserData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'member',
    department: '',
    position: '',
    phone: '',
    joinDate: formatDateForInput(new Date()), // Today's date by default
    location: '',
    site: '', // Add site field
    budgetPreference: '',
    profileVisibility: 'public',
    contactSharing: false,
    participationHistory: false,
    twoFactorEnabled: false
  });

  // Fetch all sites when component mounts
  useEffect(() => {
    const fetchSites = async () => {
      try {
        const response = await fetch('/api/users/sites', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        
        if (response.ok) {
          const sitesData = await response.json();
          setSites(sitesData);
        }
      } catch (error) {
        console.error('Error fetching sites:', error);
      } finally {
        setLoadingSites(false);
      }
    };

    fetchSites();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setUserData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Basic validation
    if (!userData.name || !userData.email || !userData.password) {
      if (typeof onError === 'function') {
        onError(t('common.error'), t('members.errorCreating') + t('common.required'));
      } else {
        console.log(t('members.errorCreating') + t('common.required'));
      }
      return;
    }
    onCreate(userData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">{t('members.addMember')}</h2>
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
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('profileEdit.name')} *</label>
                <input
                  type="text"
                  name="name"
                  value={userData.name}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  id="create-user-name"
                  placeholder={t('profileEdit.name')}
                  autoComplete="name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('profileEdit.email')} *</label>
                <input
                  type="email"
                  name="email"
                  value={userData.email}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  id="create-user-email"
                  placeholder={t('common.emailPlaceholder')}
                  autoComplete="email"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('common.password')} *</label>
                <input
                  type="password"
                  name="password"
                  value={userData.password}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  id="create-user-password"
                  placeholder={t('common.passwordPlaceholder')}
                  autoComplete="new-password"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('members.role')}</label>
                <select
                  name="role"
                  value={userData.role}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  id="create-user-role"
                  aria-label={t('members.role')}
                >
                  <option value="member">{t('members.roles.member')}</option>
                  <option value="organizer">{t('members.roles.organizer')}</option>
                  <option value="admin">{t('members.roles.admin')}</option>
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
                  id="create-user-department"
                  placeholder={t('profileEdit.department')}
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
                  id="create-user-position"
                  placeholder={t('profileEdit.position')}
                  autoComplete="organization-title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('profileEdit.phone')}</label>
                <input
                  type="text"
                  name="phone"
                  value={userData.phone}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('profileEdit.joinDate')}</label>
                <input
                  type="date"
                  name="joinDate"
                  value={userData.joinDate}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('profileEdit.site')}</label>
                {loadingSites ? (
                  <div className="w-full px-3 py-2 border border-gray-300 rounded-lg">
                    {t('common.loading')}
                  </div>
                ) : (
                  <select
                    name="site"
                    value={userData.site}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    id="create-user-site"
                  >
                    <option value="">{t('common.select')}</option>
                    {sites.map((site, index) => (
                      <option key={index} value={site}>{site}</option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('profileEdit.budget')}</label>
                <input
                  type="number"
                  name="budgetPreference"
                  value={userData.budgetPreference}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('profileEdit.visibility')}</label>
                <select
                  name="profileVisibility"
                  value={userData.profileVisibility}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="public">{t('profile.public')}</option>
                  <option value="private">{t('profile.private')}</option>
                  <option value="contacts">{t('profile.members')}</option>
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
                <label className="ml-2 text-sm text-gray-700">{t('profileEdit.participation')}</label>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="twoFactorEnabled"
                  checked={userData.twoFactorEnabled}
                  onChange={handleChange}
                  className="h-4 w-4 text-blue-600 rounded"
                />
                <label className="ml-2 text-sm text-gray-700">{t('profile.twoFactorEnabled')}</label>
              </div>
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

export default UserCreateModal;