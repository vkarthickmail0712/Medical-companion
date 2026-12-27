import { ArrowRight, CheckCircle2, Clock, Database, RefreshCw, ShieldCheck } from 'lucide-react';
import { useDataUpdateEngine } from '../../lib/dataUpdateEngine';
import type { CareHubSubTab } from './CareHubView';

interface DataUpdatesCenterViewProps {
  onOpenDomainTab: (subTab: CareHubSubTab) => void;
}

export function DataUpdatesCenterView({ onOpenDomainTab }: DataUpdatesCenterViewProps) {
  const {
    snapshot,
    logs,
    autoSyncEnabled,
    setAutoSyncEnabled,
    refreshing,
    secondsToNextRefresh,
    refreshNow,
    formatTime,
  } = useDataUpdateEngine();

  const mm = String(Math.floor(secondsToNextRefresh / 60)).padStart(2, '0');
  const ss = String(secondsToNextRefresh % 60).padStart(2, '0');

  return (
    <div className="space-y-5">
      {/* Header Control Card */}
      <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <div className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1.5">
              <Database className="w-4 h-4" />
              Enterprise Data Update Engine · {snapshot.engineVersion}
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2429]">
              10-Minute Periodic Trend Checks &amp; Page Freshness Monitor
            </h2>
            <p className="text-xs sm:text-sm text-[#4A6066] leading-relaxed">
              Automatically checks every major content cluster (Disease Patterns, Policy/TPAs, Govt Schemes, Student Library, Hospitals/AYUSH, and Offers) on a recurring <strong>10-minute cycle</strong> and stamps every section with its latest refresh time.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <label className="min-h-[42px] px-3.5 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-semibold text-[#0F2429] inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={autoSyncEnabled}
                onChange={(e) => setAutoSyncEnabled(e.target.checked)}
                className="accent-[#0F766E] w-4 h-4"
              />
              Auto-check every 10 min
            </label>
            <button
              type="button"
              onClick={() => void refreshNow(true)}
              disabled={refreshing}
              className="min-h-[42px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Checking Updates…' : 'Check Updates Now'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3.5">
            <div className="text-[11px] font-medium text-[#4A6066]">Sync Cadence</div>
            <div className="font-display text-xl font-extrabold text-[#0F2429] tabular-nums mt-0.5">Every 10 min</div>
            <div className="text-[10px] text-[#0F766E] font-medium">Daily continuous checks</div>
          </div>
          <div className="rounded-xl bg-[#F0FDFA] border border-teal-100 p-3.5">
            <div className="text-[11px] font-medium text-[#0F766E]">Last Refreshed</div>
            <div className="font-display text-base sm:text-lg font-extrabold text-[#0F2429] tabular-nums mt-0.5">
              {formatTime(snapshot.lastRefreshedAt)}
            </div>
            <div className="text-[10px] text-[#0F766E] font-medium">{snapshot.refreshMode.replace('_', ' ')}</div>
          </div>
          <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3.5">
            <div className="text-[11px] font-medium text-amber-900">Next Auto Check</div>
            <div className="font-display text-xl font-extrabold text-amber-900 tabular-nums mt-0.5">
              {autoSyncEnabled ? `${mm}:${ss}` : 'Paused'}
            </div>
            <div className="text-[10px] text-amber-800 font-medium">Countdown timer</div>
          </div>
          <div className="rounded-xl bg-[#EEF2FF] border border-indigo-200 p-3.5">
            <div className="text-[11px] font-medium text-[#3730A3]">Monitored Domains</div>
            <div className="font-display text-xl font-extrabold text-[#312E81] tabular-nums mt-0.5">
              {snapshot.domains.length}
            </div>
            <div className="text-[10px] text-[#3730A3] font-medium">Cross-page trend stamps</div>
          </div>
        </div>
      </section>

      {/* Monitored Domains Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {snapshot.domains.map((dom) => (
          <article key={dom.key} className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#0F766E] inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {dom.status}
                </span>
                <span className="text-[10px] font-mono text-[#4A6066] tabular-nums">
                  {formatTime(dom.lastUpdatedAt)}
                </span>
              </div>
              <h3 className="font-display text-base font-bold text-[#0F2429]">{dom.title}</h3>
              <p className="text-xs text-[#4A6066] leading-relaxed">{dom.trendHighlight}</p>
            </div>
            <button
              type="button"
              onClick={() => onOpenDomainTab(dom.linkedCareSubTab as CareHubSubTab)}
              className="min-h-[38px] px-3.5 rounded-xl bg-[#F6FAFA] hover:bg-[#E6F4F3] border border-[#DAE6E6] text-[#0F766E] text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              Open Updated Section
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </article>
        ))}
      </div>

      {/* Refresh History Log */}
      <section className="bg-white border border-[#DAE6E6] rounded-2xl overflow-hidden">
        <div className="px-4 py-3 bg-[#F6FAFA] border-b border-[#DAE6E6] flex items-center gap-2 text-xs font-bold text-[#0F2429]">
          <Clock className="w-4 h-4 text-[#0F766E]" />
          Recent Refresh Check History ({logs.length})
        </div>
        <div className="divide-y divide-[#EEF4F4] text-xs max-h-[260px] overflow-y-auto">
          {logs.map((entry, idx) => (
            <div key={idx} className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="font-medium text-[#0F2429]">{entry.summary}</span>
              <span className="font-mono text-[11px] text-[#4A6066] tabular-nums">
                {formatTime(entry.at)} · {entry.mode}
              </span>
            </div>
          ))}
        </div>
      </section>

      <div className="bg-[#EEF4F4]/70 rounded-xl px-4 py-3 text-[11px] text-[#4A6066] flex items-start gap-2 leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
        <span>{snapshot.provenanceNote}</span>
      </div>
    </div>
  );
}
