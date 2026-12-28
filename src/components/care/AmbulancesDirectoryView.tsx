import { useMemo, useState } from 'react';
import {
  Ambulance,
  MapPin,
  PhoneCall,
  Search,
  ShieldAlert,
} from 'lucide-react';
import {
  AMBULANCE_TYPES,
  TN_DISTRICT_AMBULANCE_HUBS,
  TN_EMERGENCY_HELPLINES,
  type AmbulanceType,
} from '../../data/tnAmbulancesAndSchemes';

interface AmbulancesDirectoryViewProps {
  onBookTransferEscort: (district: string, note: string) => void;
}

const REGIONS = ['All', 'North & Chennai', 'West (Kongu)', 'Central (Cauvery)', 'South'] as const;

const TYPE_LABELS: Record<AmbulanceType, string> = {
  govt_108: '108 Govt Free',
  bls: 'BLS Basic',
  als_icu: 'ALS / ICU Vent',
  neonatal: 'NICU / Newborn',
  patient_transport: 'Wheelchair Cab',
  mortuary_hearse: 'Freezer / Hearse',
};

export function AmbulancesDirectoryView({ onBookTransferEscort }: AmbulancesDirectoryViewProps) {
  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<(typeof REGIONS)[number]>('All');
  const [typeFilter, setTypeFilter] = useState<'all' | AmbulanceType>('all');

  const filteredHubs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TN_DISTRICT_AMBULANCE_HUBS.filter((h) => {
      if (regionFilter !== 'All' && h.region !== regionFilter) return false;
      if (typeFilter !== 'all' && !h.availableTypes.includes(typeFilter)) return false;
      if (!q) return true;
      return (
        h.district.toLowerCase().includes(q) ||
        h.majorGovtHub.toLowerCase().includes(q) ||
        h.keyTraumaCenters.some((t) => t.toLowerCase().includes(q)) ||
        h.dispatchNote.toLowerCase().includes(q)
      );
    });
  }, [query, regionFilter, typeFilter]);

  return (
    <div className="space-y-5">
      {/* Emergency Official Helplines Banner */}
      <div className="bg-white border border-red-200 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2429] tracking-tight inline-flex items-center gap-2">
              <Ambulance className="w-6 h-6 text-[#DC2626]" />
              Tamil Nadu Ambulance &amp; Emergency Directory
            </h1>
            <p className="text-xs sm:text-sm text-[#4A6066] mt-1 max-w-2xl">
              Verified statewide toll-free government emergency numbers, ambulance equipment types, typical fare guides, and trauma referral hubs across Tamil Nadu.
            </p>
          </div>
          <a
            href="tel:108"
            className="min-h-[44px] px-5 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0"
          >
            <PhoneCall className="w-4 h-4" />
            Call 108 Now (Free)
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {TN_EMERGENCY_HELPLINES.map((hl) => (
            <a
              key={hl.id}
              href={`tel:${hl.number}`}
              className="rounded-xl bg-red-50/50 border border-red-200/70 hover:border-[#DC2626] p-3.5 flex items-start justify-between gap-3 transition-colors"
            >
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-[#0F2429]">{hl.title}</div>
                <p className="text-[11px] text-[#4A6066] leading-relaxed">{hl.description}</p>
                <div className="text-[10px] font-medium text-[#0F766E] pt-0.5">
                  {hl.availability} · {hl.cost}
                </div>
              </div>
              <span className="font-display text-lg font-extrabold text-[#DC2626] tabular-nums shrink-0">
                {hl.number}
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* Ambulance Equipment & Typical Fare Guide */}
      <section className="space-y-3">
        <h2 className="font-display text-base font-bold text-[#0F2429]">
          Which Ambulance Type Do You Need?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {AMBULANCE_TYPES.map((t) => (
            <div key={t.id} className="bg-white border border-[#DAE6E6] rounded-2xl p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-[#0F2429]">{t.name}</h3>
                <span className="text-[11px] font-bold text-[#0F766E] text-right tabular-nums shrink-0">
                  {t.typicalMetroFare}
                </span>
              </div>
              <p className="text-xs text-[#4A6066]">{t.bestFor}</p>
              <ul className="text-[11px] text-[#0F2429] list-disc pl-4 space-y-0.5">
                {t.equipment.map((eq, i) => (
                  <li key={i}>{eq}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* District Ambulance & Trauma Hubs Directory */}
      <section className="space-y-4">
        <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 space-y-3">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#4A6066] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search district or hub (Chennai, Madurai, Coimbatore, Trichy, Vellore, Salem...)"
                className="w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
              />
            </div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'all' | AmbulanceType)}
              aria-label="Filter ambulance capability"
              className="min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-medium text-[#0F2429]"
            >
              <option value="all">All Ambulance Types</option>
              {(Object.keys(TYPE_LABELS) as AmbulanceType[]).map((k) => (
                <option key={k} value={k}>
                  {TYPE_LABELS[k]}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-0.5">
            {REGIONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRegionFilter(r)}
                className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border ${
                  regionFilter === r
                    ? 'bg-[#0F2429] text-white border-[#0F2429]'
                    : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredHubs.map((hub) => (
            <article
              key={hub.id}
              className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-medium text-[#0F766E]">{hub.region}</div>
                    <h3 className="font-display text-base font-bold text-[#0F2429]">{hub.district}</h3>
                  </div>
                  <a
                    href={`tel:${hub.dialPrimary}`}
                    className="min-h-[40px] px-3.5 rounded-xl bg-red-50 text-[#DC2626] border border-red-200 text-xs font-bold inline-flex items-center gap-1.5 tabular-nums shrink-0"
                  >
                    <PhoneCall className="w-3 h-3" />
                    {hub.dialPrimary}
                  </a>
                </div>
                <div className="text-xs text-[#0F2429] flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                  <span><strong>Govt Hub:</strong> {hub.majorGovtHub}</span>
                </div>
                <div className="text-[11px] text-[#4A6066]">
                  <strong className="text-[#0F2429]">Key Trauma Centers:</strong> {hub.keyTraumaCenters.join(' · ')}
                </div>
                <div className="text-[11px] text-[#4A6066]">
                  <strong className="text-[#0F2429]">Available:</strong>{' '}
                  {hub.availableTypes.map((t) => TYPE_LABELS[t]).join(' · ')}
                </div>
                <p className="text-[11px] text-[#0F766E] bg-[#F6FAFA] border border-[#EEF4F4] rounded-xl p-2.5">
                  {hub.dispatchNote}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onBookTransferEscort(
                    hub.district,
                    `Attender requested to coordinate non-emergency/ambulance transfer in ${hub.district}`,
                  )
                }
                className="w-full min-h-[40px] rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold"
              >
                Book Transfer Escort ({hub.district})
              </button>
            </article>
          ))}
        </div>

        <p className="text-[11px] text-[#4A6066] bg-[#EEF4F4]/70 rounded-xl px-4 py-3 leading-relaxed flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
          <span>
            For life-threatening emergencies always dial <strong>108</strong> or <strong>112</strong> immediately (free toll-free government dispatch). Private ambulance fare ranges are indicative estimates — confirm exact oxygen/ventilator/doctor escort charges before inter-city transfers. Manitha Neeyam attendants coordinate hospital admission, paperwork, and family tracking alongside ambulance transport.
          </span>
        </p>
      </section>
    </div>
  );
}
