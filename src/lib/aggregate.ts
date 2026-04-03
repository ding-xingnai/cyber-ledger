import type { Transaction } from '@/types';

function isSameMonth(iso: string, ref: Date): boolean {
  const d = new Date(iso);
  return d.getFullYear() === ref.getFullYear() && d.getMonth() === ref.getMonth();
}

export function summarizeMonth(transactions: Transaction[], ref: Date = new Date()) {
  let income = 0;
  let expense = 0;
  for (const t of transactions) {
    if (!isSameMonth(t.date, ref)) continue;
    if (t.type === 'income') income += t.amount;
    else expense += t.amount;
  }
  return { income, expense };
}

/** Cumulative balance from all transactions (demo: full history). */
export function totalBalance(transactions: Transaction[]): number {
  let balance = 0;
  for (const t of transactions) {
    if (t.type === 'income') balance += t.amount;
    else balance -= t.amount;
  }
  return balance;
}
