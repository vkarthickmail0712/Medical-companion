import type { LocalizedText } from '../i18n/LanguageContext';

export interface SymptomInferenceCase {
  id: string;
  symptom: LocalizedText;
  category: 'Cardiorespiratory' | 'Fever & Infection' | 'Neuro & Metabolic' | 'GI & Renal' | 'MSK & Skin';
  urgency: 'Routine' | 'Prompt' | 'Emergency Check';
  durationPattern: string;
  keyQuestions: string[];
  interferences: string[];
  inferences: string[];
  recommendedDiagnosis: string[];
  deviceToTest: string;
  bedsideApproach: string;
  redFlag: string;
  specialistDept: string;
}

export type MatrixCategory =
  | 'Routine Vitals'
  | 'Hematology'
  | 'Metabolic & Sugar'
  | 'Cardiac'
  | 'Kidney & Liver'
  | 'Thyroid & Immunity'
  | 'Urine & Infection';

export interface VitalOrTestRow {
  id: string;
  category: MatrixCategory;
  name: string;
  unit: string;
  lowValue: string;
  expectedNormal: string;
  slightHigh: string;
  highCritical: string;
  deviceOrMethod: string;
  diseasesToTestFor: string;
  triageUrgency: number; // 1–10 (for Gartner quadrant Y-axis)
  diagnosticYield: number; // 1–10 (for Gartner quadrant X-axis)
}

export interface VitalTechniqueGuide {
  id: string;
  vital: LocalizedText;
  targetNormal: string;
  device: string;
  steps: string[];
  commonMistakes: string[];
  doubleCheck: string;
}

export interface GartnerClinicalNode {
  id: string;
  cluster: LocalizedText;
  quadrant: 'Act Immediately' | 'High-Yield Workup' | 'Targeted Monitoring' | 'Baseline Screen';
  urgencyScore: number; // 10–95
  certaintyScore: number; // 10–95
  keyFacts: string;
  symptoms: string;
  potentialDiseases: string;
  potentialTests: string[];
  primaryDevice: string;
}

