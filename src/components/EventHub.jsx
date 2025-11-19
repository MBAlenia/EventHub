import React, { useState, useEffect } from 'react';
import api from '../api';
import Header from './Header';
import LoginModal from './LoginModal';
import EventList from './EventList';
import CreateEventModal from './CreateEventModal';
import CreateProposalModal from './CreateProposalModal';
import ProfileModal from './ProfileModal';
import EventDetailsModal from './EventDetailsModal';
import NotificationPanel from './NotificationPanel';
import UserManagementModal from './UserManagementModal';
import { PlusIcon, SearchIcon, GridIcon, ListIcon, CalendarIcon, UsersIcon, TrendingUpIcon, XIcon, DownloadIcon, UploadIcon, UserPlusIcon, ShieldIcon, EditIcon, TrashIcon, CameraIcon, VideoIcon, FileIcon, LockIcon, UnlockIcon, ThumbsUpIcon, ThumbsDownIcon, MessageSquareIcon, BarChartIcon, PieChartIcon, MenuIcon, ChevronDownIcon, ChevronUpIcon, ChevronLeftIcon, ChevronRightIcon, CheckIcon, AlertCircleIcon, InfoIcon, HelpCircleIcon, HeartIcon, ShareIcon, DollarSignIcon, CheckCircleIcon, ClockIcon, MapPinIcon, FilterIcon, StarIcon, UserIcon, LogInIcon, LogOutIcon, EyeIcon, EyeOffIcon, KeyIcon, MailIcon, PhoneIcon, BriefcaseIcon, CarIcon, UtensilsIcon, AwardIcon } from './Icons';

