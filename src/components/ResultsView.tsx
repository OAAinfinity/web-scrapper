import React, { useState, useMemo } from 'react';
import {
  Download,
  Table as TableIcon,
  LayoutGrid,
  Search,
  ArrowUpDown,
  Filter,
  Copy,
  Check,
  FileSpreadsheet,
  FileCode,
  FileText,
  Sparkles,
  ExternalLink,
  Info,
  Maximize2,
  X
} from 'lucide-react';
import {
  exportToCSV,
  exportToJSON,
  exportToJSONL,
  exportToXML,
  exportToMarkdown,
  copyToClipboard
} from '../utils/exportUtils';

interface ResultsViewProps {
  records: Record<string, any>[];
  totalRecords: number;
  pagesScraped: number;
  executionTimeMs?: number;
  entityName?: string;
  sourceUrl?: string;
  onOpenAiChat: () => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  records,
  totalRecords,
  pagesScraped,
  executionTimeMs,
  entityName = 'Record',
  sourceUrl,
  onOpenAiChat,
}) => {
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [copiedFormat, setCopiedFormat] = useState<string | null>(null);
  const [selectedRow, setSelectedRow] = useState<Record<string, any> | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);

  // Extract column keys
  const columns = useMemo(() => {
    if (!records || records.length === 0) return [];
    const keys = new Set<string>();
    records.forEach((row) => {
      Object.keys(row).forEach((k) => keys.add(k));
    });
    return Array.from(keys);
  }, [records]);

  // Filter and Sort
  const processedRecords = useMemo(() => {
    let list = [...records];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((row) =>
        Object.values(row).some((val) => String(val).toLowerCase().includes(q))
      );
    }

    if (sortColumn) {
      list.sort((a, b) => {
        const valA = a[sortColumn];
        const valB = b[sortColumn];

        if (typeof valA === 'number' && typeof valB === 'number') {
          return sortDirection === 'asc' ? valA - valB : valB - valA;
        }

        const strA = String(valA || '').toLowerCase();
        const strB = String(valB || '').toLowerCase();
        return sortDirection === 'asc' ? strA.localeCompare(strB) : strB.localeCompare(strA);
      });
    }

    return list;
  }, [records, searchQuery, sortColumn, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(processedRecords.length / pageSize) || 1;
  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return processedRecords.slice(start, start + pageSize);
  }, [processedRecords, currentPage, pageSize]);

  const handleSort = (col: string) => {
    if (sortColumn === col) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(col);
      setSortDirection('asc');
    }
  };

  const handleCopyMarkdown = async () => {
    const md = exportToMarkdown(processedRecords);
    const success = await copyToClipboard(md);
    if (success) {
      setCopiedFormat('markdown');
      setTimeout(() => setCopiedFormat(null), 2000);
    }
  };

  const handleCopyJSON = async () => {
    const success = await copyToClipboard(JSON.stringify(processedRecords, null, 2));
    if (success) {
      setCopiedFormat('json');
      setTimeout(() => setCopiedFormat(null), 2000);
    }
  };

  if (!records || records.length === 0) {
    return (
      <div className="p-8 text-center bg-[#101014] rounded-2xl border border-[#1E1E26]">
        <p className="text-slate-400 text-sm">No extracted records to display yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Top Action & Metrics Bar */}
      <div className="bg-[#101014] rounded-2xl border border-[#1E1E26] p-4 sm:p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left: Summary Metrics */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-6">
          <div>
            <span className="text-xs text-slate-400 uppercase tracking-wider block font-semibold">Total Extracted</span>
            <span className="text-xl font-bold text-white">{totalRecords.toLocaleString()} {entityName}s</span>
          </div>

          <div className="h-8 w-px bg-[#1E1E26] hidden sm:block"></div>

          <div>
            <span className="text-xs text-slate-400 uppercase tracking-wider block font-semibold">Pages Crawled</span>
            <span className="text-base font-bold text-slate-200">{pagesScraped} Page{pagesScraped > 1 ? 's' : ''}</span>
          </div>

          {executionTimeMs !== undefined && (
            <>
              <div className="h-8 w-px bg-[#1E1E26] hidden sm:block"></div>
              <div>
                <span className="text-xs text-slate-400 uppercase tracking-wider block font-semibold">Execution Time</span>
                <span className="text-base font-bold text-slate-200">{(executionTimeMs / 1000).toFixed(2)}s</span>
              </div>
            </>
          )}
        </div>

        {/* Right: AI Chat Button & Export Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Ask AI Assistant Button */}
          <button
            id="btn-open-data-chat"
            onClick={onOpenAiChat}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#181822] hover:bg-[#20202E] text-white text-xs font-semibold border border-[#2A2A3A] transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Chat with Data (AI)</span>
          </button>

          {/* Export Dropdown / Buttons */}
          <div className="relative">
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shadow-md shadow-emerald-950/50 transition"
            >
              <Download className="w-3.5 h-3.5 text-slate-950" />
              <span>Export Dataset</span>
            </button>

            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-[#14141C] rounded-xl shadow-2xl border border-[#262634] py-2 z-50 animate-in fade-in">
                <div className="px-3 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Download Formats
                </div>
                <button
                  onClick={() => {
                    exportToCSV(processedRecords, `${entityName.toLowerCase()}_scraped.csv`);
                    setShowExportMenu(false);
                  }}
                  className="w-full px-3 py-2 text-left text-xs text-slate-200 hover:bg-[#1E1E2A] flex items-center gap-2"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                  <span>CSV File (.csv)</span>
                </button>
                <button
                  onClick={() => {
                    exportToJSON(processedRecords, `${entityName.toLowerCase()}_scraped.json`);
                    setShowExportMenu(false);
                  }}
                  className="w-full px-3 py-2 text-left text-xs text-slate-200 hover:bg-[#1E1E2A] flex items-center gap-2"
                >
                  <FileCode className="w-4 h-4 text-indigo-400" />
                  <span>JSON File (.json)</span>
                </button>
                <button
                  onClick={() => {
                    exportToJSONL(processedRecords, `${entityName.toLowerCase()}_scraped.jsonl`);
                    setShowExportMenu(false);
                  }}
                  className="w-full px-3 py-2 text-left text-xs text-slate-200 hover:bg-[#1E1E2A] flex items-center gap-2"
                >
                  <FileCode className="w-4 h-4 text-purple-400" />
                  <span>JSON Lines (.jsonl)</span>
                </button>
                <button
                  onClick={() => {
                    exportToXML(processedRecords, `${entityName.toLowerCase()}_scraped.xml`);
                    setShowExportMenu(false);
                  }}
                  className="w-full px-3 py-2 text-left text-xs text-slate-200 hover:bg-[#1E1E2A] flex items-center gap-2"
                >
                  <FileText className="w-4 h-4 text-amber-400" />
                  <span>XML Feed (.xml)</span>
                </button>

                <div className="border-t border-[#22222E] my-1"></div>
                <div className="px-3 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Copy to Clipboard
                </div>
                <button
                  onClick={handleCopyMarkdown}
                  className="w-full px-3 py-2 text-left text-xs text-slate-200 hover:bg-[#1E1E2A] flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                    <span>Markdown Table</span>
                  </span>
                  {copiedFormat === 'markdown' && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                </button>
                <button
                  onClick={handleCopyJSON}
                  className="w-full px-3 py-2 text-left text-xs text-slate-200 hover:bg-[#1E1E2A] flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                    <span>JSON Object</span>
                  </span>
                  {copiedFormat === 'json' && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Filter and View Mode Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#101014] p-3 rounded-xl border border-[#1E1E26]">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder={`Filter ${records.length} records...`}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-[#262634] focus:outline-emerald-500 bg-[#0A0A0E] text-slate-100 placeholder:text-slate-500"
          />
        </div>

        {/* View Mode Toggle & Page Size */}
        <div className="flex items-center gap-3 self-end sm:self-auto">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <span>Rows:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="text-xs bg-[#0A0A0E] border border-[#262634] text-slate-200 rounded px-2 py-1"
            >
              <option value={10}>10</option>
              <option value={15}>15</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>

          <div className="flex rounded-lg border border-[#262634] p-0.5 bg-[#0A0A0E]">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-md text-xs font-medium transition ${
                viewMode === 'table' ? 'bg-[#1C1C26] shadow-xs text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Table View"
            >
              <TableIcon className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded-md text-xs font-medium transition ${
                viewMode === 'cards' ? 'bg-[#1C1C26] shadow-xs text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Cards Gallery View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content: Table or Cards */}
      {viewMode === 'table' ? (
        <div className="bg-[#101014] rounded-2xl border border-[#1E1E26] shadow-xl overflow-hidden">
          <div className="overflow-x-auto max-h-[600px]">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#0C0C10] sticky top-0 z-10 border-b border-[#1E1E26]">
                <tr>
                  <th className="py-3 px-3.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider w-12 text-center">
                    #
                  </th>
                  {columns.map((col) => (
                    <th
                      key={col}
                      onClick={() => handleSort(col)}
                      className="py-3 px-3.5 text-[11px] font-bold text-slate-300 uppercase tracking-wider cursor-pointer hover:bg-[#161620] transition select-none"
                    >
                      <div className="flex items-center gap-1.5">
                        <span>{col.replace(/_/g, ' ')}</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-500" />
                      </div>
                    </th>
                  ))}
                  <th className="py-3 px-3.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-right w-16">
                    View
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1A22]">
                {paginatedRecords.map((row, idx) => {
                  const globalIdx = (currentPage - 1) * pageSize + idx + 1;
                  return (
                    <tr key={idx} className="hover:bg-[#14141C] transition-colors">
                      <td className="py-2.5 px-3.5 text-center text-slate-500 font-mono text-[11px]">
                        {globalIdx}
                      </td>
                      {columns.map((col) => {
                        const val = row[col];
                        const isUrl = typeof val === 'string' && (val.startsWith('http://') || val.startsWith('https://'));
                        const isImage = isUrl && (val.match(/\.(jpg|jpeg|png|webp|gif|svg)/i) || col.includes('image') || col.includes('thumbnail'));

                        return (
                          <td key={col} className="py-2.5 px-3.5 text-slate-300 max-w-xs truncate">
                            {isImage ? (
                              <div className="flex items-center gap-2">
                                <img
                                  src={val}
                                  alt={col}
                                  referrerPolicy="no-referrer"
                                  className="w-7 h-7 object-cover rounded border border-[#262634]"
                                  onError={(e) => {
                                    (e.target as HTMLElement).style.display = 'none';
                                  }}
                                />
                                <span className="font-mono text-[10px] text-slate-400 truncate">{val}</span>
                              </div>
                            ) : isUrl ? (
                              <a
                                href={val}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1 hover:underline truncate"
                              >
                                <span className="truncate">{val}</span>
                                <ExternalLink className="w-3 h-3 shrink-0" />
                              </a>
                            ) : typeof val === 'number' ? (
                              <span className="font-mono font-medium text-emerald-300">{val}</span>
                            ) : (
                              <span>{String(val ?? '')}</span>
                            )}
                          </td>
                        );
                      })}
                      <td className="py-2.5 px-3.5 text-right">
                        <button
                          onClick={() => setSelectedRow(row)}
                          className="p-1 text-slate-400 hover:text-slate-100 hover:bg-[#1C1C28] rounded"
                          title="Inspect Record Details"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          <div className="px-4 py-3 border-t border-[#1E1E26] bg-[#0C0C10] flex items-center justify-between text-xs text-slate-400">
            <div>
              Showing <span className="font-semibold text-slate-200">{(currentPage - 1) * pageSize + 1}</span> to{' '}
              <span className="font-semibold text-slate-200">
                {Math.min(currentPage * pageSize, processedRecords.length)}
              </span>{' '}
              of <span className="font-semibold text-slate-200">{processedRecords.length}</span> results
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="px-2.5 py-1 rounded border border-[#262634] bg-[#14141C] text-slate-200 disabled:opacity-40 hover:bg-[#1C1C26] transition"
              >
                Previous
              </button>
              <span className="px-2 font-medium text-slate-300">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-2.5 py-1 rounded border border-[#262634] bg-[#14141C] text-slate-200 disabled:opacity-40 hover:bg-[#1C1C26] transition"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Cards Gallery View */
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {paginatedRecords.map((row, idx) => {
              // Look for image or title
              const imageCol = columns.find((c) => c.includes('image') || c.includes('thumb') || String(row[c]).match(/\.(jpg|png|webp)/i));
              const titleCol = columns.find((c) => c.includes('title') || c.includes('name') || c.includes('quote')) || columns[0];
              const priceCol = columns.find((c) => c.includes('price') || c.includes('rate') || c.includes('salary'));

              return (
                <div
                  key={idx}
                  onClick={() => setSelectedRow(row)}
                  className="bg-[#101014] rounded-xl border border-[#1E1E26] hover:border-[#2C2C3C] hover:shadow-lg transition p-4 flex flex-col justify-between cursor-pointer group"
                >
                  <div>
                    {imageCol && row[imageCol] && (
                      <div className="w-full h-36 bg-[#08080C] rounded-lg overflow-hidden mb-3 border border-[#1E1E26]">
                        <img
                          src={row[imageCol]}
                          alt={row[titleCol] || 'Item'}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                          onError={(e) => {
                            (e.target as HTMLElement).parentElement!.style.display = 'none';
                          }}
                        />
                      </div>
                    )}

                    <h4 className="font-bold text-sm text-slate-100 line-clamp-2 mb-2">
                      {row[titleCol] || 'Unnamed Record'}
                    </h4>

                    <div className="space-y-1 text-xs text-slate-400">
                      {columns
                        .filter((c) => c !== titleCol && c !== imageCol)
                        .slice(0, 4)
                        .map((c) => (
                          <div key={c} className="flex items-center justify-between text-[11px]">
                            <span className="text-slate-500 capitalize">{c.replace(/_/g, ' ')}:</span>
                            <span className="font-medium text-slate-300 truncate max-w-[140px]">
                              {String(row[c] ?? '')}
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>

                  {priceCol && row[priceCol] && (
                    <div className="mt-3 pt-2 border-t border-[#1E1E26] flex items-center justify-between">
                      <span className="text-xs font-semibold text-emerald-400">{row[priceCol]}</span>
                      <span className="text-[10px] text-slate-500 flex items-center gap-1 group-hover:text-slate-300">
                        Details <ExternalLink className="w-3 h-3" />
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Cards Pagination */}
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 rounded-lg border border-[#262634] bg-[#14141C] text-slate-200 text-xs disabled:opacity-40 hover:bg-[#1C1C26]"
            >
              Previous
            </button>
            <span className="text-xs text-slate-400">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 rounded-lg border border-[#262634] bg-[#14141C] text-slate-200 text-xs disabled:opacity-40 hover:bg-[#1C1C26]"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Row Detail Inspector Modal */}
      {selectedRow && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-[#101014] rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-[#262634] space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#1E1E26] pb-3">
              <h3 className="font-bold text-base text-white">Record Inspection</h3>
              <button
                onClick={() => setSelectedRow(null)}
                className="text-slate-400 hover:text-white p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-3 pr-1">
              {Object.entries(selectedRow).map(([k, v]) => (
                <div key={k} className="bg-[#0A0A0E] p-3 rounded-xl border border-[#1E1E26]">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    {k.replace(/_/g, ' ')}
                  </span>
                  {typeof v === 'string' && (v.startsWith('http://') || v.startsWith('https://')) ? (
                    <a
                      href={v}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-emerald-400 hover:underline flex items-center gap-1 font-mono break-all"
                    >
                      {v} <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  ) : (
                    <span className="text-xs font-mono text-slate-200 break-words whitespace-pre-wrap">
                      {typeof v === 'object' ? JSON.stringify(v, null, 2) : String(v ?? '')}
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-[#1E1E26] flex justify-end gap-2">
              <button
                onClick={async () => {
                  await copyToClipboard(JSON.stringify(selectedRow, null, 2));
                  setCopiedFormat('row');
                  setTimeout(() => setCopiedFormat(null), 2000);
                }}
                className="px-3 py-1.5 rounded-lg border border-[#262634] text-xs font-medium text-slate-300 hover:text-white hover:bg-[#1A1A24] flex items-center gap-1.5"
              >
                {copiedFormat === 'row' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy JSON</span>
              </button>
              <button
                onClick={() => setSelectedRow(null)}
                className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shadow-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
