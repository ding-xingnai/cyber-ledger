import { ExpenseTrendChart } from '@/components/ExpenseTrendChart';
import { formatCurrencyLabel } from '@/lib/format';
import { getCategoryMeta } from '@/lib/categories';
import { summarizeMonth, totalBalance } from '@/lib/aggregate';
import type { Transaction } from '@/types';

interface HomeProps {
  transactions: Transaction[];
}

export function Home({ transactions }: HomeProps) {
  const { income, expense } = summarizeMonth(transactions);
  const assets = totalBalance(transactions);
  const recent = [...transactions].sort((a, b) => +new Date(b.date) - +new Date(a.date)).slice(0, 5);

  return (
    <div className="space-y-5 pb-4">
      <section className="rounded-3xl bg-gradient-to-br from-white via-mint-50/90 to-white p-5 shadow-md shadow-mint-200/40 ring-1 ring-mint-100">
        <p className="text-xs font-medium text-slate-500">总资产</p>
        <p className="mt-1 text-3xl font-semibold tracking-tight text-slate-800">
          ¥{assets.toLocaleString('zh-CN', { maximumFractionDigits: 0 })}
        </p>
        <div className="mt-4 flex gap-3">
          <div className="flex-1 rounded-2xl bg-white/70 px-3 py-3 shadow-sm ring-1 ring-mint-100/80">
            <p className="text-[11px] text-slate-500">本月收入</p>
            <p className="mt-0.5 text-lg font-semibold text-mint-600">
              +¥{income.toLocaleString('zh-CN', { maximumFractionDigits: 0 })}
            </p>
          </div>
          <div className="flex-1 rounded-2xl bg-white/70 px-3 py-3 shadow-sm ring-1 ring-mint-100/80">
            <p className="text-[11px] text-slate-500">本月支出</p>
            <p className="mt-0.5 text-lg font-semibold text-rose-500">
              -¥{expense.toLocaleString('zh-CN', { maximumFractionDigits: 0 })}
            </p>
          </div>
        </div>
      </section>

      <ExpenseTrendChart />

      <section>
        <div className="mb-3 flex items-center justify-between px-0.5">
          <h2 className="text-sm font-semibold text-slate-800">最近记账</h2>
          <span className="text-xs text-slate-400">最近 5 条</span>
        </div>
        <ul className="space-y-2">
          {recent.map((t) => {
            const meta = getCategoryMeta(t.category);
            const Icon = meta.icon;
            const amountColor = t.type === 'income' ? 'text-mint-600' : 'text-slate-800';
            return (
              <li
                key={t.id}
                className="flex items-center gap-3 rounded-2xl bg-white/90 px-3 py-3 shadow-sm ring-1 ring-mint-100/80"
              >
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${meta.macronClass}`}
                >
                  <Icon className="h-5 w-5" strokeWidth={2} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-800">{t.category}</p>
                  <p className="text-[11px] text-slate-400">
                    {new Date(t.date).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })}
                  </p>
                  {t.note ? (
                    <p className="mt-0.5 truncate text-[11px] text-slate-500">{t.note}</p>
                  ) : null}
                </div>
                <p className={`shrink-0 text-base font-semibold tabular-nums ${amountColor}`}>
                  {formatCurrencyLabel(t.amount, t.type)}
                </p>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
