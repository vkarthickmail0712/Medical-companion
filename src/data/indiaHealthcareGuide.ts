import type { ServiceType } from '../types';

export interface HospitalJourneyStep {
  stepNumber: number;
  id: string;
  title: string;
  shortTitle: string;
  durationLabel: string;
  whoToTalkTo: string;
  summary: string;
  whatHappens: string[];
  documentsNeeded: string[];
  commonMistakes: string[];
  attenderSupport: string[];
  recommendedService: ServiceType;
  recommendedAddons: string[];
}

export const HOSPITAL_JOURNEY_STEPS: HospitalJourneyStep[] = [
  {
    stepNumber: 1,
    id: 'registration',
    title: 'Registration, OPD Token & ABHA / UHID',
    shortTitle: 'Registration & ID',
    durationLabel: '15–40 mins',
    whoToTalkTo: 'Front Desk Executive / Helpdesk / MRD Counter',
    summary:
      'Every visit starts with creating or pulling up a UHID (hospital record number) and linking your ABHA ID so prescriptions and reports stay unified.',
    whatHappens: [
      'Share name, phone number, government ID, and ABHA ID (optional but recommended).',
      'Receive a permanent UHID card/barcode and an OPD room token number.',
      'Pay the consultation fee (or register under Corporate / Insurance / CMCHIS / CGHS desk).',
    ],
    documentsNeeded: ['Aadhaar / Photo ID', 'ABHA Number (14-digit)', 'Insurance e-Card / Policy Copy', 'Previous Prescriptions & Old Reports'],
    commonMistakes: [
      'Creating a duplicate UHID when you already visited the hospital earlier.',
      'Forgetting to carry prior discharge summaries or current medication strips.',
    ],
    attenderSupport: [
      'Stands in registration & billing queues while the patient rests comfortably.',
      'Arranges wheelchair at the porch drop-off and organizes the paper/digital folder.',
    ],
    recommendedService: 'hospital_escort',
    recommendedAddons: ['wheelchair', 'cab_booking'],
  },
  {
    stepNumber: 2,
    id: 'consultation',
    title: 'Doctor Consultation & Clinical Notes',
    shortTitle: 'Consultation',
    durationLabel: '20–90 mins (wait + consult)',
    whoToTalkTo: 'OPD Nurse & Treating Specialist',
    summary:
      'A triage nurse checks vitals (BP, pulse, weight, SpO2, temperature). The doctor reviews history, examines symptoms, and orders tests or medicines.',
    whatHappens: [
      'Vitals recorded at the nursing station before your turn.',
      'Discuss main symptoms, onset date, allergies, diabetes/BP/heart history, and current pills.',
      'Leave with a written/printed prescription, lab/scan requisitions, and follow-up date.',
    ],
    documentsNeeded: ['Current Medication List', 'Home BP / Blood Sugar Log', 'Allergy Notes', 'All Questions Written Down'],
    commonMistakes: [
      'Not asking whether a blood test needs fasting before paying.',
      'Missing drug allergy disclosures (e.g., penicillin, sulfa, contrast dye).',
    ],
    attenderSupport: [
      'Takes accurate notes on doctor instructions, doses, and dietary advice.',
      'Updates absent family members over phone/WhatsApp right after the consult.',
    ],
    recommendedService: 'hospital_escort',
    recommendedAddons: ['report_collection'],
  },
  {
    stepNumber: 3,
    id: 'diagnostics',
    title: 'Diagnostics, Lab Tests & Imaging',
    shortTitle: 'Labs & Scans',
    durationLabel: '30 mins–3 hours',
    whoToTalkTo: 'Phlebotomy Nurse / Radiology Tech / Diagnostic Billing Desk',
    summary:
      'Blood/urine samples go to Pathology (NABL-accredited labs preferred); X-ray, USG, CT, or MRI happen at Radiology on separate slots.',
    whatHappens: [
      'Generate lab bill first, then verify barcode sticker matches patient name & UHID.',
      'Complete fasting blood draws early morning; imaging may require water intake or dye consent.',
      'Collect receipt & token for online portal access or printed films/CD.',
    ],
    documentsNeeded: ['Doctor Requisition Slip', 'Old Scans for Comparison', 'Kidney Creatinine Report (if CT/MRI contrast)', 'Metallic Implant Card (for MRI)'],
    commonMistakes: [
      'Drinking sweet tea/coffee before fasting sugar or lipid profile tests.',
      'Not mentioning pacemakers or metal implants before an MRI scan.',
    ],
    attenderSupport: [
      'Coordinates fasting blood draw -> breakfast -> imaging queues smoothly.',
      'Collects printed lab reports & radiology films later so seniors avoid a second trip.',
    ],
    recommendedService: 'hospital_escort',
    recommendedAddons: ['blood_test', 'xray_scan', 'report_collection'],
  },
  {
    stepNumber: 4,
    id: 'admission_preauth',
    title: 'Inpatient Admission / Day-Care & Cashless Pre-Auth',
    shortTitle: 'Admission & TPA',
    durationLabel: '1–3 hours',
    whoToTalkTo: 'Admission Counter / Insurance & TPA Desk',
    summary:
      'For planned surgery, day-care procedures, or inpatient care, the hospital submits a Cashless Pre-Auth request (NHCX/TPA) linked to your room eligibility.',
    whatHappens: [
      'Choose ward/room category matching policy sub-limits (upgrading room can trigger proportionate deductions).',
      'Hospital doctor fills Pre-Auth diagnosis, ICD-10 code, proposed treatment, and estimated cost.',
      'IRDAI target guideline: insurers aim to respond to cashless pre-auth requests within ~1 hour once complete docs are sent.',
    ],
    documentsNeeded: ['Admission Advice Note', 'Health Insurance Policy & e-Card', 'PAN & Aadhaar of Proposer/Patient', 'Diagnostic Reports Confirming Diagnosis'],
    commonMistakes: [
      'Choosing a luxury suite above the room-rent cap without checking proportionate deduction impact.',
      'Paying deposit without asking for a refund timeline after cashless approval.',
    ],
    attenderSupport: [
      'Submits KYC packet to the TPA desk, tracks open queries, and collects approval letters.',
      'Confirms room readiness, attendant pass, and pantry/diet timings.',
    ],
    recommendedService: 'insurance_desk',
    recommendedAddons: ['insurance_help'],
  },
  {
    stepNumber: 5,
    id: 'procedure_ward',
    title: 'OT / Procedure, ICU & Ward Protocols',
    shortTitle: 'Treatment & Stay',
    durationLabel: 'Hours to multiple days',
    whoToTalkTo: 'Ward Sister / Duty Doctor / Anesthesiologist',
    summary:
      'Safety checks include written informed consent, pre-anesthesia clearance, fasting (NPO), ID wristbands, and scheduled nursing rounds.',
    whatHappens: [
      'Sign informed consent only after understanding risks, benefits, and alternatives.',
      'Remove jewelry, dentures, nail polish, and wear hospital gown before OT/procedure.',
      'Post-procedure monitoring happens in Recovery/PACU before shifting back to room/ward.',
    ],
    documentsNeeded: ['Signed Consent Forms', 'Pre-Anesthesia Clearance (PAC)', 'Cardiology / Physician Fitness (if 40+ or comorbid)', 'Emergency Family Contact'],
    commonMistakes: [
      'Giving food or water during strict NPO (nil by mouth) hours before anesthesia.',
      'Not tracking daily pharmacy/consumable additions on the running interim bill.',
    ],
    attenderSupport: [
      'Stays as a calm family sitter overnight/daytime for bedside comfort & nurse calls.',
      'Runs errands for toiletries, prescribed outside medicines, water, and family updates.',
    ],
    recommendedService: 'family_sitter',
    recommendedAddons: ['pharmacy_pickup'],
  },
  {
    stepNumber: 6,
    id: 'discharge_billing',
    title: 'Discharge Summary, Final Bill & Settlement',
    shortTitle: 'Discharge & Bill',
    durationLabel: '2–5 hours',
    whoToTalkTo: 'Discharge Nurse / Billing Desk / TPA Settlement Desk',
    summary:
      'Before leaving, verify you receive the signed Discharge Summary, itemized final bill, all original diagnostic reports, and clear medication schedule.',
    whatHappens: [
      'Treating doctor approves discharge and completes final Discharge Summary.',
      'Hospital sends final bill + OT notes + reports to TPA (IRDAI target guideline: final cashless approval within ~3 hours of complete submission).',
      'Review non-payable consumables list, collect GST-itemized bill, gate pass, and discharge medicines.',
    ],
    documentsNeeded: ['Interim Bill Audit Sheet', 'All Original Reports & Films', 'Signed Discharge Summary', 'Prescription & Emergency Helpline Card'],
    commonMistakes: [
      'Leaving without OT notes, implant sticker/invoice, or itemized pharmacy breakups (often needed for claims).',
      'Missing who to call if fever, bleeding, or severe pain occurs at night.',
    ],
    attenderSupport: [
      'Cross-checks discharge kit items, fetches final medicines, and follows up with TPA.',
      'Books an accessible cab/ambulance and helps the patient safely home.',
    ],
    recommendedService: 'insurance_desk',
    recommendedAddons: ['insurance_help', 'pharmacy_pickup', 'cab_booking'],
  },
  {
    stepNumber: 7,
    id: 'home_recovery',
    title: 'Home Healing, Follow-Up & Post-Hospitalization Claims',
    shortTitle: 'Home Recovery',
    durationLabel: '7–90 days post-discharge',
    whoToTalkTo: 'Care Team Nurse / Home Physiotherapist / Family Caregiver',
    summary:
      'Consistent medication adherence, wound/vitals tracking, graded physiotherapy, and saved pharmacy/lab receipts drive smooth recovery and full reimbursement.',
    whatHappens: [
      'Follow the Recovery tab daily checklist for medications, wound care, diet, and mobility.',
      'Log daily pain score, temperature, swelling/bleeding, and BP/sugar if advised.',
      'Save every post-discharge pharmacy, lab, and doctor receipt (commonly eligible for 60–90 days under Indian policies).',
    ],
    documentsNeeded: ['Signed Discharge Summary', 'Follow-Up Appointment Date', 'GST Pharmacy & Lab Bills', 'Post-Op Wound Progress Photos (private)'],
    commonMistakes: [
      'Stopping antibiotics early or ignoring fever ≥ 100.4°F / active bleeding.',
      'Throwing away pharmacy strips or lab GST invoices needed for reimbursement claims.',
    ],
    attenderSupport: [
      'Provides home-care nursing/physio assistance, vitals checks, and escort to follow-up review.',
      'Tracks medicine refills and organizes reimbursement receipts cleanly.',
    ],
    recommendedService: 'home_care',
    recommendedAddons: ['pharmacy_pickup', 'report_collection'],
  },
];

