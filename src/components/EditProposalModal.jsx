import React, { useState, useEffect } from 'react';
import { XIcon, DollarSignIcon, CalendarIcon } from './Icons';

const EditProposalModal = ({ proposal, onClose, onSave }) => {
  const [proposalData, setProposalData] = useState({
    title: '',
    description: '',
    justification: '',
    estimatedBudget: '',
    proposedDates: '',
    targetParticipants: '',
    suggestedVendors: '',
    attachments: '',
    anonymous: false,
    private: false
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize form data with proposal data
  useEffect(() => {
    if (proposal) {
      setProposalData({
        title: proposal.title || '',
        description: proposal.description || '',
        justification: proposal.justification || '',
        estimatedBudget: proposal.estimatedbudget || proposal.estimatedBudget || '',
        proposedDates: proposal.proposeddates || proposal.proposedDates || '',
        targetParticipants: proposal.targetparticipants || proposal.targetParticipants || '',
        suggestedVendors: proposal.suggestedvendors || proposal.suggestedVendors || '',
        attachments: proposal.attachments || '',
        anonymous: proposal.anonymous === 1 || proposal.anonymous === true || false,
        private: proposal.private === 1 || proposal.private === true || false
      });
    }
  }, [proposal]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setProposalData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    setIsSubmitting(true);
    
    try {
      await onSave(proposal.id, proposalData);
    } catch (err) {
      console.error('Error updating proposal:', err);
      // Handle error (show message to user)
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-screen overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Modifier la proposition</h2>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              disabled={isSubmitting}
            >
              <XIcon />
            </button>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="md:col-span-2">
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                  Titre de la proposition
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={proposalData.title}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Nom de l'événement proposé"
                  required
                  disabled={isSubmitting}
                />
              </div>
              
              <div className="md:col-span-2">
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={proposalData.description}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Description détaillée de l'événement proposé"
                  required
                  disabled={isSubmitting}
                ></textarea>
              </div>
              
              <div className="md:col-span-2">
                <label htmlFor="justification" className="block text-sm font-medium text-gray-700 mb-2">
                  Justification
                </label>
                <textarea
                  id="justification"
                  name="justification"
                  value={proposalData.justification}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Pourquoi cet événement serait bénéfique pour la communauté"
                  required
                  disabled={isSubmitting}
                ></textarea>
              </div>
              
              <div>
                <label htmlFor="estimatedBudget" className="block text-sm font-medium text-gray-700 mb-2">
                  Budget estimé (€)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <DollarSignIcon />
                  </div>
                  <input
                    type="number"
                    id="estimatedBudget"
                    name="estimatedBudget"
                    value={proposalData.estimatedBudget}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    disabled={isSubmitting}
                  />
                </div>
              </div>
              
              <div>
                <label htmlFor="targetParticipants" className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre de participants visés
                </label>
                <input
                  type="number"
                  id="targetParticipants"
                  name="targetParticipants"
                  value={proposalData.targetParticipants}
                  onChange={handleChange}
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  disabled={isSubmitting}
                />
              </div>
              
              <div>
                <label htmlFor="proposedDates" className="block text-sm font-medium text-gray-700 mb-2">
                  Dates proposées
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <CalendarIcon />
                  </div>
                  <input
                    type="text"
                    id="proposedDates"
                    name="proposedDates"
                    value={proposalData.proposedDates}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    placeholder="Ex: Week-end du 15-16 mars 2026"
                    disabled={isSubmitting}
                  />
                </div>
              </div>
              
              <div>
                <label htmlFor="suggestedVendors" className="block text-sm font-medium text-gray-700 mb-2">
                  Fournisseurs suggérés
                </label>
                <input
                  type="text"
                  id="suggestedVendors"
                  name="suggestedVendors"
                  value={proposalData.suggestedVendors}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Noms des fournisseurs ou prestataires"
                  disabled={isSubmitting}
                />
              </div>
              
              <div className="md:col-span-2">
                <label htmlFor="attachments" className="block text-sm font-medium text-gray-700 mb-2">
                  Pièces jointes
                </label>
                <input
                  type="text"
                  id="attachments"
                  name="attachments"
                  value={proposalData.attachments}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Liens vers des documents, images, etc."
                  disabled={isSubmitting}
                />
              </div>
            </div>
            
            <div className="flex items-center mb-6">
              <input
                id="anonymous"
                name="anonymous"
                type="checkbox"
                checked={proposalData.anonymous}
                onChange={handleChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                disabled={isSubmitting}
              />
              <label htmlFor="anonymous" className="ml-2 block text-sm text-gray-700">
                Soumettre de manière anonyme
              </label>
            </div>
            
            <div className="flex items-center mb-6">
              <input
                id="private"
                name="private"
                type="checkbox"
                checked={proposalData.private}
                onChange={handleChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                disabled={isSubmitting}
              />
              <label htmlFor="private" className="ml-2 block text-sm text-gray-700">
                Proposition privée (visible uniquement par les administrateurs)
              </label>
            </div>
            
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors font-medium"
                disabled={isSubmitting}
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors font-medium flex items-center"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Mise à jour...
                  </>
                ) : 'Mettre à jour'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditProposalModal;