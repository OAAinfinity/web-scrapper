import React from 'react';
import { Sparkles, History, Calendar, ShieldCheck, PlayCircle, Layers, CheckCircle2 } from 'lucide-react';

interface NavbarProps {
  activeTab: 'studio' | 'history' | 'scheduler' | 'robots' | 'demos';
  setActiveTab: (tab: 'studio' | 'history' | 'scheduler' | 'robots' | 'demos') => void;
  savedJobsCount: number;
  activeSchedulesCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  savedJobsCount,
  activeSchedulesCount,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#1E1E26] bg-[#0C0C10]/90 backdrop-blur-md shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('studio')}>
          <div className="w-10 h-10 rounded-xl bg-[#161620] border border-[#2A2A3A] flex items-center justify-center text-white shadow-lg shadow-black/40">
            <Sparkles className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-white text-lg tracking-tight">ScrapeMind</span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-950/70 text-emerald-300 border border-emerald-800/60">
                AI Engine
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">Intelligent Autonomous Web Scraper</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 sm:gap-2">
          <button
            id="nav-tab-studio"
            onClick={() => setActiveTab('studio')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'studio'
                ? 'bg-emerald-500 text-slate-950 font-semibold shadow-md shadow-emerald-950/50'
                : 'text-slate-400 hover:text-slate-100 hover:bg-[#181822]'
            }`}
          >
            <Sparkles className={`w-4 h-4 ${activeTab === 'studio' ? 'text-slate-950' : 'text-emerald-400'}`} />
            <span>Scraper Studio</span>
          </button>

          <button
            id="nav-tab-history"
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'history'
                ? 'bg-emerald-500 text-slate-950 font-semibold shadow-md shadow-emerald-950/50'
                : 'text-slate-400 hover:text-slate-100 hover:bg-[#181822]'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Jobs & History</span>
            {savedJobsCount > 0 && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                activeTab === 'history' ? 'bg-slate-950/20 text-slate-950' : 'bg-[#222230] text-slate-300 border border-[#323242]'
              }`}>
                {savedJobsCount}
              </span>
            )}
          </button>

          <button
            id="nav-tab-scheduler"
            onClick={() => setActiveTab('scheduler')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'scheduler'
                ? 'bg-emerald-500 text-slate-950 font-semibold shadow-md shadow-emerald-950/50'
                : 'text-slate-400 hover:text-slate-100 hover:bg-[#181822]'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span className="hidden md:inline">Scheduler</span>
            {activeSchedulesCount > 0 && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                activeTab === 'scheduler' ? 'bg-slate-950/20 text-slate-950' : 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/60'
              }`}>
                {activeSchedulesCount}
              </span>
            )}
          </button>

          <button
            id="nav-tab-robots"
            onClick={() => setActiveTab('robots')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'robots'
                ? 'bg-emerald-500 text-slate-950 font-semibold shadow-md shadow-emerald-950/50'
                : 'text-slate-400 hover:text-slate-100 hover:bg-[#181822]'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span className="hidden md:inline">Robots.txt</span>
          </button>

          <button
            id="nav-tab-demos"
            onClick={() => setActiveTab('demos')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'demos'
                ? 'bg-emerald-500 text-slate-950 font-semibold shadow-md shadow-emerald-950/50'
                : 'text-slate-400 hover:text-slate-100 hover:bg-[#181822]'
            }`}
          >
            <PlayCircle className={`w-4 h-4 ${activeTab === 'demos' ? 'text-slate-950' : 'text-emerald-400'}`} />
            <span className="hidden sm:inline">Templates</span>
          </button>
        </nav>

        {/* Server Engine Status */}
        <div className="hidden lg:flex items-center gap-2 pl-3 border-l border-[#1E1E26] text-xs text-slate-400">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-xs shadow-emerald-400"></div>
          <span>Gemini 3.7 Pro Ready</span>
        </div>
      </div>
    </header>
  );
};
