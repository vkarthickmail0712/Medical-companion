export type DiseaseCategory =
  | 'Vector-Borne'
  | 'Respiratory & Seasonal'
  | 'Water & Food-Borne'
  | 'Metabolic & NCD'
  | 'Heart & Neuro'
  | 'Maternal, Child & Nutrition'
  | 'Skin, Eye & Environment'
  | 'Infectious & Chronic';

export type DiseaseTrend = 'rising' | 'seasonal_peak' | 'steady_high';

export interface DiseasePatternEntry {
  rank: number;
  id: string;
  name: string;
  category: DiseaseCategory;
  trend: DiseaseTrend;
  peakSeason: string;
  primaryStates: string[];
  patternSummary: string;
  earlySymptoms: string[];
  preventionSteps: string[];
  safetyAlert: string;
  specialist: string;
  sourceLabel: string;
  sourceUrl: string;
}

export interface StateDiseaseProfile {
  id: string;
  stateName: string;
  region: string;
  currentSeasonNote: string;
  ongoingPatterns: string[];
  topRiskFactors: string[];
  preventionPriority: string[];
  portalLabel: string;
  portalUrl: string;
}

export interface MonthlyPatternPoint {
  month: string;
  vectorBorne: number;
  respiratory: number;
  waterBorne: number;
}

// Illustrative 0–100 seasonal pattern index derived from typical Indian monsoon/winter epidemiology (NOT live case counts)
export const INDIA_SEASONAL_PATTERN_INDEX: MonthlyPatternPoint[] = [
  { month: 'Jan', vectorBorne: 18, respiratory: 86, waterBorne: 22 },
  { month: 'Feb', vectorBorne: 16, respiratory: 72, waterBorne: 24 },
  { month: 'Mar', vectorBorne: 20, respiratory: 50, waterBorne: 36 },
  { month: 'Apr', vectorBorne: 26, respiratory: 35, waterBorne: 52 },
  { month: 'May', vectorBorne: 34, respiratory: 30, waterBorne: 68 },
  { month: 'Jun', vectorBorne: 54, respiratory: 42, waterBorne: 82 },
  { month: 'Jul', vectorBorne: 78, respiratory: 56, waterBorne: 92 },
  { month: 'Aug', vectorBorne: 90, respiratory: 64, waterBorne: 88 },
  { month: 'Sep', vectorBorne: 94, respiratory: 68, waterBorne: 78 },
  { month: 'Oct', vectorBorne: 86, respiratory: 74, waterBorne: 58 },
  { month: 'Nov', vectorBorne: 68, respiratory: 88, waterBorne: 38 },
  { month: 'Dec', vectorBorne: 38, respiratory: 94, waterBorne: 26 },
];

