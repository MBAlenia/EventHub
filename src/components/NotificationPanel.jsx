import React from 'react';
import { notificationsAPI as notificationAPI } from '../api';

const NotificationPanel = ({ notifications, onMarkAsRead, onMarkAllAsRead }) => {
  return (
    <div className="bg-white shadow-lg rounded-lg w-80">
      <div className="p-4 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-900">Notifications</h3>
          {notifications && notifications.length > 0 && (
            <button
              onClick={onMarkAllAsRead}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Tout marquer comme lu
            </button>
          )}
        </div>
      </div>
      
      <div className="max-h-96 overflow-y-auto">
        {(!notifications || notifications.length === 0) ? (
          <div className="p-4 text-center text-gray-500">
            Aucune notification
          </div>
        ) : (
          <ul>
            {notifications.map((notification) => (
              <li 
                key={notification.id} 
                className={`p-4 border-b border-gray-200 hover:bg-gray-50 ${
                  !notification.read ? 'bg-blue-50' : ''
                }`}
              >
                <div className="flex justify-between">
                  <p className="text-sm font-medium text-gray-900">
                    {notification.title}
                  </p>
                  {!notification.read && (
                    <span className="inline-flex items-center justify-center h-2 w-2 rounded-full bg-blue-600"></span>
                  )}
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  {notification.message}
                </p>
                <div className="flex justify-between items-center mt-2">
                  <p className="text-xs text-gray-400">
                    {new Date(notification.createdAt).toLocaleDateString()}
                  </p>
                  {!notification.read && (
                    <button
                      onClick={() => onMarkAsRead(notification.id)}
                      className="text-xs text-blue-600 hover:text-blue-800"
                    >
                      Marquer comme lu
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default NotificationPanel;