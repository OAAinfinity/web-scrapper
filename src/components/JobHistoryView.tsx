import React, { useState } from 'react';
import { ScrapingJob } from '../types';
import {
  History,
  Clock,
  Globe,
  Download,
  Play,
  Trash2,
  ExternalLink,
  Search,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  FileCode,
  Sparkles
} from 'lucide-react';
import { exportToCSV, exportToJSON } from '../utils/exportUtils';

interface JobHistoryViewProps {
  jobs: ScrapingJob[];
  onLoadJob: (job: ScrapingJob) => void;
  onDeleteJob: (id: string) => void;
  onClearAll: () => void;
}

export const JobHistoryView: React.FC<JobHistoryViewProps> = ({
  jobs,
  onLoadJob,
  onDeleteJob,
  onClearAll,
}) => {
  const [search, setSearch] = useState('');

  const filteredJobs = jobs.filter((j) =>
    j.url.toLowerCase().includes(search.toLowerCase()) ||
    j.prompt.toLowerCase().includes(search.toLowerCase()) ||
    j.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header & Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#1E1E26]">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <History className="w-5 h-5 text-emerald-400" />
            <span>Saved Projects & Scraping History</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Access previous extraction runs, inspect historical payloads, and re-trigger scrapers with 1-click.
          </p>
        </div>

        {jobs.length > 0 && (
          <button
            onClick={onClearAll}
            className="text-xs text-rose-400 hover:text-rose-300 font-medium self-start sm:self-auto hover:bg-rose-950/40 px-3 py-1.5 rounded-lg border border-rose-900/50 transition"
          >
            Clear History
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-3 bg-[#101014] p-3 rounded-xl border border-[#1E1E26]">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search past jobs by domain, prompt, or title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-[#262634] focus:outline-emerald-500 bg-[#0A0A0E] text-slate-100 placeholder:text-slate-500"
          />
        </div>
        <span className="text-xs text-slate-400 font-medium whitespace-nowrap">
          {filteredJobs.length} Job{filteredJobs.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Jobs Grid / List */}
      {filteredJobs.length === 0 ? (
        <div className="bg-[#101014] rounded-2xl border border-[#1E1E26] p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#181822] border border-[#22222E] flex items-center justify-center mx-auto text-slate-500">
            <History className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-200 text-sm">No Scraping History Yet</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            When you run scraping tasks in the studio, your schemas, records, and crawl metrics will be recorded here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {filteredJobs.map((job) => {
            const dateStr = new Date(job.createdAt).toLocaleString();

            return (
              <div
                key={job.id}
                className="bg-[#101014] rounded-2xl border border-[#1E1E26] p-4 sm:p-5 hover:border-[#2A2A38] hover:shadow-lg transition flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                {/* Left Job Info */}
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-white truncate">{job.title}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider bg-emerald-950/60 text-emerald-300 border border-emerald-800/60 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      Completed
                    </span>
                    {job.schema?.entityName && (
                      <span className="text-[10px] font-semibold bg-[#181824] text-slate-300 border border-[#242434] px-2 py-0.5 rounded">
                        Entity: {job.schema.entityName}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono truncate">
                    <Globe className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <a
                      href={job.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline text-emerald-400 truncate"
                    >
                      {job.url}
                    </a>
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-1 italic">
                    "{job.prompt}"
                  </p>

                  <div className="flex items-center gap-4 text-[11px] text-slate-500 pt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      {dateStr}
                    </span>
                    <span>•</span>
                    <span className="font-semibold text-slate-300">{job.totalRecords} Records</span>
                    <span>•</span>
                    <span>{job.pagesScraped} Page{job.pagesScraped > 1 ? 's' : ''}</span>
                    {job.executionTimeMs && (
                      <>
                        <span>•</span>
                        <span>{(job.executionTimeMs / 1000).toFixed(1)}s runtime</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                  <button
                    onClick={() => onLoadJob(job)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shadow-sm transition"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Open in Studio</span>
                  </button>

                  <button
                    onClick={() => exportToCSV(job.results, `${job.schema?.entityName || 'scraped'}_data.csv`)}
                    className="p-2 rounded-xl border border-[#262634] text-slate-300 hover:bg-[#181824] hover:text-emerald-400 transition"
                    title="Export as CSV"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => exportToJSON(job.results, `${job.schema?.entityName || 'scraped'}_data.json`)}
                    className="p-2 rounded-xl border border-[#262634] text-slate-300 hover:bg-[#181824] hover:text-indigo-400 transition"
                    title="Export as JSON"
                  >
                    <FileCode className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => onDeleteJob(job.id)}
                    className="p-2 rounded-xl border border-[#262634] text-slate-500 hover:text-rose-400 hover:bg-rose-950/30 transition"
                    title="Delete Job"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
