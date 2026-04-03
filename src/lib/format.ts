import type { TransactionType } from '@/types';

export function formatCurrencyLabel(amount: number, type: TransactionType): string {
  const sign = type === 'expense' ? '-' : '+';
  const n = Math.abs(amount);
  const formatted = n.toLocaleString('zh-CN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  return `${sign}¥${formatted}`;
}
