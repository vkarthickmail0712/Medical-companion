export type HealingRegulatoryClass =
  | 'AYUSH Statutory Medical System'
  | 'Complementary / Energy Wellness Practice';

export type HospitalTier =
  | 'Apex / National Institute'
  | 'Govt Teaching & State Hospital'
  | 'Accredited Heritage / Specialty Center'
  | 'District / PHC Integrated Wing';

export interface HealingSystemDetail {
  id: string;
  name: string;
  subtitle: string;
  regulatoryClass: HealingRegulatoryClass;
  governingBody: string;
  originAndRegion: string;
  color: string;
  softBg: string;
  border: string;
  hospitalClassifications: Array<{
    tier: HospitalTier;
    scope: string;
  }>;
  diagnosticApproach: string[];
  signatureProcedures: Array<{
    name: string;
    purpose: string;
  }>;
  commonlyPrescribedMedicines: Array<{
    name: string;
    typicalUse: string;
    caution: string;
  }>;
  bestSupportiveUseCases: string[];
  safetyAndInteractionNote: string;
  officialPortalLabel: string;
  officialPortalUrl: string;
  escortNote: string;
}

export interface AyushHospitalEntry {
  id: string;
  name: string;
  system: string;
  classification: HospitalTier;
  city: string;
  state: string;
  keyDepartmentsAndProcedures: string;
  typicalFeeHint: string;
  officialUrl: string;
}

export interface DrugHerbSafetyRow {
  category: string;
  exampleHerbOrPractice: string;
  modernDrugInteraction: string;
  actionRule: string;
}

