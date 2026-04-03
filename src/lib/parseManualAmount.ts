export type ParseAmountResult =
  | { ok: true; value: number }
  | { ok: false; message: string };

/**
 * Parse manual amount input: half/full-width digits, spaces, CN comma.
 * Enforces positive value and at most two decimal places.
 */
export function parseManualAmountInput(raw: string): ParseAmountResult {
  const collapsed = raw
    .trim()
    .replace(/\s/g, '')
    .replace(/，/g, ',')
    .replace(/,/g, '');

  const normalized = collapsed.replace(/[０-９．]/g, (ch) => {
    if (ch === '．') return '.';
    return String.fromCharCode(ch.charCodeAt(0) - 0xfee0);
  });

  if (normalized === '' || normalized === '.') {
    return { ok: false, message: '请输入金额' };
  }

  if (!/^\d+(\.\d{0,2})?$/.test(normalized)) {
    if (normalized.includes('.') && /\.(\d{3,}|.*\.)/.test(normalized)) {
      return { ok: false, message: '金额最多保留两位小数' };
    }
    return { ok: false, message: '金额只能包含数字与至多一个小数点' };
  }

  const n = Number.parseFloat(normalized);
  if (!Number.isFinite(n) || n <= 0) {
    return { ok: false, message: '金额必须大于 0' };
  }
  if (n > 99_999_999) {
    return { ok: false, message: '金额过大，请检查后重试' };
  }

  return { ok: true, value: Math.round(n * 100) / 100 };
}
