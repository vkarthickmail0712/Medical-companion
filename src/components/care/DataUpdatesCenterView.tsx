import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Database,
  RefreshCw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useDataUpdateEngine } from '../../lib/dataUpdateEngine';
import type { CareHubSubTab } from './CareHubView';

interface DataUpdatesCenterViewProps {
  onOpenDomainTab: (subTab: CareHubSubTab) => void;
}

type RegionFilter = 'All' | 'India' | 'Tamil Nadu' | 'Chennai' | 'Global';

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

  const [regionFilter, setRegionFilter] = useState<RegionFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const mm = String(Math.floor(secondsToNextRefresh / 60)).padStart(2, '0');
  const ss = String(secondsToNextRefresh % 60).padStart(2, '0');

  const filteredDomains = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return snapshot.domains.filter((dom) => {
      if (regionFilter !== 'All' && dom.regionScope !== regionFilter) return false;
      if (!q) return true;
      return (
        dom.title.toLowerCase().includes(q) ||
        dom.trendHighlight.toLowerCase().includes(q) ||
        (dom.featuredItems ?? []).some((item) => item.toLowerCase().includes(q))
      );
    });
  }, [snapshot.domains, regionFilter, searchQuery]);

  const totalRecords = useMemo(
    () => snapshot.domains.reduce((sum, dom) => sum + (dom.recordCount ?? 0), 0),
    [snapshot.domains],
  );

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
              10-Minute Trend Refresh · India, Tamil Nadu, Camps, Books &amp; Quotes
            </h2>
            <p className="text-xs sm:text-sm text-[#4A6066] leading-relaxed">
              Automatically checks every major dataset — hospitals across India, Tamil Nadu &amp; Chennai hospitals, free health camps, textbooks &amp; PhD references, seasonal diseases, insurance TPAs, government schemes, AYUSH centers, and Cost Calculator quotes — every <strong>10 minutes</strong>.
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
            <div className="text-[10px] text-[#0F766E] font-medium">Continuous daily cycle</div>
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
            <div className="text-[10px] text-amber-800 font-medium">Live countdown</div>
          </div>
          <div className="rounded-xl bg-[#EEF2FF] border border-indigo-200 p-3.5">
            <div className="text-[11px] font-medium text-[#3730A3]">Enlisted Records</div>
            <div className="font-display text-xl font-extrabold text-[#312E81] tabular-nums mt-0.5">
              {totalRecords} items · {snapshot.domains.length} sets
            </div>
            <div className="text-[10px] text-[#3730A3] font-medium">India · TN · Chennai · Global</div>
          </div>
        </div>

        {/* Region Filter + Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-[#EEF4F4]">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter datasets by region">
            {(['All', 'India', 'Tamil Nadu', 'Chennai', 'Global'] as RegionFilter[]).map((scope) => (
              <button
                key={scope}
                type="button"
                onClick={() => setRegionFilter(scope)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold transition-colors ${
                  regionFilter === scope
                    ? 'bg-[#0F2429] text-white'
                    : 'bg-[#F6FAFA] text-[#4A6066] border border-[#DAE6E6] hover:border-[#0F766E]'
                }`}
              >
                {scope}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#4A6066] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search AIIMS, camps, books, dengue…"
              className="w-full min-h-[36px] pl-8 pr-3 rounded-lg border border-[#DAE6E6] bg-[#F6FAFA] text-xs text-[#0F2429]"
            />
          </div>
        </div>
      </section>

      {/* Enlisted Datasets Table */}
      <section className="bg-white border border-[#DAE6E6] rounded-2xl overflow-hidden">
        <div className="px-4 py-3 bg-[#F6FAFA] border-b border-[#DAE6E6] flex items-center justify-between text-xs font-bold text-[#0F2429]">
          <span>Latest Enlisted Dataset Directory ({filteredDomains.length})</span>
          <span className="font-mono text-[11px] font-medium text-[#4A6066] tabular-nums">
            Synced {formatTime(snapshot.lastRefreshedAt)}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F6FAFA]/60 border-b border-[#DAE6E6] text-[11px] font-bold text-[#4A6066]">
                <th className="py-2.5 px-4">Dataset</th>
                <th className="py-2.5 px-3">Scope</th>
                <th className="py-2.5 px-3 text-right">Records</th>
                <th className="py-2.5 px-4">Enlisted Highlights</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4F4]">
              {filteredDomains.map((dom) => (
                <tr key={dom.key} className="hover:bg-[#F6FAFA]/60">
                  <td className="py-3 px-4 font-semibold text-[#0F2429] min-w-[200px]">
                    {dom.title}
                    <div className="text-[11px] font-normal text-[#0F766E] mt-0.5">{dom.status}</div>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap text-[#4A6066]">{dom.regionScope ?? 'India'}</td>
                  <td className="py-3 px-3 text-right font-mono font-bold tabular-nums text-[#0F2429]">
                    {dom.recordCount ?? '—'}
                  </td>
                  <td className="py-3 px-4 text-[#4A6066] min-w-[260px]">
                    {(dom.featuredItems ?? []).slice(0, 4).join(' · ') || dom.trendHighlight}
                  </td>
                  <td className="py-3 px-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onOpenDomainTab(dom.linkedCareSubTab as CareHubSubTab)}
                      className="text-[#0F766E] hover:underline font-semibold inline-flex items-center gap-1"
                    >
                      Open <ArrowRight className="w-3 h-3" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredDomains.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#4A6066]">
                    No datasets matched your filter. Try clearing the search or choosing “All”.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Monitored Domains Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDomains.map((dom) => (
          <article key={dom.key} className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-bold text-[#0F766E] inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {dom.status} · {dom.regionScope ?? 'India'}
                </span>
                <span className="font-mono text-[10px] text-[#4A6066] tabular-nums">
                  {dom.recordCount ? `${dom.recordCount} items` : formatTime(dom.lastUpdatedAt)}
                </span>
              </div>
              <h3 className="font-display text-base font-bold text-[#0F2429]">{dom.title}</h3>
              <p className="text-xs text-[#4A6066] leading-relaxed">{dom.trendHighlight}</p>
              {dom.featuredItems && dom.featuredItems.length > 0 && (
                <div className="text-[11px] text-[#0F2429] pt-1 border-t border-[#EEF4F4]">
                  <span className="font-semibold text-[#4A6066]">Latest listed: </span>
                  {dom.featuredItems.join(' · ')}
                </div>
              )}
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
