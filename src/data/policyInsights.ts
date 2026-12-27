export interface PolicyArchetype {
  id: string;
  name: string;
  bestFor: string;
  typicalSumInsured: string;
  keyBenefits: string[];
  watchOut: string;
}

export interface BenchmarkPlanRow {
  id: string;
  insurer: string;
  planName: string;
  tier: 'Comprehensive' | 'Balanced Value' | 'PSU Standard';
  sumInsured: string;
  roomRent: string;
  restoration: string;
  consumables: string;
  bonusNcb: string;
  pedWait: string;
  coPay: string;
  ayushAndDayCare: string;
  bestStandout: string;
  officialUrl: string;
}

export interface ItCompanyGmcProfile {
  id: string;
  company: string;
  hqIndiaHubs: string;
  typicalBaseCover: string;
  parentsAndTopUp: string;
  typicalTpaEcosystem: string;
  typicalPerks: string;
  portabilityTip: string;
}

export interface TpaDirectoryItem {
  id: string;
  name: string;
  roleNote: string;
  strength: string;
  cashlessTip: string;
  officialUrl: string;
}

export interface SchemeAndOfferItem {
  id: string;
  name: string;
  category: 'Govt Free / Subsidized' | 'Employee / Defense Govt' | 'Private Retail / IRDAI Offer';
  eligibility: string;
  benefitValue: string;
  keyPerks: string[];
  howToUse: string;
  officialUrl: string;
}

export const POLICY_ARCHETYPES: PolicyArchetype[] = [
  {
    id: 'arch_ind',
    name: 'Individual Health Insurance',
    bestFor: 'Single adults or separate cover for elderly parents',
    typicalSumInsured: '₹5L – ₹50L+',
    keyBenefits: ['Dedicated sum insured not shared', 'Prevents one member exhausting family limit', 'Full NCB build-up'],
    watchOut: 'Separate premiums per person cost more than a floater for young couples.',
  },
  {
    id: 'arch_floater',
    name: 'Family Floater',
    bestFor: 'Young couples & families with children',
    typicalSumInsured: '₹10L – ₹1Cr',
    keyBenefits: ['Single premium covers spouse + kids', 'Automatic unlimited restoration helps multiple claims', 'Easy renewal tracking'],
    watchOut: 'Adding senior parents (60+) sharply spikes total floater premium — buy separate policy for parents!',
  },
  {
    id: 'arch_supertopup',
    name: 'Super Top-Up Plan',
    bestFor: 'IT employees with corporate GMC wanting ₹25L–₹1Cr cushion cheaply',
    typicalSumInsured: '₹15L – ₹90L (over ₹5L deductible)',
    keyBenefits: ['Massive extra cover at very low premium', 'Counts aggregate annual bills across multiple admissions', 'Protects savings during ICU/cancer/transplant'],
    watchOut: 'Regular "Top-Up" checks deductible per claim; ALWAYS pick "Super Top-Up" (aggregate annual)!',
  },
  {
    id: 'arch_senior',
    name: 'Senior Citizen Plan (60+)',
    bestFor: 'Parents aged 60–75+ without retail cover',
    typicalSumInsured: '₹5L – ₹25L',
    keyBenefits: ['Guaranteed lifetime renewal', 'OPD/domiciliary & AYUSH options', 'Day-care cataract/dialysis covered'],
    watchOut: 'Expect 10–30% co-pay, disease sub-limits, or pre-existing waiting period unless bought with buy-back rider.',
  },
  {
    id: 'arch_ci',
    name: 'Critical Illness (Fixed Benefit)',
    bestFor: 'Primary earners protecting income during major illness',
    typicalSumInsured: '₹10L – ₹50L lump sum',
    keyBenefits: ['Pays lump sum on diagnosis (cancer, stroke, MI, kidney failure)', 'Usable for income replacement, EMIs & travel', 'Independent of hospital bills'],
    watchOut: 'Usually has 90-day initial wait + 30-day survival period clause.',
  },
  {
    id: 'arch_maternity',
    name: 'Maternity & Newborn Rider',
    bestFor: 'Newly married couples planning family in 2–3 yrs',
    typicalSumInsured: '₹50k – ₹2L sub-limit',
    keyBenefits: ['Normal & C-section delivery + Day-1 newborn cover', 'Pre/post-natal consultation support in select plans'],
    watchOut: 'Retail wait is typically 9 mo–3 yrs (Corporate IT GMC often has ZERO maternity waiting!).',
  },
  {
    id: 'arch_opd',
    name: 'OPD, Dental & Preventive Add-On',
    bestFor: 'Families with frequent doctor consults, labs & pharmacy bills',
    typicalSumInsured: '₹10k – ₹50k / yr OPD wallet',
    keyBenefits: ['Doctor visits, blood tests, imaging & glasses/dental', 'Annual master health checkup included'],
    watchOut: 'Check pharmacy caps & approved network labs so you actually utilize the rider value.',
  },
  {
    id: 'arch_gmc',
    name: 'Corporate Group Health (GMC)',
    bestFor: 'Salaried IT & enterprise employees',
    typicalSumInsured: '₹3L – ₹10L base (+ voluntary top-up)',
    keyBenefits: ['Day-1 PED cover (zero waiting period!)', 'Zero maternity waiting period', 'Employer pays base premium'],
    watchOut: 'Coverage ENDS the day you leave/retire — always maintain a separate personal retail or Super Top-Up policy!',
  },
];

