const SEPARATOR = ',';

export function csvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') return String(value);

  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function toCsv(
  header: string[],
  rows: Array<Array<string | number | null>>,
): string {
  const lines = [header, ...rows].map((row) =>
    row.map(csvCell).join(SEPARATOR),
  );
  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}
