import type { QwenLedgerParseResult } from '@/utils/qwenLedger';
import { QwenLedgerError } from '@/utils/qwenLedger';

/**
 * Receipt / ticket image → ledger fields via Qwen-VL (DashScope multimodal).
 * Stub: wire HTTP body with image + system prompt; reuse JSON parsing from qwenLedger if possible.
 */
export async function parseLedgerFromReceiptImage(
  _imageBase64: string,
  _mimeType: string,
  apiKey: string,
): Promise<QwenLedgerParseResult> {
  const key = apiKey.trim();
  if (!key) {
    throw new QwenLedgerError('请先在设置页填写并保存通义千问 API Key', 'no_api_key');
  }

  void _imageBase64;
  void _mimeType;

  // TODO: POST to DashScope compatible-mode or native VL endpoint, e.g. model `qwen-vl-plus`
  // TODO: messages: [{ role: 'user', content: [{ type: 'image_url', image_url: { url: `data:${mime};base64,${b64}` }}, { type: 'text', text: '...' }] }]
  // TODO: Parse assistant content as JSON → same shape as text path (amount, category, type, date)
  // TODO: Dev proxy: extend vite proxy if VL path differs from chat completions

  throw new QwenLedgerError('拍照识别接口尚在开发，请先用「智能文字」或「手动记账」', 'unknown');
}
