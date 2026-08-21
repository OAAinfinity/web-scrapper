import React, { useState } from 'react';
import {
  Sparkles,
  Globe,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Play,
  Terminal,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Clock,
  Layers,
  ArrowRight,
  RefreshCw,
  Zap,
  Wand2,
  Database,
  ExternalLink,
  Code
} from 'lucide-react';
import { ExtractionSchema, CrawlSettings, ScrapingJob, ScrapingLogEntry } from '../types';
import { FieldRefiner } from './FieldRefiner';
import { ResultsView } from './ResultsView';
import { DataChatModal } from './DataChatModal';
import { SCRAPER_PRESETS } from '../data/presets';

interface ScraperStudioProps {
  onSaveJob: (job: ScrapingJob) => void;
  initialJob?: ScrapingJob | null;
}

const DEFAULT_SETTINGS: CrawlSettings = {
  maxPages: 1,
  requestDelayMs: 600,
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  enableJsRendering: true,
  followPagination: true,
  respectRobotsTxt: true,
  proxyLocation: 'auto',
  cleaningRules: {
    removeDuplicates: true,
    trimWhitespace: true,
    parseNumericValues: true,
    normalizeDates: true,
    filterEmptyRecords: true,
  },
};

const PROMPT_SUGGESTIONS = [
  'Extract title, price, rating, stock status, and product link',
  'Get headline, author, publication date, category, and article URL',
  'Extract company name, salary range, location, requirements, and apply link',
  'Extract quote text, speaker name, author biography URL, and topic tags',
  'Extract crypto asset name, ticker symbol, current USD price, and 24h change',
];

export const ScraperStudio: React.FC<ScraperStudioProps> = ({ onSaveJob, initialJob }) => {
  const [url, setUrl] = useState(initialJob?.url || 'https://books.toscrape.com');
  const [prompt, setPrompt] = useState(
    initialJob?.prompt || 'Get every book\'s title, price, rating, availability, and product link.'
  );
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [settings, setSettings] = useState<CrawlSettings>(initialJob?.config || DEFAULT_SETTINGS);

  // Workflow states
  const [step, setStep] = useState<'input' | 'preview_schema' | 'scraping' | 'results'>(
    initialJob?.results?.length ? 'results' : 'input'
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isScraping, setIsScraping] = useState(false);
  const [discoveredSchema, setDiscoveredSchema] = useState<ExtractionSchema | null>(
    initialJob?.schema || null
  );
  const [logs, setLogs] = useState<ScrapingLogEntry[]>(initialJob?.logs || []);
  const [results, setResults] = useState<Record<string, any>[]>(initialJob?.results || []);
  const [executionMetrics, setExecutionMetrics] = useState({
    pagesScraped: initialJob?.pagesScraped || 1,
    totalRecords: initialJob?.totalRecords || 0,
    executionTimeMs: initialJob?.executionTimeMs || 0,
  });
  const [robotsReport, setRobotsReport] = useState<any>(null);
  const [isAiChatOpen, setIsAiChatOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const addLog = (level: 'info' | 'success' | 'warn' | 'error', message: string) => {
    setLogs((prev) => [
      ...prev,
      {
        timestamp: new Date().toLocaleTimeString(),
        level,
        message,
      },
    ]);
  };

  // 1. Analyze Website & Discover Schema
  const handleAnalyze = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!url.trim()) return;

    setIsAnalyzing(true);
    setErrorMessage(null);
    setLogs([]);
    addLog('info', `Connecting to ${url}...`);
    addLog('info', `Evaluating natural language extraction intent with Gemini...`);

    try {
      const response = await fetch('/api/scrape/fetch-preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: url.trim(),
          prompt: prompt.trim(),
          userAgent: settings.userAgent,
          customHeaders: settings.customHeaders,
          cookies: settings.cookies,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to analyze target website');
      }

      setDiscoveredSchema(data.schema);
      setRobotsReport(data.robotsReport);
      addLog('success', `Detected entity '${data.schema.entityName}' with ${data.schema.fields?.length || 0} extraction fields.`);
      if (data.robotsReport) {
        addLog('info', `Robots.txt status: ${data.robotsReport.recommendation.toUpperCase()} - ${data.robotsReport.notes}`);
      }

      setStep('preview_schema');
    } catch (err: any) {
      setErrorMessage(err.message || 'Analysis failed. Check your URL or try a preset.');
      addLog('error', `Error during analysis: ${err.message}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 2. Execute Full Extraction
  const handleExecuteScrape = async () => {
    if (!discoveredSchema) return;

    setIsScraping(true);
    setStep('scraping');
    setErrorMessage(null);
    addLog('info', `Initiating autonomous crawl engine for ${url}...`);

    try {
      const response = await fetch('/api/scrape/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: url.trim(),
          prompt: prompt.trim(),
          schema: discoveredSchema,
          config: settings,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Scraping job execution failed');
      }

      setResults(data.records || []);
      setExecutionMetrics({
        pagesScraped: data.pagesScraped || 1,
        totalRecords: data.totalRecords || (data.records?.length || 0),
        executionTimeMs: data.executionTimeMs || 0,
      });

      if (data.logs && Array.isArray(data.logs)) {
        setLogs((prev) => [...prev, ...data.logs]);
      }

      setStep('results');

      // Save Job to History
      const newJob: ScrapingJob = {
        id: `job_${Date.now()}`,
        title: `${discoveredSchema.entityName} Extraction (${new URL(url.startsWith('http') ? url : `https://${url}`).hostname})`,
        url: url.trim(),
        prompt: prompt.trim(),
        status: 'completed',
        createdAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
        executionTimeMs: data.executionTimeMs,
        schema: discoveredSchema,
        config: settings,
        results: data.records || [],
        pagesScraped: data.pagesScraped || 1,
        totalRecords: data.totalRecords || 0,
        logs: [...logs, ...(data.logs || [])],
        robotsCompliant: robotsReport?.recommendation !== 'disallowed',
      };
      onSaveJob(newJob);
    } catch (err: any) {
      setErrorMessage(err.message || 'Scraping failed');
      addLog('error', `Extraction error: ${err.message}`);
      setStep('preview_schema');
    } finally {
      setIsScraping(false);
    }
  };

  const handleSelectPreset = (presetId: string) => {
    const preset = SCRAPER_PRESETS.find((p) => p.id === presetId);
    if (preset) {
      setUrl(preset.url);
      setPrompt(preset.prompt);
      setStep('input');
      setDiscoveredSchema(null);
      setResults([]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[#1E1E26]">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>Autonomous Web Scraping Studio</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-emerald-950/70 text-emerald-300 border border-emerald-800/60">
              Natural Language Directed
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Input any website URL and plain-English goals. Gemini analyzes the DOM, generates selectors, and crawls structured records.
          </p>
        </div>

        {/* Quick Presets Dropdown/Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span className="text-[11px] font-semibold text-slate-400 shrink-0">Try Live Presets:</span>
          {SCRAPER_PRESETS.slice(0, 3).map((p) => (
            <button
              key={p.id}
              onClick={() => handleSelectPreset(p.id)}
              className="text-[11px] px-2.5 py-1 rounded-lg bg-[#14141C] border border-[#262634] text-slate-300 hover:border-slate-500 hover:text-white hover:bg-[#1C1C26] font-medium shrink-0 transition"
            >
              {p.name.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Main Input Form Card */}
      <div className="bg-[#101014] rounded-2xl border border-[#1E1E26] shadow-xl p-5 sm:p-6 space-y-5">
        <form onSubmit={handleAnalyze} className="space-y-4">
          {/* URL Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-emerald-400" />
                <span>Target Website URL</span>
              </label>
              <span className="text-[11px] text-slate-400">Supports e-commerce, directories, tables, news</span>
            </div>
            <div className="relative">
              <input
                type="text"
                placeholder="https://books.toscrape.com or https://news.ycombinator.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full text-sm font-mono px-4 py-3 rounded-xl border border-[#262634] focus:outline-emerald-500 focus:ring-2 focus:ring-emerald-500/20 bg-[#0A0A0E] text-slate-100 placeholder:text-slate-500"
                required
              />
            </div>
          </div>

          {/* Prompt Textarea */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <Wand2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Describe what you want to scrape (Natural Language)</span>
              </label>
              <span className="text-[11px] text-slate-400">AI infers entity, properties, types & filters</span>
            </div>
            <textarea
              rows={3}
              placeholder="e.g. Get every product title, discounted price, rating, stock status, seller name, and product detail URL."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full text-xs leading-relaxed px-4 py-3 rounded-xl border border-[#262634] focus:outline-emerald-500 focus:ring-2 focus:ring-emerald-500/20 bg-[#0A0A0E] text-slate-100 placeholder:text-slate-500"
              required
            />

            {/* Suggestion Chips */}
            <div className="flex items-center gap-1.5 flex-wrap mt-2">
              <span className="text-[10px] font-semibold text-slate-400">Quick prompts:</span>
              {PROMPT_SUGGESTIONS.map((sugg, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setPrompt(sugg)}
                  className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#16161E] border border-[#262634] text-slate-300 hover:text-white hover:bg-[#20202C] transition"
                >
                  {sugg}
                </button>
              ))}
            </div>
          </div>

          {/* Advanced Crawler Settings Accordion */}
          <div className="border border-[#1E1E26] rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="w-full px-4 py-2.5 bg-[#14141C] hover:bg-[#1A1A24] text-xs font-semibold text-slate-300 flex items-center justify-between transition"
            >
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-400" />
                <span>Advanced Crawl & Engine Configuration</span>
                <span className="text-[10px] font-normal text-slate-400">
                  (Pagination, Rate Limits, Headers, Auth Cookies)
                </span>
              </div>
              {showAdvanced ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
            </button>

            {showAdvanced && (
              <div className="p-4 bg-[#0E0E12] border-t border-[#1E1E26] space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Max Pages */}
                  <div>
                    <label className="block font-medium text-slate-300 mb-1">Pagination Depth (Max Pages)</label>
                    <select
                      value={settings.maxPages}
                      onChange={(e) => setSettings({ ...settings, maxPages: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-lg border border-[#262634] bg-[#14141C] text-slate-200"
                    >
                      <option value={1}>1 Page (Fastest Preview)</option>
                      <option value={3}>First 3 Pages</option>
                      <option value={5}>First 5 Pages</option>
                      <option value={10}>First 10 Pages</option>
                    </select>
                  </div>

                  {/* Request Delay */}
                  <div>
                    <label className="block font-medium text-slate-300 mb-1">Polite Crawl Delay (ms)</label>
                    <input
                      type="number"
                      min={100}
                      max={5000}
                      step={100}
                      value={settings.requestDelayMs}
                      onChange={(e) => setSettings({ ...settings, requestDelayMs: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-lg border border-[#262634] bg-[#14141C] text-slate-200"
                    />
                  </div>

                  {/* Proxy Region */}
                  <div>
                    <label className="block font-medium text-slate-300 mb-1">Proxy Emulation Region</label>
                    <select
                      value={settings.proxyLocation}
                      onChange={(e) => setSettings({ ...settings, proxyLocation: e.target.value as any })}
                      className="w-full px-3 py-2 rounded-lg border border-[#262634] bg-[#14141C] text-slate-200"
                    >
                      <option value="auto">Auto / Direct Connection</option>
                      <option value="us">United States (Residential IP)</option>
                      <option value="eu">Europe (Frankfurt / London)</option>
                      <option value="asia">Asia-Pacific (Singapore)</option>
                    </select>
                  </div>
                </div>

                {/* Custom User Agent */}
                <div>
                  <label className="block font-medium text-slate-300 mb-1">Custom User-Agent Header</label>
                  <input
                    type="text"
                    value={settings.userAgent}
                    onChange={(e) => setSettings({ ...settings, userAgent: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-[#262634] bg-[#14141C] font-mono text-[11px] text-slate-200"
                  />
                </div>

                {/* Auth / Cookies */}
                <div>
                  <label className="block font-medium text-slate-300 mb-1">Optional Session Cookie / Bearer Token</label>
                  <input
                    type="text"
                    placeholder="session_id=xyz; auth_token=abc..."
                    value={settings.cookies || ''}
                    onChange={(e) => setSettings({ ...settings, cookies: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-[#262634] bg-[#14141C] font-mono text-[11px] text-slate-200 placeholder:text-slate-500"
                  />
                </div>

                {/* Cleaning Toggles */}
                <div className="pt-2 border-t border-[#1E1E26]">
                  <span className="font-semibold text-slate-300 block mb-2">Automated Data Cleaning Rules:</span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                    <label className="flex items-center gap-1.5 text-slate-400 hover:text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.cleaningRules.removeDuplicates}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            cleaningRules: { ...settings.cleaningRules, removeDuplicates: e.target.checked },
                          })
                        }
                        className="rounded border-[#262634] bg-[#14141C] text-emerald-500 focus:ring-0"
                      />
                      <span>Deduplicate rows</span>
                    </label>

                    <label className="flex items-center gap-1.5 text-slate-400 hover:text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.cleaningRules.trimWhitespace}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            cleaningRules: { ...settings.cleaningRules, trimWhitespace: e.target.checked },
                          })
                        }
                        className="rounded border-[#262634] bg-[#14141C] text-emerald-500 focus:ring-0"
                      />
                      <span>Trim whitespace</span>
                    </label>

                    <label className="flex items-center gap-1.5 text-slate-400 hover:text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.cleaningRules.parseNumericValues}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            cleaningRules: { ...settings.cleaningRules, parseNumericValues: e.target.checked },
                          })
                        }
                        className="rounded border-[#262634] bg-[#14141C] text-emerald-500 focus:ring-0"
                      />
                      <span>Parse numbers/prices</span>
                    </label>

                    <label className="flex items-center gap-1.5 text-slate-400 hover:text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.cleaningRules.normalizeDates}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            cleaningRules: { ...settings.cleaningRules, normalizeDates: e.target.checked },
                          })
                        }
                        className="rounded border-[#262634] bg-[#14141C] text-emerald-500 focus:ring-0"
                      />
                      <span>Standardize dates</span>
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-950/50 border border-rose-800/60 text-xs text-rose-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <div>
                <span className="font-bold">Error:</span> {errorMessage}
              </div>
            </div>
          )}

          {/* Primary Action Button */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="submit"
              disabled={isAnalyzing || isScraping || !url.trim()}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-950/40 disabled:opacity-50 transition"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                  <span>Analyzing DOM & Discovering Schema...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-slate-950" />
                  <span>Analyze & Generate Extraction Schema</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Step 2: Interactive Field Refiner */}
      {discoveredSchema && (step === 'preview_schema' || step === 'scraping') && (
        <FieldRefiner
          schema={discoveredSchema}
          onChange={(newSchema) => setDiscoveredSchema(newSchema)}
          onConfirm={handleExecuteScrape}
          isLoading={isScraping}
        />
      )}

      {/* Real-time Progress & Terminal Log Console */}
      {logs.length > 0 && (
        <div className="bg-[#08080C] rounded-2xl border border-[#1E1E28] p-4 shadow-xl text-xs font-mono text-slate-300">
          <div className="flex items-center justify-between pb-2 border-b border-[#1E1E28] mb-3 text-[11px] text-slate-400">
            <div className="flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-bold text-slate-200 uppercase tracking-wider">Scraper Engine Console</span>
            </div>
            {isScraping && (
              <div className="flex items-center gap-1.5 text-emerald-400">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></div>
                <span>Executing Extraction...</span>
              </div>
            )}
          </div>

          <div className="max-h-40 overflow-y-auto space-y-1 pr-2 no-scrollbar">
            {logs.map((log, i) => (
              <div key={i} className="flex items-start gap-2 leading-relaxed">
                <span className="text-slate-500 shrink-0 text-[10px]">{log.timestamp}</span>
                <span
                  className={`shrink-0 text-[10px] font-bold uppercase px-1 rounded ${
                    log.level === 'success'
                      ? 'text-emerald-400 bg-emerald-950/60'
                      : log.level === 'warn'
                      ? 'text-amber-400 bg-amber-950/60'
                      : log.level === 'error'
                      ? 'text-rose-400 bg-rose-950/60'
                      : 'text-blue-400 bg-blue-950/60'
                  }`}
                >
                  {log.level}
                </span>
                <span className="text-slate-200">{log.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 3: Scraped Results Explorer */}
      {results.length > 0 && (
        <div className="pt-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-bold text-white">Extracted Results Table</h3>
            <button
              onClick={() => handleExecuteScrape()}
              disabled={isScraping}
              className="flex items-center gap-1.5 text-xs text-slate-300 hover:text-white border border-[#262634] px-3 py-1.5 rounded-lg bg-[#14141C] hover:bg-[#1C1C26] transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isScraping ? 'animate-spin' : ''}`} />
              <span>Rerun Scraping Job</span>
            </button>
          </div>

          <ResultsView
            records={results}
            totalRecords={executionMetrics.totalRecords}
            pagesScraped={executionMetrics.pagesScraped}
            executionTimeMs={executionMetrics.executionTimeMs}
            entityName={discoveredSchema?.entityName || 'Item'}
            sourceUrl={url}
            onOpenAiChat={() => setIsAiChatOpen(true)}
          />
        </div>
      )}

      {/* Post-Scrape AI Chat Modal */}
      <DataChatModal
        isOpen={isAiChatOpen}
        onClose={() => setIsAiChatOpen(false)}
        records={results}
        entityName={discoveredSchema?.entityName || 'Records'}
      />
    </div>
  );
};
