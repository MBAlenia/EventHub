import React, { useState } from 'react';
import { eventsAPI as eventAPI } from '../api';
import { useTranslation } from '../translations/TranslationContext';
import { XIcon } from './Icons';

const JoinEventModal = ({ onClose, onJoin, showError }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    eventId: null
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await onJoin(formData.eventId, formData);
    } catch (error) {
      console.error('Error joining event:', error);
      // Check for specific error codes
      if (error.message && error.message.includes('ALREADY_REGISTERED')) {
        if (typeof showError === 'function') {
          showError(t('events.error'), t('events.alreadyRegistered'));
        } else {
          console.error(t('events.alreadyRegistered'));
        }
      } else if (error.message && error.message.includes('EVENT_FULL')) {
        if (typeof showError === 'function') {
          showError(t('events.error'), t('events.eventFull'));
        } else {
          console.error(t('events.eventFull'));
        }
      } else {
        if (typeof showError === 'function') {
          showError(t('events.error'), t('events.errorJoining') + error.message);
        } else {
          console.error(t('events.errorJoining') + error.message);
        }
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-gray-900">{t('joinEvent.title')}</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              aria-label={t('common.close')}
            >
              <XIcon className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                {t('joinEvent.name')}
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder={t('joinEvent.namePlaceholder')}
                autoComplete="name"
              />
            </div>

            <div className="mb-4">
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                {t('joinEvent.email')}
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder={t('joinEvent.emailPlaceholder')}
                autoComplete="email"
              />
            </div>

            <div className="mb-6">
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                {t('joinEvent.phone')}
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder={t('joinEvent.phonePlaceholder')}
                autoComplete="tel"
              />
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
                {t('joinEvent.joinButton')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default JoinEventModal;