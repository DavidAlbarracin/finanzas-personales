'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  BarChart3, 
  ArrowLeftRight, 
  PiggyBank, 
  Percent, 
  Clock, 
  Settings, 
  Menu, 
  X, 
  TrendingUp,
  Globe,
  Sun,
  Moon
} from 'lucide-react';

// Importar sub-vistas modulares
import DashboardView from '@/components/DashboardView';
import TransactionsView from '@/components/TransactionsView';
import BudgetsView from '@/components/BudgetsView';
import CDTsView from '@/components/CDTsView';
import RecurringView from '@/components/RecurringView';
import SettingsView from '@/components/SettingsView';

export default function Home() {
  const { language, setLanguage, theme, setTheme, t } = useApp();
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const navigationItems = [
    { id: 'dashboard', name: t.navDashboard, icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'transactions', name: t.navTransactions, icon: <ArrowLeftRight className="w-5 h-5" /> },
    { id: 'budgets', name: t.navBudgets, icon: <PiggyBank className="w-5 h-5" /> },
    { id: 'cdts', name: t.navCDTs, icon: <Percent className="w-5 h-5" /> },
    { id: 'recurring', name: t.navRecurring, icon: <Clock className="w-5 h-5" /> },
    { id: 'settings', name: t.navSettings, icon: <Settings className="w-5 h-5" /> },
  ];

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView onNavigate={(tab) => setActiveTab(tab)} />;
      case 'transactions':
        return <TransactionsView />;
      case 'budgets':
        return <BudgetsView />;
      case 'cdts':
        return <CDTsView />;
      case 'recurring':
        return <RecurringView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView onNavigate={(tab) => setActiveTab(tab)} />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      
      {/* 1. SIDEBAR DE ESCRITORIO (Visible en md en adelante) */}
      <aside className="hidden md:flex md:flex-col md:w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex-shrink-0">
        {/* Cabecera del logo */}
        <div className="h-16 flex items-center gap-2.5 px-6 border-b border-slate-200 dark:border-slate-800">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-extrabold text-sm tracking-tight text-slate-900 dark:text-white leading-none">
              {t.appName}
            </h1>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold block mt-0.5 uppercase tracking-wide">
              {t.es ? 'Finanzas Personales' : 'Personal Finance'}
            </span>
          </div>
        </div>

        {/* Links de navegación */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {navigationItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10' 
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-900/40'
                }`}
              >
                {item.icon}
                {item.name}
              </button>
            );
          })}
        </nav>

        {/* Footer del sidebar: Controles rápidos */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3.5">
          {/* Alternadores rápidos de idioma y tema */}
          <div className="flex items-center justify-between text-slate-400 dark:text-slate-500">
            {/* Toggle de Idioma */}
            <button 
              onClick={() => setLanguage(language === 'es' ? 'en' : 'es')}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-950 dark:hover:text-white"
            >
              <Globe className="w-4 h-4" />
              <span className="uppercase">{language}</span>
            </button>

            {/* Toggle de Tema */}
            <button 
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500 hover:text-slate-950 dark:hover:text-white"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-blue-500" />}
            </button>
          </div>
          
          <div className="text-[10px] text-center text-slate-400 font-medium">
            © 2026 David Albarracin
          </div>
        </div>
      </aside>

      {/* 2. SIDEBAR MÓVIL (Con animación de overlay) */}
      {isMobileSidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex animate-fade-in">
          {/* Backdrop */}
          <div 
            onClick={() => setIsMobileSidebarOpen(false)}
            className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm"
          />

          {/* Menú lateral */}
          <aside className="relative flex flex-col w-64 max-w-xs bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 animate-slide-up h-full">
            <div className="h-16 flex items-center justify-between px-6 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-white" />
                </div>
                <h1 className="font-extrabold text-sm text-slate-900 dark:text-white">{t.appName}</h1>
              </div>
              <button 
                onClick={() => setIsMobileSidebarOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-150"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
              {navigationItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setIsMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                      isActive 
                        ? 'bg-blue-600 text-white shadow-md' 
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-900/40'
                    }`}
                  >
                    {item.icon}
                    {item.name}
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex justify-between items-center text-slate-400">
                <button 
                  onClick={() => setLanguage(language === 'es' ? 'en' : 'es')}
                  className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1 text-xs font-bold text-slate-500"
                >
                  <Globe className="w-4 h-4" />
                  <span className="uppercase">{language}</span>
                </button>

                <button 
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-blue-500" />}
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* 3. CONTENEDOR PRINCIPAL */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Cabecera Móvil (Oculta en md+) */}
        <header className="h-16 md:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between px-6 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <TrendingUp className="w-4.5 h-4.5 text-white" />
            </div>
            <h1 className="font-extrabold text-sm text-slate-900 dark:text-white leading-none">
              {t.appName}
            </h1>
          </div>
          
          <button
            onClick={() => setIsMobileSidebarOpen(true)}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-900/40"
          >
            <Menu className="w-5 h-5" />
          </button>
        </header>

        {/* Área del viewport de contenido */}
        <main className="flex-1 overflow-y-auto px-6 py-8 relative focus:outline-none">
          <div className="max-w-6xl mx-auto">
            {renderActiveView()}
          </div>
        </main>
      </div>

    </div>
  );
}
