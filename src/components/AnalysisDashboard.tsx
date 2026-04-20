/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend 
} from 'recharts';
import { Transaction, ViewPeriod } from '../types';
import { format, startOfWeek, startOfMonth, startOfYear, isWithinInterval, endOfWeek, endOfMonth, endOfYear } from 'date-fns';
import { Wallet, TrendingUp, TrendingDown, PieChart as PieIcon } from 'lucide-react';

interface Props {
  transactions: Transaction[];
  period: ViewPeriod;
}

const COLORS = [
  '#10b981', '#f43f5e', '#818cf8', '#f59e0b', '#06b6d4', 
  '#ec4899', '#8b5cf6', '#14b8a6', '#6366f1', '#f97316'
];

export default function AnalysisDashboard({ transactions, period }: Props) {
  const filteredData = useMemo(() => {
    const now = new Date();
    let start: Date;
    let end: Date;

    if (period === 'WEEK') {
      start = startOfWeek(now);
      end = endOfWeek(now);
    } else if (period === 'MONTH') {
      start = startOfMonth(now);
      end = endOfMonth(now);
    } else {
      start = startOfYear(now);
      end = endOfYear(now);
    }

    return transactions.filter(t => {
      const tDate = new Date(t.date);
      return isWithinInterval(tDate, { start, end });
    });
  }, [transactions, period]);

  const summary = useMemo(() => {
    const income = filteredData
      .filter(t => t.type === 'CREDIT')
      .reduce((acc, t) => acc + t.amount, 0);
    const expense = filteredData
      .filter(t => t.type === 'DEBIT')
      .reduce((acc, t) => acc + t.amount, 0);
    return { income, expense, balance: income - expense };
  }, [filteredData]);

  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    filteredData
      .filter(t => t.type === 'DEBIT')
      .forEach(t => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [filteredData]);

  const dailyData = useMemo(() => {
    const map: Record<string, number> = {};
    filteredData
      .filter(t => t.type === 'DEBIT')
      .forEach(t => {
        const day = format(new Date(t.date), 'MMM dd');
        map[day] = (map[day] || 0) + t.amount;
      });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => new Date(a.name).getTime() - new Date(b.name).getTime());
  }, [filteredData]);

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-zinc-900/40 border border-zinc-800 p-5 rounded-2xl">
          <p className="text-zinc-500 text-[10px] uppercase tracking-widest mb-1 font-bold">Net Balance</p>
          <div className="text-2xl font-bold text-zinc-100 font-mono">
            ${summary.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
          <div className="text-emerald-500 text-[10px] mt-2 flex items-center gap-1 font-medium italic">
            <TrendingUp className="w-3 h-3" />
            +8.2% vs last {period.toLowerCase()}
          </div>
        </div>
        <div className="bg-zinc-900/40 border border-zinc-800 p-5 rounded-2xl">
          <p className="text-zinc-500 text-[10px] uppercase tracking-widest mb-1 font-bold">Total Credited</p>
          <div className="text-2xl font-bold text-emerald-400 font-mono">
            ${summary.income.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
          <div className="w-full bg-zinc-800 h-1 mt-3 rounded-full overflow-hidden">
            <div className="bg-emerald-400 h-full" style={{ width: `${Math.min(100, (summary.income/10000)*100)}%` }}></div>
          </div>
        </div>
        <div className="bg-zinc-900/40 border border-zinc-800 p-5 rounded-2xl">
          <p className="text-zinc-500 text-[10px] uppercase tracking-widest mb-1 font-bold">Total Debited</p>
          <div className="text-2xl font-bold text-rose-400 font-mono">
            ${summary.expense.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
          <div className="w-full bg-zinc-800 h-1 mt-3 rounded-full overflow-hidden">
            <div className="bg-rose-400 h-full" style={{ width: `${Math.min(100, (summary.expense/summary.income || 1)*100)}%` }}></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Daily Spending Bar Chart */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-6 px-1">Spending Trend Analysis</h3>
          <div className="h-[250px]">
             {dailyData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyData}>
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#52525b', fontFamily: 'JetBrains Mono' }}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#52525b', fontFamily: 'JetBrains Mono' }}
                    tickFormatter={(val) => `$${val}`}
                  />
                  <Tooltip 
                    cursor={{ fill: '#18181b', opacity: 0.4 }}
                    contentStyle={{ backgroundColor: '#09090b', borderRadius: '12px', border: '1px solid #27272a', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
                    itemStyle={{ color: '#f4f4f5', fontSize: '12px', fontFamily: 'JetBrains Mono' }}
                  />
                  <Bar dataKey="value" fill="#10b981" radius={[4, 4, 0, 0]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-zinc-600 italic text-xs font-mono">
                -- no fiscal activity identified --
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category breakdown (Pie) */}
        <div className="lg:col-span-7 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-6">Capital Allocation</h3>
          <div className="flex-1 flex flex-col items-center justify-center min-h-[300px]">
            {categoryData.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full items-center">
                <div className="h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={85}
                        paddingAngle={8}
                        dataKey="value"
                        stroke="none"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#09090b', borderRadius: '12px', border: '1px solid #27272a' }}
                        itemStyle={{ color: '#f4f4f5', fontSize: '10px', fontFamily: 'JetBrains Mono' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-4">
                  {categoryData.map((item, index) => (
                    <div key={item.name} className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                      <span className="text-[10px] text-zinc-500 uppercase font-medium">{item.name}</span>
                      <span className="text-[10px] font-mono text-zinc-300 ml-auto">${item.value.toFixed(0)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center text-zinc-600 italic text-xs font-mono mt-10">
                -- distribution data unavailable --
              </div>
            )}
          </div>
        </div>

        {/* Recent Transactions List */}
        <div className="lg:col-span-5 bg-zinc-900/40 border border-zinc-800 rounded-2xl p-6 overflow-hidden flex flex-col">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-6">Ledger Activity</h3>
          <div className="space-y-3 overflow-y-auto pr-2 custom-scrollbar flex-1">
            {filteredData.slice().reverse().map(t => (
              <div key={t.id} className="flex items-center justify-between p-3 bg-zinc-950/50 rounded-xl border border-zinc-800/50 hover:border-zinc-700 transition-all group">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-zinc-200 group-hover:text-emerald-400 transition-colors uppercase tracking-tight">{t.category}</span>
                  <span className="text-[10px] text-zinc-500 italic mt-0.5">{t.description || 'no origin specified'}</span>
                </div>
                <div className="flex flex-col items-end">
                  <span className={`text-sm font-mono font-bold ${t.type === 'CREDIT' ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {t.type === 'CREDIT' ? '+' : '-'}${t.amount.toFixed(2)}
                  </span>
                  <span className="text-[9px] text-zinc-600 font-mono mt-0.5">{format(new Date(t.date), 'dd/MM/yy')}</span>
                </div>
              </div>
            ))}
            {filteredData.length === 0 && (
              <div className="text-center py-12 text-zinc-600 italic text-xs font-mono">
                -- no activity records --
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
