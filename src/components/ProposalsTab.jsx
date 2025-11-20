import React from 'react';
import { SearchIcon, PlusIcon, CalendarIcon, UsersIcon, DollarSignIcon, TrendingUpIcon, BriefcaseIcon, HeartIcon } from './Icons';
import api from '../api';

const ProposalsTab = ({ 
  proposals, 
  searchQuery, 
  setSearchQuery, 
  setShowNewProposalModal,
  setSelectedEvent,
  setShowEventDetails,
  selectedCategory,
  setSelectedCategory,
  startDateFilter,
  setStartDateFilter,
  endDateFilter,
  setEndDateFilter,
  currentUser
}) => {
  // Filter proposals based on search query, category, and date range
  const filterProposals = (proposals) => {
    return proposals.filter(proposal => {
      // Search query filter
      const matchesSearch = !searchQuery || 
        proposal.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (proposal.description && proposal.description.toLowerCase().includes(searchQuery.toLowerCase()));
      
      // Category filter (if proposal has a category field)
      const matchesCategory = selectedCategory === 'all' || 
        (proposal.category && proposal.category.toLowerCase() === selectedCategory.toLowerCase());
      
      // For proposals, we'll use the proposeddates field for date filtering
      // This is a simplified approach since proposeddates might be a string
      const matchesDate = (!startDateFilter && !endDateFilter) || 
        (proposal.proposeddates && proposal.proposeddates.includes(startDateFilter)) ||
        (proposal.proposeddates && proposal.proposeddates.includes(endDateFilter));
      
      return matchesSearch && matchesCategory && matchesDate;
    });
  };

  // Get filtered proposals
  const filteredProposals = filterProposals(proposals);

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Propositions d'événements</h2>
          <p className="text-gray-600">Découvrez et votez pour les propositions d'événements</p>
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
              placeholder="Rechercher des propositions..."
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
          
          <button 
            onClick={() => setShowNewProposalModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 whitespace-nowrap"
          >
            <PlusIcon className="w-4 h-4" />
            <span className="hidden sm:inline">Nouvelle proposition</span>
            <span className="sm:hidden">Nouvelle</span>
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProposals.map(proposal => (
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
                <button 
                  className="p-3 text-gray-400 hover:text-red-500 transition-colors" 
                  aria-label="Ajouter aux favoris"
                  onClick={async () => {
                    if (currentUser) {
                      try {
                        await api.eventsAPI.addToFavorites(proposal.id, currentUser.id);
                        
                        // Create a notification
                        try {
                          await api.notificationsAPI.createNotification({
                            userId: currentUser.id,
                            title: 'Ajouté aux favoris',
                            message: `La proposition \"${proposal.title}\" a été ajoutée à vos favoris.`,
                            type: 'success',
                            timestamp: new Date().toISOString()
                          });
                        } catch (notificationError) {
                          console.error('Error creating notification:', notificationError);
                        }
                        
                        alert('Proposition ajoutée aux favoris!');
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
                <div className="flex items-center gap-2 text-gray-700">
                  <BriefcaseIcon className="w-4 h-4 text-purple-500" />
                  <span className="text-sm">{proposal.category || ''}</span>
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
                  <button 
                    className="ml-2 px-3 py-1 bg-purple-50 text-purple-600 rounded-lg text-sm font-medium hover:bg-purple-100 transition-colors"
                    onClick={async () => {
                      if (currentUser) {
                        try {
                          await api.eventsAPI.voteForEvent(proposal.id, currentUser.id);
                          
                          // Create a notification
                          try {
                            await api.notificationsAPI.createNotification({
                              userId: currentUser.id,
                              title: 'Vote enregistré',
                              message: `Votre vote pour la proposition \"${proposal.title}\" a été enregistré avec succès.`,
                              type: 'success',
                              timestamp: new Date().toISOString()
                            });
                          } catch (notificationError) {
                            console.error('Error creating notification:', notificationError);
                          }
                          
                          alert('Vote enregistré avec succès!');
                        } catch (error) {
                          console.error('Error voting for proposal:', error);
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