/**
 * Web Speech API helpers for voice bookkeeping (Chrome / Edge, https or localhost).
 */

export interface SpeechRecognitionResultEvent {
  readonly results: {
    readonly length: number;
    [index: number]: {
      readonly length: number;
      [altIndex: number]: { readonly transcript: string };
    };
  };
}

/** Narrow interface for browser SpeechRecognition */
export interface LedgerSpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onstart: ((this: LedgerSpeechRecognition, ev: Event) => void) | null;
  onend: ((this: LedgerSpeechRecognition, ev: Event) => void) | null;
  onerror: ((this: LedgerSpeechRecognition, ev: Event) => void) | null;
  onresult: ((this: LedgerSpeechRecognition, ev: SpeechRecognitionResultEvent) => void) | null;
}

export function getSpeechRecognitionConstructor(): (new () => LedgerSpeechRecognition) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => LedgerSpeechRecognition;
    webkitSpeechRecognition?: new () => LedgerSpeechRecognition;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/**
 * Apply defaults suitable for short Chinese utterances (single-shot bookkeeping phrase).
 */
export function initLedgerSpeechRecognition(rec: LedgerSpeechRecognition, lang = 'zh-CN'): void {
  rec.lang = lang;
  rec.continuous = false;
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  // TODO: optionally expose continuous + interimResults for longer dictation UX
  // TODO: handle not-allowed / service-not-allowed in onerror with user-friendly copy
}

/**
 * Create a fresh instance with ledger defaults. Caller assigns event handlers and calls start().
 */
export function createLedgerSpeechRecognition(): LedgerSpeechRecognition | null {
  const Ctor = getSpeechRecognitionConstructor();
  if (!Ctor) return null;
  const rec = new Ctor();
  initLedgerSpeechRecognition(rec);
  return rec;
}