const EventHub = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState('events');
  const [userRole, setUserRole] = useState('member');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showNewProposalModal, setShowNewProposalModal] = useState(false);
  const [showEventDetails, setShowEventDetails] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [eventsView, setEventsView] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [showCreateEventModal, setShowCreateEventModal] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [events, setEvents] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [members, setMembers] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [activeMembers, setActiveMembers] = useState([]);
  const [proposalsForVoting, setProposalsForVoting] = useState([]);
  const [averageSatisfaction, setAverageSatisfaction] = useState(0);
  const [showUserManagementModal, setShowUserManagementModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Fetch current user data
  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const userData = await api.authAPI.getCurrentUser();
        
        // Parse JSON strings to arrays/objects for the ProfileModal
        const formattedUser = {
          ...userData,
          interests: userData.interests ? JSON.parse(userData.interests) : [],
          availability: userData.availability ? JSON.parse(userData.availability) : [],
          dietaryRestrictions: userData.dietaryRestrictions ? JSON.parse(userData.dietaryRestrictions) : [],
          socialLogins: userData.socialLogins ? JSON.parse(userData.socialLogins) : [],
          budgetPreference: userData.budgetpreference || userData.budgetPreference,
          joinDate: userData.joindate || userData.joinDate,
          profileVisibility: userData.profilevisibility || userData.profileVisibility,
          contactSharing: userData.contactsharing !== undefined ? userData.contactsharing : userData.contactSharing,
          participationHistory: userData.participationhistory !== undefined ? userData.participationhistory : userData.participationHistory,
          twoFactorEnabled: userData.twofactorenabled !== undefined ? userData.twofactorenabled : userData.twoFactorEnabled
        };
        
        setCurrentUser(formattedUser);
        setUserRole(formattedUser.role);
      } catch (err) {
        console.error('Error fetching current user:', err);
        onLogout();
      }
    };
    
    fetchCurrentUser();
  }, [onLogout]);

  // Handle edit member
  const handleEditMember = (member) => {
    // Format member data for the modal
    const formattedMember = {
      ...member,
      interests: member.interests ? (() => {
        try {
          return Array.isArray(member.interests) ? member.interests : JSON.parse(member.interests);
        } catch (e) {
          return [];
        }
      })() : [],
      availability: member.availability ? (() => {
        try {
          return Array.isArray(member.availability) ? member.availability : JSON.parse(member.availability);
        } catch (e) {
          return [];
        }
      })() : [],
      dietaryRestrictions: member.dietaryRestrictions ? (() => {
        try {
          return Array.isArray(member.dietaryRestrictions) ? member.dietaryRestrictions : JSON.parse(member.dietaryRestrictions);
        } catch (e) {
          return [];
        }
      })() : [],
      socialLogins: member.socialLogins ? (() => {
        try {
          return Array.isArray(member.socialLogins) ? member.socialLogins : JSON.parse(member.socialLogins);
        } catch (e) {
          return [];
        }
      })() : [],
      budgetPreference: member.budgetpreference || member.budgetPreference,
      joinDate: member.joindate || member.joinDate,
      profileVisibility: member.profilevisibility || member.profileVisibility,
      contactSharing: member.contactsharing !== undefined ? member.contactsharing : member.contactSharing,
      participationHistory: member.participationhistory !== undefined ? member.participationhistory : member.participationHistory,
      twoFactorEnabled: member.twofactorenabled !== undefined ? member.twofactorenabled : member.twoFactorEnabled
    };
    setSelectedUser(formattedMember);
    setShowUserManagementModal(true);
  };

  // Handle delete member
  const handleDeleteMember = async (memberId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce membre ?')) {
      try {
        await api.usersAPI.deleteUser(memberId);
        // Refresh members list
        const membersData = await api.usersAPI.getAllUsers();
        // Add lastActivity field to each member for display
        const membersWithActivity = membersData.map(member => ({
          ...member,
          lastActivity: member.updatedat || member.createdat || new Date().toISOString()
        }));
        setMembers(membersWithActivity);
        setActiveMembers(membersWithActivity);
        alert('Membre supprimé avec succès');
      } catch (err) {
        console.error('Error deleting member:', err);
        alert('Erreur lors de la suppression du membre');
      }
    }
  };

  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch events
        const eventsData = await api.eventsAPI.getAllEvents();
        setEvents(eventsData);
        
        // Set upcoming events (events in the future)
        const now = new Date();
        const upcoming = eventsData.filter(event => new Date(event.date) > now);
        setUpcomingEvents(upcoming);
        
        // Fetch proposals
        const proposalsData = await api.proposalsAPI.getAllProposals();
        setProposals(proposalsData);
        setProposalsForVoting(proposalsData);
      } catch (err) {
        console.error('Error fetching data:', err);
      }
    };
    
    fetchData();
  }, []);

  // Fetch notifications data
  useEffect(() => {
    const fetchNotificationsData = async () => {
      if (currentUser) {
        try {
          const notificationsData = await api.notificationsAPI.getAllNotifications();
          setNotifications(notificationsData);
          setUnreadNotifications(notificationsData.filter(n => !n.read).length);
        } catch (err) {
          console.error('Error fetching notifications data:', err);
        }
      }
    };
    
    fetchNotificationsData();
  }, [currentUser]);

  // Fetch members data for admin panel
  useEffect(() => {
    const fetchMembersData = async () => {
      if (currentUser && userRole === 'admin') {
        try {
          const membersData = await api.usersAPI.getAllUsers();
          // Add lastActivity field to each member for display
          const membersWithActivity = membersData.map(member => ({
            ...member,
            lastActivity: member.updatedat || member.createdat || new Date().toISOString()
          }));
          setMembers(membersWithActivity);
          setActiveMembers(membersWithActivity);
        } catch (err) {
          console.error('Error fetching members data:', err);
        }
      }
    };
    
    fetchMembersData();
  }, [currentUser, userRole]);

  // Fetch analytics data
  useEffect(() => {
    const fetchAnalyticsData = async () => {
      if (currentUser && userRole !== 'member') {
        try {
          const analyticsData = await api.analyticsAPI.getAllAnalytics();
          setAnalytics(analyticsData);
          
          // Set average satisfaction from analytics data
          const satisfactionData = analyticsData.find(a => a.metricname === 'satisfactionRate');
          if (satisfactionData) {
            setAverageSatisfaction(satisfactionData.value);
          }
        } catch (err) {
          console.error('Error fetching analytics data:', err);
        }
      }
    };
    
    fetchAnalyticsData();
  }, [currentUser, userRole]);

  // Event status badge component
  const EventStatusBadge = ({ status }) => {
    const statusConfig = {
      draft: { text: 'Brouillon', color: 'bg-gray-100 text-gray-800' },
      proposed: { text: 'Proposition', color: 'bg-purple-100 text-purple-800' },
      voting: { text: 'En vote', color: 'bg-blue-100 text-blue-800' },
      approved: { text: 'Approuvé', color: 'bg-indigo-100 text-indigo-800' },
      open: { text: 'Inscriptions ouvertes', color: 'bg-yellow-100 text-yellow-800' },
      full: { text: 'Complet', color: 'bg-orange-100 text-orange-800' },
      confirmed: { text: 'Confirmé', color: 'bg-green-100 text-green-800' },
      ongoing: { text: 'En cours', color: 'bg-teal-100 text-teal-800' },
      completed: { text: 'Terminé', color: 'bg-gray-100 text-gray-800' },
      cancelled: { text: 'Annulé', color: 'bg-red-100 text-red-800' },
      postponed: { text: 'Reporté', color: 'bg-pink-100 text-pink-800' }
    };
    
    const config = statusConfig[status] || statusConfig.draft;
    
    return (
      <span className={`text-xs px-2 py-1 rounded-full font-medium ${config.color}`}>
        {config.text}
      </span>
    );
  };

  // Event components
  const EventCard = ({ event, isProposal = false }) => (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-4">
            <div className="text-5xl">
              {event.image || (isProposal ? '💡' : '🌲')}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <h3 className="text-xl font-bold text-gray-900">{event.title}</h3>
                {isProposal ? (
                  <span className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded-full font-medium">
                    Proposition
                  </span>
                ) : (
                  <EventStatusBadge status={event.status} />
                )}
              </div>
              <p className="text-sm text-gray-600">
                {isProposal 
                  ? `Proposé par ${event.submittedby || ''}` 
                  : `Organisé par ${event.organizer || ''}`}
              </p>
            </div>
          </div>
          <button className="text-gray-400 hover:text-red-500 transition-colors">
            <HeartIcon />
          </button>
        </div>

        <div className="space-y-3 mb-4">
          <div className="flex items-center gap-2 text-gray-700">
            <CalendarIcon className="w-4 h-4 text-blue-500" />
            <span className="text-sm">
              {isProposal 
                ? event.proposeddates || '' 
                : `${new Date(event.date).toLocaleDateString('fr-FR')}${event.time ? ` à ${event.time}` : ''}`}
            </span>
          </div>
          <div className="flex items-center gap-2 text-gray-700">
            <MapPinIcon className="w-4 h-4 text-red-500" />
            <span className="text-sm">{event.location || ''}</span>
          </div>
          {!isProposal && event.participants !== undefined && event.maxparticipants !== undefined && (
            <div className="flex items-center gap-2 text-gray-700">
              <UsersIcon className="w-4 h-4 text-green-500" />
              <span className="text-sm">
                {event.participants}/{event.maxparticipants} participants
              </span>
              <div className="flex-1 bg-gray-200 rounded-full h-2 ml-2">
                <div 
                  className="bg-green-500 h-2 rounded-full transition-all"
                  style={{ width: `${(event.participants / event.maxparticipants) * 100}%` }}
                />
              </div>
            </div>
          )}
          <div className="flex items-center gap-2 text-gray-700">
            <DollarSignIcon className="w-4 h-4 text-yellow-500" />
            <span className="text-sm">
              {isProposal 
                ? event.estimatedbudget || '' 
                  ? `Budget estimé: ${event.estimatedbudget}€` 
                  : ''
                : event.budget || '' 
                  ? `Budget: ${event.budget}€` 
                  : ''}
            </span>
          </div>
          <div className="flex items-center gap-2 text-gray-700">
            <BriefcaseIcon className="w-4 h-4 text-purple-500" />
            <span className="text-sm">{event.category || ''}</span>
          </div>
        </div>

        {event.description && (
          <p className="text-sm text-gray-600 mb-4 line-clamp-2">
            {event.description}
          </p>
        )}

        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex items-center gap-2">
            <TrendingUpIcon className="w-4 h-4 text-purple-500" />
            <span className="text-sm font-medium text-gray-700">
              {isProposal 
                ? event.votecount || 0 
                  ? `${event.votecount} votes` 
                  : '0 votes'
                : event.votes || 0 
                  ? `${event.votes} votes` 
                  : '0 votes'}
            </span>
            <button className="ml-2 px-3 py-1 bg-purple-50 text-purple-600 rounded-lg text-sm font-medium hover:bg-purple-100 transition-colors">
              👍 Voter
            </button>
          </div>
          
          {!isProposal && event.status && (
            <button 
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                event.status === 'confirmed' || event.status === 'open' 
                  ? 'bg-blue-600 text-white hover:bg-blue-700' 
                  : event.status === 'full' 
                    ? 'bg-gray-300 text-gray-700 cursor-not-allowed' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              onClick={() => {
                setSelectedEvent(event);
                setShowEventDetails(true);
              }}
              disabled={event.status === 'full'}
            >
              {event.status === 'confirmed' || event.status === 'open' ? 'Détails' : 
               event.status === 'full' ? 'Complet' : 'Voir'}
            </button>
          )}
          
          {isProposal && (
            <button 
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
              onClick={() => {
                setSelectedEvent(event);
                setShowEventDetails(true);
              }}
            >
              Voir la proposition
            </button>
          )}
        </div>
      </div>
    </div>
  );

  // Calendar component
  const CalendarView = () => {
    const daysInMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0).getDate();
    const firstDayOfMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1).getDay();
    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="p-2 border border-gray-100"></div>);
    }
    
    // Add cells for each day of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), day);
      const isToday = date.toDateString() === new Date().toDateString();
      const eventsForDay = events.filter(event => 
        new Date(event.date).toDateString() === date.toDateString()
      );
      
      days.push(
        <div 
          key={day} 
          className={`p-2 border border-gray-100 min-h-24 ${isToday ? 'bg-blue-50' : ''}`}
        >
          <div className={`text-sm font-medium ${isToday ? 'text-blue-600' : 'text-gray-900'}`}>
            {day}
          </div>
          <div className="mt-1 space-y-1">
            {eventsForDay.slice(0, 2).map(event => (
              <div 
                key={event.id} 
                className="text-xs bg-blue-100 text-blue-800 px-1 py-0.5 rounded truncate"
                title={event.title}
              >
                {event.title}
              </div>
            ))}
            {eventsForDay.length > 2 && (
              <div className="text-xs text-gray-500">
                +{eventsForDay.length - 2} more
              </div>
            )}
          </div>
        </div>
      );
    }
    
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            {selectedDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
          </h2>
          <div className="flex gap-2">
            <button 
              onClick={() => setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() - 1, 1))}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <ChevronLeftIcon className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setSelectedDate(new Date())}
              className="px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg"
            >
              Aujourd'hui
            </button>
            <button 
              onClick={() => setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 1))}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <ChevronRightIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-7 gap-1 mb-2">
          {['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'].map(day => (
            <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
              {day}
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-7 gap-1">
          {days}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Login Modal */}
      {showLoginModal && (
        <LoginModal 
          onClose={() => setShowLoginModal(false)}
          onLoginSuccess={(user) => {
            setCurrentUser(user);
            setUserRole(user.role);
            setShowLoginModal(false);
          }}
        />
      )}
      
      {/* Profile Modal */}
      {showProfileModal && currentUser && (
        <ProfileModal 
          user={currentUser} 
          onClose={() => setShowProfileModal(false)} 
        />
      )}

      {/* New Proposal Modal */}
      {showNewProposalModal && (
        <CreateProposalModal 
          onClose={() => setShowNewProposalModal(false)}
          onSubmit={async (proposalData) => {
            try {
              await api.proposalsAPI.createProposal(proposalData);
              // Refresh proposals
              const proposalsData = await api.proposalsAPI.getAllProposals();
              setProposals(proposalsData);
              setProposalsForVoting(proposalsData);
              setShowNewProposalModal(false);
            } catch (err) {
              console.error('Error creating proposal:', err);
              alert('Erreur lors de la création de la proposition');
            }
          }}
        />
      )}
      
      {/* Create Event Modal */}
      {showCreateEventModal && (
        <CreateEventModal 
          onClose={() => setShowCreateEventModal(false)}
          onSubmit={async (eventData) => {
            try {
              await api.eventsAPI.createEvent(eventData);
              // Refresh events
              const eventsData = await api.eventsAPI.getAllEvents();
              setEvents(eventsData);
              
              // Refresh upcoming events
              const now = new Date();
              const upcoming = eventsData.filter(event => new Date(event.date) > now);
              setUpcomingEvents(upcoming);
              
              setShowCreateEventModal(false);
            } catch (err) {
              console.error('Error creating event:', err);
              alert('Erreur lors de la création de l\'événement');
            }
          }}
        />
      )}
      
      {/* Event Details Modal */}
      {showEventDetails && selectedEvent && (
        <EventDetailsModal 
          event={selectedEvent}
          onClose={() => setShowEventDetails(false)}
        />
      )}
      
      {/* User Management Modal */}
      {showUserManagementModal && (
        <UserManagementModal
          user={selectedUser}
          onClose={() => {
            setShowUserManagementModal(false);
            setSelectedUser(null);
          }}
          onSave={async (userData) => {
            try {
              if (selectedUser && selectedUser.id) {
                // Update existing user
                await api.usersAPI.updateUser(selectedUser.id, userData);
              } else {
                // Create new user
                await api.usersAPI.createUser(userData);
              }
              
              // Refresh members list
              const membersData = await api.usersAPI.getAllUsers();
              // Add lastActivity field to each member for display
              const membersWithActivity = membersData.map(member => ({
                ...member,
                lastActivity: member.updatedat || member.createdat || new Date().toISOString()
              }));
              setMembers(membersWithActivity);
              setActiveMembers(membersWithActivity);
              
              setShowUserManagementModal(false);
              setSelectedUser(null);
              alert('Utilisateur enregistré avec succès');
            } catch (err) {
              console.error('Error saving user:', err);
              alert('Erreur lors de l\'enregistrement de l\'utilisateur');
            }
          }}
        />
      )}
      
      {/* Notification Panel */}
      {showNotificationPanel && (
        <NotificationPanel
          currentUser={currentUser}
          notifications={notifications}
          setNotifications={setNotifications}
          setUnreadNotifications={setUnreadNotifications}
          onClose={() => setShowNotificationPanel(false)}
        />
      )}

      {/* Header */}
      <Header
        currentUser={currentUser}
        userRole={userRole}
        setUserRole={setUserRole}
        unreadNotifications={unreadNotifications}
        onShowNotifications={() => setShowNotificationPanel(true)}
        onShowProfile={() => setShowProfileModal(true)}
        onShowSettings={() => {}}
        onLogout={onLogout}
        onShowLogin={() => setShowLoginModal(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onViewToggle={() => setEventsView(eventsView === 'grid' ? 'list' : 'grid')}
        eventsView={eventsView}
        notifications={notifications}
      />

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-6">
          <nav className="flex gap-8 overflow-x-auto">
            <button
              onClick={() => setActiveTab('events')}
              className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                activeTab === 'events'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              📅 Événements confirmés
            </button>
            <button
              onClick={() => setActiveTab('my-events')}
              className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                activeTab === 'my-events'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              🗓️ Mes événements
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                activeTab === 'calendar'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              📆 Calendrier
            </button>
            <button
              onClick={() => setActiveTab('proposals')}
              className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                activeTab === 'proposals'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              💡 Propositions
            </button>
            {userRole !== 'member' && (
              <button
                onClick={() => setActiveTab('analytics')}
                className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                  activeTab === 'analytics'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                📊 Statistiques
              </button>
            )}
            {userRole === 'admin' && (
              <button
                onClick={() => setActiveTab('members')}
                className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                  activeTab === 'members'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                👥 Gestion des membres
              </button>
            )}
            {userRole === 'admin' && (
              <button
                onClick={() => setActiveTab('admin')}
                className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                  activeTab === 'admin'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                ⚙️ Administration
              </button>
            )}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Dashboard Boxes (Visible to admins and organizers) */}
        {(userRole === 'admin' || userRole === 'organizer') && activeTab === 'events' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Upcoming Events Box */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <CalendarIcon className="w-6 h-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Événements à venir</p>
                  <p className="text-2xl font-bold text-gray-900">{upcomingEvents.length}</p>
                </div>
              </div>
            </div>
            
            {/* Active Members Box (Admin only) */}
            {userRole === 'admin' && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-green-100 rounded-lg">
                    <UsersIcon className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Membres actifs</p>
                    <p className="text-2xl font-bold text-gray-900">{activeMembers.length}</p>
                  </div>
                </div>
              </div>
            )}
            
            {/* Proposals for Voting Box */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <ThumbsUpIcon className="w-6 h-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Propositions à voter</p>
                  <p className="text-2xl font-bold text-gray-900">{proposalsForVoting.length}</p>
                </div>
              </div>
            </div>
            
            {/* Average Satisfaction Box (Admin only) */}
            {userRole === 'admin' && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-yellow-100 rounded-lg">
                    <StarIcon className="w-6 h-6 text-yellow-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Satisfaction moyenne</p>
                    <p className="text-2xl font-bold text-gray-900">{averageSatisfaction}%</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        
        {/* Events Tab */}
        {activeTab === 'events' && (
          <div>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Événements confirmés</h2>
                <p className="text-gray-600">Découvrez et participez aux événements organisés</p>
              </div>
              
              <div className="flex flex-wrap gap-3">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <SearchIcon className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Rechercher des événements..."
                    autoComplete="off"
                  />
                </div>
                
                <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
                  <button
                    onClick={() => setEventsView('grid')}
                    className={`p-2 rounded-md ${eventsView === 'grid' ? 'bg-white shadow-sm' : ''}`}
                  >
                    <GridIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setEventsView('list')}
                    className={`p-2 rounded-md ${eventsView === 'list' ? 'bg-white shadow-sm' : ''}`}
                  >
                    <ListIcon className="w-4 h-4" />
                  </button>
                </div>
                
                <button 
                  onClick={() => setShowCreateEventModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <PlusIcon className="w-4 h-4" />
                  <span>Créer un événement</span>
                </button>
              </div>
            </div>
            
            {eventsView === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {events.map(event => (
                  <EventCard key={event.id} event={event} isProposal={false} />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Événement
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Lieu
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Participants
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Budget
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Statut
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {events.map(event => (
                      <tr key={event.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="text-2xl mr-3">
                              {event.image || '🌲'}
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">{event.title}</div>
                              <div className="text-sm text-gray-500">par {event.organizer}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(event.date).toLocaleDateString('fr-FR')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {event.location}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{event.participants}/{event.maxparticipants}</div>
                          <div className="w-24 bg-gray-200 rounded-full h-1.5">
                            <div 
                              className="bg-green-500 h-1.5 rounded-full"
                              style={{ width: `${(event.participants / event.maxparticipants) * 100}%` }}
                            ></div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {event.budget}€
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <EventStatusBadge status={event.status} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button 
                            onClick={() => {
                              setSelectedEvent(event);
                              setShowEventDetails(true);
                            }}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            Voir
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
        
        {/* My Events Tab */}
        {activeTab === 'my-events' && (
          <div>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Mes événements</h2>
                <p className="text-gray-600">Les événements auxquels vous participez</p>
              </div>
              
              <div className="flex flex-wrap gap-3">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <SearchIcon className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Rechercher mes événements..."
                    autoComplete="off"
                  />
                </div>
                
                <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
                  <button
                    onClick={() => setEventsView('grid')}
                    className={`p-2 rounded-md ${eventsView === 'grid' ? 'bg-white shadow-sm' : ''}`}
                  >
                    <GridIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setEventsView('list')}
                    className={`p-2 rounded-md ${eventsView === 'list' ? 'bg-white shadow-sm' : ''}`}
                  >
                    <ListIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
            
            {eventsView === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* For now, show all events as my events. In a real app, this would be filtered by user participation */}
                {events.map(event => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Événement
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Lieu
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Participants
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Budget
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Statut
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {events.map(event => (
                      <tr key={event.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="text-2xl mr-3">
                              {event.image || '🌲'}
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">{event.title}</div>
                              <div className="text-sm text-gray-500">par {event.organizer}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(event.date).toLocaleDateString('fr-FR')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {event.location}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{event.participants}/{event.maxparticipants}</div>
                          <div className="w-24 bg-gray-200 rounded-full h-1.5">
                            <div 
                              className="bg-green-500 h-1.5 rounded-full"
                              style={{ width: `${(event.participants / event.maxparticipants) * 100}%` }}
                            ></div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {event.budget}€
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <EventStatusBadge status={event.status} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button 
                            onClick={() => {
                              setSelectedEvent(event);
                              setShowEventDetails(true);
                            }}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            Voir
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
        
        {/* Calendar Tab */}
        {activeTab === 'calendar' && (
          <CalendarView />
        )}
        
        {/* Proposals Tab */}
        {activeTab === 'proposals' && (
          <div>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Propositions d'événements</h2>
                <p className="text-gray-600">Découvrez et votez pour les propositions d'événements</p>
              </div>
              
              <div className="flex flex-wrap gap-3">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <SearchIcon className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Rechercher des propositions..."
                    autoComplete="off"
                  />
                </div>
                
                <button 
                  onClick={() => setShowNewProposalModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <PlusIcon className="w-4 h-4" />
                  <span>Nouvelle proposition</span>
                </button>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {proposals.map(proposal => (
                <div key={proposal.id} className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100">
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-4">
                        <div className="text-5xl">
                          💡
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-xl font-bold text-gray-900">{proposal.title}</h3>
                            <span className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded-full font-medium">
                              Proposition
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">
                            Proposé par {proposal.submittedby}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3 mb-4">
                      <div className="flex items-center gap-2 text-gray-700">
                        <CalendarIcon className="w-4 h-4 text-blue-500" />
                        <span className="text-sm">
                          {proposal.proposeddates}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-700">
                        <UsersIcon className="w-4 h-4 text-green-500" />
                        <span className="text-sm">
                          {proposal.targetparticipants} participants visés
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-700">
                        <DollarSignIcon className="w-4 h-4 text-yellow-500" />
                        <span className="text-sm">
                          Budget estimé: {proposal.estimatedbudget}€
                        </span>
                      </div>
                    </div>

                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {proposal.description}
                    </p>

                    <div className="flex items-center justify-between pt-4 border-t">
                      <div className="flex items-center gap-2">
                        <TrendingUpIcon className="w-4 h-4 text-purple-500" />
                        <span className="text-sm font-medium text-gray-700">
                          {proposal.votecount} votes
                        </span>
                        <button className="ml-2 px-3 py-1 bg-purple-50 text-purple-600 rounded-lg text-sm font-medium hover:bg-purple-100 transition-colors">
                          👍 Voter
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Analytics Tab */}
        {activeTab === 'analytics' && userRole !== 'member' && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Statistiques des événements</h2>
              <p className="text-gray-600">Analysez les données et les tendances des événements</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <CalendarIcon className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Événements cette année</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {analytics.find(a => a.metricname === 'eventsThisYear')?.value || 0}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-green-100 rounded-lg">
                    <UsersIcon className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Participants cette année</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {analytics.find(a => a.metricname === 'participantsThisYear')?.value || 0}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-purple-100 rounded-lg">
                    <TrendingUpIcon className="w-6 h-6 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Taux de satisfaction</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {analytics.find(a => a.metricname === 'satisfactionRate')?.value || 0}%
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold mb-4">Activité récente</h3>
              <div className="space-y-4">
                {notifications.map(notification => (
                  <div key={notification.id} className="flex items-start p-4 rounded-lg border border-gray-100">
                    <div className={`flex-shrink-0 w-3 h-3 rounded-full mt-2 ${
                      notification.type === 'success' ? 'bg-green-500' :
                      notification.type === 'warning' ? 'bg-yellow-500' :
                      notification.type === 'error' ? 'bg-red-500' : 'bg-blue-500'
                    }`}></div>
                    <div className="ml-4 flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-medium text-gray-900">{notification.title}</h4>
                        <span className="text-xs text-gray-500">
                          {new Date(notification.timestamp).toLocaleDateString('fr-FR')}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        
        {/* Members Tab */}
        {activeTab === 'members' && userRole === 'admin' && (
          <div>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Gestion des membres</h2>
                <p className="text-gray-600">Gérez les utilisateurs et leurs permissions</p>
              </div>
              
              <div className="flex flex-wrap gap-3">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <SearchIcon className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Rechercher des membres..."
                  />
                </div>
                
                <button 
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  onClick={() => {
                    setSelectedUser(null);
                    setShowUserManagementModal(true);
                  }}
                >
                  <UserPlusIcon className="w-4 h-4" />
                  <span>Ajouter un membre</span>
                </button>
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Membre
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Rôle
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Département
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date d'adhésion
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
                  {members.map(member => (
                    <tr key={member.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-semibold">
                            {member.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{member.name}</div>
                            <div className="text-sm text-gray-500">{member.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          member.role === 'admin' ? 'bg-red-100 text-red-800' :
                          member.role === 'organizer' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {member.role === 'admin' ? 'Administrateur' : 
                           member.role === 'organizer' ? 'Organisateur' : 'Membre'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {member.department}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {member.joindate ? new Date(member.joindate).toLocaleDateString('fr-FR') : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {member.lastActivity ? new Date(member.lastActivity).toLocaleDateString('fr-FR') : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button 
                          className="text-blue-600 hover:text-blue-900 mr-3"
                          onClick={() => handleEditMember(member)}
                        >
                          Modifier
                        </button>
                        <button 
                          className="text-red-600 hover:text-red-900"
                          onClick={() => handleDeleteMember(member.id)}
                        >
                          Supprimer
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        
        {/* Admin Tab */}
        {activeTab === 'admin' && userRole === 'admin' && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Administration du système</h2>
              <p className="text-gray-600">Gérez les paramètres et la configuration du système</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h3 className="text-lg font-semibold mb-4">Paramètres généraux</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Nom de l'organisation</label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Nom de l'organisation"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email de contact</label>
                      <input
                        type="email"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="contact@organisation.com"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Domaine autorisé pour les emails</label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="exemple.com"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h3 className="text-lg font-semibold mb-4">Configuration des événements</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">Validation des événements</p>
                        <p className="text-sm text-gray-500">Les événements doivent être approuvés avant publication</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" defaultChecked />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">Liste d'attente</p>
                        <p className="text-sm text-gray-500">Activer la liste d'attente pour les événements complets</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" defaultChecked />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h3 className="text-lg font-semibold mb-4">Actions rapides</h3>
                  <div className="space-y-3">
                    <button className="w-full flex items-center gap-3 px-4 py-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <UploadIcon className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Importer des utilisateurs</p>
                        <p className="text-sm text-gray-500">Via fichier CSV</p>
                      </div>
                    </button>
                    
                    <button className="w-full flex items-center gap-3 px-4 py-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <DownloadIcon className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Exporter les données</p>
                        <p className="text-sm text-gray-500">Télécharger un rapport</p>
                      </div>
                    </button>
                    
                    <button className="w-full flex items-center gap-3 px-4 py-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <ShieldIcon className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Sécurité</p>
                        <p className="text-sm text-gray-500">Gérer l'authentification</p>
                      </div>
                    </button>
                    
                    <button className="w-full flex items-center gap-3 px-4 py-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="p-2 bg-red-100 rounded-lg">
                        <TrashIcon className="w-5 h-5 text-red-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Vider le cache</p>
                        <p className="text-sm text-gray-500">Effacer les données temporaires</p>
                      </div>
                    </button>
                  </div>
                </div>
                
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h3 className="text-lg font-semibold mb-4">Système</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">Statut du serveur</p>
                        <p className="text-sm text-green-600">En ligne</p>
                      </div>
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">Base de données</p>
                        <p className="text-sm text-green-600">Connectée</p>
                      </div>
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">Dernière sauvegarde</p>
                        <p className="text-sm text-gray-500">Il y a 2 heures</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default EventHub;