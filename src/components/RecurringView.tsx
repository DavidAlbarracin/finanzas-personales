'use client';

import React, { useEffect, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Plus, Calendar, Clock, Trash2, ArrowUpRight, ArrowDownLeft, Briefcase, TrendingUp, Percent, Wallet, Sparkles } from 'lucide-react';

export default function RecurringView() {
  const { accounts, categories, refreshData, language, t } = useApp();
  
  const [recurring, setRecurring] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Formulario
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'INCOME' | 'EXPENSE'>('EXPENSE');
  const [frequency, setFrequency] = useState<'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY'>('MONTHLY');
  const [nextDueDate, setNextDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [accountId, setAccountId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchRecurring();
    if (accounts.length > 0) {
      setAccountId(accounts[0].id);
    }
    const filteredCats = categories.filter(c => c.type === type);
    if (filteredCats.length > 0) {
      setCategoryId(filteredCats[0].id);
    }
  }, [accounts, categories, type]);

  const fetchRecurring = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/recurring?t=' + Date.now());
      const data = await res.json();
      if (!data.error) {
        setRecurring(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRecurring = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount || !accountId || !nextDueDate) {
      alert('Por favor completa todos los campos obligatorios');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/recurring', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description,
          amount: parseFloat(amount),
          type,
          frequency,
          nextDueDate,
          currency: 'COP', // Por simplicidad, programados por defecto en COP
          accountId,
          categoryId: categoryId || null,
        }),
      });

      const data = await res.json();
      if (!data.error) {
        setDescription('');
        setAmount('');
        setNextDueDate(new Date().toISOString().split('T')[0]);
        
        fetchRecurring();
        refreshData();
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRecurring = async (id: string) => {
    if (confirm(t.trDeleteConfirm)) {
      try {
        const res = await fetch(`/api/recurring?id=${id}`, {
          method: 'DELETE',
        });
        const data = await res.json();
        if (data.success) {
          fetchRecurring();
          refreshData();
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat(language === 'es' ? 'es-CO' : 'en-US', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const getIcon = (iconName: string) => {
    const map: { [key: string]: React.ReactNode } = {
      Briefcase: <Briefcase className="w-4 h-4 text-emerald-500" />,
      TrendingUp: <TrendingUp className="w-4 h-4 text-teal-500" />,
      Percent: <Percent className="w-4 h-4 text-cyan-500" />,
      ShoppingBag: <ArrowDownLeft className="w-4 h-4 text-amber-500" />,
      Home: <ArrowDownLeft className="w-4 h-4 text-blue-500" />,
      Lightbulb: <ArrowDownLeft className="w-4 h-4 text-yellow-500" />,
      Car: <ArrowDownLeft className="w-4 h-4 text-indigo-500" />,
      Tv: <ArrowDownLeft className="w-4 h-4 text-purple-500" />,
      Heart: <ArrowDownLeft className="w-4 h-4 text-rose-500" />,
    };
    return map[iconName] || <Wallet className="w-4 h-4 text-slate-500" />;
  };

  const activeCategories = categories.filter(c => c.type === type);

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Cabecera */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{t.rcTitle}</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">{t.rcSubtitle}</p>
      </div>

      {/* Grid: Formulario y Listado */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Formulario */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between">
          <form onSubmit={handleCreateRecurring} className="space-y-3.5">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Clock className="w-5 h-5 text-blue-500" />
              {t.rcAdd}
            </h3>

            {/* Selector de Tipo */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setType('EXPENSE')}
                className={`py-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1 ${
                  type === 'EXPENSE' 
                    ? 'bg-rose-500/10 border-rose-500 text-rose-500 shadow-sm' 
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900/50 text-slate-500'
                }`}
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
                {t.trExpense}
              </button>
              <button
                type="button"
                onClick={() => setType('INCOME')}
                className={`py-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1 ${
                  type === 'INCOME' 
                    ? 'bg-emerald-500/10 border-emerald-500 text-emerald-500 shadow-sm' 
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900/50 text-slate-500'
                }`}
              >
                <ArrowDownLeft className="w-3.5 h-3.5" />
                {t.trIncome}
              </button>
            </div>

            {/* Descripción */}
            <div className="space-y-1">
              <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">{t.trDescription}</label>
              <input
                type="text"
                required
                placeholder="Ej. Suscripción Netflix, Pago Arriendo..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Monto */}
            <div className="space-y-1">
              <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">{t.trAmount} COP</label>
              <input
                type="number"
                required
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-bold"
              />
            </div>

            {/* Frecuencia */}
            <div className="space-y-1">
              <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">{t.rcFrequency}</label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as any)}
                className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="DAILY">{t.rcDaily}</option>
                <option value="WEEKLY">{t.rcWeekly}</option>
                <option value="MONTHLY">{t.rcMonthly}</option>
                <option value="YEARLY">{t.rcYearly}</option>
              </select>
            </div>

            {/* Próxima Fecha */}
            <div className="space-y-1">
              <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">{t.rcNextDate}</label>
              <input
                type="date"
                required
                value={nextDueDate}
                onChange={(e) => setNextDueDate(e.target.value)}
                className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Cuenta */}
            <div className="space-y-1">
              <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">{t.trAccount}</label>
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.id}>{acc.name} ({acc.currency})</option>
                ))}
              </select>
            </div>

            {/* Categoría */}
            <div className="space-y-1">
              <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">{t.trCategory}</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                {activeCategories.map(cat => (
                  <option key={cat.id} value={cat.id}>
                    {language === 'es' ? cat.name : (cat.nameEn || cat.name)}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              {t.rcAdd}
            </button>
          </form>
        </div>

        {/* Listado de recurrentes */}
        <div className="glass-panel p-5 rounded-2xl lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t.es ? 'Planificaciones Programadas' : 'Scheduled Transactions'}
            </h3>
            
            <div className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-500 font-bold border border-emerald-500/20 flex items-center gap-1">
              <Sparkles className="w-3 h-3 animate-spin" />
              {t.es ? 'Automático' : 'Automated'}
            </div>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-slate-400">{t.es ? 'Cargando planificaciones...' : 'Loading schedules...'}</div>
          ) : recurring.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">{t.rcNoRecurring}</div>
          ) : (
            <div className="space-y-3.5 max-h-[450px] overflow-y-auto pr-1">
              {recurring.map((rec) => {
                const nextDate = new Date(rec.nextDueDate);
                const freqMap: { [key: string]: string } = {
                  DAILY: t.rcDaily,
                  WEEKLY: t.rcWeekly,
                  MONTHLY: t.rcMonthly,
                  YEARLY: t.rcYearly,
                };

                return (
                  <div key={rec.id} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-900/10 flex items-center justify-between group">
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-slate-950 dark:text-white">{rec.description}</h4>
                      
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-3xs text-slate-400 dark:text-slate-500 font-medium">
                        <span className="px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-bold">
                          {freqMap[rec.frequency]}
                        </span>
                        
                        <span className="flex items-center gap-0.5">
                          <Wallet className="w-3 h-3" /> {rec.account?.name}
                        </span>

                        {rec.category && (
                          <span className="flex items-center gap-0.5">
                            {getIcon(rec.category.icon)}
                            {language === 'es' ? rec.category.name : (rec.category.nameEn || rec.category.name)}
                          </span>
                        )}
                      </div>

                      <div className="text-[10px] text-slate-400 font-semibold flex items-center gap-1 mt-1">
                        <Calendar className="w-3.5 h-3.5 text-blue-500" />
                        {t.rcNextDate}: {nextDate.toLocaleDateString(language === 'es' ? 'es-CO' : 'en-US')}
                      </div>
                    </div>

                    <div className="text-right flex items-center gap-3">
                      <div>
                        <span className={`text-base font-extrabold block ${rec.type === 'EXPENSE' ? 'text-rose-500' : 'text-emerald-500'}`}>
                          {rec.type === 'EXPENSE' && '-'}
                          {formatCurrency(rec.amount)}
                        </span>
                      </div>
                      
                      <button
                        onClick={() => handleDeleteRecurring(rec.id)}
                        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-500 transition-all p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
