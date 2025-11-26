import React, { useState } from 'react';
import { XIcon, DollarSignIcon, CalendarIcon } from './Icons';
import { useTranslation } from '../translations/TranslationContext';

const CreateProposalModal = ({ onClose, onSubmit }) => {
  const { t } = useTranslation();
  const [proposalData, setProposalData] = useState({
    title: '',
    description: '',
    justification: '',
    estimatedBudget: '',
    proposedDates: '',
    targetParticipants: '',
    suggestedVendors: '',
    attachments: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProposalData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(proposalData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-screen overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">{t('createProposal.title')}</h2>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              aria-label={t('common.close')}
            >
              <XIcon />
            </button>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="md:col-span-2">
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('createProposal.titleField')}
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={proposalData.title}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder={t('createProposal.titlePlaceholder')}
                  required
                />
              </div>
              
              <div className="md:col-span-2">
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('createProposal.description')}
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={proposalData.description}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder={t('createProposal.descriptionPlaceholder')}
                  required
                ></textarea>
              </div>
              
              <div className="md:col-span-2">
                <label htmlFor="justification" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('createProposal.justification')}
                </label>
                <textarea
                  id="justification"
                  name="justification"
                  value={proposalData.justification}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder={t('createProposal.justificationPlaceholder')}
                  required
                ></textarea>
              </div>
              
              <div>
                <label htmlFor="estimatedBudget" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('createProposal.estimatedBudget')}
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
                  />
                </div>
              </div>
              
              <div>
                <label htmlFor="targetParticipants" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('createProposal.targetParticipants')}
                </label>
                <input
                  type="number"
                  id="targetParticipants"
                  name="targetParticipants"
                  value={proposalData.targetParticipants}
                  onChange={handleChange}
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                />
              </div>
              
              <div>
                <label htmlFor="proposedDates" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('createProposal.proposedDates')}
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
                    placeholder={t('createProposal.proposedDatesPlaceholder')}
                  />
                </div>
              </div>
              
              <div>
                <label htmlFor="suggestedVendors" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('createProposal.suggestedVendors')}
                </label>
                <input
                  type="text"
                  id="suggestedVendors"
                  name="suggestedVendors"
                  value={proposalData.suggestedVendors}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder={t('createProposal.suggestedVendorsPlaceholder')}
                />
              </div>
              
              <div className="md:col-span-2">
                <label htmlFor="attachments" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('createProposal.attachments')}
                </label>
                <input
                  type="text"
                  id="attachments"
                  name="attachments"
                  value={proposalData.attachments}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder={t('createProposal.attachmentsPlaceholder')}
                />
              </div>
            </div>
            
            <div className="flex items-center mb-6">
              <input
                id="anonymous"
                name="anonymous"
                type="checkbox"
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="anonymous" className="ml-2 block text-sm text-gray-700">
                {t('createProposal.anonymous')}
              </label>
            </div>
            
            <div className="flex items-center mb-6">
              <input
                id="private"
                name="private"
                type="checkbox"
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="private" className="ml-2 block text-sm text-gray-700">
                {t('createProposal.private')}
              </label>
            </div>
            
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors font-medium"
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors font-medium"
              >
                {t('createProposal.submit')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateProposalModal;