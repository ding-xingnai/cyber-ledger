import { useState } from 'react';
import { BottomNav, type NavTab } from '@/components/BottomNav';
import { AddTransactionPanel } from '@/components/AddTransactionPanel';
import { Home } from '@/pages/Home';
import { Ledger } from '@/pages/Ledger';
import { Stats } from '@/pages/Stats';
import { Settings } from '@/pages/Settings';
import { useTransactions } from '@/hooks/useTransactions';

export default function App() {
  const [tab, setTab] = useState<NavTab>('home');
  const [addOpen, setAddOpen] = useState(false);
  const { transactions, storageWarning, addTransaction } = useTransactions();

  return (
    <div className="min-h-[100dvh] bg-gradient-to-b from-mint-50 to-white text-slate-800">
      <header className="sticky top-0 z-30 border-b border-mint-100/80 bg-mint-50/90 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-md items-center justify-between">
          <h1 className="text-lg font-semibold tracking-tight text-slate-800">小溪记账</h1>
          <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-medium text-mint-600 shadow-sm ring-1 ring-mint-100">
            本地存储
          </span>
        </div>
      </header>

      {storageWarning ? (
        <div
          className="border-b border-rose-100 bg-rose-50 px-4 py-2 text-center text-xs text-rose-800"
          role="alert"
        >
          {storageWarning}
        </div>
      ) : null}

      <main className="mx-auto max-w-md px-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-5">
        {tab === 'home' && <Home transactions={transactions} />}
        {tab === 'ledger' && <Ledger transactions={transactions} />}
        {tab === 'stats' && <Stats transactions={transactions} />}
        {tab === 'settings' && <Settings transactions={transactions} />}
      </main>

      <BottomNav active={tab} onChange={setTab} onAddClick={() => setAddOpen(true)} />
      <AddTransactionPanel
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={addTransaction}
        onNavigateToSettings={() => {
          setAddOpen(false);
          setTab('settings');
        }}
      />
    </div>
  );
}