export const AYUSH_HEALING_SYSTEMS: HealingSystemDetail[] = [
  {
    id: 'siddha',
    name: 'Siddha Medicine',
    subtitle: 'Tamil Nadu’s classical healing science (Mukkhutram: Vatham, Pitham, Kapham)',
    regulatoryClass: 'AYUSH Statutory Medical System',
    governingBody: 'Ministry of AYUSH · NCISM (Board of Siddha) · CCRS',
    originAndRegion: 'Ancient Tamilakam (predominant in Tamil Nadu, Puducherry & Sri Lanka)',
    color: '#0F766E',
    softBg: '#E6F4F3',
    border: '#99D6D0',
    hospitalClassifications: [
      { tier: 'Apex / National Institute', scope: 'IPD, specialty OPDs, MD/PhD research & pharmacopoeia labs (e.g., NIS Tambaram).' },
      { tier: 'Govt Teaching & State Hospital', scope: 'Free multi-ward OPDs, Varmam & Thokkanam units, inpatient wards & BSMS/MD teaching.' },
      { tier: 'District / PHC Integrated Wing', scope: 'Free Siddha OPDs co-located inside TN GH & Primary Health Centres.' },
      { tier: 'Accredited Heritage / Specialty Center', scope: 'Private NABH-AYUSH clinics focusing on ortho/Varmam, skin, or chronic care.' },
    ],
    diagnosticApproach: [
      'Envagai Thervugal (8-fold clinical exam): Naadi (pulse), Sparisam (touch), Naa (tongue), Niram (color), Mozhi (voice), Vizhi (eyes), Malam (stool), Moothiram (urine).',
      'Neerkkuri & Neikkuri (urine oil-drop diagnostic tradition paired with modern lab review).',
    ],
    signatureProcedures: [
      { name: 'Varmam Therapy', purpose: 'Non-invasive stimulation of vital pressure points for neck/back pain, stroke rehab & nerve injury.' },
      { name: 'Thokkanam', purpose: 'Structured 9-technique therapeutic oil massage for joint stiffness & musculoskeletal disorders.' },
      { name: 'Pottanam / Kizhi (Fomentation)', purpose: 'Warm herbal poultice application for osteoarthritis, sciatica & sports recovery.' },
      { name: 'Patru & Ennai Kattu', purpose: 'Medicated herbal paste/poultice bandages for localized swelling or sprains.' },
      { name: 'Pugai & Nasiyam', purpose: 'Medicated steam/inhalation or nasal drops for chronic sinus & respiratory complaints.' },
    ],
    commonlyPrescribedMedicines: [
      { name: 'Nilavembu Kudineer', typicalUse: 'Supportive herbal decoction during seasonal viral fever', caution: 'Does NOT replace dengue NS1/platelet monitoring or IV fluids.' },
      { name: 'Kabasura Kudineer', typicalUse: 'Classical respiratory herbal decoction', caution: 'Use standardized GMP-certified formulation; avoid excessive prolonged dosing.' },
      { name: 'Adathodai Manapagu', typicalUse: 'Supportive syrup for cough, phlegm & mild asthma', caution: 'Check sugar content for diabetic patients.' },
      { name: 'Amukkara Chooranam', typicalUse: 'Strength, stress, sleep & joint vitality support', caution: 'Disclose thyroid/sedative medications to doctor.' },
      { name: 'Thripala Chooranam', typicalUse: 'Mild digestive regularity & oral rinse', caution: 'Avoid high doses during diarrhea or pregnancy.' },
    ],
    bestSupportiveUseCases: ['Musculoskeletal pain & Varmam rehab', 'Chronic skin & psoriasis supportive care', 'Seasonal mild respiratory symptom relief', 'Stress & preventive lifestyle counseling'],
    safetyAndInteractionNote: 'Strictly avoid unregulated mineral/heavy-metal preparations (Parpam/Chendooram containing mercury/arsenic/lead) unless dispensed inside a licensed tertiary Siddha hospital with lab liver/kidney monitoring.',
    officialPortalLabel: 'National Institute of Siddha (NIS)',
    officialPortalUrl: 'https://nischennai.org/',
    escortNote: 'OPD escort to Siddha hospital (Varmam / Thokkanam / medicine desk)',
  },
  {
    id: 'ayurveda',
    name: 'Ayurveda',
    subtitle: 'Tridosha-based medical & detoxification system (Vata, Pitta, Kapha)',
    regulatoryClass: 'AYUSH Statutory Medical System',
    governingBody: 'Ministry of AYUSH · NCISM (Board of Ayurveda) · CCRAS',
    originAndRegion: 'Pan-India (strong apex hubs in Delhi, Kerala, Rajasthan, Tamil Nadu & Gujarat)',
    color: '#059669',
    softBg: '#ECFDF5',
    border: '#6EE7B7',
    hospitalClassifications: [
      { tier: 'Apex / National Institute', scope: 'Multi-specialty IPD, Panchakarma blocks, clinical trials & PhD centers (e.g., AIIA Delhi, NIA Jaipur).' },
      { tier: 'Govt Teaching & State Hospital', scope: 'Subsidized/free Panchakarma, Shalakya, Kayachikitsa & Prasuti units attached to BAMS/MD colleges.' },
      { tier: 'Accredited Heritage / Specialty Center', scope: 'NABH-accredited inpatient hospitals (e.g., Kottakkal AVS, AVP Coimbatore) with structured diet & therapy suites.' },
      { tier: 'District / PHC Integrated Wing', scope: 'Standardized OPD dispensaries & lifestyle clinics.' },
    ],
    diagnosticApproach: [
      'Prakriti & Vikriti assessment (baseline constitution vs current imbalance).',
      'Ashtavidha & Dashavidha Pariksha (pulse, digestion/Agni, strength, sleep & medical history).',
    ],
    signatureProcedures: [
      { name: 'Panchakarma (5 Core Detox Therapies)', purpose: 'Vamana (emesis), Virechana (purgation), Basti (medicated enema), Nasya (nasal), Raktamokshana (bloodletting).' },
      { name: 'Abhyanga & Pizhichil', purpose: 'Warm medicated oil bath/massage for arthritis, paralysis rehab & nerve pain.' },
      { name: 'Shirodhara', purpose: 'Continuous warm oil/buttermilk stream on forehead for insomnia, anxiety & migraine support.' },
      { name: 'Kizhi (Elakizhi / Podikizhi / Navarakizhi)', purpose: 'Bolus heat therapy for spondylosis, frozen shoulder & muscle wasting.' },
      { name: 'Kshara Sutra', purpose: 'Specialized para-surgical medicated thread procedure for fistula-in-ano & piles.' },
    ],
    commonlyPrescribedMedicines: [
      { name: 'Ashwagandha (Withania somnifera)', typicalUse: 'Adaptogen for stress, sleep & fatigue', caution: 'Can affect thyroid levels, blood pressure & rare liver injury reports.' },
      { name: 'Triphala Churna', typicalUse: 'Constipation, gut motility & antioxidant support', caution: 'Avoid during loose stools or active dehydration.' },
      { name: 'Guduchi / Giloy (Tinospora cordifolia)', typicalUse: 'Supportive immune & fever care', caution: 'Discontinue immediately if jaundice/dark urine appears (rare herb-induced liver injury).' },
      { name: 'Dashamoolarishta / Mahanarayan Taila', typicalUse: 'Post-partum recovery / external joint pain oil', caution: 'Arishta contains self-generated alcohol & sugar — caution in diabetes/liver disease.' },
      { name: 'Brahmi / Shankhpushpi', typicalUse: 'Cognitive calm, focus & anxiety support', caution: 'Check interactions if taking sedatives or antiepileptics.' },
    ],
    bestSupportiveUseCases: ['Osteoarthritis, lumbar spondylosis & post-stroke rehab', 'Kshara Sutra for selected anal fistula cases', 'Insomnia, stress & gut motility support', 'Preventive seasonal Dinacharya/Ritucharya'],
    safetyAndInteractionNote: 'Never stop insulin, antihypertensives, anticoagulants, or chemotherapy without your specialist’s consent. Monitor LFT/KFT if taking prolonged herbal rasayanas or multi-herb compounds.',
    officialPortalLabel: 'All India Institute of Ayurveda (AIIA)',
    officialPortalUrl: 'https://aiia.gov.in/',
    escortNote: 'OPD escort to Ayurveda / Panchakarma hospital',
  },
  {
    id: 'unani',
    name: 'Unani Medicine (Unani-Tibb)',
    subtitle: 'Four-humor equilibrium system (Dam, Balgham, Safra, Sauda)',
    regulatoryClass: 'AYUSH Statutory Medical System',
    governingBody: 'Ministry of AYUSH · NCISM (Board of Unani) · CCRUM',
    originAndRegion: 'Greco-Arabic tradition developed deeply in India (Delhi, Bengaluru, Hyderabad, Chennai, Aligarh)',
    color: '#0284C7',
    softBg: '#E0F2FE',
    border: '#7DD3FC',
    hospitalClassifications: [
      { tier: 'Apex / National Institute', scope: 'National research, regimental therapy wards & PG/PhD centers (e.g., NIUM Bengaluru).' },
      { tier: 'Govt Teaching & State Hospital', scope: 'State medical college hospitals with Ilaj bil Tadbeer wings (e.g., Govt Unani College, Chennai).' },
      { tier: 'District / PHC Integrated Wing', scope: 'Integrated OPDs providing classical Unani formulations.' },
    ],
    diagnosticApproach: [
      'Mizaj (temperament) determination & Nabz (pulse examination).',
      'Baul (urine) & Baraz (stool) inspection alongside modern lab testing.',
    ],
    signatureProcedures: [
      { name: 'Hijama (Cupping Therapy)', purpose: 'Dry or wet cupping used for musculoskeletal back pain, migraine & myofascial tension.' },
      { name: 'Dalak (Therapeutic Massage)', purpose: 'Structured oil massage for circulation, arthritis & stroke rehabilitation.' },
      { name: 'Hammam & Bukhar', purpose: 'Medicated steam/bath chamber for skin, respiratory & metabolic balance.' },
      { name: 'Nutool (Herbal Irrigation)', purpose: 'Gentle rhythmic pouring of warm herbal decoction over forehead/joints.' },
      { name: 'Zimaad & Qai', purpose: 'Topical herbal poultices for localized inflammation.' },
    ],
    commonlyPrescribedMedicines: [
      { name: 'Sharbat Unnab / Sharbat Zoofa', typicalUse: 'Soothing syrups for throat irritation & seasonal cough', caution: 'High sugar syrup base — check with doctor in diabetes.' },
      { name: 'Khamira Gaozaban Sada', typicalUse: 'Traditional tonic for palpitations & mental fatigue', caution: 'Avoid unverified heavy-metal versions (Jawahar variants unless supervised).' },
      { name: 'Roghan Badam Shirin', typicalUse: 'Sweet almond oil for topical massage & mild dryness', caution: 'Avoid in tree-nut allergy.' },
      { name: 'Majun Arad Khurma', typicalUse: 'Nutritional vitality preparation', caution: 'High glycemic load — avoid in uncontrolled diabetes.' },
    ],
    bestSupportiveUseCases: ['Low-back/myofascial pain via Hijama & Dalak', 'Vitiligo & chronic dermatology supportive care', 'Digestive bloating & seasonal cough relief'],
    safetyAndInteractionNote: 'Wet cupping (Hijama) MUST use single-use sterile disposable blades/cups only. Avoid wet cupping in patients on blood thinners (warfarin/DOACs), hemophilia, severe anemia, or active skin infections.',
    officialPortalLabel: 'National Institute of Unani Medicine',
    officialPortalUrl: 'https://nium.in/',
    escortNote: 'OPD escort to Unani hospital / Ilaj bil Tadbeer clinic',
  },
  {
    id: 'homeopathy',
    name: 'Homeopathy',
    subtitle: 'Individualized constitutional remedies based on "Like Cures Like"',
    regulatoryClass: 'AYUSH Statutory Medical System',
    governingBody: 'Ministry of AYUSH · National Commission for Homoeopathy (NCH) · CCRH',
    originAndRegion: 'European origin with India’s largest hospital & college network',
    color: '#4F46E5',
    softBg: '#EEF2FF',
    border: '#A5B4FC',
    hospitalClassifications: [
      { tier: 'Apex / National Institute', scope: 'BHMS/MD/PhD teaching hospitals & CCRH research clinics (e.g., NIH Kolkata).' },
      { tier: 'Govt Teaching & State Hospital', scope: 'Free OPD dispensaries, inpatient beds & specialized chronic clinics.' },
      { tier: 'District / PHC Integrated Wing', scope: 'Co-located AYUSH wing at district hospitals & community clinics.' },
    ],
    diagnosticApproach: [
      'Detailed constitutional case-taking (physical symptoms, triggers, sleep, thermal preference & emotional stress).',
      'Repertorization (matching totality of symptoms to classical Materia Medica).',
    ],
    signatureProcedures: [
      { name: 'Constitutional Consultation (45–60 min)', purpose: 'Comprehensive intake to select single individualized potency (e.g., 30C, 200C, 1M, LM).' },
      { name: 'Follow-Up Titration', purpose: 'Tracking symptom trajectory & adjusting repetition or potency.' },
    ],
    commonlyPrescribedMedicines: [
      { name: 'Arnica montana', typicalUse: 'Supportive remedy for minor bruising & muscle soreness', caution: 'Do not apply unstandardized tincture to open bleeding wounds.' },
      { name: 'Nux vomica / Pulsatilla', typicalUse: 'Classical digestive/lifestyle symptom support', caution: 'Mother tinctures (Q) contain alcohol — avoid unsupervised use in liver disease/children.' },
      { name: 'Arsenicum album / Rhus tox', typicalUse: 'Classical allergy, anxiety or joint stiffness listings', caution: 'Always confirm GMP-sealed diluted potencies — never rely on it for severe asthma/infection.' },
    ],
    bestSupportiveUseCases: ['Non-emergency allergic rhinitis/chronic symptom comfort alongside standard care', 'Supportive counseling & patient-centered follow-up'],
    safetyAndInteractionNote: 'Never use homeopathy as a substitute for vaccines, antibiotics (pneumonia/TB/UTI), insulin, chemotherapy, or emergency care. Alcohol-based mother tinctures should be disclosed to your physician.',
    officialPortalLabel: 'National Institute of Homoeopathy',
    officialPortalUrl: 'https://nih.nic.in/',
    escortNote: 'OPD escort to Homeopathic hospital / clinic',
  },
  {
    id: 'naturopathy',
    name: 'Yoga & Naturopathy (BNYS)',
    subtitle: 'Drugless lifestyle, therapeutic diet, hydro/mud & mind-body medicine',
    regulatoryClass: 'AYUSH Statutory Medical System',
    governingBody: 'Ministry of AYUSH · CCRYN · TN Dr. MGR Medical University (BNYS)',
    originAndRegion: 'Strong residential hospital hubs in Tamil Nadu, Karnataka (SDM Ujire) & Pune (NIN)',
    color: '#D97706',
    softBg: '#FFFBEB',
    border: '#FCD34D',
    hospitalClassifications: [
      { tier: 'Apex / National Institute', scope: 'National Institute of Naturopathy (Pune) & state flagship teaching hospitals (e.g., Arumbakkam, Chennai).' },
      { tier: 'Accredited Heritage / Specialty Center', scope: 'Residential wellness hospitals (7–21 day programs) for obesity, BP, stress & diabetes lifestyle support.' },
      { tier: 'District / PHC Integrated Wing', scope: 'Daily Yoga therapy & lifestyle counseling cells.' },
    ],
    diagnosticApproach: [
      'Lifestyle, sleep, stress, BMI/waist, blood pressure & dietary pattern evaluation.',
      'Functional mobility, posture & respiratory capacity assessment.',
    ],
    signatureProcedures: [
      { name: 'Hydrotherapy & Spinal Bath', purpose: 'Hip baths, steam baths, compresses & jet sprays for pain relief, sleep & circulation.' },
      { name: 'Mud Therapy (Packs & Baths)', purpose: 'Mineral-rich cooled mud packs over abdomen/eyes/joints for inflammation & heat relief.' },
      { name: 'Supervised Fasting & Elimination Diet', purpose: 'Short fruit/juice/whole-food dietary resets for metabolic & gut rest.' },
      { name: 'Therapeutic Yoga & Pranayama', purpose: 'Disease-specific asanas (e.g., gentle spine care, Anulom-Vilom, Yoga Nidra).' },
      { name: 'Reflexology, Acupressure & Magnet Therapy', purpose: 'Peripheral nerve relaxation & chronic tension release.' },
    ],
    commonlyPrescribedMedicines: [
      { name: 'Drugless Prescription (Diet & Hydration)', typicalUse: 'High-fiber millet/sprout meals, tender coconut, buttermilk & herbal infusions', caution: 'Diabetics on insulin/sulfonylureas must NOT fast without doctor-supervised dose reduction (hypoglycemia risk).' },
      { name: 'Psyllium (Isabgol) / Flaxseed / Ginger', typicalUse: 'Functional gut fiber & gentle anti-inflammatory kitchen aids', caution: 'Take with plenty of water & space 2 hours apart from prescription pills.' },
    ],
    bestSupportiveUseCases: ['Stress, burnout, insomnia & blood-pressure lifestyle control', 'Weight management, PCOS & pre-diabetes habit building', 'Gentle chronic back/neck rehab'],
    safetyAndInteractionNote: 'Unmonitored prolonged fasting or frequent enemas can trigger dangerous electrolyte drops (low Na+/K+), kidney injury, or blood-sugar crashes — always undergo inpatient programs under a qualified BNYS/MD physician.',
    officialPortalLabel: 'National Institute of Naturopathy (NIN)',
    officialPortalUrl: 'https://punenin.org/',
    escortNote: 'Escort to Yoga & Naturopathy hospital / wellness OPD',
  },
  {
    id: 'other_healing',
    name: 'Sowa-Rigpa, Reiki & Holistic Practices',
    subtitle: 'Traditional Tibetan-Himalayan system + complementary energy & body practices',
    regulatoryClass: 'Complementary / Energy Wellness Practice',
    governingBody: 'Sowa-Rigpa: Ministry of AYUSH (NISR Leh) | Reiki, Pranic, Sound, Aromatherapy: Non-Statutory Wellness',
    originAndRegion: 'Global & Himalayan traditions used alongside medical care for comfort & relaxation',
    color: '#9333EA',
    softBg: '#FAF5FF',
    border: '#D8B4FE',
    hospitalClassifications: [
      { tier: 'Apex / National Institute', scope: 'Sowa-Rigpa only (National Institute of Sowa-Rigpa, Leh — statutory AYUSH system).' },
      { tier: 'Accredited Heritage / Specialty Center', scope: 'Hospital integrative-oncology or palliative wellness rooms offering Reiki, music, or breathwork.' },
    ],
    diagnosticApproach: [
      'Sowa-Rigpa: Three-humor (rLung, mKhris-pa, Bad-kan) pulse & urine reading.',
      'Reiki / Pranic / Sound Therapy: Subjective stress, pain, fatigue & emotional readiness intake (no medical diagnosis).',
    ],
    signatureProcedures: [
      { name: 'Reiki & Pranic Healing', purpose: 'Gentle hands-hovering relaxation sessions (30–60 min) aimed at calming anxiety, chemo nausea & sleep tension.' },
      { name: 'Acupuncture & Acupressure', purpose: 'Fine sterile needle or thumb stimulation for chronic tension headache, knee pain & post-op nausea.' },
      { name: 'Sound / Music & Guided Imagery Therapy', purpose: 'Low-frequency singing bowls / classical music to lower ICU/palliative stress hormones.' },
      { name: 'Aromatherapy & Tai Chi / Qigong', purpose: 'Diluted essential oils (lavender/eucalyptus) & slow balance movements for elders.' },
    ],
    commonlyPrescribedMedicines: [
      { name: 'No Drugs Prescribed (Energy / Mind-Body)', typicalUse: 'Relaxation exercises, breath counts, soothing teas (chamomile/tulsi) & sleep hygiene', caution: 'If a non-doctor practitioner tells you to stop medical drugs, leave immediately.' },
      { name: 'Essential Oils (Topical/Diffuser Only)', typicalUse: 'Lavender (relaxation), Peppermint (tension temple balm)', caution: 'Never ingest essential oils; dilute in carrier oil to avoid burns or asthma triggers.' },
    ],
    bestSupportiveUseCases: ['Emotional calm during cancer/post-op recovery', 'Chronic stress, caregiver burnout & sleep quality', 'Gentle balance & fall prevention (Tai Chi)'],
    safetyAndInteractionNote: 'Clearly distinguish statutory medical care from relaxation practices. Reiki, Pranic Healing & Sound Therapy do NOT diagnose, cure infections, shrink tumors, or replace licensed doctors. Use only sterile disposable needles for acupuncture.',
    officialPortalLabel: 'Ministry of AYUSH Official Portal',
    officialPortalUrl: 'https://ayush.gov.in/',
    escortNote: 'Escort for integrative / acupuncture wellness clinic visit',
  },
];

