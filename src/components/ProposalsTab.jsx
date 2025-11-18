import React from 'react';
import { SearchIcon, PlusIcon, CalendarIcon, UsersIcon, DollarSignIcon, TrendingUpIcon } from './Icons';

const ProposalsTab = ({ 
  proposals, 
  searchQuery, 
  setSearchQuery, 
  setShowNewProposalModal,
  setSelectedEvent,
  setShowEventDetails
}) => {
  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Propositions d'événements</h2>
          <p className="text-gray-600">Découvrez et votez pour les propositions d'événements</p>
        </div>
        
        <div className="flex flex-wrap gap-3">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <SearchIcon className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Rechercher des propositions..."
              autoComplete="off"
            />
          </div>
          
          <button 
            onClick={() => setShowNewProposalModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <PlusIcon className="w-4 h-4" />
            <span>Nouvelle proposition</span>
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {proposals.map(proposal => (
          <div key={proposal.id} className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4">
                  <div className="text-5xl">
                    💡
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-xl font-bold text-gray-900">{proposal.title}</h3>
                      <span className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded-full font-medium">
                        Proposition
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Proposé par {proposal.submittedby}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-2 text-gray-700">
                  <CalendarIcon className="w-4 h-4 text-blue-500" />
                  <span className="text-sm">
                    {proposal.proposeddates}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <UsersIcon className="w-4 h-4 text-green-500" />
                  <span className="text-sm">
                    {proposal.targetparticipants} participants visés
                  </span>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <DollarSignIcon className="w-4 h-4 text-yellow-500" />
                  <span className="text-sm">
                    Budget estimé: {proposal.estimatedbudget}€
                  </span>
                </div>
              </div>

              <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                {proposal.description}
              </p>

              <div className="flex items-center justify-between pt-4 border-t">
                <div className="flex items-center gap-2">
                  <TrendingUpIcon className="w-4 h-4 text-purple-500" />
                  <span className="text-sm font-medium text-gray-700">
                    {proposal.votecount} votes
                  </span>
                  <button className="ml-2 px-3 py-1 bg-purple-50 text-purple-600 rounded-lg text-sm font-medium hover:bg-purple-100 transition-colors">
                    👍 Voter
                  </button>
                </div>
                
                <button 
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
                  onClick={() => {
                    setSelectedEvent(proposal);
                    setShowEventDetails(true);
                  }}
                >
                  Voir la proposition
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProposalsTab;