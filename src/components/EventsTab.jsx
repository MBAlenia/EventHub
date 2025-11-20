import React from 'react';
import { SearchIcon, GridIcon, ListIcon, PlusIcon, CalendarIcon, UsersIcon, TrendingUpIcon, StarIcon, DollarSignIcon, HeartIcon, MapPinIcon, BriefcaseIcon } from './Icons';
import api from '../api';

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
  currentUser,
  setEvents
}) => {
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
          <button 
            className="p-3 text-gray-400 hover:text-red-500 transition-colors" 
            aria-label="Ajouter aux favoris"
            onClick={async () => {
              if (currentUser) {
                try {
                  await api.eventsAPI.addToFavorites(event.id, currentUser.id);
                  
                  // Create a notification
                  try {
                    await api.notificationsAPI.createNotification({
                      userId: currentUser.id,
                      title: 'Ajouté aux favoris',
                      message: `L'événement \"${event.title}\" a été ajouté à vos favoris.`,
                      type: 'success',
                      timestamp: new Date().toISOString()
                    });
                  } catch (notificationError) {
                    console.error('Error creating notification:', notificationError);
                  }
                  
                  alert('Événement ajouté aux favoris!');
                } catch (error) {
                  console.error('Error adding to favorites:', error);
                  alert('Erreur lors de l\'ajout aux favoris: ' + error.message);
                }
              } else {
                alert('Vous devez être connecté pour ajouter aux favoris.');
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
            <button 
              className="ml-2 px-3 py-2 bg-purple-50 text-purple-600 rounded-lg text-sm font-medium hover:bg-purple-100 transition-colors"
              onClick={async () => {
                if (currentUser) {
                  try {
                    await api.eventsAPI.voteForEvent(event.id, currentUser.id);
                    // Update the event's vote count locally
                    const updatedEvents = events.map(e => 
                      e.id === event.id ? {...e, votes: (e.votes || 0) + 1} : e
                    );
                    setEvents(updatedEvents);
                    
                    // Create a notification
                    try {
                      await api.notificationsAPI.createNotification({
                        userId: currentUser.id,
                        title: 'Vote enregistré',
                        message: `Votre vote pour l'événement \"${event.title}\" a été enregistré avec succès.`,
                        type: 'success',
                        timestamp: new Date().toISOString()
                      });
                    } catch (notificationError) {
                      console.error('Error creating notification:', notificationError);
                    }
                    
                    alert('Vote enregistré avec succès!');
                  } catch (error) {
                    console.error('Error voting for event:', error);
                    alert('Erreur lors du vote: ' + error.message);
                  }
                } else {
                  alert('Vous devez être connecté pour voter.');
                }
              }}
            >
              👍 Voter
            </button>
          </div>
          
          {!isProposal && (
            <button 
              className={`px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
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
              className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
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

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Événements confirmés</h2>
          <p className="text-gray-600">Découvrez et participez aux événements organisés</p>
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
              placeholder="Rechercher des événements..."
              autoComplete="off"
            />
          </div>
          
          {/* Category Filter Dropdown */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[150px]"
          >
            <option value="all">Toutes les catégories</option>
            <option value="sport">Sport</option>
            <option value="culture">Culture</option>
            <option value="technology">Technologie</option>
            <option value="social">Social</option>
            <option value="outdoor">Plein air</option>
            <option value="workshop">Atelier</option>
          </select>
          
          {/* Date Range Filter */}
          <div className="flex items-center gap-2 flex-nowrap">
            <input
              type="date"
              value={startDateFilter}
              onChange={(e) => setStartDateFilter(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm min-w-[120px]"
            />
            <span className="text-gray-500 hidden sm:inline">à</span>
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
              aria-label="Vue grille"
            >
              <GridIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setEventsView('list')}
              className={`p-2 rounded-md ${eventsView === 'list' ? 'bg-white shadow-sm' : ''}`}
              aria-label="Vue liste"
            >
              <ListIcon className="w-4 h-4" />
            </button>
          </div>
          
          <button 
            onClick={() => setShowCreateEventModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 whitespace-nowrap"
          >
            <PlusIcon className="w-4 h-4" />
            <span className="hidden sm:inline">Créer un événement</span>
            <span className="sm:hidden">Créer</span>
          </button>
        </div>
      </div>
      
      {(userRole === 'admin' || userRole === 'organizer') && (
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
          
          {/* Proposals for Voting Box - only show if proposals tab is enabled */}
          {isProposalsTabEnabled && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <TrendingUpIcon className="w-6 h-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Propositions à voter</p>
                  <p className="text-2xl font-bold text-gray-900">{proposalsForVoting.length}</p>
                </div>
              </div>
            </div>
          )}
          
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
      
      {eventsView === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map(event => (
            <LocalEventCard 
              key={event.id} 
              event={event} 
              isProposal={false}
            />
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
  );
};

export default EventsTab;