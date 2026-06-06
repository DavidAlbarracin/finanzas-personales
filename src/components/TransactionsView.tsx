'use client';

import React, { useEffect, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Plus, 
  Trash2, 
  Search, 
  Calendar, 
  Filter, 
  X, 
  ArrowUpRight, 
  ArrowDownLeft, 
  ArrowLeftRight,
  Briefcase,
  TrendingUp,
  Percent,
  Wallet,
  Tag,
  Check
} from 'lucide-react';

export default function TransactionsView({ mode = 'ALL' }: { mode?: 'INCOME' | 'EXPENSE' | 'TRANSFER' | 'ALL' }) {
  const { accounts, categories, refreshData, language, t } = useApp();
  
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Estados para filtros
  const [filterType, setFilterType] = useState(mode !== 'ALL' ? mode : 'all');
  const [filterAccount, setFilterAccount] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');

  // Estados para nueva transacción
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'INCOME' | 'EXPENSE' | 'TRANSFER'>(mode !== 'ALL' ? mode : 'EXPENSE');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [currency, setCurrency] = useState('COP');
  const [exchangeRate, setExchangeRate] = useState('1.0');
  const [accountId, setAccountId] = useState('');
  const [targetAccountId, setTargetAccountId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Estados para Categoría Nueva y modal de gestión
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [catName, setCatName] = useState('');
  const [catNameEn, setCatNameEn] = useState('');
  const [catColor, setCatColor] = useState('indigo');
  const [catIcon, setCatIcon] = useState('Wallet');
  const [catSubmitting, setCatSubmitting] = useState(false);
  const [catSuccess, setCatSuccess] = useState(false);

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName || !catColor || !catIcon || mode === 'ALL' || mode === 'TRANSFER') return;

    setCatSubmitting(true);
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: catName,
          nameEn: catNameEn || catName,
          type: mode,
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

  useEffect(() => {
    setFilterType(mode !== 'ALL' ? mode : 'all');
    setType(mode !== 'ALL' ? mode : 'EXPENSE');
  }, [mode]);

  useEffect(() => {
    fetchTransactions();
  }, [filterType, filterAccount, filterCategory, filterStartDate, filterEndDate]);

  // Asegurar que haya cuentas y categorías seleccionadas por defecto al abrir el modal
  useEffect(() => {
    if (accounts.length > 0 && !accountId) {
      setAccountId(accounts[0].id);
      setTargetAccountId(accounts[1]?.id || accounts[0].id);
    }
    const filteredCats = categories.filter(c => c.type === (type === 'TRANSFER' ? 'EXPENSE' : type));
    if (filteredCats.length > 0) {
      setCategoryId(filteredCats[0].id);
    }
  }, [accounts, categories, isModalOpen, type]);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterType !== 'all') params.append('type', filterType);
      if (filterAccount !== 'all') params.append('accountId', filterAccount);
      if (filterCategory !== 'all') params.append('categoryId', filterCategory);
      if (filterStartDate) params.append('startDate', filterStartDate);
      if (filterEndDate) params.append('endDate', filterEndDate);
      params.append('t', Date.now().toString());

      const res = await fetch(`/api/transactions?${params.toString()}`);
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

  const handleCreateTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount || !accountId || (type === 'TRANSFER' && !targetAccountId)) {
      alert('Por favor completa todos los campos obligatorios');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description,
          amount: parseFloat(amount),
          type,
          date,
          currency,
          exchangeRate: currency === 'COP' ? 1.0 : parseFloat(exchangeRate),
          accountId,
          targetAccountId: type === 'TRANSFER' ? targetAccountId : null,
          categoryId: type !== 'TRANSFER' ? categoryId : null,
        }),
      });

      const data = await res.json();
      if (!data.error) {
        setIsModalOpen(false);
        // Limpiar formulario
        setDescription('');
        setAmount('');
        setDate(new Date().toISOString().split('T')[0]);
        setCurrency('COP');
        setExchangeRate('1.0');
        
        fetchTransactions();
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

  const formatCurrency = (val: number, curr: string = 'COP') => {
    return new Intl.NumberFormat(language === 'es' ? 'es-CO' : 'en-US', {
      style: 'currency',
      currency: curr,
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

  const activeCategories = categories.filter(c => c.type === (type === 'TRANSFER' ? 'EXPENSE' : type));
  const modeCategories = categories.filter(c => c.type === mode);

  const getHeaderTitle = () => {
    if (mode === 'INCOME') return language === 'es' ? 'Ingresos' : 'Income';
    if (mode === 'EXPENSE') return language === 'es' ? 'Gastos' : 'Expenses';
    if (mode === 'TRANSFER') return language === 'es' ? 'Transacciones (Transferencias)' : 'Transfers';
    return t.trTitle;
  };

  const getHeaderSubtitle = () => {
    if (mode === 'INCOME') return language === 'es' ? 'Control detallado e histórico de tus ingresos' : 'Detailed control and history of your income';
    if (mode === 'EXPENSE') return language === 'es' ? 'Control detallado e histórico de tus gastos' : 'Detailed control and history of your expenses';
    if (mode === 'TRANSFER') return language === 'es' ? 'Historial de movimientos y traspasos de dinero entre tus cuentas' : 'History of money movements and transfers between your accounts';
    return t.es ? 'Control detallado e histórico de tus movimientos' : 'Detailed control and history of your transactions';
  };

  const getAddBtnText = () => {
    if (mode === 'INCOME') return language === 'es' ? 'Agregar Ingreso' : 'Add Income';
    if (mode === 'EXPENSE') return language === 'es' ? 'Agregar Gasto' : 'Add Expense';
    if (mode === 'TRANSFER') return language === 'es' ? 'Nueva Transacción' : 'New Transfer';
    return t.trAdd;
  };

  const getModalTitle = () => {
    if (mode === 'INCOME') return language === 'es' ? 'Agregar Ingreso' : 'Add Income';
    if (mode === 'EXPENSE') return language === 'es' ? 'Agregar Gasto' : 'Add Expense';
    if (mode === 'TRANSFER') return language === 'es' ? 'Nueva Transacción (Transferencia entre cuentas)' : 'New Transfer';
    return t.trAdd;
  };

  const filterGridCols = mode === 'TRANSFER' 
    ? 'grid-cols-1 sm:grid-cols-3' 
    : mode === 'ALL' 
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5' 
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Cabecera y botón de acción */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{getHeaderTitle()}</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
            {getHeaderSubtitle()}
          </p>
        </div>
        
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {mode !== 'TRANSFER' && mode !== 'ALL' && (
            <button
              onClick={() => setIsCategoryModalOpen(true)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900/40 text-slate-705 dark:text-slate-200 font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-1.5"
            >
              <Tag className="w-4 h-4 text-blue-500" />
              {language === 'es' ? 'Gestionar Categorías' : 'Manage Categories'}
            </button>
          )}

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            {getAddBtnText()}
          </button>
        </div>
      </div>

      {/* Contenedor de Filtros */}
      <div className={`glass-panel p-4 rounded-2xl grid ${filterGridCols} gap-3 items-end`}>
        {/* Tipo */}
        {mode === 'ALL' && (
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{t.trType}</label>
            <select 
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="all">{t.trFilterAll}</option>
              <option value="INCOME">{t.trIncome}</option>
              <option value="EXPENSE">{t.trExpense}</option>
              <option value="TRANSFER">{t.trTransfer}</option>
            </select>
          </div>
        )}

        {/* Cuenta */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{mode === 'TRANSFER' ? (language === 'es' ? 'Cuenta de Origen' : 'Source Account') : t.trAccount}</label>
          <select 
            value={filterAccount}
            onChange={(e) => setFilterAccount(e.target.value)}
            className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="all">{t.dbAllAccounts}</option>
            {accounts.map(acc => (
              <option key={acc.id} value={acc.id}>{acc.name}</option>
            ))}
          </select>
        </div>

        {/* Categoría */}
        {mode !== 'TRANSFER' && (
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{t.trCategory}</label>
            <select 
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="all">{t.trFilterAll}</option>
              {categories
                .filter(cat => mode === 'ALL' || cat.type === mode)
                .map(cat => (
                  <option key={cat.id} value={cat.id}>
                    {language === 'es' ? cat.name : (cat.nameEn || cat.name)}
                  </option>
                ))}
            </select>
          </div>
        )}

        {/* Rango de Fechas */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{t.trDate} {t.es ? 'Inicio' : 'Start'}</label>
          <input 
            type="date"
            value={filterStartDate}
            onChange={(e) => setFilterStartDate(e.target.value)}
            className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{t.trDate} {t.es ? 'Fin' : 'End'}</label>
          <input 
            type="date"
            value={filterEndDate}
            onChange={(e) => setFilterEndDate(e.target.value)}
            className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Historial en Tabla */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="py-16 text-center text-sm text-slate-400">{t.es ? 'Cargando transacciones...' : 'Loading transactions...'}</div>
          ) : transactions.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-400">{t.dbNoRecentTransactions}</div>
          ) : (
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 text-xs font-semibold bg-slate-50/20 dark:bg-slate-900/10">
                  <th className="px-5 py-3.5">{t.trDescription}</th>
                  {mode !== 'TRANSFER' && <th className="px-5 py-3.5">{t.trCategory}</th>}
                  <th className="px-5 py-3.5">{mode === 'TRANSFER' ? (language === 'es' ? 'Cuentas' : 'Accounts') : t.trAccount}</th>
                  <th className="px-5 py-3.5">{t.trDate}</th>
                  <th className="px-5 py-3.5 text-right">{t.trAmount}</th>
                  <th className="px-5 py-3.5 w-12"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                {transactions.map((tr) => (
                  <tr key={tr.id} className="text-slate-800 dark:text-slate-200 hover:bg-slate-100/50 dark:hover:bg-slate-900/20 transition-colors group">
                    <td className="px-5 py-4 font-medium text-slate-950 dark:text-white truncate max-w-[200px] sm:max-w-xs">
                      {tr.description}
                    </td>
                    {mode !== 'TRANSFER' && (
                      <td className="px-5 py-4">
                        {tr.type === 'TRANSFER' ? (
                          <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 font-medium inline-flex items-center gap-1">
                            <ArrowLeftRight className="w-3.5 h-3.5" />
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
                    )}
                    <td className="px-5 py-4 text-xs text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-1">
                        <Wallet className="w-3.5 h-3.5 text-slate-400" />
                        <span className="font-semibold text-slate-650 dark:text-slate-300">{tr.account?.name}</span>
                        {tr.type === 'TRANSFER' && (
                          <>
                            <ArrowLeftRight className="w-3 h-3 text-slate-400 mx-0.5" />
                            <span className="font-semibold text-slate-650 dark:text-slate-300">{tr.targetAccount?.name}</span>
                          </>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-400 dark:text-slate-500 font-semibold">
                      {new Date(tr.date).toLocaleDateString(language === 'es' ? 'es-CO' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </td>
                    <td className="px-5 py-4 text-right font-bold text-base">
                      <span className={
                        tr.type === 'INCOME' ? 'text-emerald-500' :
                        tr.type === 'EXPENSE' ? 'text-rose-500' : 'text-slate-400'
                      }>
                        {tr.type === 'EXPENSE' && '-'}
                        {formatCurrency(tr.amount, tr.currency)}
                      </span>
                      {tr.currency !== 'COP' && (
                        <div className="text-3xs text-slate-400 dark:text-slate-500 font-normal mt-0.5">
                          ≈ {formatCurrency(tr.amount * tr.exchangeRate, 'COP')}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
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

      {/* Modal / Panel Flotante para agregar Transacción */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg glass-panel rounded-2xl overflow-hidden shadow-2xl animate-slide-up">
            
            {/* Cabecera Modal */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">{getModalTitle()}</h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Formulario */}
            <form onSubmit={handleCreateTransaction} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              
              {/* Tipo de Transacción (Selector Premium) */}
              {mode === 'ALL' && (
                <div className="grid grid-cols-3 gap-2">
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
                  <button
                    type="button"
                    onClick={() => setType('TRANSFER')}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1 ${
                      type === 'TRANSFER' 
                        ? 'bg-blue-500/10 border-blue-500 text-blue-500 shadow-sm' 
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900/50 text-slate-500'
                    }`}
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    {t.trTransfer}
                  </button>
                </div>
              )}

              {/* Descripción */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.trDescription}</label>
                <input
                  type="text"
                  required
                  placeholder={t.trPlaceholderDesc}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Monto y Moneda */}
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2 space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.trAmount}</label>
                  <input
                    type="number"
                    step="any"
                    required
                    placeholder="0"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.trCurrency}</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-bold"
                  >
                    <option value="COP">COP</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                  </select>
                </div>
              </div>

              {/* Tasa de cambio (si no es COP) */}
              {currency !== 'COP' && (
                <div className="space-y-1 animate-fade-in p-3 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40">
                  <label className="text-xs font-bold text-slate-450 text-blue-500 dark:text-blue-400 uppercase tracking-wider">{t.trExchangeRate}</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={exchangeRate}
                    onChange={(e) => setExchangeRate(e.target.value)}
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-bold"
                  />
                </div>
              )}

              {/* Cuenta Origen y Destino */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    {type === 'TRANSFER' ? t.trAccount : (t.es ? 'Cuenta' : 'Account')}
                  </label>
                  <select
                    value={accountId}
                    onChange={(e) => setAccountId(e.target.value)}
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    {accounts.map(acc => (
                      <option key={acc.id} value={acc.id}>{acc.name} ({acc.currency})</option>
                    ))}
                  </select>
                </div>

                {type === 'TRANSFER' && (
                  <div className="space-y-1 animate-fade-in">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.trTargetAccount}</label>
                    <select
                      value={targetAccountId}
                      onChange={(e) => setTargetAccountId(e.target.value)}
                      className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      {accounts.filter(a => a.id !== accountId).map(acc => (
                        <option key={acc.id} value={acc.id}>{acc.name} ({acc.currency})</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Categoría (solo si no es transferencia) */}
                {type !== 'TRANSFER' && (
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.trCategory}</label>
                    <select
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      {activeCategories.map(cat => (
                        <option key={cat.id} value={cat.id}>
                          {language === 'es' ? cat.name : (cat.nameEn || cat.name)}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Fecha */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.trDate}</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Botones de acción */}
              <div className="flex gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-350 text-xs font-semibold transition-all"
                >
                  {t.trCancel}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 disabled:cursor-not-allowed text-white text-xs font-bold transition-all shadow-md"
                >
                  {submitting ? (t.es ? 'Guardando...' : 'Saving...') : t.trSave}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal / Panel Flotante para Gestionar Categorías */}
      {isCategoryModalOpen && mode !== 'TRANSFER' && mode !== 'ALL' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-2xl glass-panel rounded-2xl overflow-hidden shadow-2xl animate-slide-up grid grid-cols-1 md:grid-cols-2 animate-fade-in">
            
            {/* Columna Izquierda: Formulario de Creación */}
            <div className="p-6 border-b md:border-b-0 md:border-r border-slate-100 dark:border-slate-800 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Tag className="w-4.5 h-4.5 text-blue-500" />
                  {language === 'es' ? 'Crear Categoría' : 'Create Category'}
                </h2>
              </div>

              <form onSubmit={handleCreateCategory} className="space-y-3">
                {/* Nombre (Español) */}
                <div className="space-y-1">
                  <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Nombre (Español)</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Suscripciones"
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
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
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                {/* Color y Ícono */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">{t.es ? 'Color Visual' : 'Visual Color'}</label>
                    <select
                      value={catColor}
                      onChange={(e) => setCatColor(e.target.value)}
                      className="w-full text-sm px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-750 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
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
                      className="w-full text-sm px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-750 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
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
                  className="w-full mt-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  {language === 'es' ? 'Crear Categoría' : 'Create Category'}
                </button>
              </form>

              {catSuccess && (
                <div className="p-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-500 text-xs font-semibold flex items-center gap-1.5 animate-fade-in">
                  <Check className="w-4 h-4" />
                  {t.es ? 'Categoría creada con éxito' : 'Category created successfully'}
                </div>
              )}
            </div>

            {/* Columna Derecha: Categorías Existentes */}
            <div className="p-6 flex flex-col justify-between max-h-[75vh] md:max-h-none overflow-y-auto">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {language === 'es' ? 'Categorías Existentes' : 'Existing Categories'}
                </h3>
                <button 
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-4 flex-1 overflow-y-auto max-h-60 space-y-2 pr-1">
                {modeCategories.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400">
                    {language === 'es' ? 'No hay categorías de este tipo' : 'No categories of this type'}
                  </div>
                ) : (
                  modeCategories.map(cat => (
                    <div key={cat.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-100/60 dark:border-slate-800/40 text-xs">
                      <div className="flex items-center gap-2.5 truncate">
                        <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: `var(--color-${cat.color}-500)` }} />
                        <span className="font-semibold text-slate-900 dark:text-white truncate">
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
                  ))
                )}
              </div>

              <div className="hidden md:flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-350 text-xs font-semibold transition-all"
                >
                  {t.trCancel}
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
