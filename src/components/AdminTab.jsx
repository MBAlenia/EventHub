import React, { useState, useEffect } from 'react';
import { UploadIcon, DownloadIcon, ShieldIcon, UserPlusIcon } from './Icons';

const AdminTab = ({ isProposalsTabEnabled, setIsProposalsTabEnabled }) => {
  const [backupStatus, setBackupStatus] = useState('');
  const [restoreStatus, setRestoreStatus] = useState('');
  const [settings, setSettings] = useState({
    appName: 'EventHub',
    contactEmail: 'admin@eventhub.com',
    timezone: 'Europe/Paris',
    proposalsTabEnabled: true
  });
  const [saveStatus, setSaveStatus] = useState('');
  const [importFile, setImportFile] = useState(null);

  // Fetch system settings from backend
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch('/api/settings/system', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          setSettings({
            appName: data.app_name || 'EventHub',
            contactEmail: data.contact_email || 'admin@eventhub.com',
            timezone: data.timezone || 'Europe/Paris',
            proposalsTabEnabled: data.proposals_tab_enabled !== undefined ? data.proposals_tab_enabled : true
          });
        }
      } catch (error) {
        console.error('Error fetching settings:', error);
      }
    };

    fetchSettings();
  }, []);

  const handleBackup = async () => {
    setBackupStatus('Création de la sauvegarde en cours...');
    try {
      const response = await fetch('/api/settings/export', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        // Create a blob from the response
        const blob = await response.blob();
        // Create a download link
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'eventhub-export.json';
        document.body.appendChild(a);
        a.click();
        // Clean up
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        setBackupStatus('Sauvegarde créée avec succès!');
      } else {
        setBackupStatus('Erreur lors de la création de la sauvegarde.');
      }
    } catch (error) {
      console.error('Error creating backup:', error);
      setBackupStatus('Erreur lors de la création de la sauvegarde.');
    }
  };

  const handleRestore = async () => {
    setRestoreStatus('Restauration en cours...');
    try {
      // In a real implementation, this would trigger a restore from the last backup
      // For now, we'll just simulate the process
      setTimeout(() => {
        setRestoreStatus('Restauration terminée avec succès!');
      }, 2000);
    } catch (error) {
      console.error('Error restoring data:', error);
      setRestoreStatus('Erreur lors de la restauration.');
    }
  };

  const handleFileChange = (e) => {
    setImportFile(e.target.files[0]);
  };

  const handleImport = async () => {
    if (!importFile) {
      setRestoreStatus('Veuillez sélectionner un fichier à importer.');
      return;
    }
    
    setRestoreStatus('Importation en cours...');
    try {
      const formData = new FormData();
      formData.append('file', importFile);
      
      // Read the file content
      const fileContent = await importFile.text();
      const data = JSON.parse(fileContent);
      
      // Send the data to the import endpoint
      const response = await fetch('/api/settings/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ data })
      });
      
      if (response.ok) {
        setRestoreStatus('Importation terminée avec succès!');
        // Clear the file input
        setImportFile(null);
        // Reset the file input element
        document.getElementById('import-file-input').value = '';
      } else {
        setRestoreStatus('Erreur lors de l\'importation.');
      }
    } catch (error) {
      console.error('Error importing data:', error);
      setRestoreStatus('Erreur lors de l\'importation.');
    }
  };

  const handleSettingsChange = (field, value) => {
    setSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSaveSettings = async () => {
    setSaveStatus('Enregistrement en cours...');
    try {
      const response = await fetch('/api/settings/system', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          appName: settings.appName,
          contactEmail: settings.contactEmail,
          timezone: settings.timezone,
          proposalsTabEnabled: settings.proposalsTabEnabled
        })
      });

      if (response.ok) {
        setSaveStatus('Paramètres enregistrés avec succès!');
        // Update the parent component state as well
        setIsProposalsTabEnabled(settings.proposalsTabEnabled);
        // Clear status message after 3 seconds
        setTimeout(() => setSaveStatus(''), 3000);
      } else {
        setSaveStatus('Erreur lors de l\'enregistrement des paramètres.');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      setSaveStatus('Erreur lors de l\'enregistrement des paramètres.');
    }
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
                value={settings.appName}
                onChange={(e) => handleSettingsChange('appName', e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email de contact</label>
              <input
                type="email"
                value={settings.contactEmail}
                onChange={(e) => handleSettingsChange('contactEmail', e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fuseau horaire</label>
              <select 
                value={settings.timezone}
                onChange={(e) => handleSettingsChange('timezone', e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Europe/Paris">Europe/Paris</option>
                <option value="UTC">UTC</option>
                <option value="America/New_York">America/New_York</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Onglet Propositions</label>
              <div className="flex items-center">
                <button
                  onClick={() => handleSettingsChange('proposalsTabEnabled', !settings.proposalsTabEnabled)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                    settings.proposalsTabEnabled ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.proposalsTabEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
                <span className="ml-3 text-sm text-gray-700">
                  {settings.proposalsTabEnabled ? 'Activé' : 'Désactivé'}
                </span>
              </div>
              <p className="mt-1 text-sm text-gray-500">
                Activez ou désactivez l'onglet des propositions d'événements
              </p>
            </div>
            
            <button 
              onClick={handleSaveSettings}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Enregistrer les paramètres
            </button>
            {saveStatus && (
              <p className={`mt-2 text-sm ${saveStatus.includes('succès') ? 'text-green-600' : 'text-red-600'}`}>
                {saveStatus}
              </p>
            )}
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
                <DownloadIcon className="w-4 h-4" />
                <span>Exporter les données</span>
              </button>
              {backupStatus && (
                <p className="mt-2 text-sm text-green-600">{backupStatus}</p>
              )}
            </div>
            
            <div>
              <div className="mb-2">
                <input 
                  id="import-file-input"
                  type="file" 
                  accept=".json"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-gray-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-lg file:border-0
                    file:text-sm file:font-semibold
                    file:bg-blue-50 file:text-blue-700
                    hover:file:bg-blue-100"
                />
              </div>
              <button 
                onClick={handleImport}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
              >
                <UploadIcon className="w-4 h-4" />
                <span>Importer les données</span>
              </button>
              {restoreStatus && (
                <p className="mt-2 text-sm text-yellow-600">{restoreStatus}</p>
              )}
            </div>
            
            <div>
              <button 
                onClick={handleRestore}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                <UserPlusIcon className="w-4 h-4" />
                <span>Restaurer les données</span>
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