export const SYMPTOM_INFERENCE_CASES: SymptomInferenceCase[] = [
  {
    id: 'inf-fever',
    symptom: { en: 'Acute Fever & Body Ache', ta: 'திடீர் காய்ச்சல் & உடல் வலி', hi: 'तेज़ बुखार और बदन दर्द' },
    category: 'Fever & Infection',
    urgency: 'Prompt',
    durationPattern: 'Day 1–3 (Viral / Dengue) vs Day 5+ (Typhoid / Malaria / Bacterial)',
    keyQuestions: [
      'Exact temperature peak, chills/rigors, or retro-orbital eye pain?',
      'Any rash, gum bleeding, persistent vomiting, or low urine output?',
      'Recent travel, mosquito exposure, or sick contacts at home?',
    ],
    interferences: [
      'Paracetamol / NSAIDs taken before clinic visit temporarily mask true fever curve',
      'Single Widal test in week 1 gives frequent false positives in India',
      'Steroids can suppress fever and falsely spike WBC counts',
    ],
    inferences: [
      'High continuous fever + retro-orbital pain + falling platelets → suspect Dengue',
      'Periodic chills/rigors with sweating → consider Malaria or UTI/Sepsis',
      'Step-ladder fever > 5 days with relative bradycardia → consider Enteric (Typhoid) Fever',
    ],
    recommendedDiagnosis: [
      'CBC with Platelets & PCV (Hematocrit)',
      'Dengue NS1 (Day 1–4) or IgM (Day 5+)',
      'Peripheral Smear / Rapid Malaria Antigen',
      'Urine Routine / Blood Culture if persistent > 4 days',
    ],
    deviceToTest: 'Oral/Tympanic Digital Thermometer, BP Cuff (pulse pressure), Hematocrit Centrifuge / Analyzer',
    bedsideApproach: 'Record fever trend every 6 hrs before antipyretics. Check BP + capillary refill + tourniquet sign for plasma leak clues in dengue season.',
    redFlag: 'Drowsiness, severe abdominal pain, persistent vomiting, bleeding, cold hands, or BP narrowing (<20 mmHg pulse pressure).',
    specialistDept: 'General Medicine / Infectious Diseases',
  },
  {
    id: 'inf-chest',
    symptom: { en: 'Chest Pain or Tightness', ta: 'நெஞ்சு வலி அல்லது இறுக்கம்', hi: 'सीने में दर्द या जकड़न' },
    category: 'Cardiorespiratory',
    urgency: 'Emergency Check',
    durationPattern: 'Sudden onset pressure radiating to arm/jaw vs sharp pleuritic vs post-meal burning',
    keyQuestions: [
      'Is it squeezing/heavy pressure during exertion, or sharp pain only when pressing/breathing?',
      'Any sweating, nausea, jaw/left-arm radiation, or shortness of breath?',
      'Known diabetes, BP, smoking, or prior heart stent?',
    ],
    interferences: [
      'Diabetic or elderly patients often have "silent" heart attacks (breathlessness or fatigue without pain)',
      'Antacid relief does NOT safely rule out cardiac ischemia',
      'Anxiety panic attacks can mimic palpitations and chest tightness',
    ],
    inferences: [
      'Pressure + sweating + radiating pain → Acute Coronary Syndrome (MI / Angina) until ruled out',
      'Sharp pain worsening with deep breath + fast HR → Pulmonary Embolism or Pleurisy',
      'Burning retrosternal pain after spicy meal lying flat → GERD / Gastritis',
    ],
    recommendedDiagnosis: [
      '12-Lead ECG within 10 minutes (repeat at 15–30 min if dynamic)',
      'High-sensitivity Troponin I/T (baseline + 1–3 hr serial)',
      'Chest X-ray & SpO2 monitoring; D-dimer if PE suspected',
    ],
    deviceToTest: '12-Lead ECG Machine, Multiparameter Monitor (BP/SpO2/HR), Point-of-Care Troponin Reader',
    bedsideApproach: 'Seat or semi-recline calmly, check bilateral BP & SpO2 immediately, capture clean 12-lead ECG before giving anything orally. Call 108/112 if ischemic signs.',
    redFlag: 'Crushing pain > 15 min, sweating, breathlessness, syncope, BP < 90/60, or SpO2 < 94%.',
    specialistDept: 'Emergency / Cardiology',
  },
  {
    id: 'inf-breathless',
    symptom: { en: 'Breathlessness & Wheezing', ta: 'மூச்சுத்திணறல் & இழுப்பு', hi: 'सांस फूलना और घरघराहट' },
    category: 'Cardiorespiratory',
    urgency: 'Emergency Check',
    durationPattern: 'Sudden minutes (Asthma/Anaphylaxis/PE) vs progressive days (Heart Failure/Pneumonia/Anemia)',
    keyQuestions: [
      'Can the patient speak full sentences without pausing for breath?',
      'Wheeze (narrow airways), productive cough/fever (infection), or leg swelling/orthopnea (fluid overload)?',
      'Known asthma, COPD, kidney disease, or missed inhalers?',
    ],
    interferences: [
      'Dark nail polish, cold fingers, or motion artifacts give falsely low SpO2 readings',
      'Severe anemia causes breathlessness even when SpO2 reads 98–99%',
      'Carbon monoxide poisoning shows normal SpO2 on standard pulse oximeters',
    ],
    inferences: [
      'Expiratory wheeze + chest tightness → Asthma / COPD exacerbation',
      'Crackles + leg swelling + orthopnea (needs 2–3 pillows) → Heart Failure / Pulmonary Edema',
      'Fever + productive cough + unilateral chest findings → Pneumonia',
    ],
    recommendedDiagnosis: [
      'Pulse Oximetry (SpO2) & Peak Expiratory Flow (PEF)',
      'Chest X-ray (PA/AP view) & ABG if SpO2 < 92%',
      'CBC, CRP, BNP/NT-proBNP if heart failure suspected',
    ],
    deviceToTest: 'Pulse Oximeter (check waveform), Stethoscope (auscultate), Peak Flow Meter, Nebulizer',
    bedsideApproach: 'Count Respiratory Rate silently for 60 sec. Listen to bilateral air entry, wheeze, or basal crackles. Sit patient upright.',
    redFlag: 'RR > 28/min, SpO2 < 92%, blue lips/tongue, unable to speak words, or drowsiness.',
    specialistDept: 'Pulmonology / Emergency',
  },
  {
    id: 'inf-headache',
    symptom: { en: 'Sudden Headache or Dizziness', ta: 'திடீர் தலைவலி அல்லது தலைசுற்றல்', hi: 'अचानक सिरदर्द या चक्कर आना' },
    category: 'Neuro & Metabolic',
    urgency: 'Emergency Check',
    durationPattern: 'Thunderclap seconds vs gradual tension/sinus vs postural spinning (vertigo)',
    keyQuestions: [
      'Was onset "worst headache of life" in seconds, or gradual throbbing with nausea/light sensitivity?',
      'Any face droop, arm weakness, slurred speech (BE-FAST), or double vision?',
      'Room spinning on turning head (BPPV) vs lightheadedness on standing (BP/sugar drop)?',
    ],
    interferences: [
      'Severe hypoglycemia (low blood sugar) perfectly mimics stroke or fainting',
      'Uncontrolled BP spikes cause headache, but pain itself also spikes BP transiently',
      'Dehydration or skipped meals trigger migraine & postural dizziness',
    ],
    inferences: [
      'Sudden thunderclap / focal weakness / speech loss → Acute Stroke or Subarachnoid Bleed',
      'One-sided pulsing pain + aura + photophobia → Migraine',
      'Brief spinning triggered by head roll → Benign Paroxysmal Positional Vertigo (BPPV)',
    ],
    recommendedDiagnosis: [
      'Immediate Capillary Blood Glucose (Rule out hypoglycemia first!)',
      'Orthostatic BP (lying vs standing at 1 & 3 min)',
      'Non-contrast CT Brain immediately if stroke/thunderclap red flags',
    ],
    deviceToTest: 'Glucometer, Digital BP Cuff, Penlight (pupils), Otoscope / Reflex Hammer',
    bedsideApproach: 'Check capillary sugar & BP before anything else. Run BE-FAST stroke screen (Balance, Eyes, Face, Arm, Speech, Time).',
    redFlag: 'Sudden worst headache, neck stiffness + fever, unequal pupils, slurred speech, limb weakness, or fainting.',
    specialistDept: 'Neurology / Emergency',
  },
  {
    id: 'inf-abdo',
    symptom: { en: 'Abdominal Pain & Vomiting', ta: 'வயிற்று வலி & வாந்தி', hi: 'पेट दर्द और उल्टी' },
    category: 'GI & Renal',
    urgency: 'Prompt',
    durationPattern: 'Acute colicky waves (stone/bowel) vs focal RLQ (appendix) vs upper epigastric burning',
    keyQuestions: [
      'Exact location: upper middle, right-upper (gallbladder), right-lower (appendix), or loin-to-groin (kidney stone)?',
      'Fever, yellow eyes, blood in vomit/stool, or inability to pass gas?',
      'Last menstrual period (in women of childbearing age) to rule out ectopic pregnancy?',
    ],
    interferences: [
      'Inferior wall heart attack can present as pure upper stomach pain & nausea',
      'Strong painkillers given early hide rebound tenderness temporarily',
      'Constipation or gas can mimic appendicitis intensity briefly',
    ],
    inferences: [
      'Right-lower pain + nausea + low fever → Acute Appendicitis',
      'Right-upper pain after oily meal → Acute Cholecystitis / Gallstones',
      'Severe upper pain radiating to back + persistent vomiting → Acute Pancreatitis',
    ],
    recommendedDiagnosis: [
      'CBC, CRP, Amylase / Lipase & Liver Function Test (LFT)',
      'Abdominal & Pelvic Ultrasound (first-line, radiation-free)',
      'ECG if > 40 yrs or diabetic with epigastric pain; Urine Pregnancy Test if applicable',
    ],
    deviceToTest: 'Stethoscope (bowel sounds), Thermometer, Ultrasound Probe, Digital BP/HR Monitor',
    bedsideApproach: 'Inspect abdomen symmetry, gently auscultate bowel sounds before palpating. Always palpate painful quadrant last; watch for guarding/rigidity.',
    redFlag: 'Board-like rigid belly, vomiting blood/coffee-ground material, black tarry stools, fainting, or severe pain in pregnancy.',
    specialistDept: 'Gastroenterology / General Surgery',
  },
  {
    id: 'inf-jaundice',
    symptom: { en: 'Yellow Eyes & Dark Urine', ta: 'மஞ்சள் காமாலை & அடர்ந்த சிறுநீர்', hi: 'पीली आँखें और गहरा पीला पेशाब' },
    category: 'GI & Renal',
    urgency: 'Prompt',
    durationPattern: 'Viral prodrome (fatigue/nausea) vs painless progressive (biliary block) vs fever+chills (cholangitis)',
    keyQuestions: [
      'Are stools pale/clay-colored and is there intense skin itching (obstructive pattern)?',
      'History of contaminated water, alcohol, herbal supplements, or new TB/antibiotic drugs?',
      'High fever with shivering alongside yellow eyes?',
    ],
    interferences: [
      'Eating excessive carrots/papaya causes yellow skin palms (carotenemia) but white sclera!',
      'Warm tungsten/yellow room lighting masks mild scleral icterus — inspect in natural daylight',
      'Vitamin B-complex / Rifampicin turns urine bright yellow/orange without liver damage',
    ],
    inferences: [
      'High ALT/AST >> ALP → Hepatocellular injury (Hepatitis A/E/B, drug-induced, fatty liver)',
      'High ALP/GGT + pale stools + itching → Obstructive jaundice (gallstone / stricture / mass)',
      'Indirect bilirubin spike + low Hb + normal liver enzymes → Hemolysis / Gilbert syndrome',
    ],
    recommendedDiagnosis: [
      'Liver Function Test (Total/Direct Bilirubin, AST, ALT, ALP, GGT, Albumin)',
      'PT / INR (critical check for liver synthetic failure)',
      'Hepatitis A, E, B, C serology & Abdominal Ultrasound',
    ],
    deviceToTest: 'Daylight Exam Lamp, Automated Chemistry Analyzer, Ultrasound Scanner',
    bedsideApproach: 'Check upper sclera in natural white daylight. Palpate right costal margin gently for liver edge & check flapping tremor (asterixis) if drowsy.',
    redFlag: 'Confusion/sleepiness (hepatic encephalopathy), bleeding gums, high fever with rigors, or INR > 1.5.',
    specialistDept: 'Hepatology / Gastroenterology',
  },
  {
    id: 'inf-uti',
    symptom: { en: 'Burning Urine & Flank Pain', ta: 'சிறுநீர் எரிச்சல் & இடுப்பு வலி', hi: 'पेशाब में जलन और कमर के बगल दर्द' },
    category: 'GI & Renal',
    urgency: 'Prompt',
    durationPattern: 'Lower burning/frequency (Cystitis) vs fever + chills + flank pain (Pyelonephritis)',
    keyQuestions: [
      'Any fever, shivering, nausea, or one-sided back/loin tap tenderness?',
      'Cloudy/foul urine, visible blood, or difficulty passing urine (enlarged prostate)?',
      'Underlying diabetes, pregnancy, or recent catheterization?',
    ],
    interferences: [
      'Improper non-midstream sample contaminates urine with skin/vaginal epithelial cells',
      'Taking antibiotics before giving Urine Culture causes false-negative culture results',
      'Dehydration causes concentrated burning urine with NO infection',
    ],
    inferences: [
      'Burning + frequency, NO fever → Uncomplicated Lower UTI (Cystitis)',
      'Burning + fever + chills + flank pain → Acute Pyelonephritis (Kidney infection)',
      'Severe wave-like loin-to-groin pain + microscopic blood → Kidney Stone (Urolithiasis)',
    ],
    recommendedDiagnosis: [
      'Midstream Clean-Catch Urine Routine & Microscopy (Nitrite, Leukocyte esterase, Pus cells)',
      'Urine Culture & Sensitivity (before first antibiotic dose!)',
      'Serum Creatinine & KUB Ultrasound if recurrent, febrile, or stone suspected',
    ],
    deviceToTest: 'Urine Dipstick Strip / Analyzer, Thermometer, Ultrasound (KUB)',
    bedsideApproach: 'Teach strict midstream collection (discard first trickle). Check BP & HR for early sepsis signs in elderly or diabetic patients.',
    redFlag: 'High fever + rigors, confusion, BP drop, zero urine output, or pregnant patient with UTI symptoms.',
    specialistDept: 'Urology / Nephrology / General Medicine',
  },
  {
    id: 'inf-fatigue',
    symptom: { en: 'Persistent Fatigue & Pallor', ta: 'தொடர் சோர்வு & வெளிறிய தோல்', hi: 'लगातार थकान और पीलापन' },
    category: 'Neuro & Metabolic',
    urgency: 'Routine',
    durationPattern: 'Weeks to months progressive tiredness, hair fall, cold intolerance, or breathlessness on stairs',
    keyQuestions: [
      'Heavy menstrual periods, dark stools, vegetarian diet, or frequent antacid/PPI use?',
      'Unexplained weight change, constipation/heat intolerance, or daytime snoring?',
      'Recent viral illness or new BP/diabetes/mood medicines?',
    ],
    interferences: [
      'Normal Hemoglobin can hide early Iron deficiency (low Ferritin appears first!)',
      'Severe dehydration falsely elevates Hemoglobin & Hematocrit',
      'Poor sleep or chronic stress produces identical tiredness with clean labs',
    ],
    inferences: [
      'Low Hb + Low MCV + Low Ferritin → Iron Deficiency Anemia (evaluate GI/menstrual source)',
      'Low Hb + High MCV + tingling feet → Vitamin B12 or Folate Deficiency',
      'Elevated TSH + weight gain + dry skin → Hypothyroidism',
    ],
    recommendedDiagnosis: [
      'CBC with MCV, MCH, RDW & Peripheral Blood Smear',
      'Iron Panel (Ferritin, TSAT) & Vitamin B12 / Vitamin D3',
      'TSH (Thyroid), HbA1c, Creatinine & Stool Occult Blood if > 45 yrs',
    ],
    deviceToTest: 'Penlight (conjunctiva/tongue check), Hematology Analyzer, Digital Scale & BP Monitor',
    bedsideApproach: 'Inspect lower eyelid conjunctiva, palm creases, and spoon nails (koilonychia). Check pulse rate (tachycardia suggests anemia) and orthostatic BP.',
    redFlag: 'Breathlessness at rest, chest pain, fainting, Hb < 7 g/dL, or active bleeding/black stools.',
    specialistDept: 'General Medicine / Hematology / Endocrinology',
  },
  {
    id: 'inf-sugar',
    symptom: { en: 'Excess Thirst, Urination & Sugar Swings', ta: 'அதிக தாகம், சிறுநீர் & சர்க்கரை மாற்றம்', hi: 'अधिक प्यास, बार-बार पेशाब और शुगर बदलाव' },
    category: 'Neuro & Metabolic',
    urgency: 'Prompt',
    durationPattern: 'Weeks of polyuria/polydipsia/weight loss vs acute sweating/tremors (hypoglycemia)',
    keyQuestions: [
      'Any waking up at night 3+ times to pass urine, blurry vision, or non-healing foot wounds?',
      'Any recent skipped meals, alcohol, or extra insulin causing shaking/sweating?',
      'Fruity breath smell, deep rapid breathing, or vomiting (DKA check)?',
    ],
    interferences: [
      'Dirty/sugary fingers (after peeling mango/orange) falsely skyrocket glucometer readings',
      'Oral steroids or acute infection temporarily spike blood glucose steeply',
      'Severe anemia or hemoglobin variants (HbS/HbE) can skew HbA1c slightly',
    ],
    inferences: [
      'Fasting ≥ 126 mg/dL or HbA1c ≥ 6.5% → Diabetes Mellitus (confirm per ADA/ICMR criteria)',
      'Glucose < 70 mg/dL + sweating/confusion → Acute Hypoglycemia (treat immediately!)',
      'Glucose > 250 + ketones + fast breathing → Diabetic Ketoacidosis (DKA emergency)',
    ],
    recommendedDiagnosis: [
      'Capillary Glucometer (wash hands first!) & Venous Fasting/PP Glucose',
      'HbA1c (3-month average) & Lipid Profile',
      'Urine Ketones (if sugar > 250) + Urine Microalbumin/Creatinine Ratio (kidney screen)',
    ],
    deviceToTest: 'Capillary Glucometer (fresh strip), Urine Ketone Dipstick, BP Cuff, Monofilament (foot nerve)',
    bedsideApproach: 'Wash hands with plain soap & dry completely before pricking side of fingertip. Do NOT squeeze fingertip tightly (interstitial fluid dilutes sample).',
    redFlag: 'Sugar < 54 mg/dL, confusion/drowsiness, vomiting with glucose > 250, fruity breath, or infected foot ulcer.',
    specialistDept: 'Endocrinology / Diabetology',
  },
  {
    id: 'inf-joint',
    symptom: { en: 'Joint Swelling, Morning Stiffness or Back Pain', ta: 'மூட்டு வீக்கம், காலை விறைப்பு & முதுகு வலி', hi: 'जोड़ों की सूजन, सुबह की अकड़न या कमर दर्द' },
    category: 'MSK & Skin',
    urgency: 'Routine',
    durationPattern: 'Morning stiffness > 45 min (inflammatory) vs pain worsening after walking (mechanical/OA)',
    keyQuestions: [
      'One hot swollen joint + fever (Septic/Gout) vs symmetric small hand joints (Rheumatoid)?',
      'Any numbness down the leg, foot drop, or bowel/bladder control loss (Cauda Equina)?',
      'Weight loss, night sweats, or history of recent trauma/heavy lifting?',
    ],
    interferences: [
      'Positive Rheumatoid Factor (RF) occurs in ~5–10% of healthy older adults & viral infections',
      'Uric acid can look falsely NORMAL during an acute gout attack peak!',
      'Mild disc bulges appear on MRI even in pain-free healthy adults',
    ],
    inferences: [
      'Warm red single big toe/knee after rich meal/dehydration → Gout or Septic Arthritis',
      'Symmetric hand/wrist swelling + morning stiffness > 1 hr → Rheumatoid Arthritis',
      'Knee crepitus worsening with stairs & evening → Osteoarthritis',
    ],
    recommendedDiagnosis: [
      'CRP, ESR, CBC (inflammation screen)',
      'Anti-CCP & RF (if symmetric small joints); Uric Acid (re-check 2 weeks post-flare)',
      'Joint X-ray (standing AP/Lat) or Joint Fluid Aspiration if hot/septic suspected',
    ],
    deviceToTest: 'Goniometer (ROM angle), Thermometer (rule out septic joint), X-ray / Musculoskeletal USG',
    bedsideApproach: 'Compare both sides visually for redness/warmth/swelling. Assess active then gentle passive range of motion; test straight-leg raise for sciatica.',
    redFlag: 'Hot red joint + high fever (emergency septic arthritis), bowel/bladder loss, or saddle numbness in back pain.',
    specialistDept: 'Orthopedics / Rheumatology',
  },
];