export interface HealingPrepGroup {
  id: string;
  title: string;
  subtitle: string;
  items: string[];
}

export const HEALING_PREP_CHECKLISTS: HealingPrepGroup[] = [
  {
    id: 'before',
    title: 'Before Visit / Planned Admission',
    subtitle: 'Set up documents, clothes, and home space calmly before you leave.',
    items: [
      'Folder ready with Aadhaar/ID, ABHA card, insurance e-card, and past discharge summaries',
      'List of all current medicines, dosages, blood thinners, and known allergies',
      'Confirm fasting (NPO) timing for blood tests, endoscopy, or anesthesia',
      'Pack loose cotton clothes, slip-resistant footwear, toiletries, power bank & water bottle',
      'Set up a clean recovery bed at home with extra pillows, night lamp & easy toilet access',
      'Check room-rent sub-limit and network hospital status with your insurer/TPA',
    ],
  },
  {
    id: 'during',
    title: 'During Hospital Stay',
    subtitle: 'Stay informed, prevent mix-ups, and track interim billing daily.',
    items: [
      'Verify patient wristband name/UHID matches every sample label and medicine tray',
      'Ask the doctor to explain diagnosis, expected recovery days & warning signs simply',
      'Request an interim running bill every 24–48 hours during multi-day stays',
      'Keep attender pass visible and note the ward nursing station extension number',
      'Notify nurse immediately for pain > 6/10, dizziness, breathlessness, or IV swelling',
    ],
  },
  {
    id: 'discharge',
    title: 'On Discharge Day',
    subtitle: 'Do not leave without complete medical & insurance paperwork.',
    items: [
      'Signed Discharge Summary with exact diagnosis, procedure date & follow-up date',
      'Itemized Final Bill + GST pharmacy breakups + OT notes / implant invoice (if any)',
      'All original X-ray/CT/MRI films, lab reports & CDs returned to you',
      'Clear prescription timing chart (morning/afternoon/night, before/after food)',
      'Emergency contact number saved for after-hours fever, bleeding, or severe pain',
    ],
  },
  {
    id: 'home',
    title: 'First 7–14 Days Home Healing',
    subtitle: 'Structured routines prevent readmissions and speed up comfort.',
    items: [
      'Start the active Recovery Plan checklist with medicine alarms & caregiver sharing',
      'Keep dressings/portals dry per advice; wash hands before any wound handling',
      'Log pain score, temperature & swelling/bleeding daily (trigger alert on red flags)',
      'Follow hydration, protein/fiber diet & mobility limits strictly',
      'Photograph and save every post-discharge pharmacy, lab & doctor GST receipt',
      'Attend scheduled Day-7 / suture removal / lab follow-up appointment',
    ],
  },
];

