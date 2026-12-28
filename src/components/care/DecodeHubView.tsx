import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CalendarCheck2,
  Cpu,
  ExternalLink,
  FlaskConical,
  Pill,
  PlayCircle,
  Search,
  ShieldAlert,
  Stethoscope,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import decodeGuideImg from '../../assets/images/decode_clinical_guide_1798390322857.jpg';
import {
  DISEASE_ROUTINE_ADVICE,
  MEDICINE_PURPOSE_DECODE,
  type FoodTimingTag,
} from '../../data/medicineAndRoutineDecode';
import { DataFreshnessBar } from '../../lib/dataUpdateEngine';
import { BodyAnatomyPhysiologyView } from './BodyAnatomyPhysiologyView';
import { BodyTestsDecoderView } from './BodyTestsDecoderView';
import { ClinicalInferenceView } from './ClinicalInferenceView';
import { DiseasePatternsView } from './DiseasePatternsView';
import { MedicalDevicesPhysicsView } from './MedicalDevicesPhysicsView';

export type DecodeSubTab =
  | 'body_functions'
  | 'device_functions'
  | 'test_reports'
  | 'disease_symptoms'
  | 'symptoms_decode'
  | 'medicine_decode'
  | 'disease_routine';

const TIMING_TONE: Record<FoodTimingTag, string> = {
  'Empty Stomach': 'bg-indigo-50 text-indigo-800 border-indigo-200',
  'Before Food': 'bg-amber-50 text-amber-800 border-amber-200',
  'With / After Food': 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'Bedtime / Night': 'bg-slate-100 text-slate-800 border-slate-300',
  'Anytime / As Directed': 'bg-teal-50 text-teal-800 border-teal-200',
  'Emergency / Rescue': 'bg-red-50 text-red-700 border-red-200',
};

const TIMING_COLORS: Record<FoodTimingTag, string> = {
  'Empty Stomach': '#4F46E5',
  'Before Food': '#D97706',
  'With / After Food': '#059669',
  'Bedtime / Night': '#334155',
  'Anytime / As Directed': '#0F766E',
  'Emergency / Rescue': '#DC2626',
};

const ROUTINE_IMPACT_MATRIX = [
  { name: 'Diabetes', Adherence: 95, Diet: 90, Activity: 85, Monitoring: 90 },
  { name: 'High BP', Adherence: 95, Diet: 85, Activity: 75, Monitoring: 85 },
  { name: 'Dengue', Adherence: 80, Diet: 95, Activity: 40, Monitoring: 98 },
  { name: 'Asthma', Adherence: 92, Diet: 55, Activity: 70, Monitoring: 82 },
  { name: 'GERD', Adherence: 80, Diet: 95, Activity: 65, Monitoring: 50 },
  { name: 'CKD', Adherence: 96, Diet: 96, Activity: 60, Monitoring: 95 },
];

interface DecodeHubViewProps {
  initialSubTab?: DecodeSubTab;
  onSubTabChange?: (sub: DecodeSubTab) => void;
  onBookEscort?: (note: string) => void;
  onOpenSyncCenter?: () => void;
}

