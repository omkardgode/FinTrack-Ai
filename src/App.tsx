/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Transaction, ViewPeriod } from './types';
import TransactionForm from './components/TransactionForm';
import AnalysisDashboard from './components/AnalysisDashboard';
import Chatbot from './components/Chatbot';
import { LayoutDashboard, Wallet, MessageSquare, History, Sparkles, Bot } from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('fintrack_transactions');
    return saved ? JSON.parse(saved) : [];
  });
  const [period, setPeriod] = useState<ViewPeriod>('MONTH');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'chat'>('dashboard');

  useEffect(() => {
    localStorage.setItem('fintrack_transactions', JSON.stringify(transactions));
  }, [transactions]);

  const addTransaction = (t: Transaction) => {
    setTransactions(prev => [...prev, t]);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-20 bg-zinc-900/50 border-r border-zinc-800 flex flex-col items-center py-8 gap-10 sticky top-0 h-screen shrink-0">
        <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
          <Wallet className="w-6 h-6 text-zinc-950" />
        </div>
        <nav className="flex flex-col gap-6 items-center">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`p-2 rounded-lg cursor-pointer transition-all ${
              activeTab === 'dashboard' ? 'text-emerald-400 bg-zinc-800 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <LayoutDashboard className="w-6 h-6" />
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`p-2 rounded-lg cursor-pointer transition-all ${
              activeTab === 'chat' ? 'text-emerald-400 bg-zinc-800 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <MessageSquare className="w-6 h-6" />
          </button>
        </nav>
        <div className="mt-auto mb-4 w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-[10px] font-bold text-zinc-400">
          AI
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-h-0">
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end p-8 pb-4">
          <div>
            <h1 className="text-2xl font-light text-zinc-400">
              Finance <span className="font-semibold text-zinc-100 uppercase tracking-tight">Analysis Pro</span>
            </h1>
            <p className="text-zinc-500 text-sm mt-1">Reviewing Fiscal Period: {format(new Date(), 'MMM yyyy')}</p>
          </div>
          <div className="flex gap-2 bg-zinc-900 p-1 rounded-lg border border-zinc-800 mt-4 md:mt-0">
            {(['WEEK', 'MONTH', 'YEAR'] as ViewPeriod[]).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all ${
                  period === p ? 'bg-zinc-800 text-zinc-100 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {p === 'WEEK' ? 'Weekly' : p === 'MONTH' ? 'Monthly' : 'Yearly'}
              </button>
            ))}
          </div>
        </header>

        <main className="p-8 pt-4 flex-1">
          {activeTab === 'dashboard' ? (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
              {/* Left Column: Form & Statistics */}
              <div className="xl:col-span-4 space-y-8">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  <TransactionForm onAddTransaction={addTransaction} />
                </motion.div>
                
                <div className="bg-zinc-900/40 border border-zinc-800 p-6 rounded-2xl relative overflow-hidden">
                  <Sparkles className="absolute -right-4 -bottom-4 w-24 h-24 text-indigo-500/10 rotate-12" />
                  <p className="text-zinc-500 text-xs uppercase tracking-widest mb-1 font-medium">Forecasted Outlook</p>
                  <p className="text-2xl font-bold text-zinc-100 font-mono mb-2">Steady Growth</p>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Based on your spending patterns, you're on track to save 12% more than last {period.toLowerCase()}.
                  </p>
                  <button 
                    onClick={() => setActiveTab('chat')}
                    className="mt-6 w-full py-2 bg-zinc-800 border border-zinc-700 hover:bg-zinc-700 text-zinc-200 rounded-lg text-xs font-semibold transition-all lowercase italic"
                  >
                    -- request advice --
                  </button>
                </div>
              </div>

              {/* Right Column: Dashboard Visualization */}
              <div className="xl:col-span-8">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  <AnalysisDashboard transactions={transactions} period={period} />
                </motion.div>
              </div>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-5xl mx-auto h-full"
            >
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 h-full">
                <div className="lg:col-span-1 space-y-6">
                  <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl h-fit">
                    <h3 className="font-bold text-zinc-200 mb-4 text-sm flex items-center gap-2">
                       <Bot className="w-4 h-4 text-emerald-400" />
                       Intelligence
                    </h3>
                    <p className="text-xs text-zinc-500 leading-relaxed">
                      Analyze spending anomalies and receive optimization strategies.
                    </p>
                    <div className="mt-6 pt-6 border-t border-zinc-800/50 space-y-3">
                      <p className="text-[10px] text-zinc-600 uppercase font-bold tracking-widest">Recommended Queries</p>
                      <button onClick={() => {}} className="block w-full text-left text-xs text-emerald-500/80 hover:text-emerald-400 transition-colors italic">-- category analysis --</button>
                      <button onClick={() => {}} className="block w-full text-left text-xs text-emerald-500/80 hover:text-emerald-400 transition-colors italic">-- subscription review --</button>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-3">
                  <Chatbot transactions={transactions} />
                </div>
              </div>
            </motion.div>
          )}
        </main>
      </div>
    </div>
  );
}