export const AYUSH_HOSPITALS_DIRECTORY: AyushHospitalEntry[] = [
  {
    id: 'ah_nis',
    name: 'National Institute of Siddha (Ayothidoss Pandithar Hospital)',
    system: 'Siddha',
    classification: 'Apex / National Institute',
    city: 'Tambaram Sanatorium, Chennai',
    state: 'Tamil Nadu',
    keyDepartmentsAndProcedures: 'Pothu Maruthuvam, Varmam, Thokkanam, Sirappu Maruthuvam, skin & ortho specialty IPD/OPD, PhD research.',
    typicalFeeHint: 'Govt free / nominal registration',
    officialUrl: 'https://nischennai.org/',
  },
  {
    id: 'ah_anna_siddha',
    name: 'Arignar Anna Govt Hospital of Indian Medicine (Arumbakkam)',
    system: 'Siddha, Ayurveda, Unani & Yoga/Naturopathy',
    classification: 'Govt Teaching & State Hospital',
    city: 'Arumbakkam, Chennai',
    state: 'Tamil Nadu',
    keyDepartmentsAndProcedures: 'Integrated Tamil Nadu state hub for Siddha, Ayurveda, Unani, Homeopathy & BNYS Naturopathy wards.',
    typicalFeeHint: 'Govt free / nominal registration',
    officialUrl: 'https://www.tnhealth.tn.gov.in/',
  },
  {
    id: 'ah_palayamkottai',
    name: 'Govt Siddha Medical College & Hospital, Palayamkottai',
    system: 'Siddha',
    classification: 'Govt Teaching & State Hospital',
    city: 'Tirunelveli',
    state: 'Tamil Nadu',
    keyDepartmentsAndProcedures: 'Historic South Tamil Nadu Siddha IPD, Varmam rehab, classical pharmacy & PG/MD teaching.',
    typicalFeeHint: 'Govt free / nominal registration',
    officialUrl: 'https://www.tnhealth.tn.gov.in/',
  },
  {
    id: 'ah_kottar',
    name: 'Govt Ayurveda Medical College & Hospital, Kottar',
    system: 'Ayurveda',
    classification: 'Govt Teaching & State Hospital',
    city: 'Nagercoil',
    state: 'Tamil Nadu',
    keyDepartmentsAndProcedures: 'Panchakarma suites, Kizhi/Pizhichil rehab, maternity & pediatric Ayurveda OPDs.',
    typicalFeeHint: 'Govt free / nominal registration',
    officialUrl: 'https://www.tnhealth.tn.gov.in/',
  },
  {
    id: 'ah_avp',
    name: 'The Arya Vaidya Pharmacy (AVP) Chikitsalayam & Research',
    system: 'Ayurveda',
    classification: 'Accredited Heritage / Specialty Center',
    city: 'Coimbatore',
    state: 'Tamil Nadu',
    keyDepartmentsAndProcedures: 'Classic Kerala-tradition Panchakarma, neuro-ortho rehab, clinical research & GMP medicines.',
    typicalFeeHint: 'Private / Trust (packages vary)',
    officialUrl: 'https://www.avpayurveda.com/',
  },
  {
    id: 'ah_thirumangalam',
    name: 'Govt Homoeopathic Medical College & Hospital, Thirumangalam',
    system: 'Homeopathy',
    classification: 'Govt Teaching & State Hospital',
    city: 'Madurai',
    state: 'Tamil Nadu',
    keyDepartmentsAndProcedures: 'BHMS/MD teaching hospital with free constitutional OPDs & chronic care wards.',
    typicalFeeHint: 'Govt free / nominal registration',
    officialUrl: 'https://www.tnhealth.tn.gov.in/',
  },
  {
    id: 'ah_aiia',
    name: 'All India Institute of Ayurveda (AIIA)',
    system: 'Ayurveda',
    classification: 'Apex / National Institute',
    city: 'Sarita Vihar, New Delhi',
    state: 'Delhi',
    keyDepartmentsAndProcedures: 'Apex 200-bed NABH tertiary Ayurveda hospital, Kshara Sutra, Panchakarma & PhD clinical trials.',
    typicalFeeHint: 'Govt free / minimal charges',
    officialUrl: 'https://aiia.gov.in/',
  },
  {
    id: 'ah_nia',
    name: 'National Institute of Ayurveda (Deemed University)',
    system: 'Ayurveda',
    classification: 'Apex / National Institute',
    city: 'Jaipur',
    state: 'Rajasthan',
    keyDepartmentsAndProcedures: 'Major IPD, Shalakya eye/ENT, Panchakarma, Geriatrics & MD/PhD academic programs.',
    typicalFeeHint: 'Govt subsidized',
    officialUrl: 'https://www.nia.nic.in/',
  },
  {
    id: 'ah_kottakkal',
    name: 'Arya Vaidya Sala (Kottakkal Ayurvedic Hospital)',
    system: 'Ayurveda',
    classification: 'Accredited Heritage / Specialty Center',
    city: 'Kottakkal, Malappuram',
    state: 'Kerala',
    keyDepartmentsAndProcedures: 'Over a century of authentic residential Panchakarma, arthritis/spine care & charitable wing.',
    typicalFeeHint: 'Charitable & private wings',
    officialUrl: 'https://www.aryavaidyasala.com/',
  },
  {
    id: 'ah_nium',
    name: 'National Institute of Unani Medicine (NIUM)',
    system: 'Unani',
    classification: 'Apex / National Institute',
    city: 'Bengaluru',
    state: 'Karnataka',
    keyDepartmentsAndProcedures: 'Dedicated Hijama, Dalak, Hammam, Ilaj bil Tadbeer wards, dermatology & PG/PhD research.',
    typicalFeeHint: 'Govt free / nominal registration',
    officialUrl: 'https://nium.in/',
  },
  {
    id: 'ah_nih',
    name: 'National Institute of Homoeopathy (NIH)',
    system: 'Homeopathy',
    classification: 'Apex / National Institute',
    city: 'Salt Lake, Kolkata',
    state: 'West Bengal',
    keyDepartmentsAndProcedures: 'Tertiary Homeopathic teaching hospital, specialty OPDs, research labs & MD/PhD scholars.',
    typicalFeeHint: 'Govt free / nominal registration',
    officialUrl: 'https://nih.nic.in/',
  },
  {
    id: 'ah_nin',
    name: 'National Institute of Naturopathy (Bapu Bhavan)',
    system: 'Yoga & Naturopathy',
    classification: 'Apex / National Institute',
    city: 'Pune',
    state: 'Maharashtra',
    keyDepartmentsAndProcedures: 'Hydrotherapy, mud therapy, therapeutic fasting guidance, daily yoga & nutrition education.',
    typicalFeeHint: 'Govt subsidized',
    officialUrl: 'https://punenin.org/',
  },
  {
    id: 'ah_sdm',
    name: 'SDM Yoga & Nature Cure Hospital (Shantivana)',
    system: 'Yoga & Naturopathy',
    classification: 'Accredited Heritage / Specialty Center',
    city: 'Dharmasthala / Ujire',
    state: 'Karnataka',
    keyDepartmentsAndProcedures: 'Large residential drugless naturecure hospital integrating yoga, diet, mud/hydro & physiotherapy.',
    typicalFeeHint: 'Trust residential tariff',
    officialUrl: 'https://sdmynch.org/',
  },
  {
    id: 'ah_nisr',
    name: 'National Institute of Sowa-Rigpa (NISR)',
    system: 'Sowa-Rigpa',
    classification: 'Apex / National Institute',
    city: 'Leh',
    state: 'Ladakh',
    keyDepartmentsAndProcedures: 'Traditional Himalayan medicine OPD, herbal formulation unit, preservation & doctoral research.',
    typicalFeeHint: 'Govt free / nominal registration',
    officialUrl: 'https://ayush.gov.in/',
  },
];

