import React from 'react';
import { CalendarIcon, UsersIcon, MapPinIcon, ClockIcon, HeartIcon, ShareIcon, DollarSignIcon } from './Icons';

const EventCard = ({ event, isProposal = false, onLike, onShare, onViewDetails }) => {
  const formatDate = (dateString) => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  const formatTime = (timeString) => {
    return new Date(timeString).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  const formatPrice = (price) => {
    if (price === 0) return 'Gratuit';
    return `${price} €`;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-4">
            <div className="text-5xl">
              {'image' in event ? event.image : '💡'}
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-1">{event.title}</h3>
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-3">
                <div className="flex items-center gap-1">
                  <CalendarIcon />
                  <span>{formatDate(event.date)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <ClockIcon />
                  <span>{formatTime(event.time)}</span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <MapPinIcon />
                  <span>{event.location}</span>
                </div>
                <div className="flex items-center gap-1">
                  <UsersIcon />
                  <span>{event.participants}/{event.maxParticipants} participants</span>
                </div>
                <div className="flex items-center gap-1">
                  <DollarSignIcon />
                  <span>{formatPrice(event.price)}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-2">
            <button 
              onClick={() => onLike && onLike(event.id)}
              className="p-3 rounded-full hover:bg-gray-100 transition-colors"
              aria-label="Aimer"
            >
              <HeartIcon />
            </button>
            <button 
              onClick={() => onShare && onShare(event)}
              className="p-3 rounded-full hover:bg-gray-100 transition-colors"
              aria-label="Partager"
            >
              <ShareIcon />
            </button>
          </div>
        </div>
        
        <p className="text-gray-700 mb-4">{event.description}</p>
        
        <div className="flex justify-between items-center">
          <div className="flex flex-wrap gap-2">
            {event.tags && event.tags.map((tag, index) => (
              <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                {tag}
              </span>
            ))}
          </div>
          
          <button 
            onClick={() => onViewDetails && onViewDetails(event)}
            className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            {isProposal ? 'Voir la proposition' : 'Voir les détails'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventCard;