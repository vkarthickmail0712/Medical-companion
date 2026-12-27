import { HOSPITALS } from './catalog';
import type { HospitalPlace, ServiceType } from '../types';

export interface RecoveryStageNode {
  stage: string;
  timeframe: string;
  steps: string[];
}

export interface CareDepartment {
  id: string;
  name: string;
  shortName: string;
  tagline: string;
  matchKeywords: string[];
  recommendedService: ServiceType;
  recommendedAddonIds: string[];
  inHospitalSupport: string[];
  physioHomeAssist: string[];
  recoverySteps: RecoveryStageNode[];
  chatPrompt: string;
}

export const CARE_DEPARTMENTS: CareDepartment[] = [
  {
    id: 'ortho',
    name: 'Orthopedics & Joint Care',
    shortName: 'Ortho',
    tagline: 'Fracture clinics, knee/hip replacement, ACL repair, spine & physiotherapy',
    matchKeywords: ['ortho', 'joint', 'spine', 'trauma', 'bone'],
    recommendedService: 'home_care',
    recommendedAddonIds: ['wheelchair', 'xray_scan'],
    inHospitalSupport: [
      'Wheelchair & stretcher transfer from cab to X-ray / MRI',
      'Casting room, ortho OPD & admission desk escort',
      'Implant & surgical consumables TPA insurance coordination',
      'Discharge walker, brace & pharmacy pickup',
    ],
    physioHomeAssist: [
      'Home physiotherapist for ROM, gait training & strengthening',
      'Safe stair/toilet transfer & fall-prevention helper',
      'Ice-pack RICE routine & elevation pillow setup',
      'Post-op dressing dryness check & mobility logging',
    ],
    recoverySteps: [
      {
        stage: 'Phase 1 · Stabilization',
        timeframe: 'Days 0–5',
        steps: ['Rest, elevate ankle/limb above heart & wrapped icing', 'Hourly ankle pumps for circulation', 'Use walker/crutches strictly per doctor'],
      },
      {
        stage: 'Phase 2 · Guided Physio',
        timeframe: 'Weeks 1–3',
        steps: ['Gentle pain-free knee/joint bending exercises', 'Keep portal/incision dry until suture review', 'Track pain score & calf swelling daily'],
      },
      {
        stage: 'Phase 3 · Functional Return',
        timeframe: 'Weeks 4–8',
        steps: ['Progressive balance & weight-bearing drills', 'Resume short outdoor walks with support', 'Ortho clearance before driving or stairs alone'],
      },
    ],
    chatPrompt: 'Guide me on home physiotherapy support, mobility aids, and recovery steps after orthopedic or knee surgery.',
  },
  {
    id: 'cardio',
    name: 'Cardiology & Heart Care',
    shortName: 'Cardiology',
    tagline: 'ECG/echo labs, angiography, bypass recovery & cardiac rehab',
    matchKeywords: ['cardio', 'heart', 'vascular'],
    recommendedService: 'hospital_escort',
    recommendedAddonIds: ['blood_test', 'insurance_help', 'report_collection'],
    inHospitalSupport: [
      'ECG, Treadmill Test (TMT) & Echo queue coordination',
      'Fasting lipid/troponin blood lab escort & report backup',
      'Cashless stent/cath-lab pre-auth & TPA desk follow-up',
      'Post-procedure recovery room family updates',
    ],
    physioHomeAssist: [
      'Phase-II home cardiac walking & pacing supervision',
      'Twice-daily BP, pulse & SpO2 home vitals logging',
      'Low-sodium heart-friendly meal & pill-box reminders',
      'Breathing comfort & fatigue pacing check-ins',
    ],
    recoverySteps: [
      {
        stage: 'Phase 1 · Early Monitoring',
        timeframe: 'Days 0–7',
        steps: ['Check BP/pulse daily and avoid lifting >2–3 kg', 'Watch puncture/incision site for bruising or bleeding', 'Never skip prescribed antiplatelet/heart meds'],
      },
      {
        stage: 'Phase 2 · Cardiac Rehab',
        timeframe: 'Weeks 2–6',
        steps: ['Short flat-surface supervised walks progressing gently', 'Monitor chest comfort & breathlessness triggers', 'Cardiologist review with fresh lipid/ECG report'],
      },
      {
        stage: 'Phase 3 · Long-Term Habit',
        timeframe: 'Month 2+',
        steps: ['Maintain structured 30-min walking cadence', 'Follow salt-controlled diet & stress pacing', 'Scheduled 3-month heart checkups'],
      },
    ],
    chatPrompt: 'What home assistive support, vitals tracking, and safe walking recovery steps help a heart patient after discharge?',
  },
  {
    id: 'neuro',
    name: 'Neurology & Stroke Rehab',
    shortName: 'Neurology',
    tagline: 'MRI/CT scans, stroke rehab, speech & motor physiotherapy',
    matchKeywords: ['neuro', 'stroke', 'brain', 'spine'],
    recommendedService: 'home_care',
    recommendedAddonIds: ['wheelchair', 'cab_booking', 'insurance_help'],
    inHospitalSupport: [
      'Priority wheelchair escort for MRI/CT & EEG rooms',
      'Accessible cab drop-off & neurology clinic documentation',
      'Inpatient family sitter for disoriented or frail patients',
      'Rehab discharge kit & insurance enhancement desk',
    ],
    physioHomeAssist: [
      'Daily neuro-physiotherapy (balance, arm/hand & gait drills)',
      'Bed-to-wheelchair safe turning & anti-bedsore care',
      'Speech/swallow exercise reminder support with family',
      'Caregiver respite shifts (day, night, or weekly)',
    ],
    recoverySteps: [
      {
        stage: 'Phase 1 · Safe Home Setup',
        timeframe: 'Week 1',
        steps: ['Install grab bars, clear rugs & organize pill schedule', 'Log BP, sugar & swallowing comfort daily', 'Reposition every 2 hours if bed-bound'],
      },
      {
        stage: 'Phase 2 · Neuro Rehab',
        timeframe: 'Weeks 2–8',
        steps: ['Consistent daily physio + hand coordination tasks', 'Practice supported standing & short walks', 'Track mood, sleep & speech progress for neuro review'],
      },
      {
        stage: 'Phase 3 · Independence',
        timeframe: 'Months 3–6',
        steps: ['Expand assisted outdoor mobility goals', 'Continue secondary stroke-prevention medications', 'Periodic neurology & PT reassessments'],
      },
    ],
    chatPrompt: 'Create a simple home neuro-physiotherapy routine and caregiver assist checklist for post-stroke recovery.',
  },
  {
    id: 'oncology',
    name: 'Oncology & Day-Care Chemo',
    shortName: 'Oncology',
    tagline: 'Infusion day-care escort, radiation trips, immunity-safe home help',
    matchKeywords: ['onco', 'cancer', 'tumor', 'radiation'],
    recommendedService: 'family_sitter',
    recommendedAddonIds: ['cab_booking', 'blood_test', 'insurance_help'],
    inHospitalSupport: [
      'Pre-chemo CBC blood count check & token queue escort',
      'Calm bedside sitter throughout infusion / radiation hours',
      'Repeated cycle cashless TPA & CMCHIS paperwork proxy',
      'Antiemetic & supportive medicine pickup before return',
    ],
    physioHomeAssist: [
      'Gentle fatigue-paced home stretching & lymphedema care',
      'High-protein hygienically prepared meal & hydration prompts',
      'Strict fever/infection watch (temp ≥ 100.4°F alert)',
      'Infection-safe doorstep errands & sanitized cab rides',
    ],
    recoverySteps: [
      {
        stage: 'Phase 1 · Cycle Days',
        timeframe: 'Days 1–3',
        steps: ['Track nausea, fluids & prescribed antiemetic timing', 'Rest in clean well-ventilated space away from crowds', 'Monitor temperature twice daily'],
      },
      {
        stage: 'Phase 2 · Recovery Dip',
        timeframe: 'Days 4–10',
        steps: ['Light indoor walking to manage fatigue safely', 'Watch closely for mouth sores, fever, or chills', 'Small frequent protein-rich soft meals'],
      },
      {
        stage: 'Phase 3 · Pre-Next Cycle',
        timeframe: 'Days 11–21',
        steps: ['Complete repeat CBC/organ-function labs on time', 'Bring symptom diary to oncology follow-up', 'Confirm next infusion TPA authorization early'],
      },
    ],
    chatPrompt: 'What home assistance and gentle fatigue recovery steps are helpful between chemotherapy cycles?',
  },
  {
    id: 'pulmo',
    name: 'Pulmonology & Respiratory',
    shortName: 'Pulmonology',
    tagline: 'Asthma/COPD care, chest physio, pneumonia & oxygen support',
    matchKeywords: ['pulmo', 'chest', 'respiratory', 'lung', 'thoracic'],
    recommendedService: 'diagnostic_aid',
    recommendedAddonIds: ['xray_scan', 'blood_test', 'medicine_run'],
    inHospitalSupport: [
      'Chest X-ray, HRCT scan & PFT spirometry queue escort',
      'Oxygen/nebulizer wheelchair transport inside hospital',
      'Inhaler demonstration notes recorded for family',
      'Discharge oxygen concentrator / pharmacy coordination',
    ],
    physioHomeAssist: [
      'Chest physiotherapy (breathing drills & mucus clearance)',
      'Regular SpO2, respiratory rate & temperature tracking',
      'Nebulizer & inhaler spacer adherence reminders',
      'Energy-saving pacing for bathing & light chores',
    ],
    recoverySteps: [
      {
        stage: 'Phase 1 · Airway Recovery',
        timeframe: 'Days 1–5',
        steps: ['Log SpO2 2–3 times daily & sit upright after meals', 'Follow exact nebulizer/inhaler timing', 'Drink warm fluids for easier clearance'],
      },
      {
        stage: 'Phase 2 · Lung Conditioning',
        timeframe: 'Weeks 1–3',
        steps: ['Practice diaphragmatic & pursed-lip breathing daily', 'Slow paced indoor walking without breathlessness', 'Review follow-up chest X-ray if ordered'],
      },
      {
        stage: 'Phase 3 · Prevention',
        timeframe: 'Month 2+',
        steps: ['Avoid dust, smoke & strong fumes indoors', 'Keep rescue inhaler accessible at all times', 'Discuss vaccination & pulmonary rehab plan'],
      },
    ],
    chatPrompt: 'Share safe home breathing physiotherapy exercises and SpO2 monitoring tips for post-pneumonia or COPD recovery.',
  },
  {
    id: 'obgyn',
    name: 'Obstetrics & Gynecology',
    shortName: 'OB-GYN',
    tagline: 'Antenatal visits, C-section postpartum recovery & newborn home help',
    matchKeywords: ['obgyn', 'maternity', 'women', 'mother', 'gynec', 'pediatric'],
    recommendedService: 'home_care',
    recommendedAddonIds: ['cab_booking', 'medicine_run', 'report_collection'],
    inHospitalSupport: [
      'Antenatal scan, glucose test & OPD comfortable escort',
      'Maternity admission desk, birth record & TPA claim help',
      'Post-delivery room sitter for mother & baby essentials',
      'Discharge summary & postnatal Rx pickup',
    ],
    physioHomeAssist: [
      'Postpartum gentle pelvic-floor & posture physiotherapy',
      'Pillow-braced mobility & baby-only lifting helper',
      'Warm lactation-friendly meal & hydration reminders',
      'Daily incision dryness, BP & mood check-ins',
    ],
    recoverySteps: [
      {
        stage: 'Phase 1 · Early Postpartum',
        timeframe: 'Weeks 1–2',
        steps: ['Keep C-section incision clean & dry; hug pillow when coughing', 'Short indoor walks only; lift nothing heavier than baby', 'Watch for fever ≥100.4°F or heavy bleeding'],
      },
      {
        stage: 'Phase 2 · Core Rebuild',
        timeframe: 'Weeks 3–5',
        steps: ['Begin gentle breathing & posture exercises as cleared', 'Check iron, hydration & sleep rest windows', 'OB-GYN incision review & BP follow-up'],
      },
      {
        stage: 'Phase 3 · Week 6 Clearance',
        timeframe: 'Week 6+',
        steps: ['Confirm healing before driving or core workouts', 'Structured pelvic-floor physio if needed', 'Plan infant vaccination & maternal nutrition schedule'],
      },
    ],
    chatPrompt: 'What gentle postpartum physiotherapy, home help, and 6-week recovery steps support a C-section mother?',
  },
  {
    id: 'nephro',
    name: 'Nephrology & Dialysis Care',
    shortName: 'Nephrology',
    tagline: 'Scheduled dialysis escorts, AV fistula care & renal lab tracking',
    matchKeywords: ['nephro', 'renal', 'kidney', 'dialysis', 'urology'],
    recommendedService: 'diagnostic_aid',
    recommendedAddonIds: ['cab_booking', 'blood_test', 'urine_test'],
    inHospitalSupport: [
      'Recurring 2–3x/week dialysis drop-off, wait & pickup escort',
      'Pre-dialysis weight, creatinine & electrolyte lab guide',
      'CMCHIS / PM-JAY recurring session renewal desk help',
      'Safe wheelchair exit after post-dialysis fatigue',
    ],
    physioHomeAssist: [
      'Light seated circulation exercises on non-dialysis days',
      'Strict fluid & potassium/salt intake daily tracking',
      'BP check before/after sessions & fistula cleanliness watch',
      'Home-delivered renal-friendly grocery/medicine errands',
    ],
    recoverySteps: [
      {
        stage: 'Phase 1 · Session Day',
        timeframe: 'Dialysis Days',
        steps: ['Rest after session; stand slowly to prevent dizziness', 'Never take BP or draw blood on the fistula arm', 'Check bandage for bleeding before sleep'],
      },
      {
        stage: 'Phase 2 · Between Sessions',
        timeframe: 'Off Days',
        steps: ['Measure morning weight & log fluid volume carefully', 'Take gentle short walks to reduce stiffness', 'Stick strictly to renal diet portions'],
      },
      {
        stage: 'Phase 3 · Monthly Review',
        timeframe: 'Every 4 Weeks',
        steps: ['Complete Hb, K+, creatinine & phosphorus lab panel', 'Share home BP log with nephrologist', 'Review fistula thrill/swelling warning signs'],
      },
    ],
    chatPrompt: 'How can a family companion and light home movement support a patient between dialysis sessions?',
  },
  {
    id: 'urology',
    name: 'Urology & Day-Care Surgery',
    shortName: 'Urology',
    tagline: 'ZSR/laser circumcision, kidney stone removal & prostate follow-ups',
    matchKeywords: ['urology', 'renal', 'kidney', 'multi'],
    recommendedService: 'hospital_escort',
    recommendedAddonIds: ['cab_booking', 'medicine_run', 'urine_test'],
    inHospitalSupport: [
      'Urine/ultrasound prep & day-care admission escort',
      'Safe post-anesthesia companion pickup (no self-driving)',
      'Cashless day-care TPA authorization & billing proxy',
      'Take-home dressing & prescribed Rx verification',
    ],
    physioHomeAssist: [
      'Dressing schedule & upward supportive positioning tips',
      'Daily hydration reminder (2–2.5 L unless restricted)',
      'Catheter/stent comfort check & warning sign screening',
      'No-riding / no-lifting 2-week errand helper',
    ],
    recoverySteps: [
      {
        stage: 'Phase 1 · First 48 Hours',
        timeframe: 'Days 0–2',
        steps: ['Keep sterile wrap dry & rest reclined', 'Take prescribed pain meds on time after meals', 'Watch for active bleeding or urine retention'],
      },
      {
        stage: 'Phase 2 · Wound & Comfort',
        timeframe: 'Days 3–14',
        steps: ['Follow surgeon dressing-removal & ointment schedule', 'Avoid two-wheelers, cycling & heavy workouts', 'Attend Day 7 urology checkup'],
      },
      {
        stage: 'Phase 3 · Full Clearance',
        timeframe: 'Weeks 3–6',
        steps: ['Track spontaneous staple/suture detachment', 'Resume gentle walking & light desk duties', 'Surgeon clearance before vigorous exercise'],
      },
    ],
    chatPrompt: 'Outline home care, errands assistance, and week-by-week recovery steps after day-care urology surgery.',
  },
  {
    id: 'gastro',
    name: 'Gastroenterology & Liver Care',
    shortName: 'Gastro',
    tagline: 'Endoscopy escorts, gallbladder/GI surgery & diet recovery',
    matchKeywords: ['gastro', 'liver', 'digestive', 'general'],
    recommendedService: 'diagnostic_aid',
    recommendedAddonIds: ['cab_booking', 'blood_test', 'report_collection'],
    inHospitalSupport: [
      'Fasting endoscopy/colonoscopy sedation-safe escort',
      'Ultrasound/CT abdomen queue & report collection',
      'Surgical admission & discharge bill audit proxy',
      'Hydration/ORS & prescribed GI pharmacy pickup',
    ],
    physioHomeAssist: [
      'Short post-meal indoor walking to relieve gas & bloating',
      'Gradual bland-to-regular soft diet tracking',
      'Incision monitoring for laparoscopic ports',
      'Red-flag check (fever, persistent vomiting, jaundice)',
    ],
    recoverySteps: [
      {
        stage: 'Phase 1 · Gentle GI Rest',
        timeframe: 'Days 1–3',
        steps: ['Clear fluids & soft low-oil small meals', 'Avoid heavy lifting & carbonated drinks', 'Short slow hallway walks for gas relief'],
      },
      {
        stage: 'Phase 2 · Diet Rebuild',
        timeframe: 'Days 4–14',
        steps: ['Reintroduce fiber & lean protein gradually', 'Keep laparoscopic bandages dry as instructed', 'Review biopsy/lab results at OPD follow-up'],
      },
      {
        stage: 'Phase 3 · Routine Care',
        timeframe: 'Week 3+',
        steps: ['Resume light workouts once surgeon clears', 'Maintain steady meal timing & hydration', 'Continue prescribed acid/liver meds'],
      },
    ],
    chatPrompt: 'What diet progression, gentle walking, and home assistance help after endoscopy or laparoscopic gallbladder surgery?',
  },
  {
    id: 'geriatrics',
    name: 'Geriatrics & Chronic Home Care',
    shortName: 'Senior Care',
    tagline: 'Elder companionship, diabetes/BP checks, balance physio & fall prevention',
    matchKeywords: ['geriatric', 'senior', 'general', 'diabetes', 'endocrin', 'internal'],
    recommendedService: 'family_sitter',
    recommendedAddonIds: ['wheelchair', 'medicine_run', 'blood_test'],
    inHospitalSupport: [
      'Door-to-door wheelchair escort for multi-specialist visits',
      'Audio/written doctor note summary sent to distant children',
      'Routine quarterly HbA1c, lipid & kidney panel pickup',
      'CMCHIS / CGHS / senior insurance card renewal help',
    ],
    physioHomeAssist: [
      'Senior balance, chair-to-stand & joint-stiffness physio',
      'Daily glucose, BP & foot-care inspection log',
      'Weekly pill organizer refill & grocery/pharmacy errands',
      'Warm social companionship & morning walk partner',
    ],
    recoverySteps: [
      {
        stage: 'Phase 1 · Baseline Safety',
        timeframe: 'Week 1',
        steps: ['Record resting BP, pulse, fasting sugar & fall risks', 'Check footwear, home lighting & bathroom grips', 'Sync all prescriptions into one active list'],
      },
      {
        stage: 'Phase 2 · Strength & Balance',
        timeframe: 'Weeks 2–4',
        steps: ['15–20 min daily seated or supported mobility routine', 'Track hydration & protein intake for muscle health', 'Nightly foot inspection for diabetic seniors'],
      },
      {
        stage: 'Phase 3 · Ongoing Wellness',
        timeframe: 'Monthly',
        steps: ['Quarterly doctor checkup & lab trend pack', 'Review hearing, vision & bone-health checks', 'Update family emergency & care plan notes'],
      },
    ],
    chatPrompt: 'Suggest a safe daily home physiotherapy, balance exercise, and companion support plan for a senior parent.',
  },
];