export const VITALS_AND_TESTS_TABULAR_MATRIX: VitalOrTestRow[] = [
  // Routine Vitals (8)
  {
    id: 'v-bp',
    category: 'Routine Vitals',
    name: 'Blood Pressure (BP)',
    unit: 'mmHg',
    lowValue: '< 90 / 60 (Hypotension / Shock risk)',
    expectedNormal: '100–120 / 65–80',
    slightHigh: '121–139 / 81–89 (Elevated / Stage 1)',
    highCritical: '≥ 140/90 High · ≥ 180/120 Crisis',
    deviceOrMethod: 'Upper-arm Digital Oscillometric / Manual Sphygmomanometer',
    diseasesToTestFor: 'Hypertension, Stroke risk, Heart Failure, Kidney Disease, Sepsis, Dengue shock',
    triageUrgency: 9,
    diagnosticYield: 9,
  },
  {
    id: 'v-hr',
    category: 'Routine Vitals',
    name: 'Heart Rate / Pulse (HR)',
    unit: 'bpm',
    lowValue: '< 60 (Bradycardia — check athlete vs block)',
    expectedNormal: '60–100 (regular rhythm)',
    slightHigh: '101–115 (Mild tachycardia: fever, pain, stress)',
    highCritical: '> 120 or < 45 or Irregularly irregular',
    deviceOrMethod: 'Radial Artery 60s Palpation / Pulse Oximeter / ECG',
    diseasesToTestFor: 'Arrhythmias (AFib), Fever/Sepsis, Anemia, Hyperthyroidism, Dehydration, Shock',
    triageUrgency: 8,
    diagnosticYield: 8,
  },
  {
    id: 'v-rr',
    category: 'Routine Vitals',
    name: 'Respiratory Rate (RR)',
    unit: 'breaths/min',
    lowValue: '< 12 (Sedation / Opioid / Neuro depression)',
    expectedNormal: '12–20 (quiet, effortless)',
    slightHigh: '21–24 (Early fever, anxiety, mild asthma)',
    highCritical: '≥ 25–30 (Distress, Sepsis, Pneumonia, DKA)',
    deviceOrMethod: 'Silent 60-second chest rise count (do not inform patient)',
    diseasesToTestFor: 'Pneumonia, Asthma/COPD flare, Sepsis (qSOFA ≥ 22), Heart Failure, Metabolic Acidosis',
    triageUrgency: 9,
    diagnosticYield: 8,
  },
  {
    id: 'v-spo2',
    category: 'Routine Vitals',
    name: 'Oxygen Saturation (SpO2)',
    unit: '%',
    lowValue: '90–93% (Mild-Mod Hypoxia — urgent eval)',
    expectedNormal: '95–100% (88–92% target in select COPD)',
    slightHigh: 'N/A (Normal max 100% on room air)',
    highCritical: '< 90% Severe Hypoxia (Immediate O2 / 108)',
    deviceOrMethod: 'Finger Pulse Oximeter (with Plethysmograph waveform)',
    diseasesToTestFor: 'Pneumonia, COVID/Flu, Asthma, COPD, Heart Failure, Pulmonary Embolism',
    triageUrgency: 10,
    diagnosticYield: 9,
  },
  {
    id: 'v-temp',
    category: 'Routine Vitals',
    name: 'Body Temperature (Oral)',
    unit: '°F (°C)',
    lowValue: '< 95.0°F (< 35.0°C) Hypothermia / Sepsis',
    expectedNormal: '97.0–99.0°F (36.1–37.2°C)',
    slightHigh: '99.1–100.3°F (Low-grade / Warm room)',
    highCritical: '≥ 100.4°F Fever · ≥ 103.5°F High Alert',
    deviceOrMethod: 'Digital Oral / Tympanic Thermometer (preferred over IR)',
    diseasesToTestFor: 'Dengue, Malaria, Typhoid, UTI, Pneumonia, Sepsis, Thyroid Storm, Heatstroke',
    triageUrgency: 7,
    diagnosticYield: 7,
  },
  {
    id: 'v-cbg',
    category: 'Routine Vitals',
    name: 'Capillary Blood Glucose',
    unit: 'mg/dL',
    lowValue: '< 70 Hypo · < 54 Severe (Give sugar immediately!)',
    expectedNormal: '70–99 Fasting · < 140 Post-meal',
    slightHigh: '100–125 Fasting · 140–199 Post-meal',
    highCritical: '≥ 200 Random · > 300 Check Ketones / DKA',
    deviceOrMethod: 'Glucometer (clean dry fingertip side, fresh strip)',
    diseasesToTestFor: 'Diabetes Mellitus, Hypoglycemia, Stroke mimic, DKA, Sepsis stress',
    triageUrgency: 9,
    diagnosticYield: 9,
  },
  {
    id: 'v-bmi',
    category: 'Routine Vitals',
    name: 'BMI (Asian-Indian Cutoffs)',
    unit: 'kg/m²',
    lowValue: '< 18.5 (Underweight / Malnutrition screen)',
    expectedNormal: '18.5–22.9 (Optimal Asian-Indian range)',
    slightHigh: '23.0–24.9 (Overweight — metabolic screen)',
    highCritical: '≥ 25.0 Obesity · ≥ 30 Severe Risk',
    deviceOrMethod: 'Calibrated Digital Scale + Stadiometer (Height²)',
    diseasesToTestFor: 'Type 2 Diabetes, Fatty Liver, Hypertension, Sleep Apnea, Osteoarthritis, TB risk',
    triageUrgency: 2,
    diagnosticYield: 6,
  },
  {
    id: 'v-pain',
    category: 'Routine Vitals',
    name: 'Pain Score (NRS / VAS)',
    unit: '0–10',
    lowValue: '0 (Pain-free comfort baseline)',
    expectedNormal: '0–3 (Mild / Manageable comfort)',
    slightHigh: '4–6 (Moderate — interferes with sleep/walk)',
    highCritical: '7–10 (Severe — needs urgent cause check)',
    deviceOrMethod: 'Numeric Rating Scale (0–10) / FACES chart for elderly/kids',
    diseasesToTestFor: 'MI, Kidney Stone, Appendicitis, Fracture, Migraine, Post-op monitoring',
    triageUrgency: 6,
    diagnosticYield: 5,
  },

  // Hematology (4)
  {
    id: 't-hb',
    category: 'Hematology',
    name: 'Hemoglobin (Hb)',
    unit: 'g/dL',
    lowValue: '8–11.9 Mild-Mod · < 7 Severe (Transfusion check)',
    expectedNormal: 'Men 13–17 · Women 12–15.5',
    slightHigh: '17.1–18.5 (Dehydration / Smoking / High alt.)',
    highCritical: '> 18.5 (Polycythemia / Dengue hemoconcentration)',
    deviceOrMethod: 'Venous EDTA Tube — Automated CBC Analyzer',
    diseasesToTestFor: 'Iron/B12 Anemia, GI bleed, Thalassemia, Dengue PCV rise, CKD anemia',
    triageUrgency: 7,
    diagnosticYield: 9,
  },
  {
    id: 't-wbc',
    category: 'Hematology',
    name: 'WBC Total Count',
    unit: 'cells/µL',
    lowValue: '< 4,000 (Viral/Dengue, B12, Marrow issue)',
    expectedNormal: '4,000–11,000',
    slightHigh: '11,100–15,000 (Stress, mild infection, steroids)',
    highCritical: '> 15,000 Bacterial/Sepsis · < 1,500 Neutropenia',
    deviceOrMethod: 'Venous EDTA Tube — Automated CBC Differential',
    diseasesToTestFor: 'Bacterial Infection, Dengue (low WBC), Sepsis, Appendicitis, Leukemia',
    triageUrgency: 7,
    diagnosticYield: 8,
  },
  {
    id: 't-plt',
    category: 'Hematology',
    name: 'Platelet Count',
    unit: '/µL',
    lowValue: '50k–149k Low · < 20k–50k Critical Bleed Risk',
    expectedNormal: '150,000–450,000',
    slightHigh: '451,000–600,000 (Reactive / Iron deficiency)',
    highCritical: '> 600,000 (Thrombocytosis) · < 20,000 Urgent!',
    deviceOrMethod: 'Venous EDTA Tube (Confirm low count on smear)',
    diseasesToTestFor: 'Dengue, Malaria, Sepsis/DIC, Liver Cirrhosis, ITP, Marrow disorders',
    triageUrgency: 9,
    diagnosticYield: 9,
  },
  {
    id: 't-esr-crp',
    category: 'Hematology',
    name: 'CRP (Quantitative)',
    unit: 'mg/L',
    lowValue: '< 1 (Low systemic inflammation baseline)',
    expectedNormal: '< 5 (Negative / Minimal)',
    slightHigh: '5–40 (Mild viral / low-grade chronic inflammation)',
    highCritical: '> 50–100+ (Bacterial pneumonia, Sepsis, flare)',
    deviceOrMethod: 'Serum Tube — Immunoturbidimetric Assay',
    diseasesToTestFor: 'Pneumonia, Sepsis, TB, Appendicitis, Rheumatoid Arthritis, Post-op infection',
    triageUrgency: 6,
    diagnosticYield: 7,
  },

  // Metabolic & Sugar (2)
  {
    id: 't-hba1c',
    category: 'Metabolic & Sugar',
    name: 'HbA1c (3-Mo Sugar Avg)',
    unit: '%',
    lowValue: '< 4.8% (Check frequent hypos / hemolysis)',
    expectedNormal: '< 5.7%',
    slightHigh: '5.7–6.4% (Prediabetes — lifestyle window)',
    highCritical: '≥ 6.5% Diabetes · > 9.0% Poor Control',
    deviceOrMethod: 'Venous EDTA — HPLC / NGSP-certified Analyzer',
    diseasesToTestFor: 'Type 2 Diabetes, Metabolic Syndrome, Kidney/Eye/Heart risk tracking',
    triageUrgency: 3,
    diagnosticYield: 9,
  },
  {
    id: 't-lipid',
    category: 'Metabolic & Sugar',
    name: 'LDL Cholesterol ("Bad")',
    unit: 'mg/dL',
    lowValue: '< 55 (Often goal post-stent / high risk)',
    expectedNormal: '< 100 (< 70 if diabetic/cardiac)',
    slightHigh: '100–159 (Borderline — diet + exercise review)',
    highCritical: '≥ 160 High · ≥ 190 Very High / Familial',
    deviceOrMethod: 'Fasting/Non-fasting Serum Lipid Panel',
    diseasesToTestFor: 'Heart Attack prevention, Stroke risk, Diabetes dyslipidemia, Fatty Liver',
    triageUrgency: 3,
    diagnosticYield: 8,
  },

  // Cardiac (2)
  {
    id: 't-trop',
    category: 'Cardiac',
    name: 'Troponin I (hs-cTnI)',
    unit: 'ng/L',
    lowValue: '0–4 (Reassuring low cardiac injury)',
    expectedNormal: '< 14–19 (lab sex-cutoff specific)',
    slightHigh: '20–52 (Borderline — serial 1–3 hr repeat!)',
    highCritical: '> 52 or rising delta (MI / Myocarditis Emergency)',
    deviceOrMethod: 'Serum / Heparin Plasma — High-Sensitivity Immunoassay',
    diseasesToTestFor: 'Acute Heart Attack (NSTEMI/STEMI), Myocarditis, Severe PE, Renal strain',
    triageUrgency: 10,
    diagnosticYield: 10,
  },
  {
    id: 't-ecg',
    category: 'Cardiac',
    name: '12-Lead ECG Waveform',
    unit: 'ms / ST',
    lowValue: 'PR < 120ms / QT short (Pre-excitation check)',
    expectedNormal: 'Sinus 60–100, flat ST, narrow QRS < 120ms',
    slightHigh: 'QTc 450–470ms / Mild T-wave flatten',
    highCritical: 'ST Elevation / QTc > 500ms / VT / Complete Block',
    deviceOrMethod: '12-Lead Electrocardiograph (25 mm/s, 10 mm/mV)',
    diseasesToTestFor: 'Heart Attack, Arrhythmia, Atrial Fibrillation, High Potassium, Heart Block',
    triageUrgency: 10,
    diagnosticYield: 9,
  },

  // Kidney & Liver (4)
  {
    id: 't-creat',
    category: 'Kidney & Liver',
    name: 'Serum Creatinine',
    unit: 'mg/dL',
    lowValue: '< 0.6 (Low muscle mass / elderly)',
    expectedNormal: 'Men 0.7–1.3 · Women 0.6–1.1',
    slightHigh: '1.3–1.9 (Dehydration / Early CKD — calculate eGFR)',
    highCritical: '≥ 2.0–4.0+ (Acute Kidney Injury / Dialysis review)',
    deviceOrMethod: 'Serum Chemistry Analyzer (+ eGFR CKD-EPI calc)',
    diseasesToTestFor: 'CKD, Diabetic Nephropathy, Dehydration, Drug toxicity (NSAIDs), Sepsis AKI',
    triageUrgency: 7,
    diagnosticYield: 9,
  },
  {
    id: 't-k',
    category: 'Kidney & Liver',
    name: 'Serum Potassium (K+)',
    unit: 'mEq/L',
    lowValue: '< 3.5 (Hypokalemia — cramps/arrhythmia)',
    expectedNormal: '3.5–5.0',
    slightHigh: '5.1–5.5 (Repeat non-hemolyzed + diet review)',
    highCritical: '> 5.5–6.0 or < 2.8 (Immediate ECG! Cardiac arrest risk)',
    deviceOrMethod: 'Serum / ABG Electrolyte Analyzer (avoid tight tourniquet)',
    diseasesToTestFor: 'Kidney Failure, Diarrhea/Vomiting, Diuretic/BP drugs, DKA, Muscle weakness',
    triageUrgency: 10,
    diagnosticYield: 9,
  },
  {
    id: 't-bili',
    category: 'Kidney & Liver',
    name: 'Total Bilirubin',
    unit: 'mg/dL',
    lowValue: '< 0.2 (Normal / Not clinically low)',
    expectedNormal: '0.2–1.2 (Direct < 0.3)',
    slightHigh: '1.3–2.4 (Mild Gilbert / early hepatitis / hemolysis)',
    highCritical: '≥ 2.5–3.0 Visible Jaundice · > 10 Urgent Liver workup',
    deviceOrMethod: 'Serum Photometric Assay (Total & Direct fraction)',
    diseasesToTestFor: 'Hepatitis A/E/B, Gallstones, Liver Cirrhosis, Hemolytic Anemia, Drug injury',
    triageUrgency: 7,
    diagnosticYield: 8,
  },
  {
    id: 't-alt',
    category: 'Kidney & Liver',
    name: 'ALT (SGPT) / AST (SGOT)',
    unit: 'U/L',
    lowValue: '< 10 (Normal baseline)',
    expectedNormal: '10–40',
    slightHigh: '41–120 (Fatty liver, mild alcohol/statin effect)',
    highCritical: '> 300–1,000+ (Acute Hepatitis, Dengue liver, Toxicity)',
    deviceOrMethod: 'Serum Chemistry Analyzer (LFT Panel)',
    diseasesToTestFor: 'Fatty Liver (MASLD), Viral Hepatitis, Dengue liver hit, Drug/Paracetamol injury',
    triageUrgency: 6,
    diagnosticYield: 8,
  },

  // Thyroid & Immunity (2)
  {
    id: 't-tsh',
    category: 'Thyroid & Immunity',
    name: 'TSH (Thyroid Screen)',
    unit: 'µIU/mL',
    lowValue: '< 0.4 (Hyperthyroidism / Over-replacement)',
    expectedNormal: '0.4–4.0 (varies in pregnancy)',
    slightHigh: '4.1–10.0 (Subclinical Hypo — confirm Free T4)',
    highCritical: '> 10.0 Overt Hypothyroidism · < 0.05 Urgent Hyper',
    deviceOrMethod: 'Morning Serum Immunoassay (ChemLum)',
    diseasesToTestFor: 'Hypo/Hyperthyroidism, Fatigue, Hair fall, Fertility/PCOS, Irregular periods',
    triageUrgency: 3,
    diagnosticYield: 8,
  },
  {
    id: 't-vitd',
    category: 'Thyroid & Immunity',
    name: 'Vitamin D (25-OH)',
    unit: 'ng/mL',
    lowValue: '< 20 Deficient · < 10 Severe bone/muscle ache',
    expectedNormal: '30–60 (Sufficient)',
    slightHigh: '61–99 (High-normal; review supplements)',
    highCritical: '> 100–150 (Toxicity risk — check Calcium!)',
    deviceOrMethod: 'Serum 25-OH Vitamin D Immunoassay',
    diseasesToTestFor: 'Osteoporosis, Muscle weakness, Recurrent aches, CKD bone disease',
    triageUrgency: 2,
    diagnosticYield: 6,
  },

  // Urine & Infection (2)
  {
    id: 't-urine',
    category: 'Urine & Infection',
    name: 'Urine Pus Cells & Protein',
    unit: '/hpf · Dip',
    lowValue: '0–2 pus cells / Nil protein (Clean)',
    expectedNormal: '0–5 pus cells · Protein Neg/Trace · Nitrite Neg',
    slightHigh: '6–10 pus cells / +1 Protein (Hydration / Repeat)',
    highCritical: '> 10 pus + Nitrite+ (UTI) · +3/+4 Protein (Nephrotic/PE)',
    deviceOrMethod: 'Midstream Dipstick + Urine Microscopy Sediment',
    diseasesToTestFor: 'UTI, Kidney Infection, Diabetic Nephropathy, Preeclampsia, Kidney Stones',
    triageUrgency: 6,
    diagnosticYield: 8,
  },
  {
    id: 't-dengue',
    category: 'Urine & Infection',
    name: 'Dengue NS1 / IgM',
    unit: 'Result',
    lowValue: 'Negative (Does NOT rule out Day 1 flu/malaria)',
    expectedNormal: 'Negative (No acute dengue antigen/antibody)',
    slightHigh: 'Weak / Equivocal IgM (Repeat paired sample Day 6–8)',
    highCritical: 'NS1+ / IgM+ (Monitor Platelets + PCV daily!)',
    deviceOrMethod: 'Rapid Immunochromatographic Card / ELISA',
    diseasesToTestFor: 'Dengue Fever, Dengue Hemorrhagic Fever, Seasonal monsoon acute febrile illness',
    triageUrgency: 8,
    diagnosticYield: 9,
  },
];

