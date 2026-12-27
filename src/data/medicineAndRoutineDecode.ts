export type FoodTimingTag =
  | 'Empty Stomach'
  | 'Before Food'
  | 'With / After Food'
  | 'Bedtime / Night'
  | 'Anytime / As Directed'
  | 'Emergency / Rescue';

export interface MedicineDecodeEntry {
  id: string;
  genericName: string;
  commonIndianExamples: string;
  drugClass: string;
  purpose: string;
  howItWorks: string;
  foodTiming: FoodTimingTag;
  timingDetail: string;
  avoidAndSafety: string[];
  watchForSideEffects: string;
}

export interface DiseaseRoutineEntry {
  id: string;
  disease: string;
  category: string;
  dailyGoal: string;
  morning: string[];
  mealsAndHydration: string[];
  activityAndRest: string[];
  monitoring: string[];
  avoidList: string[];
  whenToSeekUrgentCare: string;
}

export const MEDICINE_PURPOSE_DECODE: MedicineDecodeEntry[] = [
  {
    id: 'med-pcm',
    genericName: 'Paracetamol (Acetaminophen)',
    commonIndianExamples: 'Dolo 650, Crocin, Calpol',
    drugClass: 'Antipyretic & Analgesic',
    purpose: 'Reduces fever and relieves mild-to-moderate headache, body ache, or toothache.',
    howItWorks: 'Blocks pain & temperature-reset signals in the brain (COX pathway centrally).',
    foodTiming: 'With / After Food',
    timingDetail: 'Can be taken with or after light food/water; gentle on stomach compared to painkillers.',
    avoidAndSafety: [
      'Do NOT mix multiple cold/flu tablets containing hidden paracetamol (risk of liver overload).',
      'Check maximum safe daily total with your doctor/pharmacist — lower in liver disease or alcohol use.',
    ],
    watchForSideEffects: 'Yellow eyes, dark urine, severe nausea (if overdosed).',
  },
  {
    id: 'med-ppi',
    genericName: 'Pantoprazole / Omeprazole / Rabeprazole',
    commonIndianExamples: 'Pan-40, Omez, Razo',
    drugClass: 'Proton Pump Inhibitor (PPI)',
    purpose: 'Treats acid reflux (GERD), gastritis, stomach ulcers, and shields the stomach during painkiller/steroid use.',
    howItWorks: 'Turns off the acid-pumping valves inside stomach lining cells for ~24 hours.',
    foodTiming: 'Empty Stomach',
    timingDetail: 'Best taken 30–60 minutes BEFORE breakfast so acid pumps are ready to be blocked when you eat.',
    avoidAndSafety: [
      'Swallow whole — do NOT crush or chew enteric-coated tablets.',
      'Long-term unsupervised use (>months) can lower Vitamin B12, Magnesium, or Iron absorption.',
    ],
    watchForSideEffects: 'Bloating, headache, loose stools, or rare low B12/magnesium with prolonged use.',
  },
  {
    id: 'med-levothy',
    genericName: 'Levothyroxine (T4)',
    commonIndianExamples: 'Thyronorm, Eltroxin',
    drugClass: 'Thyroid Hormone Replacement',
    purpose: 'Replaces missing thyroid hormone in hypothyroidism to restore energy, mood, metabolism, and heart rate.',
    howItWorks: 'Supplies synthetic T4 converted into active T3 inside body tissues.',
    foodTiming: 'Empty Stomach',
    timingDetail: 'Take strictly on an empty stomach with plain water 30–60 minutes BEFORE tea, coffee, or breakfast.',
    avoidAndSafety: [
      'Keep a 4-hour gap from Calcium, Iron, Antacids, and multivitamins (they block absorption!).',
      'Do not skip or self-adjust dose without checking TSH blood report.',
    ],
    watchForSideEffects: 'Racing heart, tremors, sweating, or anxiety if dose is too high.',
  },
  {
    id: 'med-metformin',
    genericName: 'Metformin',
    commonIndianExamples: 'Glycomet, Glucophage, Cetapin',
    drugClass: 'Biguanide (First-line Diabetes)',
    purpose: 'Lowers blood sugar in Type 2 diabetes and improves insulin sensitivity without typically causing low sugar alone.',
    howItWorks: 'Reduces excess liver glucose output and helps muscles use sugar more efficiently.',
    foodTiming: 'With / After Food',
    timingDetail: 'Always take WITH or immediately AFTER meals to cut stomach upset and nausea sharply.',
    avoidAndSafety: [
      'Ask your doctor before CT scans with IV contrast dye (temporary kidney safety pause may be advised).',
      'Check Vitamin B12 annually if taken long-term.',
    ],
    watchForSideEffects: 'Metallic taste, mild gas/loose stools (usually settles in 1–2 weeks), rare B12 drop.',
  },
  {
    id: 'med-glim',
    genericName: 'Glimepiride / Gliclazide',
    commonIndianExamples: 'Amaryl, Glimy, Diamicron',
    drugClass: 'Sulfonylurea (Diabetes)',
    purpose: 'Lowers blood sugar by encouraging the pancreas to release extra insulin.',
    howItWorks: 'Closes potassium channels on pancreatic beta-cells to trigger insulin release.',
    foodTiming: 'Before Food',
    timingDetail: 'Usually taken 15–30 minutes BEFORE breakfast / first main meal. NEVER skip the meal after taking it!',
    avoidAndSafety: [
      'Skipping meals after taking this risks sudden low blood sugar (hypoglycemia < 70 mg/dL).',
      'Always carry glucose biscuits/candy if traveling or elderly.',
    ],
    watchForSideEffects: 'Sweating, shaking, dizziness, sudden hunger (low sugar alert!), mild weight gain.',
  },
  {
    id: 'med-amlod',
    genericName: 'Amlodipine',
    commonIndianExamples: 'Amlong, Stamlo, Amlopres',
    drugClass: 'Calcium Channel Blocker (BP)',
    purpose: 'Controls high blood pressure and reduces chest pain (angina) by relaxing arteries.',
    howItWorks: 'Relaxes smooth muscle in blood vessel walls so the heart pumps more easily.',
    foodTiming: 'Anytime / As Directed',
    timingDetail: 'Take at the same time every day (morning or night) with or without food.',
    avoidAndSafety: [
      'Do NOT stop suddenly even when BP looks normal — BP stays normal because of the tablet.',
      'Avoid large amounts of grapefruit juice.',
    ],
    watchForSideEffects: 'Harmless mild ankle swelling, warm flushing, headache, or mild dizziness on standing.',
  },
  {
    id: 'med-telmi',
    genericName: 'Telmisartan / Losartan / Ramipril',
    commonIndianExamples: 'Telma, Losar, Cardace',
    drugClass: 'ARB / ACE Inhibitor (BP & Kidney Guard)',
    purpose: 'Lowers BP, protects kidneys in diabetes, and strengthens heart outcomes.',
    howItWorks: 'Blocks angiotensin hormone signals that tighten blood vessels and strain kidneys.',
    foodTiming: 'Anytime / As Directed',
    timingDetail: 'Same time daily, with or without food. Rise slowly from bed during first week.',
    avoidAndSafety: [
      'Doctor will monitor Serum Creatinine & Potassium (K+) periodically.',
      'Strictly avoid in pregnancy; consult doctor immediately if pregnant or planning.',
    ],
    watchForSideEffects: 'Lightheadedness, high potassium; ACE-inhibitors (Ramipril) may cause a dry tickly cough.',
  },
  {
    id: 'med-statin',
    genericName: 'Atorvastatin / Rosuvastatin',
    commonIndianExamples: 'Atorva, Lipitor, Rosuvas',
    drugClass: 'Statin (Cholesterol & Heart Guard)',
    purpose: 'Lowers LDL ("bad") cholesterol and stabilizes artery plaques to prevent heart attacks and strokes.',
    howItWorks: 'Slows liver cholesterol-making enzyme (HMG-CoA reductase).',
    foodTiming: 'Bedtime / Night',
    timingDetail: 'Often given at night (liver makes cholesterol highest overnight), though Atorvastatin/Rosuvastatin work anytime consistently.',
    avoidAndSafety: [
      'Do NOT stop without doctor review even after cholesterol normalizes.',
      'Report unusual severe muscle pain/weakness or dark tea-colored urine promptly.',
    ],
    watchForSideEffects: 'Mild muscle ache, slight liver enzyme bump (checked on follow-up blood tests).',
  },
  {
    id: 'med-aspirin',
    genericName: 'Low-Dose Aspirin / Clopidogrel',
    commonIndianExamples: 'Ecosprin 75, Clopilet',
    drugClass: 'Antiplatelet (Blood Thinner)',
    purpose: 'Prevents dangerous blood clots after heart stents, heart attack, or ischemic stroke.',
    howItWorks: 'Stops platelets from sticking together into artery-blocking clots.',
    foodTiming: 'With / After Food',
    timingDetail: 'Take strictly AFTER a meal to reduce stomach lining irritation and ulcer bleeding.',
    avoidAndSafety: [
      'NEVER stop abruptly if you have a heart stent without your cardiologist’s approval!',
      'Inform dentists/surgeons before any tooth extraction or procedure.',
    ],
    watchForSideEffects: 'Easy bruising, stomach burning, black tarry stools, gum/nose bleeding (urgent check!).',
  },
  {
    id: 'med-nsaid',
    genericName: 'Ibuprofen / Diclofenac / Naproxen',
    commonIndianExamples: 'Brufen, Combiflam, Voveran',
    drugClass: 'NSAID Painkiller',
    purpose: 'Reduces joint swelling, sprain pain, menstrual cramps, and inflammation.',
    howItWorks: 'Blocks prostaglandin chemicals causing inflammation and pain.',
    foodTiming: 'With / After Food',
    timingDetail: 'ALWAYS take AFTER food with a full glass of water to protect stomach lining.',
    avoidAndSafety: [
      'Avoid in Dengue fever (raises bleeding risk!) and avoid in CKD/kidney disease, stomach ulcers, or heart failure.',
      'Use lowest effective dose for shortest days needed.',
    ],
    watchForSideEffects: 'Acidity, stomach ulcer bleeding, BP rise, ankle swelling, reduced kidney flow.',
  },
  {
    id: 'med-amox',
    genericName: 'Amoxicillin-Clavulanate / Azithromycin',
    commonIndianExamples: 'Augmentin, Azee 500',
    drugClass: 'Antibiotic (Bacterial Infections)',
    purpose: 'Clears confirmed bacterial infections (throat/sinus/chest/skin/dental) — NOT effective for viral colds or flu.',
    howItWorks: 'Blocks bacterial cell wall synthesis (Amox) or protein synthesis (Azithro).',
    foodTiming: 'With / After Food',
    timingDetail: 'Amox-Clav is best right at the start of/with meals for fewer stomach cramps. Finish the FULL prescribed course!',
    avoidAndSafety: [
      'Never stop halfway when feeling better (breeds antibiotic resistance).',
      'Alert doctor immediately if you have penicillin allergy, hives, or lip swelling.',
    ],
    watchForSideEffects: 'Loose stools, nausea, mild rash, oral/vaginal fungal thrush.',
  },
  {
    id: 'med-cetir',
    genericName: 'Cetirizine / Levocetirizine / Montelukast',
    commonIndianExamples: 'Cetzine, Okacet, Montair-LC',
    drugClass: 'Antihistamine / Allergy Control',
    purpose: 'Relieves sneezing, runny nose, itchy skin hives, allergic rhinitis, and nighttime asthma allergy triggers.',
    howItWorks: 'Blocks histamine and leukotriene chemicals driving allergy swelling & itch.',
    foodTiming: 'Bedtime / Night',
    timingDetail: 'Best taken in the EVENING or bedtime because older/standard antihistamines can cause drowsiness.',
    avoidAndSafety: [
      'Use caution while driving or operating machines if drowsy.',
      'Report unusual mood/sleep changes on Montelukast.',
    ],
    watchForSideEffects: 'Sleepiness, dry mouth, mild fatigue.',
  },
  {
    id: 'med-furo',
    genericName: 'Furosemide / Torsemide',
    commonIndianExamples: 'Lasix, Dytor',
    drugClass: 'Loop Diuretic ("Water Pill")',
    purpose: 'Removes excess trapped fluid causing leg swelling or lung breathlessness in heart failure or kidney disease.',
    howItWorks: 'Helps kidneys flush extra salt and water out through urine.',
    foodTiming: 'Before Food',
    timingDetail: 'Take strictly in the MORNING (or early afternoon if twice daily) so frequent urination does not ruin sleep!',
    avoidAndSafety: [
      'Doctor checks Potassium (K+), Sodium, and Creatinine regularly.',
      'Track morning body weight daily if prescribed for heart failure.',
    ],
    watchForSideEffects: 'Muscle cramps, dizziness, dehydration, low potassium.',
  },
  {
    id: 'med-salbu',
    genericName: 'Salbutamol / Budesonide Inhaler',
    commonIndianExamples: 'Asthalin, Budecort, Foracort',
    drugClass: 'Bronchodilator / Inhaled Steroid',
    purpose: 'Salbutamol opens tight airways quickly during wheeze; Budesonide prevents long-term airway swelling.',
    howItWorks: 'Delivers micro-doses directly to lung tubes with far fewer whole-body side effects than tablets.',
    foodTiming: 'Emergency / Rescue',
    timingDetail: 'Rescue inhaler anytime wheeze starts; PREVENTER steroid inhaler daily — RINSE mouth & spit water after EVERY steroid puff!',
    avoidAndSafety: [
      'Never swallow steroid inhaler mouth-rinse water (prevents mouth thrush).',
      'Using rescue inhaler > 2–3×/week means asthma needs doctor step-up review.',
    ],
    watchForSideEffects: 'Mild tremor/fast pulse (Salbutamol); hoarse voice or mouth thrush if not rinsed (steroid).',
  },
  {
    id: 'med-iron',
    genericName: 'Iron + Folic Acid / Vitamin D3',
    commonIndianExamples: 'Orofer-XT, Autrin, Uprise-D3',
    drugClass: 'Nutritional Supplement',
    purpose: 'Rebuilds low hemoglobin & ferritin (Iron) or bone/muscle immunity (Vitamin D3).',
    howItWorks: 'Restores essential co-factors required for red blood cell & bone formation.',
    foodTiming: 'Before Food',
    timingDetail: 'Iron absorbs best on an empty stomach with citrus/Vitamin C (take after light food only if nauseous). Vitamin D3 absorbs best WITH a fatty meal!',
    avoidAndSafety: [
      'Do NOT take Iron together with tea, coffee, milk, or Calcium (keep 2-hour gap).',
      'Keep iron tablets strictly locked away from small children.',
    ],
    watchForSideEffects: 'Harmless dark/black-green stools, mild constipation on Iron.',
  },
  {
    id: 'med-ors',
    genericName: 'ORS (WHO Oral Rehydration Salts)',
    commonIndianExamples: 'Electral, Prolyte ORS',
    drugClass: 'Electrolyte & Fluid Replacement',
    purpose: 'Prevents life-threatening dehydration in diarrhea, vomiting, heatstroke, and dengue fever.',
    howItWorks: 'Balanced sodium + glucose triggers intestinal co-transport that pulls water back into blood.',
    foodTiming: 'Anytime / As Directed',
    timingDetail: 'Mix 1 full WHO sachet strictly in the printed water volume (usually 1 Litre) clean drinking water. Sip slowly!',
    avoidAndSafety: [
      'Never boil prepared ORS and discard any leftover solution after 24 hours.',
      'Diabetics should monitor glucose while using ORS; avoid fizzy sugary drinks instead of ORS.',
    ],
    watchForSideEffects: 'Safe when properly diluted; vomiting may improve with tiny frequent sips.',
  },
];

