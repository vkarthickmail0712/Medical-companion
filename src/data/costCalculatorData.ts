export type CareMode = 'opd' | 'ipd';
export type HospitalTier = 'govt_trust' | 'mid_private' | 'corporate_nabh';
export type RoomTier = 'general' | 'twin' | 'single' | 'icu';
export type ChennaiHub = 'tnagar' | 'adyar' | 'annanagar' | 'velachery';

export interface DiseaseCostProfile {
  id: string;
  name: string;
  specialty: string;
  typicalDaysIpd: number;
  opdBaseCost: Record<HospitalTier, { consult: number; procedure: number; tests: number; meds: number }>;
  ipdBaseCost: Record<HospitalTier, { procedure: number; roomPerDay: number; tests: number; meds: number; consumables: number }>;
  requiredTests: string[];
  commonMedications: string[];
  insuranceNotes: string;
  opdInsuredShare: number;
  ipdInsuredShare: number;
}

export interface InsuranceDecodeOption {
  id: string;
  name: string;
  type: 'Self-Pay' | 'Retail' | 'Corporate GMC' | 'Govt Scheme';
  tpaOrDesk: string;
  typicalCoverageCap: string;
  roomRentRule: string;
  waitingPeriod: string;
  coPayNote: string;
  cashlessTat: string;
  opdSupport: boolean;
  consumablesCovered: boolean;
  coverageFactorIpd: number; // 0 to 0.95 realistic payable factor after non-payables/co-pay
  coverageFactorOpd: number; // 0 to 0.8
  offers: string[];
  benefits: string[];
  merits: string[];
  demerits: string[];
  bestFor: string;
}

export interface NearbyVendorQuote {
  id: string;
  name: string;
  vendorType: 'Pharmacy App' | 'Generic Store' | 'Diagnostic Lab' | 'Scan Center' | 'Integrated App';
  distanceByHubKm: Record<ChennaiHub, number>;
  medicineDiscountPct: number;
  testDiscountPct: number;
  deliveryOrReportTat: string;
  homeSampleAvailable: boolean;
  rating: number;
  highlightOffer: string;
  bestFor: string;
  referenceUrl: string;
}

export const CHENNAI_HUBS: Array<{ id: ChennaiHub; label: string; areaNote: string }> = [
  { id: 'tnagar', label: 'T. Nagar / Central', areaNote: 'Central Chennai · Greams Rd / Kodambakkam' },
  { id: 'adyar', label: 'Adyar / Guindy', areaNote: 'South Chennai · Gandhi Nagar / Saidapet' },
  { id: 'annanagar', label: 'Anna Nagar / Kilpauk', areaNote: 'West/North · Aminjikarai / Chetpet' },
  { id: 'velachery', label: 'Velachery / OMR', areaNote: 'IT Corridor · Perungudi / Thoraipakkam' },
];

export const ROOM_TIER_META: Array<{ id: RoomTier; label: string; multiplier: number; subLimitWarning: string }> = [
  { id: 'general', label: 'General Ward', multiplier: 0.75, subLimitWarning: 'Fits almost all retail, GMC & govt scheme room caps.' },
  { id: 'twin', label: 'Twin Sharing', multiplier: 1.0, subLimitWarning: 'Fits most standard ₹5L–₹10L policies cleanly.' },
  { id: 'single', label: 'Single Private', multiplier: 1.55, subLimitWarning: 'Check 1% room-rent cap on older retail policies to avoid proportionate deductions.' },
  { id: 'icu', label: 'ICU / HDU', multiplier: 2.35, subLimitWarning: 'Higher consumables & monitoring share; confirm ICU daily cap before admission.' },
];

