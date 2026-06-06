'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useApp } from '@/context/AppContext';
import { 
  BarChart3, 
  ArrowLeftRight, 
  ArrowDownLeft,
  ArrowUpRight,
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
  const [logoError, setLogoError] = useState(false);

  const navigationItems = [
    { id: 'dashboard', name: t.navDashboard, icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'incomes', name: t.navIncomes, icon: <ArrowDownLeft className="w-5 h-5 text-emerald-500" /> },
    { id: 'expenses', name: t.navExpenses, icon: <ArrowUpRight className="w-5 h-5 text-rose-500" /> },
    { id: 'transfers', name: t.navTransfers, icon: <ArrowLeftRight className="w-5 h-5 text-blue-500" /> },
    { id: 'budgets', name: t.navBudgets, icon: <PiggyBank className="w-5 h-5" /> },
    { id: 'cdts', name: t.navCDTs, icon: <Percent className="w-5 h-5" /> },
    { id: 'recurring', name: t.navRecurring, icon: <Clock className="w-5 h-5" /> },
    { id: 'settings', name: t.navSettings, icon: <Settings className="w-5 h-5" /> },
  ];

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView onNavigate={(tab) => setActiveTab(tab)} />;
      case 'incomes':
        return <TransactionsView mode="INCOME" />;
      case 'expenses':
        return <TransactionsView mode="EXPENSE" />;
      case 'transfers':
        return <TransactionsView mode="TRANSFER" />;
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
        {/* Sección de Perfil Premium (Desktop) */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/10 flex flex-col items-center text-center gap-3">
          {!logoError ? (
            <Image 
              src="/DavidAlbarracin.png" 
              alt="David Albarracin" 
              width={256}
              height={256}
              unoptimized
              className="w-28 h-28 rounded-full object-cover border-2 border-blue-500 shadow-lg shadow-blue-500/15 hover:scale-105 transition-transform duration-300"
              priority
              onError={() => setLogoError(true)}
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
          )}
          <div>
            <h2 className="font-extrabold text-base text-slate-900 dark:text-white leading-tight">
              David Albarracin
            </h2>
            <span className="text-[10px] text-blue-600 dark:text-blue-400 font-bold block mt-1.5 uppercase tracking-widest leading-none">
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
            {/* Cabecera con Perfil y Botón Cerrar (Móvil) */}
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/10 flex flex-col items-center text-center gap-3 relative">
              <button 
                onClick={() => setIsMobileSidebarOpen(false)}
                className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              {!logoError ? (
                <Image 
                  src="/DavidAlbarracin.png" 
                  alt="David Albarracin" 
                  width={256}
                  height={256}
                  unoptimized
                  className="w-24 h-24 rounded-full object-cover border-2 border-blue-500 shadow-md shadow-blue-500/10"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
              )}
              <div>
                <h2 className="font-extrabold text-sm text-slate-900 dark:text-white leading-tight">
                  David Albarracin
                </h2>
                <span className="text-[9px] text-blue-600 dark:text-blue-400 font-bold block mt-1 uppercase tracking-widest leading-none">
                  {t.es ? 'Finanzas Personales' : 'Personal Finance'}
                </span>
              </div>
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
          <div className="flex items-center gap-2.5">
            {!logoError ? (
              <Image 
                src="/DavidAlbarracin.png" 
                alt="David Albarracin" 
                width={128}
                height={128}
                unoptimized
                className="w-14 h-14 rounded-full object-cover border border-blue-500/40 shadow-sm"
                onError={() => setLogoError(true)}
              />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                <TrendingUp className="w-4.5 h-4.5 text-white" />
              </div>
            )}
            <div>
              <h1 className="font-extrabold text-xs text-slate-900 dark:text-white leading-none">
                David Albarracin
              </h1>
              <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold block mt-0.5 uppercase tracking-wider leading-none">
                {t.es ? 'Mis Finanzas' : 'My Finances'}
              </span>
            </div>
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
