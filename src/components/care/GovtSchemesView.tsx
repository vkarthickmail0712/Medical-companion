import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Landmark,
  Search,
} from 'lucide-react';
import {
  GOVT_HEALTH_SCHEMES,
  type SchemeCategory,
} from '../../data/tnAmbulancesAndSchemes';

interface GovtSchemesViewProps {
  onBookSchemeDeskHelper: (schemeName: string) => void;
}

const CATEGORIES: Array<'All' | SchemeCategory> = [
  'All',
  'Tamil Nadu State',
  'Central / National',
  'Maternal & Child',
  'Medicine & Senior',
  'Workers & Pensioners',
];

export function GovtSchemesView({ onBookSchemeDeskHelper }: GovtSchemesViewProps) {
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<'All' | SchemeCategory>('All');
  const [profileQuick, setProfileQuick] = useState<'all' | 'senior70' | 'pregnancy' | 'emergency' | 'medicines' | 'employee'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GOVT_HEALTH_SCHEMES.filter((s) => {
      if (catFilter !== 'All' && s.category !== catFilter) return false;
      if (profileQuick === 'senior70' && !['vay_vandana', 'mtm', 'pmbjp', 'tn_cmchis'].includes(s.id)) return false;
      if (profileQuick === 'pregnancy' && !['mrmbs', 'jsy_jssk', 'rbsk'].includes(s.id)) return false;
      if (profileQuick === 'emergency' && !['innuyir_kaappom', 'tn_cmchis', 'pmjay'].includes(s.id)) return false;
      if (profileQuick === 'medicines' && !['pmbjp', 'mtm', 'ntep_tb'].includes(s.id)) return false;
      if (profileQuick === 'employee' && !['tn_nhis', 'cghs', 'esic'].includes(s.id)) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.acronym.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q) ||
        s.eligibility.toLowerCase().includes(q)
      );
    });
  }, [query, catFilter, profileQuick]);

  return (
    <div className="space-y-5">
      {/* Banner */}
      <div className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2429] tracking-tight inline-flex items-center gap-2">
              <Landmark className="w-6 h-6 text-[#0F766E]" />
              Tamil Nadu &amp; Central Government Health Schemes
            </h1>
            <p className="text-xs sm:text-sm text-[#4A6066] mt-1 max-w-2xl">
              Explore {GOVT_HEALTH_SCHEMES.length} official cashless insurance, emergency trauma, doorstep medicine, maternity, senior 70+, and employee health schemes with eligibility &amp; documents.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onBookSchemeDeskHelper('CMCHIS / PM-JAY / Govt Scheme Hospital Kiosk Help')}
            className="min-h-[42px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold shrink-0"
          >
            Book Scheme Kiosk Helper
          </button>
        </div>

        {/* Quick Eligibility Finder */}
        <div className="space-y-2">
          <div className="text-[11px] font-semibold text-[#4A6066]">Quick Eligibility Finder:</div>
          <div className="flex flex-wrap gap-1.5">
            {([
              ['all', 'Show All'],
              ['senior70', 'Senior Citizen (70+)'],
              ['emergency', 'Road Accident / Emergency'],
              ['pregnancy', 'Pregnancy & Newborn'],
              ['medicines', 'Low-Cost / Home Medicines'],
              ['employee', 'Govt / Salaried Workers'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setProfileQuick(key)}
                className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold border transition-colors ${
                  profileQuick === key
                    ? 'bg-[#E6F4F3] text-[#0F766E] border-[#0F766E]/40'
                    : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#4A6066] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search CMCHIS, PM-JAY, Innuyir Kaappom, Jan Aushadhi, CGHS, ESIC, 70+..."
              className="w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
            />
          </div>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value as 'All' | SchemeCategory)}
            aria-label="Filter scheme category"
            className="min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-medium text-[#0F2429]"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Schemes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((s) => (
          <article
            key={s.id}
            className="bg-white border border-[#DAE6E6] rounded-2xl p-5 flex flex-col justify-between gap-3.5"
          >
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2 text-[11px]">
                <span className="font-bold text-[#0F766E]">{s.acronym}</span>
                <span className="text-[#4A6066] text-right">{s.category}</span>
              </div>
              <div>
                <h2 className="font-display text-sm font-bold text-[#0F2429] leading-snug">{s.name}</h2>
                <div className="text-xs font-bold text-[#0F766E] tabular-nums mt-1">{s.benefitAmount}</div>
              </div>
              <p className="text-xs text-[#4A6066] leading-relaxed">{s.summary}</p>
              <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3 text-[11px] space-y-1.5">
                <div>
                  <strong className="text-[#0F2429]">Eligibility: </strong>
                  <span className="text-[#4A6066]">{s.eligibility}</span>
                </div>
                <div>
                  <strong className="text-[#0F2429]">Documents: </strong>
                  <span className="text-[#4A6066]">{s.documents.join(', ')}</span>
                </div>
              </div>
              <div className="text-[11px] text-[#0F2429] flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>How to use:</strong> {s.howToUse}</span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EEF4F4] text-xs">
              <a
                href={s.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#0F766E] inline-flex items-center gap-1 hover:underline"
              >
                Official portal
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => onBookSchemeDeskHelper(`${s.acronym} Hospital Desk Support`)}
                className="font-semibold text-[#0F2429] hover:text-[#0F766E]"
              >
                Desk Help →
              </button>
            </div>
          </article>
        ))}
      </div>

      <p className="text-[11px] text-[#4A6066] bg-[#EEF4F4]/70 rounded-xl px-4 py-3 leading-relaxed">
        Eligibility rules, income ceilings, package caps, and empanelled hospital lists are governed by Tamil Nadu Health Department and Government of India circulars and may update periodically. Always confirm final eligibility at the hospital’s CMCHIS / Ayushman Mitra kiosk or call <strong>104</strong>.
      </p>
    </div>
  );
}