export const VITALS_TECHNIQUES: VitalTechniqueGuide[] = [
  {
    id: 'tech-bp',
    vital: { en: 'Blood Pressure Technique', ta: 'ரத்த அழுத்தம் (BP) அளவிடும் முறை', hi: 'ब्लड प्रेशर (BP) मापने की तकनीक' },
    targetNormal: '100–120 / 65–80 mmHg',
    device: 'Upper-arm Digital Cuff (preferred over wrist)',
    steps: [
      'Empty bladder & rest quietly seated for 5 full minutes (no coffee/smoking/phone for 30 min).',
      'Back supported, feet flat on floor (do NOT cross legs), bare upper arm resting at HEART level.',
      'Choose proper cuff size: bladder covers 80% of arm circumference; bottom edge 2 cm above elbow crease.',
      'Take 2 readings 1–2 minutes apart and average them.',
    ],
    commonMistakes: [
      'Too-small cuff adds +10 to +20 mmHg falsely!',
      'Talking, crossed legs, or hanging arm below heart spikes BP falsely.',
      'Measuring over thick shirt sleeves ruins oscillometric sensing.',
    ],
    doubleCheck: 'Check BOTH arms on first evaluation (difference > 15 mmHg needs vascular/aortic check).',
  },
  {
    id: 'tech-pulse',
    vital: { en: 'Pulse Rate & Rhythm', ta: 'நாடித்துடிப்பு வேகம் & சீர்மை', hi: 'नाड़ी (पल्स) दर और लय' },
    targetNormal: '60–100 bpm, Regular',
    device: 'Index + Middle Finger (Radial) or Stethoscope (Apical)',
    steps: [
      'Rest patient palm-up comfortably; place fingertips lightly over thumb-side wrist groove.',
      'Never use your OWN thumb (your thumb has a strong pulse!).',
      'If regular, count for 30 sec × 2. If irregular, count full 60 seconds AND listen to heart apex.',
    ],
    commonMistakes: [
      'Pressing too hard obliterates a weak shock pulse.',
      'Trusting oximeter BPM blindly during shivering or atrial fibrillation.',
    ],
    doubleCheck: 'Note 3 things: Rate (fast/slow), Rhythm (regular/irregular), Volume (bounding/thready).',
  },
  {
    id: 'tech-rr',
    vital: { en: 'Respiratory Rate (Silent Count)', ta: 'சுவாச வேகம் (அமைதியாக கணக்கிடுதல்)', hi: 'श्वसन दर (चुपचाप गिनती)' },
    targetNormal: '12–20 breaths/min',
    device: 'Watch / Timer (most reliable low-tech vital!)',
    steps: [
      'Pretend you are still holding the wrist to count the pulse so the patient breathes naturally.',
      'Watch chest/belly rise and fall quietly for a FULL 60 seconds (1 rise + 1 fall = 1 breath).',
      'Observe depth, shoulder-muscle use, flared nostrils, and audible wheeze/stridor.',
    ],
    commonMistakes: [
      'Telling the patient "I am counting your breathing" — causes unnatural shallow/fast breathing.',
      'Guessing "RR = 16" without actually counting (misses early sepsis and DKA!).',
    ],
    doubleCheck: 'RR rising > 22/min is often the EARLIEST warning sign of sepsis or pneumonia before BP drops.',
  },
  {
    id: 'tech-spo2',
    vital: { en: 'Pulse Oximetry (SpO2)', ta: 'ஆக்ஸிஜன் அளவு (SpO2)', hi: 'ऑक्सीजन स्तर (SpO2)' },
    targetNormal: '95–100% on room air',
    device: 'Finger Pulse Oximeter with Pleth Wave',
    steps: [
      'Warm cold hands first by rubbing gently; keep hand flat and still at heart height.',
      'Remove dark/black/blue nail polish (or clip sideways temporarily).',
      'Wait 15–20 seconds until the pulse wave (pleth curve) is smooth and matches wrist pulse BPM.',
    ],
    commonMistakes: [
      'Cold fingers/low perfusion mimic hypoxia (false 85–88%).',
      'Reading first flash number before waveform stabilizes.',
      'Forgetting severe anemia or CO poisoning reads normal 99% despite oxygen starvation.',
    ],
    doubleCheck: 'If number looks unexpectedly low, swap finger/earlobe & check patient lips/comfort directly.',
  },
  {
    id: 'tech-temp',
    vital: { en: 'Body Temperature', ta: 'உடல் வெப்பநிலை', hi: 'शरीर का तापमान' },
    targetNormal: '97.0–99.0°F (36.1–37.2°C)',
    device: 'Digital Oral / Axillary / Tympanic Probe',
    steps: [
      'Wait 15–20 min after hot tea, cold water, or vigorous mouth breathing before oral temp.',
      'Place probe deep under tongue pocket (closed lips) until beep.',
      'For armpit (axillary), dry sweat first; note it reads ~0.5–1°F lower than oral.',
    ],
    commonMistakes: [
      'Relying on forehead IR gun immediately after sun exposure or AC breeze.',
      'Measuring oral temp in drowsy or breathless patients.',
    ],
    doubleCheck: 'Log exact time + paracetamol dose timing so doctor sees the TRUE fever curve.',
  },
  {
    id: 'tech-glucose',
    vital: { en: 'Capillary Blood Sugar', ta: 'விரல் நுனி சர்க்கரை பரிசோதனை', hi: 'उंगली से ब्लड शुगर जांच' },
    targetNormal: '70–99 Fasting · < 140 Post-meal',
    device: 'Glucometer + Unexpired Test Strip',
    steps: [
      'Wash hands with plain soap & warm water, then DRY completely (do not rely on alcohol alone).',
      'Prick the SIDE of fingertip pad (fewer nerves, less pain, better blood drop).',
      'Touch blood drop gently to strip edge — do NOT smear or press hard.',
    ],
    commonMistakes: [
      'Juice/sugar residue on finger causes false 350+ readings!',
      'Hard squeezing pushes clear tissue fluid out, falsely lowering reading.',
      'Leaving strip vial cap open (humidity ruins enzyme coating).',
    ],
    doubleCheck: 'If reading is < 60 or > 400 OR doesn’t match symptoms, repeat on another washed finger & get venous lab check.',
  },
  {
    id: 'tech-pain',
    vital: { en: 'Pain Assessment (OPQRST)', ta: 'வலி மதிப்பீடு (OPQRST)', hi: 'दर्द आकलन (OPQRST)' },
    targetNormal: '0–3 / 10 comfort goal',
    device: '0–10 NRS or Visual FACES Scale',
    steps: [
      'Ask: Onset (sudden/gradual?), Provokes/relieves?, Quality (sharp/crushing/burning?).',
      'Radiation (to arm/jaw/back?), Severity (0–10 scale), Time/trend (better or worse?).',
      'For non-verbal/dementia elders, watch brow frown, guarding, moaning, or fast HR.',
    ],
    commonMistakes: [
      'Dismissing painless shortness of breath in elderly/diabetic chest emergencies.',
      'Comparing one person’s "7/10" to another’s — track trend in the SAME patient.',
    ],
    doubleCheck: 'Always re-score pain 30–60 minutes after comfort position or prescribed medicine.',
  },
  {
    id: 'tech-neuro',
    vital: { en: 'Quick Neuro / Alertness (AVPU)', ta: 'மூளை விழிப்புநிலை (AVPU)', hi: 'त्वरित तंत्रिका व चेतना जांच (AVPU)' },
    targetNormal: 'Alert & Oriented × 3',
    device: 'Voice + Gentle Shoulder Tap + Penlight',
    steps: [
      'A = Alert (knows name, place, date). V = Responds to Voice. P = Responds to Pain. U = Unresponsive.',
      'Check BE-FAST quickly if sudden confusion: Balance, Eyes, Face smile, Arm drift, Speech clarity.',
      'If less than Alert → IMMEDIATELY check SpO2, BP, and Blood Sugar!',
    ],
    commonMistakes: [
      'Assuming sudden confusion in an elderly parent is "just age" (often UTI, low Na+, stroke, or low sugar!).',
    ],
    doubleCheck: 'Record exact "Last Known Well" time — stroke clot-buster window depends on every minute.',
  },
];

