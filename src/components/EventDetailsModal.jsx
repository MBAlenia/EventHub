import React from 'react';
import { XIcon, CalendarIcon, MapPinIcon, UsersIcon, DollarSignIcon, CheckCircleIcon, StarIcon, ShareIcon, HeartIcon, TrendingUpIcon } from './Icons';
import api from '../api';

const EventDetailsModal = ({ event, onClose, userRole, currentUser, onRegister, onModify, onCancel, onDelete, onManageParticipants }) => {
  if (!event) return null;
  
  // Check if user is admin
  const isAdmin = userRole === 'admin';
  
  // Check if user is registered (this would come from the event data in a real implementation)
  // For now, we'll simulate this with a simple check
  const isRegistered = event.isRegistered || false;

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
      
      alert('Événement ajouté à votre calendrier !');
    } catch (error) {
      console.error('Calendar export error:', error);
      alert('Erreur lors de l\'ajout à votre calendrier. Le lien a été copié dans le presse-papiers.');
      // Fallback to copying the event details to clipboard
      // Handle different date formats
      let eventDate = event.date;
      if (typeof eventDate === 'string' && eventDate.includes('T')) {
        eventDate = eventDate.split('T')[0];
      }
      const dateObj = new Date(eventDate);
      const formattedDate = isNaN(dateObj.getTime()) 
        ? 'Date invalide' 
        : dateObj.toLocaleDateString('fr-FR');
      
      navigator.clipboard.writeText(
        `Événement: ${event.title}\n` +
        `Date: ${formattedDate}\n` +
        `Heure: ${event.time}\n` +
        `Lieu: ${event.location}\n` +
        `Description: ${event.description}`
      );
    }
  };
  
  // Function to share the event
  const shareEvent = async () => {
    try {
      const shareData = {
        title: event.title,
        text: `Je vous invite à participer à l'événement "${event.title}"`,
        url: window.location.href
      };
      
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        // Fallback for browsers that don't support Web Share API
        await navigator.clipboard.writeText(window.location.href);
        alert('Lien de l\'événement copié dans le presse-papiers !');
      }
    } catch (error) {
      console.error('Share error:', error);
      // Fallback to copying the URL to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert('Lien de l\'événement copié dans le presse-papiers !');
    }
  };
  
  // Function to add event to favorites
  const addToFavorites = async () => {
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
        
        alert('Événement ajouté aux favoris !');
      } catch (error) {
        console.error('Error adding to favorites:', error);
        alert('Erreur lors de l\'ajout aux favoris: ' + error.message);
      }
    } else {
      alert('Vous devez être connecté pour ajouter aux favoris.');
    }
  };
  
  // Function to send notification
  const sendNotification = () => {
    alert('Dans une application réelle, cela enverrait une notification à tous les participants.');
    // In a real implementation, this would:
    // 1. Open a notification composer modal
    // 2. Allow the admin to write a message
    // 3. Call an API to send the notification to all participants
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
                  Posté par {event.createdby} le {(() => {
                    // Handle different date formats
                    let createdDate = event.createdat;
                    if (typeof createdDate === 'string' && createdDate.includes('T')) {
                      createdDate = createdDate.split('T')[0];
                    }
                    const dateObj = new Date(createdDate);
                    return isNaN(dateObj.getTime()) 
                      ? 'Date invalide' 
                      : dateObj.toLocaleDateString('fr-FR');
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
                  <p className="text-sm text-gray-500">Date et heure</p>
                  <p className="font-medium">
                    {(() => {
                      // Handle different date formats
                      let eventDate = event.date;
                      if (typeof eventDate === 'string' && eventDate.includes('T')) {
                        eventDate = eventDate.split('T')[0];
                      }
                      const dateObj = new Date(eventDate);
                      return isNaN(dateObj.getTime()) 
                        ? 'Date invalide' 
                        : dateObj.toLocaleDateString('fr-FR');
                    })()} à {event.time}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <MapPinIcon className="w-5 h-5 text-red-500" />
                <div>
                  <p className="text-sm text-gray-500">Lieu</p>
                  <p className="font-medium">{event.location}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <UsersIcon className="w-5 h-5 text-green-500" />
                <div>
                  <p className="text-sm text-gray-500">Participants</p>
                  <p className="font-medium">{event.participants}/{event.maxparticipants}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <DollarSignIcon className="w-5 h-5 text-yellow-500" />
                <div>
                  <p className="text-sm text-gray-500">Budget</p>
                  <p className="font-medium">{event.budget}€</p>
                </div>
              </div>
            </div>
            
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3">Détails de l'événement</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Catégorie</p>
                  <p className="font-medium">{event.category}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Organisé par</p>
                  <p className="font-medium">{event.organizer}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Code vestimentaire</p>
                  <p className="font-medium">{event.dresscode || 'Non spécifié'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Difficulté</p>
                  <p className="font-medium">
                    {event.difficulty === 1 && 'Facile'}
                    {event.difficulty === 2 && 'Modéré'}
                    {event.difficulty === 3 && 'Difficile'}
                    {event.difficulty === 4 && 'Très difficile'}
                    {event.difficulty === 5 && 'Extrême'}
                    {!event.difficulty && 'Non spécifié'}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3">Logistique</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  {event.transportprovided ? (
                    <CheckCircleIcon className="w-5 h-5 text-green-500" />
                  ) : (
                    <XIcon className="w-5 h-5 text-red-500" />
                  )}
                  <span>Transport fourni</span>
                </div>
                <div className="flex items-center gap-2">
                  {event.accommodationprovided ? (
                    <CheckCircleIcon className="w-5 h-5 text-green-500" />
                  ) : (
                    <XIcon className="w-5 h-5 text-red-500" />
                  )}
                  <span>Hébergement fourni</span>
                </div>
                <div className="flex items-center gap-2">
                  {event.insuranceprovided ? (
                    <CheckCircleIcon className="w-5 h-5 text-green-500" />
                  ) : (
                    <XIcon className="w-5 h-5 text-red-500" />
                  )}
                  <span>Assurance incluse</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="lg:col-span-1">
            <div className="bg-gray-50 rounded-xl p-6 sticky top-6">
              <div className="mb-6">
                <button 
                  className={`w-full py-3 ${isRegistered ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'} text-white rounded-lg font-medium mb-3`}
                  onClick={() => onRegister && onRegister(event)}
                >
                  {isRegistered ? 'Se désinscrire de l\'événement' : 'Participer à l\'événement'}
                </button>
                <button 
                  className="w-full py-3 border border-gray-200 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-100"
                  onClick={addToCalendar}
                >
                  <CalendarIcon className="w-5 h-5" />
                  Ajouter à mon calendrier
                </button>
              </div>
              
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3">Partager</h3>
                <div className="flex gap-3">
                  <button 
                    className="flex-1 py-2 border border-gray-200 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-50"
                    onClick={shareEvent}
                  >
                    <ShareIcon className="w-4 h-4" />
                    <span className="text-sm">Partager</span>
                  </button>
                  <button 
                    className="flex-1 py-2 border border-gray-200 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-50"
                    onClick={addToFavorites}
                  >
                    <HeartIcon className="w-4 h-4" />
                    <span className="text-sm">Favori</span>
                  </button>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold mb-3">Statistiques</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-gray-600">Intérêt</span>
                      <span className="text-sm font-medium">{event.votes} votes</span>
                    </div>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <StarIcon key={star} className="w-4 h-4 text-yellow-400 fill-current" />
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-gray-600">Participation</span>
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
                  <h3 className="text-lg font-semibold mb-3">Actions administrateur</h3>
                  <div className="space-y-2">
                    <button 
                      className="w-full py-2 text-left text-sm hover:bg-gray-100 rounded px-3"
                      onClick={() => onModify && onModify(event)}
                    >
                      Modifier l'événement
                    </button>
                    <button 
                      className="w-full py-2 text-left text-sm hover:bg-gray-100 rounded px-3"
                      onClick={() => onManageParticipants && onManageParticipants(event)}
                    >
                      Gérer les inscriptions
                    </button>
                    <button 
                      className="w-full py-2 text-left text-sm hover:bg-gray-100 rounded px-3"
                      onClick={sendNotification}
                    >
                      Envoyer une notification
                    </button>
                    <button 
                      className="w-full py-2 text-left text-sm hover:bg-gray-100 rounded px-3 text-red-600"
                      onClick={() => onCancel && onCancel(event)}
                    >
                      Annuler l'événement
                    </button>
                    <button 
                      className="w-full py-2 text-left text-sm hover:bg-gray-100 rounded px-3 text-red-600"
                      onClick={() => onDelete && onDelete(event)}
                    >
                      Supprimer l'événement
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetailsModal;