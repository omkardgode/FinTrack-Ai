/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TransactionType = 'DEBIT' | 'CREDIT';

export type Category = 
  | 'Grocery' 
  | 'Stationery' 
  | 'Clothes' 
  | 'Travel' 
  | 'Rent' 
  | 'Utilities' 
  | 'Entertainment' 
  | 'Healthcare'
  | 'Income'
  | 'Other';

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: Category;
  description: string;
  date: string; // ISO string
}

export type ViewPeriod = 'WEEK' | 'MONTH' | 'YEAR';
