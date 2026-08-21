import React from 'react';
import { PlayCircle, ArrowRight, CheckCircle2, Globe, Tag, Sparkles, ExternalLink } from 'lucide-react';
import { SCRAPER_PRESETS } from '../data/presets';
import { ScraperPreset } from '../types';

interface DemoPlaygroundProps {
  onSelectPreset: (preset: ScraperPreset) => void;
}

export const DemoPlayground: React.FC<DemoPlaygroundProps> = ({ onSelectPreset }) => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-2 border-b border-[#1E1E26]">
        <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <PlayCircle className="w-5 h-5 text-emerald-400" />
          <span>Preset Scraper Templates & Demos</span>
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Select any pre-configured scraper template to immediately test schema discovery, structured extraction, and AI queries.
        </p>
      </div>

      {/* Grid of Templates */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {SCRAPER_PRESETS.map((preset) => (
          <div
            key={preset.id}
            className="bg-[#101014] rounded-2xl border border-[#1E1E26] hover:border-[#2C2C3C] p-5 shadow-md hover:shadow-xl transition flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#181824] border border-[#242434] text-slate-300">
                  {preset.category}
                </span>
                <a
                  href={preset.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-500 hover:text-slate-300 text-xs flex items-center gap-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <h3 className="font-bold text-base text-white">{preset.name}</h3>
              <p className="text-xs text-slate-400 line-clamp-2">{preset.description}</p>

              <div className="bg-[#0A0A0E] p-2.5 rounded-xl border border-[#1E1E26] text-xs">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Target URL
                </span>
                <span className="font-mono text-emerald-400 text-[11px] break-all">{preset.url}</span>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Extracted Fields
                </span>
                <div className="flex flex-wrap gap-1">
                  {preset.sampleExpectedFields.map((f) => (
                    <span
                      key={f}
                      className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#161622] text-emerald-300 border border-[#262638]"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => onSelectPreset(preset)}
              className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shadow-sm flex items-center justify-center gap-2 transition"
            >
              <span>Load Template into Studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
