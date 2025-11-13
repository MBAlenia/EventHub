import React from 'react';
import EventCard from './EventCard';

const EventList = ({ events, isProposal = false, onLike, onShare, onViewDetails }) => {
  if (!events || events.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-1">
          {isProposal ? 'Aucune proposition d\'événement' : 'Aucun événement disponible'}
        </h3>
        <p className="text-gray-500">
          {isProposal 
            ? 'Il n\'y a actuellement aucune proposition d\'événement. Proposez le premier !' 
            : 'Il n\'y a actuellement aucun événement disponible.'}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {events.map((event) => (
        <EventCard
          key={event.id}
          event={event}
          isProposal={isProposal}
          onLike={onLike}
          onShare={onShare}
          onViewDetails={onViewDetails}
        />
      ))}
    </div>
  );
};

export default EventList;