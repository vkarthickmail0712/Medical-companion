import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Circle,
  ExternalLink,
  RotateCcw,
  ShieldCheck,
  Syringe,
  Trash2,
} from 'lucide-react';
import { LifespanVaccineInfographic } from './LifespanVaccineInfographic';

const BMI_HISTORY_KEY = 'manithaneeyam_bmi_history_v1';
const VACCINE_STORAGE_KEY = 'manithaneeyam_vaccine_tracker_v1';

interface BmiRecord {
  id: string;
  date: string;
  weightKg: number;
  heightCm: number;
  bmi: number;
  asianCategory: string;
}

type VaccineAgeGroup = 'infant_0_1' | 'child_1_5' | 'youth_5_18' | 'adult_18_59' | 'senior_60_plus' | 'pregnancy';
type VaccineSeason = 'year_round' | 'monsoon' | 'winter';

interface VaccineItem {
  id: string;
  name: string;
  protectsAgainst: string;
  ageGroups: VaccineAgeGroup[];
  schedule: string;
  season: VaccineSeason;
  source: 'India UIP (Free Govt)' | 'WHO / IAP Recommended';
  note: string;
}

const AGE_GROUP_LABELS: Record<VaccineAgeGroup, string> = {
  infant_0_1: 'Infant (0–1 yr)',
  child_1_5: 'Child (1–5 yrs)',
  youth_5_18: 'Youth (5–18 yrs)',
  adult_18_59: 'Adult (18–59)',
  senior_60_plus: 'Senior (60+)',
  pregnancy: 'Pregnancy',
};

const SEASON_LABELS: Record<'all' | VaccineSeason, string> = {
  all: 'All Seasons',
  year_round: 'Year-Round Routine',
  monsoon: 'Pre-Monsoon / Monsoon',
  winter: 'Winter / Flu Season',
};

