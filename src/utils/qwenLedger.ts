/**
 * 通义千问（OpenAI 兼容模式）自然语言记账解析。
 * 开发环境下通过 Vite 代理请求，减轻浏览器直连跨域问题。
 */

export type QwenLedgerParseResult = {
  amount: number;
  category: string;
  type: 'income' | 'expense';
  date: string;
};

export type QwenLedgerErrorCode =
  | 'no_api_key'
  | 'network'
  | 'auth'
  | 'quota'
  | 'bad_response'
  | 'parse'
  | 'validation'
  | 'unknown';

export class QwenLedgerError extends Error {
  constructor(
    message: string,
    public readonly code: QwenLedgerErrorCode,
    public readonly causeDetail?: unknown,
  ) {
    super(message);
    this.name = 'QwenLedgerError';
  }
}

const SYSTEM_PROMPT = `你是个人记账助手。用户会用中文描述收支，你必须只输出一个 JSON 对象，不要 markdown，不要其它说明文字。
字段要求：
- amount: 数字，表示金额绝对值（正数）
- category: 字符串，中文分类名，例如 餐饮、交通、购物、娱乐、医疗、住房、工资、其他
- type: 只能是 "income" 或 "expense"
- date: ISO 8601 字符串（如 2026-04-03T12:00:00.000Z），若用户未说明日期则用当前日期合理推断

示例输入：今天中午吃黄焖鸡花了20元
示例输出：{"amount":20,"category":"餐饮","type":"expense","date":"2026-04-03T04:00:00.000Z"}`;

function chatCompletionsUrl(): string {
  if (import.meta.env.DEV) {
    return '/api/dashscope/compatible-mode/v1/chat/completions';
  }
  return 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions';
}

function stripMarkdownJsonFence(text: string): string {
  let s = text.trim();
  const fence = /^```(?:json)?\s*([\s\S]*?)```$/m.exec(s);
  if (fence) s = fence[1].trim();
  return s;
}

function asRecord(v: unknown): Record<string, unknown> | null {
  return v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
}

function normalizeParsed(raw: Record<string, unknown>): QwenLedgerParseResult {
  const amountNum = typeof raw.amount === 'number' ? raw.amount : Number(raw.amount);
  if (!Number.isFinite(amountNum) || amountNum <= 0) {
    throw new QwenLedgerError('未能识别有效金额，请写明具体数字', 'validation');
  }

  const category = String(raw.category ?? '').trim();
  if (!category) {
    throw new QwenLedgerError('未能识别分类，请说明消费或收入类型', 'validation');
  }

  const typeRaw = String(raw.type ?? '').toLowerCase();
  if (typeRaw !== 'income' && typeRaw !== 'expense') {
    throw new QwenLedgerError('收支类型不明确，请说明是收入还是支出', 'validation');
  }

  let dateStr = String(raw.date ?? '').trim();
  const d = dateStr ? new Date(dateStr) : new Date();
  if (Number.isNaN(d.getTime())) {
    dateStr = new Date().toISOString();
  } else {
    dateStr = d.toISOString();
  }

  return {
    amount: Math.abs(amountNum),
    category,
    type: typeRaw,
    date: dateStr,
  };
}

function messageFromDashScopeBody(body: unknown): string {
  const b = asRecord(body);
  if (!b) return '';
  const choices = b.choices;
  if (!Array.isArray(choices) || choices.length === 0) return '';
  const c0 = asRecord(choices[0]);
  const msg = c0 ? asRecord(c0.message) : null;
  if (!msg) return '';
  return String(msg.content ?? '').trim();
}

function friendlyHttpError(status: number, body: unknown): QwenLedgerError {
  const b = asRecord(body);
  const errObj = b ? asRecord(b.error) : null;
  const msg = (errObj && typeof errObj.message === 'string' && errObj.message) || '';

  if (status === 401 || status === 403) {
    return new QwenLedgerError('API Key 无效或无权访问，请在设置中检查通义千问密钥', 'auth', body);
  }
  if (status === 429) {
    return new QwenLedgerError('请求过于频繁或额度不足，请稍后再试', 'quota', body);
  }
  if (status >= 500) {
    return new QwenLedgerError('通义千问服务暂时不可用，请稍后重试', 'unknown', body);
  }
  return new QwenLedgerError(
    msg ? `服务返回：${msg}` : `请求失败（${status}），请稍后重试`,
    'bad_response',
    body,
  );
}

/**
 * 调用千问，将自然语言解析为记账字段。
 */
export async function parseLedgerFromNaturalLanguage(
  userText: string,
  apiKey: string,
): Promise<QwenLedgerParseResult> {
  const trimmed = userText.trim();
  if (!trimmed) {
    throw new QwenLedgerError('请先输入记账内容', 'validation');
  }

  const key = apiKey.trim();
  if (!key) {
    throw new QwenLedgerError('请先在设置页填写并保存通义千问 API Key', 'no_api_key');
  }

  let res: Response;
  try {
    res = await fetch(chatCompletionsUrl(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: 'qwen-turbo',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: trimmed },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.2,
      }),
    });
  } catch (e) {
    throw new QwenLedgerError(
      import.meta.env.DEV
        ? '网络异常：可能是跨域被拦截。请使用 npm run dev 启动（已配置代理），或为线上环境配置 API 转发'
        : '网络异常，请检查网络连接；若部署在静态站点，可能需在服务端转发千问请求',
      'network',
      e,
    );
  }

  let body: unknown;
  try {
    body = await res.json();
  } catch {
    body = null;
  }

  if (!res.ok) {
    throw friendlyHttpError(res.status, body);
  }

  const content = messageFromDashScopeBody(body);
  if (!content) {
    throw new QwenLedgerError('模型未返回内容，请换一句描述再试', 'bad_response', body);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(stripMarkdownJsonFence(content));
  } catch (e) {
    throw new QwenLedgerError('智能解析失败：返回内容不是合法 JSON，请简化描述后重试', 'parse', e);
  }

  const rec = asRecord(parsed);
  if (!rec) {
    throw new QwenLedgerError('解析结果格式异常，请换一种说法试试', 'parse');
  }

  try {
    return normalizeParsed(rec);
  } catch (e) {
    if (e instanceof QwenLedgerError) throw e;
    throw new QwenLedgerError('解析结果校验未通过，请补充金额或分类信息', 'validation', e);
  }
}

/** Map error to user-facing Chinese message (fallback if not QwenLedgerError). */
export function getLedgerAiUserMessage(err: unknown): string {
  if (err instanceof QwenLedgerError) return err.message;
  if (err instanceof Error) return err.message || '发生未知错误，请稍后重试';
  return '发生未知错误，请稍后重试';
}
