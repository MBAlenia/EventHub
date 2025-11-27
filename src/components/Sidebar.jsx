import React from 'react';
import { 
  CalendarIcon, 
  UsersIcon, 
  TrendingUpIcon, 
  SettingsIcon, 
  UserIcon, 
  ShieldIcon,
  BriefcaseIcon,
  CarIcon,
  UtensilsIcon,
  AwardIcon
} from './Icons';
import { useTranslation } from '../translations/TranslationContext';

const Sidebar = ({ activeTab, setActiveTab, userRole }) => {
  const { t } = useTranslation();
  
  const menuItems = [
    { id: 'events', label: t('nav.events'), icon: CalendarIcon, roles: ['member', 'organizer', 'admin'] },
    { id: 'proposals', label: t('nav.proposals'), icon: UsersIcon, roles: ['member', 'organizer', 'admin'] },
    { id: 'analytics', label: t('nav.analytics'), icon: TrendingUpIcon, roles: ['organizer', 'admin'] },
    { id: 'members', label: t('nav.members'), icon: UserIcon, roles: ['admin', 'super-admin'] },
    { id: 'admin', label: t('nav.admin'), icon: ShieldIcon, roles: ['admin', 'super-admin'] }
  ];

  const categoryItems = [
    { id: 'all', label: t('events.allCategories'), icon: null },
    { id: 'professional', label: t('categories.professional'), icon: BriefcaseIcon },
    { id: 'transport', label: t('categories.transport'), icon: CarIcon },
    { id: 'food', label: t('categories.food'), icon: UtensilsIcon },
    { id: 'recreation', label: t('categories.recreation'), icon: AwardIcon }
  ];

  const filteredMenuItems = menuItems.filter(item => item.roles.includes(userRole));

  return (
    <div className="hidden lg:block w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
        <nav className="mt-5 flex-1 px-2 space-y-1">
          <div className="space-y-1">
            {filteredMenuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`${
                    activeTab === item.id
                      ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-700'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  } group flex items-center px-3 py-2 text-sm font-medium rounded-r-lg w-full text-left transition-colors`}
                >
                  {Icon && (
                    <Icon className={`${
                      activeTab === item.id ? 'text-blue-700' : 'text-gray-500 group-hover:text-gray-700'
                    } flex-shrink-0 h-5 w-5 mr-3`} />
                  )}
                  {item.label}
                </button>
              );
            })}
          </div>
          
          <div className="mt-10">
            <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              {t('categories.title')}
            </h3>
            <div className="mt-2 space-y-1">
              {categoryItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    className="text-gray-700 hover:bg-gray-50 hover:text-gray-900 group flex items-center px-3 py-2 text-sm font-medium rounded-lg w-full text-left transition-colors"
                  >
                    {Icon && (
                      <Icon className="text-gray-500 group-hover:text-gray-700 flex-shrink-0 h-5 w-5 mr-3" />
                    )}
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </nav>
      </div>
      
      <div className="flex-shrink-0 flex border-t border-gray-200 p-4">
        <button className="flex-shrink-0 w-full group block">
          <div className="flex items-center">
            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-medium">
              {userRole === 'admin' ? 'A' : userRole === 'organizer' ? 'O' : 'U'}
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                {t('sidebar.settings')}
              </p>
              <p className="text-xs font-medium text-gray-500 group-hover:text-gray-700">
                {t('sidebar.manageAccount')}
              </p>
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;