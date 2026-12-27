import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Circle,
  ExternalLink,
  MapPin,
  RotateCcw,
  Search,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  INDIA_SEASONAL_PATTERN_INDEX,
  INDIA_TOP_30_DISEASES,
  STATE_DISEASE_PROFILES,
  type DiseaseCategory,
  type DiseaseTrend,
} from '../../data/indiaDiseasePatterns';
import { WorkflowStepper } from '../shared/WorkflowStepper';
import { LifespanVaccineInfographic } from './LifespanVaccineInfographic';

const PREVENTION_STORAGE_KEY = 'manithaneeyam_disease_prevention_checklist_v1';

const PREVENTION_CHECKLIST = [
  { id: 'pv_water', group: 'Vector & Water', label: 'Weekly Friday dry-day check: empty coolers, trays, drums & roof puddles' },
  { id: 'pv_mesh', group: 'Vector & Water', label: 'Use window mesh, bed nets or safe repellent during peak dengue/malaria months' },
  { id: 'pv_boil', group: 'Vector & Water', label: 'Drink boiled or verified filtered water & keep WHO ORS sachets stocked at home' },
  { id: 'pv_wash', group: 'Hygiene', label: 'Wash hands with soap for 20s before meals, after transit & before caring for patients' },
  { id: 'pv_mask', group: 'Respiratory', label: 'Keep N95 masks ready for winter AQI spikes, crowded clinics, or flu waves' },
  { id: 'pv_vax', group: 'Immunity', label: 'Review annual flu, pneumococcal (60+), Hep-B & childhood UIP vaccines with your doctor' },
  { id: 'pv_ncd', group: 'Chronic NCDs', label: 'Annual BP, FBS/HbA1c, lipid & kidney screening for adults aged 30+' },
  { id: 'pv_salt', group: 'Chronic NCDs', label: 'Limit salt (<5g/day), sugary drinks & deep-fried snacks; walk 30 mins daily' },
  { id: 'pv_heat', group: 'Climate Safety', label: 'Avoid 12–4 PM peak heat; drink water/buttermilk hourly during Mar–Jun heatwaves' },
  { id: 'pv_otc', group: 'Medicine Safety', label: 'Avoid self-starting antibiotics, steroids, or NSAID painkillers (especially in fever)' },
];

const CATEGORIES: Array<'All' | DiseaseCategory> = [
  'All',
  'Vector-Borne',
  'Respiratory & Seasonal',
  'Water & Food-Borne',
  'Metabolic & NCD',
  'Heart & Neuro',
  'Maternal, Child & Nutrition',
  'Skin, Eye & Environment',
  'Infectious & Chronic',
];

interface DiseasePatternsViewProps {
  onOpenSymptomFinder: () => void;
  onBookEscort: (note: string) => void;
}