export interface DiagnosticTestInfo {
  id: string;
  name: string;
  shortCode: string;
  category: 'blood_lab' | 'imaging' | 'cardiac_resp' | 'pathology_scope';
  department: string;
  prep: string;
  sampleOrMethod: string;
  tat: string;
  priceRangeINR: string;
  whatItChecks: string;
  recommendedAddon: 'blood_test' | 'xray_scan' | 'report_collection';
}

export const INDIA_DIAGNOSTICS_CATALOG: DiagnosticTestInfo[] = [
  {
    id: 'cbc',
    name: 'Complete Blood Count (CBC)',
    shortCode: 'CBC',
    category: 'blood_lab',
    department: 'General Medicine / Pathology',
    prep: 'No fasting required.',
    sampleOrMethod: 'Venous blood (EDTA tube)',
    tat: '2–6 hours',
    priceRangeINR: '₹250–₹500',
    whatItChecks: 'Hemoglobin (anemia), WBC (infection), and platelets (dengue/bleeding risk).',
    recommendedAddon: 'blood_test',
  },
  {
    id: 'hba1c',
    name: 'HbA1c (3-Month Sugar Average)',
    shortCode: 'HbA1c',
    category: 'blood_lab',
    department: 'Diabetology / Endocrinology',
    prep: 'No fasting required.',
    sampleOrMethod: 'Venous blood',
    tat: '6–12 hours',
    priceRangeINR: '₹350–₹750',
    whatItChecks: 'Long-term blood glucose control over the past 2–3 months.',
    recommendedAddon: 'blood_test',
  },
  {
    id: 'fbs_ppbs',
    name: 'Fasting & Post-Prandial Blood Sugar',
    shortCode: 'FBS / PPBS',
    category: 'blood_lab',
    department: 'Diabetology / General Medicine',
    prep: '8–10 hrs fasting (plain water allowed); PPBS exactly 2 hrs after meal start.',
    sampleOrMethod: 'Venous blood (fluoride tube)',
    tat: '2–4 hours',
    priceRangeINR: '₹120–₹280',
    whatItChecks: 'Diabetes screening and daily glucose response to meals.',
    recommendedAddon: 'blood_test',
  },
  {
    id: 'lipid',
    name: 'Lipid Profile (Cholesterol Panel)',
    shortCode: 'LIPID',
    category: 'blood_lab',
    department: 'Cardiology / General Medicine',
    prep: '10–12 hrs overnight fasting recommended (water allowed).',
    sampleOrMethod: 'Venous blood',
    tat: '4–8 hours',
    priceRangeINR: '₹450–₹1,100',
    whatItChecks: 'Total cholesterol, LDL, HDL, and triglycerides for heart risk.',
    recommendedAddon: 'blood_test',
  },
  {
    id: 'lft',
    name: 'Liver Function Test (LFT)',
    shortCode: 'LFT',
    category: 'blood_lab',
    department: 'Gastroenterology / Medicine',
    prep: 'No strict fasting; avoid alcohol 24 hrs prior.',
    sampleOrMethod: 'Venous blood',
    tat: '4–8 hours',
    priceRangeINR: '₹450–₹1,000',
    whatItChecks: 'Bilirubin, SGOT/AST, SGPT/ALT, ALP, and albumin levels.',
    recommendedAddon: 'blood_test',
  },
  {
    id: 'kft',
    name: 'Kidney / Renal Function Test (KFT / RFT)',
    shortCode: 'KFT / RFT',
    category: 'blood_lab',
    department: 'Nephrology / Urology',
    prep: 'No fasting required. Drink normal water.',
    sampleOrMethod: 'Venous blood',
    tat: '4–8 hours',
    priceRangeINR: '₹450–₹1,000',
    whatItChecks: 'Creatinine, urea, uric acid, and electrolytes (required before CT/MRI contrast).',
    recommendedAddon: 'blood_test',
  },
  {
    id: 'thyroid',
    name: 'Thyroid Profile (T3, T4, TSH)',
    shortCode: 'TFT / TSH',
    category: 'blood_lab',
    department: 'Endocrinology / ENT',
    prep: 'Early morning sample preferred; tell lab if taking thyroxine tablet.',
    sampleOrMethod: 'Venous blood',
    tat: '6–18 hours',
    priceRangeINR: '₹400–₹950',
    whatItChecks: 'Hypo- or hyper-thyroidism affecting energy, weight, and heart rate.',
    recommendedAddon: 'blood_test',
  },
  {
    id: 'dengue',
    name: 'Dengue NS1, IgM & Platelet Panel',
    shortCode: 'NS1 / IgM',
    category: 'blood_lab',
    department: 'Infectious Disease / Medicine',
    prep: 'No fasting required. Mention exact fever day count.',
    sampleOrMethod: 'Venous blood',
    tat: '2–6 hours',
    priceRangeINR: '₹600–₹1,600',
    whatItChecks: 'Detects early NS1 antigen (Days 1–5) or IgM antibodies (Day 5+) with platelets.',
    recommendedAddon: 'blood_test',
  },
  {
    id: 'crp_esr',
    name: 'CRP & ESR (Inflammation Markers)',
    shortCode: 'CRP / ESR',
    category: 'blood_lab',
    department: 'Medicine / Rheumatology / Ortho',
    prep: 'No fasting required.',
    sampleOrMethod: 'Venous blood',
    tat: '4–8 hours',
    priceRangeINR: '₹350–₹800',
    whatItChecks: 'Monitors infection, post-op inflammation, or autoimmune flare-ups.',
    recommendedAddon: 'blood_test',
  },
  {
    id: 'ddimer',
    name: 'D-Dimer & Coagulation (PT/INR)',
    shortCode: 'D-Dimer / INR',
    category: 'blood_lab',
    department: 'Cardiology / Hematology / Surgery',
    prep: 'Disclose blood thinners (warfarin, apixaban, aspirin).',
    sampleOrMethod: 'Venous blood (citrate tube)',
    tat: '2–6 hours',
    priceRangeINR: '₹700–₹1,600',
    whatItChecks: 'Screens clot risk (DVT/PE) and surgical bleeding safety.',
    recommendedAddon: 'blood_test',
  },
  {
    id: 'troponin',
    name: 'Troponin-I (Emergency Cardiac Marker)',
    shortCode: 'Trop-I',
    category: 'blood_lab',
    department: 'Emergency / Cardiology',
    prep: 'Urgent — no preparation needed.',
    sampleOrMethod: 'Venous blood (stat)',
    tat: '30–90 mins',
    priceRangeINR: '₹900–₹2,200',
    whatItChecks: 'Checks heart muscle injury during chest pain evaluation.',
    recommendedAddon: 'blood_test',
  },
  {
    id: 'vit_db',
    name: 'Vitamin D3 (25-OH) & Vitamin B12',
    shortCode: 'Vit D / B12',
    category: 'blood_lab',
    department: 'Ortho / Neurology / Medicine',
    prep: 'No strict fasting required.',
    sampleOrMethod: 'Venous blood',
    tat: '12–24 hours',
    priceRangeINR: '₹1,100–₹2,600',
    whatItChecks: 'Assesses bone health, fatigue, tingling nerves, and anemia causes.',
    recommendedAddon: 'blood_test',
  },
  {
    id: 'electrolytes',
    name: 'Serum Electrolytes (Na+, K+, Cl-)',
    shortCode: 'Na/K/Cl',
    category: 'blood_lab',
    department: 'Medicine / Nephrology / ICU',
    prep: 'No fasting required.',
    sampleOrMethod: 'Venous blood',
    tat: '2–4 hours',
    priceRangeINR: '₹250–₹600',
    whatItChecks: 'Hydration, vomiting/diarrhea balance, and heart-safe potassium levels.',
    recommendedAddon: 'blood_test',
  },
  {
    id: 'urine_rm',
    name: 'Urine Routine & Microscopy (R/M)',
    shortCode: 'Urine R/M',
    category: 'blood_lab',
    department: 'Urology / Nephrology / Medicine',
    prep: 'Use midstream morning sample in sterile container.',
    sampleOrMethod: 'Urine sample',
    tat: '2–4 hours',
    priceRangeINR: '₹120–₹300',
    whatItChecks: 'Detects UTI, protein leakage, sugar, blood cells, or crystals.',
    recommendedAddon: 'blood_test',
  },
  {
    id: 'xray',
    name: 'Digital X-Ray (Chest / Spine / Joints)',
    shortCode: 'X-Ray',
    category: 'imaging',
    department: 'Radiology / Orthopedics / Pulmo',
    prep: 'Remove necklaces, zippers, belts; inform tech if pregnant.',
    sampleOrMethod: 'Low-dose X-ray imaging',
    tat: '20–60 mins',
    priceRangeINR: '₹300–₹900',
    whatItChecks: 'Fractures, lung infections, arthritis, or chest fluid.',
    recommendedAddon: 'xray_scan',
  },
  {
    id: 'usg',
    name: 'Ultrasound (USG Abdomen / Pelvis / Doppler)',
    shortCode: 'USG',
    category: 'imaging',
    department: 'Radiology / OBG / Gastro',
    prep: 'Pelvis: drink 4–5 glasses of water (full bladder). Upper abdomen: 4–6 hrs fasting.',
    sampleOrMethod: 'Radiation-free sound wave scan',
    tat: '30–90 mins',
    priceRangeINR: '₹800–₹2,500',
    whatItChecks: 'Gallstones, kidney stones, liver, uterus, pregnancy, or DVT vein flow.',
    recommendedAddon: 'xray_scan',
  },
  {
    id: 'ct',
    name: 'CT Scan (Plain / Contrast)',
    shortCode: 'CT',
    category: 'imaging',
    department: 'Radiology / Neurology / Trauma',
    prep: 'Contrast CT needs 4 hrs fasting + recent creatinine report & allergy check.',
    sampleOrMethod: 'Cross-sectional X-ray tomography',
    tat: '2–12 hours',
    priceRangeINR: '₹2,200–₹8,500',
    whatItChecks: 'Detailed brain, chest, abdomen, stone, or trauma imaging.',
    recommendedAddon: 'xray_scan',
  },
  {
    id: 'mri',
    name: 'MRI Scan (Brain / Spine / Knee)',
    shortCode: 'MRI',
    category: 'imaging',
    department: 'Radiology / Neurology / Ortho',
    prep: 'Remove ALL metal; declare pacemakers, cochlear implants, or surgical clips.',
    sampleOrMethod: 'Magnetic resonance (no radiation, 20–45 min)',
    tat: '6–24 hours',
    priceRangeINR: '₹4,500–₹12,000',
    whatItChecks: 'Ligament tears, disc prolapse, stroke, soft tissue, and tumor detail.',
    recommendedAddon: 'xray_scan',
  },
  {
    id: 'mammography',
    name: 'Digital Mammography / Sono-Mammo',
    shortCode: 'Mammo',
    category: 'imaging',
    department: 'Radiology / Oncology / OBG',
    prep: 'Avoid deodorant/talcum powder on scan day; wear 2-piece outfit.',
    sampleOrMethod: 'Breast imaging',
    tat: '4–24 hours',
    priceRangeINR: '₹1,500–₹4,000',
    whatItChecks: 'Preventive breast screening and lump evaluation.',
    recommendedAddon: 'xray_scan',
  },
  {
    id: 'dexa',
    name: 'DEXA Bone Mineral Density Scan',
    shortCode: 'DEXA',
    category: 'imaging',
    department: 'Orthopedics / Endocrinology',
    prep: 'Stop calcium supplements 24 hrs prior; wear metal-free clothes.',
    sampleOrMethod: 'Low-dose hip/spine scan',
    tat: '1–4 hours',
    priceRangeINR: '₹1,500–₹3,500',
    whatItChecks: 'Osteopenia and osteoporosis fracture risk screening.',
    recommendedAddon: 'xray_scan',
  },
  {
    id: 'ecg',
    name: '12-Lead ECG (Electrocardiogram)',
    shortCode: 'ECG',
    category: 'cardiac_resp',
    department: 'Cardiology / Emergency',
    prep: 'No fasting; wear loose top and relax quietly for 5 minutes.',
    sampleOrMethod: 'Chest/limb electrode tracing (5 min)',
    tat: 'Immediate–30 mins',
    priceRangeINR: '₹200–₹600',
    whatItChecks: 'Heart rhythm, ischemia, atrial fibrillation, and pre-op fitness.',
    recommendedAddon: 'xray_scan',
  },
  {
    id: 'echo',
    name: '2D Echo & Color Doppler',
    shortCode: '2D Echo',
    category: 'cardiac_resp',
    department: 'Cardiology',
    prep: 'No fasting needed. Bring old ECG/Echo reports.',
    sampleOrMethod: 'Cardiac ultrasound (20 min)',
    tat: '30–90 mins',
    priceRangeINR: '₹1,500–₹3,800',
    whatItChecks: 'Heart pumping strength (EF%), valves, and wall motion.',
    recommendedAddon: 'xray_scan',
  },
  {
    id: 'tmt',
    name: 'Treadmill Test (Stress ECG)',
    shortCode: 'TMT',
    category: 'cardiac_resp',
    department: 'Cardiology',
    prep: 'Light meal 2 hrs prior; wear sports shoes; ask doctor about beta-blocker dose.',
    sampleOrMethod: 'Supervised walking ECG',
    tat: '1–2 hours',
    priceRangeINR: '₹1,500–₹3,500',
    whatItChecks: 'Exercise-induced blood flow restriction in coronary arteries.',
    recommendedAddon: 'report_collection',
  },
  {
    id: 'pft',
    name: 'PFT / Spirometry (Lung Function)',
    shortCode: 'PFT',
    category: 'cardiac_resp',
    department: 'Pulmonology',
    prep: 'Avoid heavy meal 2 hrs prior; check whether to hold morning inhaler.',
    sampleOrMethod: 'Controlled blowing mouthpiece test',
    tat: '30–60 mins',
    priceRangeINR: '₹700–₹2,000',
    whatItChecks: 'Asthma, COPD, airway obstruction, and pre-surgery lung capacity.',
    recommendedAddon: 'report_collection',
  },
  {
    id: 'abg',
    name: 'Arterial Blood Gas (ABG)',
    shortCode: 'ABG',
    category: 'cardiac_resp',
    department: 'Critical Care / Pulmonology',
    prep: 'No fasting; note oxygen flow rate if on O2.',
    sampleOrMethod: 'Arterial wrist blood draw',
    tat: '15–45 mins',
    priceRangeINR: '₹600–₹1,400',
    whatItChecks: 'Blood oxygen, carbon dioxide, and pH acid-base balance.',
    recommendedAddon: 'blood_test',
  },
  {
    id: 'biopsy',
    name: 'FNAC / Tissue Biopsy (Histopathology)',
    shortCode: 'Biopsy',
    category: 'pathology_scope',
    department: 'Pathology / Oncology / Surgery',
    prep: 'Disclose blood thinners; brief local anesthesia may be used.',
    sampleOrMethod: 'Small cell/tissue sample analysis',
    tat: '3–7 working days',
    priceRangeINR: '₹1,200–₹6,500',
    whatItChecks: 'Confirms benign vs infectious vs cancerous tissue definitively.',
    recommendedAddon: 'report_collection',
  },
  {
    id: 'endoscopy',
    name: 'Upper GI Endoscopy / Colonoscopy',
    shortCode: 'OGD / Scope',
    category: 'pathology_scope',
    department: 'Gastroenterology',
    prep: 'OGD: 6–8 hrs fasting. Colonoscopy: prescribed bowel prep liquid day before. Escort required after sedation.',
    sampleOrMethod: 'Camera scope (day-care)',
    tat: 'Same day (biopsy 4–7 days)',
    priceRangeINR: '₹2,500–₹12,000',
    whatItChecks: 'Ulcers, gastritis, bleeding, polyps, or colorectal screening.',
    recommendedAddon: 'report_collection',
  },
  {
    id: 'audiometry',
    name: 'Pure Tone Audiometry & ENT Scope',
    shortCode: 'PTA / ENT',
    category: 'pathology_scope',
    department: 'ENT (Otorhinolaryngology)',
    prep: 'Avoid loud headphones 12 hrs prior.',
    sampleOrMethod: 'Sound booth hearing check',
    tat: 'Same day',
    priceRangeINR: '₹500–₹1,800',
    whatItChecks: 'Hearing loss type/severity and ear/sinus/throat structure.',
    recommendedAddon: 'report_collection',
  },
];