export const DISEASE_COST_PROFILES: DiseaseCostProfile[] = [
  {
    id: 'dengue',
    name: 'Dengue Fever & Platelet Monitoring',
    specialty: 'General Medicine',
    typicalDaysIpd: 4,
    opdBaseCost: {
      govt_trust: { consult: 150, procedure: 0, tests: 650, meds: 380 },
      mid_private: { consult: 650, procedure: 0, tests: 1850, meds: 850 },
      corporate_nabh: { consult: 1200, procedure: 0, tests: 2900, meds: 1300 },
    },
    ipdBaseCost: {
      govt_trust: { procedure: 2200, roomPerDay: 500, tests: 2400, meds: 2800, consumables: 1400 },
      mid_private: { procedure: 9500, roomPerDay: 3200, tests: 7200, meds: 6800, consumables: 4800 },
      corporate_nabh: { procedure: 18000, roomPerDay: 6500, tests: 12500, meds: 11200, consumables: 8900 },
    },
    requiredTests: ['NS1 Antigen', 'IgM / IgG Dengue', 'Daily CBC + Platelets', 'LFT', 'Hematocrit (PCV)'],
    commonMedications: ['Paracetamol (strictly avoid NSAIDs)', 'ORS / IV Fluids', 'Antiemetics as advised'],
    insuranceNotes: 'Covered under IPD hospitalization (>24 hrs) in standard policies; OPD blood checks need OPD rider.',
    opdInsuredShare: 0.25,
    ipdInsuredShare: 0.85,
  },
  {
    id: 'knee_replacement',
    name: 'Knee Arthroscopy / Joint Replacement (Unilateral)',
    specialty: 'Orthopedics',
    typicalDaysIpd: 5,
    opdBaseCost: {
      govt_trust: { consult: 250, procedure: 800, tests: 1400, meds: 650 },
      mid_private: { consult: 800, procedure: 2500, tests: 4200, meds: 1650 },
      corporate_nabh: { consult: 1500, procedure: 4800, tests: 6800, meds: 2500 },
    },
    ipdBaseCost: {
      govt_trust: { procedure: 55000, roomPerDay: 900, tests: 6500, meds: 9500, consumables: 18000 },
      mid_private: { procedure: 165000, roomPerDay: 4200, tests: 16000, meds: 22000, consumables: 42000 },
      corporate_nabh: { procedure: 275000, roomPerDay: 8500, tests: 26000, meds: 34000, consumables: 68000 },
    },
    requiredTests: ['Standing Knee X-Ray', 'MRI Knee (if arthroscopy)', 'Pre-op CBC / ECG / Echo', 'HbA1c & Coagulation'],
    commonMedications: ['Post-op Analgesics', 'DVT Prophylaxis', 'Antibiotic Course', 'Calcium / Vitamin D3'],
    insuranceNotes: 'Subject to 2–3 yr joint replacement waiting period on new retail plans; corporate GMC often waives waiting.',
    opdInsuredShare: 0.2,
    ipdInsuredShare: 0.82,
  },
  {
    id: 'cardiac_angio',
    name: 'Coronary Angiography / Cardiac Workup',
    specialty: 'Cardiology',
    typicalDaysIpd: 2,
    opdBaseCost: {
      govt_trust: { consult: 300, procedure: 0, tests: 1800, meds: 750 },
      mid_private: { consult: 1000, procedure: 0, tests: 5800, meds: 1800 },
      corporate_nabh: { consult: 1800, procedure: 0, tests: 9800, meds: 2800 },
    },
    ipdBaseCost: {
      govt_trust: { procedure: 11000, roomPerDay: 1200, tests: 4500, meds: 4200, consumables: 5500 },
      mid_private: { procedure: 28000, roomPerDay: 5200, tests: 11000, meds: 8500, consumables: 14000 },
      corporate_nabh: { procedure: 48000, roomPerDay: 9800, tests: 18500, meds: 14500, consumables: 24000 },
    },
    requiredTests: ['ECG', '2D Echo / TMT', 'Troponin-I', 'Lipid Profile', 'Renal Function (RFT)'],
    commonMedications: ['Antiplatelets (prescribed)', 'Statins', 'Beta-Blockers', 'BP Stabilizers'],
    insuranceNotes: 'Cashless pre-auth fast-tracked for cardiac emergencies. Angioplasty/stent packages priced separately by NPPA cap.',
    opdInsuredShare: 0.25,
    ipdInsuredShare: 0.88,
  },
  {
    id: 'diabetes',
    name: 'Type 2 Diabetes Ongoing Care & Complication Check',
    specialty: 'Diabetology / Endocrinology',
    typicalDaysIpd: 3,
    opdBaseCost: {
      govt_trust: { consult: 150, procedure: 0, tests: 550, meds: 420 },
      mid_private: { consult: 700, procedure: 0, tests: 2200, meds: 1450 },
      corporate_nabh: { consult: 1300, procedure: 0, tests: 3800, meds: 2200 },
    },
    ipdBaseCost: {
      govt_trust: { procedure: 4500, roomPerDay: 600, tests: 3200, meds: 3800, consumables: 1500 },
      mid_private: { procedure: 14000, roomPerDay: 3600, tests: 9200, meds: 8800, consumables: 4200 },
      corporate_nabh: { procedure: 25000, roomPerDay: 7200, tests: 15500, meds: 14200, consumables: 7800 },
    },
    requiredTests: ['HbA1c', 'FBS / PPBS', 'Urine Microalbumin', 'Lipid Profile', 'Serum Creatinine', 'Fundus Eye Check'],
    commonMedications: ['Metformin / Glimepiride', 'SGLT2 / DPP4 Inhibitors', 'Insulin pens/strips', 'Neuropathy Vitamin'],
    insuranceNotes: 'Routine diabetes management is OPD-heavy (needs OPD rider or chronic-care add-on); IPD stabilization covered after PED wait.',
    opdInsuredShare: 0.3,
    ipdInsuredShare: 0.78,
  },
  {
    id: 'c_section',
    name: 'Maternity Delivery (C-Section / LSCS)',
    specialty: 'Obstetrics & Gynecology',
    typicalDaysIpd: 4,
    opdBaseCost: {
      govt_trust: { consult: 200, procedure: 0, tests: 950, meds: 500 },
      mid_private: { consult: 800, procedure: 0, tests: 3600, meds: 1400 },
      corporate_nabh: { consult: 1500, procedure: 0, tests: 6200, meds: 2400 },
    },
    ipdBaseCost: {
      govt_trust: { procedure: 12000, roomPerDay: 700, tests: 3500, meds: 4800, consumables: 4500 },
      mid_private: { procedure: 62000, roomPerDay: 4200, tests: 9500, meds: 11500, consumables: 13500 },
      corporate_nabh: { procedure: 115000, roomPerDay: 8500, tests: 16500, meds: 19500, consumables: 24500 },
    },
    requiredTests: ['Obstetric Ultrasound', 'CBC & Blood Group', 'GDM Glucose Screen', 'TSH', 'Viral Markers'],
    commonMedications: ['Iron / Folic Acid', 'Calcium', 'Post-op Pain Relief', 'Antibiotic Course'],
    insuranceNotes: 'Corporate GMC covers maternity from Day 1 (₹50K–₹1L sub-limit typical); retail plans have 9–24 mo waiting period.',
    opdInsuredShare: 0.25,
    ipdInsuredShare: 0.72,
  },
  {
    id: 'cataract',
    name: 'Cataract Surgery (Phaco + Foldable IOL)',
    specialty: 'Ophthalmology',
    typicalDaysIpd: 1,
    opdBaseCost: {
      govt_trust: { consult: 150, procedure: 0, tests: 600, meds: 320 },
      mid_private: { consult: 600, procedure: 0, tests: 2100, meds: 750 },
      corporate_nabh: { consult: 1100, procedure: 0, tests: 3500, meds: 1150 },
    },
    ipdBaseCost: {
      govt_trust: { procedure: 7500, roomPerDay: 400, tests: 1400, meds: 1800, consumables: 4500 },
      mid_private: { procedure: 28000, roomPerDay: 1800, tests: 3200, meds: 3400, consumables: 14500 },
      corporate_nabh: { procedure: 48000, roomPerDay: 3500, tests: 5400, meds: 4800, consumables: 28000 },
    },
    requiredTests: ['Slit Lamp Exam', 'A-Scan Biometry', 'Corneal Topography', 'Blood Sugar & ECG'],
    commonMedications: ['Antibiotic Eye Drops', 'Steroid/Anti-inflammatory Drops', 'Lubricant Tears'],
    insuranceNotes: 'Daycare surgery covered without 24-hr stay; premium multifocal/toric lenses often capped per eye.',
    opdInsuredShare: 0.15,
    ipdInsuredShare: 0.8,
  },
  {
    id: 'kidney_stone',
    name: 'Kidney Stone Removal (URSL / Lithotripsy)',
    specialty: 'Urology',
    typicalDaysIpd: 2,
    opdBaseCost: {
      govt_trust: { consult: 200, procedure: 0, tests: 950, meds: 420 },
      mid_private: { consult: 750, procedure: 0, tests: 3400, meds: 1100 },
      corporate_nabh: { consult: 1400, procedure: 0, tests: 5800, meds: 1800 },
    },
    ipdBaseCost: {
      govt_trust: { procedure: 16000, roomPerDay: 650, tests: 2800, meds: 3500, consumables: 4200 },
      mid_private: { procedure: 54000, roomPerDay: 3800, tests: 7500, meds: 7200, consumables: 12500 },
      corporate_nabh: { procedure: 92000, roomPerDay: 7600, tests: 12800, meds: 12500, consumables: 22000 },
    },
    requiredTests: ['USG KUB', 'NCCT KUB (if >6mm)', 'Urine Routine & Culture', 'Serum Creatinine', 'CBC'],
    commonMedications: ['Alpha-Blocker', 'Pain Relievers', 'Urinary Alkalizer', 'Antibiotics post-procedure'],
    insuranceNotes: 'Standard 2-year waiting applies on new retail policies for calculus/stone procedures.',
    opdInsuredShare: 0.2,
    ipdInsuredShare: 0.84,
  },
  {
    id: 'respiratory',
    name: 'Pneumonia / Winter Respiratory Care',
    specialty: 'Pulmonology',
    typicalDaysIpd: 4,
    opdBaseCost: {
      govt_trust: { consult: 150, procedure: 0, tests: 650, meds: 450 },
      mid_private: { consult: 700, procedure: 0, tests: 2300, meds: 1150 },
      corporate_nabh: { consult: 1350, procedure: 0, tests: 3900, meds: 1850 },
    },
    ipdBaseCost: {
      govt_trust: { procedure: 5200, roomPerDay: 650, tests: 3200, meds: 3900, consumables: 2100 },
      mid_private: { procedure: 16500, roomPerDay: 3600, tests: 9800, meds: 11200, consumables: 6500 },
      corporate_nabh: { procedure: 29000, roomPerDay: 7200, tests: 16800, meds: 19000, consumables: 12500 },
    },
    requiredTests: ['Chest X-Ray PA', 'CBC + CRP', 'SpO2 Monitoring', 'Sputum Culture', 'Influenza/RSV Panel'],
    commonMedications: ['Prescribed Antibiotics', 'Nebulizer Respules', 'Antipyretics', 'Bronchodilators'],
    insuranceNotes: 'Covered under inpatient care from Day 31 (post initial 30-day wait) with zero disease sub-limit on standard plans.',
    opdInsuredShare: 0.25,
    ipdInsuredShare: 0.86,
  },
];

