import { useMemo, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  GitBranch,
  HeartPulse,
  ShieldCheck,
  Sparkles,
  Syringe,
  Timer,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export type SeasonTestCategory = 'all' | 'monsoon' | 'winter' | 'summer' | 'year_round';

interface SeasonalTestVaccineItem {
  id: string;
  season: Exclude<SeasonTestCategory, 'all'>;
  seasonLabel: string;
  illnessGroup: string;
  recommendedTests: string[];
  testTimingNote: string;
  precautionaryVaccines: string;
  vaccineSource: 'India UIP (Free Govt)' | 'WHO / IAP Recommended' | 'Govt + Recommended' | 'Prevention Only';
  prepNote: string;
  escortNote: string;
}

const SEASONAL_TEST_VACCINE_MATRIX: SeasonalTestVaccineItem[] = [
  {
    id: 'mon_dengue',
    season: 'monsoon',
    seasonLabel: 'Monsoon / Vector-Borne',
    illnessGroup: 'Dengue Fever',
    recommendedTests: ['Dengue NS1 Antigen (Day 1–5)', 'Dengue IgM ELISA (Day 5+)', 'CBC with Platelets & Hematocrit'],
    testTimingNote: 'NS1 detects early virus; repeat CBC/platelets daily if fever persists beyond Day 3.',
    precautionaryVaccines: 'No routine mass vaccine in India yet (focus on mosquito control & fluids).',
    vaccineSource: 'Prevention Only',
    prepNote: 'No fasting needed. Avoid NSAID painkillers (ibuprofen/aspirin) before platelets are checked.',
    escortNote: 'Lab visit escort for Dengue NS1 / CBC fever panel',
  },
  {
    id: 'mon_malaria',
    season: 'monsoon',
    seasonLabel: 'Monsoon / Vector-Borne',
    illnessGroup: 'Malaria & Chikungunya',
    recommendedTests: ['Peripheral Blood Smear + Malaria RDT (Pf/Pv)', 'Chikungunya IgM (Day 5+)', 'CRP / Liver Panel (if severe)'],
    testTimingNote: 'Best drawn during or right after a chills/fever spike for malaria smear accuracy.',
    precautionaryVaccines: 'No routine adult vaccine in India; bed nets & full-sleeve clothing protect best.',
    vaccineSource: 'Prevention Only',
    prepNote: 'Drink plenty of water; complete the full antimalarial course if confirmed positive.',
    escortNote: 'Lab visit escort for fever / malaria RDT test',
  },
  {
    id: 'mon_lepto',
    season: 'monsoon',
    seasonLabel: 'Monsoon / Vector-Borne',
    illnessGroup: 'Leptospirosis & Scrub Typhus',
    recommendedTests: ['Leptospira IgM / PCR', 'Scrub Typhus IgM ELISA', 'LFT & KFT (Kidney Function)'],
    testTimingNote: 'Crucial if fever follows wading through floodwater, farm work, or grass/bush contact.',
    precautionaryVaccines: 'No routine human vaccine; waterproof footwear & post-exposure doctor check advised.',
    vaccineSource: 'Prevention Only',
    prepNote: 'Tell your doctor immediately about floodwater exposure — early antibiotics prevent organ injury.',
    escortNote: 'Clinic escort for post-monsoon fever & kidney/liver blood tests',
  },
  {
    id: 'mon_je',
    season: 'monsoon',
    seasonLabel: 'Monsoon / Vector-Borne',
    illnessGroup: 'Japanese Encephalitis (Endemic Districts)',
    recommendedTests: ['Serum / CSF IgM ELISA (hospital-based)', 'MRI / CT Brain (if drowsy/seizure)'],
    testTimingNote: 'Suspected only in high fever with neck stiffness, confusion, or seizures.',
    precautionaryVaccines: 'JE Vaccine (9–12 mo & 16–24 mo in notified endemic districts)',
    vaccineSource: 'India UIP (Free Govt)',
    prepNote: 'Check local PHC/district health office if living in or traveling to endemic rural belts.',
    escortNote: 'PHC / clinic escort for JE vaccination or fever check',
  },
  {
    id: 'win_flu',
    season: 'winter',
    seasonLabel: 'Winter / Respiratory',
    illnessGroup: 'Seasonal Influenza (H1N1 / H3N2) & COVID-19',
    recommendedTests: ['Flu A/B & SARS-CoV-2 Rapid Antigen / RT-PCR', 'Pulse Oximetry (SpO2)'],
    testTimingNote: 'Test within 48 hours of fever/cough onset — antivirals work best early in high-risk adults.',
    precautionaryVaccines: 'Annual Seasonal Influenza Shot (ideal Sept–Nov before NE monsoon/winter)',
    vaccineSource: 'WHO / IAP Recommended',
    prepNote: 'Especially vital for seniors (60+), pregnancy, asthma, heart disease & diabetes.',
    escortNote: 'Clinic escort for annual seasonal flu vaccination',
  },
  {
    id: 'win_pneumo',
    season: 'winter',
    seasonLabel: 'Winter / Respiratory',
    illnessGroup: 'Pneumonia & COPD / Asthma Flare',
    recommendedTests: ['Chest X-Ray (PA View)', 'CBC, CRP & Sputum Culture', 'Spirometry (once recovered)'],
    testTimingNote: 'Get urgent X-ray & SpO2 if cough lasts >5 days, fever spikes, or breathing feels fast.',
    precautionaryVaccines: 'Pneumococcal PCV20 / PPSV23 (infants free in UIP; 60+ & high-risk adults recommended)',
    vaccineSource: 'Govt + Recommended',
    prepNote: 'Bring past inhalers & discharge sheets; check SpO2 twice daily during acute illness.',
    escortNote: 'Hospital escort for chest X-ray & pneumococcal vaccine consult',
  },
  {
    id: 'win_rsv',
    season: 'winter',
    seasonLabel: 'Winter / Respiratory',
    illnessGroup: 'Whooping Cough (Pertussis) & Severe URI',
    recommendedTests: ['Nasopharyngeal Multiplex PCR (severe cases)', 'CBC & SpO2'],
    testTimingNote: 'Evaluate infants or elders early if coughing fits cause wheezing, vomiting, or blue lips.',
    precautionaryVaccines: 'Pentavalent / DPT (children) & Tdap booster (adolescents / adults / pregnancy)',
    vaccineSource: 'Govt + Recommended',
    prepNote: 'Protect newborns by keeping caregivers & grandparents up to date on flu and Tdap.',
    escortNote: 'Pediatric / clinic escort for respiratory check & Tdap',
  },
  {
    id: 'sum_typhoid',
    season: 'summer',
    seasonLabel: 'Summer / Water & Heat',
    illnessGroup: 'Typhoid (Enteric Fever)',
    recommendedTests: ['Blood Culture (gold standard Day 1–7)', 'CBC & CRP (prefer over standalone Widal)'],
    testTimingNote: 'Collect blood culture before starting antibiotics for accurate diagnosis.',
    precautionaryVaccines: 'Typhoid Conjugate Vaccine (TCV) — single dose 6–9 mo+ or adult catch-up',
    vaccineSource: 'WHO / IAP Recommended',
    prepNote: 'Avoid unboiled outside water/ice; single Widal tests often give false positives.',
    escortNote: 'Lab visit escort for typhoid blood culture / TCV vaccine',
  },
  {
    id: 'sum_diarrhea',
    season: 'summer',
    seasonLabel: 'Summer / Water & Heat',
    illnessGroup: 'Acute Diarrhea, Rotavirus & Food Poisoning',
    recommendedTests: ['Stool Routine & Culture (if blood/mucus)', 'Serum Electrolytes (Na+/K+)', 'KFT (if low urine)'],
    testTimingNote: 'Dehydration tests are urgent in infants, elders & diabetics with >4 loose stools/day.',
    precautionaryVaccines: 'Rotavirus Oral Drops (RVV at 6, 10 & 14 wks — free in India UIP)',
    vaccineSource: 'India UIP (Free Govt)',
    prepNote: 'Start WHO ORS sips immediately; do not use anti-diarrheal pills for bloody fever stools.',
    escortNote: 'Clinic escort for dehydration check & Rotavirus immunization',
  },
  {
    id: 'sum_hepa',
    season: 'summer',
    seasonLabel: 'Summer / Water & Heat',
    illnessGroup: 'Hepatitis A & E (Water-Borne Jaundice)',
    recommendedTests: ['LFT (Total/Direct Bilirubin, SGOT, SGPT)', 'Anti-HAV IgM', 'Anti-HEV IgM'],
    testTimingNote: 'Test promptly for yellow eyes, dark tea-colored urine, nausea, or right-upper belly pain.',
    precautionaryVaccines: 'Hepatitis A Vaccine (2 doses, 6 mo apart; ages 1 yr to adults)',
    vaccineSource: 'WHO / IAP Recommended',
    prepNote: 'Strict rest & avoid alcohol/herbal tonics; consult doctor before taking any paracetamol.',
    escortNote: 'Lab escort for jaundice LFT / Hepatitis A vaccine',
  },
  {
    id: 'sum_heat',
    season: 'summer',
    seasonLabel: 'Summer / Water & Heat',
    illnessGroup: 'Heat Exhaustion & Kidney Stones',
    recommendedTests: ['KFT (Serum Creatinine / Urea)', 'Electrolytes & Urine Routine', 'USG KUB (if flank pain)'],
    testTimingNote: 'Check kidney function if dark urine, dizziness, muscle cramps, or severe side pain occur.',
    precautionaryVaccines: 'No vaccine — shade, hourly water/buttermilk & avoiding 12–4 PM peak sun prevent crisis.',
    vaccineSource: 'Prevention Only',
    prepNote: 'Drink enough water to keep urine pale straw-colored during March–June heatwaves.',
    escortNote: 'Lab / USG escort for summer dehydration & kidney check',
  },
  {
    id: 'yr_hepb',
    season: 'year_round',
    seasonLabel: 'Year-Round / High-Risk',
    illnessGroup: 'Hepatitis B & Chronic Liver Care',
    recommendedTests: ['HBsAg Screening', 'Anti-HBs Antibody Titer', 'LFT'],
    testTimingNote: 'Screen once in adulthood and before dialysis, surgery, or pregnancy.',
    precautionaryVaccines: 'Hepatitis B (Birth dose free UIP; 3-dose adult catch-up 0, 1, 6 mo)',
    vaccineSource: 'Govt + Recommended',
    prepNote: 'Essential for diabetics, healthcare workers, and household contacts of carriers.',
    escortNote: 'Lab escort for Hep-B screening & catch-up vaccine',
  },
  {
    id: 'yr_hpv',
    season: 'year_round',
    seasonLabel: 'Year-Round / High-Risk',
    illnessGroup: 'Cervical & HPV-Related Cancers',
    recommendedTests: ['Pap Smear (ages 21–65 every 3 yrs)', 'HPV DNA Test (ages 30+ every 5 yrs)'],
    testTimingNote: 'Routine screening detects pre-cancer early — even if already vaccinated.',
    precautionaryVaccines: 'HPV Vaccine (9–14 yrs: 2 doses; 15–26 yrs: 3 doses; 27–45 consult doctor)',
    vaccineSource: 'WHO / IAP Recommended',
    prepNote: 'Schedule Pap test between menstrual periods for clearest lab results.',
    escortNote: 'Gynecology clinic escort for HPV vaccine or Pap/HPV screening',
  },
  {
    id: 'yr_shingles',
    season: 'year_round',
    seasonLabel: 'Year-Round / High-Risk',
    illnessGroup: 'Shingles (Herpes Zoster) & TB / Rabies',
    recommendedTests: ['TB: Sputum CBNAAT & Chest X-Ray (cough >2 wks)', 'Shingles: Clinical blister exam'],
    testTimingNote: 'Seek urgent care within 72 hrs for painful one-sided rash or immediately after dog/cat bites.',
    precautionaryVaccines: 'Recombinant Zoster (50+ / 60+, 2 doses), BCG (birth TB), Rabies PEP (post-bite)',
    vaccineSource: 'Govt + Recommended',
    prepNote: 'After any animal bite, wash wound with soap & running water for 15 minutes immediately.',
    escortNote: 'Hospital escort for shingles vaccine or post-bite rabies PEP',
  },
];

interface VaccineDoseEntry {
  name: string;
  timing: string;
  diseasesPrevented: string;
  source: 'India UIP (Free Govt)' | 'WHO / IAP Recommended';
  tip: string;
}

interface LifespanStage {
  id: string;
  ageLabel: string;
  shortTitle: string;
  phase: string;
  color: string;
  softBg: string;
  border: string;
  keyFocus: string;
  nodeX: number;
  nodeY: number;
  position: 'top' | 'bottom';
  vaccines: VaccineDoseEntry[];
}

const LIFESPAN_STAGES: LifespanStage[] = [
  {
    id: 'birth',
    ageLabel: 'Birth (0–24 hrs)',
    shortTitle: 'Newborn',
    phase: 'First Shield',
    color: '#0F766E',
    softBg: '#E6F4F3',
    border: '#99D6D0',
    keyFocus: 'Protects against severe TB, liver infection & polio from day one.',
    nodeX: 70,
    nodeY: 112,
    position: 'top',
    vaccines: [
      { name: 'BCG', timing: 'At birth (up to 1 yr)', diseasesPrevented: 'Severe childhood Tuberculosis (TB meningitis)', source: 'India UIP (Free Govt)', tip: 'Single left upper-arm dose free at govt & PHC hospitals.' },
      { name: 'Hepatitis B (Zero Dose)', timing: 'Within 24 hours of birth', diseasesPrevented: 'Vertical Hepatitis B liver infection', source: 'India UIP (Free Govt)', tip: 'Most critical within the first 24 hours after delivery.' },
      { name: 'OPV-0 (Oral Polio)', timing: 'At birth (within 15 days)', diseasesPrevented: 'Poliomyelitis', source: 'India UIP (Free Govt)', tip: '2 oral drops; keep MCP/U-WIN immunization card safe.' },
    ],
  },
  {
    id: 'infancy',
    ageLabel: '6–14 Weeks',
    shortTitle: 'Early Infant',
    phase: 'Core Immunity',
    color: '#0284C7',
    softBg: '#E0F2FE',
    border: '#7DD3FC',
    keyFocus: 'Builds strong multi-disease defense against diarrhea, pneumonia & 5 major killers.',
    nodeX: 192,
    nodeY: 328,
    position: 'bottom',
    vaccines: [
      { name: 'Pentavalent (1, 2, 3)', timing: '6, 10 & 14 weeks', diseasesPrevented: 'Diphtheria, Pertussis, Tetanus, Hep-B, Hib meningitis', source: 'India UIP (Free Govt)', tip: '5-in-1 combined UIP shot; mild fever for 24–48 hrs is normal.' },
      { name: 'OPV (1, 2, 3) & fIPV', timing: '6, 10 & 14 weeks', diseasesPrevented: 'Poliomyelitis (gut + bloodstream immunity)', source: 'India UIP (Free Govt)', tip: 'Inactivated fIPV dose strengthens long-term polio protection.' },
      { name: 'Rotavirus (RVV)', timing: '6, 10 & 14 weeks', diseasesPrevented: 'Severe infant diarrhea & dehydration', source: 'India UIP (Free Govt)', tip: 'Dramatically reduces monsoon/seasonal diarrhea admissions.' },
      { name: 'PCV (1 & 2)', timing: '6 & 14 weeks', diseasesPrevented: 'Pneumococcal pneumonia & ear/brain infections', source: 'India UIP (Free Govt)', tip: 'Essential shield before first winter respiratory season.' },
    ],
  },
  {
    id: 'toddler',
    ageLabel: '9–24 Months',
    shortTitle: 'Toddler',
    phase: 'Outbreak Guard',
    color: '#059669',
    softBg: '#ECFDF5',
    border: '#6EE7B7',
    keyFocus: 'Locks in measles, brain fever, typhoid, jaundice & booster protection.',
    nodeX: 314,
    nodeY: 112,
    position: 'top',
    vaccines: [
      { name: 'MR / MMR (1 & 2)', timing: '9–12 mo & 16–24 mo', diseasesPrevented: 'Measles, Rubella (& Mumps in MMR)', source: 'India UIP (Free Govt)', tip: 'Two doses prevent severe measles outbreaks & lung complications.' },
      { name: 'PCV, DPT & OPV Boosters', timing: '9 mo (PCV) & 16–24 mo (DPT/OPV)', diseasesPrevented: 'Pneumonia, Diphtheria, Pertussis, Tetanus, Polio', source: 'India UIP (Free Govt)', tip: 'Extends infant immunity through active toddler years.' },
      { name: 'JE Vaccine (Endemic Areas)', timing: '9–12 mo & 16–24 mo', diseasesPrevented: 'Japanese Encephalitis (brain fever)', source: 'India UIP (Free Govt)', tip: 'Offered free in notified endemic districts of India.' },
      { name: 'Typhoid Conjugate (TCV)', timing: '6–9 mo or catch-up', diseasesPrevented: 'Enteric / Typhoid fever', source: 'WHO / IAP Recommended', tip: 'Strong protection before starting outside water/school foods.' },
      { name: 'Hepatitis A (2 doses)', timing: '12 mo & 18 mo (6 mo gap)', diseasesPrevented: 'Food/water-borne jaundice & acute liver failure', source: 'WHO / IAP Recommended', tip: 'Highly valuable across monsoon seasons in India.' },
    ],
  },
  {
    id: 'child',
    ageLabel: '4–6 Years',
    shortTitle: 'School Entry',
    phase: 'Classroom Shield',
    color: '#0D9488',
    softBg: '#F0FDFA',
    border: '#5EEAD4',
    keyFocus: 'Refreshes school-age protection against contagious viral & bacterial spreads.',
    nodeX: 436,
    nodeY: 328,
    position: 'bottom',
    vaccines: [
      { name: 'DPT Booster-2', timing: '5–6 years', diseasesPrevented: 'Diphtheria, Pertussis, Tetanus', source: 'India UIP (Free Govt)', tip: 'Required milestone before primary school years.' },
      { name: 'MMR Dose-2 / Catch-Up', timing: '4–6 years (if missed earlier)', diseasesPrevented: 'Measles, Mumps & Rubella', source: 'WHO / IAP Recommended', tip: 'Check school records to ensure 2 lifetime doses.' },
      { name: 'Varicella (Chickenpox)', timing: '4–6 yrs (2nd dose catch-up)', diseasesPrevented: 'Severe Chickenpox & scarring', source: 'WHO / IAP Recommended', tip: '2 doses prevent classroom clusters and adult complications.' },
      { name: 'Annual Flu (High-Risk Kids)', timing: 'Yearly before peak flu', diseasesPrevented: 'Seasonal Influenza (H1N1 / H3N2)', source: 'WHO / IAP Recommended', tip: 'Especially advised for kids with asthma or frequent wheezing.' },
    ],
  },
  {
    id: 'adolescent',
    ageLabel: '9–14 Years',
    shortTitle: 'Adolescent',
    phase: 'Cancer & Teen Guard',
    color: '#4F46E5',
    softBg: '#EEF2FF',
    border: '#A5B4FC',
    keyFocus: 'Prevents future HPV cancers and reinforces tetanus/diphtheria before adulthood.',
    nodeX: 558,
    nodeY: 112,
    position: 'top',
    vaccines: [
      { name: 'HPV (Human Papillomavirus)', timing: '9–14 yrs (2 doses, 6 mo apart)', diseasesPrevented: 'Cervical & HPV-related cancers', source: 'WHO / IAP Recommended', tip: 'Strongest immune response when given before age 15.' },
      { name: 'Td / Tdap Booster', timing: '10 yrs & 16 yrs', diseasesPrevented: 'Tetanus, Diphtheria (& Pertussis in Tdap)', source: 'India UIP (Free Govt)', tip: 'Free Td school doses; Tdap adds whooping-cough shield.' },
      { name: 'Typhoid / Hep-A Catch-Up', timing: 'If never taken earlier', diseasesPrevented: 'Typhoid & Hepatitis A jaundice', source: 'WHO / IAP Recommended', tip: 'Important for hostel, sports & travel exposure.' },
    ],
  },
  {
    id: 'adult',
    ageLabel: '18–49 Years',
    shortTitle: 'Working Adult',
    phase: 'Work, Travel & Family',
    color: '#D97706',
    softBg: '#FFFBEB',
    border: '#FCD34D',
    keyFocus: 'Protects parents, commuters, travelers & expectant mothers from preventable illness.',
    nodeX: 680,
    nodeY: 328,
    position: 'bottom',
    vaccines: [
      { name: 'Annual Influenza Shot', timing: 'Every year (Sept–Nov)', diseasesPrevented: 'Seasonal Flu, H1N1, lost workdays', source: 'WHO / IAP Recommended', tip: 'Safe in pregnancy & protects newborns after birth.' },
      { name: 'Td Booster / Pregnancy Td', timing: 'Every 10 yrs; each pregnancy', diseasesPrevented: 'Tetanus & neonatal tetanus', source: 'India UIP (Free Govt)', tip: 'Free antenatal care Td doses protect mother & baby.' },
      { name: 'Hepatitis B (Adult Catch-Up)', timing: '0, 1 & 6 months (3 doses)', diseasesPrevented: 'Chronic Hepatitis B & liver cirrhosis', source: 'WHO / IAP Recommended', tip: 'Essential if unvaccinated or diabetic/healthcare worker.' },
      { name: 'Typhoid & Hep-A (Travel)', timing: 'Before monsoon / travel', diseasesPrevented: 'Typhoid & Hepatitis A', source: 'WHO / IAP Recommended', tip: 'Ideal for frequent travelers or dining outside regularly.' },
    ],
  },
  {
    id: 'midlife',
    ageLabel: '50–64 Years',
    shortTitle: 'Midlife 50+',
    phase: 'Metabolic & Nerve Guard',
    color: '#EA580C',
    softBg: '#FFF7ED',
    border: '#FDBA74',
    keyFocus: 'Targets painful nerve reactivation (shingles) and rising diabetes/heart infection risks.',
    nodeX: 802,
    nodeY: 112,
    position: 'top',
    vaccines: [
      { name: 'Shingles (Recombinant Zoster)', timing: '50+ yrs (2 doses, 2–6 mo apart)', diseasesPrevented: 'Herpes Zoster & severe nerve pain (PHN)', source: 'WHO / IAP Recommended', tip: 'Over 90% effective in preventing painful shingles rash.' },
      { name: 'Annual Flu Shot', timing: 'Every year', diseasesPrevented: 'Severe Influenza & cardiac strain', source: 'WHO / IAP Recommended', tip: 'Lowers hospitalization risk in diabetes & hypertension.' },
      { name: 'Hepatitis B (High-Risk)', timing: '0, 1 & 6 mo (if unvaccinated)', diseasesPrevented: 'Hepatitis B liver infection', source: 'WHO / IAP Recommended', tip: 'Strongly recommended for adults with diabetes or kidney disease.' },
      { name: 'Td / Tdap Booster', timing: 'Every 10 years', diseasesPrevented: 'Tetanus, Diphtheria & Pertussis', source: 'India UIP (Free Govt)', tip: 'Protects newborn grandchildren when given as Tdap.' },
    ],
  },
  {
    id: 'senior',
    ageLabel: '65–70+ Years',
    shortTitle: 'Senior Care',
    phase: 'Longevity Shield',
    color: '#DC2626',
    softBg: '#FEF2F2',
    border: '#FCA5A5',
    keyFocus: 'Prevents pneumonia sepsis, winter flu hospitalizations & lasting nerve pain.',
    nodeX: 896,
    nodeY: 328,
    position: 'bottom',
    vaccines: [
      { name: 'Pneumococcal (PCV20 / PPSV23)', timing: 'Age 60–65+ (doctor-guided schedule)', diseasesPrevented: 'Severe pneumonia, meningitis & sepsis', source: 'WHO / IAP Recommended', tip: 'Ask physician if you need single PCV20 or sequential doses.' },
      { name: 'Annual High-Risk Flu Shot', timing: 'Yearly (Sept–Nov)', diseasesPrevented: 'Severe Influenza & ICU admission', source: 'WHO / IAP Recommended', tip: 'Crucial yearly layer for elders with COPD, heart or renal care.' },
      { name: 'Shingles (Zoster 2-Dose)', timing: 'If not taken at 50–64', diseasesPrevented: 'Painful Shingles & eye/nerve damage', source: 'WHO / IAP Recommended', tip: 'Safe non-live recombinant vaccine for older adults.' },
      { name: 'Td Booster', timing: 'Every 10 years (or post-injury)', diseasesPrevented: 'Tetanus & Diphtheria', source: 'India UIP (Free Govt)', tip: 'Ask clinic to document date inside senior health folder.' },
    ],
  },
];

const SEASON_FILTERS: Array<{ id: SeasonTestCategory; label: string }> = [
  { id: 'all', label: 'All Seasons' },
  { id: 'monsoon', label: 'Monsoon / Vector' },
  { id: 'winter', label: 'Winter / Respiratory' },
  { id: 'summer', label: 'Summer / Water & Heat' },
  { id: 'year_round', label: 'Year-Round / High-Risk' },
];

interface LifespanVaccineInfographicProps {
  onBookEscort?: (note: string) => void;
  showSeasonalTests?: boolean;
}

export function LifespanVaccineInfographic({
  onBookEscort,
  showSeasonalTests = true,
}: LifespanVaccineInfographicProps) {
  const [seasonFilter, setSeasonFilter] = useState<SeasonTestCategory>('all');
  const [selectedStageId, setSelectedStageId] = useState<string>('birth');
  const [chartView, setChartView] = useState<'mindmap' | 'roadmap' | 'comparison'>('mindmap');

  const filteredSeasonalItems = useMemo(() => {
    if (seasonFilter === 'all') return SEASONAL_TEST_VACCINE_MATRIX;
    return SEASONAL_TEST_VACCINE_MATRIX.filter((item) => item.season === seasonFilter);
  }, [seasonFilter]);

  const activeStage = useMemo(
    () => LIFESPAN_STAGES.find((s) => s.id === selectedStageId) || LIFESPAN_STAGES[0],
    [selectedStageId],
  );

  const comparisonData = useMemo(
    () =>
      LIFESPAN_STAGES.map((stage) => ({
        stage: stage.shortTitle,
        govtFree: stage.vaccines.filter((v) => v.source === 'India UIP (Free Govt)').length,
        recommended: stage.vaccines.filter((v) => v.source === 'WHO / IAP Recommended').length,
      })),
    [],
  );

  return (
    <div className="space-y-5">
      {/* PART A: Seasonal Disease Diagnostic Tests & Precautionary Vaccines */}
      {showSeasonalTests && (
        <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1.5">
                <FlaskConical className="w-4 h-4" />
                Seasonal Lab Tests &amp; Precautionary Vaccines
              </div>
              <h3 className="font-display text-lg font-extrabold text-[#0F2429] mt-0.5">
                What Tests &amp; Preventive Vaccines Match Each Season?
              </h3>
              <p className="text-xs text-[#4A6066] mt-0.5 max-w-3xl">
                Check the exact lab test timing window (e.g., Dengue NS1 Day 1–5 vs IgM Day 5+, Blood Culture over standalone Widal) and precautionary vaccine options across India&apos;s seasons.
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#4A6066] shrink-0">
              <Timer className="w-3.5 h-3.5 text-[#0F766E]" />
              ICMR / MoHFW / WHO guide
            </div>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {SEASON_FILTERS.map((sf) => (
              <button
                key={sf.id}
                type="button"
                onClick={() => setSeasonFilter(sf.id)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                  seasonFilter === sf.id
                    ? 'bg-[#0F766E] text-white border-[#0F766E]'
                    : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
                }`}
              >
                {sf.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredSeasonalItems.map((item) => {
              const sourceTone =
                item.vaccineSource === 'India UIP (Free Govt)'
                  ? 'text-[#0F766E]'
                  : item.vaccineSource === 'Govt + Recommended'
                    ? 'text-[#0284C7]'
                    : item.vaccineSource === 'WHO / IAP Recommended'
                      ? 'text-[#B45309]'
                      : 'text-[#4A6066]';

              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#DAE6E6] bg-[#F6FAFA]/60 p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-semibold text-[#4A6066]">{item.seasonLabel}</div>
                        <h4 className="font-display text-base font-bold text-[#0F2429] leading-snug">
                          {item.illnessGroup}
                        </h4>
                      </div>
                      <span className={`text-[10px] font-bold uppercase tracking-wide text-right shrink-0 ${sourceTone}`}>
                        {item.vaccineSource}
                      </span>
                    </div>

                    <div className="rounded-xl bg-white border border-[#EEF4F4] p-3 space-y-1">
                      <div className="text-[11px] font-bold text-[#0F2429] inline-flex items-center gap-1.5">
                        <FlaskConical className="w-3.5 h-3.5 text-[#0F766E]" />
                        Recommended Diagnostic Tests
                      </div>
                      <ul className="list-disc pl-4 text-xs text-[#0F2429]/90 space-y-0.5">
                        {item.recommendedTests.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                      <p className="text-[11px] text-[#4A6066] pt-1 leading-relaxed">{item.testTimingNote}</p>
                    </div>

                    <div className="rounded-xl bg-[#F0FDFA] border border-teal-100 p-3 space-y-1">
                      <div className="text-[11px] font-bold text-[#0F766E] inline-flex items-center gap-1.5">
                        <Syringe className="w-3.5 h-3.5" />
                        Precautionary Vaccine
                      </div>
                      <p className="text-xs text-[#0F2429] leading-relaxed">{item.precautionaryVaccines}</p>
                    </div>

                    <p className="text-[11px] text-[#4A6066] leading-relaxed">
                      <strong className="text-[#0F2429]">Prep &amp; Safety:</strong> {item.prepNote}
                    </p>
                  </div>

                  {onBookEscort && (
                    <div className="pt-2 border-t border-[#DAE6E6] flex justify-end">
                      <button
                        type="button"
                        onClick={() => onBookEscort(item.escortNote)}
                        className="min-h-[38px] px-3.5 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-[11px] font-semibold"
                      >
                        Book Lab / Clinic Escort
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* PART B: Graphical Birth-to-70+ Years Vaccine Timeline Infographic & Mind Map */}
      <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1.5">
              <GitBranch className="w-4 h-4" />
              Birth to 70+ Years Lifespan Immunization Map
            </div>
            <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#0F2429] mt-0.5">
              Visual Vaccine Timeline &amp; Mind Map (Baby → Senior 70+)
            </h3>
            <p className="text-xs text-[#4A6066] mt-0.5 max-w-2xl">
              Tap any life stage below to inspect exact vaccines, schedule timing, diseases avoided, and India UIP Free Govt vs WHO / IAP recommendations.
            </p>
          </div>

          <div className="flex p-1 bg-[#EEF4F4] rounded-xl self-start lg:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setChartView('mindmap')}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                chartView === 'mindmap' ? 'bg-white text-[#0F2429] shadow-sm' : 'text-[#4A6066]'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              Mind Map
            </button>
            <button
              type="button"
              onClick={() => setChartView('roadmap')}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                chartView === 'roadmap' ? 'bg-white text-[#0F2429] shadow-sm' : 'text-[#4A6066]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Infographic
            </button>
            <button
              type="button"
              onClick={() => setChartView('comparison')}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                chartView === 'comparison' ? 'bg-white text-[#0F2429] shadow-sm' : 'text-[#4A6066]'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Chart
            </button>
          </div>
        </div>

        {/* View 1: Interactive SVG Branching Mind Map */}
        {chartView === 'mindmap' && (
          <div className="rounded-2xl border border-[#EEF4F4] bg-[#F6FAFA] p-2 sm:p-4 overflow-x-auto">
            <svg
              viewBox="0 0 960 440"
              className="w-full min-w-[760px] h-auto select-none"
              role="img"
              aria-label="Interactive Birth to 70+ years vaccine mind map infographic"
            >
              <defs>
                <linearGradient id="spineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0F766E" />
                  <stop offset="35%" stopColor="#059669" />
                  <stop offset="65%" stopColor="#4F46E5" />
                  <stop offset="85%" stopColor="#D97706" />
                  <stop offset="100%" stopColor="#DC2626" />
                </linearGradient>
              </defs>

              {/* Soft center spine label track */}
              <rect x="28" y="198" width="904" height="44" rx="22" fill="#FFFFFF" stroke="#DAE6E6" strokeWidth="1.5" />
              <line x1="60" y1="220" x2="900" y2="220" stroke="url(#spineGrad)" strokeWidth="6" strokeLinecap="round" />

              {/* Center milestone arrow hint */}
              <text x="480" y="190" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F2429" letterSpacing="1.2">
                BIRTH → INFANCY → CHILDHOOD → TEEN → ADULT → MIDLIFE → 70+ YEARS
              </text>

              {/* Curved mind-map branches & cards */}
              {LIFESPAN_STAGES.map((st, idx) => {
                const isSelected = st.id === selectedStageId;
                const spineY = 220;
                const cardW = 128;
                const cardH = 104;
                const cardX = Math.max(10, Math.min(950 - cardW, st.nodeX - cardW / 2));
                const cardY = st.position === 'top' ? 32 : 304;
                const branchStartY = st.position === 'top' ? spineY - 8 : spineY + 8;
                const branchEndY = st.position === 'top' ? cardY + cardH : cardY;
                const cp1Y = st.position === 'top' ? 168 : 272;
                const govtCount = st.vaccines.filter((v) => v.source === 'India UIP (Free Govt)').length;
                const recCount = st.vaccines.length - govtCount;

                return (
                  <g
                    key={st.id}
                    onClick={() => setSelectedStageId(st.id)}
                    style={{ cursor: 'pointer' }}
                  >
                    {/* Curved connector branch */}
                    <path
                      d={`M ${st.nodeX} ${branchStartY} C ${st.nodeX} ${cp1Y}, ${cardX + cardW / 2} ${cp1Y}, ${cardX + cardW / 2} ${branchEndY}`}
                      fill="none"
                      stroke={st.color}
                      strokeWidth={isSelected ? 3.5 : 2}
                      strokeOpacity={isSelected ? 1 : 0.55}
                    />

                    {/* Spine anchor node */}
                    <circle
                      cx={st.nodeX}
                      cy={spineY}
                      r={isSelected ? 12 : 9}
                      fill={isSelected ? st.color : '#FFFFFF'}
                      stroke={st.color}
                      strokeWidth="3"
                    />
                    <text
                      x={st.nodeX}
                      y={spineY + 4}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="800"
                      fill={isSelected ? '#FFFFFF' : st.color}
                    >
                      {idx + 1}
                    </text>

                    {/* Branch Card */}
                    <rect
                      x={cardX}
                      y={cardY}
                      width={cardW}
                      height={cardH}
                      rx="14"
                      fill={isSelected ? st.softBg : '#FFFFFF'}
                      stroke={isSelected ? st.color : '#DAE6E6'}
                      strokeWidth={isSelected ? 2.5 : 1.2}
                    />
                    {/* Subtle top accent bar */}
                    <rect x={cardX + 12} y={cardY + 10} width="32" height="4" rx="2" fill={st.color} />

                    <text
                      x={cardX + 12}
                      y={cardY + 30}
                      fontSize="11"
                      fontWeight="800"
                      fill={st.color}
                    >
                      {st.ageLabel}
                    </text>
                    <text
                      x={cardX + 12}
                      y={cardY + 48}
                      fontSize="13"
                      fontWeight="800"
                      fill="#0F2429"
                    >
                      {st.shortTitle}
                    </text>
                    <text
                      x={cardX + 12}
                      y={cardY + 64}
                      fontSize="10"
                      fill="#4A6066"
                    >
                      {st.phase}
                    </text>
                    <text
                      x={cardX + 12}
                      y={cardY + 84}
                      fontSize="10"
                      fontWeight="700"
                      fill="#0F2429"
                    >
                      {st.vaccines.length} key vaccines
                    </text>
                    <text
                      x={cardX + 12}
                      y={cardY + 96}
                      fontSize="9"
                      fill="#4A6066"
                    >
                      {govtCount > 0 ? `${govtCount} Govt` : ''}{govtCount > 0 && recCount > 0 ? ' · ' : ''}{recCount > 0 ? `${recCount} WHO/IAP` : ''}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        )}

        {/* View 2: Structured Infographic Roadmap Cards */}
        {chartView === 'roadmap' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {LIFESPAN_STAGES.map((st, idx) => {
              const isSelected = st.id === selectedStageId;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setSelectedStageId(st.id)}
                  className={`text-left rounded-2xl border p-4 transition-all space-y-2 ${
                    isSelected
                      ? 'shadow-sm ring-1 ring-inset'
                      : 'bg-[#F6FAFA]/60 border-[#DAE6E6] hover:border-[#0F766E]'
                  }`}
                  style={
                    isSelected
                      ? { backgroundColor: st.softBg, borderColor: st.color }
                      : undefined
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="w-7 h-7 rounded-full text-white text-xs font-extrabold inline-flex items-center justify-center tabular-nums"
                      style={{ backgroundColor: st.color }}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-[11px] font-bold" style={{ color: st.color }}>
                      {st.ageLabel}
                    </span>
                  </div>
                  <div>
                    <div className="font-display text-sm font-bold text-[#0F2429]">{st.shortTitle}</div>
                    <div className="text-[11px] text-[#4A6066] leading-snug mt-0.5">{st.keyFocus}</div>
                  </div>
                  <div className="text-[11px] font-semibold text-[#0F2429] tabular-nums pt-1 border-t border-black/5">
                    {st.vaccines.map((v) => v.name.split(' ')[0]).slice(0, 3).join(' · ')}
                    {st.vaccines.length > 3 ? ` +${st.vaccines.length - 3}` : ''}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* View 3: India UIP Free Govt vs WHO/IAP Recommended Chart */}
        {chartView === 'comparison' && (
          <div className="rounded-2xl border border-[#EEF4F4] bg-[#F6FAFA] p-4 space-y-2">
            <div className="text-xs font-semibold text-[#0F2429]">
              Key Vaccine Milestones Across Life Stages: India UIP (Free Govt) vs WHO / IAP Recommended
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="stage" tick={{ fontSize: 11, fill: '#4A6066' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#4A6066' }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="govtFree" name="India UIP (Free Govt)" stackId="a" fill="#0F766E" radius={[0, 0, 4, 4]} />
                  <Bar dataKey="recommended" name="WHO / IAP Recommended" stackId="a" fill="#D97706" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Quick Thumb-Accessible Stage Selector Row */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {LIFESPAN_STAGES.map((st, idx) => {
            const isSelected = st.id === selectedStageId;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setSelectedStageId(st.id)}
                className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                  isSelected
                    ? 'text-white border-transparent'
                    : 'bg-white text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
                }`}
                style={isSelected ? { backgroundColor: st.color } : undefined}
              >
                {idx + 1}. {st.ageLabel}
              </button>
            );
          })}
        </div>

        {/* Selected Stage Branch Detail Panel */}
        <div
          className="rounded-2xl border p-4 sm:p-5 space-y-4"
          style={{ backgroundColor: activeStage.softBg, borderColor: activeStage.border }}
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide" style={{ color: activeStage.color }}>
                <HeartPulse className="w-4 h-4" />
                {activeStage.ageLabel} · {activeStage.phase}
              </div>
              <h4 className="font-display text-lg font-extrabold text-[#0F2429]">
                {activeStage.shortTitle} Vaccine Branch ({activeStage.vaccines.length} key milestones)
              </h4>
              <p className="text-xs text-[#4A6066] max-w-2xl">{activeStage.keyFocus}</p>
            </div>
            {onBookEscort && (
              <button
                type="button"
                onClick={() => onBookEscort(`Clinic / PHC escort for ${activeStage.ageLabel} (${activeStage.shortTitle}) vaccines`)}
                className="min-h-[42px] px-4 rounded-xl bg-[#0F2429] hover:bg-[#1E3B42] text-white text-xs font-semibold shrink-0"
              >
                Book {activeStage.shortTitle} Clinic Escort
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {activeStage.vaccines.map((v) => {
              const isFree = v.source === 'India UIP (Free Govt)';
              return (
                <div
                  key={v.name}
                  className="bg-white rounded-xl border border-[#DAE6E6] p-3.5 space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h5 className="font-display text-sm font-bold text-[#0F2429]">{v.name}</h5>
                    <span className={`text-[10px] font-bold shrink-0 ${isFree ? 'text-[#0F766E]' : 'text-[#B45309]'}`}>
                      {isFree ? 'Free Govt (UIP)' : 'WHO / IAP'}
                    </span>
                  </div>
                  <div className="text-xs text-[#0F2429] inline-flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                    <span>
                      <strong>Prevents:</strong> {v.diseasesPrevented}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#4A6066]">
                    <strong className="text-[#0F2429]">When:</strong> {v.timing}
                  </div>
                  <p className="text-[11px] text-[#4A6066] leading-relaxed">{v.tip}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-[11px] text-[#4A6066]">
          <div className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0" />
            <span>
              Reference compiled from India UIP / MoHFW, ICMR, IAP &amp; WHO schedules. Always confirm exact brand, timing &amp; contraindications with your pediatrician or physician.
            </span>
          </div>
          <div className="flex gap-4 shrink-0">
            <a href="https://uwin.mohfw.gov.in/" target="_blank" rel="noopener noreferrer" className="text-[#0F766E] font-semibold inline-flex items-center gap-1 hover:underline">
              U-WIN Portal <ExternalLink className="w-3 h-3" />
            </a>
            <a href="https://www.who.int/health-topics/vaccines-and-immunization" target="_blank" rel="noopener noreferrer" className="text-[#0F766E] font-semibold inline-flex items-center gap-1 hover:underline">
              WHO Immunization <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
