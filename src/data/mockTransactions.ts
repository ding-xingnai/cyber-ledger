import type { Transaction } from '@/types';

export const mockTransactions: Transaction[] = [
  {
    id: '1',
    amount: 45.5,
    type: 'expense',
    category: '餐饮',
    method: 'text',
    date: new Date().toISOString(),
  },
  {
    id: '2',
    amount: 128,
    type: 'expense',
    category: '购物',
    method: 'camera',
    date: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: '3',
    amount: 5000,
    type: 'income',
    category: '工资',
    method: 'text',
    date: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: '4',
    amount: 18,
    type: 'expense',
    category: '交通',
    method: 'voice',
    date: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    id: '5',
    amount: 199,
    type: 'expense',
    category: '娱乐',
    method: 'text',
    date: new Date(Date.now() - 4 * 86400000).toISOString(),
  },
];