export const INSURANCE_DECODE_OPTIONS: InsuranceDecodeOption[] = [
  {
    id: 'self_pay',
    name: 'Self-Pay / No Insurance',
    type: 'Self-Pay',
    tpaOrDesk: 'Direct hospital billing counter',
    typicalCoverageCap: '₹0 insurer payout (100% self-funded)',
    roomRentRule: 'Flexible — choose any ward or room freely',
    waitingPeriod: 'None',
    coPayNote: '100% payable directly (negotiate cash package discounts)',
    cashlessTat: 'Immediate',
    opdSupport: false,
    consumablesCovered: false,
    coverageFactorIpd: 0,
    coverageFactorOpd: 0,
    offers: ['Ask hospital for bundled package rate', 'Use Jan Aushadhi generic meds for 40–65% savings'],
    benefits: ['Zero pre-auth wait or claim paperwork', 'Freedom to pick any hospital, doctor, or AYUSH option'],
    merits: ['Instant admission & discharge', 'No policy exclusions or claim rejections'],
    demerits: ['High financial shock during ICU or multi-day stays', 'No pre/post-hospitalization reimbursement shield'],
    bestFor: 'Routine low-cost OPD visits or comparing baseline hospital cash quotes.',
  },
  {
    id: 'corp_gmc',
    name: 'Corporate IT Group GMC (₹5–10L)',
    type: 'Corporate GMC',
    tpaOrDesk: 'Medi Assist / Paramount / FHPL / Vidal TPA',
    typicalCoverageCap: '₹5L – ₹10L floater (+ optional top-up)',
    roomRentRule: 'Often 1%–2% of sum insured or no cap on ₹10L plans',
    waitingPeriod: 'Usually Day-1 cover (zero initial/PED waiting)',
    coPayNote: '0% self; 10%–20% parent co-pay in select IT policies',
    cashlessTat: '1–3 hrs pre-auth · 3–4 hrs discharge norm',
    opdSupport: true,
    consumablesCovered: false,
    coverageFactorIpd: 0.84,
    coverageFactorOpd: 0.45,
    offers: ['Zero waiting for maternity & pre-existing conditions', 'Optional parental top-up during annual HR window'],
    benefits: ['Day-1 cashless hospitalization across major Chennai networks', 'Includes limited OPD/dental/health-check wallet in many IT firms'],
    merits: ['Fastest acceptance for chronic conditions & parents', 'Employer-subsidized premium with simple e-card access'],
    demerits: ['Coverage stops if you switch jobs or resign', 'Room-rent & parent co-pay caps shrink payouts silently', 'Non-medical consumables often excluded (~8%–14%)'],
    bestFor: 'Salaried IT/corporate employees and dependent parents needing Day-1 protection.',
  },
  {
    id: 'star_optima',
    name: 'Star Health · Family Health Optima',
    type: 'Retail',
    tpaOrDesk: 'In-house Star Health Desk (direct, no 3rd-party TPA)',
    typicalCoverageCap: '₹5L – ₹25L floater',
    roomRentRule: 'Single Standard AC Room on ≥₹5L (check exact tier)',
    waitingPeriod: '30d initial · 24 mo specific · 36 mo PED',
    coPayNote: '0% below 60 yrs; 20% co-pay often applies after age 61',
    cashlessTat: '1–2 hrs direct desk pre-auth',
    opdSupport: false,
    consumablesCovered: false,
    coverageFactorIpd: 0.8,
    coverageFactorOpd: 0,
    offers: ['Auto-restoration up to 3× sum insured', 'Assisted reproduction & annual health check voucher'],
    benefits: ['Large South India & Chennai hospital network', 'Direct in-house claim processing without middleman TPA'],
    merits: ['Strong brand footprint in Tamil Nadu hospitals', 'Generous restoration on unrelated illnesses'],
    demerits: ['Senior co-pay (20% after 60+) can raise bills sharply', 'Consumables require separate add-on rider', 'Sub-limits on cataract/modern treatments on lower sums'],
    bestFor: 'Families in Tamil Nadu wanting wide local hospital network acceptance.',
  },
  {
    id: 'hdfc_ergo',
    name: 'HDFC ERGO · Optima Secure',
    type: 'Retail',
    tpaOrDesk: 'In-house HDFC ERGO Cashless Desk',
    typicalCoverageCap: '₹10L – ₹2Cr (4× secure multiplier benefit)',
    roomRentRule: 'No room-rent capping (any room eligible)',
    waitingPeriod: '30d initial · 24 mo specific · 36 mo PED',
    coPayNote: '0% mandatory co-pay',
    cashlessTat: '1 hr fast-track pre-auth norm',
    opdSupport: false,
    consumablesCovered: true,
    coverageFactorIpd: 0.91,
    coverageFactorOpd: 0,
    offers: ['2× Day-1 Secure cover + 100% Plus benefit after 2 yrs', 'Built-in Protect Benefit covers listed consumables'],
    benefits: ['Zero room-rent deduction trap', '60 days pre- & 180 days post-hospitalization covered'],
    merits: ['Highest effective claim payout ratio (~90%+ bills)', 'Covers gloves, PPE, syringes & listed non-payables'],
    demerits: ['Higher annual premium than basic retail floater', 'No built-in routine OPD/pharmacy wallet by default'],
    bestFor: 'Families seeking maximum bill protection with zero room-rent or consumables surprises.',
  },
  {
    id: 'niva_bupa',
    name: 'Niva Bupa · ReAssure 2.0',
    type: 'Retail',
    tpaOrDesk: 'In-house Niva Bupa Desk',
    typicalCoverageCap: '₹5L – ₹1Cr (+ Lock the Clock premium)',
    roomRentRule: 'No room-rent cap',
    waitingPeriod: '30d initial · 24 mo specific · 36 mo PED',
    coPayNote: '0% mandatory co-pay',
    cashlessTat: '30–90 min digital pre-auth',
    opdSupport: true,
    consumablesCovered: true,
    coverageFactorIpd: 0.89,
    coverageFactorOpd: 0.2,
    offers: ['Lock-the-Clock freezes entry age till first claim', 'Booster+ carries unused sum insured forward'],
    benefits: ['Unlimited ReAssure+ trigger after first claim', 'Safeguard+ rider covers non-payables & inflation'],
    merits: ['Predictable premiums for young families', 'Strong digital app tracking for reimbursements'],
    demerits: ['Lock-the-Clock benefit ends once any claim is filed', 'OPD consultation still requires optional rider'],
    bestFor: 'Young couples & families planning long-term inflation-proof cover.',
  },
  {
    id: 'care_supreme',
    name: 'Care Health · Care Supreme',
    type: 'Retail',
    tpaOrDesk: 'In-house Care Health Desk',
    typicalCoverageCap: '₹7L – ₹1Cr',
    roomRentRule: 'No room-rent capping',
    waitingPeriod: '30d initial · 24 mo specific · 36 mo PED',
    coPayNote: '0% co-pay (optional deductible saves premium)',
    cashlessTat: '1–3 hrs pre-auth norm',
    opdSupport: false,
    consumablesCovered: true,
    coverageFactorIpd: 0.88,
    coverageFactorOpd: 0,
    offers: ['Cumulative bonus up to 500% via Super add-on', 'Unlimited automatic recharge on same/different illness'],
    benefits: ['No sub-limits on cataract or knee replacements', 'Annual health checkup included with add-on'],
    merits: ['Strong balance of price vs no-cap room flexibility', 'Good nationwide NABH network coverage'],
    demerits: ['Care Shield/Claim Shield rider needed for consumables', 'Slightly slower discharge approval at peak hours reported'],
    bestFor: 'Cost-conscious families upgrading from legacy ₹3L–₹5L plans.',
  },
  {
    id: 'icici_elevate',
    name: 'ICICI Lombard · Elevate',
    type: 'Retail',
    tpaOrDesk: 'In-house ICICI Lombard IL TakeCare',
    typicalCoverageCap: '₹5L – ₹5Cr',
    roomRentRule: 'Any room (optional single room cap)',
    waitingPeriod: '30d initial · 24 mo specific · 36 mo PED',
    coPayNote: '0% mandatory co-pay',
    cashlessTat: '1–2 hrs digital pre-auth',
    opdSupport: true,
    consumablesCovered: true,
    coverageFactorIpd: 0.89,
    coverageFactorOpd: 0.25,
    offers: ['Infinite Care unlimited single-claim option', 'Power Booster + Jumpstart PED rider'],
    benefits: ['Smart AI-assisted claim status & tele-consults', 'Optional OPD & consumables cover in one modular plan'],
    merits: ['Modular riders let families tune premiums precisely', 'Strong corporate & hospital tie-ups across metro cities'],
    demerits: ['Add-ons stack up quickly if all selected', 'Must double-check optional room-cap toggle at purchase'],
    bestFor: 'Tech-savvy urban families wanting modular OPD + infinite claim protection.',
  },
  {
    id: 'tn_cmchis_pmjay',
    name: 'TN CMCHIS / PM-JAY (Govt Scheme)',
    type: 'Govt Scheme',
    tpaOrDesk: 'Govt Hospital / Empaneled Trust Kiosk',
    typicalCoverageCap: '₹5,00,000 per family/year (cashless)',
    roomRentRule: 'General ward empaneled scheme package',
    waitingPeriod: 'Day-1 cover for eligible beneficiaries & 70+ seniors (PM-JAY)',
    coPayNote: '₹0 beneficiary co-pay inside empaneled package',
    cashlessTat: 'E-card verification at Aarogya Mitra / CMCHIS kiosk',
    opdSupport: false,
    consumablesCovered: true,
    coverageFactorIpd: 0.92,
    coverageFactorOpd: 0.15,
    offers: ['Zero annual premium for eligible TN families', 'PM-JAY Vay Vandana card for 70+ senior citizens'],
    benefits: ['Covers major cardiac, ortho, oncology & dialysis procedures', 'Includes pre-op & limited post-op follow-up drugs'],
    merits: ['Eliminates catastrophic bills for eligible households', 'Accepted at govt medical colleges & empaneled private trusts'],
    demerits: ['Only empaneled package procedures & general ward covered', 'Longer OP queues & documentation at kiosk desks', 'Not accepted for private luxury single rooms'],
    bestFor: 'Eligible Tamil Nadu ration-card households and Indian senior citizens aged 70+.',
  },
];

