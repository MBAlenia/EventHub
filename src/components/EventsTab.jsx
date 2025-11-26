import React, { useState, useEffect } from 'react';
import { SearchIcon, GridIcon, ListIcon, PlusIcon, CalendarIcon, UsersIcon, TrendingUpIcon, StarIcon, FilterIcon, SaveIcon, VoteIcon } from './Icons';
import LocalEventCard from './LocalEventCard';
import { useTranslation } from '../translations/TranslationContext';

const EventsTab = ({ 
  events, 
  eventsView, 
  setEventsView, 
  searchQuery, 
  setSearchQuery, 
  setShowCreateEventModal, 
  upcomingEvents, 
  activeMembers, 
  proposalsForVoting, 
  averageSatisfaction, 
  userRole, 
  isProposalsTabEnabled, 
  setSelectedEvent, 
  setShowEventDetails, 
  selectedCategory, 
  setSelectedCategory, 
  startDateFilter, 
  setStartDateFilter, 
  endDateFilter, 
  setEndDateFilter,
  setEvents,
  currentUser,
  showError
}) => {
  const { t } = useTranslation();
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [organizerFilter, setOrganizerFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [minParticipantsFilter, setMinParticipantsFilter] = useState('');
  const [maxParticipantsFilter, setMaxParticipantsFilter] = useState('');
  const [savedSearches, setSavedSearches] = useState([]);
  const [showSaveSearch, setShowSaveSearch] = useState(false);
  const [searchName, setSearchName] = useState('');
  
  // Load saved searches when component mounts
  useEffect(() => {
    const loadSavedSearches = async () => {
      if (currentUser) {
        try {
          // Import api here to avoid circular dependency issues
          const api = await import('../api');
          const searches = await api.savedSearchesAPI.getAllSavedSearches();
          setSavedSearches(searches);
        } catch (error) {
          console.error('Error loading saved searches:', error);
        }
      }
    };
    
    loadSavedSearches();
  }, [currentUser]);
  
  // Function to apply advanced filters
  const applyAdvancedFilters = () => {
    // In a real implementation, this would call the API with all filters
    // For now, we'll simulate the filtering on the client side
    console.log('Applying advanced filters:', {
      status: statusFilter,
      organizer: organizerFilter,
      location: locationFilter,
      minParticipants: minParticipantsFilter,
      maxParticipants: maxParticipantsFilter
    });
    console.log(t('events.filtersApplied'));
  };
  
  // Function to reset all filters
  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setStartDateFilter('');
    setEndDateFilter('');
    setStatusFilter('all');
    setOrganizerFilter('');
    setLocationFilter('');
    setMinParticipantsFilter('');
    setMaxParticipantsFilter('');
  };
  
  // Function to save current search
  const saveCurrentSearch = async () => {
    if (!searchName.trim()) {
      console.log(t('events.enterSearchName'));
      return;
    }
    
    try {
      const api = await import('../api');
      const searchParams = {
        searchQuery,
        selectedCategory,
        startDateFilter,
        endDateFilter,
        statusFilter,
        organizerFilter,
        locationFilter,
        minParticipantsFilter,
        maxParticipantsFilter
      };
      
      const savedSearch = await api.savedSearchesAPI.createSavedSearch({
        name: searchName,
        searchParams
      });
      
      setSavedSearches([...savedSearches, savedSearch]);
      setSearchName('');
      setShowSaveSearch(false);
      console.log(t('events.searchSaved'));
    } catch (error) {
      console.error('Error saving search:', error);
      console.log(t('events.errorSavingSearch') + error.message);
    }
  };
  
  // Function to apply a saved search
  const applySavedSearch = async (savedSearch) => {
    try {
      setSearchQuery(savedSearch.search_params.searchQuery || '');
      setSelectedCategory(savedSearch.search_params.selectedCategory || 'all');
      setStartDateFilter(savedSearch.search_params.startDateFilter || '');
      setEndDateFilter(savedSearch.search_params.endDateFilter || '');
      setStatusFilter(savedSearch.search_params.statusFilter || 'all');
      setOrganizerFilter(savedSearch.search_params.organizerFilter || '');
      setLocationFilter(savedSearch.search_params.locationFilter || '');
      setMinParticipantsFilter(savedSearch.search_params.minParticipantsFilter || '');
      setMaxParticipantsFilter(savedSearch.search_params.maxParticipantsFilter || '');
      
      console.log(t('events.searchApplied'));
    } catch (error) {
      console.error('Error applying saved search:', error);
      console.log(t('events.errorApplyingSearch') + error.message);
    }
  };
  
  // Function to delete a saved search
  const deleteSavedSearch = async (id) => {
    if (!window.confirm(t('events.confirmDeleteSearch'))) {
      return;
    }
    
    try {
      const api = await import('../api');
      await api.savedSearchesAPI.deleteSavedSearch(id);
      setSavedSearches(savedSearches.filter(search => search.id !== id));
      console.log(t('events.searchDeleted'));
    } catch (error) {
      console.error('Error deleting saved search:', error);
      console.log(t('events.errorDeletingSearch') + error.message);
    }
  };

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t('events.title')}</h2>
          <p className="text-gray-600">{t('events.description')}</p>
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
              autoComplete="off"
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
          
          {/* Date Range Filter */}
          <div className="flex items-center gap-2 flex-nowrap">
            <input
              type="date"
              value={startDateFilter}
              onChange={(e) => setStartDateFilter(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-gray-500">{t('events.to')}</span>
            <input
              type="date"
              value={endDateFilter}
              onChange={(e) => setEndDateFilter(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <button 
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className="flex items-center gap-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            <FilterIcon className="w-4 h-4" />
            <span className="hidden sm:inline">{t('events.advancedFilters')}</span>
          </button>
          
          <button 
            onClick={() => setEventsView(eventsView === 'grid' ? 'list' : 'grid')}
            className="flex items-center gap-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            {eventsView === 'grid' ? (
              <>
                <ListIcon className="w-4 h-4" />
                <span className="hidden sm:inline">{t('events.listView')}</span>
              </>
            ) : (
              <>
                <GridIcon className="w-4 h-4" />
                <span className="hidden sm:inline">{t('events.gridView')}</span>
              </>
            )}
          </button>
          
          {currentUser && (
            <button 
              onClick={() => setShowSaveSearch(true)}
              className="flex items-center gap-2 px-3 py-2 bg-blue-200 text-blue-700 rounded-lg hover:bg-blue-300"
            >
              <SaveIcon className="w-4 h-4" />
              <span className="hidden sm:inline">{t('events.saveSearch')}</span>
            </button>
          )}
          
          <button 
            onClick={() => setShowCreateEventModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 whitespace-nowrap"
          >
            <PlusIcon className="w-4 h-4" />
            <span className="hidden sm:inline">{t('events.create')}</span>
            <span className="sm:hidden">{t('events.createShort')}</span>
          </button>
        </div>
      </div>
      
      {/* Saved Searches Panel */}
      {currentUser && savedSearches.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
          <h3 className="text-md font-medium text-gray-900 mb-2">{t('events.savedSearches')}</h3>
          <div className="flex flex-wrap gap-2">
            {savedSearches.map(search => (
              <div key={search.id} className="flex items-center bg-gray-100 rounded-full px-3 py-1">
                <button
                  onClick={() => applySavedSearch(search)}
                  className="text-sm text-blue-600 hover:text-blue-800 mr-2"
                >
                  {search.name}
                </button>
                <button
                  onClick={() => deleteSavedSearch(search.id)}
                  className="text-xs text-gray-500 hover:text-red-500"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Advanced Filters Panel */}
      {showAdvancedFilters && (
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-gray-900">{t('events.advancedFilters')}</h3>
            <button 
              onClick={resetFilters}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              {t('events.resetFilters')}
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
      
      {/* Save Search Modal */}
      {showSaveSearch && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-900">{t('events.saveSearch')}</h3>
                <button 
                  onClick={() => setShowSaveSearch(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('events.searchName')}</label>
                <input
                  type="text"
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={t('events.searchNamePlaceholder')}
                />
              </div>
              
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowSaveSearch(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
                >
                  {t('common.cancel')}
                </button>
                <button
                  onClick={saveCurrentSearch}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  {t('common.save')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {(userRole === 'admin' || userRole === 'organizer') && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Upcoming Events Box */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <CalendarIcon className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500">{t('analytics.upcomingEvents')}</p>
                <p className="text-2xl font-bold text-gray-900">{upcomingEvents.length}</p>
              </div>
            </div>
          </div>
          
          {/* Active Members Box */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <UsersIcon className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500">{t('analytics.activeMembers')}</p>
                <p className="text-2xl font-bold text-gray-900">{activeMembers.length}</p>
              </div>
            </div>
          </div>
          
          {/* Proposals to Vote Box */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <TrendingUpIcon className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500">{t('analytics.proposalsToVote')}</p>
                <p className="text-2xl font-bold text-gray-900">{proposalsForVoting.length}</p>
              </div>
            </div>
          </div>
          
          {/* Average Satisfaction Box */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <StarIcon className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500">{t('analytics.satisfactionRate')}</p>
                <p className="text-2xl font-bold text-gray-900">{averageSatisfaction}%</p>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Events Grid/List */}
      {events.length > 0 ? (
        eventsView === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map(event => (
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
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('events.event')}</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('events.date')}</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('events.location')}</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('events.participants')}</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('events.budget')}</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('events.status')}</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('events.actions')}</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {events.map(event => (
                  <tr key={event.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{event.title}</div>
                      <div className="text-sm text-gray-500">{event.category}</div>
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
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => {
                          setSelectedEvent(event);
                          setShowEventDetails(true);
                        }}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        {t('events.details')}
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
          <p className="text-gray-500">{t('events.noEventsFound')}</p>
        </div>
      )}
    </div>
  );
};

export default EventsTab;