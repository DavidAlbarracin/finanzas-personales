'use client';

import React, { useEffect, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Percent, TrendingUp, Calendar, AlertCircle, Plus, Trash2, ArrowUpRight, DollarSign, Wallet } from 'lucide-react';

export default function CDTsView() {
  const { accounts, refreshData, language, t } = useApp();
  
  const [cdts, setCdts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Estados del Simulador / Formulario
  const [name, setName] = useState('');
  const [bank, setBank] = useState('');
  const [principal, setPrincipal] = useState('');
  const [rate, setRate] = useState('');
  const [termDays, setTermDays] = useState('90');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [taxRate, setTaxRate] = useState('4.0');
  const [sourceAccountId, setSourceAccountId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Estados del resultado simulado interactivo
  const [simMaturityDate, setSimMaturityDate] = useState('');
  const [simInterestGross, setSimInterestGross] = useState(0);
  const [simTaxAmount, setSimTaxAmount] = useState(0);
  const [simInterestNet, setSimInterestNet] = useState(0);
  const [simTotalReturn, setSimTotalReturn] = useState(0);

  useEffect(() => {
    fetchCdts();
    if (accounts.length > 0) {
      setSourceAccountId(accounts[0].id);
    }
  }, [accounts]);

  // Recalcular simulación automáticamente cuando cambian los inputs
  useEffect(() => {
    runSimulation();
  }, [principal, rate, termDays, startDate, taxRate]);

  const fetchCdts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/cdts?t=' + Date.now());
      const data = await res.json();
      if (!data.error) {
        setCdts(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const runSimulation = () => {
    const p = parseFloat(principal) || 0;
    const r = parseFloat(rate) || 0;
    const t = parseInt(termDays) || 0;
    const tx = parseFloat(taxRate) || 0;

    if (p <= 0 || r <= 0 || t <= 0) {
      setSimInterestGross(0);
      setSimTaxAmount(0);
      setSimInterestNet(0);
      setSimTotalReturn(0);
      setSimMaturityDate('');
      return;
    }

    // 1. Calcular fecha de vencimiento
    const start = new Date(startDate);
    const end = new Date(start);
    end.setDate(start.getDate() + t);
    setSimMaturityDate(end.toISOString().split('T')[0]);

    // 2. Calcular rendimiento (Linear colombiana base 360: Capital * Tasa * Plazo / 360)
    const gross = Math.round(p * (r / 100) * (t / 360));
    const tax = Math.round(gross * (tx / 100));
    const net = gross - tax;
    const total = p + net;

    setSimInterestGross(gross);
    setSimTaxAmount(tax);
    setSimInterestNet(net);
    setSimTotalReturn(total);
  };

  const handleRegisterCDT = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !bank || !principal || !rate || !termDays || !startDate) {
      alert('Por favor completa todos los campos del simulador');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/cdts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          bank,
          principal: parseFloat(principal),
          rate: parseFloat(rate),
          termDays: parseInt(termDays),
          startDate,
          taxRate: parseFloat(taxRate),
          sourceAccountId: sourceAccountId || null,
        }),
      });

      const data = await res.json();
      if (!data.error) {
        // Limpiar formulario
        setName('');
        setBank('');
        setPrincipal('');
        setRate('');
        setTermDays('90');
        setStartDate(new Date().toISOString().split('T')[0]);
        
        fetchCdts();
        refreshData();
        alert(t.es ? 'CDT registrado con éxito' : 'CDT registered successfully');
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCDT = async (id: string) => {
    if (confirm(t.es ? '¿Estás seguro de que deseas eliminar este CDT?' : 'Are you sure you want to delete this CDT?')) {
      try {
        await fetch(`/api/cdts/${id}`, { method: 'DELETE' }); // eliminaciones se manejan por cascade o soft-delete si es necesario
        // Para simplificar la eliminación de CDT:
        // Hacemos una ruta DELETE para CDT en Next.js o simplemente un fetch.
        // Vamos a crear la ruta de eliminación o borrar directamente
        const res = await fetch(`/api/cdts?id=${id}`, { method: 'DELETE' }); // añadimos soporte de delete por query en route.ts o creamos uno
        // Pero espera, agreguemos la ruta de eliminación en el backend o simplemente eliminamos
        // Para asegurar que funcione, crearemos la ruta de eliminación en la API o permitiremos borrar.
        // Haremos una petición DELETE al endpoint con id
        const delRes = await fetch(`/api/cdts?id=${id}`, { method: 'DELETE' });
        const delData = await delRes.json();
        if (delData.success) {
          fetchCdts();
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

  // Calcular días transcurridos y porcentaje de maduración para CDTs
  const getCdtProgressMetrics = (start: string, end: string) => {
    const today = new Date();
    const startDate = new Date(start);
    const endDate = new Date(end);
    
    const totalDuration = endDate.getTime() - startDate.getTime();
    const elapsedDuration = today.getTime() - startDate.getTime();
    
    if (today >= endDate) {
      return { elapsed: 100, daysRemaining: 0, daysElapsed: Math.round(totalDuration / (1000 * 60 * 60 * 24)) };
    }
    
    if (today <= startDate) {
      return { elapsed: 0, daysRemaining: Math.round(totalDuration / (1000 * 60 * 60 * 24)), daysElapsed: 0 };
    }
    
    const elapsedPercent = Math.min(Math.round((elapsedDuration / totalDuration) * 100), 100);
    const remainingDays = Math.max(Math.round((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)), 0);
    const elapsedDays = Math.round(elapsedDuration / (1000 * 60 * 60 * 24));
    
    return { elapsed: elapsedPercent, daysRemaining: remainingDays, daysElapsed: elapsedDays };
  };

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Cabecera */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{t.cdtTitle}</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">{t.cdtSubtitle}</p>
      </div>

      {/* Grid: Simulador interactivo y listado */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* MÓDULO 1: Simulador / Registrador */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between lg:col-span-1 space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Percent className="w-5 h-5 text-blue-500" />
            {t.cdtAdd}
          </h3>

          <form onSubmit={handleRegisterCDT} className="space-y-3.5">
            {/* Nombre e Institución */}
            <div className="space-y-1">
              <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">{t.cdtName}</label>
              <input
                type="text"
                required
                placeholder="Ej. Inversión CDT 90 Días"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">{t.cdtBank}</label>
              <input
                type="text"
                required
                placeholder="Ej. Bancolombia, Davivienda..."
                value={bank}
                onChange={(e) => setBank(e.target.value)}
                className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Principal y EA */}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">{t.es ? 'Monto COP' : 'Principal COP'}</label>
                <input
                  type="number"
                  required
                  placeholder="0"
                  value={principal}
                  onChange={(e) => setPrincipal(e.target.value)}
                  className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">E.A. %</label>
                <input
                  type="number"
                  step="any"
                  required
                  placeholder="Ej. 10.5"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-bold text-blue-500"
                />
              </div>
            </div>

            {/* Plazo y Retención */}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">{t.cdtTerm}</label>
                <input
                  type="number"
                  required
                  value={termDays}
                  onChange={(e) => setTermDays(e.target.value)}
                  className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Retención %</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={taxRate}
                  onChange={(e) => setTaxRate(e.target.value)}
                  className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Fecha Constitución */}
            <div className="space-y-1">
              <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">{t.cdtStartDate}</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Financiar desde Cuenta */}
            <div className="space-y-1">
              <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">
                {t.es ? 'Debitar de Cuenta' : 'Deduct from Account'}
              </label>
              <select
                value={sourceAccountId}
                onChange={(e) => setSourceAccountId(e.target.value)}
                className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="">{t.es ? '-- No debitar saldo --' : '-- Do not deduct balance --'}</option>
                {accounts.filter(a => a.currency === 'COP').map(acc => (
                  <option key={acc.id} value={acc.id}>{acc.name} ({formatCurrency(acc.balance)})</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              {t.es ? 'Registrar Inversión CDT' : 'Register CDT Investment'}
            </button>
          </form>
        </div>

        {/* MÓDULO 2: Resultados Simulación (Centro) y CDTs Activos (Derecha) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Tarjeta de Simulación en Tiempo Real */}
          {parseFloat(principal) > 0 && parseFloat(rate) > 0 && (
            <div className="glass-panel p-5 rounded-2xl border-blue-500/20 bg-blue-500/5 dark:bg-blue-950/10 space-y-3.5 animate-fade-in">
              <h3 className="text-sm font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
                <TrendingUp className="w-4.5 h-4.5" />
                {t.es ? 'Simulación en Vivo' : 'Live Simulation Summary'}
              </h3>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-xxs text-slate-400 dark:text-slate-500 block uppercase tracking-wider">{t.cdtEndDate}</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {simMaturityDate ? new Date(simMaturityDate).toLocaleDateString(language === 'es' ? 'es-CO' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}
                  </span>
                </div>
                <div>
                  <span className="text-xxs text-slate-400 dark:text-slate-500 block uppercase tracking-wider">{t.cdtInterestGross}</span>
                  <span className="font-semibold text-slate-850 dark:text-slate-350">{formatCurrency(simInterestGross)}</span>
                </div>
                <div>
                  <span className="text-xxs text-slate-400 dark:text-slate-500 block uppercase tracking-wider">{t.cdtTaxAmount} ({taxRate}%)</span>
                  <span className="font-semibold text-rose-500">{formatCurrency(simTaxAmount)}</span>
                </div>
                <div>
                  <span className="text-xxs text-slate-450 text-blue-500 block uppercase tracking-wider font-bold">{t.cdtInterestNet}</span>
                  <span className="font-bold text-emerald-500 text-base">{formatCurrency(simInterestNet)}</span>
                </div>
              </div>

              <div className="border-t border-dashed border-slate-200 dark:border-slate-800 pt-3 flex justify-between items-center">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{t.cdtTotalReturn}:</span>
                <span className="text-lg font-extrabold text-blue-500">{formatCurrency(simTotalReturn)}</span>
              </div>
            </div>
          )}

          {/* Listado de Inversiones Activas */}
          <div className="glass-panel p-5 rounded-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t.es ? 'Inversiones Registradas' : 'Active Investments'}
            </h3>

            {loading ? (
              <div className="py-12 text-center text-sm text-slate-400">{t.es ? 'Cargando inversiones...' : 'Loading investments...'}</div>
            ) : cdts.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-400">{t.cdtNoCDTs}</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-1">
                {cdts.map((c) => {
                  const { elapsed, daysRemaining, daysElapsed } = getCdtProgressMetrics(c.startDate, c.endDate);
                  const isMatured = c.status === 'MATURED';

                  return (
                    <div key={c.id} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-900/10 flex flex-col justify-between space-y-3 relative group">
                      
                      {/* Cabecera Tarjeta */}
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-sm font-bold text-slate-950 dark:text-white leading-tight">{c.name}</h4>
                          <span className="text-3xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">{c.bank}</span>
                        </div>
                        
                        <div className="flex items-center gap-1.5">
                          {isMatured ? (
                            <span className="text-3xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 font-extrabold border border-emerald-500/30 uppercase animate-pulse">
                              {t.cdtMatured}
                            </span>
                          ) : (
                            <span className="text-3xs px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-500 font-extrabold border border-blue-500/30 uppercase">
                              {t.cdtActive}
                            </span>
                          )}
                          <button
                            onClick={() => handleDeleteCDT(c.id)}
                            className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-500 transition-all p-0.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Detalles financieros */}
                      <div className="grid grid-cols-2 gap-y-2 gap-x-1 text-2xs border-t border-slate-100 dark:border-slate-850 pt-2 text-slate-600 dark:text-slate-350">
                        <div>
                          <span className="text-slate-400 block">{t.cdtPrincipal}</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">{formatCurrency(c.principal)}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">{t.es ? 'Tasa Anual' : 'Annual Rate'}</span>
                          <span className="font-bold text-blue-500">{c.rate}% E.A.</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">{t.cdtEndDate}</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">
                            {new Date(c.endDate).toLocaleDateString(language === 'es' ? 'es-CO' : 'en-US', { day: 'numeric', month: 'short' })}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block font-semibold text-emerald-500">{t.cdtInterestNet}</span>
                          <span className="font-bold text-emerald-500">{formatCurrency(c.interestNet)}</span>
                        </div>
                      </div>

                      {/* Barra de Progreso Temporal */}
                      <div className="space-y-1">
                        <div className="w-full h-1.5 rounded-full bg-slate-250 dark:bg-slate-850 overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all ${isMatured ? 'bg-emerald-500' : 'bg-blue-500'}`}
                            style={{ width: `${elapsed}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-3xs text-slate-400 dark:text-slate-500 font-semibold">
                          <span>{daysElapsed} {t.cdtDays} {t.es ? 'transcurridos' : 'elapsed'}</span>
                          <span>{isMatured ? `${t.cdtMaturedOn} ${new Date(c.endDate).toLocaleDateString()}` : `${daysRemaining} ${t.dbDaysLeft}`}</span>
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
    </div>
  );
}
