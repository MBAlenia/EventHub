import React from 'react';
import { XIcon, MailIcon, PhoneIcon, CalendarIcon, MapPinIcon, BriefcaseIcon, DollarSignIcon } from './Icons';
import { useTranslation } from '../translations/TranslationContext';

const ProfileModal = ({ user, onClose, onEdit }) => {
  const { t } = useTranslation();
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">{t('profile.title')}</h2>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <XIcon />
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1">
              <div className="bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl p-6 text-white">
                <div className="flex flex-col items-center">
                  <div className="w-24 h-24 rounded-full bg-white bg-opacity-20 flex items-center justify-center text-3xl font-bold mb-4">
                    {user.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <h3 className="text-xl font-bold">{user.name}</h3>
                  <p className="text-blue-100">{user.email}</p>
                  <span className={`mt-2 px-3 py-1 rounded-full text-sm font-medium ${
                    user.role === 'super-admin' ? 'bg-purple-100 text-purple-800' :
                    user.role === 'admin' ? 'bg-red-100 text-red-800' :
                    user.role === 'organizer' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {user.role === 'super-admin' ? t('members.roles.superAdmin') : 
                     user.role === 'admin' ? t('members.roles.admin') : 
                     user.role === 'organizer' ? t('members.roles.organizer') : t('members.roles.member')}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="md:col-span-2">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-3">{t('profile.personalInfo')}</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <MailIcon className="w-5 h-5 text-gray-400" />
                      <span>{user.email}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <PhoneIcon className="w-5 h-5 text-gray-400" />
                      <span>{user.phone || t('common.notProvided')}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <CalendarIcon className="w-5 h-5 text-gray-400" />
                      <span>{t('profile.joinDate')}: {user.joinDate || t('common.notProvided')}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <MapPinIcon className="w-5 h-5 text-gray-400" />
                      <span>{user.location || t('common.notProvided')}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <BriefcaseIcon className="w-5 h-5 text-gray-400" />
                      <span>{user.position || t('common.notProvided')} - {user.department || t('common.notProvided')}</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold mb-3">{t('profile.preferences')}</h3>
                  <div className="space-y-3">
                    <div>
                      <p className="font-medium">{t('profile.interests')}</p>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {user.interests ? user.interests.map((interest, index) => (
                          <span key={index} className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs">
                            {interest}
                          </span>
                        )) : <span className="text-gray-500">{t('common.notProvided')}</span>}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <DollarSignIcon className="w-5 h-5 text-gray-400" />
                      <span>{t('profile.budget')}: {user.budgetPreference ? `${user.budgetPreference}€/mois` : t('common.notProvided')}</span>
                    </div>
                    
                    <div>
                      <p className="font-medium">{t('profile.availability')}</p>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {user.availability ? user.availability.map((avail, index) => (
                          <span key={index} className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                            {avail}
                          </span>
                        )) : <span className="text-gray-500">{t('common.notProvided')}</span>}
                      </div>
                    </div>
                    
                    <div>
                      <p className="font-medium">{t('profile.dietary')}</p>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {user.dietaryRestrictions ? user.dietaryRestrictions.map((restriction, index) => (
                          <span key={index} className="px-2 py-1 bg-orange-100 text-orange-800 rounded-full text-xs">
                            {restriction}
                          </span>
                        )) : <span className="text-gray-500">{t('common.notProvided')}</span>}
                      </div>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold mb-3">{t('profile.privacy')}</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span>{t('profile.visibility')}</span>
                      <span className="font-medium">
                        {user.profileVisibility === 'public' && t('profile.public')}
                        {user.profileVisibility === 'members' && t('profile.members')}
                        {user.profileVisibility === 'private' && t('profile.private')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>{t('profile.contactSharing')}</span>
                      <span className="font-medium">
                        {user.contactSharing ? t('profile.enabled') : t('profile.disabled')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>{t('profile.participationHistory')}</span>
                      <span className="font-medium">
                        {user.participationHistory ? t('profile.visible') : t('profile.hidden')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-6 flex justify-end gap-3">
            <button 
              className="px-4 py-2 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50"
              onClick={onClose}
            >
              {t('common.close')}
            </button>
            <button 
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              onClick={onEdit}
            >
              {t('common.edit')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;