export const POLICY_COMPARISON_BENCHMARKS: BenchmarkPlanRow[] = [
  {
    id: 'bm_hdfc',
    insurer: 'HDFC ERGO',
    planName: 'Optima Secure',
    tier: 'Comprehensive',
    sumInsured: '₹5L – ₹2Cr',
    roomRent: 'No Limit (Any Room)',
    restoration: '100% Automatic (unlimited w/ rider)',
    consumables: 'Built-in (List I Non-Payables)',
    bonusNcb: 'Up to 100% Plus Benefit (2X from Day 1!)',
    pedWait: '36 Months (max IRDAI cap)',
    coPay: 'Zero mandatory co-pay',
    ayushAndDayCare: 'All Day-Care + AYUSH up to SI',
    bestStandout: 'Strongest built-in 2X + consumables transparency with zero room-rent cut',
    officialUrl: 'https://www.hdfcergo.com/health-insurance/optima-secure',
  },
  {
    id: 'bm_niva',
    insurer: 'Niva Bupa',
    planName: 'ReAssure 2.0 / Aspire',
    tier: 'Comprehensive',
    sumInsured: '₹5L – ₹1Cr',
    roomRent: 'No Limit (Any Room)',
    restoration: 'Unlimited ReAssure Forever (same illness)',
    consumables: 'Safeguard+ Rider (List I covered)',
    bonusNcb: 'Booster+ carries unused SI forward (up to 10X)',
    pedWait: '36 Months (buy-back option)',
    coPay: 'Zero mandatory co-pay',
    ayushAndDayCare: 'All Day-Care + AYUSH up to SI',
    bestStandout: 'Lock-the-clock entry age pricing & unlimited same-illness refill',
    officialUrl: 'https://www.nivabupa.com/',
  },
  {
    id: 'bm_care',
    insurer: 'Care Health',
    planName: 'Care Supreme',
    tier: 'Comprehensive',
    sumInsured: '₹7L – ₹1Cr',
    roomRent: 'No Limit (Any Room)',
    restoration: 'Unlimited (same & unrelated)',
    consumables: 'Claim Shield Rider',
    bonusNcb: 'Cumulative Bonus Super up to 500%',
    pedWait: '36 Months (instant cover rider avail.)',
    coPay: 'Zero mandatory co-pay',
    ayushAndDayCare: 'All Day-Care + AYUSH up to SI',
    bestStandout: 'High cumulative bonus multiplier & wellness renewal discounts',
    officialUrl: 'https://www.careinsurance.com/',
  },
  {
    id: 'bm_star',
    insurer: 'Star Health',
    planName: 'Star Assure / Super Star',
    tier: 'Balanced Value',
    sumInsured: '₹5L – ₹2Cr',
    roomRent: 'Single Private AC (No cap w/ tier)',
    restoration: 'Unlimited (select variants)',
    consumables: 'Optional Consumables Add-on',
    bonusNcb: '25–100% NCB (Super Star bonus)',
    pedWait: '36 Months (early buy-back option)',
    coPay: '0% standard (senior variants vary)',
    ayushAndDayCare: 'All Day-Care + AYUSH covered',
    bestStandout: 'Massive standalone hospital network across Tamil Nadu Tier-2/3 towns',
    officialUrl: 'https://www.starhealth.in/',
  },
  {
    id: 'bm_tata',
    insurer: 'Tata AIG',
    planName: 'Medicare Premier',
    tier: 'Comprehensive',
    sumInsured: '₹5L – ₹3Cr',
    roomRent: 'No Limit (Any Room)',
    restoration: '100% Automatic Restore',
    consumables: 'Built-in Consumables Benefit',
    bonusNcb: '50% per yr up to 100%',
    pedWait: '36 Months (24m on high tiers)',
    coPay: 'Zero mandatory co-pay',
    ayushAndDayCare: 'All Day-Care + Global/AYUSH',
    bestStandout: 'Built-in consumables, global cover option & reliable claim support',
    officialUrl: 'https://www.tataaig.com/health-insurance',
  },
  {
    id: 'bm_icici',
    insurer: 'ICICI Lombard',
    planName: 'Elevate',
    tier: 'Comprehensive',
    sumInsured: '₹5L – Unlimited',
    roomRent: 'No Limit / Single Private',
    restoration: 'Infinite Reset (optional)',
    consumables: 'Claim Protector Rider',
    bonusNcb: 'Power Booster 100% (no cap w/ rider)',
    pedWait: '36 Months (JumpStart 30-day rider)',
    coPay: 'Zero mandatory co-pay',
    ayushAndDayCare: 'All Day-Care + AYUSH up to SI',
    bestStandout: 'Modern AI-assisted claim desk & JumpStart chronic disease rider',
    officialUrl: 'https://www.icicilombard.com/health-insurance',
  },
  {
    id: 'bm_newindia',
    insurer: 'New India Assurance',
    planName: 'New India Premier / Floater',
    tier: 'PSU Standard',
    sumInsured: '₹5L – ₹1Cr',
    roomRent: '1%–2% SI or Single AC (check tier)',
    restoration: 'Optional / select tiers',
    consumables: 'Excluded unless optional add-on',
    bonusNcb: '5%–25% standard PSU bonus',
    pedWait: '36 Months (IRDAI aligned)',
    coPay: 'Zone / age co-pay on select tiers',
    ayushAndDayCare: 'Day-Care + Govt/AYUSH norms',
    bestStandout: 'PSU trust & lower baseline premiums for large corporate/family renewals',
    officialUrl: 'https://www.newindia.co.in/',
  },
  {
    id: 'bm_manipal',
    insurer: 'ManipalCigna',
    planName: 'Lifetime Health / Sarvah',
    tier: 'Balanced Value',
    sumInsured: '₹5L – ₹3Cr',
    roomRent: 'No Limit (Any Room)',
    restoration: 'Unlimited Restoration (variant)',
    consumables: 'Non-Medical Expense Waiver',
    bonusNcb: 'Up to 100%–500% (Sarvah/Guaranteed)',
    pedWait: '24–36 Months (day-1 chronic rider)',
    coPay: 'Zero mandatory co-pay',
    ayushAndDayCare: 'All Day-Care + AYUSH up to SI',
    bestStandout: 'Flexible modular riders for chronic care & guaranteed bonus tiers',
    officialUrl: 'https://www.manipalcigna.com/',
  },
];

