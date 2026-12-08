import { createContext, useContext, useState } from 'react';
import { translations } from '../locales/translations';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    const saved = localStorage.getItem('hc_lang');
    return ['en', 'hi', 'te'].includes(saved) ? saved : 'en';
  });

  const setLanguage = (lang) => {
    if (['en', 'hi', 'te'].includes(lang)) {
      setLanguageState(lang);
      localStorage.setItem('hc_lang', lang);
    }
  };

  const t = (path) => {
    const parts = path.split('.');
    let node = translations[language] || translations.en;
    for (const part of parts) {
      node = node?.[part];
    }
    if (node !== undefined) return node;
    // Fallback to English
    let fallback = translations.en;
    for (const part of parts) {
      fallback = fallback?.[part];
    }
    return fallback || path;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
