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
import api from '../api';

const EventHubContainer = ({ onLogout }) => {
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
  const [eventsView, setEventsView] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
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
            {isProposalsTabEnabled && (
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
            )}
            <button
              onClick={() => setActiveTab('gamification')}
              className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                activeTab === 'gamification'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              🏆 Gamification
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
            startDateFilter={startDateFilter}
            setStartDateFilter={setStartDateFilter}
            endDateFilter={endDateFilter}
            setEndDateFilter={setEndDateFilter}
            currentUser={currentUser}
            setEvents={setEvents}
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
            startDateFilter={startDateFilter}
            setStartDateFilter={setStartDateFilter}
            endDateFilter={endDateFilter}
            setEndDateFilter={setEndDateFilter}
            currentUser={currentUser}
            setEvents={setEvents}
          />
        )}
        
        {activeTab === 'calendar' && (
          <CalendarTab
            events={events}
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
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
            startDateFilter={startDateFilter}
            setStartDateFilter={setStartDateFilter}
            endDateFilter={endDateFilter}
            setEndDateFilter={setEndDateFilter}
            currentUser={currentUser}
          />
        )}
        
        {activeTab === 'gamification' && (
          <GamificationTab
            currentUser={currentUser}
            members={members}
          />
        )}
        
        {activeTab === 'analytics' && userRole !== 'member' && (
          <AnalyticsTab
            analytics={analytics}
            userRole={userRole}
          />
        )}
        
        {activeTab === 'members' && userRole === 'admin' && (
          <MembersTab
            members={members}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
          />
        )}
        
        {activeTab === 'admin' && userRole === 'admin' && (
          <AdminTab 
            isProposalsTabEnabled={isProposalsTabEnabled}
            setIsProposalsTabEnabled={setIsProposalsTabEnabled}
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
              // Call the API to update the user profile
              const updatedUser = await api.usersAPI.updateUser(currentUser.id, updatedUserData);
              
              // Update the current user in the local state
              setCurrentUser(updatedUser);
              
              // Close the edit modal
              setShowProfileEditModal(false);
              
              alert('Profil mis à jour avec succès.');
            } catch (error) {
              console.error('Update profile error:', error);
              alert('Erreur lors de la mise à jour du profil: ' + error.message);
            }
          }}
        />
      )}
      
      {showCreateEventModal && (
        <CreateEventModal
          onClose={() => setShowCreateEventModal(false)}
          onCreate={(newEvent) => setEvents([...events, newEvent])}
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
                // Check if user is already registered
                const isRegistered = event.participantsList && event.participantsList.includes(currentUser.id);
                
                if (isRegistered) {
                  // Unregister user from the event
                  await api.eventsAPI.unregisterFromEvent(event.id, currentUser.id);
                  
                  // Update the event's participant count
                  const updatedEvents = events.map(e => 
                    e.id === event.id ? {...e, participants: e.participants - 1} : e
                  );
                  setEvents(updatedEvents);
                  
                  // Update the selected event if it's the same one
                  if (selectedEvent && selectedEvent.id === event.id) {
                    setSelectedEvent({...selectedEvent, participants: selectedEvent.participants - 1});
                  }
                  
                  alert(`Désinscription réussie de l'événement: ${event.title}`);
                } else {
                  // Register user for the event
                  await api.eventsAPI.registerForEvent(event.id, currentUser.id);
                  
                  // Update the event's participant count
                  const updatedEvents = events.map(e => 
                    e.id === event.id ? {...e, participants: e.participants + 1} : e
                  );
                  setEvents(updatedEvents);
                  
                  // Update the selected event if it's the same one
                  if (selectedEvent && selectedEvent.id === event.id) {
                    setSelectedEvent({...selectedEvent, participants: selectedEvent.participants + 1});
                  }
                  
                  alert(`Inscription réussie à l'événement: ${event.title}`);
                }
              } else {
                alert('Vous devez être connecté pour vous inscrire à un événement.');
              }
            } catch (error) {
              console.error('Registration error:', error);
              alert('Erreur lors de l\'inscription à l\'événement');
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
              if (window.confirm(`Êtes-vous sûr de vouloir annuler l'événement "${event.title}" ?`)) {
                // Call the API to cancel the event (update status to cancelled)
                await api.eventsAPI.cancelEvent(event.id);
                
                // Update the event in the local state
                const updatedEvents = events.map(e => 
                  e.id === event.id ? {...e, status: 'cancelled'} : e
                );
                setEvents(updatedEvents);
                
                // Update the selected event if it's the same one
                if (selectedEvent && selectedEvent.id === event.id) {
                  setSelectedEvent({...selectedEvent, status: 'cancelled'});
                }
                
                alert(`L'événement "${event.title}" a été annulé avec succès.`);
              }
            } catch (error) {
              console.error('Cancel event error:', error);
              alert('Erreur lors de l\'annulation de l\'événement');
            }
          }}
          onDelete={async (event) => {
            try {
              if (window.confirm(`Êtes-vous sûr de vouloir supprimer définitivement l'événement "${event.title}" ?`)) {
                // Call the API to delete the event
                await api.eventsAPI.deleteEvent(event.id);
                
                // Remove the event from the local state
                const updatedEvents = events.filter(e => e.id !== event.id);
                setEvents(updatedEvents);
                
                // Close the modal
                setShowEventDetails(false);
                setSelectedEvent(null);
                
                alert(`L'événement "${event.title}" a été supprimé avec succès.`);
              }
            } catch (error) {
              console.error('Delete event error:', error);
              alert('Erreur lors de la suppression de l\'événement');
            }
          }}
          onManageParticipants={(event) => {
            // Open the participant management modal with the selected event
            setSelectedEvent(event);
            setShowEventDetails(false);
            setShowParticipantManagementModal(true);
          }}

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
              const updatedEvent = await api.eventsAPI.updateEvent(eventId, updatedEventData);
              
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
              
              alert(`L'événement "${updatedEvent.title}" a été mis à jour avec succès.`);
            } catch (error) {
              console.error('Update event error:', error);
              alert('Erreur lors de la mise à jour de l\'événement: ' + error.message);
            }
          }}
        />
      )}

    </div>
  );
};

export default EventHubContainer;