export const IT_COMPANY_GMC_AND_TPAS: ItCompanyGmcProfile[] = [
  {
    id: 'it_tcs',
    company: 'TCS (Tata Consultancy Services)',
    hqIndiaHubs: 'Chennai · Mumbai · Bengaluru · Hyderabad · Pune',
    typicalBaseCover: 'Tiered GMC (Basic / Gold / Platinum) typically ₹2L–₹12L',
    parentsAndTopUp: 'Optional parental / extended floater & voluntary top-up via Ultimatix HIS portal',
    typicalTpaEcosystem: 'New India / PSU / Private underwriter · Medi Assist / Vidal / FHPL (varies by renewal cycle)',
    typicalPerks: 'Day-1 PED cover, maternity, OPD & preventive checkup allowances per grade',
    portabilityTip: 'Confirm insurer migration & buy a personal ₹10L+ Super Top-Up outside employer cover.',
  },
  {
    id: 'it_infy',
    company: 'Infosys',
    hqIndiaHubs: 'Bengaluru · Chennai · Mysuru · Hyderabad · Pune',
    typicalBaseCover: 'Standard/Gold/Platinum tiers typically ₹3L–₹10L+',
    parentsAndTopUp: 'Annual enrollment window for parents, in-laws & voluntary sum-insured top-up',
    typicalTpaEcosystem: 'Historically Medi Assist TPA (check annual Sparsh/HR benefit notice)',
    typicalPerks: 'Zero PED wait, maternity/newborn, counseling/EAP & pharmacy tie-ups',
    portabilityTip: 'Download Form/Policy Copy before exit date if opting for GMC-to-Retail continuity.',
  },
  {
    id: 'it_wipro',
    company: 'Wipro',
    hqIndiaHubs: 'Bengaluru · Chennai · Hyderabad · Noida · Pune',
    typicalBaseCover: 'Base floater typically ₹3L–₹5L+ with flexible upgrade',
    parentsAndTopUp: 'Parental coverage option during flexi-benefit enrollment window',
    typicalTpaEcosystem: 'Medi Assist / Vidal Health / Good Health (verify active e-Card)',
    typicalPerks: 'Maternity, mental-health helpline, annual health checkups & dental/vision riders',
    portabilityTip: 'Verify parent co-pay % (often 10–20%) before planned surgeries.',
  },
  {
    id: 'it_cts',
    company: 'Cognizant (CTS)',
    hqIndiaHubs: 'Chennai · Coimbatore · Bengaluru · Hyderabad · Pune',
    typicalBaseCover: 'Base employee + family floater ₹3L–₹6L+ (grade linked)',
    parentsAndTopUp: 'Separate parent/in-law top-up window with payroll deduction',
    typicalTpaEcosystem: 'Medi Assist / FHPL / Vidal Health (check OneCognizant benefits)',
    typicalPerks: 'Zero PED wait, maternity, Day-care procedures & wellness reimbursements',
    portabilityTip: 'Check room-rent cap % on parental top-up before admitting to deluxe suites.',
  },
  {
    id: 'it_acc',
    company: 'Accenture India',
    hqIndiaHubs: 'Bengaluru · Chennai · Hyderabad · Mumbai · Gurugram',
    typicalBaseCover: 'Core base cover ₹4L–₹8L+ with generous flexi options',
    parentsAndTopUp: 'Voluntary buffer top-up up to ₹15L–₹25L + parents/domestic partner option',
    typicalTpaEcosystem: 'Vidal Health / Medi Assist (varies by policy year — verify e-Card)',
    typicalPerks: 'Comprehensive mental health, maternity, OPD & preventive checkups',
    portabilityTip: 'Confirm 48-hr prior intimation rule on corporate planned hospitalizations.',
  },
  {
    id: 'it_hcl',
    company: 'HCLTech',
    hqIndiaHubs: 'Noida · Chennai · Bengaluru · Hyderabad · Madurai',
    typicalBaseCover: 'Typical base cover ₹3L–₹6L+ floater',
    parentsAndTopUp: 'Parental insurance buy-in + voluntary top-up portal',
    typicalTpaEcosystem: 'Medi Assist / Paramount (now Medi Assist group) / MDIndia',
    typicalPerks: 'Zero PED wait, maternity, ambulance & daycare coverage',
    portabilityTip: 'Keep dependent DOB/spelling exact on HR portal to avoid TPA mismatch queries.',
  },
  {
    id: 'it_capg',
    company: 'Capgemini India',
    hqIndiaHubs: 'Mumbai · Bengaluru · Chennai · Pune · Hyderabad',
    typicalBaseCover: 'Standard family floater ₹4L–₹6L+ with flex upgrades',
    parentsAndTopUp: 'Flexible parent coverage & critical-illness add-on option',
    typicalTpaEcosystem: 'Vidal Health / Medi Assist / FHPL (verify current portal)',
    typicalPerks: 'Zero PED, wellness consults, maternity & EAP support',
    portabilityTip: 'Ask hospital TPA desk to file under corporate group code (not retail!).',
  },
  {
    id: 'it_techm',
    company: 'Tech Mahindra',
    hqIndiaHubs: 'Pune · Hyderabad · Chennai · Bengaluru · Noida',
    typicalBaseCover: 'Core floater ₹3L–₹5L+ depending on band',
    parentsAndTopUp: 'Optional parental cover & top-up sum insured',
    typicalTpaEcosystem: 'Medi Assist / Raksha / Vidal Health (verify active TPA)',
    typicalPerks: 'Day-1 cover, maternity, teleconsult & checkup vouchers',
    portabilityTip: 'Check maternity sub-limit (normal vs C-section) before choosing network hospital.',
  },
  {
    id: 'it_zoho',
    company: 'Zoho Corporation',
    hqIndiaHubs: 'Chennai · Tenkasi · Salem · Madurai · Renigunta',
    typicalBaseCover: 'Employee & family corporate cover (check internal HR handbook)',
    parentsAndTopUp: 'Family-friendly dependent inclusions & reimbursement clarity',
    typicalTpaEcosystem: 'Corporate underwriter / TPA assigned annually on employee portal',
    typicalPerks: 'Strong holistic employee wellbeing, family-care support & preventive checkups',
    portabilityTip: 'Keep personal ₹10L–₹25L retail base/super top-up alongside employer policy.',
  },
];

