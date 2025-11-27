import React, { useState, useEffect } from 'react';
import { 
  SearchIcon, FilterIcon, PlusIcon, GridIcon, ListIcon, 
  CalendarIcon, UsersIcon, TrendingUpIcon, StarIcon,
  XIcon
} from './Icons';
import { useTranslation } from '../translations/TranslationContext';
import { eventsAPI } from '../api';
import LocalEventCard from './LocalEventCard';
import EventDetailsModal from './EventDetailsModal';
import CreateEventModal from './CreateEventModal';
import EditEventModal from './EditEventModal';
import ParticipantManagementModal from './ParticipantManagementModal';

const EventsTab = ({ 
  currentUser, 
  userRole, 
  showError,
  setActiveTab 
}) => {
  const { t } = useTranslation();
  
  // State variables
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Search and filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [siteFilter, setSiteFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [organizerFilter, setOrganizerFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [minParticipantsFilter, setMinParticipantsFilter] = useState('');
  const [maxParticipantsFilter, setMaxParticipantsFilter] = useState('');
  
  // Modal states
  const [showEventDetails, setShowEventDetails] = useState(false);
  const [showCreateEventModal, setShowCreateEventModal] = useState(false);
  const [showEditEventModal, setShowEditEventModal] = useState(false);
  const [showParticipantManagementModal, setShowParticipantManagementModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loadingEventDetails, setLoadingEventDetails] = useState(false);
  
  // View state
  const [eventsView, setEventsView] = useState('grid');
  
  // Dashboard stats
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [activeMembers, setActiveMembers] = useState([]);
  const [proposalsForVoting, setProposalsForVoting] = useState([]);
  const [averageSatisfaction, setAverageSatisfaction] = useState(0);
  
  // Saved searches
  const [showSaveSearch, setShowSaveSearch] = useState(false);
  const [searchName, setSearchName] = useState('');
  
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
  
  // Filter events based on search query, category, and other filters
  const filterEvents = (events) => {
    return events.filter(event => {
      // Search query filter
      const matchesSearch = !searchQuery || 
        event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (event.description && event.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (event.location && event.location.toLowerCase().includes(searchQuery.toLowerCase()));
      
      // Category filter
      const matchesCategory = categoryFilter === 'all' || 
        (event.category && event.category.toLowerCase() === categoryFilter.toLowerCase());
      
      // Site filter
      const matchesSite = siteFilter === 'all' || 
        (event.site && event.site === siteFilter);
      
      // Status filter
      const matchesStatus = statusFilter === 'all' || 
        (event.status && event.status === statusFilter);
      
      // Organizer filter
      const matchesOrganizer = !organizerFilter || 
        (event.organizer && event.organizer.toLowerCase().includes(organizerFilter.toLowerCase()));
      
      // Location filter
      const matchesLocation = !locationFilter || 
        (event.location && event.location.toLowerCase().includes(locationFilter.toLowerCase()));
      
      // Participant count filters
      const eventParticipants = event.participants || 0;
      const matchesMinParticipants = !minParticipantsFilter || 
        eventParticipants >= parseInt(minParticipantsFilter);
      const matchesMaxParticipants = !maxParticipantsFilter || 
        eventParticipants <= parseInt(maxParticipantsFilter);
      
      return matchesSearch && matchesCategory && matchesSite && matchesStatus && 
             matchesOrganizer && matchesLocation && matchesMinParticipants && matchesMaxParticipants;
    });
  };
  
  // Apply advanced filters
  const applyAdvancedFilters = () => {
    setFilteredEvents(filterEvents(events));
  };
  
  // Reset all filters
  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
    setSiteFilter('all');
    setStatusFilter('all');
    setOrganizerFilter('');
    setLocationFilter('');
    setMinParticipantsFilter('');
    setMaxParticipantsFilter('');
    setFilteredEvents(events);
  };
  
  // Save current search
  const saveCurrentSearch = () => {
    if (!searchName.trim()) {
      showError(t('events.error'), t('events.enterSearchName'));
      return;
    }
    
    // In a real app, you would save this to the backend
    console.log('Saving search:', {
      name: searchName,
      filters: {
        searchQuery,
        categoryFilter,
        siteFilter,
        statusFilter,
        organizerFilter,
        locationFilter,
        minParticipantsFilter,
        maxParticipantsFilter
      }
    });
    
    showError(t('events.success'), t('events.searchSaved'));
    setShowSaveSearch(false);
    setSearchName('');
  };
  
  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch events with filters
        const eventsData = await eventsAPI.getAllEvents({
          search: searchQuery,
          category: categoryFilter,
          site: siteFilter,
          status: statusFilter,
          organizer: organizerFilter,
          location: locationFilter,
          minParticipants: minParticipantsFilter,
          maxParticipants: maxParticipantsFilter
        });
        setEvents(eventsData);
        setFilteredEvents(eventsData);
        
        // Set upcoming events (events in the future)
        const now = new Date();
        const upcoming = eventsData.filter(event => new Date(event.date) > now);
        setUpcomingEvents(upcoming);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(t('events.errorLoading'));
        setLoading(false);
      }
    };
    
    fetchData();
  }, [searchQuery, categoryFilter, siteFilter, statusFilter, organizerFilter, locationFilter, minParticipantsFilter, maxParticipantsFilter, t]);
  
  // Render loading state
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-center items-center h-64">
          <div className="text-lg text-gray-500">{t('common.loading')}</div>
        </div>
      </div>
    );
  }
  
  // Render error state
  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <XIcon className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">{t('common.error')}</h3>
              <div className="mt-2 text-sm text-red-700">
                <p>{error}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">{t('events.title')}</h1>
        <p className="mt-2 text-gray-600">{t('events.description')}</p>
      </div>
      
      {/* Search and Filters */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('events.search')}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <SearchIcon className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className="px-4 py-2 border border-gray-300 rounded-lg flex items-center gap-2 hover:bg-gray-50"
          >
            <FilterIcon className="w-5 h-5" />
            {t('events.advancedFilters')}
          </button>
          
          {(userRole === 'admin' || userRole === 'organizer' || userRole === 'super-admin') && (
            <button
              onClick={() => setShowCreateEventModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2 hover:bg-blue-700"
            >
              <PlusIcon className="w-5 h-5" />
              <span className="hidden sm:inline">{t('events.create')}</span>
              <span className="sm:hidden">{t('events.createShort')}</span>
            </button>
          )}
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={() => setEventsView('grid')}
            className={`px-3 py-2 rounded-lg flex items-center gap-2 ${
              eventsView === 'grid' 
                ? 'bg-blue-100 text-blue-600' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <GridIcon className="w-5 h-5" />
            <span className="hidden sm:inline">{t('events.gridView')}</span>
          </button>
          
          <button
            onClick={() => setEventsView('list')}
            className={`px-3 py-2 rounded-lg flex items-center gap-2 ${
              eventsView === 'list' 
                ? 'bg-blue-100 text-blue-600' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <ListIcon className="w-5 h-5" />
            <span className="hidden sm:inline">{t('events.listView')}</span>
          </button>
        </div>
      </div>
      
      {/* Advanced Filters */}
      {showAdvancedFilters && (
        <div className="mb-6 bg-white rounded-xl shadow-sm p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('events.category')}</label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">{t('events.allCategories')}</option>
                <option value="sport">{t('events.categories.sport')}</option>
                <option value="culture">{t('events.categories.culture')}</option>
                <option value="technology">{t('events.categories.technology')}</option>
                <option value="social">{t('events.categories.social')}</option>
                <option value="outdoor">{t('events.categories.outdoor')}</option>
                <option value="workshop">{t('events.categories.workshop')}</option>
              </select>
            </div>
            
            {/* Site Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('events.site')}</label>
              <select
                value={siteFilter}
                onChange={(e) => setSiteFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">{t('events.allSites')}</option>
                <option value="France">🇫🇷 France</option>
                <option value="Spain">🇪🇸 Spain</option>
                <option value="Portugal">🇵🇹 Portugal</option>
                <option value="United Kingdom">🇬🇧 United Kingdom</option>
              </select>
            </div>
            
            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('events.status')}</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">{t('events.allStatuses')}</option>
                <option value="draft">{t('status.draft')}</option>
                <option value="proposed">{t('status.proposed')}</option>
                <option value="voting">{t('status.voting')}</option>
                <option value="approved">{t('status.approved')}</option>
                <option value="open">{t('status.open')}</option>
                <option value="full">{t('status.full')}</option>
                <option value="confirmed">{t('status.confirmed')}</option>
                <option value="ongoing">{t('status.ongoing')}</option>
                <option value="completed">{t('status.completed')}</option>
                <option value="cancelled">{t('status.cancelled')}</option>
                <option value="postponed">{t('status.postponed')}</option>
              </select>
            </div>
            
            {/* Organizer Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('events.organizer')}</label>
              <input
                type="text"
                value={organizerFilter}
                onChange={(e) => setOrganizerFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder={t('events.organizerPlaceholder')}
              />
            </div>
            
            {/* Location Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('events.location')}</label>
              <input
                type="text"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder={t('events.locationPlaceholder')}
              />
            </div>
            
            {/* Participant Count Filters */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('events.minParticipants')}</label>
              <input
                type="number"
                value={minParticipantsFilter}
                onChange={(e) => setMinParticipantsFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0"
                min="0"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('events.maxParticipants')}</label>
              <input
                type="number"
                value={maxParticipantsFilter}
                onChange={(e) => setMaxParticipantsFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder={t('events.unlimited')}
                min="0"
              />
            </div>
          </div>
          
          <div className="flex justify-end mt-4">
            <button
              onClick={applyAdvancedFilters}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              {t('events.applyFilters')}
            </button>
          </div>
        </div>
      )}
      
      {/* Events Grid/List */}
      {filteredEvents.length > 0 ? (
        eventsView === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map(event => (
              <LocalEventCard 
                key={event.id}
                event={event}
                currentUser={currentUser}
                setSelectedEvent={setSelectedEvent}
                setShowEventDetails={setShowEventDetails}
                onFavoriteUpdate={showError}
                onFavoriteError={showError}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('events.event')}
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('events.date')}
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('events.location')}
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('events.participants')}
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('events.budget')}
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('events.status')}
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('events.site')}
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('events.actions')}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredEvents.map(event => (
                  <tr key={event.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{event.title}</div>
                      <div className="text-sm text-gray-500">{event.category}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {new Date(event.date).toLocaleDateString(t('events.locale'))}
                      </div>
                      <div className="text-sm text-gray-500">{event.time}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {event.location}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {event.participants} {t('events.participants')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {event.budget ? `${event.budget}€` : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        {t(`status.${event.status}`)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center">
                        <span className="mr-2">{event.siteFlag}</span>
                        <span>{event.site}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => {
                          openEventDetails(event);
                        }}
                        className="text-blue-600 hover:text-blue-900"
                        disabled={loadingEventDetails}
                      >
                        {loadingEventDetails ? t('common.loading') : t('events.details')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : (
        <div className="text-center py-12">
          <CalendarIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">{t('events.noEventsFound')}</h3>
          <p className="mt-1 text-sm text-gray-500">
            {t('events.tryDifferentFilters')}
          </p>
        </div>
      )}
      
      {/* Event Details Modal */}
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
                  
                  // Refresh the events list from the server to ensure consistency
                  const updatedEventsData = await eventsAPI.getAllEvents({
                    search: searchQuery,
                    category: categoryFilter,
                    site: siteFilter,
                    status: statusFilter,
                    organizer: organizerFilter,
                    location: locationFilter,
                    minParticipants: minParticipantsFilter,
                    maxParticipants: maxParticipantsFilter
                  });
                  setEvents(updatedEventsData);
                  setFilteredEvents(updatedEventsData);
                  
                  // Update the selected event if it's the same one
                  const updatedSelectedEvent = updatedEventsData.find(e => e.id === event.id);
                  if (updatedSelectedEvent) {
                    setSelectedEvent(updatedSelectedEvent);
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
                    
                    // Refresh the events list from the server to ensure consistency
                    const updatedEventsData = await eventsAPI.getAllEvents({
                      search: searchQuery,
                      category: categoryFilter,
                      site: siteFilter,
                      status: statusFilter,
                      organizer: organizerFilter,
                      location: locationFilter,
                      minParticipants: minParticipantsFilter,
                      maxParticipants: maxParticipantsFilter
                    });
                    setEvents(updatedEventsData);
                    setFilteredEvents(updatedEventsData);
                    
                    // Update the selected event if it's the same one
                    const updatedSelectedEvent = updatedEventsData.find(e => e.id === event.id);
                    if (updatedSelectedEvent) {
                      setSelectedEvent(updatedSelectedEvent);
                    }
                    
                    if (typeof showError === 'function') {
                      showError(t('events.success'), t('events.registered', { title: event.title }));
                    } else {
                      console.log(t('events.registered', { title: event.title }));
                    }
                  } catch (error) {
                    // Handle the case where user is already registered but UI wasn't updated
                    if (error.message && error.message.includes('ALREADY_REGISTERED')) {
                      // Refresh the events list to get the correct registration status
                      const updatedEventsData = await eventsAPI.getAllEvents({
                        search: searchQuery,
                        category: categoryFilter,
                        site: siteFilter,
                        status: statusFilter,
                        organizer: organizerFilter,
                        location: locationFilter,
                        minParticipants: minParticipantsFilter,
                        maxParticipants: maxParticipantsFilter
                      });
                      setEvents(updatedEventsData);
                      setFilteredEvents(updatedEventsData);
                      
                      if (typeof showError === 'function') {
                        showError(t('events.info'), t('events.alreadyRegistered'));
                      } else {
                        console.log(t('events.alreadyRegistered'));
                      }
                    } else {
                      throw error;
                    }
                  }
                }
              }
            } catch (error) {
              console.error('Registration error:', error);
              if (typeof showError === 'function') {
                showError(t('events.error'), error.message || t('events.registrationError'));
              } else {
                console.error(error.message || t('events.registrationError'));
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
                
                // Refresh the events list from the server to ensure consistency
                const updatedEventsData = await eventsAPI.getAllEvents({
                  search: searchQuery,
                  category: categoryFilter,
                  site: siteFilter,
                  status: statusFilter,
                  organizer: organizerFilter,
                  location: locationFilter,
                  minParticipants: minParticipantsFilter,
                  maxParticipants: maxParticipantsFilter
                });
                setEvents(updatedEventsData);
                setFilteredEvents(updatedEventsData);
                
                // Update the selected event if it's the same one
                const updatedSelectedEvent = updatedEventsData.find(e => e.id === event.id);
                if (updatedSelectedEvent) {
                  setSelectedEvent(updatedSelectedEvent);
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
                
                // Refresh the events list from the server to ensure consistency
                const updatedEventsData = await eventsAPI.getAllEvents({
                  search: searchQuery,
                  category: categoryFilter,
                  site: siteFilter,
                  status: statusFilter,
                  organizer: organizerFilter,
                  location: locationFilter,
                  minParticipants: minParticipantsFilter,
                  maxParticipants: maxParticipantsFilter
                });
                setEvents(updatedEventsData);
                setFilteredEvents(updatedEventsData);
                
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
      
      {/* Create Event Modal */}
      {showCreateEventModal && (
        <CreateEventModal
          onClose={() => setShowCreateEventModal(false)}
          onCreate={async (eventData) => {
            try {
              // Call the API to create the event
              const newEvent = await eventsAPI.createEvent(eventData);
              
              // Refresh the events list from the server to ensure consistency and show the new event
              const updatedEventsData = await eventsAPI.getAllEvents({
                search: searchQuery,
                category: categoryFilter,
                site: siteFilter,
                status: statusFilter,
                organizer: organizerFilter,
                location: locationFilter,
                minParticipants: minParticipantsFilter,
                maxParticipants: maxParticipantsFilter
              });
              setEvents(updatedEventsData);
              setFilteredEvents(updatedEventsData);
              
              // Close the modal
              setShowCreateEventModal(false);
              
              if (typeof showError === 'function') {
                showError(t('events.success'), t('events.created', { title: newEvent.title }));
              } else {
                console.log(t('events.created', { title: newEvent.title }));
              }
            } catch (error) {
              console.error('Create event error:', error);
              if (typeof showError === 'function') {
                showError(t('events.error'), t('events.createError') + ': ' + error.message);
              } else {
                console.log(t('events.createError') + ': ' + error.message);
              }
            }
          }}
          showError={showError}
          currentUser={currentUser}
        />
      )}
      
      {/* Edit Event Modal */}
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
              
              // Refresh the events list from the server to ensure consistency
              const updatedEventsData = await eventsAPI.getAllEvents({
                search: searchQuery,
                category: categoryFilter,
                site: siteFilter,
                status: statusFilter,
                organizer: organizerFilter,
                location: locationFilter,
                minParticipants: minParticipantsFilter,
                maxParticipants: maxParticipantsFilter
              });
              setEvents(updatedEventsData);
              setFilteredEvents(updatedEventsData);
              
              // Update the selected event if it's the same one
              const updatedSelectedEvent = updatedEventsData.find(e => e.id === eventId);
              if (updatedSelectedEvent) {
                setSelectedEvent(updatedSelectedEvent);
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
      
      {/* Participant Management Modal */}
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

export default EventsTab;