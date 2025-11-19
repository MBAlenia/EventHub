import React, { useState } from 'react';
import { BellIcon, UserIcon, LogOutIcon, SearchIcon, LogInIcon, MenuIcon, XIcon, CalendarIcon } from './Icons';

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
  eventsView,
  notifications
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isNotificationMenuOpen, setIsNotificationMenuOpen] = useState(false);

  // Function to handle profile icon click
  const handleProfileClick = (e) => {
    e.stopPropagation();
    // Toggle the menu open/close
    setIsProfileMenuOpen(!isProfileMenuOpen);
    // Close notification menu if open
    if (isNotificationMenuOpen) setIsNotificationMenuOpen(false);
  };

  // Function to handle notification icon click
  const handleNotificationClick = (e) => {
    e.stopPropagation();
    // Toggle the menu open/close
    setIsNotificationMenuOpen(!isNotificationMenuOpen);
    // Close profile menu if open
    if (isProfileMenuOpen) setIsProfileMenuOpen(false);
  };

  // Close menus when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (e) => {
      // Check if click is outside the profile menu
      if (isProfileMenuOpen && !e.target.closest('.profile-menu')) {
        setIsProfileMenuOpen(false);
      }
      // Check if click is outside the notification menu
      if (isNotificationMenuOpen && !e.target.closest('.notification-menu')) {
        setIsNotificationMenuOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isProfileMenuOpen, isNotificationMenuOpen]);

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <CalendarIcon className="h-8 w-8 text-blue-600" />
              <span className="ml-2 text-xl font-bold text-gray-900">EventHub</span>
              <span className="ml-2 text-sm text-gray-500">v2.7.0</span>
            </div>
          </div>
          
          {/* Mobile menu button */}
          <button 
            className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <XIcon className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
          </button>
          
          {/* Desktop navigation */}
          <div className="hidden md:flex items-center space-x-4">
            {!currentUser ? (
              <button 
                onClick={onShowLogin}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <LogInIcon className="w-4 h-4" />
                <span>Connexion</span>
              </button>
            ) : (
              <>
                <div className="relative notification-menu">
                  <button 
                    onClick={handleNotificationClick}
                    className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <BellIcon className="w-5 h-5" />
                    {unreadNotifications > 0 && (
                      <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-500"></span>
                    )}
                  </button>
                  
                  {isNotificationMenuOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg py-1 z-50 ring-1 ring-black ring-opacity-5">
                      <div className="px-4 py-3 border-b border-gray-200">
                        <div className="flex justify-between items-center">
                          <h3 className="text-sm font-medium text-gray-900">Notifications</h3>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {unreadNotifications} non lues
                          </span>
                        </div>
                      </div>
                      <div className="max-h-60 overflow-y-auto py-1">
                        <div className="px-4 py-3 text-center text-gray-500 text-sm">
                          Les notifications en temps réel seront affichées ici
                        </div>
                      </div>
                      <div className="px-4 py-3 border-t border-gray-200 flex justify-between">
                        <button 
                          onClick={() => {
                            setIsNotificationMenuOpen(false);
                            onShowNotifications && onShowNotifications();
                          }}
                          className="text-sm text-blue-600 hover:text-blue-800"
                        >
                          Voir toutes les notifications
                        </button>
                        {onShowNotificationPreferences && (
                          <button 
                            onClick={() => {
                              setIsNotificationMenuOpen(false);
                              onShowNotificationPreferences();
                            }}
                            className="text-sm text-gray-600 hover:text-gray-800"
                          >
                            Préférences
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="relative profile-menu">
                  <button 
                    onClick={handleProfileClick}
                    className="flex items-center text-sm rounded-full focus:outline-none"
                  >
                    <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                      {currentUser && currentUser.name.split(' ').map(n => n[0]).join('')}
                    </div>
                  </button>
                  
                  {isProfileMenuOpen && (
                    <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5 z-50">
                      <div className="px-4 py-2 border-b border-gray-200">
                        <p className="text-sm font-medium text-gray-900">{currentUser?.name}</p>
                        <p className="text-xs text-gray-500">{currentUser?.email}</p>
                      </div>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onShowProfile && onShowProfile();
                          setIsProfileMenuOpen(false);
                        }}
                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        <UserIcon className="w-4 h-4 inline mr-2" />
                        Mon profil
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onLogout && onLogout();
                          setIsProfileMenuOpen(false);
                        }}
                        className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                      >
                        <LogOutIcon className="w-4 h-4 inline mr-2" />
                        Déconnexion
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
        
        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden mt-4 pt-4 border-t border-gray-200 pb-4">
            {!currentUser ? (
              <button 
                onClick={() => {
                  onShowLogin();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <LogInIcon className="w-4 h-4" />
                <span>Connexion</span>
              </button>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center px-4">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-semibold">
                      {currentUser && currentUser.name.split(' ').map(n => n[0]).join('')}
                    </div>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">{currentUser?.name}</p>
                    <p className="text-xs text-gray-500">{currentUser?.email}</p>
                  </div>
                </div>
                
                <div className="space-y-2 px-4">
                  <button 
                    onClick={() => {
                      onShowProfile && onShowProfile();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md"
                  >
                    <UserIcon className="w-5 h-5 mr-3" />
                    Mon profil
                  </button>
                  
                  <button 
                    onClick={() => {
                      handleNotificationClick();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md relative"
                  >
                    <BellIcon className="w-5 h-5 mr-3" />
                    Notifications
                    {unreadNotifications > 0 && (
                      <span className="ml-auto inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-500 rounded-full">
                        {unreadNotifications}
                      </span>
                    )}
                  </button>
                  
                  <button 
                    onClick={() => {
                      onLogout && onLogout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center px-4 py-2 text-sm text-red-600 hover:bg-gray-100 rounded-md"
                  >
                    <LogOutIcon className="w-5 h-5 mr-3" />
                    Déconnexion
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;