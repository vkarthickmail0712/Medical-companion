import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CheckCircle2, Clock, RefreshCw } from 'lucide-react';

export interface DomainTrendUpdate {
  key: 'diseases' | 'policies' | 'schemes' | 'academy' | 'hospitals' | 'offers';
  title: string;
  lastUpdatedAt: string;
  status: 'Current' | 'Updating' | 'Local Snapshot';
  trendHighlight: string;
  linkedCareSubTab: string;
}

export interface SyncLogEntry {
  at: string;
  mode: 'scheduled_10min' | 'manual_check' | 'local_fallback';
  summary: string;
}

export interface TrendSnapshot {
  engineVersion: string;
  syncIntervalMinutes: number;
  lastRefreshedAt: string;
  nextScheduledRefreshAt: string;
  refreshMode: 'scheduled_10min' | 'manual_check' | 'local_fallback';
  provenanceNote: string;
  domains: DomainTrendUpdate[];
}

const SYNC_STORAGE_KEY = 'manitha_neeyam_sync_engine_v1';
const TEN_MINUTES_MS = 10 * 60 * 1000;

function makeLocalFallback(nowMs: number, mode: TrendSnapshot['refreshMode'] = 'local_fallback'): TrendSnapshot {
  const iso = new Date(nowMs).toISOString();
  return {
    engineVersion: 'MN-Sync v1.0',
    syncIntervalMinutes: 10,
    lastRefreshedAt: iso,
    nextScheduledRefreshAt: new Date(nowMs + TEN_MINUTES_MS).toISOString(),
    refreshMode: mode,
    provenanceNote:
      'Local 10-minute refresh snapshot active. When connected to the server endpoint, live trend checks run automatically every 10 minutes.',
    domains: [
      {
        key: 'diseases',
        title: 'Disease Patterns & Seasonal Alerts',
        lastUpdatedAt: iso,
        status: 'Local Snapshot',
        trendHighlight: 'Post-monsoon & winter respiratory advisories: monitor Dengue NS1/platelets, Influenza, and RSV precautions.',
        linkedCareSubTab: 'patterns',
      },
      {
        key: 'policies',
        title: 'Insurance Plans & IT Company TPAs',
        lastUpdatedAt: iso,
        status: 'Local Snapshot',
        trendHighlight: 'IRDAI cashless norms highlighted across Medi Assist, Paramount, FHPL & Vidal TPA desks.',
        linkedCareSubTab: 'insurers',
      },
      {
        key: 'schemes',
        title: 'Govt & State Health Schemes',
        lastUpdatedAt: iso,
        status: 'Local Snapshot',
        trendHighlight: 'PM-JAY senior 70+ expansion and TN CMCHIS ₹5L coverage verification reminders.',
        linkedCareSubTab: 'schemes',
      },
      {
        key: 'academy',
        title: 'Student Library, Labs & Device Physics',
        lastUpdatedAt: iso,
        status: 'Local Snapshot',
        trendHighlight: '8 study tabs current including Symptom Inference, Vitals Matrix & Gartner-style Clinical Report.',
        linkedCareSubTab: 'library',
      },
      {
        key: 'hospitals',
        title: 'Hospitals, AYUSH & Emergency Desks',
        lastUpdatedAt: iso,
        status: 'Local Snapshot',
        trendHighlight: '27 Chennai hospitals, 14 AYUSH centers, and 24×7 108/112 emergency references ready.',
        linkedCareSubTab: 'directory',
      },
      {
        key: 'offers',
        title: 'Promotional Offers & Care Coupons',
        lastUpdatedAt: iso,
        status: 'Local Snapshot',
        trendHighlight: '6 active promotional service coupons verified (up to 20% off escorts, lab aid & family bundles).',
        linkedCareSubTab: 'offers',
      },
    ],
  };
}

interface StoredEngineState {
  snapshot: TrendSnapshot;
  logs: SyncLogEntry[];
  autoSyncEnabled: boolean;
}

function loadStoredState(): StoredEngineState {
  try {
    const raw = localStorage.getItem(SYNC_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredEngineState;
      if (parsed?.snapshot?.domains?.length) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  const initial = makeLocalFallback(Date.now());
  return {
    snapshot: initial,
    logs: [{ at: initial.lastRefreshedAt, mode: 'local_fallback', summary: 'Initialized baseline snapshot across 6 domains' }],
    autoSyncEnabled: true,
  };
}

interface DataUpdateEngineContextValue {
  snapshot: TrendSnapshot;
  logs: SyncLogEntry[];
  autoSyncEnabled: boolean;
  setAutoSyncEnabled: (v: boolean) => void;
  refreshing: boolean;
  secondsToNextRefresh: number;
  refreshNow: (manual?: boolean) => Promise<void>;
  formatTime: (iso: string) => string;
}

const DataUpdateEngineContext = createContext<DataUpdateEngineContextValue | null>(null);

export function DataUpdateEngineProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(() => loadStoredState(), []);
  const [snapshot, setSnapshot] = useState<TrendSnapshot>(initial.snapshot);
  const [logs, setLogs] = useState<SyncLogEntry[]>(initial.logs);
  const [autoSyncEnabled, setAutoSyncEnabled] = useState<boolean>(initial.autoSyncEnabled);
  const [refreshing, setRefreshing] = useState(false);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Persist engine state
  useEffect(() => {
    try {
      const payload: StoredEngineState = { snapshot, logs: logs.slice(0, 15), autoSyncEnabled };
      localStorage.setItem(SYNC_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
  }, [snapshot, logs, autoSyncEnabled]);

  const refreshNow = useCallback(async (manual = true) => {
    setRefreshing(true);
    try {
      const resp = await fetch(`/api/trend-updates${manual ? '?force=1' : ''}`);
      if (!resp.ok) throw new Error('sync_failed');
      const data = (await resp.json()) as TrendSnapshot;
      if (!mountedRef.current) return;
      setSnapshot(data);
      setLogs((prev) => [
        {
          at: data.lastRefreshedAt,
          mode: manual ? 'manual_check' : 'scheduled_10min',
          summary: `Synced ${data.domains.length} domains (next check in 10 min)`,
        },
        ...prev.slice(0, 14),
      ]);
    } catch {
      if (!mountedRef.current) return;
      const fallback = makeLocalFallback(Date.now(), 'local_fallback');
      setSnapshot(fallback);
      setLogs((prev) => [
        {
          at: fallback.lastRefreshedAt,
          mode: 'local_fallback',
          summary: 'Checked locally (offline/snapshot fallback)',
        },
        ...prev.slice(0, 14),
      ]);
    } finally {
      if (mountedRef.current) {
        setRefreshing(false);
        setNowTick(Date.now());
      }
    }
  }, []);

  // Initial silent sync on load + scheduled 10-minute refresh loop
  useEffect(() => {
    void refreshNow(false);
  }, [refreshNow]);

  useEffect(() => {
    if (!autoSyncEnabled) return;
    const interval = window.setInterval(() => {
      void refreshNow(false);
    }, TEN_MINUTES_MS);
    return () => window.clearInterval(interval);
  }, [autoSyncEnabled, refreshNow]);

  // 1-second countdown tick
  useEffect(() => {
    const tick = window.setInterval(() => setNowTick(Date.now()), 1000);
    return () => window.clearInterval(tick);
  }, []);

  const secondsToNextRefresh = Math.max(
    0,
    Math.floor((new Date(snapshot.nextScheduledRefreshAt).getTime() - nowTick) / 1000),
  );

  const formatTime = useCallback((iso: string) => {
    try {
      return new Date(iso).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  }, []);

  const value = useMemo(
    () => ({
      snapshot,
      logs,
      autoSyncEnabled,
      setAutoSyncEnabled,
      refreshing,
      secondsToNextRefresh,
      refreshNow,
      formatTime,
    }),
    [snapshot, logs, autoSyncEnabled, refreshing, secondsToNextRefresh, refreshNow, formatTime],
  );

  return (
    <DataUpdateEngineContext.Provider value={value}>
      {children}
    </DataUpdateEngineContext.Provider>
  );
}

export function useDataUpdateEngine() {
  const ctx = useContext(DataUpdateEngineContext);
  if (!ctx) {
    const fallback = makeLocalFallback(Date.now());
    return {
      snapshot: fallback,
      logs: [] as SyncLogEntry[],
      autoSyncEnabled: true,
      setAutoSyncEnabled: () => undefined,
      refreshing: false,
      secondsToNextRefresh: 600,
      refreshNow: async () => undefined,
      formatTime: (iso: string) => iso,
    };
  }
  return ctx;
}

export function DataFreshnessBar({ onOpenSyncCenter }: { onOpenSyncCenter?: () => void }) {
  const { snapshot, refreshing, secondsToNextRefresh, autoSyncEnabled, refreshNow, formatTime } =
    useDataUpdateEngine();

  const mm = String(Math.floor(secondsToNextRefresh / 60)).padStart(2, '0');
  const ss = String(secondsToNextRefresh % 60).padStart(2, '0');

  return (
    <div className="print-hidden bg-white border border-[#DAE6E6] rounded-xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4A6066]">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 font-semibold text-[#0F766E]">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Data Update Engine (10-min cycle)
        </span>
        <span className="text-[#DAE6E6]">|</span>
        <span className="tabular-nums">
          Latest refresh: <strong className="text-[#0F2429]">{formatTime(snapshot.lastRefreshedAt)}</strong>
        </span>
        {autoSyncEnabled && (
          <span className="inline-flex items-center gap-1 tabular-nums text-[#4A6066]">
            <Clock className="w-3 h-3" />
            Next check in <strong className="text-[#0F2429]">{mm}:{ss}</strong>
          </span>
        )}
      </div>
      <div className="flex items-center gap-2">
        {onOpenSyncCenter && (
          <button
            type="button"
            onClick={onOpenSyncCenter}
            className="text-[#0F766E] hover:underline font-semibold"
          >
            View Trend Updates
          </button>
        )}
        <button
          type="button"
          onClick={() => void refreshNow(true)}
          disabled={refreshing}
          className="min-h-[30px] px-2.5 rounded-lg bg-[#F6FAFA] hover:bg-[#E6F4F3] border border-[#DAE6E6] text-[#0F2429] font-semibold inline-flex items-center gap-1 disabled:opacity-60"
        >
          <RefreshCw className={`w-3 h-3 text-[#0F766E] ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Checking…' : 'Refresh Now'}
        </button>
      </div>
    </div>
  );
}
