'use client';

import React, { useEffect, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Plus, Check, Percent, PiggyBank, DollarSign } from 'lucide-react';

export interface Budget {
  id: string;
  limitAmount: number;
  month: number;
  year: number;
  categoryId: string;
  category: {
    id: string;
    name: string;
    nameEn: string | null;
    color: string;
    icon: string;
  };
}

export default function BudgetsView() {
  const { categories, refreshData, language, t } = useApp();
  
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Rango de mes y año
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [year, setYear] = useState(today.getFullYear());

  // Formulario de presupuesto
  const [categoryId, setCategoryId] = useState('');
  const [limitAmount, setLimitAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  useEffect(() => {
    fetchBudgetsAndTransactions();
  }, [month, year]);

  useEffect(() => {
    const expenseCats = categories.filter(c => c.type === 'EXPENSE');
    if (expenseCats.length > 0 && !categoryId) {
      setCategoryId(expenseCats[0].id);
    }
  }, [categories, categoryId]);

  const fetchBudgetsAndTransactions = async () => {
    setLoading(true);
    try {
      const [budRes, transRes] = await Promise.all([
        fetch(`/api/budgets?month=${month}&year=${year}&t=` + Date.now()),
        fetch('/api/transactions?t=' + Date.now()),
      ]);
      const budData = await budRes.json();
      const transData = await transRes.json();

      if (!budData.error) setBudgets(budData);
      if (!transData.error) setTransactions(transData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSetBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryId || !limitAmount) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/budgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoryId,
          limitAmount: parseFloat(limitAmount),
          month,
          year,
        }),
      });

      const data = await res.json();
      if (!data.error) {
        setLimitAmount('');
        setSuccessMsg(true);
        setTimeout(() => setSuccessMsg(false), 3000);
        fetchBudgetsAndTransactions();
        refreshData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat(language === 'es' ? 'es-CO' : 'en-US', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(val);
  };

  // Calcular el gasto por categoría para el mes seleccionado
  const getSpentForCategory = (catId: string) => {
    const copToUsdRate = 4000;
    
    return transactions
      .filter(tr => {
        const d = new Date(tr.date);
        return (
          tr.type === 'EXPENSE' &&
          tr.categoryId === catId &&
          d.getMonth() + 1 === month &&
          d.getFullYear() === year
        );
      })
      .reduce((sum, tr) => {
        const amt = tr.currency === 'COP' ? tr.amount : tr.amount * (tr.exchangeRate || copToUsdRate);
        return sum + amt;
      }, 0);
  };

  const expenseCategories = categories.filter(c => c.type === 'EXPENSE');

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Cabecera */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{t.bgTitle}</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">{t.bgSubtitle}</p>
      </div>

      {/* Selectores de Período y Formulario */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Formulario para establecer presupuestos */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between">
          <form onSubmit={handleSetBudget} className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <PiggyBank className="w-5 h-5 text-blue-500" />
              {t.bgAdd}
            </h3>

            {/* Selector de período */}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">{t.es ? 'Mes' : 'Month'}</label>
                <select
                  value={month}
                  onChange={(e) => setMonth(parseInt(e.target.value))}
                  className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                    <option key={m} value={m}>
                      {new Date(2026, m - 1).toLocaleDateString(language === 'es' ? 'es-CO' : 'en-US', { month: 'long' })}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">{t.es ? 'Año' : 'Year'}</label>
                <select
                  value={year}
                  onChange={(e) => setYear(parseInt(e.target.value))}
                  className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  {[2025, 2026, 2027].map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Categoría */}
            <div className="space-y-1">
              <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">{t.trCategory}</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                {expenseCategories.map(cat => (
                  <option key={cat.id} value={cat.id}>
                    {language === 'es' ? cat.name : (cat.nameEn || cat.name)}
                  </option>
                ))}
              </select>
            </div>

            {/* Límite */}
            <div className="space-y-1">
              <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">{t.bgLimit}</label>
              <input
                type="number"
                required
                placeholder="Ej. 500000"
                value={limitAmount}
                onChange={(e) => setLimitAmount(e.target.value)}
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-bold"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              {t.es ? 'Guardar Límite' : 'Save Limit'}
            </button>
          </form>

          {/* Mensaje de Éxito */}
          {successMsg && (
            <div className="mt-3 p-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-500 text-xs font-semibold flex items-center gap-1.5 animate-fade-in">
              <Check className="w-4 h-4" />
              {t.bgSaveSuccess}!
            </div>
          )}
        </div>

        {/* Listado de presupuestos y sus progresos */}
        <div className="glass-panel p-5 rounded-2xl lg:col-span-2 space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {t.es ? 'Estado de Presupuestos' : 'Budgets Status'} - {new Date(year, month - 1).toLocaleDateString(language === 'es' ? 'es-CO' : 'en-US', { month: 'long', year: 'numeric' })}
          </h3>

          {loading ? (
            <div className="py-12 text-center text-sm text-slate-400">{t.es ? 'Cargando presupuestos...' : 'Loading budgets...'}</div>
          ) : budgets.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">{t.bgNoBudgets}</div>
          ) : (
            <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
              {budgets.map((b) => {
                const spent = getSpentForCategory(b.categoryId);
                const percent = Math.min(Math.round((spent / b.limitAmount) * 100), 100);
                const remaining = b.limitAmount - spent;
                
                // Color semántico según el progreso
                const isOver = spent > b.limitAmount;
                const progressColor = 
                  spent >= b.limitAmount ? 'bg-rose-500' :
                  spent >= b.limitAmount * 0.75 ? 'bg-amber-500' : 'bg-emerald-500';

                return (
                  <div key={b.id} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-900/10 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-sm font-bold text-slate-950 dark:text-white">
                          {language === 'es' ? b.category?.name : (b.category?.nameEn || b.category?.name)}
                        </h4>
                        <span className="text-xxs font-semibold text-slate-400 dark:text-slate-500">
                          {t.bgLimit}: {formatCurrency(b.limitAmount)}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className={`text-sm font-bold block ${isOver ? 'text-rose-500 animate-pulse' : 'text-slate-950 dark:text-white'}`}>
                          {formatCurrency(spent)}
                        </span>
                        <span className="text-xxs text-slate-400 dark:text-slate-500 font-medium">
                          {isOver ? t.bgOverBudget : `${t.bgRemaining}: ${formatCurrency(remaining)}`}
                        </span>
                      </div>
                    </div>

                    {/* Barra de progreso */}
                    <div className="space-y-1">
                      <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-850 overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${progressColor}`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-2xs font-semibold text-slate-400 dark:text-slate-500">
                        <span>{t.bgProgress}</span>
                        <span>{percent}%</span>
                      </div>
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
