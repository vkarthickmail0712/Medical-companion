export type BodyTestSectionId =
  | 'all'
  | 'hematology'
  | 'metabolic'
  | 'liver'
  | 'kidney_urine'
  | 'cardiac_thyroid'
  | 'infectious'
  | 'imaging'
  | 'special_ecg';

export interface BodyTestSectionMeta {
  id: Exclude<BodyTestSectionId, 'all'>;
  title: string;
  shortLabel: string;
  tubeOrPrep: string;
  overview: string;
}

export interface BodyTestItem {
  id: string;
  section: Exclude<BodyTestSectionId, 'all'>;
  name: string;
  shortCode: string;
  normalRange: string;
  sampleAndPrep: string;
  ifLowMeans: string;
  ifHighMeans: string;
  criticalAlert: string;
  professorPearl: string;
}

export interface InteractiveLabMarker {
  id: string;
  label: string;
  unit: string;
  defaultVal: number;
  lowCrit?: number;
  lowNorm: number;
  highNorm: number;
  highCrit?: number;
  lowHint: string;
  normHint: string;
  highHint: string;
  critHint: string;
}

export const BODY_TEST_SECTIONS: BodyTestSectionMeta[] = [
  {
    id: 'hematology',
    title: 'Hematology & Complete Blood Count (CBC)',
    shortLabel: 'Hematology / CBC',
    tubeOrPrep: 'EDTA Purple-Top Tube (CBC) · Blue-Top Citrate (PT/INR, D-Dimer)',
    overview: 'Assesses oxygen-carrying RBCs, immune WBCs, clotting platelets, and bleeding/thrombosis risk.',
  },
  {
    id: 'metabolic',
    title: 'Metabolic, Diabetes, Electrolytes & ABG',
    shortLabel: 'Diabetes & ABG',
    tubeOrPrep: 'Grey-Top Fluoride (Glucose) · Green/Heparin Syringe (ABG) · Plain/SST',
    overview: 'Evaluates blood sugar control, acid-base status, and critical minerals powering the heart and nerves.',
  },
  {
    id: 'liver',
    title: 'Liver Function Tests (LFT)',
    shortLabel: 'Liver (LFT)',
    tubeOrPrep: 'Red/Yellow-Top Serum Tube · Avoid alcohol 48 hrs before non-urgent draw',
    overview: 'Separates hepatocellular injury (ALT/AST), bile-duct blockage (ALP/GGT/Direct Bili), and synthetic reserve (Albumin/INR).',
  },
  {
    id: 'kidney_urine',
    title: 'Kidney Function (KFT/RFT) & Urine Analysis',
    shortLabel: 'Kidney & Urine',
    tubeOrPrep: 'Serum Tube + Clean-Catch Midstream Urine (First-morning for ACR)',
    overview: 'Tracks filtration clearance (eGFR/Creatinine), early diabetic leakage (ACR), and urinary infections/stones.',
  },
  {
    id: 'cardiac_thyroid',
    title: 'Cardiac Markers, Lipid Profile & Thyroid',
    shortLabel: 'Heart, Lipid & Thyroid',
    tubeOrPrep: 'SST Serum · 9–12 hr fast preferred for Triglycerides/LDL; urgent Trop anytime',
    overview: 'Screens long-term cardiovascular risk, acute heart-muscle injury, heart failure, and metabolic hormone balance.',
  },
  {
    id: 'infectious',
    title: 'Fever, Sepsis & Infectious Disease Panels',
    shortLabel: 'Fever & Infections',
    tubeOrPrep: 'Sterile Blood Culture Bottle (before antibiotics!) · EDTA/Serum/Sputum',
    overview: 'Matches the right antigen, antibody, or molecular PCR test to the exact day of fever for accurate diagnosis.',
  },
  {
    id: 'imaging',
    title: 'Radiology & Organ Imaging',
    shortLabel: 'X-Ray / USG / CT / MRI',
    tubeOrPrep: 'Remove metal for MRI · Check Creatinine (eGFR) before IV CT Contrast',
    overview: 'Visualizes structure, fluid, masses, clots, stones, and fractures across the chest, abdomen, brain, and spine.',
  },
  {
    id: 'special_ecg',
    title: 'ECG, Biopsy, PFT & Nutritional Panels',
    shortLabel: 'ECG, Biopsy & Vitamins',
    tubeOrPrep: 'Formalin jar (Biopsy) · Fasting serum (Iron/B12) · Hold inhaler (diagnostic PFT)',
    overview: 'Core diagnostic tools covering heart rhythm, cancer pathology, lung mechanics, and common Indian deficiencies.',
  },
];

