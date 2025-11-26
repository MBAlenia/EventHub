import React, { useState, useEffect } from 'react';
import { XIcon } from './Icons';
import { useTranslation } from '../translations/TranslationContext';
import { eventsAPI, notificationsAPI } from '../api';

const NotificationComposerModal = ({ onClose, event, currentUser, showError }) => {
  const { t } = useTranslation();
  const [message, setMessage] = useState('');
  const [title, setTitle] = useState('');
  const [sending, setSending] = useState(false);
  const [participants, setParticipants] = useState([]);
  const [selectedParticipants, setSelectedParticipants] = useState('all'); // 'all' or 'selected'
  const [specificParticipants, setSpecificParticipants] = useState([]);

  // Load event participants
  useEffect(() => {
    const loadParticipants = async () => {
      try {
        const participantsData = await eventsAPI.getEventParticipants(event.id);
        setParticipants(participantsData);
      } catch (error) {
        console.error('Error loading participants:', error);
        if (showError) {
          showError(t('events.error'), t('events.errorLoadingParticipants'));
        }
      }
    };

    loadParticipants();
  }, [event.id]);

  const handleSend = async () => {
    if (!title.trim() || !message.trim()) {
      if (showError) {
        showError(t('events.error'), t('events.notificationFieldsRequired'));
      }
      return;
    }

    setSending(true);
    try {
      // Get the list of recipients
      let recipients = [];
      if (selectedParticipants === 'all') {
        // Send to all participants
        recipients = participants.map(p => p.userId);
      } else {
        // Send to selected participants
        recipients = specificParticipants;
      }

      // Create notifications for each recipient
      const notificationPromises = recipients.map(userId => {
        return notificationsAPI.createNotification({
          userId: userId,
          title: title,
          message: message,
          type: 'info',
          timestamp: new Date().toISOString()
        });
      });

      await Promise.all(notificationPromises);

      if (showError) {
        showError(t('events.success'), t('events.notificationsSent'));
      }
      onClose();
    } catch (error) {
      console.error('Error sending notifications:', error);
      if (showError) {
        showError(t('events.error'), t('events.errorSendingNotifications') + ': ' + error.message);
      }
    } finally {
      setSending(false);
    }
  };

  const toggleParticipantSelection = (userId) => {
    if (specificParticipants.includes(userId)) {
      setSpecificParticipants(specificParticipants.filter(id => id !== userId));
    } else {
      setSpecificParticipants([...specificParticipants, userId]);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">{t('events.sendNotification')}</h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            disabled={sending}
          >
            <XIcon className="w-6 h-6" />
          </button>
        </div>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('events.notificationTitle')}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={t('events.enterNotificationTitle')}
              disabled={sending}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('events.notificationMessage')}
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={5}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={t('events.enterNotificationMessage')}
              disabled={sending}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('events.recipients')}
            </label>
            <div className="space-y-3">
              <div className="flex items-center">
                <input
                  type="radio"
                  id="all-participants"
                  name="recipients"
                  value="all"
                  checked={selectedParticipants === 'all'}
                  onChange={(e) => setSelectedParticipants(e.target.value)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                  disabled={sending}
                />
                <label htmlFor="all-participants" className="ml-2 text-sm text-gray-700">
                  {t('events.allParticipants')} ({participants.length} {t('events.participants')})
                </label>
              </div>
              
              <div className="flex items-center">
                <input
                  type="radio"
                  id="specific-participants"
                  name="recipients"
                  value="selected"
                  checked={selectedParticipants === 'selected'}
                  onChange={(e) => setSelectedParticipants(e.target.value)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                  disabled={sending}
                />
                <label htmlFor="specific-participants" className="ml-2 text-sm text-gray-700">
                  {t('events.specificParticipants')}
                </label>
              </div>
              
              {selectedParticipants === 'selected' && (
                <div className="ml-6 mt-2 max-h-40 overflow-y-auto border border-gray-200 rounded-lg p-2">
                  {participants.length > 0 ? (
                    participants.map((participant) => (
                      <div key={participant.userId} className="flex items-center py-1">
                        <input
                          type="checkbox"
                          id={`participant-${participant.userId}`}
                          checked={specificParticipants.includes(participant.userId)}
                          onChange={() => toggleParticipantSelection(participant.userId)}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                          disabled={sending}
                        />
                        <label htmlFor={`participant-${participant.userId}`} className="ml-2 text-sm text-gray-700">
                          {participant.username || participant.email || `User ${participant.userId}`}
                        </label>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">{t('events.noParticipants')}</p>
                  )}
                </div>
              )}
            </div>
          </div>
          
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              disabled={sending}
            >
              {t('events.cancel')}
            </button>
            <button
              onClick={handleSend}
              className={`px-4 py-2 text-white rounded-lg transition-colors ${
                sending ? 'bg-blue-400' : 'bg-blue-600 hover:bg-blue-700'
              }`}
              disabled={sending}
            >
              {sending ? t('events.sending') : t('events.send')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationComposerModal;