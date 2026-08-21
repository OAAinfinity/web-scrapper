/**
 * Data Cleaning & Normalization Utilities
 */

export function cleanRecordValue(val: any, fieldType: string, options: {
  trimWhitespace?: boolean;
  parseNumericValues?: boolean;
  normalizeDates?: boolean;
}): any {
  if (val === null || val === undefined) return '';

  let cleaned = val;

  if (typeof cleaned === 'string') {
    if (options.trimWhitespace) {
      cleaned = cleaned.replace(/\s+/g, ' ').trim();
    }
  }

  if (options.parseNumericValues) {
    if (fieldType === 'currency' || fieldType === 'number') {
      if (typeof cleaned === 'string') {
        // Strip non-numeric except decimal point and minus
        const numMatch = cleaned.replace(/,/g, '').match(/-?\d+(\.\d+)?/);
        if (numMatch) {
          const parsed = parseFloat(numMatch[0]);
          if (!isNaN(parsed)) return parsed;
        }
      }
    }
    if (fieldType === 'number' && typeof cleaned === 'string') {
      const parsed = Number(cleaned.replace(/[^\d.-]/g, ''));
      if (!isNaN(parsed)) return parsed;
    }
  }

  if (options.normalizeDates && fieldType === 'date' && typeof cleaned === 'string') {
    const timestamp = Date.parse(cleaned);
    if (!isNaN(timestamp)) {
      return new Date(timestamp).toISOString().split('T')[0];
    }
  }

  return cleaned;
}

export function cleanDataset(records: Record<string, any>[], fields: { key: string; type: string }[], options: {
  removeDuplicates?: boolean;
  trimWhitespace?: boolean;
  parseNumericValues?: boolean;
  normalizeDates?: boolean;
  filterEmptyRecords?: boolean;
}): Record<string, any>[] {
  if (!records || !Array.isArray(records)) return [];

  let result = records.map(row => {
    const newRow: Record<string, any> = {};
    for (const [key, value] of Object.entries(row)) {
      const fieldDef = fields.find(f => f.key === key);
      const fieldType = fieldDef ? fieldDef.type : 'string';
      newRow[key] = cleanRecordValue(value, fieldType, options);
    }
    return newRow;
  });

  if (options.filterEmptyRecords) {
    result = result.filter(row => {
      const values = Object.values(row);
      return values.some(v => v !== '' && v !== null && v !== undefined);
    });
  }

  if (options.removeDuplicates) {
    const seen = new Set<string>();
    result = result.filter(row => {
      const rowKey = JSON.stringify(row);
      if (seen.has(rowKey)) return false;
      seen.add(rowKey);
      return true;
    });
  }

  return result;
}
