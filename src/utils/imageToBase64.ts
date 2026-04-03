const MAX_FILE_BYTES = 12 * 1024 * 1024; // 12MB — adjust after testing qwen-vl limits

export async function fileToDataUrl(file: File): Promise<string> {
  if (file.size > MAX_FILE_BYTES) {
    throw new Error(`图片过大（超过 ${Math.round(MAX_FILE_BYTES / 1024 / 1024)}MB），请选择较小的照片`);
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const r = reader.result;
      if (typeof r === 'string') resolve(r);
      else reject(new Error('读取图片失败'));
    };
    reader.onerror = () => reject(new Error('读取图片失败'));
    reader.readAsDataURL(file);
  });
}

/** Split data URL into MIME and raw base64 (no data: prefix). */
export function dataUrlToBase64Parts(dataUrl: string): { mime: string; base64: string } | null {
  const m = /^data:([^;]+);base64,(.+)$/i.exec(dataUrl.trim());
  if (!m) return null;
  return { mime: m[1], base64: m[2] };
}

// TODO: optional downscale via canvas for very large receipts before API (width cap e.g. 2048px)
