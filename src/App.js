import React, { useState, useEffect } from 'react';
import './App.css';
import EventHubContainer from './components/EventHubContainer';
import LoginPage from './components/LoginPage';
import { authAPI } from './api';
import { TranslationProvider } from './translations/TranslationContext';

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if user is already logged in
  useEffect(() => {
    const checkLoginStatus = async () => {
      const token = localStorage.getItem('token');
      const user = localStorage.getItem('user');
      
      if (token && user) {
        try {
          // Verify token is still valid
          const userData = await authAPI.getCurrentUser();
          setCurrentUser(userData);
        } catch (err) {
          // Token is invalid, clear storage
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setCurrentUser(null);
        }
      }
      setLoading(false);
    };
    
    checkLoginStatus();
  }, []);

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setCurrentUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  // Show login page if user is not authenticated
  if (!currentUser) {
    return (
      <TranslationProvider defaultLanguage="en">
        <LoginPage onLoginSuccess={handleLoginSuccess} />
      </TranslationProvider>
    );
  }

  // Show main app if user is authenticated
  return (
    <TranslationProvider userLanguage={currentUser?.language}>
      <div className="App">
        <EventHubContainer onLogout={handleLogout} />
      </div>
    </TranslationProvider>
  );
}

export default App;