import React, { useState, useEffect } from 'react';
import { XIcon, CalendarIcon, ClockIcon, MapPinIcon, UsersIcon, DollarSignIcon, BriefcaseIcon } from './Icons';
import { useTranslation } from '../translations/TranslationContext';

const EditEventModal = ({ event, onClose, onSave, showError }) => {
  const { t } = useTranslation();
  const [eventData, setEventData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    endDate: '',
    endTime: '',
    location: '',
    maxParticipants: '',
    minParticipants: '',
    budget: '',
    category: 'professional',
    pricePerParticipant: '',
    eventType: 'onsite',
    status: 'draft'
  });
  
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Helper function to format date from ISO string to yyyy-MM-dd
  const formatDateForInput = (dateString) => {
    if (!dateString) return '';
    // Handle both Date objects and ISO string formats
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    if (isNaN(date.getTime())) return '';
    
    // Format as yyyy-MM-dd
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Initialize form data with event data
  useEffect(() => {
    if (event) {
      setEventData({
        title: event.title || '',
        description: event.description || '',
        date: formatDateForInput(event.date) || '',
        time: event.time || '',
        endDate: formatDateForInput(event.enddate || event.endDate) || '',
        endTime: event.endtime || event.endTime || '',
        location: event.location || '',
        maxParticipants: event.maxparticipants || event.maxParticipants || '',
        minParticipants: event.minparticipants || event.minParticipants || '',
        budget: event.budget || '',
        category: event.category || 'professional',
        pricePerParticipant: event.priceperparticipant || event.pricePerParticipant || '',
        eventType: event.eventtype || event.eventType || 'onsite',
        status: event.status || 'draft'
      });
    }
  }, [event]);

  const validateForm = () => {
    const newErrors = {};
    
    // Title validation
    if (!eventData.title.trim()) {
      newErrors.title = t('createEvent.errors.titleRequired');
    } else if (eventData.title.trim().length < 3) {
      newErrors.title = t('createEvent.errors.titleTooShort');
    }
    
    // Date validation
    if (!eventData.date) {
      newErrors.date = t('createEvent.errors.startDateRequired');
    }
    
    if (!eventData.time) {
      newErrors.time = t('createEvent.errors.startTimeRequired');
    }
    
    // Location validation
    if (!eventData.location.trim()) {
      newErrors.location = t('createEvent.errors.locationRequired');
    }
    
    // Participant validation
    if (eventData.maxParticipants && eventData.minParticipants) {
      const max = parseInt(eventData.maxParticipants);
      const min = parseInt(eventData.minParticipants);
      
      if (max < min) {
        newErrors.maxParticipants = t('createEvent.errors.maxParticipantsTooLow');
      }
      
      if (max < 1) {
        newErrors.maxParticipants = t('createEvent.errors.maxParticipantsTooLow');
      }
      
      if (min < 1) {
        newErrors.minParticipants = t('createEvent.errors.minParticipantsTooLow');
      }
    }
    
    // Price validation
    if (eventData.pricePerParticipant && parseFloat(eventData.pricePerParticipant) < 0) {
      newErrors.pricePerParticipant = t('createEvent.errors.priceNegative');
    }
    
    // Budget validation
    if (eventData.budget && parseFloat(eventData.budget) < 0) {
      newErrors.budget = t('createEvent.errors.budgetNegative');
    }
    
    // End date validation
    if (eventData.endDate && eventData.date) {
      const startDate = new Date(`${eventData.date}T${eventData.time}`);
      const endDate = new Date(`${eventData.endDate}T${eventData.endTime || '00:00'}`);
      
      if (endDate < startDate) {
        newErrors.endDate = t('createEvent.errors.endDateBeforeStartDate');
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;
    
    setEventData(prev => ({
      ...prev,
      [name]: newValue
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      await onSave(event.id, eventData);
    } catch (err) {
      console.error('Error updating event:', err);
      // Handle error with showError modal if available, otherwise use alert
      if (showError) {
        showError('Erreur de mise à jour', 'Erreur lors de la mise à jour de l\'événement: ' + err.message);
      } else {
        showError('Erreur de mise à jour', 'Erreur lors de la mise à jour de l\'événement: ' + err.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-screen overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">{t('editEvent.title')}</h2>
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
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('createEvent.titleField')}
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={eventData.title}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                    errors.title ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder={t('createEvent.titlePlaceholder')}
                  required
                  disabled={isSubmitting}
                />
                {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
              </div>
              
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('createEvent.category')}
                </label>
                <select
                  id="category"
                  name="category"
                  value={eventData.category}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  disabled={isSubmitting}
                >
                  <option value="training">{t('categories.training')}</option>
                  <option value="eventParty">{t('categories.eventParty')}</option>
                  <option value="seminar">{t('categories.seminar')}</option>
                  <option value="salon">{t('categories.salon')}</option>
                  <option value="professional">{t('categories.professional')}</option>
                  <option value="recreation">{t('categories.recreation')}</option>
                  <option value="transport">{t('categories.transport')}</option>
                  <option value="food">{t('categories.food')}</option>
                </select>
              </div>
              
              <div>
                <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('createEvent.startDate')}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <CalendarIcon />
                  </div>
                  <input
                    type="date"
                    id="date"
                    name="date"
                    value={eventData.date}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                      errors.date ? 'border-red-500' : 'border-gray-300'
                    }`}
                    required
                    disabled={isSubmitting}
                  />
                </div>
                {errors.date && <p className="mt-1 text-sm text-red-600">{errors.date}</p>}
              </div>
              
              <div>
                <label htmlFor="time" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('createEvent.startTime')}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <ClockIcon />
                  </div>
                  <input
                    type="time"
                    id="time"
                    name="time"
                    value={eventData.time}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                      errors.time ? 'border-red-500' : 'border-gray-300'
                    }`}
                    required
                    disabled={isSubmitting}
                  />
                </div>
                {errors.time && <p className="mt-1 text-sm text-red-600">{errors.time}</p>}
              </div>
              
              <div>
                <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('createEvent.endDate')}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <CalendarIcon />
                  </div>
                  <input
                    type="date"
                    id="endDate"
                    name="endDate"
                    value={eventData.endDate}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                      errors.endDate ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={isSubmitting}
                  />
                </div>
                {errors.endDate && <p className="mt-1 text-sm text-red-600">{errors.endDate}</p>}
              </div>
              
              <div>
                <label htmlFor="endTime" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('createEvent.endTime')}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <ClockIcon />
                  </div>
                  <input
                    type="time"
                    id="endTime"
                    name="endTime"
                    value={eventData.endTime}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    disabled={isSubmitting}
                  />
                </div>
              </div>
              
              <div>
                <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('createEvent.location')}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <MapPinIcon />
                  </div>
                  <input
                    type="text"
                    id="location"
                    name="location"
                    value={eventData.location}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                      errors.location ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder={t('createEvent.locationPlaceholder')}
                    required
                    disabled={isSubmitting}
                  />
                </div>
                {errors.location && <p className="mt-1 text-sm text-red-600">{errors.location}</p>}
              </div>
              
              <div>
                <label htmlFor="eventType" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('createEvent.eventType')}
                </label>
                <select
                  id="eventType"
                  name="eventType"
                  value={eventData.eventType}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  disabled={isSubmitting}
                >
                  <option value="onsite">{t('createEvent.onsite')}</option>
                  <option value="online">{t('createEvent.online')}</option>
                  <option value="hybrid">{t('createEvent.hybrid')}</option>
                </select>
              </div>
              
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('editEvent.status')}
                </label>
                <select
                  id="status"
                  name="status"
                  value={eventData.status}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  disabled={isSubmitting}
                >
                  <option value="draft">{t('status.draft')}</option>
                  <option value="proposed">{t('status.proposed')}</option>
                  <option value="voting">{t('status.voting')}</option>
                  <option value="approved">{t('status.approved')}</option>
                  <option value="open">{t('status.open')}</option>
                  <option value="full">{t('status.full')}</option>
                  <option value="confirmed">{t('status.confirmed')}</option>
                  <option value="ongoing">{t('status.ongoing')}</option>
                  <option value="completed">{t('status.completed')}</option>
                  <option value="cancelled">{t('status.cancelled')}</option>
                  <option value="postponed">{t('status.postponed')}</option>
                </select>
              </div>
              
              <div>
                <label htmlFor="maxParticipants" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('createEvent.maxParticipants')}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <UsersIcon />
                  </div>
                  <input
                    type="number"
                    id="maxParticipants"
                    name="maxParticipants"
                    value={eventData.maxParticipants}
                    onChange={handleChange}
                    min="1"
                    className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                      errors.maxParticipants ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={isSubmitting}
                  />
                </div>
                {errors.maxParticipants && <p className="mt-1 text-sm text-red-600">{errors.maxParticipants}</p>}
              </div>
              
              <div>
                <label htmlFor="minParticipants" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('createEvent.minParticipants')}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <UsersIcon />
                  </div>
                  <input
                    type="number"
                    id="minParticipants"
                    name="minParticipants"
                    value={eventData.minParticipants}
                    onChange={handleChange}
                    min="1"
                    className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                      errors.minParticipants ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={isSubmitting}
                  />
                </div>
                {errors.minParticipants && <p className="mt-1 text-sm text-red-600">{errors.minParticipants}</p>}
              </div>
              
              <div>
                <label htmlFor="pricePerParticipant" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('createEvent.pricePerParticipant')}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <DollarSignIcon />
                  </div>
                  <input
                    type="number"
                    id="pricePerParticipant"
                    name="pricePerParticipant"
                    value={eventData.pricePerParticipant}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                      errors.pricePerParticipant ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={isSubmitting}
                  />
                </div>
                {errors.pricePerParticipant && <p className="mt-1 text-sm text-red-600">{errors.pricePerParticipant}</p>}
              </div>
              
              <div>
                <label htmlFor="budget" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('createEvent.budget')}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <DollarSignIcon />
                  </div>
                  <input
                    type="number"
                    id="budget"
                    name="budget"
                    value={eventData.budget}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                      errors.budget ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={isSubmitting}
                  />
                </div>
                {errors.budget && <p className="mt-1 text-sm text-red-600">{errors.budget}</p>}
              </div>
            </div>
            
            <div className="mb-6">
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                {t('createEvent.description')}
              </label>
              <textarea
                id="description"
                name="description"
                value={eventData.description}
                onChange={handleChange}
                rows="4"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder={t('createEvent.descriptionPlaceholder')}
                disabled={isSubmitting}
              ></textarea>
            </div>
            
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors font-medium"
                disabled={isSubmitting}
              >
                {t('common.cancel')}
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
                    {t('editEvent.saving')}
                  </>
                ) : t('editEvent.saveButton')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditEventModal;