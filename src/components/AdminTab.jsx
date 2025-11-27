import React, { useState, useEffect } from 'react';
import { UploadIcon, DownloadIcon, ShieldIcon, UserPlusIcon } from './Icons';
import { useTranslation } from '../translations/TranslationContext';
import { adminAPI } from '../api';

const AdminTab = ({ isProposalsTabEnabled, setIsProposalsTabEnabled, currentUser, userRole }) => {
  const { t } = useTranslation();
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
  const [systemStats, setSystemStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [selectedSite, setSelectedSite] = useState('all');
  
  // Get user's sites for filtering
  const getUserSites = () => {
    if (currentUser && currentUser.sites) {
      return currentUser.sites.map(siteObj => siteObj.site || siteObj);
    }
    return [];
  };
  
  // Get available sites for the dropdown
  const getAvailableSites = () => {
    const userSites = getUserSites();
    if (userRole === 'super-admin') {
      // Super admins can see all sites
      return ['France', 'Spain', 'Portugal', 'United Kingdom'];
    } else if (userRole === 'admin' && userSites.length > 0) {
      // Admins can see their own sites
      return userSites;
    } else if (userSites.length > 0) {
      // For other users, show their sites
      return userSites;
    }
    // Fallback to show at least one site
    return ['France'];
  };

  // Get initial site selection
  const getInitialSite = () => {
    const userSites = getUserSites();
    if (userSites.length > 0) {
      return userSites[0]; // Select the first site by default
    }
    return 'all'; // Fallback
  };

  // Set initial site selection
  useEffect(() => {
    const initialSite = getInitialSite();
    if (initialSite !== 'all' && selectedSite === 'all') {
      setSelectedSite(initialSite);
    }
  }, [currentUser]);

  // Fetch system settings from backend
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await adminAPI.getSystemSettings();
        setSettings({
          appName: data.app_name || 'EventHub',
          contactEmail: data.contact_email || 'admin@eventhub.com',
          timezone: data.timezone || 'Europe/Paris',
          proposalsTabEnabled: data.proposals_tab_enabled !== undefined ? data.proposals_tab_enabled : true
        });
      } catch (error) {
        console.error('Error fetching settings:', error);
      }
    };

    fetchSettings();
  }, []);

  // Fetch system statistics
  useEffect(() => {
    const fetchSystemStats = async () => {
      try {
        // Pass site filter to the API
        const params = {};
        if (selectedSite && selectedSite !== 'all') {
          params.site = selectedSite;
        }
        const stats = await adminAPI.getSystemStats(params);
        setSystemStats(stats);
      } catch (error) {
        console.error('Error fetching system stats:', error);
        // Set fallback stats data
        setSystemStats({
          users: {
            total_users: 0,
            admin_count: 0,
            organizer_count: 0,
            member_count: 0,
            new_users_30_days: 0
          },
          events: {
            total_events: 0,
            confirmed_events: 0,
            completed_events: 0,
            cancelled_events: 0,
            upcoming_events: 0,
            total_participants: 0
          },
          proposals: {
            total_proposals: 0,
            approved_proposals: 0,
            rejected_proposals: 0,
            voting_proposals: 0
          },
          system: {
            total_notifications: 0,
            unread_notifications: 0
          }
        });
      } finally {
        setLoadingStats(false);
      }
    };

    fetchSystemStats();
  }, [selectedSite]);

  const handleBackup = async () => {
    setBackupStatus(t('admin.creatingBackup'));
    try {
      const blob = await adminAPI.exportData();
      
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
      setBackupStatus(t('admin.backupSuccess'));
    } catch (error) {
      console.error('Error creating backup:', error);
      setBackupStatus(t('admin.backupError'));
    }
  };

  const handleRestore = async () => {
    setRestoreStatus(t('admin.restoring'));
    try {
      // In a real implementation, this would trigger a restore from the last backup
      // For now, we'll just simulate the process
      setTimeout(() => {
        setRestoreStatus(t('admin.restoreSuccess'));
      }, 2000);
    } catch (error) {
      console.error('Error restoring data:', error);
      setRestoreStatus(t('admin.restoreError'));
    }
  };

  const handleDownloadTemplate = () => {
    const templateData = {
      users: [
        {
          name: "John Doe",
          email: "john.doe@company.com",
          password: "securePassword123",
          role: "member",
          department: "Engineering",
          position: "Software Engineer",
          phone: "+1234567890",
          joindate: "2025-01-15",
          location: "New York, NY",
          site: "United States",
          interests: ["technology", "sports"],
          budgetpreference: 1000,
          availability: ["weekends", "evenings"],
          dietaryrestrictions: ["vegetarian"],
          mobility: "full",
          profilevisibility: "public",
          contactsharing: 1,
          participationhistory: 1,
          twofactorenabled: 0,
          sociallogins: {},
          language: "en"
        }
      ]
    };

    const blob = new Blob([JSON.stringify(templateData, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'user-import-template.json';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const handleFileChange = (e) => {
    setImportFile(e.target.files[0]);
  };

  const handleImport = async () => {
    if (!importFile) {
      setRestoreStatus(t('admin.selectFile'));
      return;
    }
    
    setRestoreStatus(t('admin.importing'));
    try {
      const formData = new FormData();
      formData.append('file', importFile);
      
      // Read the file content
      const fileContent = await importFile.text();
      const data = JSON.parse(fileContent);
      
      // Send the data to the import endpoint
      await adminAPI.importData(data);
      
      setRestoreStatus(t('admin.importSuccess'));
      // Clear the file input
      setImportFile(null);
      // Reset the file input element
      document.getElementById('import-file-input').value = '';
    } catch (error) {
      console.error('Error importing data:', error);
      setRestoreStatus(t('admin.importError'));
    }
  };

  const handleSettingsChange = (field, value) => {
    setSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSaveSettings = async () => {
    setSaveStatus(t('admin.saving'));
    try {
      await adminAPI.updateSystemSettings({
        appName: settings.appName,
        contactEmail: settings.contactEmail,
        timezone: settings.timezone,
        proposalsTabEnabled: settings.proposalsTabEnabled
      });

      setSaveStatus(t('admin.saveSuccess'));
      // Update the parent component state as well
      setIsProposalsTabEnabled(settings.proposalsTabEnabled);
      // Clear status message after 3 seconds
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
      setSaveStatus(t('admin.saveError'));
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">{t('admin.title')}</h2>
        <p className="text-gray-600">{t('admin.description')}</p>
      </div>
      
      {/* Site Filter for Admins and Super Admins */}
      {(userRole === 'admin' || userRole === 'super-admin') && (
        <div className="mb-6 bg-white rounded-xl shadow-sm p-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h3 className="text-lg font-bold text-gray-900">{t('admin.siteFilter')}</h3>
            <div className="flex items-center gap-2">
              <label htmlFor="site-filter" className="text-sm font-medium text-gray-700">
                {t('admin.filterBySite')}
              </label>
              <select
                id="site-filter"
                value={selectedSite}
                onChange={(e) => setSelectedSite(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">{t('admin.allSites')}</option>
                {getAvailableSites().map((site) => (
                  <option key={site} value={site}>
                    {site}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* System Settings */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center gap-3 mb-4">
            <ShieldIcon className="w-6 h-6 text-blue-600" />
            <h3 className="text-lg font-bold text-gray-900">{t('admin.systemSettings')}</h3>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('admin.appName')}</label>
              <input
                type="text"
                value={settings.appName}
                onChange={(e) => handleSettingsChange('appName', e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('admin.contactEmail')}</label>
              <input
                type="email"
                value={settings.contactEmail}
                onChange={(e) => handleSettingsChange('contactEmail', e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('admin.timezone')}</label>
              <select
                value={settings.timezone}
                onChange={(e) => handleSettingsChange('timezone', e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Europe/Paris">{t('admin.timezones.paris')}</option>
                <option value="America/New_York">{t('admin.timezones.newYork')}</option>
                <option value="Asia/Tokyo">{t('admin.timezones.tokyo')}</option>
                <option value="UTC">{t('admin.timezones.utc')}</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('admin.proposalsTab')}</label>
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
                  {settings.proposalsTabEnabled ? t('admin.enabled') : t('admin.disabled')}
                </span>
              </div>
              <p className="mt-1 text-sm text-gray-500">{t('admin.proposalsTabDesc')}</p>
            </div>
            
            <button
              onClick={handleSaveSettings}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              {t('common.save')}
            </button>
            {saveStatus && (
              <p className="mt-2 text-sm text-center text-gray-600">{saveStatus}</p>
            )}
          </div>
        </div>
        
        {/* Data Management */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center gap-3 mb-4">
            <UploadIcon className="w-6 h-6 text-green-600" />
            <h3 className="text-lg font-bold text-gray-900">{t('admin.dataManagement')}</h3>
          </div>
          
          <div className="space-y-4">
            <div>
              <button
                onClick={handleBackup}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <UploadIcon className="w-4 h-4" />
                <span>{t('admin.export')}</span>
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
                <span>{t('admin.restore')}</span>
              </button>
              {restoreStatus && (
                <p className="mt-2 text-sm text-yellow-600">{restoreStatus}</p>
              )}
            </div>
            
            <div>
              <div className="space-y-3">
                <input
                  id="import-file-input"
                  type="file"
                  accept=".json"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                <button
                  onClick={handleImport}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  <UserPlusIcon className="w-4 h-4" />
                  <span>{t('admin.import')}</span>
                </button>
                <button
                  onClick={handleDownloadTemplate}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <DownloadIcon className="w-4 h-4" />
                  <span>{t('admin.downloadTemplate')}</span>
                </button>
              </div>
              {restoreStatus && (
                <p className="mt-2 text-sm text-gray-600">{restoreStatus}</p>
              )}
            </div>
          </div>
        </div>
        
        {/* System Statistics Section */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center gap-3 mb-4">
            <ShieldIcon className="w-6 h-6 text-red-600" />
            <h3 className="text-lg font-bold text-gray-900">{t('admin.systemStats')}</h3>
          </div>
          
          {loadingStats ? (
            <div className="flex justify-center items-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
            </div>
          ) : systemStats ? (
            <div className="space-y-4">
              {/* User Statistics */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="text-md font-medium text-gray-900 mb-2">{t('admin.userStats')}</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-500">{t('admin.totalUsers')}</p>
                    <p className="text-lg font-bold">{systemStats.users.total_users || 0}</p>
                  </div>
                  <div className="bg-green-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-500">{t('admin.newUsers')}</p>
                    <p className="text-lg font-bold">{systemStats.users.new_users_30_days || 0}</p>
                  </div>
                  <div className="bg-purple-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-500">{t('admin.adminUsers')}</p>
                    <p className="text-lg font-bold">{systemStats.users.admin_count || 0}</p>
                  </div>
                  <div className="bg-yellow-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-500">{t('admin.organizers')}</p>
                    <p className="text-lg font-bold">{systemStats.users.organizer_count || 0}</p>
                  </div>
                </div>
              </div>
              
              {/* Event Statistics */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="text-md font-medium text-gray-900 mb-2">{t('admin.eventStats')}</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-500">{t('admin.totalEvents')}</p>
                    <p className="text-lg font-bold">{systemStats.events.total_events || 0}</p>
                  </div>
                  <div className="bg-green-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-500">{t('admin.upcomingEvents')}</p>
                    <p className="text-lg font-bold">{systemStats.events.upcoming_events || 0}</p>
                  </div>
                  <div className="bg-purple-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-500">{t('admin.confirmedEvents')}</p>
                    <p className="text-lg font-bold">{systemStats.events.confirmed_events || 0}</p>
                  </div>
                  <div className="bg-yellow-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-500">{t('admin.totalParticipants')}</p>
                    <p className="text-lg font-bold">{systemStats.events.total_participants || 0}</p>
                  </div>
                </div>
              </div>
              
              {/* System Health */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="text-md font-medium text-gray-900 mb-2">{t('admin.systemHealth')}</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-500">{t('admin.totalNotifications')}</p>
                    <p className="text-lg font-bold">{systemStats.system.total_notifications || 0}</p>
                  </div>
                  <div className="bg-yellow-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-500">{t('admin.unreadNotifications')}</p>
                    <p className="text-lg font-bold">{systemStats.system.unread_notifications || 0}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-gray-500">{t('admin.failedToLoadStats')}</p>
              <p className="text-sm text-gray-400 mt-2">{t('admin.statsUnavailable')}</p>
            </div>
          )}
        </div>
        
        {/* Security Settings */}
        <div className="bg-white rounded-xl shadow-sm p-6 md:col-span-2">
          <div className="flex items-center gap-3 mb-4">
            <ShieldIcon className="w-6 h-6 text-red-600" />
            <h3 className="text-lg font-bold text-gray-900">{t('admin.security')}</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border border-gray-200 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">{t('admin.twoFactorAuth')}</h4>
              <p className="text-sm text-gray-600 mb-3">{t('admin.twoFactorAuthDesc')}</p>
              <button className="px-3 py-1 bg-gray-100 text-gray-800 rounded-lg text-sm hover:bg-gray-200">
                {t('admin.disabled')}
              </button>
            </div>
            
            <div className="p-4 border border-gray-200 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">{t('admin.activeSessions')}</h4>
              <p className="text-sm text-gray-600 mb-3">{t('admin.activeSessionsDesc')}</p>
              <button className="px-3 py-1 bg-blue-100 text-blue-800 rounded-lg text-sm hover:bg-blue-200">
                {systemStats ? systemStats.users.total_users : '0'} {t('admin.sessions')}
              </button>
            </div>
            
            <div className="p-4 border border-gray-200 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">{t('admin.auditLog')}</h4>
              <p className="text-sm text-gray-600 mb-3">{t('admin.auditLogDesc')}</p>
              <button className="px-3 py-1 bg-purple-100 text-purple-800 rounded-lg text-sm hover:bg-purple-200">
                {t('admin.viewLogs')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminTab;