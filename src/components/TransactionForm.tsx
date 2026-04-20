/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Transaction, Category, TransactionType } from '../types';
import { PlusCircle, MinusCircle } from 'lucide-react';

interface Props {
  onAddTransaction: (t: Transaction) => void;
}

const CATEGORIES: Category[] = [
  'Grocery', 'Stationery', 'Clothes', 'Travel', 'Rent', 
  'Utilities', 'Entertainment', 'Healthcare', 'Income', 'Other'
];

export default function TransactionForm({ onAddTransaction }: Props) {
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('DEBIT');
  const [category, setCategory] = useState<Category>('Grocery');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount))) return;

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      amount: Math.abs(Number(amount)),
      type,
      category,
      description,
      date,
    };

    onAddTransaction(newTransaction);
    setAmount('');
    setDescription('');
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">
      <h2 className="text-sm font-semibold mb-4 text-zinc-300 uppercase tracking-widest flex items-center gap-2">
        <PlusCircle className="w-4 h-4 text-emerald-500" />
        Quick Entry
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex gap-2 p-1 bg-zinc-950/50 border border-zinc-800 rounded-lg">
          <button
            type="button"
            onClick={() => { setType('DEBIT'); setCategory('Grocery'); }}
            className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-all ${
              type === 'DEBIT' ? 'bg-zinc-800 text-rose-400 shadow-sm' : 'text-zinc-500 hover:text-zinc-400'
            }`}
          >
            Debit
          </button>
          <button
            type="button"
            onClick={() => { setType('CREDIT'); setCategory('Income'); }}
            className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-all ${
              type === 'CREDIT' ? 'bg-zinc-800 text-emerald-400 shadow-sm' : 'text-zinc-500 hover:text-zinc-400'
            }`}
          >
            Credit
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] font-bold text-zinc-600 uppercase tracking-widest mb-1">
              Value
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="$0.00"
              className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 rounded-lg p-2.5 text-sm focus:ring-1 focus:ring-emerald-500 outline-none placeholder-zinc-600 font-mono transition-all"
              required
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-zinc-600 uppercase tracking-widest mb-1">
              Timestamp
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 rounded-lg p-2.5 text-sm outline-none cursor-pointer transition-all appearance-none"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-zinc-600 uppercase tracking-widest mb-1">
            Category Tag
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 rounded-lg p-2.5 text-sm outline-none cursor-pointer transition-all"
          >
            {CATEGORIES.filter(cat => 
              type === 'CREDIT' ? cat === 'Income' || cat === 'Other' : cat !== 'Income'
            ).map(cat => (
              <option key={cat} value={cat} className="bg-zinc-900">{cat}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-zinc-600 uppercase tracking-widest mb-1">
            Activity Origin
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Whole Foods Market"
            className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 rounded-lg p-2.5 text-sm focus:ring-1 focus:ring-emerald-500 outline-none placeholder-zinc-700 transition-all"
          />
        </div>

        <button
          type="submit"
          className={`w-full py-2.5 mt-2 rounded-lg font-bold text-xs transition-all uppercase tracking-widest shadow-lg ${
            type === 'DEBIT' 
              ? 'bg-rose-500 hover:bg-rose-400 text-zinc-950 shadow-rose-500/10' 
              : 'bg-emerald-500 hover:bg-emerald-400 text-zinc-950 shadow-emerald-500/10'
          }`}
        >
          Log {type === 'DEBIT' ? 'Transaction' : 'Entry'}
        </button>
      </form>
    </div>
  );
}