export const MAJOR_INDIA_TPAS: TpaDirectoryItem[] = [
  {
    id: 'tpa_medi',
    name: 'Medi Assist Insurance TPA (incl. Paramount integration)',
    roleNote: 'India’s largest corporate & retail TPA network',
    strength: '18,000+ hospital cashless reach; strong MAven app tracking & Paramount portfolio integration',
    cashlessTip: 'Always carry Employee ID + Medi Assist e-Card + Government photo ID at the hospital desk.',
    officialUrl: 'https://www.mediassisttpa.in/',
  },
  {
    id: 'tpa_vidal',
    name: 'Vidal Health Insurance TPA',
    roleNote: 'Major IT & enterprise group TPA',
    strength: 'Fast corporate pre-auth workflows, clear digital claim tracking & wide metro hospital tie-ups',
    cashlessTip: 'Submit planned admission pre-auth 48–72 hours prior for smoother Day-0 clearance.',
    officialUrl: 'https://www.vidalhealthtpa.com/',
  },
  {
    id: 'tpa_fhpl',
    name: 'FHPL (Family Health Plan Insurance TPA)',
    roleNote: 'Prominent South India & corporate TPA',
    strength: 'Deep hospital network across Chennai, Hyderabad, Bengaluru & Apollo-linked ecosystems',
    cashlessTip: 'Check exact policy room-rent limit on FHPL portal before confirming room category.',
    officialUrl: 'https://www.fhpl.net/',
  },
  {
    id: 'tpa_mdindia',
    name: 'MDIndia Health Insurance TPA',
    roleNote: 'Public sector, PSU & TN/state scheme TPA',
    strength: 'Handles major PSU (New India/United/Oriental) & Tamil Nadu NHIS/government portfolios',
    cashlessTip: 'Keep stamped original hospital bills & signed discharge summary for reimbursement packets.',
    officialUrl: 'https://www.mdindiaonline.com/',
  },
  {
    id: 'tpa_raksha',
    name: 'Raksha Health Insurance TPA',
    roleNote: 'Corporate & PSU servicing TPA',
    strength: 'Wide North & pan-India hospital tie-ups for corporate group and retail policies',
    cashlessTip: 'Reply promptly to any shortfall query via portal to protect the 3-hr IRDAI discharge clock.',
    officialUrl: 'https://www.rakshatpa.com/',
  },
  {
    id: 'tpa_heritage',
    name: 'Heritage Health Insurance TPA',
    roleNote: 'Enterprise, East & pan-India TPA',
    strength: 'Handles corporate group, PSU retail & senior health reimbursement administration',
    cashlessTip: 'Upload clear PDF of cancelled cheque + PAN for fast NEFT reimbursement payout.',
    officialUrl: 'https://www.heritagehealthtpa.com/',
  },
];

