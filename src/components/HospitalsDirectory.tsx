import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Heart,
  MapPin,
  Scale,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { HOSPITALS, SUPPORTIVE_FACILITIES } from '../data/catalog';
import type { HospitalCategory, HospitalPlace, HospitalZone } from '../types';

const SAVED_HOSPITALS_KEY = 'manithaneeyam_saved_hospitals_v1';

interface HospitalsDirectoryProps {
  onBookHospital: (hospital: HospitalPlace) => void;
  onRequestFacility: (addonId?: string) => void;
  onQuickNavigate?: (tab: 'guide' | 'camps' | 'insurers' | 'schemes' | 'ambulances' | 'departments') => void;
}

const CATEGORY_LABELS: Record<HospitalCategory, string> = {
  private: 'Private Multi-Specialty',
  government: 'Government Hospital',
  specialty: 'Specialty Institute',
  trust: 'Charitable Trust',
};

const ZONES: ('All' | HospitalZone)[] = ['All', 'Central', 'South', 'West', 'North', 'OMR / GST'];

export function HospitalsDirectory({
  onBookHospital,
  onRequestFacility,
  onQuickNavigate,
}: HospitalsDirectoryProps) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | HospitalCategory>('all');
  const [zoneFilter, setZoneFilter] = useState<'All' | HospitalZone>('All');
  const [cmchisOnly, setCmchisOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'name' | 'zone'>('featured');
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_HOSPITALS_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [detailHospital, setDetailHospital] = useState<HospitalPlace | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_HOSPITALS_KEY, JSON.stringify(savedIds));
    } catch {
      // ignore storage errors
    }
  }, [savedIds]);

  useEffect(() => {
    if (!detailHospital) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDetailHospital(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [detailHospital]);

  const toggleSaved = (id: string) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = HOSPITALS.filter((h) => {
      if (categoryFilter !== 'all' && h.category !== categoryFilter) return false;
      if (zoneFilter !== 'All' && h.zone !== zoneFilter) return false;
      if (cmchisOnly && !h.facilities.some((f) => f.toLowerCase().includes('cmchis'))) return false;
      if (savedOnly && !savedIds.includes(h.id)) return false;
      if (!q) return true;
      return (
        h.name.toLowerCase().includes(q) ||
        h.area.toLowerCase().includes(q) ||
        h.address.toLowerCase().includes(q) ||
        h.pincode.includes(q) ||
        h.departments.toLowerCase().includes(q) ||
        h.facilities.some((f) => f.toLowerCase().includes(q)) ||
        h.attenderSupport.some((s) => s.toLowerCase().includes(q))
      );
    });
    if (sortBy === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'zone') return [...list].sort((a, b) => a.zone.localeCompare(b.zone) || a.name.localeCompare(b.name));
    return list;
  }, [query, categoryFilter, zoneFilter, cmchisOnly, savedOnly, savedIds, sortBy]);

  const comparedHospitals = useMemo(
    () => HOSPITALS.filter((h) => compareIds.includes(h.id)),
    [compareIds],
  );

  const counts = useMemo(
    () => ({
      total: HOSPITALS.length,
      private: HOSPITALS.filter((h) => h.category === 'private').length,
      government: HOSPITALS.filter((h) => h.category === 'government').length,
      specialty: HOSPITALS.filter((h) => h.category === 'specialty').length,
      trust: HOSPITALS.filter((h) => h.category === 'trust').length,
    }),
    [],
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2429] tracking-tight text-balance">
            Chennai Hospitals &amp; Supportive Facilities
          </h1>
          <p className="text-sm text-[#4A6066] mt-1 max-w-2xl">
            Shortlist, compare up to 3 hospitals side-by-side, inspect facilities &amp; departments, and book verified attendant coverage across {counts.total} major Chennai hospitals.
          </p>
        </div>
        <div className="text-xs font-medium text-[#4A6066] tabular-nums shrink-0">
          {counts.private} Private · {counts.government} Govt · {counts.specialty} Specialty · {counts.trust} Trust
        </div>
      </div>

      {/* Supportive Services & Facilities Provided by Manitha Neeyam */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-[#0F2429]">
            Facilities &amp; Supportive Services Available
          </h2>
          <span className="text-xs text-[#4A6066] hidden sm:inline">
            Select any service to start booking
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {SUPPORTIVE_FACILITIES.map((fac) => (
            <button
              key={fac.id}
              type="button"
              onClick={() => onRequestFacility(fac.addonId)}
              className="text-left bg-white border border-[#DAE6E6] hover:border-[#0F766E] rounded-2xl p-4 flex flex-col justify-between gap-2 transition-colors min-h-[116px]"
            >
              <div>
                <div className="text-[11px] font-medium text-[#0F766E]">{fac.category}</div>
                <div className="font-display text-sm font-semibold text-[#0F2429] mt-0.5 leading-snug">
                  {fac.title}
                </div>
                <p className="text-xs text-[#4A6066] mt-1 leading-relaxed">{fac.summary}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] pt-1">
                Book support
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Search & Filters */}
      <section className="space-y-4">
        <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#4A6066] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search hospital, area (Adyar, Egmore, Porur), pincode, specialty, or facility..."
                aria-label="Search Chennai hospitals"
                className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm text-[#0F2429] focus:bg-white transition-colors"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCmchisOnly((prev) => !prev)}
                className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1.5 ${
                  cmchisOnly
                    ? 'bg-[#0F766E] text-white border-[#0F766E]'
                    : 'bg-[#F6FAFA] text-[#0F2429] border-[#DAE6E6] hover:border-[#0F766E]'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                CMCHIS Only
              </button>
              <button
                type="button"
                onClick={() => setSavedOnly((prev) => !prev)}
                className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1.5 tabular-nums ${
                  savedOnly
                    ? 'bg-[#0F2429] text-white border-[#0F2429]'
                    : 'bg-[#F6FAFA] text-[#0F2429] border-[#DAE6E6] hover:border-[#0F766E]'
                }`}
              >
                <Heart className={`w-4 h-4 ${savedOnly ? 'fill-white' : ''}`} />
                Saved ({savedIds.length})
              </button>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'featured' | 'name' | 'zone')}
                aria-label="Sort hospitals"
                className="min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-semibold text-[#0F2429]"
              >
                <option value="featured">Sort: Featured</option>
                <option value="name">Sort: Name A–Z</option>
                <option value="zone">Sort: Zone</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Category Filter */}
            <div className="flex items-center gap-1 p-1 bg-[#EEF4F4] rounded-xl overflow-x-auto">
              {(
                [
                  ['all', 'All'],
                  ['private', 'Private'],
                  ['government', 'Government'],
                  ['specialty', 'Specialty'],
                  ['trust', 'Trust'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCategoryFilter(key)}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    categoryFilter === key
                      ? 'bg-white text-[#0F2429] shadow-sm'
                      : 'text-[#4A6066] hover:text-[#0F2429]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Zone Filter */}
            <div className="flex items-center gap-1 p-1 bg-[#EEF4F4] rounded-xl overflow-x-auto">
              {ZONES.map((zone) => (
                <button
                  key={zone}
                  type="button"
                  onClick={() => setZoneFilter(zone)}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    zoneFilter === zone
                      ? 'bg-white text-[#0F2429] shadow-sm'
                      : 'text-[#4A6066] hover:text-[#0F2429]'
                  }`}
                >
                  {zone}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive Comparison Strip */}
        {comparedHospitals.length > 0 && (
          <div className="bg-white border border-[#0F766E]/40 rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="font-display text-sm font-bold text-[#0F2429] inline-flex items-center gap-2">
                <Scale className="w-4 h-4 text-[#0F766E]" />
                Comparing {comparedHospitals.length} / 3 Hospitals
              </div>
              <button
                type="button"
                onClick={() => setCompareIds([])}
                className="text-xs font-semibold text-[#4A6066] hover:text-[#DC2626]"
              >
                Clear compare
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse min-w-[540px]">
                <thead>
                  <tr className="border-b border-[#DAE6E6] text-left bg-[#F6FAFA]">
                    <th className="py-2 px-3 font-semibold text-[#4A6066] w-28">Field</th>
                    {comparedHospitals.map((h) => (
                      <th key={h.id} className="py-2 px-3 font-bold text-[#0F2429]">
                        <div className="flex items-center justify-between gap-1">
                          <span>{h.name}</span>
                          <button type="button" onClick={() => toggleCompare(h.id)} aria-label={`Remove ${h.name}`}>
                            <X className="w-3.5 h-3.5 text-[#4A6066]" />
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF4F4]">
                  <tr>
                    <td className="py-2 px-3 text-[#4A6066]">Type / Zone</td>
                    {comparedHospitals.map((h) => <td key={h.id} className="py-2 px-3">{CATEGORY_LABELS[h.category]} · {h.zone}</td>)}
                  </tr>
                  <tr>
                    <td className="py-2 px-3 text-[#4A6066]">Specialties</td>
                    {comparedHospitals.map((h) => <td key={h.id} className="py-2 px-3">{h.departments}</td>)}
                  </tr>
                  <tr>
                    <td className="py-2 px-3 text-[#4A6066]">Facilities</td>
                    {comparedHospitals.map((h) => <td key={h.id} className="py-2 px-3">{h.facilities.join(' · ')}</td>)}
                  </tr>
                  <tr>
                    <td className="py-2 px-3 text-[#4A6066]">Action</td>
                    {comparedHospitals.map((h) => (
                      <td key={h.id} className="py-2 px-3">
                        <button
                          type="button"
                          onClick={() => onBookHospital(h)}
                          className="min-h-[40px] px-3.5 rounded-xl bg-[#0F766E] text-white font-semibold"
                        >
                          Book Here
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Results Count */}
        <div className="flex items-center justify-between text-xs text-[#4A6066] px-1">
          <span className="tabular-nums">
            Showing {filtered.length} of {HOSPITALS.length} Chennai hospitals
          </span>
          {(query || categoryFilter !== 'all' || zoneFilter !== 'All' || cmchisOnly || savedOnly) && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategoryFilter('all');
                setZoneFilter('All');
                setCmchisOnly(false);
                setSavedOnly(false);
              }}
              className="text-[#0F766E] font-medium hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Hospital Cards Grid */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-10 text-center space-y-2">
            <Building2 className="w-8 h-8 text-[#0F766E] mx-auto" />
            <div className="font-display text-base font-semibold text-[#0F2429]">
              No matching hospitals found
            </div>
            <p className="text-sm text-[#4A6066]">
              Try clearing your search or choosing another zone or category.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((h) => {
              const isSaved = savedIds.includes(h.id);
              const isCompared = compareIds.includes(h.id);
              return (
                <article
                  key={h.id}
                  className="bg-white border border-[#DAE6E6] rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-[#0F766E]/60 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[#0F766E] flex items-center gap-1.5 flex-wrap">
                          <span>{CATEGORY_LABELS[h.category]}</span>
                          <span aria-hidden="true">·</span>
                          <span>{h.zone}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setDetailHospital(h)}
                          className="text-left font-display text-base font-bold text-[#0F2429] hover:text-[#0F766E] mt-1 leading-snug"
                        >
                          {h.name}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSaved(h.id)}
                        aria-label={isSaved ? `Remove ${h.name} from saved` : `Save ${h.name}`}
                        className={`p-2 rounded-xl border shrink-0 transition-colors ${
                          isSaved
                            ? 'bg-red-50 border-red-200 text-[#DC2626]'
                            : 'bg-[#F6FAFA] border-[#DAE6E6] text-[#4A6066] hover:border-[#0F766E]'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#DC2626]' : ''}`} />
                      </button>
                    </div>

                    <div className="flex items-start gap-1.5 text-xs text-[#4A6066]">
                      <MapPin className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                      <span>
                        {h.address} ({h.pincode})
                      </span>
                    </div>

                    {/* Specialties */}
                    <div className="text-xs text-[#0F2429] border-t border-[#EEF4F4] pt-3">
                      <div className="font-medium text-[#4A6066] mb-0.5">Key Specialties</div>
                      <div>{h.departments}</div>
                    </div>

                    {/* Hospital Facilities */}
                    <div className="text-xs text-[#0F2429]">
                      <div className="font-medium text-[#4A6066] mb-0.5">Hospital Facilities</div>
                      <div>{h.facilities.join(' · ')}</div>
                    </div>

                    {/* Manitha Neeyam Supportive Services */}
                    <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3 space-y-1.5">
                      <div className="text-[11px] font-semibold text-[#0F766E]">
                        Manitha Neeyam Support at This Hospital
                      </div>
                      <ul className="grid grid-cols-1 gap-1">
                        {h.attenderSupport.slice(0, 3).map((item) => (
                          <li
                            key={item}
                            className="text-xs text-[#0F2429] flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => toggleCompare(h.id)}
                        className={`flex-1 min-h-[38px] rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1 ${
                          isCompared
                            ? 'bg-[#0F2429] text-white border-[#0F2429]'
                            : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
                        }`}
                      >
                        <Scale className="w-3.5 h-3.5" />
                        {isCompared ? 'Compared' : 'Compare'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDetailHospital(h)}
                        className="flex-1 min-h-[38px] rounded-xl border border-[#DAE6E6] hover:border-[#0F766E] bg-white text-[#0F2429] text-xs font-semibold"
                      >
                        Full Details
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onBookHospital(h)}
                      className="w-full min-h-[44px] rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      Book Attender Here
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Interactive Hospital Detail Modal */}
      {detailHospital && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${detailHospital.name} details`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetailHospital(null);
          }}
          className="fixed inset-0 z-50 bg-[#0F2429]/50 p-4 flex items-center justify-center"
        >
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-[#DAE6E6] shadow-2xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-[#0F766E]">
                  {CATEGORY_LABELS[detailHospital.category]} · {detailHospital.zone}
                </div>
                <h2 className="font-display text-xl font-bold text-[#0F2429] mt-0.5">
                  {detailHospital.name}
                </h2>
                <p className="text-xs text-[#4A6066] mt-1 flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                  <span>{detailHospital.address} ({detailHospital.pincode})</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailHospital(null)}
                className="min-w-[44px] min-h-[44px] rounded-xl hover:bg-[#EEF4F4] flex items-center justify-center shrink-0"
                aria-label="Close hospital details"
              >
                <X className="w-5 h-5 text-[#4A6066]" />
              </button>
            </div>

            <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-4 space-y-2 text-xs">
              <div>
                <strong className="text-[#0F2429]">Departments: </strong>
                <span className="text-[#4A6066]">{detailHospital.departments}</span>
              </div>
              <div>
                <strong className="text-[#0F2429]">Facilities &amp; Schemes: </strong>
                <span className="text-[#4A6066]">{detailHospital.facilities.join(' · ')}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[#0F2429]">Manitha Neeyam Attender Support</div>
              <ul className="space-y-1 text-xs text-[#0F2429]">
                {detailHospital.attenderSupport.map((s) => (
                  <li key={s} className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            {onQuickNavigate && (
              <div className="flex flex-wrap gap-2 pt-2 border-t border-[#EEF4F4] text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setDetailHospital(null);
                    onQuickNavigate('guide');
                  }}
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#F6FAFA] border border-[#DAE6E6] font-semibold text-[#0F766E]"
                >
                  Hospital Process Guide
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDetailHospital(null);
                    onQuickNavigate('camps');
                  }}
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#F6FAFA] border border-[#DAE6E6] font-semibold text-[#0F766E]"
                >
                  Free Health Camps
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDetailHospital(null);
                    onQuickNavigate('insurers');
                  }}
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#F6FAFA] border border-[#DAE6E6] font-semibold text-[#0F766E]"
                >
                  Decode Insurance
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDetailHospital(null);
                    onQuickNavigate('schemes');
                  }}
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#F6FAFA] border border-[#DAE6E6] font-semibold text-[#0F766E]"
                >
                  Govt Schemes
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDetailHospital(null);
                    onQuickNavigate('ambulances');
                  }}
                  className="min-h-[36px] px-3 rounded-lg bg-red-50 border border-red-200 font-semibold text-[#DC2626]"
                >
                  TN Ambulances
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                const target = detailHospital;
                setDetailHospital(null);
                onBookHospital(target);
              }}
              className="w-full min-h-[44px] rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-sm font-semibold"
            >
              Book Attender at {detailHospital.name}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
