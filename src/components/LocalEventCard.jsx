import React, { useState } from 'react';
import { CalendarIcon, MapPinIcon, UsersIcon, DollarSignIcon, BriefcaseIcon, TrendingUpIcon, HeartIcon, VoteIcon } from './Icons';
import api from '../api';
import { useTranslation } from '../translations/TranslationContext';

const LocalEventCard = ({ event, currentUser, setSelectedEvent, setShowEventDetails, onFavoriteUpdate, onFavoriteError }) => {
  const { t } = useTranslation();
  const [votes, setVotes] = useState(event.votes || 0);
  const [hasVoted, setHasVoted] = useState(false);
  const [loadingEventDetails, setLoadingEventDetails] = useState(false);

  // Function to open event details modal with fresh data
  const openEventDetails = async (event) => {
    setLoadingEventDetails(true);
    try {
      // Fetch fresh event data to get current registration status
      const freshEvent = await api.eventsAPI.getEventById(event.id);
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

  // Event status badge component
  const EventStatusBadge = ({ status }) => {
    const statusConfig = {
      confirmed: { text: t('status.confirmed'), class: 'bg-green-100 text-green-800' },
      open: { text: t('status.open'), class: 'bg-blue-100 text-blue-800' },
      full: { text: t('status.full'), class: 'bg-yellow-100 text-yellow-800' },
      cancelled: { text: t('status.cancelled'), class: 'bg-red-100 text-red-800' },
      draft: { text: t('status.draft'), class: 'bg-gray-100 text-gray-800' }
    };
    
    const config = statusConfig[status] || statusConfig.draft;
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${config.class}`}>
        {config.text}
      </span>
    );
  };

  const handleVote = async () => {
    if (!currentUser) {
      if (typeof onFavoriteError === 'function') {
        onFavoriteError(t('common.error'), t('events.loginToVote'));
      } else {
        console.log(t('events.loginToVote'));
      }
      return;
    }

    if (hasVoted) {
      if (typeof onFavoriteError === 'function') {
        onFavoriteError(t('events.info'), t('events.alreadyVoted'));
      } else {
        console.log(t('events.alreadyVoted'));
      }
      return;
    }

    try {
      // In a real implementation, you would call an API to record the vote
      // For now, we'll just update the UI
      setVotes(votes + 1);
      setHasVoted(true);
      
      // Create a notification
      try {
        await api.notificationsAPI.createNotification({
          userId: currentUser.id,
          title: t('events.voteRecorded'),
          message: t('events.voteRecordedMessage', { title: event.title }),
          type: 'success',
          timestamp: new Date().toISOString()
        });
      } catch (notificationError) {
        console.error('Error creating notification:', notificationError);
      }
      
      if (typeof onFavoriteUpdate === 'function') {
        onFavoriteUpdate(t('events.success'), t('events.voteRecordedSuccess'));
      }
    } catch (error) {
      console.error('Error voting:', error);
      if (typeof onFavoriteError === 'function') {
        // Check if this is the "already voted" error
        if (error.message && error.message.includes('ALREADY_VOTED')) {
          onFavoriteError(t('common.error'), t('events.alreadyVoted'));
        } else {
          onFavoriteError(t('common.error'), t('events.errorVoting') + error.message);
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
  };

  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-4">
            <div className="text-5xl">
              {event.image || '🌲'}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <h3 className="text-xl font-bold text-gray-900">{event.title}</h3>
                <EventStatusBadge status={event.status} />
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
                {t('events.organizedBy')} {event.organizer || ''}
              </p>
            </div>
          </div>
          <button 
            className="p-3 text-gray-400 hover:text-red-500 transition-colors" 
            aria-label={t('events.addToFavorites')}
            onClick={async () => {
              if (currentUser) {
                try {
                  await api.eventsAPI.addToFavorites(event.id, currentUser.id);
                  
                  // Create a notification
                  try {
                    await api.notificationsAPI.createNotification({
                      userId: currentUser.id,
                      title: t('events.addedToFavorites'),
                      message: t('events.addedToFavoritesMessage', { title: event.title }),
                      type: 'success',
                      timestamp: new Date().toISOString()
                    });
                  } catch (notificationError) {
                    console.error('Error creating notification:', notificationError);
                  }
                  
                  if (typeof onFavoriteUpdate === 'function') {
                    onFavoriteUpdate(t('events.success'), t('events.addedToFavoritesSuccess'));
                  }
                } catch (error) {
                  console.error('Error adding to favorites:', error);
                  if (typeof onFavoriteError === 'function') {
                    onFavoriteError(t('common.error'), t('events.errorAddingToFavorites') + error.message);
                  } else {
                    console.error(t('events.errorAddingToFavorites') + error.message);
                  }
                }
              } else {
                if (typeof onFavoriteError === 'function') {
                  onFavoriteError(t('common.error'), t('events.loginToAddToFavorites'));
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
              {new Date(event.date).toLocaleDateString(t('events.locale'))}{event.time ? ` ${t('events.at')} ${event.time}` : ''}
            </span>
          </div>
          <div className="flex items-center gap-2 text-gray-700">
            <MapPinIcon className="w-4 h-4 text-red-500" />
            <span className="text-sm">{event.location || ''}</span>
          </div>
          {event.participants !== undefined && event.maxparticipants !== undefined && (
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
          {/* Only show budget to administrators and super-admins */}
          {currentUser && (currentUser.role === 'admin' || currentUser.role === 'super-admin') && (
            <div className="flex items-center gap-2 text-gray-700">
              <DollarSignIcon className="w-4 h-4 text-yellow-500" />
              <span className="text-sm">
                {event.budget || '' 
                  ? `${t('events.budget')}: ${event.budget}€` 
                  : ''}
              </span>
            </div>
          )}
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
            <button 
              className={`flex items-center gap-1 ${hasVoted ? 'text-blue-600' : 'text-gray-700 hover:text-blue-600'}`}
              onClick={handleVote}
              disabled={hasVoted}
              aria-label={t('events.vote')}
            >
              <VoteIcon className="w-4 h-4" />
              <span className="text-sm font-medium">
                {votes} {votes === 1 ? t('events.vote') : t('events.votes')}
              </span>
            </button>
          </div>
          
          <button 
            className={`px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
              event.status === 'confirmed' || event.status === 'open' 
                ? 'bg-blue-600 text-white hover:bg-blue-700' 
                : event.status === 'full' 
                  ? 'bg-gray-300 text-gray-700 cursor-not-allowed' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
            onClick={() => {
              openEventDetails(event);
            }}
            disabled={event.status === 'full' || loadingEventDetails}
          >
            {loadingEventDetails ? t('common.loading') : 
             event.status === 'confirmed' || event.status === 'open' ? t('events.details') : 
             event.status === 'full' ? t('events.full') : t('events.see')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LocalEventCard;