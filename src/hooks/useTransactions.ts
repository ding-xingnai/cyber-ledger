import { useCallback, useEffect, useState } from 'react';
import type { Transaction } from '@/types';
import { loadTransactions, saveTransactions } from '@/lib/persist';

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>(() => loadTransactions());
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  useEffect(() => {
    const r = saveTransactions(transactions);
    setStorageWarning(r.ok ? null : r.message);
  }, [transactions]);

  const addTransaction = useCallback((item: Omit<Transaction, 'id'> | Transaction) => {
    const next: Transaction =
      'id' in item && typeof item.id === 'string' && item.id.length > 0
        ? (item as Transaction)
        : { ...item, id: crypto.randomUUID() };
    setTransactions((prev) => [next, ...prev]);
  }, []);

  const updateTransaction = useCallback((id: string, patch: Partial<Omit<Transaction, 'id'>>) => {
    setTransactions((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }, []);

  const removeTransaction = useCallback((id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return {
    transactions,
    storageWarning,
    setTransactions,
    addTransaction,
    updateTransaction,
    removeTransaction,
  };
}