export const DISEASE_ROUTINE_ADVICE: DiseaseRoutineEntry[] = [
  {
    id: 'rt-dm',
    disease: 'Type 2 Diabetes',
    category: 'Metabolic',
    dailyGoal: 'Steady glucose (avoid sharp spikes & lows), protect eyes, feet, kidneys & heart.',
    morning: [
      'Check fasting sugar as advised; inspect bare feet daily for tiny cuts or redness.',
      'Take thyroid/before-breakfast tablets on schedule with water.',
    ],
    mealsAndHydration: [
      'Plate method: ½ non-starchy vegetables, ¼ protein (dal/eggs/fish/paneer), ¼ controlled whole carbs.',
      'Space meals evenly; drink plain water instead of fruit juice or sweet tea.',
    ],
    activityAndRest: [
      '30–40 min brisk walking or light resistance exercise (a 10–15 min walk right after meals lowers spikes!).',
      'Sleep 7–8 hrs; wear comfortable closed footwear even indoors.',
    ],
    monitoring: ['Fasting/PP glucometer logs', 'HbA1c every 3–6 mo', 'Annual eye retina, kidney UACR & lipid check'],
    avoidList: ['Skipping meals after insulin/glimepiride', 'Walking barefoot', 'Sugary packaged drinks / excess refined white rice'],
    whenToSeekUrgentCare: 'Sugar < 70 mg/dL with sweating/confusion, sugar > 300 with vomiting/deep breathing, or infected foot wound.',
  },
  {
    id: 'rt-htn',
    disease: 'Hypertension (High Blood Pressure)',
    category: 'Cardiac',
    dailyGoal: 'Maintain target BP (< 130/80 or doctor goal) consistently to prevent stroke & kidney injury.',
    morning: [
      'Take BP medicine at the same exact time every day — never skip when reading feels fine.',
      'Log resting seated BP (5 min rest, feet flat, arm at heart level) 2–3×/week or daily if adjusting.',
    ],
    mealsAndHydration: [
      'Target < 5 g salt/day (~1 tsp total including pickles, papad, instant noodles, chips).',
      'DASH-style diet: bananas/greens/fruits (if kidney normal!), pulses, nuts & low-fat curd.',
    ],
    activityAndRest: [
      '30+ min aerobic movement 5 days/week; practice 5 min slow deep breathing daily.',
      'Limit alcohol, quit tobacco completely, keep caffeine moderate.',
    ],
    monitoring: ['Home BP arm-cuff log (bring to every doctor visit)', 'Annual Creatinine, K+, Lipids & ECG'],
    avoidList: ['Extra table salt / pickles / chips', 'Frequent NSAID painkillers (raise BP!)', 'Stopping BP pills suddenly'],
    whenToSeekUrgentCare: 'BP ≥ 180/120 WITH headache, chest pain, blurred vision, slurred speech, or breathlessness (Call 108/112).',
  },
  {
    id: 'rt-dengue',
    disease: 'Viral Fever & Dengue Recovery',
    category: 'Seasonal & Infection',
    dailyGoal: 'Prevent dehydration, catch critical warning signs on Day 4–6, and avoid dangerous painkillers.',
    morning: [
      'Record oral temperature before paracetamol; monitor fluid intake & urine color (pale yellow target).',
      'Follow doctor-ordered daily CBC (Platelets & Hematocrit/PCV) during dengue season.',
    ],
    mealsAndHydration: [
      'Frequent small sips: WHO ORS, tender coconut water, clear dal soup, buttermilk, porridge.',
      'Eat soft, easy-to-digest warm meals; rest quietly during fever spikes.',
    ],
    activityAndRest: [
      'Strict bed rest under mosquito net (stops spreading virus to family!).',
      'Tepid water sponging for high comfort relief (never ice-cold bath!).',
    ],
    monitoring: ['Temp every 6 hrs', 'Urine count (≥ 4–5 times/day)', 'Platelets + PCV + BP trend if Dengue+'],
    avoidList: ['Aspirin, Ibuprofen, Diclofenac, Mefenamic acid (BLEEDING RISK!)', 'Unverified herbal extracts in place of hospital fluids'],
    whenToSeekUrgentCare: 'Severe belly pain, persistent vomiting, gum/nose/urine bleeding, extreme drowsiness, or cold hands/feet.',
  },
  {
    id: 'rt-asthma',
    disease: 'Asthma & COPD',
    category: 'Respiratory',
    dailyGoal: 'Prevent flare-ups, keep airways calm, and use inhalers with clean spacer technique.',
    morning: [
      'Take prescribed preventer inhaler every single day — even when breathing feels normal!',
      'Rinse mouth thoroughly & spit water after every steroid inhaler puff.',
    ],
    mealsAndHydration: [
      'Warm water throughout day helps thin sticky mucus; eat lighter evening dinners if reflux triggers cough.',
      'Keep well-ventilated rooms; avoid cold air blasts directly onto face.',
    ],
    activityAndRest: [
      'Warm up gently before exercise; carry rescue inhaler in pocket/bag ALWAYS.',
      'Elevate head slightly on pillow if nighttime wheeze/acid reflux occurs.',
    ],
    monitoring: ['Weekly count of rescue inhaler puffs', 'Peak Flow / SpO2 check during flares', 'Annual Flu + Pneumococcal vaccines'],
    avoidList: ['Incense/agarbatti smoke, mosquito coils, cigarette smoke, heavy perfumes, dusty sweeping'],
    whenToSeekUrgentCare: 'Blue lips, unable to finish sentences, SpO2 < 92%, or wheeze not easing after rescue puffs (108/112).',
  },
  {
    id: 'rt-gerd',
    disease: 'Acid Reflux (GERD) & Gastritis',
    category: 'Digestive',
    dailyGoal: 'Calm stomach lining irritation and keep acid down naturally alongside prescribed PPI.',
    morning: [
      'Take Pantoprazole/Omeprazole 30–60 min before breakfast on empty stomach.',
      'Start with warm water instead of strong empty-stomach black coffee or tea.',
    ],
    mealsAndHydration: [
      'Eat smaller, frequent meals — avoid stuffing late-night heavy biryani or oily fried snacks.',
      'Stay UPRIGHT for at least 2.5–3 hours after dinner before lying down!',
    ],
    activityAndRest: [
      'Sleep on your LEFT side with bed-head elevated slightly (6 inches) if night heartburn occurs.',
      'Loosen tight belts/waistbands after eating.',
    ],
    monitoring: ['Track trigger foods in notes (spicy/sour/citrus/chocolates/mint/coffee)'],
    avoidList: ['Painkillers on empty stomach', 'Smoking & alcohol', 'Lying down immediately after meals'],
    whenToSeekUrgentCare: 'Chest tightness/sweat (rule out heart!), black tarry stools, blood in vomit, or food stuck when swallowing.',
  },
  {
    id: 'rt-thyroid',
    disease: 'Hypothyroidism',
    category: 'Endocrine',
    dailyGoal: 'Steady hormone absorption and consistent energy, metabolism & mood.',
    morning: [
      'Take Levothyroxine FIRST thing with plain water — wait 30–60 min before tea/coffee/breakfast.',
      'Separate Iron, Calcium, and Multivitamins by at least 4 hours.',
    ],
    mealsAndHydration: [
      'Balanced protein, selenium/zinc foods, fiber (vegetables/oats) to ease constipation.',
      'Stay hydrated and avoid extreme crash diets.',
    ],
    activityAndRest: [
      'Daily 30 min walking + light strength training to support healthy weight & joint comfort.',
      'Consistent sleep window reduces daytime sluggishness.',
    ],
    monitoring: ['Recheck TSH every 6–8 weeks after dose change, then every 6–12 months once stable'],
    avoidList: ['Taking tablet with milk/coffee', 'Missing doses repeatedly', 'Self-stopping hormone pill'],
    whenToSeekUrgentCare: 'Racing heart, severe chest pain, extreme drowsiness/cold intolerance, or swelling in neck.',
  },
  {
    id: 'rt-ckd',
    disease: 'Chronic Kidney Disease (CKD)',
    category: 'Renal',
    dailyGoal: 'Slow kidney decline through tight BP, sugar, salt & safe medication hygiene.',
    morning: [
      'Check resting BP & morning weight if fluid retention/swelling is monitored.',
      'Take kidney-protective medicines exactly on time.',
    ],
    mealsAndHydration: [
      'Strictly low sodium/salt; follow nephrologist’s EXACT potassium (fruits/coconut water) & fluid limits!',
      'Moderate protein tailored to your eGFR stage — avoid excess protein powders.',
    ],
    activityAndRest: [
      'Gentle daily walking as tolerated; elevate swollen ankles slightly when sitting.',
      'Protect sleep & avoid infections through hand hygiene and recommended vaccines.',
    ],
    monitoring: ['Creatinine + eGFR + Electrolytes (K+/Na+) + Urine ACR', 'Hb & Iron check'],
    avoidList: ['NSAID painkillers (Ibuprofen/Diclofenac)', 'Unverified herbal/metallic remedies', 'Coconut water / high-K+ juices if K+ high'],
    whenToSeekUrgentCare: 'Sudden drop in urine output, severe breathlessness, chest tightness, extreme weakness, or confusion.',
  },
  {
    id: 'rt-oa',
    disease: 'Osteoarthritis & Chronic Back Pain',
    category: 'Joints & Mobility',
    dailyGoal: 'Protect cartilage, strengthen supporting muscles, and stay mobile safely without pain flares.',
    morning: [
      'Warm shower or 10-minute warm compress loosens stiff morning joints before walking.',
      'Perform gentle doctor/physio-approved range-of-motion stretches.',
    ],
    mealsAndHydration: [
      'Anti-inflammatory whole foods: greens, omega-3 fish/flaxseed, turmeric in meals, adequate Calcium & Vit D.',
      'Healthy weight goal reduces knee load (~4× weight force removed per kg lost!).',
    ],
    activityAndRest: [
      'Low-impact movement: flat walking, static quad-strengthening, swimming/cycling; avoid deep squats on painful knees.',
      'Use supportive cushioned footwear; sit upright with lumbar cushion at desks.',
    ],
    monitoring: ['Track stiffness duration (> 45 min morning stiffness warrants rheumatology screen)', 'Periodic Vit D3 check'],
    avoidList: ['Long-term daily painkillers without doctor review', 'Sitting continuously > 45 min', 'Lifting heavy loads bending waist'],
    whenToSeekUrgentCare: 'Hot red swollen joint + fever, leg numbness/weakness, or loss of bowel/bladder control.',
  },
  {
    id: 'rt-uti',
    disease: 'Urinary Tract Infection (UTI)',
    category: 'Urology / Infection',
    dailyGoal: 'Flush bacteria early, complete exact antibiotic course, and prevent repeat episodes.',
    morning: [
      'If fever/burning present, give clean midstream urine sample for culture BEFORE first antibiotic!',
      'Take prescribed antibiotics on schedule without skipping doses.',
    ],
    mealsAndHydration: [
      'Drink 2–2.5 L plain water daily (unless heart/kidney fluid restriction applies!).',
      'Pass urine promptly whenever urge arises — never hold urine for long hours.',
    ],
    activityAndRest: [
      'Wear breathable cotton innerwear; wipe front-to-back hygiene rule.',
      'Rest adequately if fever or flank soreness is present.',
    ],
    monitoring: ['Urine output, temperature curve, symptom relief at 48 hrs'],
    avoidList: ['Stopping antibiotics early', 'High-caffeine/spicy drinks irritating bladder during flare'],
    whenToSeekUrgentCare: 'High fever + shivering, back/flank pain, vomiting, confusion in elders, or pregnancy.',
  },
  {
    id: 'rt-anemia',
    disease: 'Iron / Vitamin B12 Anemia',
    category: 'Blood & Nutrition',
    dailyGoal: 'Rebuild red blood cell stores steadily and identify the underlying cause of loss/deficiency.',
    morning: [
      'Take Iron tablet as prescribed with Vitamin C water/citrus (keep 2 hrs away from tea/coffee/milk!).',
      'Plan steady pace on stairs if dizzy or tired.',
    ],
    mealsAndHydration: [
      'Iron-rich meals: spinach/drumstick leaves, dates, jaggery in moderation, lentils, eggs, ragi, guava/amla.',
      'B12 sources: curd, milk, paneer, eggs, fish, or fortified cereals/supplements for vegetarians.',
    ],
    activityAndRest: [
      'Light gentle walking; rise slowly from sitting/lying to avoid dizziness.',
      'Prioritize full sleep while hemoglobin recovers over 6–12 weeks.',
    ],
    monitoring: ['Recheck CBC + Reticulocytes + Ferritin / B12 as advised (do NOT guess by tiredness alone)'],
    avoidList: ['Tea/coffee right after iron-rich meals', 'Ignoring heavy periods or dark/tarry stools'],
    whenToSeekUrgentCare: 'Breathlessness at rest, chest pain, fainting, or active heavy bleeding.',
  },
];
