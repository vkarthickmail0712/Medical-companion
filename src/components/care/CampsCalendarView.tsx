import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  List,
  MapPin,
} from 'lucide-react';
import {
  CAMP_CATEGORY_LABELS,
  HEALTH_CAMPS,
  type CampCategory,
  type HealthCampEvent,
} from '../../data/campsAndInsurers';
import type { ServiceType } from '../../types';

const RSVP_STORAGE_KEY = 'manithaneeyam_camp_rsvps_v1';

interface CampsCalendarViewProps {
  onBookCampEscort: (serviceType: ServiceType, addons: string[], hospitalName: string, note: string) => void;
  onNotify: (msg: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function CampsCalendarView({
  onBookCampEscort,
  onNotify,
}: CampsCalendarViewProps) {
  const todayIso = useMemo(() => formatIsoDate(new Date()), []);
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [cursor, setCursor] = useState(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), 1);
  });
  const [selectedIso, setSelectedIso] = useState<string>(todayIso);
  const [freeOnly, setFreeOnly] = useState(false);
  const [ongoingOnly, setOngoingOnly] = useState(false);
  const [catFilter, setCatFilter] = useState<'all' | CampCategory>('all');
  const [rsvps, setRsvps] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(RSVP_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(rsvps));
    } catch {
      // ignore storage errors
    }
  }, [rsvps]);

  const filteredCamps = useMemo(() => {
    return HEALTH_CAMPS.filter((c) => {
      if (freeOnly && !c.isFree) return false;
      if (ongoingOnly && !(todayIso >= c.startDate && todayIso <= c.endDate)) return false;
      if (catFilter !== 'all' && c.category !== catFilter) return false;
      return true;
    });
  }, [freeOnly, ongoingOnly, catFilter, todayIso]);

  const ongoingCount = useMemo(
    () => HEALTH_CAMPS.filter((c) => todayIso >= c.startDate && todayIso <= c.endDate).length,
    [todayIso],
  );
  const freeCount = useMemo(() => HEALTH_CAMPS.filter((c) => c.isFree).length, []);

  // Build calendar cells for current month
  const calendarCells = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ iso: string | null; day: number | null }> = [];
    for (let i = 0; i < firstDay; i += 1) cells.push({ iso: null, day: null });
    for (let d = 1; d <= daysInMonth; d += 1) {
      cells.push({ iso: formatIsoDate(new Date(year, month, d)), day: d });
    }
    return cells;
  }, [cursor]);

  const campsByDate = (iso: string): HealthCampEvent[] =>
    filteredCamps.filter((c) => iso >= c.startDate && iso <= c.endDate);

  const selectedDayCamps = useMemo(
    () => filteredCamps.filter((c) => selectedIso >= c.startDate && selectedIso <= c.endDate),
    [filteredCamps, selectedIso],
  );

  const toggleRsvp = (camp: HealthCampEvent) => {
    setRsvps((prev) => {
      const exists = prev.includes(camp.id);
      const next = exists ? prev.filter((id) => id !== camp.id) : [...prev, camp.id];
      onNotify(
        exists
          ? `Removed reminder for ${camp.title}.`
          : `Saved reminder for ${camp.title} (${camp.hospitalName}).`,
      );
      return next;
    });
  };

  const monthLabel = cursor.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  const renderCampCard = (camp: HealthCampEvent) => {
    const saved = rsvps.includes(camp.id);
    const isOngoing = todayIso >= camp.startDate && todayIso <= camp.endDate;
    return (
      <article
        key={camp.id}
        className="bg-white border border-[#DAE6E6] rounded-2xl p-4 space-y-3 flex flex-col justify-between"
      >
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2 text-[11px] font-semibold">
            <span className={camp.isFree ? 'text-[#0F766E]' : 'text-amber-700'}>
              {camp.feeLabel} · {CAMP_CATEGORY_LABELS[camp.category]}
              {isOngoing ? ' · ONGOING' : ''}
            </span>
            <button
              type="button"
              onClick={() => toggleRsvp(camp)}
              className={`min-h-[30px] px-2.5 rounded-lg border inline-flex items-center gap-1 ${
                saved
                  ? 'bg-[#E6F4F3] text-[#0F766E] border-[#0F766E]/40'
                  : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6]'
              }`}
            >
              {saved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
              {saved ? 'Saved' : 'Remind'}
            </button>
          </div>
          <h3 className="font-display text-sm font-bold text-[#0F2429] leading-snug">{camp.title}</h3>
          <div className="text-xs text-[#0F2429] font-medium">{camp.hospitalName}</div>
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#4A6066] tabular-nums">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#0F766E]" />
              {camp.area} ({camp.zone})
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3 text-[#0F766E]" />
              {camp.startDate === camp.endDate ? camp.startDate : `${camp.startDate} to ${camp.endDate}`} · {camp.timings}
            </span>
          </div>
          <p className="text-[11px] text-[#4A6066]">
            <strong className="text-[#0F2429]">Eligibility:</strong> {camp.eligibility}
          </p>
          <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-2.5 text-[11px] space-y-1">
            <div>
              <strong className="text-[#0F2429]">Includes: </strong>
              <span className="text-[#4A6066]">{camp.servicesIncluded.join(' · ')}</span>
            </div>
            <div>
              <strong className="text-[#0F2429]">Carry: </strong>
              <span className="text-[#4A6066]">{camp.documentsToCarry.join(', ')}</span>
            </div>
            <div className="text-[#0F766E]">{camp.deskContactNote}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            onBookCampEscort(
              'hospital_escort',
              [camp.recommendedAddon],
              camp.hospitalName,
              `Escort booked for camp: ${camp.title}`,
            )
          }
          className="w-full min-h-[40px] rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold"
        >
          Book Attender Escort for Camp
        </button>
      </article>
    );
  };

  return (
    <div className="space-y-5">
      {/* Banner */}
      <div className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2429] tracking-tight">
              Ongoing Campaigns &amp; Free Health Camps Calendar
            </h1>
            <p className="text-xs sm:text-sm text-[#4A6066] mt-0.5 tabular-nums">
              {ongoingCount} ongoing today · {freeCount} free community camps · {rsvps.length} saved reminders. Preview Chennai schedule — confirm slot with hospital desk before visiting.
            </p>
          </div>
          <div className="flex gap-1 p-1 bg-[#EEF4F4] rounded-xl self-start">
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                viewMode === 'calendar' ? 'bg-white text-[#0F2429] shadow-sm' : 'text-[#4A6066]'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              Calendar
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                viewMode === 'list' ? 'bg-white text-[#0F2429] shadow-sm' : 'text-[#4A6066]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              All List
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 items-center">
          <button
            type="button"
            onClick={() => setFreeOnly((v) => !v)}
            className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold border ${
              freeOnly ? 'bg-[#0F766E] text-white border-[#0F766E]' : 'bg-[#F6FAFA] text-[#0F2429] border-[#DAE6E6]'
            }`}
          >
            Free Camps Only
          </button>
          <button
            type="button"
            onClick={() => setOngoingOnly((v) => !v)}
            className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold border ${
              ongoingOnly ? 'bg-[#0F2429] text-white border-[#0F2429]' : 'bg-[#F6FAFA] text-[#0F2429] border-[#DAE6E6]'
            }`}
          >
            Ongoing Today
          </button>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value as 'all' | CampCategory)}
            aria-label="Filter camp category"
            className="min-h-[38px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-medium text-[#0F2429]"
          >
            <option value="all">All Camp Categories</option>
            {(Object.keys(CAMP_CATEGORY_LABELS) as CampCategory[]).map((k) => (
              <option key={k} value={k}>
                {CAMP_CATEGORY_LABELS[k]}
              </option>
            ))}
          </select>
        </div>

        {/* Camps Newsletter Signup */}
        <div className="rounded-xl bg-[#F0FDFA] border border-teal-200 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="text-[#0F2429]">
            <strong className="text-[#0F766E]">Free Camps Newsletter:</strong> Get weekly Chennai screening camp dates, blood donation drives &amp; seasonal precautions.
          </div>
          <span className="text-[11px] font-semibold text-[#0F766E] shrink-0">
            Subscribe anytime in the page footer below ↓
          </span>
        </div>
      </div>

      {viewMode === 'calendar' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Monthly Grid */}
          <div className="lg:col-span-7 bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setCursor((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
                className="min-h-[38px] min-w-[38px] rounded-xl border border-[#DAE6E6] inline-flex items-center justify-center hover:border-[#0F766E]"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="font-display text-base font-bold text-[#0F2429]">{monthLabel}</div>
              <button
                type="button"
                onClick={() => setCursor((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
                className="min-h-[38px] min-w-[38px] rounded-xl border border-[#DAE6E6] inline-flex items-center justify-center hover:border-[#0F766E]"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[#4A6066]">
              {WEEKDAYS.map((w) => (
                <div key={w} className="py-1">{w}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {calendarCells.map((cell, idx) => {
                if (!cell.iso || cell.day === null) {
                  return <div key={`empty-${idx}`} className="min-h-[54px]" />;
                }
                const dayCamps = campsByDate(cell.iso);
                const hasFree = dayCamps.some((c) => c.isFree);
                const hasPaid = dayCamps.some((c) => !c.isFree);
                const isSelected = selectedIso === cell.iso;
                const isToday = todayIso === cell.iso;
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => setSelectedIso(cell.iso!)}
                    className={`min-h-[54px] rounded-xl border p-1.5 flex flex-col items-center justify-between transition-colors ${
                      isSelected
                        ? 'bg-[#0F766E] text-white border-[#0F766E]'
                        : isToday
                          ? 'bg-[#E6F4F3] text-[#0F2429] border-[#0F766E]/50'
                          : 'bg-[#F6FAFA] text-[#0F2429] border-[#EEF4F4] hover:border-[#0F766E]/60'
                    }`}
                  >
                    <span className="text-xs font-semibold tabular-nums">{cell.day}</span>
                    <div className="flex items-center gap-1">
                      {hasFree && (
                        <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-white' : 'bg-[#0F766E]'}`} />
                      )}
                      {hasPaid && (
                        <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-amber-200' : 'bg-amber-500'}`} />
                      )}
                      {dayCamps.length > 0 && (
                        <span className={`text-[10px] font-bold tabular-nums ${isSelected ? 'text-teal-50' : 'text-[#4A6066]'}`}>
                          {dayCamps.length}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#4A6066] pt-2 border-t border-[#EEF4F4]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#0F766E]" />
                Free Community Camp
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Subsidized Screening Drive
              </span>
            </div>
          </div>

          {/* Selected Date Agenda */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="font-display text-sm font-bold text-[#0F2429] tabular-nums">
                Camps on {selectedIso} ({selectedDayCamps.length})
              </h2>
              {selectedIso !== todayIso && (
                <button
                  type="button"
                  onClick={() => {
                    const n = new Date();
                    setCursor(new Date(n.getFullYear(), n.getMonth(), 1));
                    setSelectedIso(todayIso);
                  }}
                  className="text-xs font-semibold text-[#0F766E] hover:underline"
                >
                  Jump to Today
                </button>
              )}
            </div>
            {selectedDayCamps.length === 0 ? (
              <div className="bg-white border border-[#DAE6E6] rounded-2xl p-6 text-center text-xs text-[#4A6066]">
                No camps scheduled on {selectedIso} for the active filters. Pick a highlighted date or switch to All List.
              </div>
            ) : (
              selectedDayCamps.map(renderCampCard)
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredCamps.map(renderCampCard)}
        </div>
      )}
    </div>
  );
}