export const STATE_DISEASE_PROFILES: StateDiseaseProfile[] = [
  {
    id: 'tn',
    stateName: 'Tamil Nadu',
    region: 'South India',
    currentSeasonNote: 'North-East monsoon follow-on & cool-season window: watch dengue, viral influenza, scrub typhus, and chronic NCD follow-ups.',
    ongoingPatterns: ['Dengue & Chikungunya', 'Seasonal Influenza / URI', 'Type 2 Diabetes & Hypertension', 'Leptospirosis (post-rain)', 'Scrub Typhus (hills/rural)'],
    topRiskFactors: ['Stagnant rainwater in overhead tanks & sumps', 'High salt/carb dietary pattern driving diabetes/BP', 'Waterlogging in coastal/urban pockets'],
    preventionPriority: ['Dry-day weekly water check every Friday', 'Boiled/filtered water after heavy rain', 'Annual HbA1c, BP & kidney screening for adults 30+'],
    portalLabel: 'TN Health & Public Health Portal',
    portalUrl: 'https://www.tnhealth.tn.gov.in/',
  },
  {
    id: 'kl',
    stateName: 'Kerala',
    region: 'South India',
    currentSeasonNote: 'High surveillance focus on leptospirosis, dengue, seasonal flu, and lifestyle NCDs across ageing households.',
    ongoingPatterns: ['Dengue Fever', 'Leptospirosis', 'Seasonal Influenza (H1N1/Flu)', 'Hypertension & Diabetes', 'Cardiovascular Disease'],
    topRiskFactors: ['Heavy rainfall & humid vegetation', 'High proportion of senior citizens with comorbidities'],
    preventionPriority: ['Use protective boots if walking in floodwater', 'Prompt fever testing (NS1/CBC)', 'Regular cardiac & BP checks'],
    portalLabel: 'Kerala DHS Health Portal',
    portalUrl: 'https://dhs.kerala.gov.in/',
  },
  {
    id: 'mh',
    stateName: 'Maharashtra',
    region: 'West India',
    currentSeasonNote: 'Dense metro & coastal patterns keep dengue, malaria, flu, and air-quality respiratory issues in focus.',
    ongoingPatterns: ['Dengue & Malaria', 'Swine Flu / Influenza A', 'Tuberculosis (urban clusters)', 'Air-Pollution Asthma/COPD', 'Diabetes & Heart Disease'],
    topRiskFactors: ['Construction water pools', 'Urban humidity & traffic dust', 'Crowded commuter corridors'],
    preventionPriority: ['Cover indoor water drums & use nets', 'N95 mask on poor-AQI days', 'Early cough check if >2 weeks'],
    portalLabel: 'NCVBDC India Portal',
    portalUrl: 'https://ncvbdc.mohfw.gov.in/',
  },
  {
    id: 'ka',
    stateName: 'Karnataka',
    region: 'South India',
    currentSeasonNote: 'Urban Bengaluru & coastal belt see persistent dengue, allergic respiratory flares, and young-adult metabolic NCDs.',
    ongoingPatterns: ['Dengue & Chikungunya', 'Allergic Rhinitis / Asthma', 'Type 2 Diabetes', 'Kyasanur / Scrub Typhus (Malnad)', 'Stroke & Hypertension'],
    topRiskFactors: ['Cool misty mornings & pollen/construction dust', 'Sedentary tech-work lifestyles'],
    preventionPriority: ['Eliminate balcony/flowerpot water', 'Flu vaccine for seniors & asthmatics', 'Daily 30-min walk & sleep hygiene'],
    portalLabel: 'IDSP India Surveillance',
    portalUrl: 'https://idsp.mohfw.gov.in/',
  },
  {
    id: 'dl',
    stateName: 'Delhi NCR',
    region: 'North India',
    currentSeasonNote: 'Winter inversion drives sharp respiratory, asthma, COPD, and viral URI spikes alongside cardiac risks.',
    ongoingPatterns: ['COPD / Asthma / Air-Quality Illness', 'Seasonal Influenza & RSV', 'Dengue (post-monsoon tail)', 'Hypertension & Cardiac Events', 'Typhoid & Hepatitis A/E'],
    topRiskFactors: ['Severe winter PM2.5 / smog episodes', 'Cold-snap blood pressure surges'],
    preventionPriority: ['Monitor AQI; wear N95 outdoors & use HEPA indoors if sensitive', 'Keep rescue inhalers ready', 'Flu/pneumococcal shots for 60+'],
    portalLabel: 'MoHFW India Portal',
    portalUrl: 'https://www.mohfw.gov.in/',
  },
  {
    id: 'up',
    stateName: 'Uttar Pradesh',
    region: 'North India',
    currentSeasonNote: 'High burden across seasonal fevers, vector-borne illness, water-borne diarrhea, TB, and maternal anemia.',
    ongoingPatterns: ['Vector-Borne Fevers (Dengue/JE)', 'Tuberculosis (NTEP)', 'Acute Diarrheal Disease', 'Maternal & Child Anemia', 'Hypertension & Diabetes'],
    topRiskFactors: ['Seasonal flooding & drainage pools', 'Delayed primary diagnosis in rural blocks'],
    preventionPriority: ['Oral Rehydration (ORS) & zinc immediately for loose stools', 'Safe drinking water & handwashing', 'Complete TB screening for persistent cough'],
    portalLabel: 'NTEP India TB Portal',
    portalUrl: 'https://tbcindia.mohfw.gov.in/',
  },
  {
    id: 'wb',
    stateName: 'West Bengal',
    region: 'East India',
    currentSeasonNote: 'Warm humid belt keeps dengue, malaria, enteric fever, and arsenic/water-quality conditions on active watch.',
    ongoingPatterns: ['Dengue & Malaria', 'Acute Gastroenteritis', 'Typhoid / Enteric Fever', 'Respiratory Infections', 'Chronic Kidney & NCDs'],
    topRiskFactors: ['Standing monsoon puddles', 'Humid climate & water contamination'],
    preventionPriority: ['Mosquito nets & window mesh', 'Clean drinking water (RO/boiled)', 'Complete prescribed fever antibiotics only with doctor advice'],
    portalLabel: 'NCVBDC India Portal',
    portalUrl: 'https://ncvbdc.mohfw.gov.in/',
  },
  {
    id: 'gj',
    stateName: 'Gujarat',
    region: 'West India',
    currentSeasonNote: 'Year-round vigilance on NCDs (diabetes/cardiac), seasonal flu, malaria/dengue, and summer heatstroke.',
    ongoingPatterns: ['Diabetes & Heart Disease', 'Malaria & Dengue', 'Heat-Related Illness (Mar–Jun)', 'Seasonal Influenza', 'Chronic Kidney Disease'],
    topRiskFactors: ['Extreme summer heat waves', 'High-fat/sugar festive diets'],
    preventionPriority: ['ORS/hydration & shade during 12–4 PM heat alerts', 'Annual lipid, ECG & kidney checks', 'Clean water storage'],
    portalLabel: 'MoHFW India Portal',
    portalUrl: 'https://www.mohfw.gov.in/',
  },
  {
    id: 'rj',
    stateName: 'Rajasthan',
    region: 'North-West India',
    currentSeasonNote: 'Hot dry summers bring heatstroke and dehydration; winter brings flu & dust-linked respiratory flares.',
    ongoingPatterns: ['Heatstroke & Dehydration', 'Dust / Silicosis / COPD', 'Seasonal Flu & Pneumonia', 'Malaria / Dengue (post-rain)', 'Maternal Anemia & NCDs'],
    topRiskFactors: ['Extreme temperatures', 'Dust storms & occupational dust exposure'],
    preventionPriority: ['Light cotton clothing, ORS & avoid midday sun', 'Masks for dusty/mining areas', 'Iron-rich balanced nutrition'],
    portalLabel: 'NHM India Portal',
    portalUrl: 'https://nhm.gov.in/',
  },
  {
    id: 'ap_ts',
    stateName: 'Andhra Pradesh & Telangana',
    region: 'South India',
    currentSeasonNote: 'Watch dengue/viral fevers, heat exhaustion, kidney stones, diabetes, and winter respiratory infections.',
    ongoingPatterns: ['Dengue & Viral Fevers', 'Type 2 Diabetes & Hypertension', 'Kidney Stones / CKD Pockets', 'Heat Exhaustion', 'Gastroenteritis'],
    topRiskFactors: ['High summer ambient heat', 'Low water intake & high-spice/salt diets'],
    preventionPriority: ['2.5–3 L safe water daily in heat', 'Weekly mosquito breeding checks', 'Early screening for BP, glucose & kidney health'],
    portalLabel: 'IDSP India Surveillance',
    portalUrl: 'https://idsp.mohfw.gov.in/',
  },
];

