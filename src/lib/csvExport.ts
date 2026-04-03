import type { Transaction } from '@/types';

function escapeCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/** Build CSV with UTF-8 BOM for Excel compatibility. */
export function transactionsToCsv(rows: Transaction[]): string {
  const header = ['id', 'amount', 'type', 'category', 'method', 'date', 'note'];
  const lines = [
    header.join(','),
    ...rows.map((r) =>
      [
        escapeCell(r.id),
        String(r.amount),
        escapeCell(r.type),
        escapeCell(r.category),
        escapeCell(r.method),
        escapeCell(r.date),
        escapeCell(r.note ?? ''),
      ].join(','),
    ),
  ];
  return `\uFEFF${lines.join('\r\n')}`;
}

export function downloadCsv(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
