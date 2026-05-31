'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language, translations } from '@/lib/translations';

export interface Account {
  id: string;
  name: string;
  type: 'CASH' | 'BANK' | 'CREDIT_CARD' | 'INVESTMENT';
  balance: number;
  currency: string;
}

export interface Category {
  id: string;
  name: string;
  nameEn: string | null;
  type: 'INCOME' | 'EXPENSE';
  color: string;
  icon: string;
}

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
  accounts: Account[];
  categories: Category[];
  loading: boolean;
  refreshData: () => Promise<void>;
  t: typeof translations.es;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('es');
  const [theme, setThemeState] = useState<'dark' | 'light'>('dark');
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Selector de traducciones
  const t = translations[language];

  // 1. Cargar preferencias guardadas al montar
  useEffect(() => {
    // Idioma
    const savedLang = localStorage.getItem('language') as Language;
    if (savedLang === 'es' || savedLang === 'en') {
      setLanguageState(savedLang);
    } else {
      // Idioma del navegador
      const browserLang = navigator.language.startsWith('es') ? 'es' : 'en';
      setLanguageState(browserLang);
    }

    // Tema
    const savedTheme = localStorage.getItem('theme') as 'dark' | 'light';
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
    setThemeState(initialTheme);
    
    if (initialTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  // 2. Toggles de preferencia
  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('language', lang);
  };

  const setTheme = (newTheme: 'dark' | 'light') => {
    setThemeState(newTheme);
    localStorage.setItem('theme', newTheme);
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // 3. Cargar datos generales
  const refreshData = async () => {
    try {
      // Intentar procesar transacciones recurrentes pendientes
      await fetch('/api/recurring/process', { method: 'POST' }).catch(() => {});

      const [accRes, catRes] = await Promise.all([
        fetch('/api/accounts?t=' + Date.now()),
        fetch('/api/categories?t=' + Date.now()),
      ]);

      const accData = await accRes.json();
      const catData = await catRes.json();

      if (!accData.error) setAccounts(accData);
      if (!catData.error) setCategories(catData);
    } catch (err) {
      console.error('Error cargando los datos iniciales:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        theme,
        setTheme,
        accounts,
        categories,
        loading,
        refreshData,
        t,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp debe usarse dentro de un AppProvider');
  }
  return context;
}
