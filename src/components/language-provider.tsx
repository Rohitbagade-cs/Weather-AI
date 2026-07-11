'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Language, translations } from '@/lib/translations';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const storedLang = localStorage.getItem('ms_language') as Language | null;
    if (storedLang) {
      setLanguageState(storedLang);
    } else {
      // Check user profile for language preference
      try {
        const profileStr = localStorage.getItem('ms_user_profile');
        if (profileStr) {
          const profile = JSON.parse(profileStr);
          if (profile.preferredLanguage) {
            setLanguageState(profile.preferredLanguage as Language);
          }
        }
      } catch (e) {
        console.error(e);
      }
    }
    setMounted(true);
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('ms_language', lang);
    // Optionally update user profile preferred language if profile exists
    try {
      const profileStr = localStorage.getItem('ms_user_profile');
      if (profileStr) {
        const profile = JSON.parse(profileStr);
        profile.preferredLanguage = lang;
        localStorage.setItem('ms_user_profile', JSON.stringify(profile));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const t = (key: string): string => {
    const entry = translations[key];
    if (!entry) return key;
    return entry[language] || entry['en'] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      <div style={{ visibility: mounted ? 'visible' : 'hidden' }}>
        {children}
      </div>
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