export function DecodeHubView({
  initialSubTab = 'symptoms_decode',
  onSubTabChange,
  onBookEscort,
  onOpenSyncCenter,
}: DecodeHubViewProps) {
  const [subTab, setSubTab] = useState<DecodeSubTab>(initialSubTab);
  const [medSearch, setMedSearch] = useState('');
  const [timingFilter, setTimingFilter] = useState<'All' | FoodTimingTag>('All');
  const [routineSearch, setRoutineSearch] = useState('');

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const selectSubTab = (next: DecodeSubTab) => {
    setSubTab(next);
    onSubTabChange?.(next);
  };

  const filteredMeds = useMemo(() => {
    const q = medSearch.trim().toLowerCase();
    return MEDICINE_PURPOSE_DECODE.filter((m) => {
      if (timingFilter !== 'All' && m.foodTiming !== timingFilter) return false;
      if (!q) return true;
      return (
        m.genericName.toLowerCase().includes(q) ||
        m.commonIndianExamples.toLowerCase().includes(q) ||
        m.drugClass.toLowerCase().includes(q) ||
        m.purpose.toLowerCase().includes(q) ||
        m.foodTiming.toLowerCase().includes(q)
      );
    });
  }, [medSearch, timingFilter]);

  const timingChartData = useMemo(() => {
    const counts = new Map<FoodTimingTag, number>();
    for (const m of MEDICINE_PURPOSE_DECODE) {
      counts.set(m.foodTiming, (counts.get(m.foodTiming) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([timing, count]) => ({
      timing,
      short: timing.replace('With / After Food', 'After Food').replace('Anytime / As Directed', 'Anytime').replace('Emergency / Rescue', 'Rescue'),
      count,
      fill: TIMING_COLORS[timing],
    }));
  }, []);

  const filteredRoutines = useMemo(() => {
    const q = routineSearch.trim().toLowerCase();
    if (!q) return DISEASE_ROUTINE_ADVICE;
    return DISEASE_ROUTINE_ADVICE.filter(
      (r) =>
        r.disease.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.dailyGoal.toLowerCase().includes(q) ||
        r.mealsAndHydration.some((x) => x.toLowerCase().includes(q)),
    );
  }, [routineSearch]);

  const tabs: ReadonlyArray<readonly [DecodeSubTab, string, typeof Activity]> = [
    ['body_functions', 'Body Functions', Stethoscope],
    ['device_functions', 'Device Functions', Cpu],
    ['test_reports', 'Test Reports', FlaskConical],
    ['disease_symptoms', 'Disease Symptoms', TrendingUp],
    ['symptoms_decode', 'Symptoms Decode', Activity],
    ['medicine_decode', 'Medicine Purpose & Timing', Pill],
    ['disease_routine', 'Disease Routine Advice', CalendarCheck2],
  ];

  const flowSteps: Array<{ step: string; label: string; target: DecodeSubTab }> = [
    { step: '01', label: 'Body Functions', target: 'body_functions' },
    { step: '02', label: 'Device Signal', target: 'device_functions' },
    { step: '03', label: 'Test Reports', target: 'test_reports' },
    { step: '04', label: 'Symptom Decode', target: 'symptoms_decode' },
    { step: '05', label: 'Medicine Timing', target: 'medicine_decode' },
    { step: '06', label: 'Daily Routine', target: 'disease_routine' },
  ];

  return (
    <div className="space-y-4">
      <DataFreshnessBar onOpenSyncCenter={onOpenSyncCenter} />

      {/* Decode Header Banner with Editorial Visual & Interactive Flowchart */}
      <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 space-y-2">
            <div className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1.5">
              <Activity className="w-4 h-4" />
              Manitha Neeyam · Clinical &amp; Patient Decode Center
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2429]">
              Decode Body, Devices, Reports, Symptoms, Medicines &amp; Daily Care Routines
            </h2>
            <p className="text-xs sm:text-sm text-[#4A6066] leading-relaxed">
              Structured visual workspace combining interactive flowcharts, McKinsey &amp; Gartner-style comparative charts, official medical references, and YouTube video lectures — built for clarity across families and medical students.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href="https://medlineplus.gov/"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] px-3.5 rounded-xl bg-[#F6FAFA] hover:bg-[#E6F4F3] border border-[#DAE6E6] text-[11px] font-semibold text-[#0F766E] inline-flex items-center gap-1"
              >
                MedlinePlus Ref <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href="https://www.who.int/health-topics"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] px-3.5 rounded-xl bg-[#F6FAFA] hover:bg-[#E6F4F3] border border-[#DAE6E6] text-[11px] font-semibold text-[#0F766E] inline-flex items-center gap-1"
              >
                WHO Topics <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href="https://www.youtube.com/results?search_query=clinical+vitals+lab+test+interpretation+medicine"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] px-3.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-[11px] font-semibold text-red-700 inline-flex items-center gap-1"
              >
                <PlayCircle className="w-3.5 h-3.5" /> YouTube Lectures
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <img
              src={decodeGuideImg}
              alt="Minimalist stethoscope, ECG pulse wave, lab tubes, and clinical tablet charts"
              className="w-full h-[175px] sm:h-[195px] object-cover rounded-xl border border-[#DAE6E6]"
            />
          </div>
        </div>

        {/* End-to-End Clinical Decode Flowchart */}
        <div className="pt-2 border-t border-[#EEF4F4]">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#4A6066] mb-2">
            Interactive End-to-End Decode Flowchart (Click any step)
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {flowSteps.map((node, idx) => (
              <div key={node.step} className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => selectSubTab(node.target)}
                  className={`min-h-[40px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                    subTab === node.target
                      ? 'bg-[#0F2429] text-white border-[#0F2429]'
                      : 'bg-[#F6FAFA] text-[#0F2429] border-[#DAE6E6] hover:border-[#0F766E]'
                  }`}
                >
                  <span className="font-mono text-[10px] text-[#0F766E] bg-white px-1.5 py-0.5 rounded">
                    {node.step}
                  </span>
                  {node.label}
                </button>
                {idx < flowSteps.length - 1 && (
                  <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Primary 7 Tabs */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 pt-1">
          {tabs.map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => selectSubTab(key)}
              className={`min-h-[42px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border transition-colors ${
                subTab === key
                  ? 'bg-[#0F766E] text-white border-[#0F766E]'
                  : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* TAB 1: BODY FUNCTIONS */}
      {subTab === 'body_functions' && (
        <BodyAnatomyPhysiologyView
          onBookAssist={(_serviceType, _addons, note) => {
            onBookEscort?.(note);
          }}
          onOpenSymptomFinder={() => selectSubTab('symptoms_decode')}
        />
      )}

      {/* TAB 2: DEVICE FUNCTIONS */}
      {subTab === 'device_functions' && <MedicalDevicesPhysicsView />}

      {/* TAB 3: TEST REPORTS */}
      {subTab === 'test_reports' && <BodyTestsDecoderView />}

      {/* TAB 4: DISEASE SYMPTOMS */}
      {subTab === 'disease_symptoms' && (
        <DiseasePatternsView
          onBookEscort={(note) => onBookEscort?.(note)}
          onOpenSymptomFinder={() => selectSubTab('symptoms_decode')}
        />
      )}

      {/* TAB 5: SYMPTOMS DECODE */}
      {subTab === 'symptoms_decode' && <ClinicalInferenceView />}

      {/* TAB 6: MEDICINE PURPOSE & FOOD TIMING + COMPARATIVE CHART */}
      {subTab === 'medicine_decode' && (
        <div className="space-y-4">
          {/* McKinsey-style Timing Distribution Chart */}
          <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-5 space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wide text-[#0F766E]">
                Comparative Medication Timing Matrix
              </div>
              <h3 className="font-display text-base font-bold text-[#0F2429]">
                How 16 Core Medicine Classes Align With Meals &amp; Day Cycle
              </h3>
              <p className="text-xs text-[#4A6066] leading-relaxed">
                Click any bar filter below to inspect exact medicines requiring empty stomach absorption (e.g. Thyroid, PPIs) vs meal protection (e.g. Metformin, NSAIDs, Aspirin).
              </p>
            </div>
            <div className="lg:col-span-7 h-[210px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={timingChartData} margin={{ top: 8, right: 12, left: -18, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="short" tick={{ fontSize: 10, fill: '#4A6066' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#4A6066' }} />
                  <Tooltip />
                  <Bar
                    dataKey="count"
                    name="Medicine Classes"
                    radius={[6, 6, 0, 0]}
                    onClick={(d) => {
                      const row = d as unknown as { timing?: FoodTimingTag };
                      if (row?.timing) setTimingFilter(row.timing);
                    }}
                  >
                    {timingChartData.map((entry) => (
                      <Cell key={entry.timing} fill={entry.fill} cursor="pointer" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <div className="relative md:col-span-8">
              <Search className="w-4 h-4 text-[#4A6066] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                aria-label="Search medicine or brand"
                value={medSearch}
                onChange={(e) => setMedSearch(e.target.value)}
                placeholder="Search medicine, brand (Dolo, Pan-40, Glycomet, Telma, Ecosprin), purpose, or timing..."
                className="w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
              />
            </div>
            <select
              aria-label="Filter medicines by food timing"
              value={timingFilter}
              onChange={(e) => setTimingFilter(e.target.value as 'All' | FoodTimingTag)}
              className="md:col-span-4 min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-medium"
            >
              <option value="All">All Food Timings</option>
              <option value="Empty Stomach">Empty Stomach</option>
              <option value="Before Food">Before Food</option>
              <option value="With / After Food">With / After Food</option>
              <option value="Bedtime / Night">Bedtime / Night</option>
              <option value="Anytime / As Directed">Anytime / As Directed</option>
              <option value="Emergency / Rescue">Emergency / Rescue</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredMeds.map((med) => (
              <article key={med.id} className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-semibold text-[#0F766E]">{med.drugClass}</div>
                    <h3 className="font-display text-base font-bold text-[#0F2429] mt-0.5">{med.genericName}</h3>
                    <div className="text-[11px] text-[#4A6066]">Common names: {med.commonIndianExamples}</div>
                  </div>
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border shrink-0 ${TIMING_TONE[med.foodTiming]}`}>
                    {med.foodTiming}
                  </span>
                </div>

                <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3 space-y-1 text-xs">
                  <div><strong className="text-[#0F2429]">Purpose:</strong> <span className="text-[#4A6066]">{med.purpose}</span></div>
                  <div><strong className="text-[#0F2429]">How It Works:</strong> <span className="text-[#4A6066]">{med.howItWorks}</span></div>
                </div>

                <div className="rounded-xl bg-teal-50/70 border border-teal-200 p-3 text-xs text-[#0F2429] leading-relaxed">
                  <strong className="text-[#0F766E]">Before / After Food Rule:</strong> {med.timingDetail}
                </div>

                <div className="space-y-1 text-xs">
                  <div className="font-bold text-[#0F2429]">Safety &amp; Interaction Reminders</div>
                  <ul className="list-disc pl-4 text-[11px] text-[#4A6066] space-y-0.5 leading-relaxed">
                    {med.avoidAndSafety.map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                  </ul>
                </div>

                <div className="text-[11px] text-amber-900 bg-amber-50/70 border border-amber-200 rounded-xl px-3 py-2 flex items-start gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                  <span><strong>Watch For:</strong> {med.watchForSideEffects}</span>
                </div>

                {/* Official Reference & YouTube Explanation Links */}
                <div className="pt-2 border-t border-[#EEF4F4] flex flex-wrap gap-2">
                  <a
                    href={`https://medlineplus.gov/druginfo/meds/search.html?query=${encodeURIComponent(med.genericName.split('/')[0].trim())}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] px-3 rounded-xl bg-[#F6FAFA] hover:bg-[#E6F4F3] border border-[#DAE6E6] text-[11px] font-semibold text-[#0F766E] inline-flex items-center gap-1"
                  >
                    MedlinePlus Drug Ref <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${med.genericName.split('/')[0].trim()} mechanism uses before after food`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] px-3 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-[11px] font-semibold text-red-700 inline-flex items-center gap-1"
                  >
                    <PlayCircle className="w-3 h-3" /> Watch Explanation
                  </a>
                </div>
              </article>
            ))}
          </div>

          <div className="bg-[#EEF4F4]/70 rounded-xl px-4 py-3 text-[11px] text-[#4A6066] flex items-start gap-2 leading-relaxed">
            <ShieldAlert className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
            <span>
              <strong>Prescription Safety Notice:</strong> General educational timing rules only — NEVER start, stop, crush, or change dose without your treating doctor or licensed pharmacist. Some special formulations carry different food rules.
            </span>
          </div>
        </div>
      )}

      {/* TAB 7: DISEASE-SPECIFIC ROUTINE ADVICE + COMPARATIVE PILLAR CHART */}
      {subTab === 'disease_routine' && (
        <div className="space-y-4">
          {/* McKinsey-Style Care Pillar Comparative Chart */}
          <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="space-y-0.5">
              <div className="text-[11px] font-bold uppercase tracking-wide text-[#0F766E]">
                Comparative Disease-Management Pillar Chart (Relative Priority Score / 100)
              </div>
              <h3 className="font-display text-base font-bold text-[#0F2429]">
                Medication Adherence vs Diet/Hydration vs Activity vs Monitoring
              </h3>
            </div>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ROUTINE_IMPACT_MATRIX} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#4A6066' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#4A6066' }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="Adherence" fill="#0F766E" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Diet" fill="#D97706" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Activity" fill="#2563EB" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Monitoring" fill="#DC2626" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4">
            <div className="relative">
              <Search className="w-4 h-4 text-[#4A6066] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                aria-label="Search disease care routine"
                value={routineSearch}
                onChange={(e) => setRoutineSearch(e.target.value)}
                placeholder="Search disease routine (Diabetes, BP, Dengue, Asthma, GERD, Thyroid, Kidney, Arthritis, UTI, Anemia)..."
                className="w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredRoutines.map((r) => (
              <article key={r.id} className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
                <div>
                  <div className="text-[11px] font-semibold text-[#0F766E]">{r.category}</div>
                  <h3 className="font-display text-lg font-extrabold text-[#0F2429]">{r.disease}</h3>
                  <p className="text-xs text-[#4A6066] mt-0.5"><strong>Daily Goal:</strong> {r.dailyGoal}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px] leading-relaxed">
                  <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3 space-y-1">
                    <div className="font-bold text-[#0F2429]">Morning Routine</div>
                    <ul className="list-disc pl-4 text-[#4A6066] space-y-0.5">
                      {r.morning.map((m) => <li key={m}>{m}</li>)}
                    </ul>
                  </div>
                  <div className="rounded-xl bg-[#F0FDFA] border border-teal-100 p-3 space-y-1">
                    <div className="font-bold text-[#0F766E]">Meals &amp; Hydration</div>
                    <ul className="list-disc pl-4 text-[#0F2429] space-y-0.5">
                      {r.mealsAndHydration.map((m) => <li key={m}>{m}</li>)}
                    </ul>
                  </div>
                  <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3 space-y-1">
                    <div className="font-bold text-[#0F2429]">Activity, Posture &amp; Sleep</div>
                    <ul className="list-disc pl-4 text-[#4A6066] space-y-0.5">
                      {r.activityAndRest.map((m) => <li key={m}>{m}</li>)}
                    </ul>
                  </div>
                  <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3 space-y-1">
                    <div className="font-bold text-amber-900">Key Avoid List</div>
                    <ul className="list-disc pl-4 text-amber-950/90 space-y-0.5">
                      {r.avoidList.map((m) => <li key={m}>{m}</li>)}
                    </ul>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {r.monitoring.map((mon) => (
                    <span key={mon} className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#E6F4F3] text-[#0F766E]">
                      Track: {mon}
                    </span>
                  ))}
                </div>

                <div className="rounded-xl bg-red-50/70 border border-red-200 px-3 py-2 text-[11px] text-red-800 flex items-start gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#DC2626] shrink-0 mt-0.5" />
                  <span><strong>Urgent Red Flag (108/112):</strong> {r.whenToSeekUrgentCare}</span>
                </div>

                <div className="pt-2 border-t border-[#EEF4F4] flex flex-wrap gap-2">
                  <a
                    href={`https://www.nhs.uk/search/results?q=${encodeURIComponent(r.disease)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] px-3 rounded-xl bg-[#F6FAFA] hover:bg-[#E6F4F3] border border-[#DAE6E6] text-[11px] font-semibold text-[#0F766E] inline-flex items-center gap-1"
                  >
                    NHS / WHO Guide <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${r.disease} daily routine diet prevention tips India`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] px-3 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-[11px] font-semibold text-red-700 inline-flex items-center gap-1"
                  >
                    <PlayCircle className="w-3 h-3" /> YouTube Care Tips
                  </a>
                </div>
              </article>
            ))}
          </div>

          <div className="bg-[#EEF4F4]/70 rounded-xl px-4 py-3 text-[11px] text-[#4A6066] flex items-start gap-2 leading-relaxed">
            <ShieldAlert className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
            <span>
              Routine advice supports daily family care alongside your physician&apos;s plan. Always adjust fluid, potassium, salt, and exercise limits in kidney, heart, or pregnancy care strictly per specialist instructions.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
