/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { ScraperStudio } from './components/ScraperStudio';
import { JobHistoryView } from './components/JobHistoryView';
import { SchedulerView } from './components/SchedulerView';
import { RobotsInspector } from './components/RobotsInspector';
import { DemoPlayground } from './components/DemoPlayground';
import { ScrapingJob, ScheduledTask, ScraperPreset } from './types';
import { SCRAPER_PRESETS } from './data/presets';

const STORAGE_KEY_JOBS = 'aiscraper_saved_jobs_v1';
const STORAGE_KEY_SCHEDULES = 'aiscraper_saved_schedules_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<'studio' | 'history' | 'scheduler' | 'robots' | 'demos'>('studio');
  const [jobs, setJobs] = useState<ScrapingJob[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_JOBS);
      if (saved) return JSON.parse(saved);
    } catch {}

    // Seed with initial demo history
    const booksPreset = SCRAPER_PRESETS[0];
    return [
      {
        id: 'job_seed_1',
        title: 'Books to Scrape Catalog',
        url: booksPreset.url,
        prompt: booksPreset.prompt,
        status: 'completed',
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
        completedAt: new Date(Date.now() - 3600000 * 2 + 4200).toISOString(),
        executionTimeMs: 4200,
        pagesScraped: 1,
        totalRecords: booksPreset.demoData?.length || 8,
        results: booksPreset.demoData || [],
        schema: {
          entityName: 'Book',
          entityDescription: 'Book product listings with price and rating',
          containerSelector: '.product_pod',
          fields: [
            { id: 'f1', name: 'Title', key: 'title', type: 'string', description: 'Book Title', selector: 'h3 a', attribute: 'title', sampleValue: 'A Light in the Attic' },
            { id: 'f2', name: 'Price (GBP)', key: 'price', type: 'currency', description: 'Price in Pounds', selector: '.price_color', attribute: 'text', sampleValue: '£51.77' },
            { id: 'f3', name: 'Rating', key: 'rating', type: 'string', description: 'Star rating', selector: '.star-rating', attribute: 'class', sampleValue: 'Three' },
            { id: 'f4', name: 'Availability', key: 'availability', type: 'string', description: 'Stock state', selector: '.availability', attribute: 'text', sampleValue: 'In stock' },
            { id: 'f5', name: 'Product Link', key: 'link', type: 'url', description: 'Product detail URL', selector: 'h3 a', attribute: 'href', sampleValue: 'https://books.toscrape.com/catalogue/...' }
          ]
        },
        config: {
          maxPages: 1,
          requestDelayMs: 500,
          userAgent: 'Mozilla/5.0 Chrome/124.0',
          enableJsRendering: true,
          followPagination: true,
          respectRobotsTxt: true,
          cleaningRules: {
            removeDuplicates: true,
            trimWhitespace: true,
            parseNumericValues: true,
            normalizeDates: true,
            filterEmptyRecords: true,
          }
        },
        logs: [
          { timestamp: '12:00:01', level: 'info', message: 'Initialized job for https://books.toscrape.com' },
          { timestamp: '12:00:03', level: 'success', message: 'Extracted 8 book products via CSS selectors' },
          { timestamp: '12:00:04', level: 'success', message: 'Normalized prices and cleaned schema output' }
        ]
      }
    ];
  });

  const [schedules, setSchedules] = useState<ScheduledTask[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SCHEDULES);
      if (saved) return JSON.parse(saved);
    } catch {}

    return [
      {
        id: 'sched_seed_1',
        name: 'Daily Books Catalog Sync',
        url: 'https://books.toscrape.com',
        prompt: "Get every book's title, price, rating, and stock status.",
        frequency: 'daily',
        isActive: true,
        nextRun: new Date(Date.now() + 86400000).toISOString(),
        config: {
          maxPages: 2,
          requestDelayMs: 600,
          userAgent: 'Mozilla/5.0 Bot',
          enableJsRendering: true,
          followPagination: true,
          respectRobotsTxt: true,
          cleaningRules: {
            removeDuplicates: true,
            trimWhitespace: true,
            parseNumericValues: true,
            normalizeDates: true,
            filterEmptyRecords: true,
          }
        }
      }
    ];
  });

  const [activeJobForStudio, setActiveJobForStudio] = useState<ScrapingJob | null>(null);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_JOBS, JSON.stringify(jobs));
    } catch {}
  }, [jobs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SCHEDULES, JSON.stringify(schedules));
    } catch {}
  }, [schedules]);

  const handleSaveJob = (newJob: ScrapingJob) => {
    setJobs((prev) => [newJob, ...prev.filter((j) => j.id !== newJob.id)]);
  };

  const handleLoadJob = (job: ScrapingJob) => {
    setActiveJobForStudio(job);
    setActiveTab('studio');
  };

  const handleDeleteJob = (id: string) => {
    setJobs((prev) => prev.filter((j) => j.id !== id));
  };

  const handleClearAllJobs = () => {
    if (confirm('Are you sure you want to clear your scraping history?')) {
      setJobs([]);
    }
  };

  const handleAddSchedule = (newSched: ScheduledTask) => {
    setSchedules((prev) => [newSched, ...prev]);
  };

  const handleToggleSchedule = (id: string) => {
    setSchedules((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isActive: !s.isActive } : s))
    );
  };

  const handleDeleteSchedule = (id: string) => {
    setSchedules((prev) => prev.filter((s) => s.id !== id));
  };

  const handleSelectPreset = (preset: ScraperPreset) => {
    const dummyJob: ScrapingJob = {
      id: `job_${Date.now()}`,
      title: `${preset.name}`,
      url: preset.url,
      prompt: preset.prompt,
      status: 'idle',
      createdAt: new Date().toISOString(),
      pagesScraped: 1,
      totalRecords: 0,
      results: [],
      logs: [],
      config: {
        maxPages: 1,
        requestDelayMs: 600,
        userAgent: 'Mozilla/5.0 Chrome/124.0',
        enableJsRendering: true,
        followPagination: true,
        respectRobotsTxt: true,
        cleaningRules: {
          removeDuplicates: true,
          trimWhitespace: true,
          parseNumericValues: true,
          normalizeDates: true,
          filterEmptyRecords: true,
        }
      }
    };
    setActiveJobForStudio(dummyJob);
    setActiveTab('studio');
  };

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-slate-100 flex flex-col font-sans antialiased selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        savedJobsCount={jobs.length}
        activeSchedulesCount={schedules.filter((s) => s.isActive).length}
      />

      {/* Main App Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'studio' && (
          <ScraperStudio
            key={activeJobForStudio?.id || 'new_studio'}
            initialJob={activeJobForStudio}
            onSaveJob={handleSaveJob}
          />
        )}

        {activeTab === 'history' && (
          <JobHistoryView
            jobs={jobs}
            onLoadJob={handleLoadJob}
            onDeleteJob={handleDeleteJob}
            onClearAll={handleClearAllJobs}
          />
        )}

        {activeTab === 'scheduler' && (
          <SchedulerView
            schedules={schedules}
            onAddSchedule={handleAddSchedule}
            onToggleSchedule={handleToggleSchedule}
            onDeleteSchedule={handleDeleteSchedule}
            onRunNow={(sched) => {
              const runJob: ScrapingJob = {
                id: `job_${Date.now()}`,
                title: `${sched.name} (Scheduled Run)`,
                url: sched.url,
                prompt: sched.prompt,
                status: 'idle',
                createdAt: new Date().toISOString(),
                pagesScraped: 1,
                totalRecords: 0,
                results: [],
                logs: [],
                config: sched.config,
              };
              handleLoadJob(runJob);
            }}
          />
        )}

        {activeTab === 'robots' && <RobotsInspector />}

        {activeTab === 'demos' && <DemoPlayground onSelectPreset={handleSelectPreset} />}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#1E1E24] bg-[#0E0E12] py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-200">ScrapeMind Studio</span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-400">Powered by Gemini 3.7 & Node.js Engine</span>
          </div>
          <div className="text-slate-500">
            Resilient, compliant, natural language web data extraction system.
          </div>
        </div>
      </footer>
    </div>
  );
}