const VACCINE_CATALOG: VaccineItem[] = [
  { id: 'bcg', name: 'BCG', protectsAgainst: 'Severe Tuberculosis (TB)', ageGroups: ['infant_0_1'], schedule: 'At birth (up to 1 yr)', season: 'year_round', source: 'India UIP (Free Govt)', note: 'Single intradermal dose free at Govt hospitals/PHCs.' },
  { id: 'hepb_birth', name: 'Hepatitis B (Birth Dose)', protectsAgainst: 'Hepatitis B liver infection', ageGroups: ['infant_0_1'], schedule: 'Within 24 hours of birth', season: 'year_round', source: 'India UIP (Free Govt)', note: 'Critical first-day birth dose.' },
  { id: 'opv_ipv', name: 'Polio (OPV & fIPV)', protectsAgainst: 'Poliomyelitis', ageGroups: ['infant_0_1', 'child_1_5'], schedule: 'Birth, 6/10/14 wks & booster 16–24 mo', season: 'year_round', source: 'India UIP (Free Govt)', note: 'Plus Pulse Polio drops during national campaign days.' },
  { id: 'pentavalent', name: 'Pentavalent (DPT-HepB-Hib)', protectsAgainst: 'Diphtheria, Pertussis, Tetanus, Hep-B, Hib', ageGroups: ['infant_0_1'], schedule: '6, 10 & 14 weeks', season: 'year_round', source: 'India UIP (Free Govt)', note: '5-in-1 combined UIP routine vaccine.' },
  { id: 'rotavirus', name: 'Rotavirus (RVV)', protectsAgainst: 'Severe infant diarrhea & dehydration', ageGroups: ['infant_0_1'], schedule: '6, 10 & 14 weeks', season: 'monsoon', source: 'India UIP (Free Govt)', note: 'Oral drops; lowers monsoon/seasonal diarrhea risk.' },
  { id: 'pcv_infant', name: 'Pneumococcal Conjugate (PCV)', protectsAgainst: 'Pneumonia & meningitis', ageGroups: ['infant_0_1', 'child_1_5'], schedule: '6 wks, 14 wks & 9 mo booster', season: 'winter', source: 'India UIP (Free Govt)', note: 'Protects against winter respiratory infections.' },
  { id: 'mr_mmr', name: 'Measles-Rubella (MR / MMR)', protectsAgainst: 'Measles, Rubella (& Mumps in MMR)', ageGroups: ['infant_0_1', 'child_1_5'], schedule: '9–12 mo & 16–24 mo', season: 'year_round', source: 'India UIP (Free Govt)', note: '2 doses essential for lasting immunity.' },
  { id: 'je', name: 'Japanese Encephalitis (JE)', protectsAgainst: 'Brain fever (in endemic districts)', ageGroups: ['infant_0_1', 'child_1_5'], schedule: '9–12 mo & 16–24 mo', season: 'monsoon', source: 'India UIP (Free Govt)', note: 'Vector-borne risk peaks around monsoon in select TN districts.' },
  { id: 'dpt_booster', name: 'DPT Boosters', protectsAgainst: 'Diphtheria, Pertussis, Tetanus', ageGroups: ['child_1_5', 'youth_5_18'], schedule: '16–24 mo & 5–6 yrs', season: 'year_round', source: 'India UIP (Free Govt)', note: 'Keeps school-age immunity strong.' },
  { id: 'td_youth', name: 'Td (Tetanus & Diphtheria)', protectsAgainst: 'Tetanus & Diphtheria', ageGroups: ['youth_5_18', 'adult_18_59'], schedule: '10 yrs, 16 yrs & every 10 yrs', season: 'year_round', source: 'India UIP (Free Govt)', note: 'Also recommended after deep cuts/injuries if >5 yrs.' },
  { id: 'hpv', name: 'HPV (Human Papillomavirus)', protectsAgainst: 'Cervical cancer & HPV', ageGroups: ['youth_5_18'], schedule: '9–14 yrs (2 doses); 15+ (3 doses)', season: 'year_round', source: 'WHO / IAP Recommended', note: 'WHO strongly recommends routine adolescent vaccination.' },
  { id: 'typhoid', name: 'Typhoid Conjugate (TCV)', protectsAgainst: 'Enteric / Typhoid fever', ageGroups: ['child_1_5', 'youth_5_18', 'adult_18_59'], schedule: '6–9 mo or catch-up anytime', season: 'monsoon', source: 'WHO / IAP Recommended', note: 'Especially valuable before monsoon water/food exposure.' },
  { id: 'hepa', name: 'Hepatitis A', protectsAgainst: 'Jaundice / contaminated food & water', ageGroups: ['child_1_5', 'youth_5_18', 'adult_18_59'], schedule: '2 doses (6 mo apart)', season: 'monsoon', source: 'WHO / IAP Recommended', note: 'Prevents monsoon water-borne viral hepatitis.' },
  { id: 'flu_seasonal', name: 'Seasonal Influenza (Flu Shot)', protectsAgainst: 'H1N1 / H3N2 / Seasonal Flu', ageGroups: ['child_1_5', 'youth_5_18', 'adult_18_59', 'senior_60_plus', 'pregnancy'], schedule: 'Annual single dose', season: 'winter', source: 'WHO / IAP Recommended', note: 'Ideally taken before NE monsoon/winter (Sept–Nov in Tamil Nadu).' },
  { id: 'pneumo_senior', name: 'Pneumococcal (PCV20 / PPSV23)', protectsAgainst: 'Severe pneumonia & sepsis', ageGroups: ['senior_60_plus', 'adult_18_59'], schedule: 'Age 60+ or diabetes/heart/lung disease', season: 'winter', source: 'WHO / IAP Recommended', note: 'Ask physician before winter respiratory peak.' },
  { id: 'shingles', name: 'Shingles (Recombinant Zoster)', protectsAgainst: 'Painful Herpes Zoster & PHN', ageGroups: ['senior_60_plus'], schedule: '2 doses (2–6 mo apart) at 50–60+', season: 'year_round', source: 'WHO / IAP Recommended', note: 'Strongly protects older adults with diabetes or weak immunity.' },
  { id: 'td_preg', name: 'Td-1, Td-2 / Booster (Pregnancy)', protectsAgainst: 'Maternal & neonatal tetanus', ageGroups: ['pregnancy'], schedule: 'Early pregnancy + 4 wks later', season: 'year_round', source: 'India UIP (Free Govt)', note: 'Free under Govt antenatal care (check PICME/ANC card).' },
  { id: 'hepb_adult', name: 'Hepatitis B (Adult Catch-Up)', protectsAgainst: 'Hepatitis B', ageGroups: ['adult_18_59', 'senior_60_plus'], schedule: '0, 1 & 6 months (if unvaccinated)', season: 'year_round', source: 'WHO / IAP Recommended', note: 'Important for healthcare workers, diabetics & dialysis patients.' },
];