export function matchHospitalsForDepartment(dept: CareDepartment): HospitalPlace[] {
  const scored = HOSPITALS.map((h) => {
    const text = `${h.name} ${h.departments} ${h.facilities.join(' ')}`.toLowerCase();
    const score = dept.matchKeywords.reduce((s, kw) => s + (text.includes(kw.toLowerCase()) ? 1 : 0), 0);
    return { h, score };
  });
  const matched = scored.filter((x) => x.score > 0).sort((a, b) => b.score - a.score).map((x) => x.h);
  return matched.length >= 3 ? matched.slice(0, 6) : HOSPITALS.slice(0, 5);
}

export interface MembershipPlan {
  id: string;
  name: string;
  tierLabel: string;
  tagline: string;
  monthlyPrice: number;
  annualMonthlyPrice: number;
  includedHours: string;
  physioSessions: string;
  escortVisits: string;
  highlighted?: boolean;
  ctaLabel: string;
  features: string[];
  bestFor: string;
}

export const MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: 'plan_daypass',
    name: 'Flex Day Pass',
    tierLabel: 'Pay-As-You-Go',
    tagline: 'No monthly commitment — book verified hospital attenders only when needed.',
    monthlyPrice: 0,
    annualMonthlyPrice: 0,
    includedHours: '₹249 / hr',
    physioSessions: 'Add-on ₹699 / session',
    escortVisits: 'Per booking',
    ctaLabel: 'Use Free Tier',
    bestFor: 'One-off OPD visits & lab tests',
    features: [
      'Instant or scheduled bookings across 27 Chennai hospitals',
      '4-digit OTP safety check-in & live family tracking',
      'Basic ABHA report upload & manual storage',
      'Access to Hospital Dept Mind Map & AI Care Chat',
    ],
  },
  {
    id: 'plan_essential',
    name: 'Essential Care',
    tierLabel: 'Starter Pass',
    tagline: 'Monthly preventive care, medicine runs, and smooth OPD visit assistance.',
    monthlyPrice: 1499,
    annualMonthlyPrice: 1199,
    includedHours: '6 hrs / month',
    physioSessions: '10% off home physio',
    escortVisits: '1 full escort',
    ctaLabel: 'Start Essential',
    bestFor: 'Solo professionals & young families',
    features: [
      '1 hospital visit escort or diagnostic lab run included',
      'Unlimited medicine & report errand discounts (15% off)',
      'Cloud-synced ABHA & discharge summary locker',
      'Standard 4-hr care coordinator chat support',
    ],
  },
  {
    id: 'plan_family',
    name: 'Family Care Plus',
    tierLabel: 'Most Popular',
    tagline: 'Complete hospital escort, TPA insurance desk & recovery coverage for up to 4 members.',
    monthlyPrice: 3499,
    annualMonthlyPrice: 2799,
    includedHours: '16 hrs / month',
    physioSessions: '2 home physio / mo',
    escortVisits: '3 full escorts',
    highlighted: true,
    ctaLabel: 'Choose Family Plus',
    bestFor: 'Households caring for parents & kids',
    features: [
      'Covers up to 4 family members under one subscription',
      'Dedicated Cashless TPA, CMCHIS & NHCX query assistance',
      '2 guided home physiotherapy or wellness check visits',
      'Priority wheelchair & accessible cab coordination',
      'Family Caregiver live alerts & WhatsApp visit summaries',
    ],
  },
  {
    id: 'plan_senior',
    name: 'Senior Companion Club',
    tierLabel: 'Dedicated Care',
    tagline: 'Familiar recurring companion, BP/SpO2 tracking & weekly elder support.',
    monthlyPrice: 4999,
    annualMonthlyPrice: 3999,
    includedHours: '24 hrs / month',
    physioSessions: '4 balance/mobility visits',
    escortVisits: '4 visits / month',
    ctaLabel: 'Join Senior Club',
    bestFor: 'Elderly parents living independently',
    features: [
      'Consistent matched companion (same trusted helper)',
      '4 senior balance, chair-stand & joint physio visits',
      'Weekly vitals check (BP, sugar, SpO2) & pill-box refill',
      'Direct voice/summary updates to children after every visit',
    ],
  },
  {
    id: 'plan_recovery',
    name: 'Post-Op & Physio Pro',
    tierLabel: 'Rehab Intensive',
    tagline: 'Focused surgical recovery pass with intensive home physiotherapy & red-flag triage.',
    monthlyPrice: 6999,
    annualMonthlyPrice: 5599,
    includedHours: '20 hrs + Rehab',
    physioSessions: '8 home physio / mo',
    escortVisits: 'Follow-up escorts',
    ctaLabel: 'Activate Rehab Plan',
    bestFor: 'Ortho, C-section, cardiac & stroke recovery',
    features: [
      '8 structured 1-on-1 home physiotherapy sessions / month',
      '20 hrs post-surgery home assist, bathing & mobility help',
      'Active red-flag symptom escalation & 2-hr review target',
      'Reimbursement receipt packet & NHCX claim tracking desk',
    ],
  },
  {
    id: 'plan_vip_nri',
    name: 'All-Chennai VIP & NRI',
    tierLabel: 'Concierge Pass',
    tagline: '24x7 priority non-ambulance dispatch, bedside sitting & personal care manager.',
    monthlyPrice: 11999,
    annualMonthlyPrice: 9599,
    includedHours: '40 hrs / month',
    physioSessions: '6 home physio / mo',
    escortVisits: 'Unlimited priority',
    ctaLabel: 'Activate VIP Pass',
    bestFor: 'NRI families & complex chronic care',
    features: [
      '15-min urgent non-ambulance dispatch across Chennai',
      '40 hrs flexible bedside sitting, errands & home assist',
      'Personal Care Manager handling doctors, labs & insurers',
      '6 home physiotherapy sessions + equipment rental aid',
      'Monthly doctor-ready health digest PDF for overseas family',
    ],
  },
];
