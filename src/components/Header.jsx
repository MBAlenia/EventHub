import React, { useState } from 'react';
import { BellIcon, UserIcon, LogOutIcon, SearchIcon, LogInIcon, MenuIcon, XIcon, CalendarIcon } from './Icons';
import { useTranslation } from '../translations/TranslationContext';

const Header = ({ 
  currentUser, 
  userRole, 
  setUserRole,
  unreadNotifications, 
  onShowNotifications, 
  onShowNotificationPreferences, 
  onShowProfile, 
  onLogout,
  onShowLogin,
  searchQuery,
  onSearchChange,
  onViewToggle,
  eventsView
}) => {
  const { t } = useTranslation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  // Function to handle profile icon click
  const handleProfileClick = (e) => {
    e.stopPropagation();
    // Toggle the menu open/close
    setIsProfileMenuOpen(!isProfileMenuOpen);
  };

  // Function to handle notification icon click
  const handleNotificationClick = (e) => {
    e.stopPropagation();
    // Call onShowNotifications to display the notification panel
    onShowNotifications && onShowNotifications();
  };

  // Close menus when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (e) => {
      // Check if click is outside the profile menu
      if (isProfileMenuOpen && !e.target.closest('.profile-menu')) {
        setIsProfileMenuOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isProfileMenuOpen]);

  return (
    <header className="bg-white shadow-sm border-b sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
              {t('header.title').charAt(0)}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{t('header.title')}</h1>
              <p className="text-xs text-gray-500">{t('header.platform')}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {!currentUser ? (
              <button 
                onClick={onShowLogin}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <LogInIcon className="w-4 h-4" />
                <span>{t('header.login')}</span>
              </button>
            ) : (
              <>
                {/* Display user's sites with flag icons */}
                {currentUser.sites && currentUser.sites.length > 0 && (
                  <div className="flex items-center gap-2">
                    {currentUser.sites.map((siteObj, index) => (
                      <div key={index} className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded-full">
                        <span className="text-xs">{siteObj.site_flag || ''}</span>
                        <span className="text-xs font-medium">{siteObj.site || siteObj}</span>
                      </div>
                    ))}
                  </div>
                )}
                
                <button 
                  onClick={handleNotificationClick}
                  className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  aria-label={t('header.notifications')}
                >
                  <BellIcon className="w-5 h-5 text-gray-600" />
                  {unreadNotifications > 0 && (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                  )}
                </button>
                
                <div className="relative profile-menu">
                  <button 
                    onClick={handleProfileClick}
                    className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-semibold"
                    aria-label={t('header.profile')}
                  >
                    {currentUser && currentUser.name.split(' ').map(n => n[0]).join('')}
                  </button>
                  {isProfileMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-50 border border-gray-200">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="font-medium">{currentUser?.name}</p>
                        <p className="text-sm text-gray-600">{currentUser?.email}</p>
                        {/* Display user's sites in the profile menu */}
                        {currentUser.sites && currentUser.sites.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {currentUser.sites.map((siteObj, index) => (
                              <div key={index} className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded-full">
                                <span className="text-xs">{siteObj.site_flag || ''}</span>
                                <span className="text-xs">{siteObj.site || siteObj}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onShowProfile && onShowProfile();
                          setIsProfileMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
                      >
                        <UserIcon className="w-4 h-4" />
                        {t('header.profile')}
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onLogout && onLogout();
                          setIsProfileMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-gray-100 text-red-600 flex items-center gap-2"
                      >
                        <LogOutIcon className="w-4 h-4" />
                        {t('header.logout')}
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;