export const NEARBY_VENDOR_QUOTES: NearbyVendorQuote[] = [
  {
    id: 'janaushadhi',
    name: 'Pradhan Mantri Jan Aushadhi Kendra',
    vendorType: 'Generic Store',
    distanceByHubKm: { tnagar: 1.4, adyar: 2.1, annanagar: 1.8, velachery: 2.9 },
    medicineDiscountPct: 52,
    testDiscountPct: 0,
    deliveryOrReportTat: 'Walk-in pickup (15 min)',
    homeSampleAvailable: false,
    rating: 4.5,
    highlightOffer: 'Govt-backed generic medicines 40%–70% lower than branded MRP',
    bestFor: 'Chronic diabetes, BP, cardiac & post-op generic savings',
    referenceUrl: 'https://janaushadhi.gov.in',
  },
  {
    id: 'tata_1mg',
    name: 'Tata 1mg (App & Lab Partner)',
    vendorType: 'Integrated App',
    distanceByHubKm: { tnagar: 3.2, adyar: 4.1, annanagar: 3.6, velachery: 3.9 },
    medicineDiscountPct: 18,
    testDiscountPct: 35,
    deliveryOrReportTat: 'Same/next-day delivery · 18–24h lab PDF',
    homeSampleAvailable: true,
    rating: 4.6,
    highlightOffer: 'Combo coupons on medicines + home blood collection',
    bestFor: 'Lowest combined medicine + blood test app quote',
    referenceUrl: 'https://www.1mg.com',
  },
  {
    id: 'apollo_247',
    name: 'Apollo 24|7 & Apollo Pharmacy',
    vendorType: 'Integrated App',
    distanceByHubKm: { tnagar: 0.9, adyar: 1.2, annanagar: 1.5, velachery: 1.8 },
    medicineDiscountPct: 15,
    testDiscountPct: 20,
    deliveryOrReportTat: '2-hr urgent medicine delivery · 12–24h labs',
    homeSampleAvailable: true,
    rating: 4.5,
    highlightOffer: 'Fastest 2-hr emergency delivery + store pickup network',
    bestFor: 'Urgent post-discharge prescriptions & wide Chennai reach',
    referenceUrl: 'https://www.apollopharmacy.in',
  },
  {
    id: 'medplus',
    name: 'MedPlus Mart',
    vendorType: 'Pharmacy App',
    distanceByHubKm: { tnagar: 1.1, adyar: 1.9, annanagar: 1.4, velachery: 2.3 },
    medicineDiscountPct: 20,
    testDiscountPct: 15,
    deliveryOrReportTat: '2–4 hr delivery · Store pickup ready',
    homeSampleAvailable: false,
    rating: 4.4,
    highlightOffer: 'Up to 20% flat discount on monthly chronic refills',
    bestFor: 'Bulk branded + generic monthly prescription refills',
    referenceUrl: 'https://www.medplusmart.com',
  },
  {
    id: 'pharmeasy',
    name: 'PharmEasy (App)',
    vendorType: 'Integrated App',
    distanceByHubKm: { tnagar: 4.8, adyar: 5.4, annanagar: 4.9, velachery: 5.1 },
    medicineDiscountPct: 22,
    testDiscountPct: 38,
    deliveryOrReportTat: '24-hr medicine · Same-day blood slot',
    homeSampleAvailable: true,
    rating: 4.3,
    highlightOffer: 'First-order cashback + bundled full-body test deals',
    bestFor: 'Planned refills & bundled diagnostic packages',
    referenceUrl: 'https://pharmeasy.in',
  },
  {
    id: 'aarthi_scans',
    name: 'Aarthi Scans & Labs',
    vendorType: 'Scan Center',
    distanceByHubKm: { tnagar: 2.4, adyar: 4.6, annanagar: 3.1, velachery: 5.8 },
    medicineDiscountPct: 0,
    testDiscountPct: 40,
    deliveryOrReportTat: 'Same-day X-ray / USG / MRI & blood PDF',
    homeSampleAvailable: true,
    rating: 4.6,
    highlightOffer: 'Value-priced MRI, CT, USG & blood panels across TN',
    bestFor: 'Lowest imaging + scan quotes inside 10 km',
    referenceUrl: 'https://aarthiscan.com',
  },
  {
    id: 'thyrocare',
    name: 'Thyrocare Aarogyam Partner',
    vendorType: 'Diagnostic Lab',
    distanceByHubKm: { tnagar: 5.6, adyar: 6.2, annanagar: 4.3, velachery: 4.5 },
    medicineDiscountPct: 0,
    testDiscountPct: 45,
    deliveryOrReportTat: 'Home pickup 6–9 AM · 24h digital report',
    homeSampleAvailable: true,
    rating: 4.4,
    highlightOffer: 'Deep discounts on HbA1c, lipid, thyroid & annual profiles',
    bestFor: 'Preventive blood panels & senior routine home tests',
    referenceUrl: 'https://www.thyrocare.com',
  },
  {
    id: 'lal_pathlabs',
    name: 'Dr Lal PathLabs',
    vendorType: 'Diagnostic Lab',
    distanceByHubKm: { tnagar: 3.8, adyar: 5.1, annanagar: 2.9, velachery: 6.4 },
    medicineDiscountPct: 0,
    testDiscountPct: 22,
    deliveryOrReportTat: 'Same-day evening digital reports',
    homeSampleAvailable: true,
    rating: 4.5,
    highlightOffer: 'NABL accredited collection centers with ABHA sync',
    bestFor: 'Doctor-requested specialized panels & dengue/CBC trust',
    referenceUrl: 'https://www.lalpathlabs.com',
  },
  {
    id: 'neuberg',
    name: 'Neuberg Ehrlich Diagnostics',
    vendorType: 'Diagnostic Lab',
    distanceByHubKm: { tnagar: 2.1, adyar: 3.5, annanagar: 4.2, velachery: 7.2 },
    medicineDiscountPct: 0,
    testDiscountPct: 18,
    deliveryOrReportTat: 'Fast Chennai central processing (8–18h)',
    homeSampleAvailable: true,
    rating: 4.6,
    highlightOffer: 'Trusted Chennai legacy lab for cultures & troponin/PCR',
    bestFor: 'Hospital-grade accuracy & specialist lab verification',
    referenceUrl: 'https://www.neubergdiagnostics.com',
  },
];

export function formatInr(value: number): string {
  return `₹${Math.round(value).toLocaleString('en-IN')}`;
}