export const BODY_TESTS_CATALOG: BodyTestItem[] = [
  // Hematology
  {
    id: 'hem_hb',
    section: 'hematology',
    name: 'Hemoglobin (Hb) & MCV',
    shortCode: 'Hb / MCV',
    normalRange: 'Men: 13.5–17.5 g/dL · Women: 12.0–15.5 g/dL · MCV: 80–100 fL',
    sampleAndPrep: 'EDTA Purple-Top Tube · No fasting needed.',
    ifLowMeans: 'Anemia: MCV <80 = Iron deficiency or Thalassemia; MCV 80–100 = chronic disease/acute bleed; MCV >100 = Vit B12/Folate deficiency.',
    ifHighMeans: 'Dehydration, smoking, chronic low oxygen (COPD), or Polycythemia vera.',
    criticalAlert: 'Hb <7.0 g/dL (urgent evaluation/transfusion threshold depending on symptoms) or Hb >20 g/dL.',
    professorPearl: 'Always interpret Hb WITH MCV and Reticulocyte Count — never treat blindly with iron before checking B12 or GI blood loss in elders!',
  },
  {
    id: 'hem_wbc',
    section: 'hematology',
    name: 'Total WBC & Differential Count',
    shortCode: 'TLC / DLC',
    normalRange: '4,000–11,000 /µL (Neutrophils 40–70%, Lymphocytes 20–40%, Eosinophils 1–6%)',
    sampleAndPrep: 'EDTA Tube · Interpret alongside fever & current steroids.',
    ifLowMeans: 'Viral infections (e.g., Dengue), bone-marrow suppression, B12 deficiency, or sepsis exhaustion.',
    ifHighMeans: 'High Neutrophils = bacterial infection/stress/steroids; High Lymphocytes = viral/TB/CLL; High Eosinophils = allergy/parasites.',
    criticalAlert: 'WBC <1,500/µL (neutropenic fever emergency) or >50,000/µL (rule out leukemia).',
    professorPearl: 'Steroids raise neutrophil count dramatically — do not mistake steroid leukocytosis for bacterial infection.',
  },
  {
    id: 'hem_plt',
    section: 'hematology',
    name: 'Platelet Count',
    shortCode: 'PLT',
    normalRange: '150,000–450,000 /µL',
    sampleAndPrep: 'EDTA Tube · Confirm low readings with peripheral smear (rule out clumping).',
    ifLowMeans: 'Dengue, malaria, ITP, liver cirrhosis, drugs (heparin/antibiotics), or sepsis (DIC).',
    ifHighMeans: 'Reactive inflammation, iron deficiency, post-splenectomy, or myeloproliferative disorder.',
    criticalAlert: 'PLT <20,000/µL (high spontaneous bleeding risk) or <50,000/µL with active bleeding.',
    professorPearl: 'In Dengue, rising Hematocrit (≥20%) matters just as much as falling platelets because it signals plasma leakage!',
  },
  {
    id: 'hem_inr',
    section: 'hematology',
    name: 'PT / INR & D-Dimer',
    shortCode: 'PT/INR · D-Dimer',
    normalRange: 'INR: 0.8–1.2 (Warfarin target usually 2.0–3.0) · D-Dimer: <500 ng/mL FEU',
    sampleAndPrep: 'Blue-Top Citrate Tube (fill strictly to the line for accurate ratio!).',
    ifLowMeans: 'Low INR (<2 on warfarin) = clot risk.',
    ifHighMeans: 'High INR = Warfarin effect, Vit K deficiency, or liver failure. High D-Dimer = possible DVT/PE clot (non-specific; also high in infection/pregnancy/post-op).',
    criticalAlert: 'INR >5.0 (high major bleeding risk).',
    professorPearl: 'D-Dimer rules OUT clots when LOW — a HIGH D-Dimer never proves a clot alone without Doppler/CTPA imaging.',
  },

  // Metabolic & ABG
  {
    id: 'met_hba1c',
    section: 'metabolic',
    name: 'HbA1c (3-Month Average Sugar)',
    shortCode: 'HbA1c',
    normalRange: 'Normal: <5.7% · Pre-diabetes: 5.7–6.4% · Diabetes: ≥6.5%',
    sampleAndPrep: 'EDTA Tube · No fasting needed.',
    ifLowMeans: 'Frequent hypoglycemia or falsely low in hemolytic anemia/recent blood loss.',
    ifHighMeans: 'Chronic elevated blood glucose over the past 2–3 months (target <7% for most non-pregnant adults).',
    criticalAlert: 'HbA1c >10% suggests severe uncontrolled diabetes needing prompt physician review.',
    professorPearl: 'HbA1c can be FALSELY altered by severe iron deficiency, CKD, or hemoglobinopathies (thalassemia/sickle cell) — always cross-check fingerstick/FBS.',
  },
  {
    id: 'met_elec',
    section: 'metabolic',
    name: 'Serum Electrolytes (Sodium & Potassium)',
    shortCode: 'Na+ / K+',
    normalRange: 'Na+: 135–145 mEq/L · K+: 3.5–5.0 mEq/L · HCO3-: 22–28 mEq/L',
    sampleAndPrep: 'Serum Tube · Avoid fist-pumping / hemolysis (falsely spikes K+!).',
    ifLowMeans: 'Low Na+: SIADH, diuretics, excess water, heart/liver failure (confusion/seizures). Low K+: vomiting, diarrhea, diuretics (cramps/arrhythmia).',
    ifHighMeans: 'High Na+: dehydration/free-water deficit. High K+: kidney failure, ACEi/ARB drugs, acidosis, or pseudohyperkalemia from hemolyzed sample.',
    criticalAlert: 'K+ >6.0 or <2.5 mEq/L (life-threatening heart rhythm risk — get immediate ECG!) · Na+ <120 or >160 mEq/L.',
    professorPearl: 'Unexpected K+ of 6.2 in an active outpatient? First check if the sample was "hemolyzed" before panicking — repeat immediately + get ECG if real!',
  },
  {
    id: 'met_abg',
    section: 'metabolic',
    name: 'Arterial Blood Gas (ABG)',
    shortCode: 'ABG',
    normalRange: 'pH: 7.35–7.45 · PaCO2: 35–45 mmHg · HCO3-: 22–26 mEq/L · Lactate: <2 mmol/L',
    sampleAndPrep: 'Heparinized Arterial Syringe · Analyze immediately on ice/bedside analyzer.',
    ifLowMeans: 'pH <7.35 = Acidemia (High PaCO2 = Respiratory e.g. COPD; Low HCO3- = Metabolic e.g. DKA/Sepsis/Renal failure).',
    ifHighMeans: 'pH >7.45 = Alkalemia (Low PaCO2 = hyperventilation/PE/anxiety; High HCO3- = vomiting/diuretics).',
    criticalAlert: 'pH <7.20 or >7.60 · Lactate >4 mmol/L (severe shock/tissue hypoperfusion).',
    professorPearl: 'Decode ABG in 3 seconds: 1) Check pH, 2) Does CO2 or HCO3- match direction? 3) Calculate Anion Gap (Na − [Cl + HCO3], normal 8–12).',
  },

  // Liver
  {
    id: 'liv_trans',
    section: 'liver',
    name: 'SGOT (AST), SGPT (ALT) & ALP / GGT',
    shortCode: 'AST / ALT / ALP',
    normalRange: 'ALT: 7–45 U/L · AST: 8–40 U/L · ALP: 44–147 U/L · GGT: 9–48 U/L',
    sampleAndPrep: 'Serum Tube · Disclose alcohol, paracetamol, TB meds & herbal supplements.',
    ifLowMeans: 'Low levels are rarely clinically worrying.',
    ifHighMeans: 'ALT/AST dominant = Hepatocellular injury (viral hepatitis, fatty liver, drugs, alcohol). ALP+GGT dominant = Cholestatic / bile-duct stone or blockage.',
    criticalAlert: 'AST/ALT >1,000 U/L (acute viral, ischemic, or paracetamol/toxin liver failure).',
    professorPearl: 'ALT is more liver-specific than AST. AST:ALT ratio >2:1 strongly hints at alcohol-related liver injury; mild ALT>AST hints at fatty liver (MASLD).',
  },
  {
    id: 'liv_bili_alb',
    section: 'liver',
    name: 'Bilirubin (Total/Direct) & Albumin',
    shortCode: 'Bili / Alb',
    normalRange: 'Total Bili: 0.2–1.2 mg/dL · Direct: <0.3 mg/dL · Albumin: 3.5–5.0 g/dL',
    sampleAndPrep: 'Serum Tube · Protect tube from bright light.',
    ifLowMeans: 'Low Albumin (<3.5) = chronic liver disease, nephrotic syndrome, malnutrition, or severe inflammation.',
    ifHighMeans: 'Indirect Bili high = hemolysis or Gilbert syndrome. Direct Bili high = hepatitis or bile-duct obstruction (dark urine, pale stools, itching).',
    criticalAlert: 'Rapidly rising bilirubin with drowsiness/confusion (hepatic encephalopathy emergency).',
    professorPearl: 'Remember: AST/ALT measure DAMAGE, whereas Albumin and INR measure actual liver FUNCTION (synthetic reserve)!',
  },

  // Kidney & Urine
  {
    id: 'kid_cr',
    section: 'kidney_urine',
    name: 'Serum Creatinine, Urea & eGFR',
    shortCode: 'Cr / eGFR',
    normalRange: 'Cr: 0.6–1.2 mg/dL · Urea: 15–40 mg/dL · eGFR: ≥90 mL/min/1.73m²',
    sampleAndPrep: 'Serum Tube · Avoid heavy meat meal & dehydration right before routine draw.',
    ifLowMeans: 'Low Creatinine can reflect low muscle mass (elderly/frail — kidney function may still be reduced!).',
    ifHighMeans: 'Acute Kidney Injury (dehydration, NSAIDs, sepsis, obstruction) or Chronic Kidney Disease (diabetes/BP). Urea:Cr >20:1 suggests pre-renal dehydration or GI bleed.',
    criticalAlert: 'eGFR <15 mL/min or Cr doubling quickly with low urine output / high K+.',
    professorPearl: 'Always check eGFR — a frail 75-year-old with "normal" Cr of 1.2 may actually have Stage 3 CKD! Adjust antibiotic & contrast doses using eGFR.',
  },
  {
    id: 'kid_urine',
    section: 'kidney_urine',
    name: 'Urine Routine, Microscopy & Urine ACR',
    shortCode: 'Urine R/M · ACR',
    normalRange: 'WBC: <5/HPF · RBC: <3/HPF · Nitrite: Neg · ACR: <30 mg/g',
    sampleAndPrep: 'Clean-catch midstream urine (read within 1 hour to avoid crystal/bacteria overgrowth).',
    ifLowMeans: 'Not applicable.',
    ifHighMeans: 'WBC + Nitrite + Leukocyte esterase = UTI. RBC + pain = kidney stone; dysmorphic RBC + protein = glomerular kidney disease. ACR 30–300 = early diabetic nephropathy!',
    criticalAlert: 'Positive nitrites + fever/rigors + flank pain (pyelonephritis/urosepsis).',
    professorPearl: 'Do NOT treat asymptomatic bacteria in healthy elderly/catheterized patients blindly — treat infection symptoms + culture!',
  },

  // Cardiac & Thyroid
  {
    id: 'car_trop',
    section: 'cardiac_thyroid',
    name: 'High-Sensitivity Troponin I/T & BNP',
    shortCode: 'hs-Trop / NT-proBNP',
    normalRange: 'hs-Trop: <99th percentile lab cutoff · NT-proBNP: <125 pg/mL (age-adjusted)',
    sampleAndPrep: 'Urgent serial draws (0 hr & 1–3 hr) for chest pain — NO fasting!',
    ifLowMeans: 'Very low BNP strongly rules out acute heart failure as the cause of breathlessness.',
    ifHighMeans: 'Rising/falling Troponin = acute heart attack (ACS/NSTEMI/STEMI); steady mild rise = renal failure/sepsis/strain. High BNP = fluid overload / heart failure.',
    criticalAlert: 'Any acute chest pain + rising Troponin or ST-elevation on ECG = call 108/Cath lab immediately!',
    professorPearl: 'Never wait for Troponin to start emergency care if the ECG already shows STEMI!',
  },
  {
    id: 'car_lipid',
    section: 'cardiac_thyroid',
    name: 'Lipid Profile (LDL, HDL, Triglycerides)',
    shortCode: 'Lipid Panel',
    normalRange: 'LDL: <100 mg/dL (<70 if diabetes/heart) · HDL: >40M/>50F · TG: <150 mg/dL',
    sampleAndPrep: '9–12 hr fasting preferred if TG is borderline.',
    ifLowMeans: 'Low HDL raises cardiovascular risk even when Total Cholesterol looks normal.',
    ifHighMeans: 'High LDL drives atherosclerotic heart attack/stroke. TG >500–1,000 increases acute pancreatitis risk.',
    criticalAlert: 'Triglycerides >1,000 mg/dL (high acute pancreatitis risk).',
    professorPearl: 'Indians often show "atherogenic dyslipidemia": normal LDL + LOW HDL + HIGH Triglycerides. Check ApoB or Non-HDL for fuller risk picture!',
  },
  {
    id: 'car_tsh',
    section: 'cardiac_thyroid',
    name: 'Thyroid Profile (TSH, Free T4, Free T3)',
    shortCode: 'TSH / FT4',
    normalRange: 'TSH: 0.4–4.5 mIU/L (varies slightly in pregnancy trimesters)',
    sampleAndPrep: 'Morning draw ideal · Pause biotin supplements 48–72 hrs before testing (interferes with assay!).',
    ifLowMeans: 'Low TSH + High FT4 = Hyperthyroidism (palpitations, weight loss, tremors, heat intolerance).',
    ifHighMeans: 'High TSH + Low FT4 = Hypothyroidism (fatigue, weight gain, constipation, cold intolerance, irregular periods).',
    criticalAlert: 'TSH >50 (myxedema risk) or undetectable TSH + fever/tachycardia (thyroid storm).',
    professorPearl: 'Think of TSH as the thermostat: Brain shouts LOUD (High TSH) when the thyroid factory is LAZY (Low T4)!',
  },

  // Infectious
  {
    id: 'inf_markers',
    section: 'infectious',
    name: 'CRP & Procalcitonin',
    shortCode: 'CRP / PCT',
    normalRange: 'CRP: <5 mg/L · Procalcitonin: <0.1 ng/mL',
    sampleAndPrep: 'Serum Tube · Interpret trend over 48 hrs rather than one number.',
    ifLowMeans: 'Low PCT (<0.25) favors viral/non-bacterial cause or good antibiotic response.',
    ifHighMeans: 'CRP rises in ANY inflammation (infection, arthritis, surgery, trauma). PCT rises more selectively in bacterial sepsis.',
    criticalAlert: 'PCT >2.0 ng/mL with low BP/confusion = high sepsis/septic shock probability.',
    professorPearl: 'Never chase a CRP number alone without asking "Is the patient clinically improving?"',
  },
  {
    id: 'inf_fever',
    section: 'infectious',
    name: 'Dengue (NS1/IgM), Malaria RDT & Blood Culture',
    shortCode: 'Fever Panel',
    normalRange: 'Negative / No growth at 5 days',
    sampleAndPrep: 'NS1 = Day 1–5 · IgM = Day 5+ · Blood Culture = Day 1–7 BEFORE antibiotics!',
    ifLowMeans: 'Early negative IgM on Day 2 does NOT rule out Dengue — check NS1!',
    ifHighMeans: 'NS1+ = acute active Dengue. Paired blood culture isolates exact typhoid/sepsis bug + antibiotic sensitivities.',
    criticalAlert: 'Any fever + bleeding gums, persistent vomiting, severe belly pain, drowsiness, or drop in urine.',
    professorPearl: 'Stop relying on a single Widal test for typhoid — it causes massive over-diagnosis of antibiotics in India! Order Blood Culture.',
  },

  // Imaging
  {
    id: 'img_cxr',
    section: 'imaging',
    name: 'Chest X-Ray (PA View)',
    shortCode: 'CXR PA',
    normalRange: 'Clear lung fields, sharp costophrenic angles, cardiothoracic ratio <50%',
    sampleAndPrep: 'Full deep breath hold · Remove chains/bras with metal clasps.',
    ifLowMeans: 'Blacker/hyperinflated lungs + flat diaphragm suggest COPD/asthma air-trapping.',
    ifHighMeans: 'White consolidation = pneumonia; blunted CP angle = pleural effusion; Kerley B lines + big heart = heart failure; air under diaphragm = perforated viscus emergency!',
    criticalAlert: 'Tension pneumothorax (lung collapse + trachea shift) or free air under diaphragm.',
    professorPearl: 'Always read CXR systematically using ABCDE: Airway, Breathing (lungs/pleura), Cardiac silhouette, Diaphragm, Everything else (bones/lines).',
  },
  {
    id: 'img_ct_mri',
    section: 'imaging',
    name: 'CT Scan vs MRI vs Ultrasound (USG)',
    shortCode: 'USG / CT / MRI',
    normalRange: 'Normal organ size, no mass/free fluid/bleed/infarct/calculus',
    sampleAndPrep: 'USG Abd: 6 hr fast, full bladder for pelvis · IV CT Contrast: verify eGFR & dye allergy.',
    ifLowMeans: 'Always pick zero-radiation USG first in pregnancy & children.',
    ifHighMeans: 'CT = fastest for acute stroke bleed, trauma, lung embolism & kidney stones. MRI = superior for brain soft tissue, spine discs, nerves, ligaments & liver lesions.',
    criticalAlert: 'Acute stroke CT excludes bleed within minutes so thrombolysis decision is safe.',
    professorPearl: 'Rule of thumb: "Bone, Bleed, Stones, Trauma = CT. Brain, Spine, Cord, Ligaments = MRI. Gallstones, Pregnancy, Kidneys, Fluid = USG."',
  },

  // Special & ECG
  {
    id: 'spc_ecg',
    section: 'special_ecg',
    name: '12-Lead ECG (Electrocardiogram)',
    shortCode: 'ECG',
    normalRange: 'Rate 60–100 bpm · Sinus rhythm · PR 120–200 ms · QRS <120 ms · QTc <450M/<460F ms',
    sampleAndPrep: 'Lie still 10 seconds · Check lead placement (avoid limb reversal errors!).',
    ifLowMeans: 'Rate <60 = bradycardia; ST depression/T-wave inversion = ischemia or strain.',
    ifHighMeans: 'ST elevation in contiguous leads = STEMI heart attack. Peaked tall T-waves = high Potassium (K+!). Irregular rhythm with no P-waves = Atrial Fibrillation.',
    criticalAlert: 'ST-elevation MI, VTach/VFib, Complete Heart Block, or QTc >500 ms.',
    professorPearl: 'Read every ECG in fixed order: Rate → Rhythm → Axis → P wave → PR interval → QRS → ST segment → T wave → QTc.',
  },
  {
    id: 'spc_vit',
    section: 'special_ecg',
    name: 'Vitamin B12, Vitamin D3 & Serum Ferritin',
    shortCode: 'B12 / Vit D / Ferritin',
    normalRange: 'B12: 200–900 pg/mL · 25-OH Vit D: 30–100 ng/mL · Ferritin: 30–300 ng/mL',
    sampleAndPrep: 'Serum Tube · Ferritin rises falsely during fever/inflammation (acute-phase reactant).',
    ifLowMeans: 'Low B12 = tingling feet/hands, memory fog, macrocytic anemia (very common in Indian vegetarians!). Low Vit D = bone ache, proximal weakness, fall risk. Low Ferritin = true iron depletion.',
    ifHighMeans: 'Excess unsupervised Vit D megadoses can spike Calcium (kidney stones/nausea).',
    criticalAlert: 'Severe B12 deficiency can cause irreversible spinal cord damage (SACD) if delayed.',
    professorPearl: 'In Indian OPD patients with chronic fatigue or numbness, checking B12 + Ferritin + TSH + HbA1c catches the majority of reversible causes!',
  },
];

