import { BarChart3, Home, ListChecks, Plus, Settings } from 'lucide-react';

export type NavTab = 'home' | 'ledger' | 'stats' | 'settings';

const tabs: { id: NavTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: '首页', icon: Home },
  { id: 'ledger', label: '明细', icon: ListChecks },
  { id: 'stats', label: '统计', icon: BarChart3 },
  { id: 'settings', label: '设置', icon: Settings },
];

interface BottomNavProps {
  active: NavTab;
  onChange: (tab: NavTab) => void;
  onAddClick: () => void;
}

export function BottomNav({ active, onChange, onAddClick }: BottomNavProps) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-mint-100 bg-white/90 pb-[env(safe-area-inset-bottom)] shadow-md backdrop-blur-md"
      aria-label="主导航"
    >
      <div className="relative mx-auto flex max-w-md items-end justify-between px-2 pb-2 pt-1">
        {tabs.slice(0, 2).map((t) => {
          const Icon = t.icon;
          const isActive = active === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onChange(t.id)}
              className="flex min-h-[48px] min-w-[48px] flex-1 flex-col items-center justify-end gap-0.5 rounded-2xl py-1 text-xs font-medium text-slate-500 transition-colors touch-manipulation aria-[current=page]:text-mint-600"
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon
                className={`h-6 w-6 ${isActive ? 'text-mint-600' : 'text-slate-400'}`}
                strokeWidth={isActive ? 2.25 : 2}
              />
              <span className={isActive ? 'text-mint-600' : ''}>{t.label}</span>
            </button>
          );
        })}

        <div className="relative flex w-[72px] shrink-0 justify-center">
          <button
            type="button"
            onClick={onAddClick}
            className="absolute -top-8 flex h-14 w-14 min-h-[56px] min-w-[56px] items-center justify-center rounded-full bg-gradient-to-br from-mint-400 to-mint-600 text-white shadow-md shadow-mint-300/50 ring-4 ring-mint-50 transition active:scale-95 touch-manipulation"
            aria-label="记一笔"
          >
            <Plus className="h-7 w-7" strokeWidth={2.5} />
          </button>
        </div>

        {tabs.slice(2).map((t) => {
          const Icon = t.icon;
          const isActive = active === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onChange(t.id)}
              className="flex min-h-[48px] min-w-[48px] flex-1 flex-col items-center justify-end gap-0.5 rounded-2xl py-1 text-xs font-medium text-slate-500 transition-colors touch-manipulation aria-[current=page]:text-mint-600"
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon
                className={`h-6 w-6 ${isActive ? 'text-mint-600' : 'text-slate-400'}`}
                strokeWidth={isActive ? 2.25 : 2}
              />
              <span className={isActive ? 'text-mint-600' : ''}>{t.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
