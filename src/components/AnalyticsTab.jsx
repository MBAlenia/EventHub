import React from 'react';
import { CalendarIcon, UsersIcon, TrendingUpIcon } from './Icons';

const AnalyticsTab = ({ analytics, userRole }) => {
  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Statistiques des événements</h2>
        <p className="text-gray-600">Analysez les données et les tendances des événements</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <CalendarIcon className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Événements cette année</p>
              <p className="text-2xl font-bold text-gray-900">
                {analytics.find(a => a.metricname === 'eventsThisYear')?.value || 0}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <UsersIcon className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Participants cette année</p>
              <p className="text-2xl font-bold text-gray-900">
                {analytics.find(a => a.metricname === 'participantsThisYear')?.value || 0}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <TrendingUpIcon className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Taux de satisfaction moyen</p>
              <p className="text-2xl font-bold text-gray-900">
                {analytics.find(a => a.metricname === 'satisfactionRate')?.value || 0}%
              </p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Additional analytics content would go here */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Rapports détaillés</h3>
        <p className="text-gray-600">Les rapports d'analyse détaillés seront disponibles ici.</p>
      </div>
    </div>
  );
};

export default AnalyticsTab;