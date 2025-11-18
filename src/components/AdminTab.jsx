import React, { useState } from 'react';
import { UploadIcon, DownloadIcon, ShieldIcon, UserPlusIcon } from './Icons';

const AdminTab = ({ isProposalsTabEnabled, setIsProposalsTabEnabled }) => {
  const [backupStatus, setBackupStatus] = useState('');
  const [restoreStatus, setRestoreStatus] = useState('');

  const handleBackup = () => {
    setBackupStatus('Création de la sauvegarde en cours...');
    // Simulate backup process
    setTimeout(() => {
      setBackupStatus('Sauvegarde créée avec succès!');
    }, 2000);
  };

  const handleRestore = () => {
    setRestoreStatus('Restauration en cours...');
    // Simulate restore process
    setTimeout(() => {
      setRestoreStatus('Restauration terminée avec succès!');
    }, 2000);
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Administration</h2>
        <p className="text-gray-600">Gérez les paramètres système et la sécurité</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* System Settings */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center gap-3 mb-4">
            <ShieldIcon className="w-6 h-6 text-blue-600" />
            <h3 className="text-lg font-bold text-gray-900">Paramètres système</h3>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom de l'application</label>
              <input
                type="text"
                defaultValue="EventHub"
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email de contact</label>
              <input
                type="email"
                defaultValue="admin@eventhub.com"
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fuseau horaire</label>
              <select className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option>Europe/Paris</option>
                <option>UTC</option>
                <option>America/New_York</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Onglet Propositions</label>
              <div className="flex items-center">
                <button
                  onClick={() => setIsProposalsTabEnabled(!isProposalsTabEnabled)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                    isProposalsTabEnabled ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      isProposalsTabEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
                <span className="ml-3 text-sm text-gray-700">
                  {isProposalsTabEnabled ? 'Activé' : 'Désactivé'}
                </span>
              </div>
              <p className="mt-1 text-sm text-gray-500">
                Activez ou désactivez l'onglet des propositions d'événements
              </p>
            </div>
            
            <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Enregistrer les paramètres
            </button>
          </div>
        </div>
        
        {/* Data Management */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center gap-3 mb-4">
            <UploadIcon className="w-6 h-6 text-green-600" />
            <h3 className="text-lg font-bold text-gray-900">Gestion des données</h3>
          </div>
          
          <div className="space-y-4">
            <div>
              <button 
                onClick={handleBackup}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <UploadIcon className="w-4 h-4" />
                <span>Sauvegarder les données</span>
              </button>
              {backupStatus && (
                <p className="mt-2 text-sm text-green-600">{backupStatus}</p>
              )}
            </div>
            
            <div>
              <button 
                onClick={handleRestore}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
              >
                <DownloadIcon className="w-4 h-4" />
                <span>Restaurer les données</span>
              </button>
              {restoreStatus && (
                <p className="mt-2 text-sm text-yellow-600">{restoreStatus}</p>
              )}
            </div>
            
            <div>
              <button className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                <UserPlusIcon className="w-4 h-4" />
                <span>Importer des utilisateurs</span>
              </button>
            </div>
          </div>
        </div>
        
        {/* Security Settings */}
        <div className="bg-white rounded-xl shadow-sm p-6 md:col-span-2">
          <div className="flex items-center gap-3 mb-4">
            <ShieldIcon className="w-6 h-6 text-red-600" />
            <h3 className="text-lg font-bold text-gray-900">Sécurité</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border border-gray-200 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Authentification à deux facteurs</h4>
              <p className="text-sm text-gray-600 mb-3">Renforcez la sécurité des comptes</p>
              <button className="px-3 py-1 bg-gray-100 text-gray-800 rounded-lg text-sm hover:bg-gray-200">
                Désactivé
              </button>
            </div>
            
            <div className="p-4 border border-gray-200 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Sessions actives</h4>
              <p className="text-sm text-gray-600 mb-3">Gérez les sessions des utilisateurs</p>
              <button className="px-3 py-1 bg-blue-100 text-blue-800 rounded-lg text-sm hover:bg-blue-200">
                12 sessions
              </button>
            </div>
            
            <div className="p-4 border border-gray-200 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Journal d'audit</h4>
              <p className="text-sm text-gray-600 mb-3">Suivez les activités système</p>
              <button className="px-3 py-1 bg-purple-100 text-purple-800 rounded-lg text-sm hover:bg-purple-200">
                Voir les logs
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminTab;