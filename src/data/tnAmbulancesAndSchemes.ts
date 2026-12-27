export interface EmergencyHelpline {
  id: string;
  number: string;
  title: string;
  description: string;
  availability: string;
  cost: string;
}

export const TN_EMERGENCY_HELPLINES: EmergencyHelpline[] = [
  {
    id: 'em_108',
    number: '108',
    title: 'TN 108 Ambulance (EMRI Green Health)',
    description: 'Statewide free BLS/ALS emergency ambulance for accidents, heart attack, stroke, trauma & critical emergencies.',
    availability: '24/7 Across all 38 TN districts',
    cost: 'FREE',
  },
  {
    id: 'em_112',
    number: '112',
    title: 'National Emergency Response (ERSS)',
    description: 'Single pan-India SOS number connecting ambulance, police, and fire rescue.',
    availability: '24/7 Pan-India',
    cost: 'FREE',
  },
  {
    id: 'em_102',
    number: '102',
    title: 'Maternal & Infant Ambulance (JSSK / TN)',
    description: 'Free ambulance transport for pregnant mothers, institutional delivery, and sick newborns.',
    availability: '24/7 TN & India',
    cost: 'FREE',
  },
  {
    id: 'em_104',
    number: '104',
    title: 'Tamil Nadu Health Helpline',
    description: 'Medical guidance, government hospital info, mental health counseling & scheme queries in Tamil & English.',
    availability: '24/7 Tamil Nadu',
    cost: 'FREE',
  },
  {
    id: 'em_1077',
    number: '1077',
    title: 'District Disaster & Flood Rescue',
    description: 'District Collectorate emergency control room for floods, road blocks & mass rescue.',
    availability: '24/7 All TN Districts',
    cost: 'FREE',
  },
  {
    id: 'em_181',
    number: '181',
    title: 'Women Helpline & Safe Support',
    description: 'Emergency safety, shelter, and hospital crisis referral for women.',
    availability: '24/7 Tamil Nadu',
    cost: 'FREE',
  },
];

export type AmbulanceType = 'govt_108' | 'als_icu' | 'bls' | 'neonatal' | 'patient_transport' | 'mortuary_hearse';

export interface AmbulanceTypeGuide {
  id: AmbulanceType;
  name: string;
  equipment: string[];
  bestFor: string;
  typicalMetroFare: string;
}

export const AMBULANCE_TYPES: AmbulanceTypeGuide[] = [
  {
    id: 'govt_108',
    name: '108 Govt Emergency (BLS / ALS)',
    equipment: ['Oxygen cylinder', 'First-aid trauma kit', 'Auto-loading stretcher', 'Trained EMT'],
    bestFor: 'Accidents, chest pain, stroke, breathing distress, unconsciousness',
    typicalMetroFare: 'FREE (dial 108)',
  },
  {
    id: 'bls',
    name: 'Basic Life Support (BLS)',
    equipment: ['Oxygen + mask', 'BP / SpO2 monitor', 'Stretcher & wheelchair ramp', 'Attendant seat'],
    bestFor: 'Planned hospital admission, discharge home, dialysis or scan transfer',
    typicalMetroFare: '₹1,200–₹2,500 (local city trip)',
  },
  {
    id: 'als_icu',
    name: 'Advanced Life Support (ICU / Ventilator)',
    equipment: ['Transport ventilator', 'Defibrillator / AED', 'Syringe infusion pumps', 'Multipara monitor', 'Critical care EMT/Doctor'],
    bestFor: 'ICU-to-ICU transfer, severe cardiac, post-op ventilator or inter-city critical moves',
    typicalMetroFare: '₹3,500–₹7,500 (city) · ₹35–₹65/km inter-city',
  },
  {
    id: 'neonatal',
    name: 'Neonatal / NICU Ambulance',
    equipment: ['Portable incubator / warmer', 'Pediatric ventilator', 'Neonatal SpO2 & syringe pump'],
    bestFor: 'Preterm or critically ill newborn transfers between hospitals',
    typicalMetroFare: '₹4,500–₹9,000 (verify NICU nurse escort)',
  },
  {
    id: 'patient_transport',
    name: 'Wheelchair / Non-Emergency Cab',
    equipment: ['Folding wheelchair / hydraulic ramp', 'Sanitized seating', 'Caregiver escort space'],
    bestFor: 'OPD visits, X-ray/MRI, physiotherapy, discharge for stable patients',
    typicalMetroFare: '₹500–₹1,200 (local city)',
  },
  {
    id: 'mortuary_hearse',
    name: 'Freezer Box / Hearse Van',
    equipment: ['Mobile freezer box', 'Formal transport cabin', '24/7 dispatch'],
    bestFor: 'Respectful inter-city or local transport',
    typicalMetroFare: '₹2,000–₹4,500 + distance',
  },
];

