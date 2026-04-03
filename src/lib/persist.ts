import type { Transaction } from '@/types';
import { mockTransactions } from '@/data/mockTransactions';

export const STORAGE_TRANSACTIONS_KEY = 'cyber-ledger:transactions:v1';
export const STORAGE_QWEN_API_KEY = 'cyber-ledger:qwen-api-key:v1';

export function loadTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_TRANSACTIONS_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_TRANSACTIONS_KEY, JSON.stringify(mockTransactions));
      return [...mockTransactions];
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed as Transaction[];
  } catch {
    return [...mockTransactions];
  }
}

export type SaveTransactionsResult =
  | { ok: true }
  | { ok: false; message: string };

/** Persist transactions; fails in private mode, quota exceeded, or disabled storage. */
export function saveTransactions(list: Transaction[]): SaveTransactionsResult {
  try {
    localStorage.setItem(STORAGE_TRANSACTIONS_KEY, JSON.stringify(list));
    return { ok: true };
  } catch {
    return {
      ok: false,
      message: '无法写入本地存储，请检查浏览器存储空间、是否开启无痕模式，或清理站点数据后重试。',
    };
  }
}

export function getQwenApiKey(): string {
  try {
    return localStorage.getItem(STORAGE_QWEN_API_KEY) ?? '';
  } catch {
    return '';
  }
}

export function setQwenApiKey(key: string): void {
  localStorage.setItem(STORAGE_QWEN_API_KEY, key.trim());
}
