import { useEffect, useState, type FormEvent } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { categoryList } from '@/lib/categories';
import { parseManualAmountInput } from '@/lib/parseManualAmount';
import type { Transaction, TransactionType } from '@/types';

export interface ManualEntryFormProps {
  /** When false, form fields reset (e.g. leaving sub-screen). */
  active: boolean;
  onSuccess: (payload: Omit<Transaction, 'id'>) => void;
}

function todayDateInputValue(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function dateInputToIso(dateStr: string): { ok: true; iso: string } | { ok: false; message: string } {
  if (!dateStr) {
    return { ok: false, message: '请选择日期' };
  }
  const d = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) {
    return { ok: false, message: '日期无效' };
  }
  const y = d.getFullYear();
  if (y < 1990 || y > 2100) {
    return { ok: false, message: '请选择合理日期' };
  }
  return { ok: true, iso: d.toISOString() };
}

export function ManualEntryForm({ active, onSuccess }: ManualEntryFormProps) {
  const [txType, setTxType] = useState<TransactionType>('expense');
  const [amountInput, setAmountInput] = useState('');
  const [category, setCategory] = useState('');
  const [dateStr, setDateStr] = useState(todayDateInputValue);
  const [note, setNote] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [amountError, setAmountError] = useState<string | null>(null);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [dateError, setDateError] = useState<string | null>(null);

  useEffect(() => {
    if (!active) {
      setTxType('expense');
      setAmountInput('');
      setCategory('');
      setDateStr(todayDateInputValue());
      setNote('');
      setSubmitting(false);
      setAmountError(null);
      setCategoryError(null);
      setDateError(null);
    }
  }, [active]);

  const handleAmountChange = (v: string) => {
    setAmountInput(v);
    setAmountError(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setAmountError(null);
    setCategoryError(null);
    setDateError(null);

    const parsedAmount = parseManualAmountInput(amountInput);
    if (!parsedAmount.ok) {
      setAmountError(parsedAmount.message);
      return;
    }

    if (!category) {
      setCategoryError('请选择一个分类');
      return;
    }

    const parsedDate = dateInputToIso(dateStr);
    if (!parsedDate.ok) {
      setDateError(parsedDate.message);
      return;
    }

    setSubmitting(true);
    try {
      onSuccess({
        amount: parsedAmount.value,
        type: txType,
        category,
        method: 'manual',
        date: parsedDate.iso,
        note: note.trim() ? note.trim() : undefined,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="px-5 pb-6 pt-4" onSubmit={handleSubmit} noValidate>
      <fieldset className="mb-4">
        <legend className="sr-only">收支类型</legend>
        <p className="mb-2 text-xs font-medium text-slate-600">收支类型</p>
        <div className="flex rounded-2xl bg-mint-50/80 p-1 ring-1 ring-mint-100" role="tablist">
          {(['expense', 'income'] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={txType === t}
              onClick={() => setTxType(t)}
              className={`min-h-[44px] flex-1 rounded-xl py-2.5 text-sm font-medium transition touch-manipulation ${
                txType === t ? 'bg-white text-mint-700 shadow-sm' : 'text-slate-500'
              }`}
            >
              {t === 'expense' ? '支出' : '收入'}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="mb-1 block text-xs font-medium text-slate-600" htmlFor="manual-amt">
        金额 <span className="text-rose-500">*</span>
      </label>
      <input
        id="manual-amt"
        name="amount"
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={amountInput}
        onChange={(e) => handleAmountChange(e.target.value)}
        placeholder="例如 28.50"
        aria-invalid={!!amountError}
        aria-describedby={amountError ? 'manual-amt-err' : undefined}
        className={`mb-1 w-full rounded-2xl border bg-white px-4 py-4 text-2xl font-semibold tabular-nums text-slate-800 shadow-sm outline-none focus:border-mint-300 ${
          amountError ? 'border-rose-300' : 'border-mint-100'
        }`}
      />
      {amountError ? (
        <p id="manual-amt-err" className="mb-3 text-xs text-rose-600">
          {amountError}
        </p>
      ) : (
        <p className="mb-3 text-[11px] text-slate-400">支持去除千分位逗号；全角数字会自动转换</p>
      )}

      <div className="mb-4">
        <p className="mb-2 text-xs font-medium text-slate-600">
          分类 <span className="text-rose-500">*</span>
        </p>
        <div
          className="grid grid-cols-4 gap-2"
          role="listbox"
          aria-label="选择分类"
          aria-invalid={!!categoryError}
        >
          {categoryList.map((c) => {
            const Icon = c.icon;
            const sel = category === c.label;
            return (
              <button
                key={c.key}
                type="button"
                role="option"
                aria-selected={sel}
                onClick={() => {
                  setCategory(c.label);
                  setCategoryError(null);
                }}
                className={`flex flex-col items-center gap-1 rounded-2xl px-1 py-2 shadow-sm ring-1 transition touch-manipulation ${
                  sel ? 'ring-2 ring-mint-500 ring-offset-1 ring-offset-white' : 'ring-black/5'
                } ${c.macronClass}`}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/70">
                  <Icon className="h-4 w-4" strokeWidth={2} />
                </span>
                <span className="max-w-full truncate text-center text-[10px] font-medium">{c.label}</span>
              </button>
            );
          })}
        </div>
        {categoryError ? <p className="mt-2 text-xs text-rose-600">{categoryError}</p> : null}
      </div>

      <label className="mb-1 block text-xs font-medium text-slate-600" htmlFor="manual-date">
        日期 <span className="text-rose-500">*</span>
      </label>
      <input
        id="manual-date"
        name="date"
        type="date"
        required
        value={dateStr}
        onChange={(e) => {
          setDateStr(e.target.value);
          setDateError(null);
        }}
        aria-invalid={!!dateError}
        className={`${dateError ? 'mb-1' : 'mb-4'} w-full rounded-2xl border bg-white px-3 py-3 text-sm text-slate-800 shadow-sm outline-none focus:border-mint-300 ${
          dateError ? 'border-rose-300' : 'border-mint-100'
        }`}
      />
      {dateError ? <p className="mb-4 text-xs text-rose-600">{dateError}</p> : null}

      <label className="mb-1 block text-xs font-medium text-slate-600" htmlFor="manual-note">
        备注（选填）
      </label>
      <textarea
        id="manual-note"
        name="note"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={3}
        maxLength={200}
        placeholder="补充说明，例如店铺名、报销说明等"
        className="mb-4 w-full resize-none rounded-2xl border border-mint-100 bg-white px-3 py-3 text-sm text-slate-800 shadow-sm outline-none focus:border-mint-300"
      />
      <p className="mb-3 text-right text-[10px] text-slate-400">{note.length}/200</p>

      <button
        type="submit"
        disabled={submitting}
        className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-mint-500 to-mint-600 px-4 py-3 text-sm font-medium text-white shadow-md transition active:scale-[0.99] disabled:opacity-60 touch-manipulation"
      >
        {submitting ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <Check className="h-5 w-5" aria-hidden />}
        {submitting ? '保存中…' : '保存到本地账单'}
      </button>
      <p className="mt-2 text-center text-[11px] text-slate-400">数据将立即写入浏览器 localStorage，可在首页与明细中查看</p>
    </form>
  );
}
