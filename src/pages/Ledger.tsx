import { formatCurrencyLabel } from '@/lib/format';
import { getCategoryMeta } from '@/lib/categories';
import type { Transaction } from '@/types';

interface LedgerProps {
  transactions: Transaction[];
}

export function Ledger({ transactions }: LedgerProps) {
  const sorted = [...transactions].sort((a, b) => +new Date(b.date) - +new Date(a.date));

  return (
    <div className="space-y-3 pb-4">
      <h1 className="text-lg font-semibold text-slate-800">明细</h1>
      <p className="text-sm text-slate-500">全部流水 · 已同步本机</p>
      <ul className="space-y-2">
        {sorted.map((t) => {
          const meta = getCategoryMeta(t.category);
          const Icon = meta.icon;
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
                <p className="font-medium text-slate-800">{t.category}</p>
                <p className="text-xs text-slate-400">{new Date(t.date).toLocaleString('zh-CN')}</p>
                {t.note ? (
                  <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-500">{t.note}</p>
                ) : null}
              </div>
              <p
                className={`shrink-0 text-base font-semibold tabular-nums ${
                  t.type === 'income' ? 'text-mint-600' : 'text-slate-800'
                }`}
              >
                {formatCurrencyLabel(t.amount, t.type)}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
