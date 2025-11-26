import React, { useState } from 'react';
import { MailIcon, LockIcon, EyeIcon, EyeOffIcon } from './Icons';
import { authAPI } from '../api';
import RegistrationModal from './RegistrationModal';
import { useTranslation } from '../translations/TranslationContext';

const LoginPage = ({ onLoginSuccess, showError }) => {
  const { t } = useTranslation();
  const [loginForm, setLoginForm] = useState({ email: '', password: '', rememberMe: false });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [showRegistration, setShowRegistration] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await authAPI.login({
        email: loginForm.email,
        password: loginForm.password
      });
      
      // Store token and user data
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      
      onLoginSuccess(response.user);
    } catch (err) {
      console.error('Login error:', err);
      setError(t('common.invalidCredentials'));
    }
  };

  // Windows SSO Icon Component
  const WindowsIcon = () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M0 3.449L9.75 4.5V9H0M10.25 4.5L24 6.05V9H10.25M0 10.5V15L9.75 13.95V10.5M10.25 10.5V13.95L24 15V10.5"/>
    </svg>
  );

  // Handle Windows SSO login
  const handleWindowsSSOLogin = async () => {
    try {
      // In a real implementation, this would redirect to the Windows SSO authentication endpoint
      // For now, we'll simulate the process with a mock SSO token
      console.log('Initiating Windows SSO login...');
      
      // This is a placeholder - in a real implementation, you would:
      // 1. Redirect to your SSO provider endpoint
      // 2. Handle the callback with the authentication token
      // 3. Log the user in with that token
      
      // For demonstration purposes, we'll simulate a successful SSO login
      // In a real implementation, you would get the SSO token and user email from the SSO provider
      const ssoToken = 'mock-sso-token'; // This would come from the SSO provider
      const userEmail = 'user@company.com'; // This would come from the SSO provider
      const response = await authAPI.ssoLogin({ ssoToken, userEmail });
      
      // Store token and user data in localStorage
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      
      // Call the success callback
      onLoginSuccess(response.user);
    } catch (err) {
      console.error('SSO Login error:', err);
      setError(t('login.ssoFailed'));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-8 text-center">
          <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl font-bold">E</span>
          </div>
          <h1 className="text-3xl font-bold text-white">{t('header.title')}</h1>
          <p className="text-blue-100 mt-2">{t('header.platform')}</p>
        </div>
        
        <div className="p-8">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">{t('header.login')}</h2>
          <p className="text-gray-600 text-center mb-8">{t('common.loginDescription')}</p>
          
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}
          
          <form onSubmit={handleLogin}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('profileEdit.email')}</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <MailIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({...loginForm, email: e.target.value})}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={t('common.emailPlaceholder')}
                    required
                    autoComplete="email"
                    id="login-email"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('common.password')}</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <LockIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                    className="block w-full pl-10 pr-12 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={t('common.passwordPlaceholder')}
                    required
                    autoComplete="current-password"
                    id="login-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    aria-label={showPassword ? t('common.hidePassword') : t('common.showPassword')}
                  >
                    {showPassword ? (
                      <EyeOffIcon className="h-5 w-5 text-gray-400" />
                    ) : (
                      <EyeIcon className="h-5 w-5 text-gray-400" />
                    )}
                  </button>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    checked={loginForm.rememberMe}
                    onChange={(e) => setLoginForm({...loginForm, rememberMe: e.target.checked})}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
                    {t('common.rememberMe')}
                  </label>
                </div>
                
                <div className="text-sm">
                  <a href="#" className="font-medium text-blue-600 hover:text-blue-500">
                    {t('common.forgotPassword')}
                  </a>
                </div>
              </div>
            </div>
            
            <div className="mt-8">
              <button
                type="submit"
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                {t('header.login')}
              </button>
            </div>
          </form>
          
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">
                  {t('common.orContinueWith')}
                </span>
              </div>
            </div>
            
            <div className="mt-6">
              <div className="relative" title={t('login.ssoNotImplemented')}>
                <button
                  onClick={handleWindowsSSOLogin}
                  className="w-full flex justify-center items-center py-3 px-4 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-400 bg-gray-100 cursor-not-allowed"
                  disabled
                >
                  <WindowsIcon />
                  <span className="ml-2">{t('login.windowsSSO')}</span>
                </button>
              </div>
            </div>
          </div>
          
          <div className="mt-8 text-center">
            <p className="text-sm text-gray-600">
              {t('common.noAccount')}{' '}
              <button 
                type="button"
                onClick={() => setShowRegistration(true)}
                className="font-medium text-blue-600 hover:text-blue-500"
              >
                {t('common.register')}
              </button>
            </p>
          </div>
        </div>
      </div>
      
      {showRegistration && (
        <RegistrationModal 
          onClose={(user) => {
            setShowRegistration(false);
            if (user) {
              onLoginSuccess(user);
            }
          }}
          onLoginClick={() => setShowRegistration(false)}
        />
      )}
    </div>
  );
};

export default LoginPage;