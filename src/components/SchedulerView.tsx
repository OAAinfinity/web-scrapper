import React, { useState } from 'react';
import { ScheduledTask } from '../types';
import {
  Calendar,
  Clock,
  Plus,
  Trash2,
  Play,
  CheckCircle2,
  PauseCircle,
  Globe,
  Bell,
  Webhook,
  Sparkles,
  X
} from 'lucide-react';

interface SchedulerViewProps {
  schedules: ScheduledTask[];
  onAddSchedule: (schedule: ScheduledTask) => void;
  onToggleSchedule: (id: string) => void;
  onDeleteSchedule: (id: string) => void;
  onRunNow: (schedule: ScheduledTask) => void;
}

export const SchedulerView: React.FC<SchedulerViewProps> = ({
  schedules,
  onAddSchedule,
  onToggleSchedule,
  onDeleteSchedule,
  onRunNow,
}) => {
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('https://books.toscrape.com');
  const [prompt, setPrompt] = useState('Extract title, price, rating, availability');
  const [frequency, setFrequency] = useState<ScheduledTask['frequency']>('daily');
  const [webhookUrl, setWebhookUrl] = useState('');
  const [notificationEmail, setNotificationEmail] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !url.trim()) return;

    const nextRunDate = new Date();
    if (frequency === 'hourly') nextRunDate.setHours(nextRunDate.getHours() + 1);
    else if (frequency === 'every_6_hours') nextRunDate.setHours(nextRunDate.getHours() + 6);
    else if (frequency === 'daily') nextRunDate.setDate(nextRunDate.getDate() + 1);
    else if (frequency === 'weekly') nextRunDate.setDate(nextRunDate.getDate() + 7);
    else nextRunDate.setMonth(nextRunDate.getMonth() + 1);

    const newSchedule: ScheduledTask = {
      id: `sched_${Date.now()}`,
      name: name.trim(),
      url: url.trim(),
      prompt: prompt.trim(),
      frequency,
      isActive: true,
      nextRun: nextRunDate.toISOString(),
      webhookUrl: webhookUrl.trim() || undefined,
      notificationEmail: notificationEmail.trim() || undefined,
      config: {
        maxPages: 3,
        requestDelayMs: 600,
        userAgent: 'Mozilla/5.0 ScraperBot/1.0',
        enableJsRendering: true,
        followPagination: true,
        respectRobotsTxt: true,
        cleaningRules: {
          removeDuplicates: true,
          trimWhitespace: true,
          parseNumericValues: true,
          normalizeDates: true,
          filterEmptyRecords: true,
        },
      },
    };

    onAddSchedule(newSchedule);
    setShowModal(false);
    setName('');
    setWebhookUrl('');
    setNotificationEmail('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#1E1E26]">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-400" />
            <span>Automated Scraping Scheduler</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure periodic background scraping routines with webhooks and completion notifications.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shadow-sm transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Scheduled Task</span>
        </button>
      </div>

      {/* Schedules List */}
      {schedules.length === 0 ? (
        <div className="bg-[#101014] rounded-2xl border border-[#1E1E26] p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#181822] border border-[#22222E] flex items-center justify-center mx-auto text-slate-500">
            <Calendar className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-200 text-sm">No Active Recurring Schedules</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Automate data extraction by creating hourly, daily, or weekly recurring scraping jobs.
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="mt-2 text-xs font-bold px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 hover:bg-emerald-400 inline-flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create First Schedule</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {schedules.map((sched) => {
            const nextDate = new Date(sched.nextRun).toLocaleString();

            return (
              <div
                key={sched.id}
                className="bg-[#101014] rounded-2xl border border-[#1E1E26] p-5 shadow-lg flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-sm text-white">{sched.name}</h4>
                      <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono mt-0.5 truncate max-w-xs">
                        <Globe className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span className="truncate">{sched.url}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => onToggleSchedule(sched.id)}
                      className={`text-xs px-2.5 py-1 rounded-full font-bold uppercase tracking-wider transition ${
                        sched.isActive
                          ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/60'
                          : 'bg-[#181824] text-slate-400 border border-[#262634]'
                      }`}
                    >
                      {sched.isActive ? 'Active' : 'Paused'}
                    </button>
                  </div>

                  <p className="text-xs text-slate-300 line-clamp-2 bg-[#0A0A0E] p-2.5 rounded-lg border border-[#1E1E26]">
                    "{sched.prompt}"
                  </p>

                  <div className="space-y-1 text-[11px] text-slate-400 pt-1">
                    <div className="flex items-center justify-between">
                      <span>Frequency:</span>
                      <span className="font-semibold text-slate-200 capitalize">
                        {sched.frequency.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Next Run:</span>
                      <span className="font-mono text-slate-300">{nextDate}</span>
                    </div>
                    {sched.webhookUrl && (
                      <div className="flex items-center justify-between truncate">
                        <span className="flex items-center gap-1"><Webhook className="w-3 h-3 text-indigo-400" /> Webhook:</span>
                        <span className="font-mono text-slate-300 truncate max-w-[150px]">{sched.webhookUrl}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#1E1E26]">
                  <button
                    onClick={() => onRunNow(sched)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition shadow-sm"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>Run Now</span>
                  </button>

                  <button
                    onClick={() => onDeleteSchedule(sched.id)}
                    className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-950/30 rounded-lg transition"
                    title="Delete Schedule"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-[#101014] rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#262634] space-y-4">
            <div className="flex items-center justify-between border-b border-[#1E1E26] pb-3">
              <h3 className="font-bold text-base text-white">Create Scheduled Scraping Job</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Job Routine Name</label>
                <input
                  type="text"
                  placeholder="e.g. Daily Books Price Monitor"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#262634] focus:outline-emerald-500 bg-[#0A0A0E] text-slate-100 placeholder:text-slate-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Target Website URL</label>
                <input
                  type="text"
                  placeholder="https://example.com/products"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full font-mono px-3 py-2 rounded-lg border border-[#262634] focus:outline-emerald-500 bg-[#0A0A0E] text-slate-100 placeholder:text-slate-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Extraction Prompt</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Get all product titles, prices, and stock status."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#262634] focus:outline-emerald-500 bg-[#0A0A0E] text-slate-100 placeholder:text-slate-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Schedule Frequency</label>
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-[#262634] focus:outline-emerald-500 bg-[#0A0A0E] text-slate-200"
                >
                  <option value="hourly">Hourly (Every 60 minutes)</option>
                  <option value="every_6_hours">Every 6 Hours</option>
                  <option value="daily">Daily (Every 24 hours)</option>
                  <option value="weekly">Weekly (Every 7 days)</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Webhook URL on Completion (Optional)</label>
                <input
                  type="url"
                  placeholder="https://api.myapp.com/webhook/scraped-data"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  className="w-full font-mono px-3 py-2 rounded-lg border border-[#262634] focus:outline-emerald-500 bg-[#0A0A0E] text-slate-100 placeholder:text-slate-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Notification Email (Optional)</label>
                <input
                  type="email"
                  placeholder="user@example.com"
                  value={notificationEmail}
                  onChange={(e) => setNotificationEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#262634] focus:outline-emerald-500 bg-[#0A0A0E] text-slate-100 placeholder:text-slate-500"
                />
              </div>

              <div className="pt-3 border-t border-[#1E1E26] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-3.5 py-2 text-xs font-medium text-slate-400 hover:text-white hover:bg-[#181824] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-slate-950 bg-emerald-500 hover:bg-emerald-400 rounded-xl shadow-sm"
                >
                  Create Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
