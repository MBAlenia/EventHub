import React, { createContext, useContext, useState, useEffect } from 'react';
import enTranslations from './en.js';
import frTranslations from './fr.js';
import esTranslations from './es.js';
import ptTranslations from './pt.js';

const translations = {
  en: enTranslations,
  fr: frTranslations,
  es: esTranslations,
  pt: ptTranslations
};

const TranslationContext = createContext();

export const useTranslation = () => {
  const context = useContext(TranslationContext);
  if (!context) {
    throw new Error('useTranslation must be used within a TranslationProvider');
  }
  return context;
};

export const TranslationProvider = ({ children, defaultLanguage = 'en', userLanguage }) => {
  const [language, setLanguage] = useState(defaultLanguage);
  const [translationsObj, setTranslationsObj] = useState(translations[defaultLanguage]);

  useEffect(() => {
    // Use user's language preference if available
    if (userLanguage && translations[userLanguage]) {
      setLanguage(userLanguage);
      setTranslationsObj(translations[userLanguage]);
      return;
    }
    
    // Load language from localStorage if available
    const savedLanguage = localStorage.getItem('language');
    if (savedLanguage && translations[savedLanguage]) {
      setLanguage(savedLanguage);
      setTranslationsObj(translations[savedLanguage]);
    }
  }, [userLanguage]);

  useEffect(() => {
    // Save language to localStorage
    localStorage.setItem('language', language);
  }, [language]);

  const t = (key, params = {}) => {
    let translation = translationsObj[key] || key;
    
    // Replace placeholders with actual values
    Object.keys(params).forEach(param => {
      translation = translation.replace(`{${param}}`, params[param]);
    });
    
    return translation;
  };

  const changeLanguage = (newLanguage) => {
    if (translations[newLanguage]) {
      setLanguage(newLanguage);
      setTranslationsObj(translations[newLanguage]);
    }
  };

  const value = {
    language,
    t,
    changeLanguage,
    availableLanguages: Object.keys(translations)
  };

  return (
    <TranslationContext.Provider value={value}>
      {children}
    </TranslationContext.Provider>
  );
};