import React, { useState } from 'react';
import { SearchIcon, PlusIcon, ThumbsUpIcon, UsersIcon, DollarSignIcon } from './Icons';
import { useTranslation } from '../translations/TranslationContext';
import { proposalsAPI } from '../api';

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
  currentUser,
  onVoteSuccess,
  onVoteError
}) => {
  const { t } = useTranslation();
  const [siteFilter, setSiteFilter] = useState('all');
  
  // Filter proposals based on search query, category, date range, and site
  const filterProposals = (proposals) => {
    return proposals.filter(proposal => {
      // Search query filter
      const matchesSearch = !searchQuery || 
        proposal.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (proposal.description && proposal.description.toLowerCase().includes(searchQuery.toLowerCase()));
      
      // Category filter (if proposal has a category field)
      const matchesCategory = selectedCategory === 'all' || 
        (proposal.category && proposal.category.toLowerCase() === selectedCategory.toLowerCase());
      
      // Site filter
      const matchesSite = siteFilter === 'all' || 
        (proposal.site && proposal.site === siteFilter);
      
      // For proposals, we'll use the proposeddates field for date filtering
      // This is a simplified approach since proposeddates might be a string
      const matchesDate = (!startDateFilter && !endDateFilter) || 
        (proposal.proposeddates && proposal.proposeddates.includes(startDateFilter)) ||
        (proposal.proposeddates && proposal.proposeddates.includes(endDateFilter));
      
      return matchesSearch && matchesCategory && matchesSite && matchesDate;
    });
  };

  // Get filtered proposals
  const filteredProposals = filterProposals(proposals);

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t('proposals.title')}</h2>
          <p className="text-gray-600">{t('proposals.description')}</p>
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
              placeholder={t('proposals.search')}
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
          
          <button 
            onClick={() => setShowNewProposalModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 whitespace-nowrap"
          >
            <PlusIcon className="w-4 h-4" />
            <span className="hidden sm:inline">{t('proposals.new')}</span>
            <span className="sm:hidden">{t('proposals.newShort')}</span>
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
                        {t('proposals.proposal')}
                      </span>
                      {/* Display site with visual identification */}
                      {proposal.site && (
                        <div className="flex items-center gap-1">
                          <span 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: proposal.siteColor || '#6B7280' }}
                            title={proposal.site}
                          ></span>
                          <span className="text-xs">{proposal.siteFlag || ''}</span>
                        </div>
                      )}
                    </div>
                    <p className="text-sm text-gray-600">
                      {t('proposals.submittedBy', { name: proposal.submittedby })}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-2 text-gray-700">
                  <UsersIcon className="w-4 h-4 text-green-500" />
                  <span className="text-sm">
                    {proposal.targetparticipants} {t('proposals.targetParticipants')}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <DollarSignIcon className="w-4 h-4 text-yellow-500" />
                  <span className="text-sm">
                    {t('proposals.estimatedBudget')}: {proposal.estimatedbudget}€
                  </span>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <span className="text-sm">{proposal.category || ''}</span>
                </div>
              </div>

              <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                {proposal.description}
              </p>

              <div className="flex items-center justify-between pt-4 border-t">
                <div className="flex items-center gap-2">
                  <ThumbsUpIcon className="w-4 h-4 text-purple-500" />
                  <span className="text-sm font-medium text-gray-700">
                    {proposal.votecount} {t('proposals.votes')}
                  </span>
                  <button 
                    className="ml-2 px-3 py-2 bg-purple-50 text-purple-600 rounded-lg text-sm font-medium hover:bg-purple-100 transition-colors"
                    onClick={async () => {
                      if (currentUser) {
                        try {
                          await proposalsAPI.voteForProposal(proposal.id, currentUser.id);
                          
                          if (typeof onVoteSuccess === 'function') {
                            onVoteSuccess(t('common.success'), t('events.voteRecordedSuccess'));
                          } else {
                            console.log(t('events.voteRecordedSuccess'));
                          }
                        } catch (error) {
                          console.error('Error voting for proposal:', error);
                          if (typeof onVoteError === 'function') {
                            // Check if this is the "already voted" error
                            if (error.message && error.message.includes('ALREADY_VOTED')) {
                              onVoteError(t('common.error'), t('events.alreadyVoted'));
                            } else {
                              onVoteError(t('common.error'), t('events.errorVoting') + error.message);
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
                        if (typeof onVoteError === 'function') {
                          onVoteError(t('common.error'), t('events.loginToVote'));
                        } else {
                          console.log(t('events.loginToVote'));
                        }
                      }
                    }}
                  >
                    👍 {t('proposals.vote')}
                  </button>
                </div>
                
                <button 
                  className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
                  onClick={() => {
                    setSelectedEvent(proposal);
                    setShowEventDetails(true);
                  }}
                >
                  {t('events.details')}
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