import React, { useState, useEffect } from 'react';
import { 
  XIcon, CalendarIcon, MapPinIcon, UsersIcon, DollarSignIcon, 
  ShareIcon, HeartIcon, CalendarPlusIcon, CheckCircleIcon, 
  StarIcon, UserIcon, BriefcaseIcon, ClockIcon
} from './Icons';
import { useTranslation } from '../translations/TranslationContext';
import { eventsAPI, notificationsAPI } from '../api';
import NotificationComposerModal from './NotificationComposerModal';

const EventDetailsModal = ({ event, onClose, userRole, currentUser, onRegister, onModify, onCancel, onDelete, onManageParticipants, showError }) => {
  const { t } = useTranslation();
  const [isRegistered, setIsRegistered] = useState(event?.isRegistered || false);
  const [showNotificationComposer, setShowNotificationComposer] = useState(false);
  
  // Check if user is admin or super-admin
  const isAdmin = userRole === 'admin' || userRole === 'super-admin';

  // Update registration status when event prop changes
  useEffect(() => {
    setIsRegistered(event?.isRegistered || false);
  }, [event?.id, event?.isRegistered]);

  // Handle the case where event is null
  if (!event) return null;

  // Function to add event to calendar
  const addToCalendar = () => {
    try {
      // Create an ICS file content for calendar integration
      // Handle different date formats properly
      let eventDate = event.date;
      // If date is already an ISO string, extract just the date part
      if (typeof eventDate === 'string' && eventDate.includes('T')) {
        eventDate = eventDate.split('T')[0];
      }
      
      // Validate date and time
      const dateStr = `${eventDate}T${event.time || '00:00:00'}`;
      const startDateObj = new Date(dateStr);
      
      if (isNaN(startDateObj.getTime())) {
        throw new Error('Invalid date or time format');
      }
      
      const startDate = startDateObj.toISOString().replace(/-|:|\.\d\d\d/g, '');
      const endDate = new Date(startDateObj.getTime() + 3600000).toISOString().replace(/-|:|\.\d\d\d/g, ''); // Add 1 hour
      
      const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'BEGIN:VEVENT',
        `UID:${event.id}@eventhub`,
        `DTSTART:${startDate}`,
        `DTEND:${endDate}`,
        `SUMMARY:${event.title}`,
        `DESCRIPTION:${event.description}`,
        `LOCATION:${event.location}`,
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\n');
      
      // Create a Blob and download it
      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.setAttribute('download', `${event.title.replace(/\s+/g, '_')}.ics`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      if (typeof showError === 'function') {
        showError(t('events.success'), t('events.calendarAdded'));
      } else {
        console.log(t('events.calendarAdded'));
      }
    } catch (error) {
      console.error('Calendar export error:', error);
      if (typeof showError === 'function') {
        showError(t('events.error'), t('events.calendarError') + error.message);
      } else {
        console.log(t('events.calendarError') + error.message);
      }
      // Fallback to copying the event details to clipboard
      // Handle different date formats
      let eventDate = event.date;
      if (typeof eventDate === 'string' && eventDate.includes('T')) {
        eventDate = eventDate.split('T')[0];
      }
      const dateObj = new Date(eventDate);
      const formattedDate = isNaN(dateObj.getTime()) 
        ? t('events.invalidDate') 
        : dateObj.toLocaleDateString(t('events.locale'));
      
      navigator.clipboard.writeText(
        `${t('events.event')}: ${event.title}\n` +
        `${t('events.date')}: ${formattedDate}\n` +
        `${t('events.time')}: ${event.time}\n` +
        `${t('events.location')}: ${event.location}\n` +
        `${t('events.description')}: ${event.description}`
      );
    }
  };
  
  // Function to share the event
  const shareEvent = async () => {
    try {
      const shareData = {
        title: event.title,
        text: t('events.shareText', { title: event.title }),
        url: window.location.href
      };
      
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        // Fallback for browsers that don't support Web Share API
        await navigator.clipboard.writeText(window.location.href);
        if (typeof showError === 'function') {
          showError(t('events.success'), t('events.linkCopied'));
        } else {
          console.log(t('events.linkCopied'));
        }
      }
    } catch (error) {
      console.error('Share error:', error);
      // Fallback to copying the URL to clipboard
      navigator.clipboard.writeText(window.location.href);
      if (typeof showError === 'function') {
        showError(t('events.success'), t('events.linkCopied'));
      } else {
        console.log(t('events.linkCopied'));
      }
    }
  };
  
  // Function to add event to favorites
  const addToFavorites = async () => {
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
          showError(t('events.success'), t('events.addedToFavoritesSuccess'));
        } else {
          showError(t('events.success'), t('events.addedToFavoritesSuccess'));
        }
      } catch (error) {
        console.error('Error adding to favorites:', error);
        if (typeof showError === 'function') {
          showError(t('events.error'), t('events.errorAddingToFavorites') + error.message);
        } else {
          showError(t('events.error'), t('events.errorAddingToFavorites') + error.message);
        }
      }
    } else {
      if (typeof showError === 'function') {
        showError(t('events.error'), t('events.loginToAddToFavorites'));
      } else {
        showError(t('events.error'), t('events.loginToAddToFavorites'));
      }
    }
  };
  
  // Function to send notification
  const sendNotification = () => {
    setShowNotificationComposer(true);
  };
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">{event.title}</h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XIcon className="w-6 h-6" />
          </button>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-sm text-gray-500">
                  {t('events.postedBy')} {event.createdby} {t('events.on')} {(() => {
                    // Handle different date formats
                    let createdDate = event.createdat;
                    if (typeof createdDate === 'string' && createdDate.includes('T')) {
                      createdDate = createdDate.split('T')[0];
                    }
                    const dateObj = new Date(createdDate);
                    return isNaN(dateObj.getTime()) 
                      ? t('events.invalidDate') 
                      : dateObj.toLocaleDateString(t('events.locale'));
                  })()}
                </span>
              </div>
              
              <div className="flex items-center gap-4 mb-6">
                <div className="text-6xl">
                  {event.image || '🌲'}
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{event.title}</h3>
                  <p className="text-gray-600">{event.description}</p>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <CalendarIcon className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-sm text-gray-500">{t('events.dateAndTime')}</p>
                  <p className="font-medium">
                    {(() => {
                      // Handle different date formats
                      let eventDate = event.date;
                      if (typeof eventDate === 'string' && eventDate.includes('T')) {
                        eventDate = eventDate.split('T')[0];
                      }
                      const dateObj = new Date(eventDate);
                      return isNaN(dateObj.getTime()) 
                        ? t('events.invalidDate') 
                        : dateObj.toLocaleDateString(t('events.locale'));
                    })()} {t('events.at')} {event.time}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <MapPinIcon className="w-5 h-5 text-red-500" />
                <div>
                  <p className="text-sm text-gray-500">{t('events.location')}</p>
                  <p className="font-medium">{event.location}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <UsersIcon className="w-5 h-5 text-green-500" />
                <div>
                  <p className="text-sm text-gray-500">{t('events.participants')}</p>
                  <p className="font-medium">{event.participants}/{event.maxparticipants}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <DollarSignIcon className="w-5 h-5 text-yellow-500" />
                <div>
                  <p className="text-sm text-gray-500">{t('events.budget')}</p>
                  <p className="font-medium">{event.budget}€</p>
                </div>
              </div>
            </div>
            
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3">{t('events.eventDetails')}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">{t('events.category')}</p>
                  <p className="font-medium">{event.category}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">{t('events.organizedBy')}</p>
                  <p className="font-medium">{event.organizer}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">{t('events.dressCode')}</p>
                  <p className="font-medium">{event.dresscode || t('events.notSpecified')}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">{t('events.difficulty')}</p>
                  <p className="font-medium">
                    {event.difficulty === 1 && t('events.easy')}
                    {event.difficulty === 2 && t('events.moderate')}
                    {event.difficulty === 3 && t('events.difficult')}
                    {event.difficulty === 4 && t('events.veryDifficult')}
                    {event.difficulty === 5 && t('events.extreme')}
                    {!event.difficulty && t('events.notSpecified')}
                  </p>
                </div>
                {/* Display site information */}
                {event.site && (
                  <div>
                    <p className="text-sm text-gray-500">{t('events.site')}</p>
                    <div className="flex items-center gap-2">
                      <span 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: event.sitecolor || '#6B7280' }}
                        title={event.site}
                      ></span>
                      <span className="font-medium">{event.site} {event.siteflag || ''}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3">{t('events.logistics')}</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  {event.transportprovided ? (
                    <CheckCircleIcon className="w-5 h-5 text-green-500" />
                  ) : (
                    <XIcon className="w-5 h-5 text-red-500" />
                  )}
                  <span>{t('events.transportProvided')}</span>
                </div>
                <div className="flex items-center gap-2">
                  {event.accommodationprovided ? (
                    <CheckCircleIcon className="w-5 h-5 text-green-500" />
                  ) : (
                    <XIcon className="w-5 h-5 text-red-500" />
                  )}
                  <span>{t('events.accommodationProvided')}</span>
                </div>
                <div className="flex items-center gap-2">
                  {event.insuranceprovided ? (
                    <CheckCircleIcon className="w-5 h-5 text-green-500" />
                  ) : (
                    <XIcon className="w-5 h-5 text-red-500" />
                  )}
                  <span>{t('events.insuranceProvided')}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="lg:col-span-1">
            <div className="bg-gray-50 rounded-xl p-6 sticky top-6">
              <div className="mb-6">
                <button 
                  className={`w-full py-3 ${(isRegistered) ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'} text-white rounded-lg font-medium mb-3`}
                  onClick={() => {
                    if (!isRegistered) {
                      onRegister && onRegister(event);
                    }
                  }}
                  disabled={isRegistered}
                >
                  {(isRegistered) ? t('events.alreadyRegistered') : t('events.register')}
                </button>
                <button 
                  className="w-full py-3 border border-gray-200 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-100"
                  onClick={addToCalendar}
                >
                  <CalendarIcon className="w-5 h-5" />
                  {t('events.addToCalendar')}
                </button>
              </div>
              
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3">{t('events.share')}</h3>
                <div className="flex gap-3">
                  <button 
                    className="flex-1 py-2 border border-gray-200 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-50"
                    onClick={shareEvent}
                  >
                    <ShareIcon className="w-4 h-4" />
                    <span className="text-sm">{t('events.share')}</span>
                  </button>
                  <button 
                    className="flex-1 py-2 border border-gray-200 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-50"
                    onClick={addToFavorites}
                  >
                    <HeartIcon className="w-4 h-4" />
                    <span className="text-sm">{t('events.favorite')}</span>
                  </button>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold mb-3">{t('events.statistics')}</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-gray-600">{t('events.interest')}</span>
                      <span className="text-sm font-medium">{event.votes} {t('events.votes')}</span>
                    </div>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <StarIcon key={star} className="w-4 h-4 text-yellow-400 fill-current" />
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-gray-600">{t('events.participation')}</span>
                      <span className="text-sm font-medium">{Math.round((event.participants / event.maxparticipants) * 100)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-500 h-2 rounded-full"
                        style={{ width: `${(event.participants / event.maxparticipants) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Admin actions - only show for admin users */}
              {isAdmin && (
                <div className="mt-6 pt-6 border-t">
                  <h3 className="text-lg font-semibold mb-3">{t('events.adminActions')}</h3>
                  <div className="space-y-2">
                    <button 
                      className="w-full py-2 text-left text-sm hover:bg-gray-100 rounded px-3"
                      onClick={() => onModify && onModify(event)}
                    >
                      {t('events.modifyEvent')}
                    </button>
                    <button 
                      className="w-full py-2 text-left text-sm hover:bg-gray-100 rounded px-3"
                      onClick={() => onManageParticipants && onManageParticipants(event)}
                    >
                      {t('events.manageRegistrations')}
                    </button>
                    <button 
                      className="w-full py-2 text-left text-sm hover:bg-gray-100 rounded px-3"
                      onClick={sendNotification}
                    >
                      {t('events.sendNotification')}
                    </button>
                    <button 
                      className="w-full py-2 text-left text-sm hover:bg-gray-100 rounded px-3 text-red-600"
                      onClick={() => onCancel && onCancel(event)}
                    >
                      {t('events.cancelEvent')}
                    </button>
                    <button 
                      className="w-full py-2 text-left text-sm hover:bg-gray-100 rounded px-3 text-red-600"
                      onClick={() => onDelete && onDelete(event)}
                    >
                      {t('events.deleteEvent')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {showNotificationComposer && (
          <NotificationComposerModal
            onClose={() => setShowNotificationComposer(false)}
            event={event}
            currentUser={currentUser}
            showError={showError}
          />
        )}
      </div>
    </div>
  );
};

export default EventDetailsModal;