export const GOVT_AND_PRIVATE_SCHEMES_OFFERS: SchemeAndOfferItem[] = [
  {
    id: 'sc_pmjay',
    name: 'Ayushman Bharat PM-JAY (+ 70+ Senior Vay Vandana)',
    category: 'Govt Free / Subsidized',
    eligibility: 'Eligible low-income families (SECC/ABHA) + ALL Indian citizens aged 70+ regardless of income (Vay Vandana Card)',
    benefitValue: '₹5 Lakh / family / yr free cashless secondary & tertiary care',
    keyPerks: ['Zero premium for eligible beneficiaries', 'Day-1 pre-existing disease coverage', '1,900+ packages across public & empanelled private hospitals'],
    howToUse: 'Verify Aadhaar/ABHA eligibility on PM-JAY portal & carry Ayushman Card to Arogyamitra desk.',
    officialUrl: 'https://pmjay.gov.in/',
  },
  {
    id: 'sc_cmchis',
    name: 'TN CMCHIS (Chief Minister’s Comprehensive Health Scheme)',
    category: 'Govt Free / Subsidized',
    eligibility: 'Tamil Nadu resident families meeting state income criteria (plus integrated PM-JAY linkage)',
    benefitValue: 'Up to ₹5 Lakh / family / yr',
    keyPerks: ['1,000+ surgical, cancer, cardiac, dialysis & ICU procedures', 'Covers empanelled private & TN govt hospitals', 'Free diagnostic packages'],
    howToUse: 'Check Smart Ration Card + income certificate & visit CMCHIS kiosk inside empanelled hospital.',
    officialUrl: 'https://www.cmchistn.com/',
  },
  {
    id: 'sc_nhis',
    name: 'TN NHIS (New Health Insurance Scheme — Govt Staff/Pensioners)',
    category: 'Employee / Defense Govt',
    eligibility: 'Tamil Nadu State Govt Employees, Teachers & Pensioners',
    benefitValue: '₹5L – ₹10L (specified critical illnesses)',
    keyPerks: ['Cashless care at accredited private hospitals across TN', 'Includes specified emergency & major surgical coverage'],
    howToUse: 'Carry official NHIS ID card + PPO/Employee code to the hospital NHIS desk.',
    officialUrl: 'https://www.tn.gov.in/',
  },
  {
    id: 'sc_esic',
    name: 'ESIC (Employees’ State Insurance Corporation)',
    category: 'Employee / Defense Govt',
    eligibility: 'Salaried workers earning ≤₹21,000/mo (₹25k PwD) in covered establishments',
    benefitValue: 'No upper ceiling on comprehensive family medical care',
    keyPerks: ['Free OPD, drugs, surgeries, maternity & sickness cash benefit', 'Family dependents covered from Day 1'],
    howToUse: 'Visit nearest ESIC dispensary with e-Pehchan card; referrals issued for tertiary super-specialty care.',
    officialUrl: 'https://www.esic.gov.in/',
  },
  {
    id: 'sc_cghs',
    name: 'CGHS & ECHS (Central Govt & Ex-Servicemen)',
    category: 'Employee / Defense Govt',
    eligibility: 'Central Govt employees/pensioners (CGHS) & Armed Forces veterans (ECHS)',
    benefitValue: 'Cashless empanelled hospital + free medicines',
    keyPerks: ['Standardized CGHS package rates', 'Lifelong wellness center OPD + specialist referral'],
    howToUse: 'Present plastic CGHS/ECHS card at empanelled desk (emergencies waive prior referral!).',
    officialUrl: 'https://cghs.gov.in/',
  },
  {
    id: 'sc_80d',
    name: 'Section 80D Tax Deduction (Old Tax Regime)',
    category: 'Private Retail / IRDAI Offer',
    eligibility: 'Individual taxpayers filing under Old Tax Regime paying retail/parental health premiums',
    benefitValue: 'Up to ₹25k self + ₹50k senior parents + ₹5k preventive checkup',
    keyPerks: ['Max ₹1,00,000/yr deduction if both self & parents are 60+', 'Preventive health checkup ₹5,000 eligible even in cash'],
    howToUse: 'Pay policy premiums strictly via digital mode (UPI/card/bank) — not cash — & keep insurer 80D certificate.',
    officialUrl: 'https://www.incometax.gov.in/',
  },
  {
    id: 'sc_irdai_offers',
    name: 'IRDAI 2024–2026 Consumer Protections & Discounts',
    category: 'Private Retail / IRDAI Offer',
    eligibility: 'All retail health policyholders across India',
    benefitValue: '1-hr Pre-Auth · 3-hr Discharge · Max 36m PED · 5-yr Moratorium',
    keyPerks: ['Portability lets you switch insurers keeping earned waiting-period credits!', 'Zero-claim Renewal Discounts & Wellness Steps discounts (up to 10–30%)', 'Cashless Everywhere norm in non-network hospitals (with advance notice)'],
    howToUse: 'Always request portability ≥45 days before renewal & read the 1-page Customer Information Sheet (CIS).',
    officialUrl: 'https://www.irdai.gov.in/',
  },
  {
    id: 'sc_janaushadhi',
    name: 'PM Bhartiya Janaushadhi & Free Preventive Camps',
    category: 'Govt Free / Subsidized',
    eligibility: 'Open to ALL citizens — no income card or insurer needed',
    benefitValue: '50–90% savings on generic chronic/post-op medicines',
    keyPerks: ['BP, diabetes, cardiac, thyroid & antibiotic generics tested by NABL labs', 'Pairs smoothly with outpatient recovery expenses'],
    howToUse: 'Ask your doctor to write generic molecule names & visit your nearest PMBJP Kendra.',
    officialUrl: 'https://janaushadhi.gov.in/',
  },
];