export const INTERACTIVE_LAB_MARKERS: InteractiveLabMarker[] = [
  {
    id: 'sim_hb',
    label: 'Hemoglobin (Hb)',
    unit: 'g/dL',
    defaultVal: 13.8,
    lowCrit: 7,
    lowNorm: 12,
    highNorm: 17.5,
    highCrit: 20,
    lowHint: 'Below normal (Anemia). Next step: check MCV, Ferritin, Reticulocytes & B12 to find the exact cause rather than guessing.',
    normHint: 'Healthy oxygen-carrying range for most adults.',
    highHint: 'Elevated Hb — assess hydration, smoking history, sleep apnea, or chronic lung disease.',
    critHint: 'Critical range! Urgent medical review required immediately (severe anemia <7 or hyperviscosity >20).',
  },
  {
    id: 'sim_hba1c',
    label: 'HbA1c (3-mo Sugar)',
    unit: '%',
    defaultVal: 5.4,
    lowNorm: 4.0,
    highNorm: 5.6,
    highCrit: 10.0,
    lowHint: 'Unusually low HbA1c — review for frequent hypoglycemia or false lowering from hemolytic anemia.',
    normHint: 'Normal glycemic range (<5.7%). Keep up balanced nutrition & regular exercise.',
    highHint: '5.7–6.4% indicates Pre-Diabetes; ≥6.5% indicates Diabetes (confirm with repeat or FBS).',
    critHint: 'Very poorly controlled glucose (>10%) — requires prompt physician titration & kidney/eye/foot checks.',
  },
  {
    id: 'sim_k',
    label: 'Potassium (K+)',
    unit: 'mEq/L',
    defaultVal: 4.2,
    lowCrit: 2.5,
    lowNorm: 3.5,
    highNorm: 5.0,
    highCrit: 6.0,
    lowHint: 'Hypokalemia — can trigger cramps, weakness & heart arrhythmias. Check diarrhea, vomiting, or diuretics.',
    normHint: 'Safe cardiac-electrical potassium range (3.5–5.0 mEq/L).',
    highHint: 'Hyperkalemia — rule out hemolyzed sample first; check kidney function (eGFR) & ACEi/ARB drugs.',
    critHint: 'MEDICAL EMERGENCY: Critical K+ risks sudden cardiac arrest. Immediate 12-lead ECG & ER care!',
  },
  {
    id: 'sim_plt',
    label: 'Platelets',
    unit: '/µL',
    defaultVal: 220000,
    lowCrit: 20000,
    lowNorm: 150000,
    highNorm: 450000,
    highCrit: 1000000,
    lowHint: 'Thrombocytopenia — evaluate Dengue/malaria/viral fever, medications, or ITP; inspect skin for petechiae.',
    normHint: 'Normal clotting platelet count (150k–450k /µL).',
    highHint: 'Thrombocytosis — often reactive to infection/iron deficiency; evaluate if persistent.',
    critHint: 'Critical platelet range (<20k high bleeding risk; >1M clot/bleeding risk) — urgent hematology/hospital review!',
  },
  {
    id: 'sim_tsh',
    label: 'TSH (Thyroid)',
    unit: 'mIU/L',
    defaultVal: 2.1,
    lowCrit: 0.05,
    lowNorm: 0.4,
    highNorm: 4.5,
    highCrit: 20,
    lowHint: 'Low TSH — check Free T4/T3 for hyperthyroidism (palpitations, heat intolerance, weight loss).',
    normHint: 'Normal thyroid thermostat balance (0.4–4.5 mIU/L).',
    highHint: 'Elevated TSH — check Free T4 & anti-TPO for hypothyroidism (fatigue, weight gain, constipation).',
    critHint: 'Markedly abnormal TSH — prompt endocrinology/physician management needed.',
  },
  {
    id: 'sim_cr',
    label: 'Serum Creatinine',
    unit: 'mg/dL',
    defaultVal: 0.9,
    lowNorm: 0.6,
    highNorm: 1.2,
    highCrit: 4.0,
    lowHint: 'Low creatinine often reflects low muscle mass (especially in frail seniors — verify eGFR!).',
    normHint: 'Typical adult range — still calculate eGFR based on age & sex.',
    highHint: 'Elevated creatinine — evaluate dehydration, NSAIDs, uncontrolled BP/diabetes, or urinary obstruction.',
    critHint: 'Critically elevated creatinine — urgent nephrology/ER evaluation for AKI or advanced CKD!',
  },
  {
    id: 'sim_alt',
    label: 'ALT / SGPT (Liver)',
    unit: 'U/L',
    defaultVal: 28,
    lowNorm: 7,
    highNorm: 45,
    highCrit: 500,
    lowHint: 'Below range — generally benign clinically.',
    normHint: 'Normal liver enzyme range (no active hepatocyte leak).',
    highHint: 'Hepatocellular stress — review fatty liver, alcohol, viral hepatitis, or meds/herbal supplements.',
    critHint: 'Severely elevated ALT (>500 U/L) — urgent evaluation for acute viral, ischemic, or drug-induced liver injury!',
  },
  {
    id: 'sim_ldl',
    label: 'LDL Cholesterol',
    unit: 'mg/dL',
    defaultVal: 92,
    lowNorm: 40,
    highNorm: 100,
    highCrit: 190,
    lowHint: 'Low LDL — generally protective; rarely secondary to severe malnutrition/hyperthyroidism.',
    normHint: 'Optimal LDL (<100 mg/dL; note target <70 for patients with diabetes or prior heart event).',
    highHint: 'Elevated LDL — lifestyle diet/exercise optimization & risk scoring for statin discussion.',
    critHint: 'LDL ≥190 mg/dL — high genetic/familial hypercholesterolemia risk; strongly warrants physician review.',
  },
];

export const SIX_STEP_DECODING_FRAMEWORK = [
  { step: 1, title: 'Patient First', detail: 'Never read a number in isolation. Age, sex, pregnancy, current fever, and symptoms completely change what “normal” means.' },
  { step: 2, title: 'Verify Sample & Timing', detail: 'Was blood drawn fasting? Hemolyzed (fake high K+)? Dengue IgM too early (Day 2)? Blood culture taken AFTER antibiotics?' },
  { step: 3, title: 'Check Units & Lab Range', detail: 'Units vary (mg/dL vs mmol/L, ng/mL vs pg/mL). Always read the exact performing laboratory’s reference interval.' },
  { step: 4, title: 'Compare Against Baseline', detail: 'A Creatinine jump from 0.7 to 1.3 inside “normal” is actually a huge acute drop in kidney function!' },
  { step: 5, title: 'Read Pattern Clusters', detail: 'Group markers: e.g., Hb + MCV + Ferritin; ALT/AST vs ALP/GGT; pH + CO2 + HCO3-; WBC + CRP + Procalcitonin.' },
  { step: 6, title: 'Catch Panic Values First', detail: 'Scan K+, Na+, Glucose, Platelets, Hb, pH, Troponin & INR first so life-threatening values never wait in a queue.' },
];