export interface TnDistrictAmbulanceHub {
  id: string;
  district: string;
  region: 'North & Chennai' | 'West (Kongu)' | 'Central (Cauvery)' | 'South';
  majorGovtHub: string;
  keyTraumaCenters: string[];
  availableTypes: AmbulanceType[];
  dispatchNote: string;
  dialPrimary: string;
}

export const TN_DISTRICT_AMBULANCE_HUBS: TnDistrictAmbulanceHub[] = [
  {
    id: 'chn',
    district: 'Chennai',
    region: 'North & Chennai',
    majorGovtHub: 'Rajiv Gandhi Govt General Hospital (RGGGH) & Stanley Medical College',
    keyTraumaCenters: ['RGGGH Park Town', 'Apollo Greams', 'MIOT Manapakkam', 'SRMC Porur', 'Kilpauk MCH'],
    availableTypes: ['govt_108', 'als_icu', 'bls', 'neonatal', 'patient_transport', 'mortuary_hearse'],
    dispatchNote: '24/7 108 base stations across Adyar, Tambaram, Guindy, Anna Nagar, Royapuram & OMR.',
    dialPrimary: '108',
  },
  {
    id: 'cgl',
    district: 'Chengalpattu & Tambaram',
    region: 'North & Chennai',
    majorGovtHub: 'Chengalpattu Medical College Hospital & Chromepet GH',
    keyTraumaCenters: ['Chengalpattu MCH', 'SRM Medical Hospital', 'Gleneagles Perumbakkam'],
    availableTypes: ['govt_108', 'als_icu', 'bls', 'neonatal', 'patient_transport'],
    dispatchNote: 'GST Road & ECR highway trauma corridor — Innuyir Kaappom 48h centers active.',
    dialPrimary: '108',
  },
  {
    id: 'kpm',
    district: 'Kanchipuram & Sriperumbudur',
    region: 'North & Chennai',
    majorGovtHub: 'Kanchipuram District Govt HQ Hospital',
    keyTraumaCenters: ['Kanchipuram GH', 'Saveetha Medical College', 'NH-48 Trauma Posts'],
    availableTypes: ['govt_108', 'als_icu', 'bls', 'patient_transport'],
    dispatchNote: 'Highway 108 standby covers NH-48 industrial & pilgrim routes.',
    dialPrimary: '108',
  },
  {
    id: 'tvl',
    district: 'Tiruvallur & Avadi',
    region: 'North & Chennai',
    majorGovtHub: 'Tiruvallur Govt Medical College Hospital',
    keyTraumaCenters: ['Tiruvallur GMCH', 'Avadi GH', 'Red Hills Highway Post'],
    availableTypes: ['govt_108', 'bls', 'als_icu', 'patient_transport'],
    dispatchNote: 'Covers NH-16/NH-716 corridors and northern Chennai suburbs.',
    dialPrimary: '108',
  },
  {
    id: 'vlr',
    district: 'Vellore & Ranipet',
    region: 'North & Chennai',
    majorGovtHub: 'Vellore Govt Medical College Hospital (Adukkamparai)',
    keyTraumaCenters: ['CMC Vellore', 'Vellore GMCH', 'Narayani Hospital'],
    availableTypes: ['govt_108', 'als_icu', 'bls', 'neonatal', 'patient_transport', 'mortuary_hearse'],
    dispatchNote: 'Major referral hub between Chennai and Bengaluru with ICU transfer vans.',
    dialPrimary: '108',
  },
  {
    id: 'cbe',
    district: 'Coimbatore',
    region: 'West (Kongu)',
    majorGovtHub: 'Coimbatore Medical College Hospital (CMCH)',
    keyTraumaCenters: ['CMCH', 'KMCH', 'PSG Hospitals', 'Ganga Trauma Hospital'],
    availableTypes: ['govt_108', 'als_icu', 'bls', 'neonatal', 'patient_transport', 'mortuary_hearse'],
    dispatchNote: 'Dedicated Ortho/Polytrauma & cardiac ICU ambulances covering Nilgiris corridor.',
    dialPrimary: '108',
  },
  {
    id: 'erd',
    district: 'Erode',
    region: 'West (Kongu)',
    majorGovtHub: 'Erode Govt HQ Hospital & Perundurai IRT MCH',
    keyTraumaCenters: ['Erode GH', 'IRT Perundurai MCH', 'KMCH Erode'],
    availableTypes: ['govt_108', 'als_icu', 'bls', 'patient_transport'],
    dispatchNote: 'Covers NH-544 highway corridor and rural Perundurai/Bhavani hubs.',
    dialPrimary: '108',
  },
  {
    id: 'slm',
    district: 'Salem',
    region: 'West (Kongu)',
    majorGovtHub: 'Govt Mohan Kumaramangalam Medical College Hospital',
    keyTraumaCenters: ['GMKMCH Salem', 'Manipal Hospital Salem', 'Kauvery Salem'],
    availableTypes: ['govt_108', 'als_icu', 'bls', 'neonatal', 'patient_transport'],
    dispatchNote: 'Central junction for Dharmapuri, Namakkal & NH-44 emergency transfers.',
    dialPrimary: '108',
  },
  {
    id: 'tpr',
    district: 'Tiruppur',
    region: 'West (Kongu)',
    majorGovtHub: 'Tiruppur Govt Medical College Hospital',
    keyTraumaCenters: ['Tiruppur GMCH', 'Revathi Medical Center', 'Avinashi GH'],
    availableTypes: ['govt_108', 'als_icu', 'bls', 'patient_transport'],
    dispatchNote: 'Covers industrial textile belt & Avinashi–Coimbatore highway.',
    dialPrimary: '108',
  },
  {
    id: 'kgi',
    district: 'Krishnagiri & Hosur',
    region: 'West (Kongu)',
    majorGovtHub: 'Krishnagiri GMCH & Hosur Govt Hospital',
    keyTraumaCenters: ['Krishnagiri GMCH', 'Hosur GH', 'NH-44 Border Trauma Points'],
    availableTypes: ['govt_108', 'als_icu', 'bls', 'patient_transport'],
    dispatchNote: 'High-priority TN–Karnataka border highway emergency ambulance corridor.',
    dialPrimary: '108',
  },
  {
    id: 'try',
    district: 'Tiruchirappalli (Trichy)',
    region: 'Central (Cauvery)',
    majorGovtHub: 'Mahatma Gandhi Memorial Govt Hospital (MGMGH)',
    keyTraumaCenters: ['MGMGH Trichy', 'Kauvery Cantonment', 'Apollo Trichy', 'KMC Specialty'],
    availableTypes: ['govt_108', 'als_icu', 'bls', 'neonatal', 'patient_transport', 'mortuary_hearse'],
    dispatchNote: 'Central TN hub for inter-district ALS transfers to Chennai or Madurai.',
    dialPrimary: '108',
  },
  {
    id: 'tnj',
    district: 'Thanjavur & Kumbakonam',
    region: 'Central (Cauvery)',
    majorGovtHub: 'Thanjavur Medical College Hospital (TMCH)',
    keyTraumaCenters: ['TMCH Thanjavur', 'Kumbakonam GH', 'Meenakshi Hospital'],
    availableTypes: ['govt_108', 'als_icu', 'bls', 'neonatal', 'patient_transport'],
    dispatchNote: 'Primary tertiary emergency hub for Delta districts (Tiruvarur / Nagapattinam).',
    dialPrimary: '108',
  },
  {
    id: 'cud',
    district: 'Cuddalore & Chidambaram',
    region: 'Central (Cauvery)',
    majorGovtHub: 'Cuddalore GMCH & Chidambaram Rajah Muthiah MCH',
    keyTraumaCenters: ['Cuddalore GMCH', 'Chidambaram GMCH', 'Neyveli NLC Hospital'],
    availableTypes: ['govt_108', 'bls', 'als_icu', 'patient_transport'],
    dispatchNote: 'Coastal ECR & cyclone-ready 108 standby units.',
    dialPrimary: '108',
  },
  {
    id: 'vpm',
    district: 'Villupuram & Kallakurichi',
    region: 'Central (Cauvery)',
    majorGovtHub: 'Villupuram Govt Medical College (Mundiyampakkam)',
    keyTraumaCenters: ['Villupuram GMCH', 'Kallakurichi GMCH', 'NH-45 Trauma Posts'],
    availableTypes: ['govt_108', 'als_icu', 'bls', 'patient_transport'],
    dispatchNote: 'Key NH-45 Chennai–Trichy highway golden-hour accident corridor.',
    dialPrimary: '108',
  },
  {
    id: 'mdu',
    district: 'Madurai',
    region: 'South',
    majorGovtHub: 'Govt Rajaji Hospital (GRH Madurai)',
    keyTraumaCenters: ['GRH Madurai', 'Meenakshi Mission', 'Apollo Madurai', 'Aravind Eye'],
    availableTypes: ['govt_108', 'als_icu', 'bls', 'neonatal', 'patient_transport', 'mortuary_hearse'],
    dispatchNote: 'Largest southern Tamil Nadu tertiary trauma & neonatology ambulance hub.',
    dialPrimary: '108',
  },
  {
    id: 'dgl',
    district: 'Dindigul',
    region: 'South',
    majorGovtHub: 'Dindigul Govt Medical College Hospital',
    keyTraumaCenters: ['Dindigul GMCH', 'Palani GH', 'Kodaikanal Hill Ambulance'],
    availableTypes: ['govt_108', 'bls', 'als_icu', 'patient_transport'],
    dispatchNote: 'Includes ghat-road standby units serving Kodaikanal & Palani.',
    dialPrimary: '108',
  },
  {
    id: 'tnv',
    district: 'Tirunelveli',
    region: 'South',
    majorGovtHub: 'Tirunelveli Medical College Hospital (TVMCH)',
    keyTraumaCenters: ['TVMCH', 'Kauvery Tirunelveli', 'Galaxy / Shifa Hospitals'],
    availableTypes: ['govt_108', 'als_icu', 'bls', 'neonatal', 'patient_transport'],
    dispatchNote: 'Serves southern NH-44 corridor down to Tenkasi & Kanyakumari.',
    dialPrimary: '108',
  },
  {
    id: 'tut',
    district: 'Thoothukudi (Tuticorin)',
    region: 'South',
    majorGovtHub: 'Thoothukudi Govt Medical College Hospital',
    keyTraumaCenters: ['Thoothukudi GMCH', 'Kovilpatti GH', 'Port Trust Hospital'],
    availableTypes: ['govt_108', 'bls', 'als_icu', 'patient_transport'],
    dispatchNote: '24/7 coastal port & industrial corridor dispatch.',
    dialPrimary: '108',
  },
  {
    id: 'kkm',
    district: 'Kanyakumari (Nagercoil)',
    region: 'South',
    majorGovtHub: 'Kanyakumari Govt Medical College (Asaripallam)',
    keyTraumaCenters: ['KGMCH Asaripallam', 'Marthandam GH', 'Padmanabhapuram GH'],
    availableTypes: ['govt_108', 'als_icu', 'bls', 'neonatal', 'patient_transport'],
    dispatchNote: 'Connects southern tip districts and cross-border Trivandrum referrals.',
    dialPrimary: '108',
  },
  {
    id: 'pdk',
    district: 'Pudukkottai & Karur',
    region: 'Central (Cauvery)',
    majorGovtHub: 'Pudukkottai GMCH & Karur GMCH',
    keyTraumaCenters: ['Pudukkottai GMCH', 'Karur GMCH', 'Aranthangi GH'],
    availableTypes: ['govt_108', 'bls', 'als_icu', 'patient_transport'],
    dispatchNote: 'Inter-district 108 referral link into Trichy & Thanjavur tertiary hubs.',
    dialPrimary: '108',
  },
];

export type SchemeCategory =
  | 'Tamil Nadu State'
  | 'Central / National'
  | 'Maternal & Child'
  | 'Medicine & Senior'
  | 'Workers & Pensioners';

export interface GovtHealthScheme {
  id: string;
  name: string;
  acronym: string;
  category: SchemeCategory;
  benefitAmount: string;
  summary: string;
  eligibility: string;
  documents: string[];
  howToUse: string;
  officialUrl: string;
}

export const GOVT_HEALTH_SCHEMES: GovtHealthScheme[] = [
  {
    id: 'tn_cmchis',
    name: "Chief Minister's Comprehensive Health Insurance Scheme (TN)",
    acronym: 'CMCHIS',
    category: 'Tamil Nadu State',
    benefitAmount: 'Up to ₹5 Lakh / family / year',
    summary: 'Flagship Tamil Nadu cashless hospitalization scheme covering 1,400+ procedures, surgeries, follow-ups & select diagnostics at empanelled govt and private hospitals.',
    eligibility: 'TN residents meeting family income eligibility criteria (verify on Ration/Smart Card).',
    documents: ['CMCHIS e-Card', 'Smart Ration Card', 'Aadhaar ID', 'Income Certificate (for new enrollment)'],
    howToUse: 'Show card at the CMCHIS / Insurance Kiosk inside any empanelled hospital BEFORE paying admission deposit.',
    officialUrl: 'https://www.cmchistn.com/',
  },
  {
    id: 'innuyir_kaappom',
    name: 'Innuyir Kaappom – Nammai Kaakkum 48',
    acronym: 'IKNK 48',
    category: 'Tamil Nadu State',
    benefitAmount: 'Up to ₹2 Lakh (First 48 hours)',
    summary: 'Cashless emergency trauma care for road accident victims during the golden first 48 hours at empanelled government and private hospitals across Tamil Nadu.',
    eligibility: 'Anyone injured in a road accident within Tamil Nadu — regardless of income or card status.',
    documents: ['No upfront ID/money required to begin emergency stabilization', 'Aadhaar / details later for settlement'],
    howToUse: 'Call 108 — EMTs route directly to the nearest empanelled Innuyir Kaappom hospital.',
    officialUrl: 'https://www.cmchistn.com/',
  },
  {
    id: 'mtm',
    name: 'Makkalai Thedi Maruthuvam (Doorstep Care)',
    acronym: 'MTM',
    category: 'Tamil Nadu State',
    benefitAmount: 'FREE Doorstep Meds & Rehab',
    summary: 'Home delivery of BP/diabetes medicines, home physiotherapy, palliative care & peritoneal dialysis kits across Tamil Nadu.',
    eligibility: 'Adults 45+, bedridden/frail seniors, BP/diabetes & palliative patients in TN.',
    documents: ['Aadhaar / Phone', 'Primary Health Centre (PHC) screening record'],
    howToUse: 'Register through your local PHC, Urban Health & Wellness Centre, or 104 helpline.',
    officialUrl: 'https://www.tnhealth.tn.gov.in/',
  },
  {
    id: 'varumun_kappom',
    name: 'Kalaignar Varumun Kappom Thittam',
    acronym: 'VKT',
    category: 'Tamil Nadu State',
    benefitAmount: 'FREE Preventive Camps',
    summary: 'Block-level free screening camps offering specialist consults, ECG, blood tests, dental, eye & women cancer checks across Tamil Nadu.',
    eligibility: 'All Tamil Nadu residents.',
    documents: ['No fee; bring Aadhaar & old medical reports if available'],
    howToUse: 'Check local PHC / corporation camp calendar announcements or call 104.',
    officialUrl: 'https://www.tnhealth.tn.gov.in/',
  },
  {
    id: 'mrmbs',
    name: 'Dr. Muthulakshmi Reddy Maternity Benefit Scheme',
    acronym: 'MRMBS',
    category: 'Maternal & Child',
    benefitAmount: 'Up to ₹18,000 + Nutrition Kits',
    summary: 'Financial assistance and iron/protein nutrition kits disbursed in installments during pregnancy, delivery & child immunization in TN.',
    eligibility: 'Pregnant women in Tamil Nadu registered under PICME (first two deliveries).',
    documents: ['PICME Number', 'Aadhaar Card', 'Bank Passbook (DBT)', 'Ration Card'],
    howToUse: 'Register at your local Village Health Nurse (VHN) / Urban PHC within 12 weeks of pregnancy.',
    officialUrl: 'https://picme.tn.gov.in/',
  },
  {
    id: 'tn_nhis',
    name: 'TN New Health Insurance Scheme (Govt Employees)',
    acronym: 'TN NHIS',
    category: 'Workers & Pensioners',
    benefitAmount: '₹5 Lakh–₹10 Lakh (specified illnesses)',
    summary: 'Cashless health coverage for Tamil Nadu State Government employees, teachers, and pensioners at empanelled network hospitals.',
    eligibility: 'Active TN State Govt employees & pensioners with valid NHIS ID card.',
    documents: ['NHIS ID Card', 'Employee / Pension PPO Number', 'Aadhaar ID'],
    howToUse: 'Present NHIS card at hospital TPA desk (verify empanelled hospital list before planned admission).',
    officialUrl: 'https://www.tn.gov.in/',
  },
  {
    id: 'pmjay',
    name: 'Ayushman Bharat PM-JAY',
    acronym: 'PM-JAY',
    category: 'Central / National',
    benefitAmount: '₹5 Lakh / family / year',
    summary: 'World’s largest cashless secondary & tertiary hospitalization cover accepted across empanelled public & private hospitals pan-India (integrated with CMCHIS in TN).',
    eligibility: 'Eligible SECC / priority families across India.',
    documents: ['Ayushman Card / ABHA ID', 'Aadhaar Card', 'Ration Card'],
    howToUse: 'Visit Ayushman Mitra kiosk inside any empanelled hospital with card & Aadhaar.',
    officialUrl: 'https://pmjay.gov.in/',
  },
  {
    id: 'vay_vandana',
    name: 'Ayushman Vay Vandana Card (70+ Seniors)',
    acronym: 'AB 70+',
    category: 'Medicine & Senior',
    benefitAmount: 'FREE ₹5 Lakh / year (70+)',
    summary: 'Dedicated Ayushman Bharat cashless hospital cover for ALL Indian senior citizens aged 70 and above, irrespective of income.',
    eligibility: 'All Indian citizens aged 70+ (verify Aadhaar age & active state integration).',
    documents: ['Aadhaar Card (for e-KYC)', 'Linked Mobile Number'],
    howToUse: 'Enroll online via beneficiary.nha.gov.in or at nearest empanelled hospital Ayushman desk.',
    officialUrl: 'https://beneficiary.nha.gov.in/',
  },
  {
    id: 'pmbjp',
    name: 'Jan Aushadhi Kendras & Generic Medicines',
    acronym: 'PMBJP',
    category: 'Medicine & Senior',
    benefitAmount: '50%–90% Lower Medicine Cost',
    summary: 'Government-backed pharmacies offering quality-tested generic equivalents of BP, diabetes, heart, antibiotic & surgical consumables at deep discounts.',
    eligibility: 'Open to ALL citizens — no income card or ration card needed.',
    documents: ['Valid doctor prescription (generic salt name helpful)'],
    howToUse: 'Locate nearest Jan Aushadhi Kendra or TN Mudhalvar Marundhagam pharmacy.',
    officialUrl: 'https://janaushadhi.gov.in/',
  },
  {
    id: 'cghs',
    name: 'Central Government Health Scheme',
    acronym: 'CGHS',
    category: 'Workers & Pensioners',
    benefitAmount: 'Comprehensive OPD + Cashless IPD',
    summary: 'Medical care via CGHS Wellness Centres and empanelled private hospitals for Central Govt employees, pensioners, and eligible dependents.',
    eligibility: 'Active & retired Central Government employees holding a CGHS plastic card.',
    documents: ['CGHS Beneficiary Card', 'Referral Slip (for planned private specialty visits)'],
    howToUse: 'Visit assigned Wellness Centre for referral or show CGHS card directly in emergency.',
    officialUrl: 'https://cghs.gov.in/',
  },
  {
    id: 'esic',
    name: "Employees' State Insurance Corporation",
    acronym: 'ESIC',
    category: 'Workers & Pensioners',
    benefitAmount: 'Full Medical + Sickness Cash Benefit',
    summary: 'Covers insured salaried workers and their families with OPD, IPD, maternity, disability & cashless referral care at ESI hospitals.',
    eligibility: 'Employees earning within statutory ESI wage ceiling at registered establishments.',
    documents: ['ESIC e-Pehchan Card / IP Number', 'Aadhaar ID'],
    howToUse: 'Report to nearest ESI Dispensary/Hospital or seek tie-up hospital referral for super-specialty care.',
    officialUrl: 'https://www.esic.gov.in/',
  },
  {
    id: 'jsy_jssk',
    name: 'Janani Suraksha & Shishu Suraksha (JSY / JSSK)',
    acronym: 'JSSK',
    category: 'Maternal & Child',
    benefitAmount: 'FREE Delivery, C-Section & Transport',
    summary: 'Guarantees zero-expense normal or C-section delivery, essential medicines, blood, diagnostics, diet & 102 ambulance transport for mothers & newborns.',
    eligibility: 'All pregnant women delivering in public health institutions (and sick infants up to 1 yr).',
    documents: ['MCP / ANC Card', 'Aadhaar & Bank Account for JSY cash transfer'],
    howToUse: 'Access automatically at any Government Hospital or call 102 for transport.',
    officialUrl: 'https://nhm.gov.in/',
  },
  {
    id: 'rbsk',
    name: 'Rashtriya Bal Swasthya Karyakram',
    acronym: 'RBSK',
    category: 'Maternal & Child',
    benefitAmount: 'FREE Child Screening & Surgery (0–18)',
    summary: 'Screens children for the 4 Ds (defects at birth, deficiencies, diseases, developmental delays) with free tertiary surgery referral.',
    eligibility: 'Children & adolescents aged 0–18 years.',
    documents: ['School / Anganwadi referral or Birth/Aadhaar ID'],
    howToUse: 'Coordinate via DEIC (District Early Intervention Centre) at Govt District Hospital.',
    officialUrl: 'https://nhm.gov.in/',
  },
  {
    id: 'ran',
    name: 'Rashtriya Arogya Nidhi / Rare Illness Aid',
    acronym: 'RAN',
    category: 'Central / National',
    benefitAmount: 'One-Time Grant (Up to ₹15L)',
    summary: 'Financial assistance for BPL patients suffering from major life-threatening illnesses (cancer, heart, kidney/liver transplant) treated at Govt Super-Specialty hospitals.',
    eligibility: 'BPL families treated at designated central/state super-specialty government hospitals.',
    documents: ['Ration/BPL Card', 'Income Certificate', 'Treating HOD Cost Estimate'],
    howToUse: 'Apply through the Medical Superintendent office of the treating government hospital.',
    officialUrl: 'https://main.mohfw.gov.in/',
  },
  {
    id: 'ntep_tb',
    name: 'National TB Elimination & Nikshay Poshan',
    acronym: 'NTEP / TB',
    category: 'Central / National',
    benefitAmount: 'FREE TB Tests, Meds + Nutrition DBT',
    summary: 'Zero-cost CBNAAT testing, complete DOTS TB medicines, and direct bank transfer (DBT) nutrition support throughout treatment.',
    eligibility: 'All diagnosed TB patients in India.',
    documents: ['Nikshay ID', 'Aadhaar & Bank Passbook'],
    howToUse: 'Registered automatically at any Govt TB Unit / PHC or notified private hospital.',
    officialUrl: 'https://tbcindia.mohfw.gov.in/',
  },
  {
    id: 'abdm_abha',
    name: 'ABDM / ABHA Digital Health Locker',
    acronym: 'ABHA',
    category: 'Central / National',
    benefitAmount: 'FREE Lifetime Health ID',
    summary: 'Consent-based national digital health account linking hospital discharge summaries, lab reports & prescriptions safely across India.',
    eligibility: 'All Indian residents.',
    documents: ['Aadhaar or Driving License with mobile OTP'],
    howToUse: 'Create or link directly inside Manitha Neeyam’s ABHA & KYC tab.',
    officialUrl: 'https://abdm.gov.in/',
  },
];
