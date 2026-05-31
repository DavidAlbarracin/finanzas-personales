'use client';

import React, { useEffect, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Briefcase, 
  TrendingUp, 
  TrendingDown, 
  Percent, 
  ArrowUpRight, 
  ArrowDownLeft, 
  ArrowLeftRight,
  Plus, 
  Trash2,
  Calendar,
  Wallet
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line
} from 'recharts';

export default function DashboardView({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const { accounts, categories, refreshData, language, t } = useApp();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAccount, setSelectedAccount] = useState<string>('all');
  const [mounted, setMounted] = useState(false);
  
  // Custom states to switch chart layouts dynamically
  const [flowChartType, setFlowChartType] = useState<'bar' | 'line'>('bar');
  const [categoryChartType, setCategoryChartType] = useState<'donut' | 'bar'>('donut');

  // Evitar errores de hidratación de Recharts en SSR
  useEffect(() => {
    setMounted(true);
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await fetch('/api/transactions?t=' + Date.now());
      const data = await res.json();
      if (!data.error) {
        setTransactions(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    if (confirm(t.trDeleteConfirm)) {
      try {
        const res = await fetch(`/api/transactions/${id}`, {
          method: 'DELETE',
        });
        const data = await res.json();
        if (data.success) {
          fetchTransactions();
          refreshData();
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  // 1. Filtrar transacciones según la cuenta seleccionada
  const filteredTransactions = transactions.filter(tr => 
    selectedAccount === 'all' || tr.accountId === selectedAccount || tr.targetAccountId === selectedAccount
  );

  // 2. Cálculos financieros (Moneda base: COP)
  const copToUsdRate = 4000; // Tasa de conversión fija para el balance general consolidado
  
  const getAmountInCop = (amount: number, currency: string, rate: number) => {
    if (currency === 'COP') return amount;
    if (currency === 'USD') return amount * (rate || copToUsdRate);
    return amount;
  };

  // Saldo Total consolidado
  const totalBalanceCop = accounts.reduce((sum, acc) => {
    return sum + getAmountInCop(acc.balance, acc.currency, copToUsdRate);
  }, 0);

  // Filtrar transacciones del mes actual para Ingresos y Gastos
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  const thisMonthTransactions = filteredTransactions.filter(tr => {
    const d = new Date(tr.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const monthlyIncomeCop = thisMonthTransactions
    .filter(tr => tr.type === 'INCOME')
    .reduce((sum, tr) => sum + getAmountInCop(tr.amount, tr.currency, tr.exchangeRate), 0);

  const monthlyExpenseCop = thisMonthTransactions
    .filter(tr => tr.type === 'EXPENSE')
    .reduce((sum, tr) => sum + getAmountInCop(tr.amount, tr.currency, tr.exchangeRate), 0);

  const netSavingsCop = monthlyIncomeCop - monthlyExpenseCop;

  // CDTs activos
  const [activeCdtsCount, setActiveCdtsCount] = useState(0);
  const [totalCdtPrincipal, setTotalCdtPrincipal] = useState(0);

  useEffect(() => {
    fetch('/api/cdts?t=' + Date.now())
      .then(res => res.json())
      .then(data => {
        if (!data.error) {
          const active = data.filter((c: any) => c.status === 'ACTIVE');
          setActiveCdtsCount(active.length);
          setTotalCdtPrincipal(active.reduce((sum: number, c: any) => sum + c.principal, 0));
        }
      });
  }, [accounts]);

  // Formateadores de moneda
  const formatCurrency = (val: number, currency: string = 'COP') => {
    return new Intl.NumberFormat(language === 'es' ? 'es-CO' : 'en-US', {
      style: 'currency',
      currency: currency,
      maximumFractionDigits: 0,
    }).format(val);
  };

  // 3. Preparar datos para Gráficos
  // Gráfico de Barras: Ingresos vs Gastos
  const barChartData = [
    {
      name: language === 'es' ? 'Este Mes' : 'This Month',
      [t.dbMonthlyIncome]: monthlyIncomeCop,
      [t.dbMonthlyExpense]: monthlyExpenseCop,
    }
  ];

  // Gráfico de Dona: Gastos por Categoría
  const expensesByCategory: { [key: string]: { name: string; value: number; color: string } } = {};
  
  thisMonthTransactions
    .filter(tr => tr.type === 'EXPENSE')
    .forEach(tr => {
      const catName = language === 'es' ? (tr.category?.name || t.trNoCategory) : (tr.category?.nameEn || tr.category?.name || t.trNoCategory);
      const val = getAmountInCop(tr.amount, tr.currency, tr.exchangeRate);
      
      if (expensesByCategory[catName]) {
        expensesByCategory[catName].value += val;
      } else {
        // Mapeo de colores semánticos de Tailwind
        const colors: { [key: string]: string } = {
          amber: '#f59e0b',
          blue: '#3b82f6',
          yellow: '#eab308',
          indigo: '#6366f1',
          purple: '#a855f7',
          rose: '#f43f5e',
          emerald: '#10b981',
          teal: '#14b8a6',
          sky: '#0ea5e9',
          slate: '#64748b'
        };
        
        expensesByCategory[catName] = {
          name: catName,
          value: val,
          color: colors[tr.category?.color || 'slate'] || '#64748b',
        };
      }
    });

  const pieChartData = Object.values(expensesByCategory);

  const getIcon = (iconName: string) => {
    // Retornar ícono correspondiente
    const map: { [key: string]: React.ReactNode } = {
      Briefcase: <Briefcase className="w-4 h-4 text-emerald-500" />,
      TrendingUp: <TrendingUp className="w-4 h-4 text-teal-500" />,
      Percent: <Percent className="w-4 h-4 text-cyan-500" />,
      ShoppingBag: <TrendingDown className="w-4 h-4 text-amber-500" />,
      Home: <TrendingDown className="w-4 h-4 text-blue-500" />,
      Lightbulb: <TrendingDown className="w-4 h-4 text-yellow-500" />,
      Car: <TrendingDown className="w-4 h-4 text-indigo-500" />,
      Tv: <TrendingDown className="w-4 h-4 text-purple-500" />,
      Heart: <TrendingDown className="w-4 h-4 text-rose-500" />,
    };
    return map[iconName] || <Wallet className="w-4 h-4 text-slate-500" />;
  };

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Cabecera del Dashboard */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{t.dbTitle}</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">{t.tagline}</p>
        </div>
        
        {/* Selector de cuenta para filtrar */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t.dbSelectAccount}:</span>
          <select 
            value={selectedAccount}
            onChange={(e) => setSelectedAccount(e.target.value)}
            className="text-sm px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="all">{t.dbAllAccounts}</option>
            {accounts.map(acc => (
              <option key={acc.id} value={acc.id}>{acc.name} ({acc.currency})</option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid de Tarjetas Principales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Tarjeta 1: Saldo Consolidado */}
        <div className="glass-card p-5 rounded-2xl flex flex-col justify-between relative overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">{t.dbTotalBalance}</span>
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <Wallet className="w-4 h-4 text-blue-500" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white leading-none">
              {formatCurrency(totalBalanceCop, 'COP')}
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              ≈ {formatCurrency(totalBalanceCop / copToUsdRate, 'USD')}
            </p>
          </div>
        </div>

        {/* Tarjeta 2: Ingresos del Mes */}
        <div className="glass-card p-5 rounded-2xl flex flex-col justify-between relative overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">{t.dbMonthlyIncome}</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <ArrowDownLeft className="w-4 h-4 text-emerald-500" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 leading-none">
              {formatCurrency(monthlyIncomeCop, 'COP')}
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              {t.es ? 'Registrados este mes' : 'Recorded this month'}
            </p>
          </div>
        </div>

        {/* Tarjeta 3: Gastos del Mes */}
        <div className="glass-card p-5 rounded-2xl flex flex-col justify-between relative overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">{t.dbMonthlyExpense}</span>
            <div className="w-8 h-8 rounded-xl bg-rose-500/10 flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4 text-rose-500" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-rose-600 dark:text-rose-400 leading-none">
              {formatCurrency(monthlyExpenseCop, 'COP')}
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              {t.es ? 'Salidas totales de dinero' : 'Total money outflows'}
            </p>
          </div>
        </div>

        {/* Tarjeta 4: CDT Activos */}
        <div className="glass-card p-5 rounded-2xl flex flex-col justify-between relative overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">{t.dbActiveCDTs}</span>
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 flex items-center justify-center">
              <Percent className="w-4 h-4 text-cyan-500" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white leading-none">
              {activeCdtsCount}
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 truncate">
              {formatCurrency(totalCdtPrincipal, 'COP')} {t.es ? 'invertido' : 'invested'}
            </p>
          </div>
        </div>
      </div>

      {/* Sección de Gráficos (Solo renderizar en cliente) */}
      {mounted && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Gráfico de Barras/Líneas: Comparativo Flujo Caja */}
          <div className="glass-panel p-5 rounded-2xl lg:col-span-2 flex flex-col justify-between">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">{t.dbIncomeVsExpense}</h3>
              <div className="flex gap-1 bg-slate-100 dark:bg-slate-900/60 p-1 rounded-xl border border-slate-200/40 dark:border-slate-800/40">
                <button 
                  onClick={() => setFlowChartType('bar')}
                  className={`px-3 py-1 text-2xs font-extrabold rounded-lg transition-all ${flowChartType === 'bar' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-950 dark:hover:text-white'}`}
                >
                  {t.es ? 'Barras' : 'Bars'}
                </button>
                <button 
                  onClick={() => setFlowChartType('line')}
                  className={`px-3 py-1 text-2xs font-extrabold rounded-lg transition-all ${flowChartType === 'line' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-950 dark:hover:text-white'}`}
                >
                  {t.es ? 'Líneas' : 'Lines'}
                </button>
              </div>
            </div>
            
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {flowChartType === 'bar' ? (
                  <BarChart data={barChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} />
                    <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} />
                    <YAxis tickFormatter={(v) => `$${v / 1e6}M`} tick={{ fill: '#64748b', fontSize: 12 }} />
                    <Tooltip 
                      formatter={(value: any) => formatCurrency(value as number, 'COP')}
                      contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: '1px solid #1e293b', borderRadius: '12px' }}
                      labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                    />
                    <Legend />
                    <Bar dataKey={t.dbMonthlyIncome} fill="#10b981" radius={[8, 8, 0, 0]} />
                    <Bar dataKey={t.dbMonthlyExpense} fill="#f43f5e" radius={[8, 8, 0, 0]} />
                  </BarChart>
                ) : (
                  <LineChart data={barChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} />
                    <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} />
                    <YAxis tickFormatter={(v) => `$${v / 1e6}M`} tick={{ fill: '#64748b', fontSize: 12 }} />
                    <Tooltip 
                      formatter={(value: any) => formatCurrency(value as number, 'COP')}
                      contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: '1px solid #1e293b', borderRadius: '12px' }}
                      labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey={t.dbMonthlyIncome} stroke="#10b981" strokeWidth={3} activeDot={{ r: 6 }} />
                    <Line type="monotone" dataKey={t.dbMonthlyExpense} stroke="#f43f5e" strokeWidth={3} activeDot={{ r: 6 }} />
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* Gráfico de Torta/Barras: Distribución Gastos */}
          <div className="glass-panel p-5 rounded-2xl flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">{t.dbExpByCategory}</h3>
              <div className="flex gap-1 bg-slate-100 dark:bg-slate-900/60 p-1 rounded-xl border border-slate-200/40 dark:border-slate-800/40">
                <button 
                  onClick={() => setCategoryChartType('donut')}
                  className={`px-3 py-1 text-2xs font-extrabold rounded-lg transition-all ${categoryChartType === 'donut' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-950 dark:hover:text-white'}`}
                >
                  {t.es ? 'Dona' : 'Donut'}
                </button>
                <button 
                  onClick={() => setCategoryChartType('bar')}
                  className={`px-3 py-1 text-2xs font-extrabold rounded-lg transition-all ${categoryChartType === 'bar' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-950 dark:hover:text-white'}`}
                >
                  {t.es ? 'Barras' : 'Bars'}
                </button>
              </div>
            </div>
            
            <div className="h-48 w-full relative flex items-center justify-center">
              {pieChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  {categoryChartType === 'donut' ? (
                    <PieChart>
                      <Pie
                        data={pieChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {pieChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value: any) => formatCurrency(value as number, 'COP')}
                        contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: '1px solid #1e293b', borderRadius: '12px' }}
                      />
                    </PieChart>
                  ) : (
                    <BarChart data={pieChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} />
                      <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} />
                      <YAxis tickFormatter={(v) => `$${v / 1000}K`} tick={{ fill: '#64748b', fontSize: 10 }} />
                      <Tooltip 
                        formatter={(value: any) => formatCurrency(value as number, 'COP')}
                        contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: '1px solid #1e293b', borderRadius: '12px' }}
                      />
                      <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                        {pieChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  )}
                </ResponsiveContainer>
              ) : (
                <div className="text-center text-xs text-slate-400 dark:text-slate-500">
                  {t.dbNoTransactions}
                </div>
              )}
            </div>
            
            {/* Leyenda del gráfico */}
            <div className="mt-4 flex-1 overflow-y-auto max-h-[100px] text-xs space-y-1.5 pr-1">
              {pieChartData.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                    <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: item.color }} />
                    <span className="truncate max-w-[120px]">{item.name}</span>
                  </div>
                  <span className="font-semibold text-slate-950 dark:text-white">{formatCurrency(item.value, 'COP')}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Transacciones Recientes e Información de Cuentas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tabla de Transacciones Recientes */}
        <div className="glass-panel p-5 rounded-2xl lg:col-span-2 flex flex-col justify-between">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">{t.dbRecentTrans}</h3>
            <button 
              onClick={() => onNavigate('transactions')}
              className="text-xs text-blue-500 hover:text-blue-400 font-medium transition-colors"
            >
              {t.es ? 'Ver todas' : 'View all'}
            </button>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="py-12 text-center text-sm text-slate-400">{t.es ? 'Cargando transacciones...' : 'Loading transactions...'}</div>
            ) : filteredTransactions.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-400">{t.dbNoRecentTransactions}</div>
            ) : (
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800/60 text-slate-400 text-xs font-semibold">
                    <th className="py-2.5">{t.trDescription}</th>
                    <th className="py-2.5">{t.trCategory}</th>
                    <th className="py-2.5">{t.trDate}</th>
                    <th className="py-2.5 text-right">{t.trAmount}</th>
                    <th className="py-2.5 text-right w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                  {filteredTransactions.slice(0, 5).map((tr) => (
                    <tr key={tr.id} className="text-slate-800 dark:text-slate-200 hover:bg-slate-100/50 dark:hover:bg-slate-900/20 transition-colors group">
                      <td className="py-3">
                        <div className="font-medium text-slate-950 dark:text-white truncate max-w-[160px] sm:max-w-xs">{tr.description}</div>
                        <div className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1 mt-0.5">
                          <Wallet className="w-3 h-3" /> {tr.account?.name}
                          {tr.type === 'TRANSFER' && (
                            <>
                              <ArrowLeftRight className="w-3 h-3 mx-0.5" />
                              {tr.targetAccount?.name}
                            </>
                          )}
                        </div>
                      </td>
                      <td className="py-3">
                        {tr.type === 'TRANSFER' ? (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 font-medium">
                            {t.trTransfer}
                          </span>
                        ) : (
                          <span className="text-xs px-2.5 py-0.5 rounded-full font-medium inline-flex items-center gap-1"
                                style={{
                                  backgroundColor: `var(--color-${tr.category?.color}-500)`,
                                  color: '#fff'
                                }}>
                            {getIcon(tr.category?.icon)}
                            {language === 'es' ? tr.category?.name : (tr.category?.nameEn || tr.category?.name)}
                          </span>
                        )}
                      </td>
                      <td className="py-3 text-xs text-slate-400 dark:text-slate-500 font-medium">
                        {new Date(tr.date).toLocaleDateString(language === 'es' ? 'es-CO' : 'en-US', { day: 'numeric', month: 'short' })}
                      </td>
                      <td className="py-3 text-right font-semibold">
                        <span className={
                          tr.type === 'INCOME' ? 'text-emerald-500' :
                          tr.type === 'EXPENSE' ? 'text-rose-500' : 'text-slate-400'
                        }>
                          {tr.type === 'EXPENSE' && '-'}
                          {formatCurrency(tr.amount, tr.currency)}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => handleDeleteTransaction(tr.id)}
                          className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-500 transition-all p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Listado de cuentas y saldos */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
              {t.es ? 'Mis Cuentas' : 'My Accounts'}
            </h3>
            
            <div className="space-y-3">
              {accounts.map((acc) => (
                <div key={acc.id} className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/30 flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-950 dark:text-white">{acc.name}</h4>
                    <span className="text-xxs px-2 py-0.5 rounded-full bg-slate-200/60 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase mt-1 inline-block">
                      {acc.type === 'CREDIT_CARD' ? (t.es ? 'Tarjeta de Crédito' : 'Credit Card') : 
                       acc.type === 'BANK' ? (t.es ? 'Banco' : 'Bank') : 
                       acc.type === 'CASH' ? (t.es ? 'Efectivo' : 'Cash') : (t.es ? 'CDTs' : 'Investment')}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className={`text-base font-bold ${acc.balance < 0 ? 'text-rose-500' : 'text-slate-950 dark:text-white'}`}>
                      {formatCurrency(acc.balance, acc.currency)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => onNavigate('settings')}
            className="w-full mt-4 py-2.5 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-500 hover:text-blue-500 hover:border-blue-500 font-semibold transition-all flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            {t.es ? 'Agregar Cuenta' : 'Add Account'}
          </button>
        </div>
      </div>
    </div>
  );
}