interface WellnessToolsViewProps {
  onBookClinicEscort: (note: string) => void;
}

function getAsianBmiCategory(bmi: number): { label: string; color: string; advice: string } {
  if (bmi < 18.5) return { label: 'Underweight', color: 'text-amber-700', advice: 'Focus on calorie-dense protein meals, pulses, eggs/paneer, and consult a doctor if weight dropped unexpectedly.' };
  if (bmi < 23.0) return { label: 'Normal (Asian-Indian)', color: 'text-[#0F766E]', advice: 'Great metabolic range for Indian adults! Maintain balanced diet, daily walking & strength activity.' };
  if (bmi < 25.0) return { label: 'Overweight (At Risk)', color: 'text-amber-700', advice: 'Asian-Indian cutoff flags mild metabolic risk at 23+. Reduce refined sugar/white rice portions and aim for 150 min/wk walking.' };
  if (bmi < 30.0) return { label: 'Obese Class I (Indian)', color: 'text-[#DC2626]', advice: 'Consider HbA1c, Lipid profile & BP screening alongside structured diet and supervised exercise.' };
  return { label: 'Obese Class II (Indian)', color: 'text-[#DC2626]', advice: 'Discuss medical nutrition therapy and metabolic health checkups with an endocrinologist/physician.' };
}

function getGlobalWhoCategory(bmi: number): string {
  if (bmi < 18.5) return 'Underweight (<18.5)';
  if (bmi < 25) return 'Normal (18.5–24.9)';
  if (bmi < 30) return 'Overweight (25–29.9)';
  return 'Obese (≥30)';
}