export const GARTNER_CLINICAL_REPORT_NODES: GartnerClinicalNode[] = [
  {
    id: 'g-cardiac',
    cluster: { en: 'Cardiac Ischemia', ta: 'இதய ரத்த ஓட்டத் தடை', hi: 'हृदय इस्केमिया / अटैक' },
    quadrant: 'Act Immediately',
    urgencyScore: 94,
    certaintyScore: 91,
    keyFacts: '10-minute ECG target; diabetic/elderly silent MI presents with dyspnea or sweat.',
    symptoms: 'Chest pressure, jaw/arm radiation, cold sweat, nausea',
    potentialDiseases: 'STEMI, NSTEMI, Unstable Angina, Arrhythmia',
    potentialTests: ['12-Lead ECG (serial)', 'hs-Troponin I', 'SpO2 + Bilateral BP', 'Echo'],
    primaryDevice: '12-Lead ECG & Multiparameter Monitor',
  },
  {
    id: 'g-hypoxia',
    cluster: { en: 'Acute Hypoxia & Sepsis', ta: 'ஆக்ஸிஜன் குறைவு & செப்சிஸ்', hi: 'गंभीर ऑक्सीजन कमी व सेप्सिस' },
    quadrant: 'Act Immediately',
    urgencyScore: 92,
    certaintyScore: 84,
    keyFacts: 'Silent RR > 22/min + SpO2 < 92% catches deterioration HOURS before BP crash.',
    symptoms: 'Fast breathing, blue lips, confusion, high fever or hypothermia',
    potentialDiseases: 'Pneumonia, Severe Asthma/COPD, PE, Urosepsis',
    potentialTests: ['SpO2 Pleth Wave', 'ABG / Lactate', 'Chest X-ray', 'CBC + CRP + Blood Culture'],
    primaryDevice: 'Pulse Oximeter & Stethoscope',
  },
  {
    id: 'g-neuro',
    cluster: { en: 'Stroke & Neuro Glycemia', ta: 'பக்கவாதம் & குறை சர்க்கரை', hi: 'स्ट्रोक व लो-शुगर भ्रम' },
    quadrant: 'Act Immediately',
    urgencyScore: 90,
    certaintyScore: 76,
    keyFacts: 'Always rule out Blood Sugar < 70 FIRST — low sugar mimics stroke instantly.',
    symptoms: 'Face droop, arm weakness, slurred speech, sudden worst headache',
    potentialDiseases: 'Ischemic Stroke, Hemorrhagic Stroke, Severe Hypoglycemia',
    potentialTests: ['Capillary Glucose', 'BE-FAST Exam', 'Non-contrast CT Brain', 'Orthostatic BP'],
    primaryDevice: 'Glucometer & CT Scanner',
  },
  {
    id: 'g-dengue',
    cluster: { en: 'Seasonal Febrile / Dengue', ta: 'பருவ காய்ச்சல் / டெங்கு', hi: 'मौसमी बुखार / डेंगू' },
    quadrant: 'High-Yield Workup',
    urgencyScore: 70,
    certaintyScore: 88,
    keyFacts: 'NS1 positive Day 1–4; watch PCV rise + Platelet drop Day 4–6 critical phase.',
    symptoms: 'High fever, eye pain, body ache, rash, vomiting',
    potentialDiseases: 'Dengue, Malaria, Typhoid, Chikungunya, Scrub Typhus',
    potentialTests: ['CBC (Plt + PCV)', 'Dengue NS1 / IgM', 'Malaria Smear/RDT', 'LFT'],
    primaryDevice: 'Thermometer & CBC Analyzer',
  },
  {
    id: 'g-renal-liver',
    cluster: { en: 'Liver, Kidney & Electrolytes', ta: 'கல்லீரல், சிறுநீரகம் & உப்புகள்', hi: 'लिवर, किडनी व इलेक्ट्रोलाइट' },
    quadrant: 'High-Yield Workup',
    urgencyScore: 66,
    certaintyScore: 90,
    keyFacts: 'K+ > 5.5 needs immediate ECG; direct bilirubin + ALP splits block vs hepatitis.',
    symptoms: 'Yellow eyes, dark urine, leg swelling, flank pain, cramps',
    potentialDiseases: 'Hepatitis, Gallstone, AKI/CKD, Pyelonephritis, Hyperkalemia',
    potentialTests: ['Creatinine + eGFR', 'K+ / Na+', 'LFT + INR', 'Urine Routine + USG'],
    primaryDevice: 'Chemistry Analyzer & Ultrasound',
  },
  {
    id: 'g-metabolic',
    cluster: { en: 'Diabetes & Metabolic Risk', ta: 'நீரிழிவு & வளர்சிதை மாற்றம்', hi: 'मधुमेह व मेटाबोलिक जोखिम' },
    quadrant: 'Targeted Monitoring',
    urgencyScore: 42,
    certaintyScore: 92,
    keyFacts: 'HbA1c tracks 90 days; Asian-Indian BMI ≥ 23 warrants earlier metabolic screening.',
    symptoms: 'Excess thirst, night urination, fatigue, foot tingling',
    potentialDiseases: 'Type 2 Diabetes, Prediabetes, Fatty Liver, Dyslipidemia',
    potentialTests: ['HbA1c', 'Fasting Glucose', 'Lipid Panel', 'Urine ACR', 'ALT/AST'],
    primaryDevice: 'Glucometer & HPLC Analyzer',
  },
  {
    id: 'g-anemia',
    cluster: { en: 'Anemia & Thyroid Screen', ta: 'ரத்த சோகை & தைராய்டு', hi: 'एनीमिया व थायराइड जांच' },
    quadrant: 'Baseline Screen',
    urgencyScore: 30,
    certaintyScore: 86,
    keyFacts: 'MCV + Ferritin splits Iron vs B12 deficiency; low Ferritin appears before Hb falls.',
    symptoms: 'Persistent fatigue, hair fall, pale eyelids, cold sensitivity',
    potentialDiseases: 'Iron Deficiency, B12 Deficiency, Hypothyroidism, Vit D low',
    potentialTests: ['CBC + MCV/RDW', 'Ferritin & B12', 'TSH', 'Vitamin D 25-OH'],
    primaryDevice: 'CBC Analyzer & Daylight Penlight',
  },
  {
    id: 'g-msk',
    cluster: { en: 'Joint & Autoimmune Screen', ta: 'மூட்டு & ஆட்டோஇம்யூன்', hi: 'जोड़ व ऑटोइम्यून जांच' },
    quadrant: 'Baseline Screen',
    urgencyScore: 28,
    certaintyScore: 62,
    keyFacts: 'Morning stiffness > 45 min points inflammatory; Uric acid drops falsely mid-flare.',
    symptoms: 'Joint swelling, stiffness, back pain, stairs knee ache',
    potentialDiseases: 'Osteoarthritis, Rheumatoid Arthritis, Gout, Disc Issue',
    potentialTests: ['CRP & ESR', 'Anti-CCP / RF', 'Uric Acid (post-flare)', 'Standing X-ray'],
    primaryDevice: 'Goniometer & Digital X-ray',
  },
];