export interface IndiaDepartmentInfo {
  id: string;
  name: string;
  focus: string;
  commonSymptoms: string[];
  commonTests: string[];
  helpfulLabel: string;
  helpfulUrl: string;
  linkedCareDeptId?: string;
}

export const INDIA_DEPARTMENTS_DIRECTORY: IndiaDepartmentInfo[] = [
  { id: 'gen_med', name: 'General Medicine (Internal Medicine)', focus: 'Fever, infections (dengue/typhoid), hypertension, anemia, adult diagnostics', commonSymptoms: ['Persistent fever', 'Body ache', 'Fatigue', 'High BP', 'Headache'], commonTests: ['CBC', 'Dengue NS1', 'LFT', 'KFT', 'Chest X-Ray'], helpfulLabel: 'ICMR Clinical Guidelines', helpfulUrl: 'https://www.icmr.gov.in/' },
  { id: 'gen_surg', name: 'General & Laparoscopic Surgery', focus: 'Appendicitis, gallbladder, hernia, piles/fissure, wound care, day-care surgeries', commonSymptoms: ['Right lower belly pain', 'Groin bulge', 'Gallstone pain', 'Non-healing wound'], commonTests: ['USG Abdomen', 'CBC', 'PT/INR', 'ECG'], helpfulLabel: 'WHO Safe Surgery', helpfulUrl: 'https://www.who.int/health-topics/surgery', linkedCareDeptId: 'gastro' },
  { id: 'ortho', name: 'Orthopedics, Spine & Joint Replacement', focus: 'Fractures, knee/hip replacement, ACL arthroscopy, back pain, physiotherapy', commonSymptoms: ['Joint swelling', 'Knee pain', 'Back/sciatica pain', 'Injury / fracture'], commonTests: ['X-Ray', 'MRI Knee/Spine', 'DEXA', 'Vitamin D3'], helpfulLabel: 'WHO Musculoskeletal Care', helpfulUrl: 'https://www.who.int/news-room/fact-sheets/detail/musculoskeletal-conditions', linkedCareDeptId: 'ortho' },
  { id: 'cardio', name: 'Cardiology & Cardiothoracic (CTVS)', focus: 'Chest pain, ECG/echo, angioplasty, stent, bypass surgery & cardiac rehab', commonSymptoms: ['Chest pressure', 'Shortness of breath', 'Palpitations', 'Leg swelling'], commonTests: ['ECG', '2D Echo', 'Troponin-I', 'TMT', 'Lipid'], helpfulLabel: 'WHO Heart Health', helpfulUrl: 'https://www.who.int/health-topics/cardiovascular-diseases', linkedCareDeptId: 'cardio' },
  { id: 'neuro', name: 'Neurology & Neurosurgery', focus: 'Stroke rehab, headache/migraine, epilepsy, spine disc, head injury', commonSymptoms: ['Sudden numbness', 'Slurred speech', 'Severe migraine', 'Dizziness', 'Seizure'], commonTests: ['MRI Brain', 'CT Brain', 'B12', 'EEG'], helpfulLabel: 'WHO Stroke & Brain Health', helpfulUrl: 'https://www.who.int/health-topics/neurological-disorders', linkedCareDeptId: 'neuro' },
  { id: 'obg', name: 'Obstetrics, Gynecology & Maternity', focus: 'Pregnancy, normal/C-section delivery, PCOS, fibroids, women screening', commonSymptoms: ['Missed period', 'Pelvic pain', 'Heavy bleeding', 'Morning sickness'], commonTests: ['USG Pelvis', 'CBC', 'TSH', 'Mammography'], helpfulLabel: 'MoHFW Maternal Health', helpfulUrl: 'https://nhm.gov.in/', linkedCareDeptId: 'maternity' },
  { id: 'pedia', name: 'Pediatrics, Neonatology & NICU', focus: 'Childhood fever, vaccination, newborn jaundice, growth & respiratory care', commonSymptoms: ['Child fever', 'Wheezing/cough', 'Vomiting', 'Poor weight gain', 'Rash'], commonTests: ['CBC', 'CRP', 'Urine R/M'], helpfulLabel: 'IAP / NHM Immunization', helpfulUrl: 'https://nhm.gov.in/', linkedCareDeptId: 'pediatrics' },
  { id: 'onco', name: 'Oncology (Medical, Surgical & Radiation)', focus: 'Cancer screening, chemotherapy day-care, radiation & palliative care', commonSymptoms: ['Unexplained lump', 'Sudden weight loss', 'Persistent cough', 'Abnormal bleeding'], commonTests: ['Biopsy', 'CT/MRI', 'Mammography', 'CBC'], helpfulLabel: 'ICMR National Cancer Registry', helpfulUrl: 'https://www.ncdirindia.org/', linkedCareDeptId: 'oncology' },
  { id: 'nephro', name: 'Nephrology & Dialysis Unit', focus: 'Chronic kidney disease (CKD), hemodialysis, electrolyte balance, transplants', commonSymptoms: ['Foamy urine', 'Face/ankle puffiness', 'Low urine output', 'High creatinine'], commonTests: ['KFT', 'Electrolytes', 'Urine R/M', 'USG KUB'], helpfulLabel: 'MoHFW National Dialysis Program', helpfulUrl: 'https://nhm.gov.in/', linkedCareDeptId: 'nephro' },
  { id: 'gastro', name: 'Gastroenterology & Hepatology', focus: 'Acidity, ulcers, fatty liver, jaundice, gallstones, endoscopy', commonSymptoms: ['Severe acidity', 'Yellow eyes (jaundice)', 'Upper belly pain', 'Bloating'], commonTests: ['LFT', 'USG Abdomen', 'Endoscopy'], helpfulLabel: 'WHO Digestive & Hepatitis Info', helpfulUrl: 'https://www.who.int/health-topics/hepatitis', linkedCareDeptId: 'gastro' },
  { id: 'pulmo', name: 'Pulmonology & Sleep Medicine', focus: 'Asthma, COPD, pneumonia, TB screening, post-ICU breathing therapy', commonSymptoms: ['Persistent cough', 'Wheezing', 'Chest tightness', 'Low SpO2', 'Snoring'], commonTests: ['Chest X-Ray', 'PFT', 'ABG', 'CT Chest'], helpfulLabel: 'NTEP India TB Care', helpfulUrl: 'https://tbcindia.mohfw.gov.in/', linkedCareDeptId: 'pulmo' },
  { id: 'uro', name: 'Urology & Andrology', focus: 'Kidney stones, prostate (BPH), UTI, circumcision/ZSR day-care', commonSymptoms: ['Burning urination', 'Flank/stone pain', 'Blood in urine', 'Frequent night urge'], commonTests: ['USG KUB', 'Urine R/M', 'KFT'], helpfulLabel: 'AIIMS Patient Info', helpfulUrl: 'https://www.aiims.edu/' },
  { id: 'ent', name: 'ENT (Otorhinolaryngology)', focus: 'Sinusitis, tonsils, ear infections, vertigo, hearing aids', commonSymptoms: ['Ear pain/ringing', 'Blocked sinus', 'Sore throat', 'Spinning vertigo'], commonTests: ['Audiometry', 'CT PNS', 'ENT Scope'], helpfulLabel: 'WHO Hearing Care', helpfulUrl: 'https://www.who.int/health-topics/hearing-loss' },
  { id: 'ophth', name: 'Ophthalmology (Eye Care)', focus: 'Cataract, glaucoma, diabetic retina check, LASIK & emergencies', commonSymptoms: ['Blurred vision', 'Red painful eye', 'Halos around lights', 'Floaters'], commonTests: ['Retina OCT', 'Slit Lamp', 'HbA1c'], helpfulLabel: 'MoHFW Blindness Control', helpfulUrl: 'https://npcbvi.mohfw.gov.in/' },
  { id: 'endo', name: 'Endocrinology & Diabetology', focus: 'Type 1/2 diabetes, thyroid, adrenal/hormonal disorders, foot care', commonSymptoms: ['Excess thirst/urine', 'Unexplained weight change', 'Numb feet', 'Hair fall'], commonTests: ['HbA1c', 'FBS/PPBS', 'Thyroid Profile'], helpfulLabel: 'WHO Diabetes Guide', helpfulUrl: 'https://www.who.int/health-topics/diabetes' },
  { id: 'derm', name: 'Dermatology & Wound Care', focus: 'Skin rashes, eczema, fungal infections, burns, allergy testing', commonSymptoms: ['Itchy rash', 'Spreading redness', 'Blisters', 'Severe dandruff/hives'], commonTests: ['Patch Test', 'Biopsy', 'CBC'], helpfulLabel: 'WHO Skin Health', helpfulUrl: 'https://www.who.int/' },
  { id: 'psych', name: 'Psychiatry & Behavioral Health', focus: 'Anxiety, depression, sleep disorders, caregiver burnout & counseling', commonSymptoms: ['Insomnia', 'Persistent worry', 'Low mood', 'Caregiver exhaustion'], commonTests: ['TSH', 'Vitamin B12/D3'], helpfulLabel: 'Tele-MANAS India (14416)', helpfulUrl: 'https://telemanas.mohfw.gov.in/' },
  { id: 'er_icu', name: 'Emergency, Trauma & Critical Care (ICU)', focus: '24/7 life support, stroke/heart attack golden hour, poisoning, ventilators', commonSymptoms: ['Crushing chest pain', 'Heavy bleeding', 'Unconscious', 'Road accident'], commonTests: ['ABG', 'Troponin-I', 'CT Stat', 'Electrolytes'], helpfulLabel: 'TN 108 / 112 Emergency', helpfulUrl: 'https://www.tnhealth.tn.gov.in/', linkedCareDeptId: 'emergency' },
];

export interface IndiaHealthStandard {
  id: string;
  acronym: string;
  title: string;
  category: 'Digital Health' | 'Public Scheme' | 'Regulation & Quality';
  summary: string;
  url: string;
}

export const INDIA_HEALTHCARE_SYSTEMS: IndiaHealthStandard[] = [
  {
    id: 'abdm',
    acronym: 'ABDM / ABHA',
    title: 'Ayushman Bharat Digital Mission & 14-digit Health ID',
    category: 'Digital Health',
    summary: 'Connects patient records across hospitals, labs, and clinics with consent using your ABHA ID, HFR (hospital registry), and HPR (doctor registry).',
    url: 'https://abdm.gov.in/',
  },
  {
    id: 'nhcx',
    acronym: 'NHCX',
    title: 'National Health Claims Exchange (FHIR R4)',
    category: 'Digital Health',
    summary: 'Standardizes digital Pre-Auth, Query, Enhancement, and Final Settlement messages between hospitals and insurers/TPAs.',
    url: 'https://nhcx.abdm.gov.in/',
  },
  {
    id: 'pmjay',
    acronym: 'PM-JAY',
    title: 'Ayushman Bharat Pradhan Mantri Jan Arogya Yojana',
    category: 'Public Scheme',
    summary: 'Public cashless hospitalization cover for eligible families at empanelled public and private hospitals across India.',
    url: 'https://pmjay.gov.in/',
  },
  {
    id: 'cmchis',
    acronym: 'TN CMCHIS',
    title: 'Tamil Nadu Chief Minister Comprehensive Health Insurance',
    category: 'Public Scheme',
    summary: 'State cashless health coverage across empanelled Chennai and Tamil Nadu hospitals for eligible residents (verify card & package eligibility at hospital desk).',
    url: 'https://www.cmchistn.com/',
  },
  {
    id: 'irdai',
    acronym: 'IRDAI SLA',
    title: 'Cashless Pre-Auth (1h) & Discharge Clearance (3h) Guidance',
    category: 'Regulation & Quality',
    summary: 'IRDAI guidelines encourage insurers to decide cashless pre-auths within ~1 hour and final discharge authorizations within ~3 hours once complete documents are received.',
    url: 'https://irdai.gov.in/',
  },
  {
    id: 'nabh',
    acronym: 'NABH',
    title: 'National Accreditation Board for Hospitals',
    category: 'Regulation & Quality',
    summary: 'Indian quality benchmark for patient safety, infection control, medication checks, and hospital nursing standards.',
    url: 'https://nabh.co/',
  },
  {
    id: 'nabl',
    acronym: 'NABL',
    title: 'National Accreditation Board for Testing & Calibration Labs',
    category: 'Regulation & Quality',
    summary: 'Indicates diagnostic labs maintain calibrated analyzers and validated testing quality control.',
    url: 'https://nabl-india.org/',
  },
  {
    id: 'aiims_icmr',
    acronym: 'AIIMS / ICMR / WHO',
    title: 'Public Clinical Guidelines & Health Literacy Portals',
    category: 'Regulation & Quality',
    summary: 'Authoritative Indian & global clinical education references for patients and caregivers.',
    url: 'https://www.icmr.gov.in/',
  },
];