export function DiseasePatternsView({
  onOpenSymptomFinder,
  onBookEscort,
}: DiseasePatternsViewProps) {
  const [selectedStateId, setSelectedStateId] = useState<string>('tn');
  const [category, setCategory] = useState<'All' | DiseaseCategory>('All');
  const [trendFilter, setTrendFilter] = useState<'all' | DiseaseTrend>('all');
  const [search, setSearch] = useState('');
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(PREVENTION_STORAGE_KEY);
      if (raw) return JSON.parse(raw) as Record<string, boolean>;
    } catch {
      // ignore
    }
    return {};
  });

  useEffect(() => {
    try {
      localStorage.setItem(PREVENTION_STORAGE_KEY, JSON.stringify(checkedMap));
    } catch {
      // ignore
    }
  }, [checkedMap]);

  const activeState = useMemo(
    () => STATE_DISEASE_PROFILES.find((s) => s.id === selectedStateId) || STATE_DISEASE_PROFILES[0],
    [selectedStateId],
  );

  const filteredDiseases = useMemo(() => {
    const q = search.trim().toLowerCase();
    return INDIA_TOP_30_DISEASES.filter((d) => {
      if (category !== 'All' && d.category !== category) return false;
      if (trendFilter !== 'all' && d.trend !== trendFilter) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.primaryStates.some((st) => st.toLowerCase().includes(q)) ||
        d.earlySymptoms.some((sy) => sy.toLowerCase().includes(q))
      );
    });
  }, [category, trendFilter, search]);

  const doneCount = PREVENTION_CHECKLIST.filter((item) => checkedMap[item.id]).length;
  const pct = Math.round((doneCount / PREVENTION_CHECKLIST.length) * 100);

  return (
    <div className="space-y-5">
      <WorkflowStepper
        title="India & State Disease Pattern Intelligence Flow"
        activeStepNumber={1}
        steps={[
          { id: 'p1', step: 1, label: 'Seasonal Curve', hint: 'Jan–Dec pattern' },
          { id: 'p2', step: 2, label: 'State Focus', hint: '10 major states' },
          { id: 'p3', step: 3, label: 'Top 30 Diseases', hint: 'Filter & prevent' },
          { id: 'p4', step: 4, label: 'Safety Checklist', hint: `${pct}% done` },
          { id: 'p5', step: 5, label: 'Check Symptoms', hint: 'Right specialist', onClick: onOpenSymptomFinder },
        ]}
      />

      {/* Hero Overview */}
      <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4" />
              India &amp; State Health Pattern Guide
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2429] mt-0.5">
              Ongoing Diseases, Top 30 Patterns &amp; Prevention Measures
            </h2>
            <p className="text-xs sm:text-sm text-[#4A6066] mt-1 max-w-3xl">
              Explore typical seasonal curves across India, compare state-level ongoing priorities (starting with Tamil Nadu), review the Top 30 disease patterns, and follow practical home safety steps.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenSymptomFinder}
            className="min-h-[42px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold whitespace-nowrap self-start sm:self-auto"
          >
            Have Symptoms? Find Doctor
          </button>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3.5">
            <div className="text-[11px] font-medium text-[#4A6066]">Patterns Tracked</div>
            <div className="font-display text-xl font-extrabold text-[#0F2429] tabular-nums mt-0.5">
              {INDIA_TOP_30_DISEASES.length}
            </div>
            <div className="text-[10px] text-[#0F766E] font-medium">Top Indian priorities</div>
          </div>
          <div className="rounded-xl bg-[#FEF2F2] border border-red-200 p-3.5">
            <div className="text-[11px] font-medium text-[#991B1B]">Rising Pattern Watch</div>
            <div className="font-display text-xl font-extrabold text-[#DC2626] tabular-nums mt-0.5">
              {INDIA_TOP_30_DISEASES.filter((d) => d.trend === 'rising').length}
            </div>
            <div className="text-[10px] text-[#991B1B] font-medium">Active focus areas</div>
          </div>
          <div className="rounded-xl bg-[#FFFBEB] border border-amber-200 p-3.5">
            <div className="text-[11px] font-medium text-[#92400E]">Seasonal Outbreak Watch</div>
            <div className="font-display text-xl font-extrabold text-[#B45309] tabular-nums mt-0.5">
              {INDIA_TOP_30_DISEASES.filter((d) => d.trend === 'seasonal_peak').length}
            </div>
            <div className="text-[10px] text-[#92400E] font-medium">Monsoon / Summer / Winter</div>
          </div>
          <div className="rounded-xl bg-[#F0FDFA] border border-teal-200 p-3.5">
            <div className="text-[11px] font-medium text-[#0F766E]">States / Hubs</div>
            <div className="font-display text-xl font-extrabold text-[#0F2429] tabular-nums mt-0.5">
              {STATE_DISEASE_PROFILES.length}
            </div>
            <div className="text-[10px] text-[#0F766E] font-medium">Tamil Nadu + 9 regions</div>
          </div>
        </div>
      </div>

      {/* 12-Month Seasonal Pattern Chart */}
      <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-[#0F2429] inline-flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#0F766E]" />
              India 12-Month Seasonal Pattern Curve (Illustrative Index 0–100)
            </h3>
            <p className="text-xs text-[#4A6066]">
              Shows when vector-borne (dengue/malaria), respiratory (flu/AQI), and water-borne (GI/typhoid) waves typically peak across India.
            </p>
          </div>
          <a
            href="https://idsp.mohfw.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1 hover:underline shrink-0"
          >
            Official Weekly IDSP Bulletin
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={INDIA_SEASONAL_PATTERN_INDEX} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#4A6066' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#4A6066' }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Area type="monotone" dataKey="vectorBorne" name="Vector-Borne (Dengue/Malaria)" stroke="#DC2626" fill="#FEE2E2" fillOpacity={0.55} strokeWidth={2} />
              <Area type="monotone" dataKey="respiratory" name="Respiratory / Flu / AQI" stroke="#0F766E" fill="#CCFBF1" fillOpacity={0.55} strokeWidth={2} />
              <Area type="monotone" dataKey="waterBorne" name="Water-Borne (GI / Typhoid)" stroke="#D97706" fill="#FEF3C7" fillOpacity={0.45} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* State-Wise Ongoing Focus Selector */}
      <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-[#0F2429] inline-flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#0F766E]" />
              State-Wise Ongoing Patterns &amp; Focus Areas
            </h3>
            <p className="text-xs text-[#4A6066]">
              Tap any state below to inspect dominant risks and targeted prevention measures.
            </p>
          </div>
          <a
            href={activeState.portalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1 hover:underline shrink-0"
          >
            {activeState.portalLabel}
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {STATE_DISEASE_PROFILES.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setSelectedStateId(st.id)}
              className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                st.id === selectedStateId
                  ? 'bg-[#0F2429] text-white border-[#0F2429]'
                  : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
              }`}
            >
              {st.stateName}
            </button>
          ))}
        </div>

        <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-display text-base font-bold text-[#0F2429]">{activeState.stateName}</h4>
              <div className="text-[11px] font-semibold text-[#0F766E]">{activeState.region}</div>
            </div>
          </div>
          <p className="text-xs text-[#4A6066] leading-relaxed">{activeState.currentSeasonNote}</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-1">
            <div className="bg-white rounded-xl border border-[#DAE6E6] p-3 space-y-1">
              <div className="font-bold text-[#0F2429]">Ongoing Priority Conditions</div>
              <ul className="list-disc pl-4 text-[#4A6066] space-y-0.5">
                {activeState.ongoingPatterns.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
            <div className="bg-white rounded-xl border border-[#DAE6E6] p-3 space-y-1">
              <div className="font-bold text-[#92400E]">Key Risk Drivers</div>
              <ul className="list-disc pl-4 text-[#4A6066] space-y-0.5">
                {activeState.topRiskFactors.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
            <div className="bg-white rounded-xl border border-[#DAE6E6] p-3 space-y-1">
              <div className="font-bold text-[#0F766E]">State Prevention Focus</div>
              <ul className="list-disc pl-4 text-[#4A6066] space-y-0.5">
                {activeState.preventionPriority.map((pr) => (
                  <li key={pr}>{pr}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Seasonal Diagnostic Tests, Precautionary Vaccines & Birth-to-70+ Infographic */}
      <LifespanVaccineInfographic onBookEscort={onBookEscort} showSeasonalTests />

      {/* Top 30 Disease Patterns Explorer */}
      <div className="space-y-4">
        <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-[#0F2429]">
                Top 30 Indian Disease Patterns &amp; Safety Guide ({filteredDiseases.length})
              </h3>
              <p className="text-xs text-[#4A6066]">
                Filter by category, trend status, state name, or early symptom.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <div className="relative md:col-span-5">
              <Search className="w-4 h-4 text-[#4A6066] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search disease, symptom, or state..."
                className="w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as 'All' | DiseaseCategory)}
              className="md:col-span-4 min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories (30)' : cat}
                </option>
              ))}
            </select>
            <select
              value={trendFilter}
              onChange={(e) => setTrendFilter(e.target.value as 'all' | DiseaseTrend)}
              className="md:col-span-3 min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
            >
              <option value="all">All Trends</option>
              <option value="rising">Rising Watch</option>
              <option value="seasonal_peak">Seasonal Peak</option>
              <option value="steady_high">Steady High Burden</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredDiseases.map((d) => {
            const trendLabel =
              d.trend === 'rising' ? 'Rising Watch' : d.trend === 'seasonal_peak' ? 'Seasonal Peak' : 'Steady High';
            const trendTone =
              d.trend === 'rising' ? 'text-[#DC2626]' : d.trend === 'seasonal_peak' ? 'text-[#B45309]' : 'text-[#0F766E]';
            return (
              <div
                key={d.id}
                className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-[#0F766E] tabular-nums">
                        #{d.rank} · {d.category}
                      </div>
                      <h4 className="font-display text-base font-bold text-[#0F2429] leading-snug">
                        {d.name}
                      </h4>
                    </div>
                    <span className={`text-[10px] font-bold uppercase tracking-wide shrink-0 ${trendTone}`}>
                      {trendLabel}
                    </span>
                  </div>

                  <p className="text-xs text-[#4A6066] leading-relaxed">{d.patternSummary}</p>

                  <div className="text-[11px] text-[#0F2429]">
                    <span className="font-semibold">Peak: </span>
                    <span className="text-[#4A6066]">{d.peakSeason}</span> ·{' '}
                    <span className="font-semibold">States: </span>
                    <span className="text-[#4A6066]">{d.primaryStates.slice(0, 4).join(', ')}</span>
                  </div>

                  <div className="text-[11px] text-[#0F2429]">
                    <span className="font-semibold">Early signs: </span>
                    <span className="text-[#4A6066]">{d.earlySymptoms.join(', ')}</span>
                  </div>

                  <div className="rounded-xl bg-[#F0FDFA] border border-teal-100 p-3 space-y-1">
                    <div className="text-[11px] font-bold text-[#0F766E]">Prevention Measures</div>
                    <ul className="list-disc pl-4 text-[11px] text-[#0F2429]/85 space-y-0.5 leading-relaxed">
                      {d.preventionSteps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl bg-[#FEF2F2]/80 border border-red-200 px-3 py-2 text-[11px] text-[#991B1B] flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#DC2626]" />
                    <span>
                      <strong>Safety Alert:</strong> {d.safetyAlert}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#EEF4F4] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <a
                    href={d.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-semibold text-[#0F766E] inline-flex items-center gap-1 hover:underline"
                  >
                    {d.sourceLabel}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() => onBookEscort(`OPD escort for ${d.name} (${d.specialist})`)}
                    className="min-h-[36px] px-3 rounded-lg bg-[#E6F4F3] hover:bg-teal-100 text-[#0F766E] text-[11px] font-semibold"
                  >
                    Book {d.specialist.split('/')[0].trim()} Visit
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Personal Home Prevention & Safety Checklist */}
      <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-[#0F2429] inline-flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#0F766E]" />
              Family Prevention &amp; Home Safety Checklist ({doneCount}/{PREVENTION_CHECKLIST.length})
            </h3>
            <p className="text-xs text-[#4A6066]">
              Saved locally so your family can track weekly vector control, water, respiratory &amp; screening habits.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCheckedMap({})}
            className="min-h-[36px] px-3 rounded-lg border border-[#DAE6E6] text-xs font-semibold text-[#4A6066] inline-flex items-center gap-1 hover:text-[#0F2429]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="h-2 rounded-full bg-[#EEF4F4] overflow-hidden">
          <div className="h-full bg-[#0F766E] transition-all" style={{ width: `${pct}%` }} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {PREVENTION_CHECKLIST.map((item) => {
            const done = Boolean(checkedMap[item.id]);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCheckedMap((p) => ({ ...p, [item.id]: !p[item.id] }))}
                className={`text-left p-3 rounded-xl border flex items-start gap-2.5 text-xs transition-colors ${
                  done
                    ? 'bg-[#F0FDFA] border-teal-200 text-[#0F2429]'
                    : 'bg-[#F6FAFA] border-[#EEF4F4] text-[#4A6066] hover:border-[#0F766E]'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-4 h-4 text-[#9FB4B4] shrink-0 mt-0.5" />
                )}
                <span>
                  <strong className="text-[#0F2429]">{item.group}:</strong> {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-[11px] text-[#4A6066] bg-[#EEF4F4]/70 rounded-xl px-4 py-3 leading-relaxed">
        <strong>Data Honesty Notice:</strong> Seasonal curves and top-30 patterns reflect published Indian public-health epidemiology (ICMR, MoHFW, IDSP, NCVBDC, WHO) for education and prevention planning — not live real-time case counts. Always check official IDSP weekly bulletins and consult a qualified doctor for medical symptoms; call <strong className="text-[#0F2429]">108 / 112</strong> for emergencies.
      </p>
    </div>
  );
}