export const DRUG_HERB_SAFETY_MATRIX: DrugHerbSafetyRow[] = [
  {
    category: 'Blood Thinners',
    exampleHerbOrPractice: 'High-dose Ginger, Garlic, Ginkgo, Wet Cupping (Hijama)',
    modernDrugInteraction: 'Warfarin, Apixaban, Rivaroxaban, Aspirin, Clopidogrel',
    actionRule: 'High bleeding risk — disclose all herbs & skip wet cupping unless cleared by physician.',
  },
  {
    category: 'Diabetes Medicines',
    exampleHerbOrPractice: 'Fasting protocols, Fenugreek, Bitter gourd extracts, Karela, Arishta syrups',
    modernDrugInteraction: 'Insulin, Glimepiride, Metformin',
    actionRule: 'Fasting causes sudden low sugar; sweet syrups spike glucose — adjust only under doctor supervision.',
  },
  {
    category: 'Liver & Kidney Safety',
    exampleHerbOrPractice: 'Unregulated Giloy/Guduchi, Ashwagandha, heavy-metal Bhasma/Parpam',
    modernDrugInteraction: 'Statin, Anti-TB (ATT), Methotrexate, Painkillers (NSAIDs)',
    actionRule: 'Buy only GMP-licensed brands; stop & test LFT/KFT immediately if dark urine or yellow eyes appear.',
  },
  {
    category: 'Surgery & Anesthesia',
    exampleHerbOrPractice: 'All oral herbal supplements, concentrated teas & tinctures',
    modernDrugInteraction: 'Anesthetics & perioperative bleeding controls',
    actionRule: 'Tell your surgeon/anesthetist 2 weeks before any planned procedure to pause safely.',
  },
  {
    category: 'Emergency Red Flags',
    exampleHerbOrPractice: 'Any traditional/energy therapy (Reiki, Homeopathy, decoctions)',
    modernDrugInteraction: 'Chest pain, stroke signs, severe bleeding, high fever, breathing trouble',
    actionRule: 'NEVER delay emergency care — call 108 / 112 or reach the nearest ER immediately.',
  },
];
