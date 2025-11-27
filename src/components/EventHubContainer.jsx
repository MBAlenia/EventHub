import React, { useState, useEffect } from 'react';
import Header from './Header';
import EventsTab from './EventsTab';
import MyEventsTab from './MyEventsTab';
import CalendarTab from './CalendarTab';
import ProposalsTab from './ProposalsTab';
import AnalyticsTab from './AnalyticsTab';
import MembersTab from './MembersTab';
import AdminTab from './AdminTab';
import GamificationTab from './GamificationTab';
import LoginModal from './LoginModal';
import ProfileModal from './ProfileModal';
import ProfileEditModal from './ProfileEditModal';
import CreateEventModal from './CreateEventModal';
import CreateProposalModal from './CreateProposalModal';
import EventDetailsModal from './EventDetailsModal';
import EditEventModal from './EditEventModal';
import ParticipantManagementModal from './ParticipantManagementModal';
import NotificationPanel from './NotificationPanel';
import ErrorMessageModal from './ErrorMessageModal';
import { authAPI, usersAPI, eventsAPI, proposalsAPI, notificationsAPI, analyticsAPI, gamificationAPI } from '../api';
import { useTranslation } from '../translations/TranslationContext';

const EventHubContainer = ({ onLogout }) => {
  const { t, changeLanguage } = useTranslation();
  const [activeTab, setActiveTab] = useState('events');
  const [userRole, setUserRole] = useState('member');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showProfileEditModal, setShowProfileEditModal] = useState(false);
  const [showNewProposalModal, setShowNewProposalModal] = useState(false);
  const [showEventDetails, setShowEventDetails] = useState(false);
  const [showEditEventModal, setShowEditEventModal] = useState(false);
  const [showParticipantManagementModal, setShowParticipantManagementModal] = useState(false);
  const [isProposalsTabEnabled, setIsProposalsTabEnabled] = useState(false); // New state for proposals tab
  const [currentUser, setCurrentUser] = useState(null);
  const [loadingEventDetails, setLoadingEventDetails] = useState(false);
  const [eventsView, setEventsView] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [siteFilter, setSiteFilter] = useState('all');
  const [startDateFilter, setStartDateFilter] = useState('');
  const [endDateFilter, setEndDateFilter] = useState('');
  const [showCreateEventModal, setShowCreateEventModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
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
  const [selectedDate, setSelectedDate] = useState(new Date()); // Add missing state for CalendarTab
  
  // Error modal state
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorModalTitle, setErrorModalTitle] = useState('');
  const [errorModalMessage, setErrorModalMessage] = useState('');

  // Fetch current user data
  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const userData = await authAPI.getCurrentUser();
        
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
          twoFactorEnabled: userData.twofactorenabled !== undefined ? userData.twofactorenabled : userData.twoFactorEnabled,
          language: userData.language || 'en',
          lastActivity: userData.lastactivity || userData.lastActivity,
          status: userData.status || 'active'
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

  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch events with filters
        const eventsData = await eventsAPI.getAllEvents({
          search: searchQuery,
          category: selectedCategory,
          site: siteFilter,
          startDate: startDateFilter,
          endDate: endDateFilter
        });
        setEvents(eventsData);
        
        // Set upcoming events (events in the future)
        const now = new Date();
        const upcoming = eventsData.filter(event => new Date(event.date) > now);
        setUpcomingEvents(upcoming);
        
        // Fetch proposals
        const proposalsData = await proposalsAPI.getAllProposals();
        setProposals(proposalsData);
        setProposalsForVoting(proposalsData);
      } catch (err) {
        console.error('Error fetching data:', err);
      }
    };
    
    fetchData();
  }, [searchQuery, selectedCategory, siteFilter, startDateFilter, endDateFilter]);

  // Fetch notifications data
  useEffect(() => {
    const fetchNotificationsData = async () => {
      if (currentUser) {
        try {
          const notificationsData = await notificationsAPI.getAllNotifications();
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
      if (currentUser && (userRole === 'admin' || userRole === 'super-admin')) {
        try {
          const membersData = await usersAPI.getAllUsers();
          setMembers(membersData);
          setActiveMembers(membersData);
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
          const analyticsData = await analyticsAPI.getAllAnalytics();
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

  // Fetch gamification data
  useEffect(() => {
    const fetchGamificationData = async () => {
      if (currentUser) {
        try {
          const gamificationData = await gamificationAPI.getUserData(currentUser.id);
          // Process gamification data as needed
        } catch (err) {
          console.error('Error fetching gamification data:', err);
        }
      }
    };
    
    fetchGamificationData();
  }, [currentUser]);

  // Function to open event details modal with fresh data
  const openEventDetails = async (event) => {
    setLoadingEventDetails(true);
    try {
      // Fetch fresh event data to get current registration status
      const freshEvent = await eventsAPI.getEventById(event.id);
      setSelectedEvent(freshEvent);
      setShowEventDetails(true);
    } catch (error) {
      console.error('Error fetching event details:', error);
      // Fallback to existing event data
      setSelectedEvent(event);
      setShowEventDetails(true);
    } finally {
      setLoadingEventDetails(false);
    }
  };

  // Filter events based on search query, category, and date range
  const filterEvents = (events) => {
    return events.filter(event => {
      // Search query filter
      const matchesSearch = !searchQuery || 
        event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (event.description && event.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (event.location && event.location.toLowerCase().includes(searchQuery.toLowerCase()));
      
      // Category filter
      const matchesCategory = selectedCategory === 'all' || 
        (event.category && event.category.toLowerCase() === selectedCategory.toLowerCase());
      
      // Date range filter
      const eventDate = new Date(event.date);
      const matchesStartDate = !startDateFilter || eventDate >= new Date(startDateFilter);
      const matchesEndDate = !endDateFilter || eventDate <= new Date(endDateFilter);
      
      return matchesSearch && matchesCategory && matchesStartDate && matchesEndDate;
    });
  };

  // Helper function to show error modal
  const showError = (title, message) => {
    setErrorModalTitle(title);
    setErrorModalMessage(message);
    setShowErrorModal(true);
  };

  // Get filtered events
  const filteredEvents = filterEvents(events);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <Header
        currentUser={currentUser}
        userRole={userRole}
        setUserRole={setUserRole}
        unreadNotifications={unreadNotifications}
        onShowNotifications={() => setShowNotifications(!showNotifications)}
        onShowProfile={() => setShowProfileModal(true)}
        onLogout={onLogout}
        onShowLogin={() => setShowLoginModal(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onViewToggle={() => setEventsView(eventsView === 'grid' ? 'list' : 'grid')}
        eventsView={eventsView}
      />

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-6">
          <nav className="flex gap-8 overflow-x-auto">
            <button
              onClick={() => {
                // Reset filters when changing tabs
                setSearchQuery('');
                setSelectedCategory('all');
                setSiteFilter('all');
                setStartDateFilter('');
                setEndDateFilter('');
                setActiveTab('events');
              }}
              className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                activeTab === 'events'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {t('nav.events')}
            </button>
            <button
              onClick={() => {
                // Reset filters when changing tabs
                setSearchQuery('');
                setSelectedCategory('all');
                setSiteFilter('all');
                setStartDateFilter('');
                setEndDateFilter('');
                setActiveTab('my-events');
              }}
              className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                activeTab === 'my-events'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {t('nav.myEvents')}
            </button>
            <button
              onClick={() => {
                // Reset filters when changing tabs
                setSearchQuery('');
                setSelectedCategory('all');
                setSiteFilter('all');
                setStartDateFilter('');
                setEndDateFilter('');
                setActiveTab('calendar');
              }}
              className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                activeTab === 'calendar'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {t('nav.calendar')}
            </button>
            {isProposalsTabEnabled && (
              <button
                onClick={() => {
                  // Reset filters when changing tabs
                  setSearchQuery('');
                  setSelectedCategory('all');
                  setSiteFilter('all');
                  setStartDateFilter('');
                  setEndDateFilter('');
                  setActiveTab('proposals');
                }}
                className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                  activeTab === 'proposals'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                {t('nav.proposals')}
              </button>
            )}
            <button
              onClick={() => {
                // Reset filters when changing tabs
                setSearchQuery('');
                setSelectedCategory('all');
                setSiteFilter('all');
                setStartDateFilter('');
                setEndDateFilter('');
                setActiveTab('gamification');
              }}
              className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                activeTab === 'gamification'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              🏆 {t('nav.gamification')}
            </button>
            {userRole !== 'member' && (
              <button
                onClick={() => {
                  // Reset filters when changing tabs
                  setSearchQuery('');
                  setSelectedCategory('all');
                  setSiteFilter('all');
                  setStartDateFilter('');
                  setEndDateFilter('');
                  setActiveTab('analytics');
                }}
                className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                  activeTab === 'analytics'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                {t('nav.analytics')}
              </button>
            )}
            {(userRole === 'admin' || userRole === 'super-admin') && (
              <button
                onClick={() => {
                  // Reset filters when changing tabs
                  setSearchQuery('');
                  setSelectedCategory('all');
                  setSiteFilter('all');
                  setStartDateFilter('');
                  setEndDateFilter('');
                  setActiveTab('members');
                }}
                className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                  activeTab === 'members'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                {t('nav.members')}
              </button>
            )}
            {(userRole === 'admin' || userRole === 'super-admin') && (
              <button
                onClick={() => {
                  // Reset filters when changing tabs
                  setSearchQuery('');
                  setSelectedCategory('all');
                  setSiteFilter('all');
                  setStartDateFilter('');
                  setEndDateFilter('');
                  setActiveTab('admin');
                }}
                className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                  activeTab === 'admin'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                {t('nav.admin')}
              </button>
            )}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'events' && (
          <EventsTab
            events={filteredEvents}
            eventsView={eventsView}
            setEventsView={setEventsView}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            setShowCreateEventModal={setShowCreateEventModal}
            upcomingEvents={upcomingEvents}
            activeMembers={activeMembers}
            proposalsForVoting={proposalsForVoting}
            averageSatisfaction={averageSatisfaction}
            userRole={userRole}
            isProposalsTabEnabled={isProposalsTabEnabled}
            setSelectedEvent={setSelectedEvent}
            setShowEventDetails={setShowEventDetails}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            siteFilter={siteFilter}
            setSiteFilter={setSiteFilter}
            startDateFilter={startDateFilter}
            setStartDateFilter={setStartDateFilter}
            endDateFilter={endDateFilter}
            setEndDateFilter={setEndDateFilter}
            currentUser={currentUser}
            setEvents={setEvents}
            showError={showError}
          />
        )}
        
        {activeTab === 'my-events' && (
          <MyEventsTab
            events={events}
            eventsView={eventsView}
            setEventsView={setEventsView}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            setSelectedEvent={setSelectedEvent}
            setShowEventDetails={setShowEventDetails}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            siteFilter={siteFilter}
            setSiteFilter={setSiteFilter}
            startDateFilter={startDateFilter}
            setStartDateFilter={setStartDateFilter}
            endDateFilter={endDateFilter}
            setEndDateFilter={setEndDateFilter}
            currentUser={currentUser}
            setEvents={setEvents}
            showError={showError}
          />
        )}
        
        {activeTab === 'calendar' && (
          <CalendarTab
            events={events}
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            showError={showError}
          />
        )}
        
        {isProposalsTabEnabled && activeTab === 'proposals' && (
          <ProposalsTab
            proposals={proposals}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            setShowNewProposalModal={setShowNewProposalModal}
            setSelectedEvent={setSelectedEvent}
            setShowEventDetails={setShowEventDetails}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            siteFilter={siteFilter}
            setSiteFilter={setSiteFilter}
            startDateFilter={startDateFilter}
            setStartDateFilter={setStartDateFilter}
            endDateFilter={endDateFilter}
            setEndDateFilter={setEndDateFilter}
            currentUser={currentUser}
          onVoteSuccess={showError}
          onVoteError={showError}
        />
      )}
        
        {activeTab === 'gamification' && (
          <GamificationTab
            currentUser={currentUser}
            members={members}
            onPointsUpdate={showError}
            onPointsError={showError}
          />
        )}
        
        {activeTab === 'analytics' && userRole !== 'member' && (
          <AnalyticsTab
            analytics={analytics}
            userRole={userRole}
            showError={showError}
          />
        )}
        
        {activeTab === 'members' && (userRole === 'admin' || userRole === 'super-admin') && (
          <MembersTab
            members={members}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onUpdateMember={async (id, updatedMemberData) => {
              try {
                // Call the API to update the member
                const updatedMember = await usersAPI.updateUser(id, updatedMemberData);
                
                // Update the member in the local state
                const updatedMembers = members.map(member => 
                  member.id === id ? updatedMember : member
                );
                setMembers(updatedMembers);
                setActiveMembers(updatedMembers);
              } catch (error) {
                console.error('Update member error:', error);
                throw error;
              }
            }}
            onDeleteMember={async (id) => {
              try {
                // Call the API to delete the member
                await usersAPI.deleteUser(id);
                
                // Remove the member from the local state
                const updatedMembers = members.filter(member => member.id !== id);
                setMembers(updatedMembers);
                setActiveMembers(updatedMembers);
              } catch (error) {
                console.error('Delete member error:', error);
                throw error;
              }
            }}
            onCreateMember={async (newMemberData) => {
              try {
                // Call the API to create the member
                const newMember = await usersAPI.createUser(newMemberData);
                
                // Add the new member to the local state
                const updatedMembers = [...members, newMember];
                setMembers(updatedMembers);
                setActiveMembers(updatedMembers);
              } catch (error) {
                console.error('Create member error:', error);
                throw error;
              }
            }}
            onError={showError}
            currentUser={currentUser}
          />
        )}
        
        {activeTab === 'admin' && (userRole === 'admin' || userRole === 'super-admin') && (
          <AdminTab 
            isProposalsTabEnabled={isProposalsTabEnabled}
            setIsProposalsTabEnabled={setIsProposalsTabEnabled}
            currentUser={currentUser}
            userRole={userRole}
          />
        )}
      </main>

      {/* Modals */}
      {showLoginModal && (
        <LoginModal
          onClose={() => setShowLoginModal(false)}
          onLoginSuccess={(user) => {
            setCurrentUser(user);
            setUserRole(user.role);
            setShowLoginModal(false);
          }}
          onLoginError={showError}
        />
      )}
      
      {showProfileModal && (
        <ProfileModal
          user={currentUser}
          onClose={() => setShowProfileModal(false)}
          onEdit={() => {
            setShowProfileModal(false);
            setShowProfileEditModal(true);
          }}
          onUpdate={(updatedUser) => setCurrentUser(updatedUser)}
        />
      )}

      {showProfileEditModal && (
        <ProfileEditModal
          user={currentUser}
          onClose={() => setShowProfileEditModal(false)}
          onSave={async (updatedUserData) => {
            try {
              // Change the language immediately if it was updated
              if (updatedUserData.language && updatedUserData.language !== currentUser.language) {
                changeLanguage(updatedUserData.language);
                // Update the language in localStorage as well
                localStorage.setItem('language', updatedUserData.language);
              }
              
              // Call the API to update the user profile
              const updatedUser = await authAPI.updateUser(updatedUserData);
              
              // Update the current user in the local state
              setCurrentUser(updatedUser);
              
              // Close the edit modal
              setShowProfileEditModal(false);
              
              // Add a small delay to ensure the UI updates properly
              setTimeout(() => {
                setActiveTab(activeTab);
              }, 50);
              
              // Show success message using the proper error handling mechanism
              if (typeof showError === 'function') {
                showError(t('common.success'), t('profile.updated'));
              } else {
                console.log(t('profile.updated'));
              }
            } catch (error) {
              console.error('Update profile error:', error);
              if (typeof showError === 'function') {
                showError(t('profile.error'), t('profile.updateError') + ': ' + error.message);
              } else {
                console.error(t('profile.updateError') + ': ' + error.message);
              }
            }
          }}
        />
      )}
      
      {showCreateEventModal && (
        <CreateEventModal
          onClose={() => setShowCreateEventModal(false)}
          onCreate={async (newEvent) => {
            try {
              // Call the API to create the event
              const createdEvent = await eventsAPI.createEvent(newEvent);
              
              // Add the created event to the local state
              setEvents([...events, createdEvent]);
              setShowCreateEventModal(false);
            } catch (error) {
              console.error('Error creating event:', error);
              showError(t('events.error'), t('events.createError') + ': ' + error.message);
            }
          }}
        />
      )}
      
      {showNewProposalModal && (
        <CreateProposalModal
          onClose={() => setShowNewProposalModal(false)}
          onCreate={(newProposal) => setProposals([...proposals, newProposal])}
        />
      )}
      
      {showEventDetails && selectedEvent && (
        <EventDetailsModal
          event={selectedEvent}
          userRole={userRole}
          currentUser={currentUser}
          onClose={() => {
            setShowEventDetails(false);
            setSelectedEvent(null);
          }}
          onRegister={async (event) => {
            try {
              if (currentUser) {
                // Check if user is already registered by calling the API
                const isRegistered = event.isRegistered || false;
                
                if (isRegistered) {
                  // Unregister user from the event
                  await eventsAPI.unregisterFromEvent(event.id, currentUser.id);
                  
                  // Update the event's participant count and registration status
                  const updatedEvents = events.map(e => 
                    e.id === event.id ? {...e, participants: e.participants - 1, isRegistered: false} : e
                  );
                  setEvents(updatedEvents);
                  
                  // Update the selected event if it's the same one
                  if (selectedEvent && selectedEvent.id === event.id) {
                    setSelectedEvent({...selectedEvent, participants: selectedEvent.participants - 1, isRegistered: false});
                  }
                  
                  if (typeof showError === 'function') {
                    showError(t('events.success'), t('events.unregistered', { title: event.title }));
                  } else {
                    console.log(t('events.unregistered', { title: event.title }));
                  }
                } else {
                  // Register user for the event
                  try {
                    await eventsAPI.registerForEvent(event.id, currentUser.id);
                    
                    // Update the event's participant count and registration status
                    const updatedEvents = events.map(e => 
                      e.id === event.id ? {...e, participants: e.participants + 1, isRegistered: true} : e
                    );
                    setEvents(updatedEvents);
                    
                    // Update the selected event if it's the same one
                    if (selectedEvent && selectedEvent.id === event.id) {
                      setSelectedEvent({...selectedEvent, participants: selectedEvent.participants + 1, isRegistered: true});
                    }
                    
                    if (typeof showError === 'function') {
                      showError(t('events.success'), t('events.registered', { title: event.title }));
                    } else {
                      console.log(t('events.registered', { title: event.title }));
                    }
                  } catch (error) {
                    // Handle the case where user is already registered but UI wasn't updated
                    if (error.message && error.message.includes('ALREADY_REGISTERED')) {
                      // Update UI to reflect correct registration status
                      const updatedEvents = events.map(e => 
                        e.id === event.id ? {...e, isRegistered: true} : e
                      );
                      setEvents(updatedEvents);
                      
                      if (selectedEvent && selectedEvent.id === event.id) {
                        setSelectedEvent({...selectedEvent, isRegistered: true});
                      }
                      
                      showError(t('events.registrationError'), t('events.alreadyRegistered'));
                    } else {
                      throw error; // Re-throw other errors
                    }
                  }
                }
              } else {
                showError(t('events.error'), t('events.loginToRegister'));
              }
            } catch (error) {
              console.error('Registration error:', error);
              // Check if it's a specific error we want to handle nicely
              if (error.message && error.message.includes('ALREADY_REGISTERED')) {
                showError(t('events.registrationError'), t('events.alreadyRegistered'));
              } else if (error.message && error.message.includes('EVENT_FULL')) {
                showError(t('events.registrationError'), t('events.eventFull'));
              } else {
                showError(t('events.registrationError'), t('events.registrationError') + ': ' + (error.message || ''));
              }
            }
          }}
          onModify={(event) => {
            // Open the edit modal with the selected event
            setSelectedEvent(event);
            setShowEventDetails(false);
            setShowEditEventModal(true);
          }}
          onCancel={async (event) => {
            try {
              if (window.confirm(t('events.confirmCancel', { title: event.title }))) {
                // Call the API to cancel the event (update status to cancelled)
                await eventsAPI.cancelEvent(event.id);
                
                // Update the event in the local state
                const updatedEvents = events.map(e => 
                  e.id === event.id ? {...e, status: 'cancelled'} : e
                );
                setEvents(updatedEvents);
                
                // Update the selected event if it's the same one
                if (selectedEvent && selectedEvent.id === event.id) {
                  setSelectedEvent({...selectedEvent, status: 'cancelled'});
                }
                
                if (typeof showError === 'function') {
                  showError(t('events.success'), t('events.cancelled', { title: event.title }));
                } else {
                  console.log(t('events.cancelled', { title: event.title }));
                }
              }
            } catch (error) {
              console.error('Cancel event error:', error);
              showError(t('events.error'), t('events.cancelError'));
            }
          }}
          onDelete={async (event) => {
            try {
              if (window.confirm(t('events.confirmDelete', { title: event.title }))) {
                // Call the API to delete the event
                await eventsAPI.deleteEvent(event.id);
                
                // Remove the event from the local state
                const updatedEvents = events.filter(e => e.id !== event.id);
                setEvents(updatedEvents);
                
                // Close the modal
                setShowEventDetails(false);
                setSelectedEvent(null);
                
                if (typeof showError === 'function') {
                  showError(t('events.success'), t('events.deleted', { title: event.title }));
                } else {
                  console.log(t('events.deleted', { title: event.title }));
                }
              }
            } catch (error) {
              console.error('Delete event error:', error);
              showError(t('events.error'), t('events.deleteError'));
            }
          }}
          onManageParticipants={(event) => {
            // Open the participant management modal with the selected event
            setSelectedEvent(event);
            setShowEventDetails(false);
            setShowParticipantManagementModal(true);
          }}
          showError={showError}
        />
      )}

      {showParticipantManagementModal && selectedEvent && (
        <ParticipantManagementModal
          event={selectedEvent}
          onClose={() => {
            setShowParticipantManagementModal(false);
            setSelectedEvent(null);
          }}
          onUpdateEvent={(updatedEvent) => {
            // Update the event in the local state
            const updatedEvents = events.map(e => 
              e.id === updatedEvent.id ? updatedEvent : e
            );
            setEvents(updatedEvents);
            
            // Update the selected event if it's the same one
            if (selectedEvent && selectedEvent.id === updatedEvent.id) {
              setSelectedEvent(updatedEvent);
            }
          }}
        />
      )}

      {showEditEventModal && selectedEvent && (
        <EditEventModal
          event={selectedEvent}
          onClose={() => {
            setShowEditEventModal(false);
            setSelectedEvent(null);
          }}
          onSave={async (eventId, updatedEventData) => {
            try {
              // Call the API to update the event
              const updatedEvent = await eventsAPI.updateEvent(eventId, updatedEventData);
              
              // Update the event in the local state
              const updatedEvents = events.map(e => 
                e.id === eventId ? {...updatedEvent, participants: e.participants} : e
              );
              setEvents(updatedEvents);
              
              // Update the selected event if it's the same one
              if (selectedEvent && selectedEvent.id === eventId) {
                setSelectedEvent({...updatedEvent, participants: selectedEvent.participants});
              }
              
              // Close the edit modal
              setShowEditEventModal(false);
              setSelectedEvent(null);
              
              if (typeof showError === 'function') {
                showError(t('events.success'), t('events.updated', { title: updatedEvent.title }));
              } else {
                console.log(t('events.updated', { title: updatedEvent.title }));
              }
            } catch (error) {
              console.error('Update event error:', error);
              if (typeof showError === 'function') {
                showError(t('events.error'), t('events.updateError') + ': ' + error.message);
              } else {
                console.log(t('events.updateError') + ': ' + error.message);
              }
            }
          }}
          showError={showError}
        />
      )}

      {showNotifications && (
        <NotificationPanel
          currentUser={currentUser}
          notifications={notifications}
          setNotifications={setNotifications}
          setUnreadNotifications={setUnreadNotifications}
          onClose={() => setShowNotifications(false)}
        />
      )}
      
      {showErrorModal && (
        <ErrorMessageModal
          title={errorModalTitle}
          message={errorModalMessage}
          onClose={() => setShowErrorModal(false)}
        />
      )}
      
      {showParticipantManagementModal && selectedEvent && (
        <ParticipantManagementModal
          event={selectedEvent}
          onClose={() => {
            setShowParticipantManagementModal(false);
            setSelectedEvent(null);
          }}
          onUpdateEvent={(updatedEvent) => {
            // Update the event in the local state
            const updatedEvents = events.map(e => 
              e.id === updatedEvent.id ? updatedEvent : e
            );
            setEvents(updatedEvents);
            
            // Update the selected event if it's the same one
            if (selectedEvent && selectedEvent.id === updatedEvent.id) {
              setSelectedEvent(updatedEvent);
            }
          }}
        />
      )}
      
    </div>
  );
};

export default EventHubContainer;