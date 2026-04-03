import { KeyRound, X } from 'lucide-react';

export interface ApiKeyRequiredModalProps {
  open: boolean;
  onDismiss: () => void;
  /** Close modal and switch main tab to 设置 */
  onGoSettings: () => void;
}

/**
 * Blocks smart-text / AI flows when DashScope API key is missing.
 */
export function ApiKeyRequiredModal({ open, onDismiss, onGoSettings }: ApiKeyRequiredModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center pb-[env(safe-area-inset-bottom)] pt-10 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-key-modal-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/45 backdrop-blur-sm"
        aria-label="关闭提示"
        onClick={onDismiss}
      />
      <div className="relative mx-4 w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl shadow-slate-300/40 ring-1 ring-mint-100">
        <button
          type="button"
          onClick={onDismiss}
          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-2xl text-slate-500 transition hover:bg-mint-50 touch-manipulation"
          aria-label="关闭"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-mint-100 text-mint-600">
          <KeyRound className="h-6 w-6" strokeWidth={2} />
        </div>
        <h2 id="api-key-modal-title" className="mt-4 text-lg font-semibold text-slate-800">
          需要通义千问 API Key
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          智能文字记账会调用阿里云通义千问解析自然语言。请先在「设置」中填写并保存 API Key，密钥仅保存在本机浏览器。
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
          <button
            type="button"
            onClick={() => {
              onGoSettings();
              onDismiss();
            }}
            className="min-h-[48px] flex-1 rounded-2xl bg-gradient-to-r from-mint-500 to-mint-600 px-4 py-3 text-sm font-medium text-white shadow-md transition active:scale-[0.99] touch-manipulation"
          >
            去设置填写
          </button>
          <button
            type="button"
            onClick={onDismiss}
            className="min-h-[48px] flex-1 rounded-2xl bg-mint-50 px-4 py-3 text-sm font-medium text-mint-800 ring-1 ring-mint-200 transition active:scale-[0.99] touch-manipulation"
          >
            知道了
          </button>
        </div>
      </div>
    </div>
  );
}
