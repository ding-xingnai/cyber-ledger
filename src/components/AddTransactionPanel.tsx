import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ImagePlus,
  Loader2,
  Mic,
  MicOff,
  PenLine,
  Sparkles,
  X,
} from 'lucide-react';
import { ApiKeyRequiredModal } from '@/components/ApiKeyRequiredModal';
import { ManualEntryForm } from '@/components/ManualEntryForm';
import type { Transaction } from '@/types';
import { getQwenApiKey } from '@/lib/persist';
import { dataUrlToBase64Parts, fileToDataUrl } from '@/utils/imageToBase64';
import { getLedgerAiUserMessage, parseLedgerFromNaturalLanguage, QwenLedgerError } from '@/utils/qwenLedger';
import { parseLedgerFromReceiptImage } from '@/utils/qwenVisionLedger';
import {
  createLedgerSpeechRecognition,
  type LedgerSpeechRecognition,
  type SpeechRecognitionResultEvent,
} from '@/utils/speechRecognition';

interface AddTransactionPanelProps {
  open: boolean;
  onClose: () => void;
  onAdd: (item: Omit<Transaction, 'id'>) => void;
  /** User taps「去设置」from API Key modal: e.g. close panel + switch tab */
  onNavigateToSettings: () => void;
}

type PanelView = 'menu' | 'smart-text' | 'voice' | 'camera' | 'manual';

const VIEW_TITLES: Record<Exclude<PanelView, 'menu'>, string> = {
  'smart-text': '智能文字',
  voice: '语音记账',
  camera: '拍照识别',
  manual: '手动记账',
};

function PanelHeader({
  title,
  showBack,
  onBack,
  onClose,
}: {
  title: string;
  showBack: boolean;
  onBack: () => void;
  onClose: () => void;
}) {
  return (
    <div className="relative flex h-14 shrink-0 items-center justify-center border-b border-mint-100/80 px-2">
      {showBack ? (
        <button
          type="button"
          onClick={onBack}
          className="absolute left-2 top-1/2 flex min-h-[44px] -translate-y-1/2 items-center gap-0.5 rounded-2xl px-2 py-2 text-sm font-medium text-mint-700 transition active:scale-[0.98] touch-manipulation"
        >
          <ChevronLeft className="h-6 w-6 shrink-0" strokeWidth={2} />
          <span>返回</span>
        </button>
      ) : null}
      <h2 className="mx-14 truncate text-center text-base font-semibold text-slate-800">{title}</h2>
      <button
        type="button"
        onClick={onClose}
        className="absolute right-2 top-1/2 flex h-11 w-11 min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-2xl bg-mint-50 text-slate-600 transition active:scale-95 touch-manipulation"
        aria-label="关闭面板"
      >
        <X className="h-5 w-5" />
      </button>
    </div>
  );
}

const MENU_ITEMS: {
  view: Exclude<PanelView, 'menu'>;
  label: string;
  sub: string;
  icon: typeof Sparkles;
}[] = [
  { view: 'smart-text', label: '智能文字', sub: 'AI 解析一句话', icon: Sparkles },
  { view: 'voice', label: '语音', sub: '说完自动记账', icon: Mic },
  { view: 'camera', label: '拍照', sub: '拍小票识别', icon: Camera },
  { view: 'manual', label: '手动记账', sub: '金额与分类', icon: PenLine },
];

