import React, { useState } from 'react';
import { BellIcon, UserIcon, SettingsIcon, LogOutIcon, SearchIcon, LogInIcon } from './Icons';

const Header = ({ 
  currentUser, 
  userRole, 
  setUserRole,
  unreadNotifications, 
  onShowNotifications, 
  onShowNotificationPreferences, 
  onShowProfile, 
  onShowSettings, 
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
    <header className="bg-white shadow-sm border-b sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
              E
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">EventHub</h1>
              <p className="text-xs text-gray-500">Plateforme d'événements v2.0.0</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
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
                    className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <BellIcon className="w-5 h-5 text-gray-600" />
                    {unreadNotifications > 0 && (
                      <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                    )}
                  </button>
                  {isNotificationMenuOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg py-2 z-50 border border-gray-200">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <div className="flex justify-between items-center">
                          <h3 className="font-medium">Notifications</h3>
                          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                            {unreadNotifications} non lues
                          </span>
                        </div>
                      </div>
                      <div className="max-h-96 overflow-y-auto">
                        {/* Notification items would go here */}
                        <div className="px-4 py-3 text-center text-gray-500 text-sm">
                          Les notifications en temps réel seront affichées ici
                        </div>
                      </div>
                      <div className="px-4 py-2 border-t border-gray-100 flex justify-between">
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
                
                <button 
                  onClick={onShowSettings}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <SettingsIcon className="w-5 h-5 text-gray-600" />
                </button>
                
                <div className="relative profile-menu">
                  <button 
                    onClick={handleProfileClick}
                    className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-semibold"
                  >
                    {currentUser && currentUser.name.split(' ').map(n => n[0]).join('')}
                  </button>
                  {isProfileMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-50 border border-gray-200">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="font-medium">{currentUser?.name}</p>
                        <p className="text-sm text-gray-600">{currentUser?.email}</p>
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
                        Mon profil
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onShowSettings && onShowSettings();
                          setIsProfileMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
                      >
                        <SettingsIcon className="w-4 h-4" />
                        Paramètres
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
                        Déconnexion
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