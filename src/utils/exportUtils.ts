/**
 * Export Utilities for Scraped Data
 */

export function exportToCSV(data: Record<string, any>[], filename = 'scraped_data.csv') {
  if (!data || data.length === 0) return;

  const headers = Object.keys(data[0]);
  const csvRows: string[] = [];

  // Header row
  csvRows.push(headers.map(h => `"${String(h).replace(/"/g, '""')}"`).join(','));

  // Data rows
  for (const row of data) {
    const values = headers.map(header => {
      const val = row[header] ?? '';
      const strVal = typeof val === 'object' ? JSON.stringify(val) : String(val);
      return `"${strVal.replace(/"/g, '""')}"`;
    });
    csvRows.push(values.join(','));
  }

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, filename);
}

export function exportToJSON(data: Record<string, any>[], filename = 'scraped_data.json') {
  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
  triggerDownload(blob, filename);
}

export function exportToJSONL(data: Record<string, any>[], filename = 'scraped_data.jsonl') {
  const jsonlStr = data.map(item => JSON.stringify(item)).join('\n');
  const blob = new Blob([jsonlStr], { type: 'application/x-ndjson;charset=utf-8;' });
  triggerDownload(blob, filename);
}

export function exportToXML(data: Record<string, any>[], filename = 'scraped_data.xml') {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<dataset>\n';
  
  data.forEach((item, index) => {
    xml += `  <record id="${index + 1}">\n`;
    for (const [key, value] of Object.entries(item)) {
      const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, '_');
      const valStr = String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
      xml += `    <${safeKey}>${valStr}</${safeKey}>\n`;
    }
    xml += '  </record>\n';
  });
  
  xml += '</dataset>';

  const blob = new Blob([xml], { type: 'application/xml;charset=utf-8;' });
  triggerDownload(blob, filename);
}

export function exportToMarkdown(data: Record<string, any>[]): string {
  if (!data || data.length === 0) return '';
  const headers = Object.keys(data[0]);
  
  let md = `| ${headers.join(' | ')} |\n`;
  md += `| ${headers.map(() => '---').join(' | ')} |\n`;
  
  for (const row of data) {
    md += `| ${headers.map(h => String(row[h] ?? '').replace(/\|/g, '\\|')).join(' | ')} |\n`;
  }
  
  return md;
}

export function copyToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => false);
  }
  return Promise.resolve(false);
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