export function AddTransactionPanel({ open, onClose, onAdd, onNavigateToSettings }: AddTransactionPanelProps) {
  const [view, setView] = useState<PanelView>('menu');
  const [naturalText, setNaturalText] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [apiKeyModalOpen, setApiKeyModalOpen] = useState(false);

  const [voiceListening, setVoiceListening] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState('');
  const recognitionRef = useRef<LedgerSpeechRecognition | null>(null);

  const [cameraPreview, setCameraPreview] = useState<string | null>(null);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  /** Ref + flag: ref alone does not re-render, so button enable/disable tracks this. */
  const [hasCameraFile, setHasCameraFile] = useState(false);
  const cameraFileRef = useRef<File | null>(null);

  const resetTransient = useCallback(() => {
    setNaturalText('');
    setLoading(false);
    setAiError(null);
    setVoiceListening(false);
    setVoiceStatus('');
    setCameraPreview(null);
    setCameraLoading(false);
    setCameraError(null);
    setHasCameraFile(false);
    cameraFileRef.current = null;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        /* ignore */
      }
      try {
        recognitionRef.current.abort();
      } catch {
        /* ignore */
      }
      recognitionRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!open) {
      setView('menu');
      resetTransient();
      setApiKeyModalOpen(false);
    }
  }, [open, resetTransient]);

  const runAiParse = async (text: string, method: 'text' | 'voice') => {
    if (!getQwenApiKey().trim()) {
      setApiKeyModalOpen(true);
      return;
    }
    setAiError(null);
    setLoading(true);
    try {
      const parsed = await parseLedgerFromNaturalLanguage(text, getQwenApiKey());
      onAdd({
        amount: parsed.amount,
        type: parsed.type,
        category: parsed.category,
        method,
        date: parsed.date,
      });
      onClose();
    } catch (e) {
      if (e instanceof QwenLedgerError && e.code === 'no_api_key') {
        setApiKeyModalOpen(true);
      } else {
        setAiError(getLedgerAiUserMessage(e));
      }
    } finally {
      setLoading(false);
    }
  };

  const submitSmartText = () => {
    const t = naturalText.trim();
    if (!t) return;
    if (!getQwenApiKey().trim()) {
      setApiKeyModalOpen(true);
      return;
    }
    void runAiParse(t, 'text');
  };

  const stopRecognition = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        /* ignore */
      }
      try {
        recognitionRef.current.abort();
      } catch {
        /* ignore */
      }
      recognitionRef.current = null;
    }
    setVoiceListening(false);
  };

  const startVoiceRecognition = () => {
    const rec = createLedgerSpeechRecognition();
    if (!rec) {
      setAiError('当前浏览器不支持语音识别，请换用 Chrome / Edge 或使用智能文字输入');
      return;
    }
    if (!getQwenApiKey().trim()) {
      setApiKeyModalOpen(true);
      return;
    }

    setAiError(null);
    setVoiceStatus('请开始说话…');
    recognitionRef.current = rec;

    rec.onstart = () => setVoiceListening(true);
    rec.onerror = () => {
      setVoiceListening(false);
      setVoiceStatus('');
      setAiError('语音识别出错，请检查麦克风权限后重试');
    };
    rec.onend = () => {
      setVoiceListening(false);
      recognitionRef.current = null;
    };

    rec.onresult = (ev: SpeechRecognitionResultEvent) => {
      const transcript = ev.results[0]?.[0]?.transcript?.trim() ?? '';
      stopRecognition();
      if (transcript) {
        setVoiceStatus(`已识别：${transcript}`);
        void runAiParse(transcript, 'voice');
      } else {
        setAiError('没有听清内容，请再试一次');
      }
    };

    try {
      rec.start();
    } catch {
      setVoiceListening(false);
      setAiError('无法启动麦克风，请检查权限设置');
    }
  };

  const runCameraPipeline = async () => {
    const file = cameraFileRef.current;
    if (!file) {
      setCameraError('请先选择一张小票或账单截图');
      return;
    }
    if (!getQwenApiKey().trim()) {
      setApiKeyModalOpen(true);
      return;
    }
    setCameraError(null);
    setCameraLoading(true);
    try {
      const dataUrl = await fileToDataUrl(file);
      const parts = dataUrlToBase64Parts(dataUrl);
      if (!parts) {
        throw new Error('无法将图片转为 Base64，请换一张图试试');
      }
      const parsed = await parseLedgerFromReceiptImage(parts.base64, parts.mime, getQwenApiKey());
      onAdd({
        amount: parsed.amount,
        type: parsed.type,
        category: parsed.category,
        method: 'camera',
        date: parsed.date,
      });
      onClose();
    } catch (e) {
      setCameraError(getLedgerAiUserMessage(e));
    } finally {
      setCameraLoading(false);
    }
  };

  if (!open) return null;

  const goMenu = () => {
    stopRecognition();
    setView('menu');
    setAiError(null);
    setVoiceStatus('');
    setNaturalText('');
    setCameraPreview(null);
    setCameraError(null);
    setCameraLoading(false);
    setHasCameraFile(false);
    cameraFileRef.current = null;
    setLoading(false);
  };

  const headerTitle = view === 'menu' ? '记一笔' : VIEW_TITLES[view];

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-panel-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/25 backdrop-blur-sm"
        aria-label="关闭"
        onClick={onClose}
      />
      <div className="relative mx-auto max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white/85 shadow-2xl shadow-slate-200/80 ring-1 ring-white/60 backdrop-blur-xl">
        <div id="add-panel-title" className="sr-only">
          记一笔
        </div>
        <PanelHeader
          title={headerTitle}
          showBack={view !== 'menu'}
          onBack={goMenu}
          onClose={onClose}
        />

        {view === 'menu' ? (
          <div className="px-5 pb-6 pt-5">
            <p className="mb-4 text-center text-xs text-slate-500">选择一种记账方式</p>
            <div className="grid grid-cols-2 gap-3">
              {MENU_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.view}
                    type="button"
                    onClick={() => {
                      setAiError(null);
                      setView(item.view);
                    }}
                    className="flex min-h-[112px] flex-col items-center justify-center gap-2 rounded-3xl bg-gradient-to-b from-mint-50 to-white py-5 shadow-sm ring-1 ring-mint-100 transition active:scale-[0.98] touch-manipulation"
                  >
                    <span className="flex h-[52px] w-[52px] min-h-[52px] min-w-[52px] items-center justify-center rounded-full bg-gradient-to-br from-mint-400 to-mint-600 text-white shadow-md">
                      <Icon className="h-6 w-6" strokeWidth={2.2} />
                    </span>
                    <span className="text-sm font-semibold text-slate-800">{item.label}</span>
                    <span className="px-1 text-center text-[11px] text-slate-400">{item.sub}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {view === 'smart-text' ? (
          <div className="relative px-5 pb-6 pt-4">
            {loading ? (
              <div
                className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-2xl bg-white/80 px-6 backdrop-blur-sm"
                role="status"
                aria-live="polite"
              >
                <Loader2 className="h-10 w-10 animate-spin text-mint-600" strokeWidth={2} aria-hidden />
                <p className="mt-4 text-center text-sm font-medium text-slate-800">正在请求通义千问</p>
                <p className="mt-1 text-center text-xs text-slate-500">AI 正在解析，请稍候…</p>
              </div>
            ) : null}
            <p className="mb-2 text-xs font-medium text-slate-500">描述一笔账（示例：今天中午吃黄焖鸡花了20元）</p>
            {!getQwenApiKey().trim() ? (
              <div
                className="mb-3 rounded-2xl bg-amber-50 px-3 py-2.5 text-xs leading-relaxed text-amber-900 ring-1 ring-amber-100"
                role="status"
              >
                尚未配置 API Key，无法发起智能解析。可先前往「设置」保存密钥，或点下方按钮时弹出引导。
              </div>
            ) : null}
            <textarea
              value={naturalText}
              onChange={(e) => setNaturalText(e.target.value)}
              rows={4}
              disabled={loading}
              placeholder="用一句话说说怎么花的或怎么赚的…"
              className="w-full resize-none rounded-2xl border border-mint-100 bg-white/90 px-3 py-3 text-sm text-slate-800 shadow-sm outline-none focus:border-mint-300 disabled:opacity-60"
            />
            {aiError ? (
              <div
                className="mt-3 rounded-2xl bg-rose-50 px-3 py-3 text-sm text-rose-700 ring-1 ring-rose-100"
                role="alert"
              >
                {aiError}
              </div>
            ) : null}
            <button
              type="button"
              onClick={submitSmartText}
              disabled={loading || !naturalText.trim()}
              className="mt-3 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-mint-500 to-mint-600 px-4 py-3 text-sm font-medium text-white shadow-md transition active:scale-[0.99] disabled:opacity-50 touch-manipulation"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : null}
              {loading ? '解析中…' : '智能解析并记账'}
            </button>
            <p className="mt-2 text-center text-[11px] text-slate-400">解析成功后将自动保存到本地账单并关闭面板</p>
          </div>
        ) : null}

        {view === 'voice' ? (
          <div className="relative px-5 pb-6 pt-4">
            {loading ? (
              <div
                className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-2xl bg-white/80 px-4 backdrop-blur-sm"
                role="status"
                aria-live="polite"
              >
                <Loader2 className="h-9 w-9 animate-spin text-mint-600" strokeWidth={2} aria-hidden />
                <p className="mt-3 text-center text-sm font-medium text-slate-800">语音已转文字，正在调用通义千问…</p>
              </div>
            ) : null}
            <p className="mb-2 text-sm text-slate-600">
              点击下方按钮开始收音；说完后自动转成文字并走与「智能文字」相同的大模型解析流程。
            </p>
            <p className="mb-4 rounded-2xl bg-mint-50/90 px-3 py-2 text-[11px] leading-relaxed text-slate-500 ring-1 ring-mint-100">
              需 HTTPS 或本机访问，并允许麦克风权限。若浏览器无 Web Speech API，请改用 Chrome / Edge。
            </p>
            {voiceStatus ? (
              <p className="mb-3 rounded-2xl bg-mint-50/90 px-3 py-2 text-xs text-slate-600 ring-1 ring-mint-100">
                {voiceStatus}
              </p>
            ) : null}
            {aiError ? (
              <div className="mb-3 rounded-2xl bg-rose-50 px-3 py-3 text-sm text-rose-700 ring-1 ring-rose-100" role="alert">
                {aiError}
              </div>
            ) : null}
            <button
              type="button"
              onClick={voiceListening ? stopRecognition : startVoiceRecognition}
              disabled={loading}
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-mint-500 to-mint-600 px-4 py-3 text-sm font-medium text-white shadow-md transition active:scale-[0.99] disabled:opacity-50 touch-manipulation"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : voiceListening ? (
                <MicOff className="h-5 w-5" />
              ) : (
                <Mic className="h-5 w-5" />
              )}
              {loading ? '解析中…' : voiceListening ? '停止收听' : '开始说话'}
            </button>
          </div>
        ) : null}

        {view === 'camera' ? (
          <div className="relative px-5 pb-6 pt-4">
            {cameraLoading ? (
              <div
                className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-2xl bg-white/80 px-4 backdrop-blur-sm"
                role="status"
              >
                <Loader2 className="h-9 w-9 animate-spin text-mint-600" strokeWidth={2} aria-hidden />
                <p className="mt-3 text-center text-sm font-medium text-slate-800">正在准备图片（Base64）…</p>
                <p className="mt-1 text-center text-[11px] text-slate-500">完成后将调用视觉接口（当前为占位）</p>
              </div>
            ) : null}
            <p className="mb-2 text-sm text-slate-600">
              拍摄或上传小票、账单截图。选择图片后会读取为 Data URL / Base64，供通义千问视觉模型使用。
            </p>
            {!getQwenApiKey().trim() ? (
              <div
                className="mb-3 rounded-2xl bg-amber-50 px-3 py-2.5 text-xs leading-relaxed text-amber-900 ring-1 ring-amber-100"
                role="status"
              >
                尚未配置 API Key。识别前请在「设置」中保存通义千问密钥。
              </div>
            ) : null}
            <label className="flex min-h-[52px] cursor-pointer items-center justify-center gap-2 rounded-2xl bg-mint-100 px-4 py-3 text-sm font-medium text-mint-800 ring-1 ring-mint-200 touch-manipulation">
              <ImagePlus className="h-5 w-5" />
              选择或拍摄图片
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="sr-only"
                onChange={(ev) => {
                  const f = ev.target.files?.[0];
                  ev.target.value = '';
                  if (!f) return;
                  cameraFileRef.current = f;
                  setHasCameraFile(true);
                  setCameraError(null);
                  const url = URL.createObjectURL(f);
                  setCameraPreview((prev) => {
                    if (prev) URL.revokeObjectURL(prev);
                    return url;
                  });
                }}
              />
            </label>
            {cameraPreview ? (
              <div className="mt-4 overflow-hidden rounded-2xl ring-1 ring-mint-100">
                <img src={cameraPreview} alt="已选图片预览" className="max-h-52 w-full object-contain bg-mint-50/50" />
              </div>
            ) : null}
            {cameraError ? (
              <div className="mt-3 rounded-2xl bg-rose-50 px-3 py-3 text-sm text-rose-700 ring-1 ring-rose-100" role="alert">
                {cameraError}
              </div>
            ) : null}
            <button
              type="button"
              onClick={() => void runCameraPipeline()}
              disabled={cameraLoading || !hasCameraFile}
              className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-mint-500 to-mint-600 px-4 py-3 text-sm font-medium text-white shadow-md transition active:scale-[0.99] disabled:opacity-50 touch-manipulation"
            >
              <Camera className="h-5 w-5" aria-hidden />
              识别小票并记账
            </button>
            <p className="mt-3 rounded-2xl bg-mint-50/80 px-3 py-3 text-center text-[11px] leading-relaxed text-slate-500 ring-1 ring-mint-100">
              说明：视觉解析函数已占位；点击按钮会真实完成「读文件 → Base64 → 调用桩函数」并提示开发中，不影响其它面板功能。
            </p>
          </div>
        ) : null}

        {view === 'manual' ? (
          <ManualEntryForm
            active={open && view === 'manual'}
            onSuccess={(payload) => {
              onAdd(payload);
              onClose();
            }}
          />
        ) : null}
      </div>

      <ApiKeyRequiredModal
        open={apiKeyModalOpen}
        onDismiss={() => setApiKeyModalOpen(false)}
        onGoSettings={onNavigateToSettings}
      />
    </div>
  );
}
