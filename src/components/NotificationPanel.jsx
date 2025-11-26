import React, { useState, useEffect } from 'react';
import { XIcon, BellIcon, CheckIcon, TrashIcon, AlertCircleIcon, InfoIcon, ClockIcon } from './Icons';
import { useTranslation } from '../translations/TranslationContext';
import { notificationsAPI } from '../api';

const NotificationPanel = ({ currentUser, onClose, notifications, setNotifications, setUnreadNotifications }) => {
  const [loading, setLoading] = useState(false);

  // Function to mark a notification as read
  const markAsRead = async (notificationId) => {
    try {
      await notificationsAPI.markAsRead(notificationId);
      // Update local state
      const updatedNotifications = notifications.map(notification => 
        notification.id === notificationId ? { ...notification, read: 1 } : notification
      );
      setNotifications(updatedNotifications);
      setUnreadNotifications(updatedNotifications.filter(n => !n.read).length);
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  // Function to mark all notifications as read
  const markAllAsRead = async () => {
    try {
      setLoading(true);
      await notificationsAPI.markAllAsRead();
      // Update local state
      const updatedNotifications = notifications.map(notification => ({ ...notification, read: 1 }));
      setNotifications(updatedNotifications);
      setUnreadNotifications(0);
      setLoading(false);
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
      setLoading(false);
    }
  };

  // Function to mark a notification as unread
  const markAsUnread = async (notificationId) => {
    try {
      await notificationsAPI.markAsUnread(notificationId);
      // Update local state
      const updatedNotifications = notifications.map(notification => 
        notification.id === notificationId ? { ...notification, read: 0 } : notification
      );
      setNotifications(updatedNotifications);
      setUnreadNotifications(updatedNotifications.filter(n => !n.read).length);
    } catch (err) {
      console.error('Error marking notification as unread:', err);
    }
  };

  // Get notification icon based on type
  const getNotificationIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckIcon className="w-5 h-5 text-green-500" />;
      case 'warning':
        return <AlertCircleIcon className="w-5 h-5 text-yellow-500" />;
      case 'error':
        return <AlertCircleIcon className="w-5 h-5 text-red-500" />;
      default:
        return <InfoIcon className="w-5 h-5 text-blue-500" />;
    }
  };

  // Get notification color based on type
  const getNotificationColor = (type) => {
    switch (type) {
      case 'success':
        return 'border-green-200 bg-green-50';
      case 'warning':
        return 'border-yellow-200 bg-yellow-50';
      case 'error':
        return 'border-red-200 bg-red-50';
      default:
        return 'border-blue-200 bg-blue-50';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">Notifications</h2>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <XIcon />
            </button>
          </div>
          <div className="flex justify-between items-center mt-4">
            <p className="text-gray-600">
              {notifications.filter(n => !n.read).length} notification(s) non lue(s)
            </p>
            {notifications.some(n => !n.read) && (
              <button 
                onClick={markAllAsRead}
                disabled={loading}
                className="px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Chargement...' : 'Tout marquer comme lu'}
              </button>
            )}
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="p-8 text-center">
              <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <ClockIcon className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-1">Aucune notification</h3>
              <p className="text-gray-500">Vous n'avez aucune notification pour le moment.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {notifications.map(notification => (
                <div 
                  key={notification.id} 
                  className={`p-4 ${getNotificationColor(notification.type)} ${!notification.read ? 'border-l-4 border-blue-500' : ''}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-0.5">
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-medium text-gray-900">{notification.title}</h4>
                        <span className="text-xs text-gray-500 whitespace-nowrap">
                          {new Date(notification.timestamp).toLocaleDateString('fr-FR')}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                      <div className="flex items-center gap-2 mt-2">
                        {notification.read ? (
                          <button 
                            onClick={() => markAsUnread(notification.id)}
                            className="text-xs text-gray-500 hover:text-gray-700"
                          >
                            Marquer comme non lu
                          </button>
                        ) : (
                          <button 
                            onClick={() => markAsRead(notification.id)}
                            className="text-xs text-blue-600 hover:text-blue-800"
                          >
                            Marquer comme lu
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex justify-end">
            <button 
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationPanel;