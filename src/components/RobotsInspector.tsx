import React, { useState } from 'react';
import { ShieldCheck, Search, AlertTriangle, CheckCircle2, XCircle, Info, ExternalLink } from 'lucide-react';
import { RobotsReport } from '../types';

export const RobotsInspector: React.FC = () => {
  const [url, setUrl] = useState('https://books.toscrape.com');
  const [isLoading, setIsLoading] = useState(false);
  const [report, setReport] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setIsLoading(true);
    setError(null);
    setReport(null);

    try {
      const res = await fetch('/api/scrape/robots-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to inspect robots.txt');
      setReport(data.report);
    } catch (err: any) {
      setError(err.message || 'Could not fetch robots.txt');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-2 border-b border-[#1E1E26]">
        <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <span>Robots.txt & Ethical Scraping Inspector</span>
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Verify target website crawler policies, check Disallow directives, and adhere to responsible scraping standards.
        </p>
      </div>

      {/* Input Form */}
      <form onSubmit={handleCheck} className="bg-[#101014] p-4 sm:p-5 rounded-2xl border border-[#1E1E26] shadow-md flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
          <input
            type="text"
            placeholder="Enter any domain or URL (e.g. https://wikipedia.org or https://books.toscrape.com)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs font-mono rounded-xl border border-[#262634] focus:outline-emerald-500 bg-[#0A0A0E] text-slate-100 placeholder:text-slate-500"
            required
          />
        </div>
        <button
          type="submit"
          disabled={isLoading || !url.trim()}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shadow-sm disabled:opacity-50 transition"
        >
          {isLoading ? 'Checking Compliance...' : 'Inspect Robots.txt'}
        </button>
      </form>

      {/* Error */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-900/50 text-xs text-rose-300">
          {error}
        </div>
      )}

      {/* Result Card */}
      {report && (
        <div className="bg-[#101014] rounded-2xl border border-[#1E1E26] shadow-xl p-6 space-y-5 animate-in fade-in">
          {/* Status Badge */}
          <div className="flex items-center justify-between flex-wrap gap-3 pb-4 border-b border-[#1E1E26]">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Compliance Verdict</span>
              <div className="flex items-center gap-2 mt-1">
                {report.recommendation === 'allowed' ? (
                  <span className="flex items-center gap-1.5 text-sm font-bold text-emerald-300 bg-emerald-950/60 border border-emerald-800/60 px-3 py-1 rounded-full">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Crawling Allowed (Compliant)
                  </span>
                ) : report.recommendation === 'restricted' ? (
                  <span className="flex items-center gap-1.5 text-sm font-bold text-amber-300 bg-amber-950/60 border border-amber-800/60 px-3 py-1 rounded-full">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    Restricted Path Detected
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-sm font-bold text-rose-300 bg-rose-950/60 border border-rose-800/60 px-3 py-1 rounded-full">
                    <XCircle className="w-4 h-4 text-rose-400" />
                    Crawling Disallowed
                  </span>
                )}
              </div>
            </div>

            <div className="text-right">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">File Status</span>
              <span className="text-xs font-semibold text-slate-200">
                {report.hasRobotsTxt ? 'robots.txt Found' : 'No robots.txt (Open Access)'}
              </span>
            </div>
          </div>

          {/* Notes */}
          <div className="p-3.5 rounded-xl bg-[#0A0A0E] border border-[#1E1E26] text-xs text-slate-300 flex items-start gap-2">
            <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-white">Analysis: </span>
              {report.notes}
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl border border-[#1E1E26] bg-[#0A0A0E] space-y-2">
              <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">
                Disallowed Paths ({report.disallowedPaths?.length || 0})
              </h4>
              {report.disallowedPaths && report.disallowedPaths.length > 0 ? (
                <div className="max-h-48 overflow-y-auto space-y-1 font-mono text-[11px] text-rose-400 bg-[#14141C] p-2 rounded border border-[#22222E]">
                  {report.disallowedPaths.map((p: string, i: number) => (
                    <div key={i}>Disallow: {p}</div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-xs">No explicit disallow directives found for wildcard crawlers.</p>
              )}
            </div>

            <div className="p-4 rounded-xl border border-[#1E1E26] bg-[#0A0A0E] space-y-2">
              <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">Crawler Best Practices</h4>
              <ul className="list-disc pl-4 space-y-1 text-slate-400 text-[11px]">
                <li>Maintain a polite delay between requests (min 500ms).</li>
                <li>Set a descriptive User-Agent header so webmasters can identify requests.</li>
                <li>Avoid scraping behind login screens unless authorized.</li>
                <li>Cache scraped data to prevent repetitive traffic overhead.</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
