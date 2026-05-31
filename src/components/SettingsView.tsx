'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Globe, 
  Moon, 
  Sun, 
  Plus, 
  Download, 
  Upload, 
  RotateCcw,
  Check,
  Wallet,
  Tag,
  Briefcase,
  Trash2
} from 'lucide-react';

export default function SettingsView() {
  const { 
    language, 
    setLanguage, 
    theme, 
    setTheme, 
    accounts, 
    categories, 
    refreshData, 
    t 
  } = useApp();

  const handleDeleteAccount = async (id: string) => {
    if (confirm(t.es ? '¿Estás seguro de que deseas eliminar esta cuenta? Se eliminarán todas sus transacciones asociadas.' : 'Are you sure you want to delete this account? All associated transactions will be deleted.')) {
      try {
        const res = await fetch(`/api/accounts/${id}`, {
          method: 'DELETE',
        });
        const data = await res.json();
        if (data.success) {
          refreshData();
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (confirm(t.es ? '¿Estás seguro de que deseas eliminar esta categoría? Las transacciones asociadas quedarán sin categoría.' : 'Are you sure you want to delete this category? Associated transactions will be uncategorized.')) {
      try {
        const res = await fetch(`/api/categories/${id}`, {
          method: 'DELETE',
        });
        const data = await res.json();
        if (data.success) {
          refreshData();
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Estados para Cuenta Nueva
  const [accName, setAccName] = useState('');
  const [accType, setAccType] = useState<'CASH' | 'BANK' | 'CREDIT_CARD' | 'INVESTMENT'>('BANK');
  const [accBalance, setAccBalance] = useState('');
  const [accCurrency, setAccCurrency] = useState('COP');
  const [accSubmitting, setAccSubmitting] = useState(false);
  const [accSuccess, setAccSuccess] = useState(false);

  // Estados para Categoría Nueva
  const [catName, setCatName] = useState('');
  const [catNameEn, setCatNameEn] = useState('');
  const [catType, setCatType] = useState<'INCOME' | 'EXPENSE'>('EXPENSE');
  const [catColor, setCatColor] = useState('indigo');
  const [catIcon, setCatIcon] = useState('Wallet');
  const [catSubmitting, setCatSubmitting] = useState(false);
  const [catSuccess, setCatSuccess] = useState(false);

  // Importar / Exportar
  const [dbLoading, setDbLoading] = useState(false);

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accName || accBalance === undefined) return;

    setAccSubmitting(true);
    try {
      const res = await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: accName,
          type: accType,
          balance: parseFloat(accBalance),
          currency: accCurrency,
        }),
      });

      const data = await res.json();
      if (!data.error) {
        setAccName('');
        setAccBalance('');
        setAccSuccess(true);
        setTimeout(() => setAccSuccess(false), 3000);
        refreshData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAccSubmitting(false);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName || !catColor || !catIcon) return;

    setCatSubmitting(true);
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: catName,
          nameEn: catNameEn || catName,
          type: catType,
          color: catColor,
          icon: catIcon,
        }),
      });

      const data = await res.json();
      if (!data.error) {
        setCatName('');
        setCatNameEn('');
        setCatSuccess(true);
        setTimeout(() => setCatSuccess(false), 3000);
        refreshData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCatSubmitting(false);
    }
  };

  const handleExportData = async () => {
    setDbLoading(true);
    try {
      // Obtener todos los registros desde las APIs
      const [accRes, catRes, trRes, budRes, cdtRes, recRes] = await Promise.all([
        fetch('/api/accounts?t=' + Date.now()),
        fetch('/api/categories?t=' + Date.now()),
        fetch('/api/transactions?t=' + Date.now()),
        fetch('/api/budgets?t=' + Date.now()),
        fetch('/api/cdts?t=' + Date.now()),
        fetch('/api/recurring?t=' + Date.now()),
      ]);

      const data = {
        accounts: await accRes.json(),
        categories: await catRes.json(),
        transactions: await trRes.json(),
        budgets: await budRes.json(),
        cdts: await cdtRes.json(),
        recurring: await recRes.json(),
        exportDate: new Date().toISOString(),
        version: '1.0'
      };

      // Crear archivo JSON descargable en cliente
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `dab-finanzas-backup-${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      
      alert(t.stExportSuccess);
    } catch (err) {
      console.error('Error al exportar:', err);
    } finally {
      setDbLoading(false);
    }
  };

  const handleImportData = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (confirm(t.es ? '¿Estás seguro de importar? Esto sobrescribirá la base de datos actual.' : 'Are you sure you want to import? This will overwrite the current database.')) {
      setDbLoading(true);
      try {
        const reader = new FileReader();
        reader.onload = async (event) => {
          try {
            const parsedData = JSON.parse(event.target?.result as string);
            
            // Enviar datos al endpoint de importación
            const res = await fetch('/api/settings/import', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(parsedData),
            });

            const result = await res.json();
            if (result.success) {
              alert(t.stImportSuccess);
              window.location.reload();
            } else {
              alert(t.stImportError);
            }
          } catch (err) {
            alert(t.stImportError);
          }
        };
        reader.readAsText(file);
      } catch (err) {
        console.error(err);
      } finally {
        setDbLoading(false);
      }
    }
  };

  const handleResetApp = async () => {
    if (confirm(t.stResetConfirm)) {
      setDbLoading(true);
      try {
        const res = await fetch('/api/settings/reset', { method: 'POST' });
        const result = await res.json();
        if (result.success) {
          alert(t.es ? 'Aplicación restablecida con éxito' : 'Application reset successfully');
          window.location.reload();
        }
      } catch (err) {
        console.error(err);
      } finally {
        setDbLoading(false);
      }
    }
  };

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Cabecera */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{t.stTitle}</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">{t.stSubtitle}</p>
      </div>

      {/* Grid: Preferencias de Sistema, Cuentas, Categorías y DB */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* COLUMNA 1: Preferencias y Base de Datos */}
        <div className="space-y-6">
          
          {/* Preferencias Visuales */}
          <div className="glass-panel p-5 rounded-2xl space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Globe className="w-4 h-4 text-blue-500" />
              {t.es ? 'Preferencias del Sistema' : 'System Preferences'}
            </h3>

            {/* Idioma */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-450 dark:text-slate-400 block">{t.stLanguage}</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setLanguage('es')}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                    language === 'es' 
                      ? 'bg-blue-500/10 border-blue-500 text-blue-500 shadow-sm' 
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900/50 text-slate-500'
                  }`}
                >
                  Español
                </button>
                <button
                  onClick={() => setLanguage('en')}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                    language === 'en' 
                      ? 'bg-blue-500/10 border-blue-500 text-blue-500 shadow-sm' 
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900/50 text-slate-500'
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            {/* Tema */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-450 dark:text-slate-400 block">{t.stTheme}</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setTheme('dark')}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                    theme === 'dark' 
                      ? 'bg-blue-500/10 border-blue-500 text-blue-500 shadow-sm' 
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900/50 text-slate-500'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  {t.stDark}
                </button>
                <button
                  onClick={() => setTheme('light')}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                    theme === 'light' 
                      ? 'bg-blue-500/10 border-blue-500 text-blue-500 shadow-sm' 
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900/50 text-slate-500'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  {t.stLight}
                </button>
              </div>
            </div>
          </div>

          {/* Backup y Mantenimiento */}
          <div className="glass-panel p-5 rounded-2xl space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-3">
              <RotateCcw className="w-4 h-4 text-blue-500" />
              {t.stDbActions}
            </h3>

            <div className="space-y-3">
              {/* Exportar */}
              <button
                onClick={handleExportData}
                disabled={dbLoading}
                className="w-full py-2.5 rounded-xl border border-slate-250 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-xs font-bold transition-all flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4 text-blue-500" />
                {t.stExport}
              </button>

              {/* Importar */}
              <div className="relative">
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportData}
                  disabled={dbLoading}
                  className="hidden"
                  id="import-file-input"
                />
                <label
                  htmlFor="import-file-input"
                  className="w-full py-2.5 rounded-xl border border-slate-250 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-emerald-500" />
                  {t.stImport}
                </label>
              </div>

              {/* Reset */}
              <button
                onClick={handleResetApp}
                disabled={dbLoading}
                className="w-full py-2.5 rounded-xl border border-dashed border-rose-500/30 hover:bg-rose-500/10 text-rose-500 text-xs font-bold transition-all flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4 text-rose-500" />
                {t.stReset}
              </button>
            </div>
          </div>
        </div>

        {/* COLUMNA 2: Registrar Cuentas */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between">
          <form onSubmit={handleCreateAccount} className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Wallet className="w-4.5 h-4.5 text-blue-500" />
              {t.es ? 'Crear Nueva Cuenta' : 'Create New Account'}
            </h3>

            {/* Nombre Cuenta */}
            <div className="space-y-1">
              <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">{t.es ? 'Nombre de Cuenta' : 'Account Name'}</label>
              <input
                type="text"
                required
                placeholder="Ej. Ahorros Davivienda"
                value={accName}
                onChange={(e) => setAccName(e.target.value)}
                className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Tipo */}
            <div className="space-y-1">
              <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">{t.trType}</label>
              <select
                value={accType}
                onChange={(e) => setAccType(e.target.value as any)}
                className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="BANK">{t.es ? 'Banco' : 'Bank'}</option>
                <option value="CASH">{t.es ? 'Efectivo' : 'Cash'}</option>
                <option value="CREDIT_CARD">{t.es ? 'Tarjeta de Crédito' : 'Credit Card'}</option>
                <option value="INVESTMENT">{t.es ? 'Bolsillo / Inversión' : 'Investment Wallet'}</option>
              </select>
            </div>

            {/* Saldo Inicial y Divisa */}
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2 space-y-1">
                <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">{t.es ? 'Saldo Inicial' : 'Opening Balance'}</label>
                <input
                  type="number"
                  required
                  placeholder="0"
                  value={accBalance}
                  onChange={(e) => setAccBalance(e.target.value)}
                  className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">{t.trCurrency}</label>
                <select
                  value={accCurrency}
                  onChange={(e) => setAccCurrency(e.target.value)}
                  className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-bold"
                >
                  <option value="COP">COP</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={accSubmitting}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              {t.es ? 'Crear Cuenta' : 'Create Account'}
            </button>
          </form>

          {/* Éxito Cuenta */}
          {accSuccess && (
            <div className="mt-3 p-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-500 text-xs font-semibold flex items-center gap-1.5 animate-fade-in">
              <Check className="w-4 h-4" />
              {t.es ? 'Cuenta creada con éxito' : 'Account created successfully'}
            </div>
          )}

          {/* Listado para eliminar cuentas */}
          {accounts.length > 0 && (
            <div className="mt-6 border-t border-slate-100 dark:border-slate-800/60 pt-4 space-y-2.5">
              <h4 className="text-xxs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">
                {t.es ? 'Cuentas Existentes' : 'Existing Accounts'}
              </h4>
              <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
                {accounts.map(acc => (
                  <div key={acc.id} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-900/30 border border-slate-100/60 dark:border-slate-800/40 text-xs">
                    <div className="truncate">
                      <span className="font-semibold text-slate-950 dark:text-white block truncate">{acc.name}</span>
                      <span className="text-[10px] text-slate-450 block uppercase tracking-wider">
                        {acc.type === 'CREDIT_CARD' ? (t.es ? 'Crédito' : 'Credit') : 
                         acc.type === 'BANK' ? (t.es ? 'Banco' : 'Bank') : 
                         acc.type === 'CASH' ? (t.es ? 'Efectivo' : 'Cash') : (t.es ? 'Bolsillo' : 'Investment')} • {acc.currency}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAccount(acc.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-all flex-shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* COLUMNA 3: Registrar Categorías */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between">
          <form onSubmit={handleCreateCategory} className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Tag className="w-4.5 h-4.5 text-blue-500" />
              {t.es ? 'Crear Categoría' : 'Create Category'}
            </h3>

            {/* Nombre (Español) */}
            <div className="space-y-1">
              <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Nombre (Español)</label>
              <input
                type="text"
                required
                placeholder="Ej. Suscripciones"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Nombre (Inglés) */}
            <div className="space-y-1">
              <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Name (English)</label>
              <input
                type="text"
                required
                placeholder="e.g. Subscriptions"
                value={catNameEn}
                onChange={(e) => setCatNameEn(e.target.value)}
                className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Tipo de movimiento */}
            <div className="space-y-1">
              <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">{t.trType}</label>
              <select
                value={catType}
                onChange={(e) => setCatType(e.target.value as any)}
                className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="EXPENSE">{t.trExpense}</option>
                <option value="INCOME">{t.trIncome}</option>
              </select>
            </div>

            {/* Color y Ícono */}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">{t.es ? 'Color Visual' : 'Visual Color'}</label>
                <select
                  value={catColor}
                  onChange={(e) => setCatColor(e.target.value)}
                  className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-750 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="indigo">Indigo / Morado</option>
                  <option value="blue">Blue / Azul</option>
                  <option value="emerald">Emerald / Verde</option>
                  <option value="rose">Rose / Rojo</option>
                  <option value="amber">Amber / Naranja</option>
                  <option value="yellow">Yellow / Amarillo</option>
                  <option value="purple">Purple / Púrpura</option>
                  <option value="teal">Teal / Turquesa</option>
                  <option value="sky">Sky / Celeste</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">{t.es ? 'Ícono SVG' : 'SVG Icon'}</label>
                <select
                  value={catIcon}
                  onChange={(e) => setCatIcon(e.target.value)}
                  className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-750 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="Wallet">Wallet / Cartera</option>
                  <option value="Briefcase">Briefcase / Maletín</option>
                  <option value="TrendingUp">TrendingUp / Gráfico</option>
                  <option value="Percent">Percent / Porcentaje</option>
                  <option value="ShoppingBag">ShoppingBag / Compra</option>
                  <option value="Home">Home / Casa</option>
                  <option value="Lightbulb">Lightbulb / Foco</option>
                  <option value="Car">Car / Auto</option>
                  <option value="Tv">Tv / Entretenimiento</option>
                  <option value="Heart">Heart / Corazón</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={catSubmitting}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              {t.es ? 'Crear Categoría' : 'Create Category'}
            </button>
          </form>

          {/* Éxito Categoría */}
          {catSuccess && (
            <div className="mt-3 p-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-500 text-xs font-semibold flex items-center gap-1.5 animate-fade-in">
              <Check className="w-4 h-4" />
              {t.es ? 'Categoría creada con éxito' : 'Category created successfully'}
            </div>
          )}

          {/* Listado para eliminar categorías */}
          {categories.length > 0 && (
            <div className="mt-6 border-t border-slate-100 dark:border-slate-800/60 pt-4 space-y-2.5">
              <h4 className="text-xxs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">
                {t.es ? 'Categorías Existentes' : 'Existing Categories'}
              </h4>
              <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
                {categories.map(cat => (
                  <div key={cat.id} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-900/30 border border-slate-100/60 dark:border-slate-800/40 text-xs">
                    <div className="flex items-center gap-2 truncate">
                      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0 animate-pulse" style={{ backgroundColor: `var(--color-${cat.color}-500)` }} />
                      <span className="font-semibold text-slate-950 dark:text-white truncate">
                        {language === 'es' ? cat.name : (cat.nameEn || cat.name)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-all flex-shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