export function WellnessToolsView({ onBookClinicEscort }: WellnessToolsViewProps) {
  const [toolTab, setToolTab] = useState<'bmi' | 'vaccines'>('bmi');

  // BMI State
  const [heightUnit, setHeightUnit] = useState<'cm' | 'ft'>('cm');
  const [heightCm, setHeightCm] = useState('170');
  const [feet, setFeet] = useState('5');
  const [inches, setInches] = useState('7');
  const [weightKg, setWeightKg] = useState('70');
  const [waistCm, setWaistCm] = useState('86');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [bmiHistory, setBmiHistory] = useState<BmiRecord[]>(() => {
    try {
      const raw = localStorage.getItem(BMI_HISTORY_KEY);
      return raw ? (JSON.parse(raw) as BmiRecord[]) : [];
    } catch {
      return [];
    }
  });

  // Vaccine Tracker State
  const [ageFilter, setAgeFilter] = useState<VaccineAgeGroup>('adult_18_59');
  const [seasonFilter, setSeasonFilter] = useState<'all' | VaccineSeason>('all');
  const [completedVaccines, setCompletedVaccines] = useState<Record<string, string>>(() => {
    try {
      const raw = localStorage.getItem(VACCINE_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(BMI_HISTORY_KEY, JSON.stringify(bmiHistory));
    } catch {
      // ignore
    }
  }, [bmiHistory]);

  useEffect(() => {
    try {
      localStorage.setItem(VACCINE_STORAGE_KEY, JSON.stringify(completedVaccines));
    } catch {
      // ignore
    }
  }, [completedVaccines]);

  const effectiveHeightCm = useMemo(() => {
    if (heightUnit === 'cm') return Math.max(50, Number(heightCm) || 0);
    return Math.round(((Number(feet) || 0) * 12 + (Number(inches) || 0)) * 2.54);
  }, [heightUnit, heightCm, feet, inches]);

  const weightNum = Math.max(10, Number(weightKg) || 0);
  const bmi = effectiveHeightCm > 0 ? weightNum / Math.pow(effectiveHeightCm / 100, 2) : 0;
  const bmiRounded = Number(bmi.toFixed(1));
  const asian = getAsianBmiCategory(bmiRounded);
  const globalWho = getGlobalWhoCategory(bmiRounded);
  const idealMin = Math.round(18.5 * Math.pow(effectiveHeightCm / 100, 2));
  const idealMax = Math.round(22.9 * Math.pow(effectiveHeightCm / 100, 2));
  const waistNum = Number(waistCm) || 0;
  const waistHighRisk = waistNum > 0 && ((gender === 'male' && waistNum >= 90) || (gender === 'female' && waistNum >= 80));

  const saveBmiLog = () => {
    if (!Number.isFinite(bmiRounded) || bmiRounded <= 0) return;
    setBmiHistory((prev) => [
      {
        id: `bmi_${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        weightKg: weightNum,
        heightCm: effectiveHeightCm,
        bmi: bmiRounded,
        asianCategory: asian.label,
      },
      ...prev.slice(0, 11),
    ]);
  };

  const filteredVaccines = useMemo(() => {
    return VACCINE_CATALOG.filter((v) => {
      if (!v.ageGroups.includes(ageFilter)) return false;
      if (seasonFilter !== 'all' && v.season !== seasonFilter) return false;
      return true;
    });
  }, [ageFilter, seasonFilter]);

  const doneCount = filteredVaccines.filter((v) => Boolean(completedVaccines[v.id])).length;
  const vacPct = Math.round((doneCount / Math.max(1, filteredVaccines.length)) * 100);

  const toggleVaccine = (id: string) => {
    setCompletedVaccines((prev) => {
      if (prev[id]) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return { ...prev, [id]: new Date().toISOString().slice(0, 10) };
    });
  };

  return (
    <div className="space-y-5">
      {/* Sub-tabs */}
      <div className="flex gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => setToolTab('bmi')}
          className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 border ${
            toolTab === 'bmi'
              ? 'bg-[#0F766E] text-white border-[#0F766E]'
              : 'bg-white text-[#4A6066] border-[#DAE6E6]'
          }`}
        >
          <Activity className="w-4 h-4" />
          BMI Calculator (Indian &amp; WHO)
        </button>
        <button
          type="button"
          onClick={() => setToolTab('vaccines')}
          className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 border ${
            toolTab === 'vaccines'
              ? 'bg-[#0F766E] text-white border-[#0F766E]'
              : 'bg-white text-[#4A6066] border-[#DAE6E6]'
          }`}
        >
          <Syringe className="w-4 h-4" />
          Vaccine Tracker (WHO / India UIP)
        </button>
      </div>

      {/* BMI CALCULATOR */}
      {toolTab === 'bmi' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-6 bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-4">
            <div>
              <h1 className="font-display text-lg font-bold text-[#0F2429]">
                BMI &amp; Waist Risk Calculator
              </h1>
              <p className="text-xs text-[#4A6066] mt-0.5">
                Displays both <strong>Asian-Indian cutoffs</strong> (stricter diabetes/heart thresholds: normal 18.5–22.9) and Global WHO cutoffs.
              </p>
            </div>

            <div className="flex gap-2">
              <div className="flex p-1 bg-[#EEF4F4] rounded-xl">
                {(['cm', 'ft'] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setHeightUnit(u)}
                    className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold ${
                      heightUnit === u ? 'bg-white text-[#0F2429] shadow-sm' : 'text-[#4A6066]'
                    }`}
                  >
                    {u === 'cm' ? 'cm' : 'ft / in'}
                  </button>
                ))}
              </div>
              <div className="flex p-1 bg-[#EEF4F4] rounded-xl">
                {(['male', 'female'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold capitalize ${
                      gender === g ? 'bg-white text-[#0F2429] shadow-sm' : 'text-[#4A6066]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              {heightUnit === 'cm' ? (
                <div>
                  <label className="block text-[11px] font-medium text-[#4A6066] mb-1">Height (cm)</label>
                  <input
                    type="number"
                    min={50}
                    max={250}
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] tabular-nums"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-medium text-[#4A6066] mb-1">Feet</label>
                    <input
                      type="number"
                      min={2}
                      max={8}
                      value={feet}
                      onChange={(e) => setFeet(e.target.value)}
                      className="w-full min-h-[42px] px-2.5 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#4A6066] mb-1">Inches</label>
                    <input
                      type="number"
                      min={0}
                      max={11}
                      value={inches}
                      onChange={(e) => setInches(e.target.value)}
                      className="w-full min-h-[42px] px-2.5 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] tabular-nums"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-medium text-[#4A6066] mb-1">Weight (kg)</label>
                <input
                  type="number"
                  min={10}
                  max={300}
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] tabular-nums"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-[11px] font-medium text-[#4A6066] mb-1">Waist Circumference (cm, optional)</label>
                <input
                  type="number"
                  min={30}
                  max={200}
                  value={waistCm}
                  onChange={(e) => setWaistCm(e.target.value)}
                  placeholder="Indian cutoff: ≥90 cm men, ≥80 cm women"
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] tabular-nums"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={saveBmiLog}
              className="w-full min-h-[44px] rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold"
            >
              Save Today&apos;s BMI Reading
            </button>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-3">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <div className="text-xs font-medium text-[#4A6066]">Your BMI</div>
                  <div className="font-display text-4xl font-extrabold text-[#0F2429] tabular-nums">
                    {Number.isFinite(bmiRounded) ? bmiRounded : '—'}
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-sm font-bold ${asian.color}`}>{asian.label}</div>
                  <div className="text-[11px] text-[#4A6066]">Global WHO: {globalWho}</div>
                </div>
              </div>

              <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3.5 text-xs space-y-1.5">
                <div>
                  <strong className="text-[#0F2429]">Healthy Indian Weight Range ({effectiveHeightCm} cm): </strong>
                  <span className="font-bold text-[#0F766E] tabular-nums">{idealMin}–{idealMax} kg</span>
                </div>
                {waistNum > 0 && (
                  <div className={waistHighRisk ? 'text-[#DC2626] font-medium' : 'text-[#0F766E] font-medium'}>
                    Waist {waistNum} cm: {waistHighRisk ? 'Elevated abdominal risk (Asian cutoff)' : 'Within healthy Indian cutoff'}
                  </div>
                )}
                <p className="text-[#4A6066] leading-relaxed pt-0.5">{asian.advice}</p>
              </div>
            </div>

            {bmiHistory.length > 0 && (
              <div className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-sm font-bold text-[#0F2429]">Saved History ({bmiHistory.length})</h2>
                  <button
                    type="button"
                    onClick={() => setBmiHistory([])}
                    className="text-[11px] font-semibold text-[#4A6066] hover:text-[#DC2626] inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    Clear
                  </button>
                </div>
                <div className="divide-y divide-[#EEF4F4] text-xs">
                  {bmiHistory.map((r) => (
                    <div key={r.id} className="py-2 flex items-center justify-between tabular-nums">
                      <span className="text-[#4A6066]">{r.date} · {r.weightKg} kg / {r.heightCm} cm</span>
                      <span className="font-bold text-[#0F2429]">{r.bmi} · <span className="font-normal text-[#0F766E]">{r.asianCategory}</span></span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* VACCINE TRACKER */}
      {toolTab === 'vaccines' && (
        <div className="space-y-5">
          <LifespanVaccineInfographic onBookEscort={onBookClinicEscort} showSeasonalTests />
          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
              <div>
                <h1 className="font-display text-lg sm:text-xl font-bold text-[#0F2429]">
                  Seasonal &amp; Age Vaccine Tracker (WHO &amp; India UIP)
                </h1>
                <p className="text-xs text-[#4A6066] mt-0.5">
                  Covers India Universal Immunization Programme (free govt vaccines) plus WHO/IAP seasonal vaccines for infants, youth, adults, seniors &amp; pregnancy.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onBookClinicEscort('Escort for vaccination clinic / PHC visit')}
                className="min-h-[40px] px-4 rounded-xl bg-[#0F766E] text-white text-xs font-semibold shrink-0"
              >
                Book Clinic Escort
              </button>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-0.5">
              {(Object.keys(AGE_GROUP_LABELS) as VaccineAgeGroup[]).map((ag) => (
                <button
                  key={ag}
                  type="button"
                  onClick={() => setAgeFilter(ag)}
                  className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border ${
                    ageFilter === ag
                      ? 'bg-[#0F2429] text-white border-[#0F2429]'
                      : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6]'
                  }`}
                >
                  {AGE_GROUP_LABELS[ag]}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-1.5 overflow-x-auto">
                {(['all', 'year_round', 'monsoon', 'winter'] as const).map((sn) => (
                  <button
                    key={sn}
                    type="button"
                    onClick={() => setSeasonFilter(sn)}
                    className={`min-h-[40px] px-3.5 rounded-xl text-[11px] font-semibold border whitespace-nowrap ${
                      seasonFilter === sn
                        ? 'bg-[#E6F4F3] text-[#0F766E] border-[#0F766E]/40'
                        : 'bg-white text-[#4A6066] border-[#DAE6E6]'
                    }`}
                  >
                    {SEASON_LABELS[sn]}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3 text-xs tabular-nums">
                <span className="font-bold text-[#0F766E]">{doneCount}/{filteredVaccines.length} completed ({vacPct}%)</span>
                <button
                  type="button"
                  onClick={() => setCompletedVaccines({})}
                  className="text-[#4A6066] hover:text-[#DC2626] inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              </div>
            </div>
            <div className="h-2 rounded-full bg-[#EEF4F4] overflow-hidden">
              <div className="h-full rounded-full bg-[#0F766E] transition-all" style={{ width: `${vacPct}%` }} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredVaccines.map((v) => {
              const doneDate = completedVaccines[v.id];
              return (
                <div
                  key={v.id}
                  className={`bg-white border rounded-2xl p-4 flex items-start gap-3 transition-colors ${
                    doneDate ? 'border-[#0F766E]/40 bg-[#E6F4F3]/20' : 'border-[#DAE6E6]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleVaccine(v.id)}
                    aria-label={doneDate ? `Mark ${v.name} incomplete` : `Mark ${v.name} completed`}
                    className="mt-0.5 shrink-0"
                  >
                    {doneDate ? (
                      <CheckCircle2 className="w-5 h-5 text-[#0F766E]" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#9FB4B4]" />
                    )}
                  </button>
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className={v.source.includes('Free') ? 'font-bold text-[#0F766E]' : 'font-semibold text-[#4A6066]'}>
                        {v.source}
                      </span>
                      <span className="text-[#4A6066]">{SEASON_LABELS[v.season]}</span>
                    </div>
                    <h3 className={`font-display text-sm font-bold ${doneDate ? 'line-through text-[#4A6066]' : 'text-[#0F2429]'}`}>
                      {v.name}
                    </h3>
                    <div className="text-xs text-[#0F2429]">{v.protectsAgainst}</div>
                    <div className="text-[11px] text-[#4A6066]"><strong>Schedule:</strong> {v.schedule}</div>
                    <p className="text-[11px] text-[#4A6066] leading-relaxed">{v.note}</p>
                    {doneDate && (
                      <div className="text-[11px] font-semibold text-[#0F766E] tabular-nums">
                        Marked completed on {doneDate}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-[#4A6066]">
              <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0" />
              <span>Always verify individual doses, allergies &amp; live vaccine timing with your pediatrician/physician.</span>
            </div>
            <div className="flex gap-4">
              <a href="https://uwin.mohfw.gov.in/" target="_blank" rel="noopener noreferrer" className="text-[#0F766E] font-semibold inline-flex items-center gap-1 hover:underline">
                U-WIN / MoHFW <ExternalLink className="w-3 h-3" />
              </a>
              <a href="https://www.who.int/health-topics/vaccines-and-immunization" target="_blank" rel="noopener noreferrer" className="text-[#0F766E] font-semibold inline-flex items-center gap-1 hover:underline">
                WHO Vaccines <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
