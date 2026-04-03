import { useState } from 'react';
import { Download, KeyRound } from 'lucide-react';
import type { Transaction } from '@/types';
import { downloadCsv, transactionsToCsv } from '@/lib/csvExport';
import { getQwenApiKey, setQwenApiKey } from '@/lib/persist';

interface SettingsProps {
  transactions: Transaction[];
}

export function Settings({ transactions }: SettingsProps) {
  const [apiKey, setApiKeyInput] = useState(() => getQwenApiKey());
  const [hint, setHint] = useState<string | null>(null);

  const handleSaveKey = () => {
    setQwenApiKey(apiKey);
    setHint('已保存到本地浏览器');
    window.setTimeout(() => setHint(null), 2500);
  };

  const handleExportCsv = () => {
    const csv = transactionsToCsv(transactions);
    const name = `小溪记账-${new Date().toISOString().slice(0, 10)}.csv`;
    downloadCsv(csv, name);
  };

  return (
    <div className="space-y-5 pb-4">
      <h1 className="text-lg font-semibold text-slate-800">设置</h1>

      <section className="rounded-3xl bg-white p-5 shadow-md ring-1 ring-mint-100">
        <h2 className="text-sm font-semibold text-slate-800">数据</h2>
        <p className="mt-1 text-xs text-slate-500">账单已保存在本设备的浏览器存储中。</p>
        <button
          type="button"
          onClick={handleExportCsv}
          className="mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-mint-400 to-mint-600 px-4 py-3 text-sm font-medium text-white shadow-md transition active:scale-[0.99] touch-manipulation"
        >
          <Download className="h-5 w-5" strokeWidth={2} />
          导出账单 (CSV)
        </button>
      </section>

      <section className="rounded-3xl bg-white p-5 shadow-md ring-1 ring-mint-100">
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-mint-600" strokeWidth={2} />
          <h2 className="text-sm font-semibold text-slate-800">大模型 API 配置</h2>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          填写阿里云通义千问 API Key（兼容模式），仅保存在本地，用于「智能文字记账」。
        </p>
        <label className="mt-4 block text-xs font-medium text-slate-600" htmlFor="qwen-key">
          千问 API Key
        </label>
        <input
          id="qwen-key"
          type="password"
          autoComplete="off"
          value={apiKey}
          onChange={(e) => setApiKeyInput(e.target.value)}
          placeholder="sk-…"
          className="mt-1.5 w-full rounded-2xl border border-mint-100 bg-mint-50/50 px-4 py-3 text-sm text-slate-800 shadow-sm outline-none ring-0 placeholder:text-slate-400 focus:border-mint-300 focus:bg-white"
        />
        <button
          type="button"
          onClick={handleSaveKey}
          className="mt-3 min-h-[44px] w-full rounded-2xl bg-mint-100 px-4 py-3 text-sm font-medium text-mint-800 shadow-sm ring-1 ring-mint-200 transition active:scale-[0.99] touch-manipulation"
        >
          保存密钥
        </button>
        {hint ? <p className="mt-2 text-center text-xs font-medium text-mint-600">{hint}</p> : null}
      </section>

      <p className="text-center text-xs text-slate-400">Cyber-Ledger · 小溪记账</p>
    </div>
  );
}