export const INDIA_TOP_30_DISEASES: DiseasePatternEntry[] = [
  {
    rank: 1, id: 'dengue', name: 'Dengue Fever', category: 'Vector-Borne', trend: 'seasonal_peak',
    peakSeason: 'Jul – Nov (Monsoon / Post-Monsoon)', primaryStates: ['Tamil Nadu', 'Kerala', 'Karnataka', 'Maharashtra', 'Delhi NCR', 'West Bengal'],
    patternSummary: 'Major recurring urban/semi-urban outbreak pattern transmitted by daytime-biting Aedes mosquitoes.',
    earlySymptoms: ['Sudden high fever', 'Severe eye/joint/body pain', 'Mild skin rash', 'Headache'],
    preventionSteps: ['Empty/scrub stagnant water weekly (coolers, flowerpots, terraces)', 'Use window mesh & daytime mosquito repellent', 'Cover water tanks tightly'],
    safetyAlert: 'Avoid NSAIDs (ibuprofen/aspirin). Go to ER if bleeding gums, vomiting, belly pain, or sudden platelet drop occurs.',
    specialist: 'General Physician', sourceLabel: 'NCVBDC India', sourceUrl: 'https://ncvbdc.mohfw.gov.in/',
  },
  {
    rank: 2, id: 'influenza', name: 'Seasonal Influenza (Flu / H1N1 / H3N2)', category: 'Respiratory & Seasonal', trend: 'rising',
    peakSeason: 'Nov – Feb & Monsoon dip', primaryStates: ['Delhi NCR', 'Tamil Nadu', 'Kerala', 'Maharashtra', 'Karnataka'],
    patternSummary: 'Fast-spreading viral respiratory pattern causing winter/rainy-season spikes, higher risk for seniors and asthmatics.',
    earlySymptoms: ['Fever & chills', 'Sore throat', 'Dry cough', 'Fatigue'],
    preventionSteps: ['Annual influenza vaccine (especially seniors, pregnant women, diabetics)', 'Hand hygiene & mask in crowded transit', 'Rest & stay home when feverish'],
    safetyAlert: 'Seek urgent care if SpO2 drops below 94%, breathing gets fast, or fever persists beyond 4 days.',
    specialist: 'General Physician / Pulmonologist', sourceLabel: 'WHO Influenza', sourceUrl: 'https://www.who.int/',
  },
  {
    rank: 3, id: 'hypertension', name: 'Hypertension (High Blood Pressure)', category: 'Metabolic & NCD', trend: 'steady_high',
    peakSeason: 'Year-round (Winter spikes)', primaryStates: ['All Indian States'],
    patternSummary: 'Often silent leading risk factor behind Indian strokes, heart attacks, and chronic kidney disease.',
    earlySymptoms: ['Often no symptoms', 'Morning headache', 'Dizziness', 'Blurred vision (severe)'],
    preventionSteps: ['Keep salt under 5 g/day', 'Check BP monthly after age 30', '30 mins brisk walking & consistent sleep'],
    safetyAlert: 'BP >=180/120 with chest pain, vision change, or numbness is a medical emergency (108/112).',
    specialist: 'Cardiologist / General Physician', sourceLabel: 'ICMR Guidelines', sourceUrl: 'https://www.icmr.gov.in/',
  },
  {
    rank: 4, id: 'diabetes', name: 'Type 2 Diabetes Mellitus', category: 'Metabolic & NCD', trend: 'rising',
    peakSeason: 'Year-round', primaryStates: ['Tamil Nadu', 'Kerala', 'Karnataka', 'Gujarat', 'Maharashtra'],
    patternSummary: 'Rapidly rising Indian metabolic pattern linked to visceral adiposity, diet, stress, and low activity.',
    earlySymptoms: ['Excess thirst & urination', 'Fatigue', 'Slow wound healing', 'Numb/tingling feet'],
    preventionSteps: ['Screen HbA1c / FBS annually from age 30 (earlier if family history)', 'Cut sugary drinks & refined carbs', 'Build muscle & daily walking habit'],
    safetyAlert: 'Sugar <70 with shaking/confusion or >350 with vomiting needs immediate medical care.',
    specialist: 'Endocrinologist / Diabetologist', sourceLabel: 'WHO Diabetes', sourceUrl: 'https://www.who.int/health-topics/diabetes',
  },
  {
    rank: 5, id: 'ihd', name: 'Coronary Heart Disease (IHD / Heart Attack)', category: 'Heart & Neuro', trend: 'steady_high',
    peakSeason: 'Year-round (Early-morning & winter peak)', primaryStates: ['All Indian States'],
    patternSummary: 'Leading cause of adult mortality in India, increasingly affecting adults in their 30s and 40s.',
    earlySymptoms: ['Chest pressure/heaviness', 'Sweating & nausea', 'Jaw/left-arm pain', 'Sudden breathlessness'],
    preventionSteps: ['Control BP, LDL cholesterol & sugar', 'Quit tobacco/smoking completely', 'Regular cardiac checks if diabetic or strong family history'],
    safetyAlert: 'Any crushing chest pain lasting >5 mins — call 108 / 112 immediately. Do NOT drive yourself.',
    specialist: 'Cardiologist', sourceLabel: 'WHO Heart Health', sourceUrl: 'https://www.who.int/health-topics/cardiovascular-diseases',
  },
  {
    rank: 6, id: 'stroke', name: 'Stroke (Brain Attack)', category: 'Heart & Neuro', trend: 'steady_high',
    peakSeason: 'Year-round (Winter morning peak)', primaryStates: ['All Indian States'],
    patternSummary: 'Major cause of disability requiring golden-hour hospital response within 4.5 hours of onset.',
    earlySymptoms: ['Face drooping', 'One-sided arm/leg weakness', 'Slurred speech', 'Sudden imbalance'],
    preventionSteps: ['Tight blood pressure & cholesterol control', 'Avoid tobacco & excess alcohol', 'Manage atrial fibrillation & diabetes'],
    safetyAlert: 'Act FAST — Face, Arm, Speech, Time. Call 108 / 112 immediately for CT/stroke-unit triage.',
    specialist: 'Neurologist', sourceLabel: 'WHO Neurological', sourceUrl: 'https://www.who.int/health-topics/neurological-disorders',
  },
  {
    rank: 7, id: 'tb', name: 'Tuberculosis (TB)', category: 'Infectious & Chronic', trend: 'steady_high',
    peakSeason: 'Year-round', primaryStates: ['Uttar Pradesh', 'Maharashtra', 'Madhya Pradesh', 'Bihar', 'Rajasthan'],
    patternSummary: 'India priority infectious disease — completely curable when diagnosed early with free NTEP medicines.',
    earlySymptoms: ['Cough >2 weeks', 'Evening fever', 'Night sweats', 'Unexplained weight loss'],
    preventionSteps: ['Test sputum/CBNAAT early for prolonged cough', 'Ensure good room ventilation & sunlight', 'Finish the entire 6-month course without stopping'],
    safetyAlert: 'Coughing up blood or severe breathlessness needs urgent hospital assessment.',
    specialist: 'Pulmonologist', sourceLabel: 'NTEP India', sourceUrl: 'https://tbcindia.mohfw.gov.in/',
  },
  {
    rank: 8, id: 'copd_asthma', name: 'COPD & Air-Pollution Asthma', category: 'Respiratory & Seasonal', trend: 'rising',
    peakSeason: 'Oct – Feb (Smog & Winter)', primaryStates: ['Delhi NCR', 'Uttar Pradesh', 'Maharashtra', 'Rajasthan', 'Karnataka'],
    patternSummary: 'Triggered by PM2.5 smog, biomass smoke, dust, and seasonal viral flares.',
    earlySymptoms: ['Wheezing', 'Chest tightness', 'Chronic morning cough', 'Shortness of breath'],
    preventionSteps: ['Wear N95 mask on poor-AQI days', 'Switch from indoor smoke to clean LPG/electric', 'Take controller inhalers regularly as prescribed'],
    safetyAlert: 'Gasping at rest, inability to speak full sentences, or bluish lips — call 108 immediately.',
    specialist: 'Pulmonologist', sourceLabel: 'WHO Air Quality', sourceUrl: 'https://www.who.int/',
  },
  {
    rank: 9, id: 'diarrhea', name: 'Acute Diarrheal Disease & Gastroenteritis', category: 'Water & Food-Borne', trend: 'seasonal_peak',
    peakSeason: 'Apr – Sep (Summer & Monsoon)', primaryStates: ['All Indian States'],
    patternSummary: 'Common preventable illness caused by contaminated water, street food, or viral rotavirus.',
    earlySymptoms: ['Frequent watery stools', 'Stomach cramps', 'Nausea / vomiting', 'Weakness / dry mouth'],
    preventionSteps: ['Drink boiled or safe filtered water', 'Wash hands with soap before meals', 'Keep rotavirus vaccine up to date for infants'],
    safetyAlert: 'Start WHO ORS + zinc immediately; seek ER care if no urine for 8 hrs, blood in stool, or severe lethargy.',
    specialist: 'General Physician / Pediatrician', sourceLabel: 'IDSP India', sourceUrl: 'https://idsp.mohfw.gov.in/',
  },
  {
    rank: 10, id: 'typhoid', name: 'Typhoid (Enteric Fever)', category: 'Water & Food-Borne', trend: 'seasonal_peak',
    peakSeason: 'May – Oct', primaryStates: ['Uttar Pradesh', 'Delhi NCR', 'West Bengal', 'Bihar', 'Tamil Nadu'],
    patternSummary: 'Bacterial water/food-borne fever rising during hot and rainy months.',
    earlySymptoms: ['Step-ladder persistent fever', 'Headache', 'Weakness', 'Constipation or loose stools'],
    preventionSteps: ['Avoid raw ice & unverified street drinks', 'Consider typhoid conjugate vaccine', 'Proper handwashing after toilet use'],
    safetyAlert: 'Never self-start antibiotics without lab testing; severe belly pain or confusion requires urgent care.',
    specialist: 'General Physician', sourceLabel: 'MoHFW India', sourceUrl: 'https://www.mohfw.gov.in/',
  },
  {
    rank: 11, id: 'malaria', name: 'Malaria', category: 'Vector-Borne', trend: 'seasonal_peak',
    peakSeason: 'Jun – Nov', primaryStates: ['Odisha', 'Chhattisgarh', 'Jharkhand', 'Maharashtra', 'West Bengal'],
    patternSummary: 'Transmitted by night-biting Anopheles mosquitoes; preventable and fully curable when treated promptly.',
    earlySymptoms: ['Cyclic high fever with shivering', 'Heavy sweating', 'Headache', 'Vomiting'],
    preventionSteps: ['Sleep under insecticide-treated mosquito nets', 'Clear outdoor puddles & blocked drains', 'Complete full prescribed antimalarial course'],
    safetyAlert: 'Yellow eyes, drowsiness, seizures, or dark urine indicates severe malaria — rush to ER.',
    specialist: 'General Physician', sourceLabel: 'NCVBDC India', sourceUrl: 'https://ncvbdc.mohfw.gov.in/',
  },
  {
    rank: 12, id: 'chikungunya', name: 'Chikungunya', category: 'Vector-Borne', trend: 'seasonal_peak',
    peakSeason: 'Jul – Nov', primaryStates: ['Tamil Nadu', 'Karnataka', 'Maharashtra', 'Gujarat', 'Delhi NCR'],
    patternSummary: 'Shares the same Aedes mosquito as dengue and causes severe lingering joint pains.',
    earlySymptoms: ['Sudden fever', 'Severe wrist/ankle/knee joint pain', 'Fatigue', 'Mild rash'],
    preventionSteps: ['Weekly dry-day check of containers', 'Full-sleeve light clothes & repellents', 'Window screens in daytime'],
    safetyAlert: 'Rule out dengue first via lab tests before using stronger pain medicines.',
    specialist: 'General Physician / Rheumatologist', sourceLabel: 'NCVBDC India', sourceUrl: 'https://ncvbdc.mohfw.gov.in/',
  },
  {
    rank: 13, id: 'leptospirosis', name: 'Leptospirosis (Rain/Flood Fever)', category: 'Water & Food-Borne', trend: 'seasonal_peak',
    peakSeason: 'Jun – Dec (Flood / Waterlogging)', primaryStates: ['Kerala', 'Tamil Nadu', 'Maharashtra', 'Gujarat', 'Goa'],
    patternSummary: 'Spreads through skin cuts exposed to rainwater contaminated by rodent/animal urine.',
    earlySymptoms: ['High fever', 'Severe calf muscle pain', 'Red eyes', 'Headache'],
    preventionSteps: ['Wear waterproof boots in flooded streets', 'Cover foot cuts tightly', 'Wash feet with soap after rain wading'],
    safetyAlert: 'Low urine output or yellow eyes after rain exposure requires urgent hospital review.',
    specialist: 'General Physician', sourceLabel: 'IDSP India', sourceUrl: 'https://idsp.mohfw.gov.in/',
  },
  {
    rank: 14, id: 'scrub_typhus', name: 'Scrub Typhus', category: 'Vector-Borne', trend: 'rising',
    peakSeason: 'Aug – Jan', primaryStates: ['Tamil Nadu', 'Himachal Pradesh', 'Uttarakhand', 'Assam', 'Karnataka'],
    patternSummary: 'Under-recognized mite-borne fever from rural/grassy areas that responds well to timely antibiotics.',
    earlySymptoms: ['Fever >5 days', 'Painless dark scab (eschar)', 'Headache', 'Swollen lymph nodes'],
    preventionSteps: ['Wear long trousers & socks in bushes/farms', 'Check skin folds after trekking/field work', 'Keep grass trimmed near homes'],
    safetyAlert: 'Unexplained fever >5 days with breathlessness needs prompt blood testing.',
    specialist: 'General Physician', sourceLabel: 'ICMR India', sourceUrl: 'https://www.icmr.gov.in/',
  },
  {
    rank: 15, id: 'hepatitis_ae', name: 'Hepatitis A & E (Water-Borne Jaundice)', category: 'Water & Food-Borne', trend: 'seasonal_peak',
    peakSeason: 'May – Sep', primaryStates: ['All Indian States'],
    patternSummary: 'Viral liver inflammation spread by unsafe drinking water or food handling.',
    earlySymptoms: ['Yellow eyes/urine', 'Nausea & appetite loss', 'Extreme fatigue', 'Right upper belly ache'],
    preventionSteps: ['Hepatitis A vaccine (children & high-risk)', 'Drink boiled/treated water', 'Avoid unhygienic raw juices'],
    safetyAlert: 'Pregnant women with jaundice (Hepatitis E risk) require immediate specialist care.',
    specialist: 'Gastroenterologist / Hepatologist', sourceLabel: 'WHO Hepatitis', sourceUrl: 'https://www.who.int/health-topics/hepatitis',
  },
  {
    rank: 16, id: 'hepatitis_b', name: 'Hepatitis B', category: 'Infectious & Chronic', trend: 'steady_high',
    peakSeason: 'Year-round', primaryStates: ['All Indian States'],
    patternSummary: 'Silent chronic liver infection preventable by a highly effective 3-dose vaccine.',
    earlySymptoms: ['Often silent for years', 'Fatigue', 'Mild jaundice', 'Joint ache'],
    preventionSteps: ['Complete Hepatitis B 3-dose vaccination', 'Use sterile single-use syringes/blades only', 'Screen during pregnancy'],
    safetyAlert: 'Abdominal swelling or vomiting blood in known carriers is an emergency.',
    specialist: 'Hepatologist / Gastroenterologist', sourceLabel: 'WHO Hepatitis', sourceUrl: 'https://www.who.int/health-topics/hepatitis',
  },
  {
    rank: 17, id: 'ckd', name: 'Chronic Kidney Disease (CKD)', category: 'Metabolic & NCD', trend: 'rising',
    peakSeason: 'Year-round', primaryStates: ['Tamil Nadu', 'Andhra Pradesh & Telangana', 'Kerala', 'Odisha'],
    patternSummary: 'Driven mostly by uncontrolled diabetes, hypertension, and overuse of over-the-counter painkillers.',
    earlySymptoms: ['Foamy urine', 'Swollen ankles/face', 'Low appetite', 'Fatigue'],
    preventionSteps: ['Avoid daily NSAID painkillers without doctor oversight', 'Annual creatinine & Urine ACR for diabetics', 'Adequate clean hydration'],
    safetyAlert: 'Severe breathlessness or sudden drop in urine needs emergency nephrology review.',
    specialist: 'Nephrologist', sourceLabel: 'NHM Dialysis Program', sourceUrl: 'https://nhm.gov.in/',
  },
  {
    rank: 18, id: 'fatty_liver', name: 'Fatty Liver (MASLD / NAFLD)', category: 'Metabolic & NCD', trend: 'rising',
    peakSeason: 'Year-round', primaryStates: ['All Indian Metro & Urban Areas'],
    patternSummary: 'Very common urban Indian ultrasound finding tied to belly fat, sugar, and refined oils.',
    earlySymptoms: ['Usually silent', 'Mild right upper fullness', 'Low energy'],
    preventionSteps: ['Aim for 7–10% gradual weight reduction', 'Eliminate sugary drinks & deep-fried snacks', 'Avoid alcohol'],
    safetyAlert: 'Monitor liver enzymes (LFT) & FibroScan if diabetic or obese.',
    specialist: 'Gastroenterologist / Hepatologist', sourceLabel: 'ICMR India', sourceUrl: 'https://www.icmr.gov.in/',
  },
  {
    rank: 19, id: 'anemia', name: 'Iron-Deficiency Anemia', category: 'Maternal, Child & Nutrition', trend: 'steady_high',
    peakSeason: 'Year-round', primaryStates: ['All Indian States'],
    patternSummary: 'Widespread among Indian women, adolescent girls, seniors, and children causing fatigue and pregnancy risk.',
    earlySymptoms: ['Constant tiredness', 'Pale inner eyelids/nails', 'Shortness of breath on stairs', 'Hair fall'],
    preventionSteps: ['Include greens, dates, legumes & vitamin-C fruit', 'Iron-folic acid supplements as advised', 'Deworming & screening during pregnancy'],
    safetyAlert: 'Severe pallor with dizziness or Hb <7 g/dL requires prompt medical review.',
    specialist: 'General Physician / OBG', sourceLabel: 'NHM India', sourceUrl: 'https://nhm.gov.in/',
  },
  {
    rank: 20, id: 'pneumonia', name: 'Community Pneumonia', category: 'Respiratory & Seasonal', trend: 'seasonal_peak',
    peakSeason: 'Nov – Feb', primaryStates: ['All Indian States'],
    patternSummary: 'Serious lung infection causing major illness in children under 5 and adults above 60.',
    earlySymptoms: ['High fever with cough', 'Fast/labored breathing', 'Chest pain while coughing', 'Confusion in elderly'],
    preventionSteps: ['PCV vaccine for infants & pneumococcal shot for 60+', 'Keep flu vaccines updated', 'Prompt care for lingering chest cough'],
    safetyAlert: 'Low SpO2 (<92%), rapid breathing, or drowsy elderly patient — go to ER immediately.',
    specialist: 'Pulmonologist / Pediatrician', sourceLabel: 'WHO Pneumonia', sourceUrl: 'https://www.who.int/',
  },
  {
    rank: 21, id: 'breast_cervical_ca', name: 'Breast & Cervical Cancer (Screening Priority)', category: 'Infectious & Chronic', trend: 'rising',
    peakSeason: 'Year-round', primaryStates: ['Tamil Nadu', 'Kerala', 'Maharashtra', 'Delhi NCR', 'Mizoram'],
    patternSummary: 'Top cancers in Indian women; early screening and HPV vaccination dramatically improve survival.',
    earlySymptoms: ['Painless breast lump', 'Unusual bleeding/discharge', 'Skin dimpling', 'Persistent pelvic ache'],
    preventionSteps: ['HPV vaccination for eligible adolescents', 'Pap smear / VIA screening from age 30', 'Annual clinical breast check / mammogram 40+'],
    safetyAlert: 'Any new lump or post-menopausal bleeding should be evaluated promptly without delay.',
    specialist: 'Oncologist / OBG', sourceLabel: 'ICMR NCDIR', sourceUrl: 'https://www.ncdirindia.org/',
  },
  {
    rank: 22, id: 'oral_ca', name: 'Oral & Tobacco-Related Cancers', category: 'Infectious & Chronic', trend: 'steady_high',
    peakSeason: 'Year-round', primaryStates: ['Uttar Pradesh', 'Gujarat', 'Maharashtra', 'Bihar', 'Assam'],
    patternSummary: 'Among the most preventable Indian cancers strongly tied to smokeless tobacco, pan masala, and smoking.',
    earlySymptoms: ['Mouth ulcer not healing >3 weeks', 'White/red patches', 'Difficulty swallowing', 'Voice change'],
    preventionSteps: ['Avoid gutka, pan masala, bidis & cigarettes completely', 'Routine dental/oral mucosal check every year', 'Quitline support for cessation'],
    safetyAlert: 'Any non-healing mouth sore or jaw lump >3 weeks needs immediate specialist biopsy review.',
    specialist: 'ENT / Oncologist', sourceLabel: 'ICMR NCDIR', sourceUrl: 'https://www.ncdirindia.org/',
  },
  {
    rank: 23, id: 'thyroid', name: 'Thyroid Disorders (Hypothyroidism)', category: 'Metabolic & NCD', trend: 'steady_high',
    peakSeason: 'Year-round', primaryStates: ['All Indian States'],
    patternSummary: 'Common hormonal condition especially among Indian women causing fatigue, weight shift, and pregnancy concerns.',
    earlySymptoms: ['Weight gain/fatigue', 'Cold intolerance', 'Dry skin & hair fall', 'Irregular periods'],
    preventionSteps: ['Use iodized salt in cooking', 'Check TSH in pregnancy & if symptoms persist', 'Take morning thyroid tablet empty-stomach consistently'],
    safetyAlert: 'Avoid stopping thyroid pills abruptly; recheck TSH every 6–12 months.',
    specialist: 'Endocrinologist', sourceLabel: 'ICMR India', sourceUrl: 'https://www.icmr.gov.in/',
  },
  {
    rank: 24, id: 'osteoarthritis', name: 'Osteoarthritis & Low Back Pain', category: 'Metabolic & NCD', trend: 'steady_high',
    peakSeason: 'Year-round (Winter stiffness)', primaryStates: ['All Indian States'],
    patternSummary: 'Leading cause of senior mobility loss and disability across India.',
    earlySymptoms: ['Morning knee stiffness', 'Pain climbing stairs', 'Swelling after long standing', 'Lower back ache'],
    preventionSteps: ['Low-impact strengthening & quad exercises', 'Healthy body weight to offload knees', 'Ergonomic sitting & Vitamin D/Calcium adequacy'],
    safetyAlert: 'Leg numbness, foot drop, or bladder control loss with back pain is an emergency.',
    specialist: 'Orthopedic Surgeon / Physiotherapist', sourceLabel: 'WHO Musculoskeletal', sourceUrl: 'https://www.who.int/news-room/fact-sheets/detail/musculoskeletal-conditions',
  },
  {
    rank: 25, id: 'depression_anxiety', name: 'Depression, Anxiety & Sleep Disorders', category: 'Heart & Neuro', trend: 'rising',
    peakSeason: 'Year-round', primaryStates: ['All Indian States'],
    patternSummary: 'Growing public-health priority for students, working adults, and family caregivers.',
    earlySymptoms: ['Persistent sadness/worry', 'Insomnia or oversleep', 'Loss of interest', 'Exhaustion'],
    preventionSteps: ['Regular sleep schedule & morning sunlight', 'Stay socially connected & share caregiver load', 'Call free 24/7 Tele-MANAS: 14416'],
    safetyAlert: 'Crisis or self-harm thoughts — call Tele-MANAS 14416 or 112 right away.',
    specialist: 'Psychiatrist / Psychologist', sourceLabel: 'Tele-MANAS India', sourceUrl: 'https://telemanas.mohfw.gov.in/',
  },
  {
    rank: 26, id: 'heatstroke', name: 'Heat Exhaustion & Heatstroke', category: 'Skin, Eye & Environment', trend: 'seasonal_peak',
    peakSeason: 'Mar – Jun', primaryStates: ['Rajasthan', 'Gujarat', 'Andhra Pradesh & Telangana', 'Uttar Pradesh', 'Tamil Nadu'],
    patternSummary: 'Rising climate-driven summer emergency hitting outdoor workers, seniors, and children.',
    earlySymptoms: ['Heavy sweating & cramps', 'Dizziness/nausea', 'Hot dry skin', 'Confusion'],
    preventionSteps: ['Avoid outdoor peak sun 12 PM – 4 PM', 'Drink ORS/buttermilk/water hourly', 'Wear loose light cotton & head cover'],
    safetyAlert: 'Hot dry skin + confusion/fainting is a life-threatening heatstroke — cool body & call 108.',
    specialist: 'Emergency / General Physician', sourceLabel: 'NDMA Heat Safety', sourceUrl: 'https://ndma.gov.in/',
  },
  {
    rank: 27, id: 'fungal_skin', name: 'Fungal Skin Infections & Allergic Rashes', category: 'Skin, Eye & Environment', trend: 'rising',
    peakSeason: 'May – Oct (Humid/Sweaty)', primaryStates: ['Tamil Nadu', 'Kerala', 'West Bengal', 'Maharashtra', 'Gujarat'],
    patternSummary: 'Widespread stubborn tinea/ringworm pattern worsened by steroid-cream misuse.',
    earlySymptoms: ['Itchy circular rings', 'Peeling skin in folds', 'Spreading redness', 'Hives'],
    preventionSteps: ['Keep skin folds dry & wear loose cotton', 'Never share towels/clothes', 'Avoid mixed OTC steroid creams without dermatologist advice'],
    safetyAlert: 'Hives with lip/throat swelling or breathing trouble — call 108 immediately.',
    specialist: 'Dermatologist', sourceLabel: 'WHO Skin Health', sourceUrl: 'https://www.who.int/',
  },
  {
    rank: 28, id: 'conjunctivitis', name: 'Conjunctivitis & Eye Allergies', category: 'Skin, Eye & Environment', trend: 'seasonal_peak',
    peakSeason: 'Jul – Nov', primaryStates: ['All Indian States'],
    patternSummary: 'Periodic viral/bacterial "Madras Eye" outbreaks spread through eye-to-hand contact.',
    earlySymptoms: ['Red watery eyes', 'Gritty burning feeling', 'Sticky morning discharge', 'Light sensitivity'],
    preventionSteps: ['Avoid touching/rubbing eyes', 'Separate towel & pillowcase', 'Wash hands often with soap'],
    safetyAlert: 'Severe eye pain, blurred vision, or halo lights needs same-day ophthalmologist check.',
    specialist: 'Ophthalmologist', sourceLabel: 'NPCBVI India', sourceUrl: 'https://npcbvi.mohfw.gov.in/',
  },
  {
    rank: 29, id: 'rabies_dogbite', name: 'Rabies Risk (Animal Bites)', category: 'Infectious & Chronic', trend: 'steady_high',
    peakSeason: 'Year-round', primaryStates: ['All Indian States'],
    patternSummary: 'Nearly 100% fatal once symptoms start, yet 100% preventable with immediate wash + vaccine.',
    earlySymptoms: ['Any dog/cat/monkey bite or scratch breaking skin'],
    preventionSteps: ['Wash wound immediately for 15 FULL minutes with running water & soap', 'Never apply chilli/turmeric/mud', 'Take full anti-rabies vaccine schedule'],
    safetyAlert: 'Deep bites, face/hand bites, or unvaccinated animals need RIG + immediate ER care.',
    specialist: 'General Physician / Emergency', sourceLabel: 'MoHFW Rabies', sourceUrl: 'https://www.mohfw.gov.in/',
  },
  {
    rank: 30, id: 'kidney_stones', name: 'Kidney Stones & UTI', category: 'Metabolic & NCD', trend: 'steady_high',
    peakSeason: 'Mar – Jul (Summer Dehydration)', primaryStates: ['Rajasthan', 'Gujarat', 'Andhra Pradesh & Telangana', 'Tamil Nadu', 'Maharashtra'],
    patternSummary: 'Recurring hot-weather dehydration problem causing severe flank colic and urinary infections.',
    earlySymptoms: ['Sharp back/side pain radiating down', 'Burning urination', 'Pink/red urine', 'Nausea'],
    preventionSteps: ['Aim for pale-yellow urine (2.5–3 L water daily)', 'Limit excess salt & colas', 'Do not hold urine for long hours'],
    safetyAlert: 'Unable to pass urine, severe vomiting, or fever with shaking chills requires urgent urology review.',
    specialist: 'Urologist', sourceLabel: 'AIIMS Patient Info', sourceUrl: 'https://www.aiims.edu/',
  },
];
