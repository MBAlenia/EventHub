import React, { useState, useEffect } from 'react';
import { SearchIcon, CalendarIcon, MapPinIcon, UsersIcon, HeartIcon, DollarSignIcon, BriefcaseIcon, TrendingUpIcon, GridIcon, ListIcon } from './Icons';
import { useTranslation } from '../translations/TranslationContext';
import { eventsAPI, notificationsAPI } from '../api';

const MyEventsTab = ({ 
  events, 
  eventsView, 
  setEventsView, 
  searchQuery, 
  setSearchQuery,
  setSelectedEvent,
  setShowEventDetails,
  selectedCategory,
  setSelectedCategory,
  siteFilter,
  setSiteFilter,
  startDateFilter,
  setStartDateFilter,
  endDateFilter,
  setEndDateFilter,
  currentUser,
  setEvents,
  showError
}) => {
  const { t } = useTranslation();
  const [userEvents, setUserEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingEventDetails, setLoadingEventDetails] = useState(false);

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

  // Load user's events when component mounts or currentUser changes
  useEffect(() => {
    const loadUserEvents = async () => {
      if (currentUser) {
        try {
          setLoading(true);
          const userEventsData = await eventsAPI.getUserEvents(currentUser.id);
          setUserEvents(userEventsData);
        } catch (error) {
          console.error('Error loading user events:', error);
        } finally {
          setLoading(false);
        }
      }
    };

    loadUserEvents();
  }, [currentUser]);

  // Event status badge component
  const EventStatusBadge = ({ status }) => {
    const statusConfig = {
      draft: { text: t('status.draft'), color: 'bg-gray-100 text-gray-800' },
      proposed: { text: t('status.proposed'), color: 'bg-purple-100 text-purple-800' },
      voting: { text: t('status.voting'), color: 'bg-blue-100 text-blue-800' },
      approved: { text: t('status.approved'), color: 'bg-indigo-100 text-indigo-800' },
      open: { text: t('status.open'), color: 'bg-yellow-100 text-yellow-800' },
      full: { text: t('status.full'), color: 'bg-orange-100 text-orange-800' },
      confirmed: { text: t('status.confirmed'), color: 'bg-green-100 text-green-800' },
      ongoing: { text: t('status.ongoing'), color: 'bg-teal-100 text-teal-800' },
      completed: { text: t('status.completed'), color: 'bg-gray-100 text-gray-800' },
      cancelled: { text: t('status.cancelled'), color: 'bg-red-100 text-red-800' },
      postponed: { text: t('status.postponed'), color: 'bg-pink-100 text-pink-800' }
    };
    
    const config = statusConfig[status] || statusConfig.draft;
    
    return (
      <span className={`text-xs px-2 py-1 rounded-full font-medium ${config.color}`}>
        {config.text}
      </span>
    );
  };

  // Filter events based on search query, category, site, and date range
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
      
      // Site filter
      const matchesSite = siteFilter === 'all' || 
        (event.site && event.site === siteFilter);
      
      // Date range filter
      const eventDate = new Date(event.date);
      const matchesStartDate = !startDateFilter || eventDate >= new Date(startDateFilter);
      const matchesEndDate = !endDateFilter || eventDate <= new Date(endDateFilter);
      
      return matchesSearch && matchesCategory && matchesSite && matchesStartDate && matchesEndDate;
    });
  };

  // Get filtered user events
  const filteredUserEvents = filterEvents(userEvents);

  // Local EventCard component with voting functionality
  const LocalEventCard = ({ event, isProposal = false }) => (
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
                    {t('proposals.proposal')}
                  </span>
                ) : (
                  <EventStatusBadge status={event.status} />
                )}
                {/* Show "déjà inscrit" if user is registered for the event */}
                {event.isRegistered && (
                  <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-medium">
                    {t('events.alreadyRegistered')}
                  </span>
                )}
                {/* Display site with visual identification */}
                {event.site && (
                  <div className="flex items-center gap-1">
                    <span 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: event.siteColor || '#6B7280' }}
                      title={event.site}
                    ></span>
                    <span className="text-xs">{event.siteFlag || ''}</span>
                  </div>
                )}
              </div>
              <p className="text-sm text-gray-600">
                {isProposal 
                  ? `${t('proposals.submittedBy')} ${event.submittedby || ''}` 
                  : `${t('events.organizedBy')} ${event.organizer || ''}`}
              </p>
            </div>
          </div>
          <button 
            className="p-3 text-gray-400 hover:text-red-500 transition-colors" 
            aria-label={t('events.addToFavorites')}
            onClick={async () => {
              if (currentUser) {
                try {
                  await eventsAPI.addToFavorites(event.id, currentUser.id);
                  
                  // Create a notification
                  try {
                    await notificationsAPI.createNotification({
                      userId: currentUser.id,
                      title: t('events.addedToFavorites'),
                      message: t('events.addedToFavoritesMessage', { title: event.title }),
                      type: 'success',
                      timestamp: new Date().toISOString()
                    });
                  } catch (notificationError) {
                    console.error('Error creating notification:', notificationError);
                  }
                  
                  if (typeof showError === 'function') {
                    showError(t('common.success'), t('events.addedToFavoritesSuccess'));
                  }
                } catch (error) {
                  console.error('Error adding to favorites:', error);
                  if (typeof showError === 'function') {
                    showError(t('common.error'), t('events.errorAddingToFavorites') + error.message);
                  } else {
                    console.error(t('events.errorAddingToFavorites') + error.message);
                  }
                }
              } else {
                if (typeof showError === 'function') {
                  showError(t('common.error'), t('events.loginToAddToFavorites'));
                } else {
                  console.log(t('events.loginToAddToFavorites'));
                }
              }
            }}
          >
            <HeartIcon />
          </button>
        </div>

        <div className="space-y-3 mb-4">
          <div className="flex items-center gap-2 text-gray-700">
            <CalendarIcon className="w-4 h-4 text-blue-500" />
            <span className="text-sm">
              {isProposal 
                ? event.proposeddates || '' 
                : `${new Date(event.date).toLocaleDateString()}${event.time ? ` ${t('events.at')} ${event.time}` : ''}`}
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
                {event.participants}/{event.maxparticipants} {t('events.participants')}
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
                  ? `${t('proposals.estimatedBudget')}: ${event.estimatedbudget}€` 
                  : ''
                : event.budget || '' 
                  ? `${t('events.budget')}: ${event.budget}€` 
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
                  ? `${event.votecount} ${t('proposals.votes')}` 
                  : `0 ${t('proposals.votes')}`
                : event.votes || 0 
                  ? `${event.votes} ${t('proposals.votes')}` 
                  : `0 ${t('proposals.votes')}`}
            </span>
            <button 
              className="ml-2 px-3 py-2 bg-purple-50 text-purple-600 rounded-lg text-sm font-medium hover:bg-purple-100 transition-colors"
              onClick={async () => {
                if (currentUser) {
                  try {
                    await eventsAPI.voteForEvent(event.id, currentUser.id);
                    // Update the event's vote count locally
                    const updatedEvents = userEvents.map(e => 
                      e.id === event.id ? {...e, votes: (e.votes || 0) + 1} : e
                    );
                    setUserEvents(updatedEvents);
                    
                    // Create a notification
                    try {
                      await notificationsAPI.createNotification({
                        userId: currentUser.id,
                        title: t('events.voteRecorded'),
                        message: t('events.voteRecordedMessage', { title: event.title }),
                        type: 'success',
                        timestamp: new Date().toISOString()
                      });
                    } catch (notificationError) {
                      console.error('Error creating notification:', notificationError);
                    }
                    
                    if (typeof showError === 'function') {
                      showError(t('events.success'), t('events.voteRecordedSuccess'));
                    } else {
                      console.log(t('events.voteRecordedSuccess'));
                    }
                  } catch (error) {
                    console.error('Error voting for event:', error);
                    if (typeof showError === 'function') {
                      // Check if this is the "already voted" error
                      if (error.message && error.message.includes('ALREADY_VOTED')) {
                        showError(t('events.error'), t('events.alreadyVoted'));
                      } else {
                        showError(t('events.error'), t('events.errorVoting') + error.message);
                      }
                    } else {
                      // Check if this is the "already voted" error
                      if (error.message && error.message.includes('ALREADY_VOTED')) {
                        console.error(t('events.alreadyVoted'));
                      } else {
                        console.error(t('events.errorVoting') + error.message);
                      }
                    }
                  }
                } else {
                  if (typeof showError === 'function') {
                    showError(t('events.error'), t('events.loginToVote'));
                  } else {
                    console.log(t('events.loginToVote'));
                  }
                }
              }}
            >
              👍 {t('events.vote')}
            </button>
          </div>
          
          <button 
            className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
            onClick={() => {
              setSelectedEvent(event);
              setShowEventDetails(true);
            }}
          >
            {t('events.details')}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t('myEvents.title')}</h2>
          <p className="text-gray-600">{t('myEvents.description')}</p>
        </div>
        
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <SearchIcon className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={t('events.search')}
            />
          </div>
          
          {/* Category Filter Dropdown */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[150px]"
          >
            <option value="all">{t('events.allCategories')}</option>
            <option value="sport">{t('events.categories.sport')}</option>
            <option value="culture">{t('events.categories.culture')}</option>
            <option value="technology">{t('events.categories.technology')}</option>
            <option value="social">{t('events.categories.social')}</option>
            <option value="outdoor">{t('events.categories.outdoor')}</option>
            <option value="workshop">{t('events.categories.workshop')}</option>
          </select>
          
          {/* Site Filter */}
          <select
            value={siteFilter}
            onChange={(e) => setSiteFilter(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[150px]"
          >
            <option value="all">{t('events.allSites')}</option>
            <option value="France">🇫🇷 France</option>
            <option value="Spain">🇪🇸 Spain</option>
            <option value="Portugal">🇵🇹 Portugal</option>
            <option value="United Kingdom">🇬🇧 United Kingdom</option>
          </select>
          
          {/* Date Range Filter */}
          <div className="flex items-center gap-2 flex-nowrap">
            <input
              type="date"
              value={startDateFilter}
              onChange={(e) => setStartDateFilter(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm min-w-[120px]"
            />
            <span className="text-gray-500 hidden sm:inline">{t('events.to')}</span>
            <input
              type="date"
              value={endDateFilter}
              onChange={(e) => setEndDateFilter(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm min-w-[120px]"
            />
          </div>
          
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setEventsView('grid')}
              className={`p-2 rounded-md ${eventsView === 'grid' ? 'bg-white shadow-sm' : ''}`}
              aria-label={t('events.gridView')}
            >
              <GridIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setEventsView('list')}
              className={`p-2 rounded-md ${eventsView === 'list' ? 'bg-white shadow-sm' : ''}`}
              aria-label={t('events.listView')}
            >
              <ListIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
      
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="text-gray-500">{t('common.loading')}</div>
        </div>
      ) : (
        <>
          {eventsView === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredUserEvents.length > 0 ? (
                filteredUserEvents.map(event => (
                  <LocalEventCard 
                    key={event.id} 
                    event={event} 
                    isProposal={false}
                  />
                ))
              ) : (
                <div className="col-span-full text-center py-12">
                  <p className="text-gray-500">{t('myEvents.noEvents')}</p>
                </div>
              )}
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
                  {filteredUserEvents.length > 0 ? (
                    filteredUserEvents.map(event => (
                      <tr key={event.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{event.title}</div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-500">{event.category}</span>
                            {event.isRegistered && (
                              <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-medium">
                                {t('events.alreadyRegistered')}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(event.date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {event.location}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {event.participants} {t('events.participants')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {event.budget}€
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            event.status === 'draft' ? 'bg-gray-100 text-gray-800' :
                            event.status === 'proposed' ? 'bg-yellow-100 text-yellow-800' :
                            event.status === 'voting' ? 'bg-blue-100 text-blue-800' :
                            event.status === 'approved' ? 'bg-green-100 text-green-800' :
                            event.status === 'open' ? 'bg-purple-100 text-purple-800' :
                            event.status === 'full' ? 'bg-red-100 text-red-800' :
                            event.status === 'confirmed' ? 'bg-indigo-100 text-indigo-800' :
                            event.status === 'ongoing' ? 'bg-orange-100 text-orange-800' :
                            event.status === 'completed' ? 'bg-green-100 text-green-800' :
                            event.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                            event.status === 'postponed' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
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
                    ))
                  ) : (
                    <tr>
                      <td colSpan="8" className="px-6 py-4 text-center text-sm text-gray-500">
                        {t('myEvents.noEvents')}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MyEventsTab;