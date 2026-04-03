import { summarizeMonth } from '@/lib/aggregate';
import type { Transaction } from '@/types';

interface StatsProps {
  transactions: Transaction[];
}

export function Stats({ transactions }: StatsProps) {
  const { income, expense } = summarizeMonth(transactions);

  return (
    <div className="space-y-5 pb-4">
      <h1 className="text-lg font-semibold text-slate-800">统计</h1>
      <p className="text-sm text-slate-500">本月概览（演示占位）</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-3xl bg-white p-4 shadow-md ring-1 ring-mint-100">
          <p className="text-xs text-slate-500">本月收入</p>
          <p className="mt-2 text-xl font-semibold text-mint-600">
            ¥{income.toLocaleString('zh-CN', { maximumFractionDigits: 0 })}
          </p>
        </div>
        <div className="rounded-3xl bg-white p-4 shadow-md ring-1 ring-mint-100">
          <p className="text-xs text-slate-500">本月支出</p>
          <p className="mt-2 text-xl font-semibold text-rose-500">
            ¥{expense.toLocaleString('zh-CN', { maximumFractionDigits: 0 })}
          </p>
        </div>
      </div>
      <div className="rounded-3xl bg-mint-50/80 p-5 text-center text-sm text-slate-600 shadow-sm ring-1 ring-mint-100">
        分类报表与周期对比将在后续版本接入
      </div>
    </div>
  );
}
