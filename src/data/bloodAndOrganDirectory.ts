export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-' | 'Bombay (Oh)';

export type DonorRegionScope = 'Chennai' | 'Tamil Nadu' | 'All India';

export interface BloodBankRecord {
  id: string;
  name: string;
  category: 'Government' | 'Indian Red Cross' | 'Charitable Trust' | 'Medical College / Hospital';
  city: string;
  district: string;
  state: string;
  regionScope: DonorRegionScope;
  address: string;
  helpline: string;
  timings: string;
  componentsAvailable: Array<'Whole Blood' | 'PRBC' | 'Platelets / SDP' | 'FFP' | 'Cryo' | 'Rare / Bombay Oh Network'>;
  eraktkoshCode: string;
  licensed24x7: boolean;
  verifiedNote: string;
}

export interface BloodDonorVolunteer {
  id: string;
  displayName: string;
  bloodGroup: BloodGroup;
  donationMode: 'Whole Blood' | 'Platelet Apheresis (SDP)' | 'Whole Blood & SDP';
  city: string;
  district: string;
  state: string;
  regionScope: DonorRegionScope;
  lastDonatedDaysAgo: number;
  availableNow: boolean;
  languages: string[];
  coordinatorChannel: string;
  verifiedBadge: boolean;
}

export type OrganOrOtherCategory =
  | 'Organ Donor Registry (NOTTO / TRANSTAN)'
  | 'Cornea / Eye Bank'
  | 'Bone Marrow & Stem Cell (HLA)'
  | 'Skin & Bone Tissue Bank'
  | 'Human Breast Milk Bank'
  | 'Whole Body Donation (Anatomical)';

export interface OrganAndOtherDonorCenter {
  id: string;
  centerName: string;
  category: OrganOrOtherCategory;
  city: string;
  state: string;
  regionScope: DonorRegionScope;
  authorityBody: string;
  pledgeItems: string[];
  helpline: string;
  officialUrl: string;
  onboardingGuidance: string;
  legalNote: string;
}

export interface CommunityDonorRegistration {
  id: string;
  track: 'blood_donor' | 'organ_pledge' | 'caregiving_volunteer';
  fullName: string;
  age: number;
  weightKg?: number;
  bloodGroup?: BloodGroup;
  donationMode?: 'Whole Blood' | 'Platelet Apheresis (SDP)' | 'Whole Blood & SDP';
  lastDonatedDate?: string;
  organPledgeItems?: string[];
  nextOfKinName?: string;
  nextOfKinRelation?: string;
  sevaSkills?: string[];
  roleBackground?: string;
  state: string;
  districtCity: string;
  languages: string[];
  availability: string;
  maskedContact: string;
  govIdLast4?: string;
  privacyConsentAccepted: boolean;
  eligibilityConfirmed: boolean;
  createdAtIso: string;
}

export const INDIAN_STATES_LIST: string[] = [
  'Tamil Nadu',
  'Delhi NCR',
  'Maharashtra',
  'Karnataka',
  'Telangana',
  'West Bengal',
  'Kerala',
  'Rajasthan',
  'Uttar Pradesh',
  'Chandigarh / Punjab',
  'Odisha',
  'Gujarat',
  'Puducherry',
];

export const ORGAN_PLEDGE_OPTIONS: string[] = [
  'Kidneys (Living / Deceased)',
  'Liver',
  'Heart',
  'Lungs',
  'Pancreas',
  'Corneas / Eyes (Eye Bank)',
  'Skin & Musculoskeletal Tissue',
  'Heart Valves',
  'Bone Marrow / Peripheral Stem Cell (HLA)',
  'Whole Body Donation (Medical Education)',
];

export const BLOOD_BANKS_DIRECTORY: BloodBankRecord[] = [
  {
    id: 'bb_rgggh_chennai',
    name: 'Rajiv Gandhi Govt General Hospital (RGGGH) Blood Bank',
    category: 'Government',
    city: 'Chennai',
    district: 'Chennai',
    state: 'Tamil Nadu',
    regionScope: 'Chennai',
    address: 'Park Town, Opposite Chennai Central, Chennai 600003',
    helpline: '044-25305000',
    timings: '24 × 7 Emergency Component Issue',
    componentsAvailable: ['Whole Blood', 'PRBC', 'Platelets / SDP', 'FFP', 'Cryo'],
    eraktkoshCode: 'TN-CHN-001',
    licensed24x7: true,
    verifiedNote: 'State nodal Govt tertiary blood center; free issue for CMCHIS / Govt inpatients.',
  },
  {
    id: 'bb_egmore_child',
    name: 'Institute of Child Health (ICH) & IOG Blood Bank',
    category: 'Government',
    city: 'Chennai',
    district: 'Chennai',
    state: 'Tamil Nadu',
    regionScope: 'Chennai',
    address: 'Halls Road, Egmore, Chennai 600008',
    helpline: '044-28191135',
    timings: '24 × 7 Pediatric & Maternity',
    componentsAvailable: ['Whole Blood', 'PRBC', 'Platelets / SDP', 'FFP'],
    eraktkoshCode: 'TN-CHN-004',
    licensed24x7: true,
    verifiedNote: 'Pediatric aliquots, Rh-negative maternal units, and exchange transfusion support.',
  },
  {
    id: 'bb_ircs_egmore',
    name: 'Indian Red Cross Society (TN State Branch) Blood Center',
    category: 'Indian Red Cross',
    city: 'Chennai',
    district: 'Chennai',
    state: 'Tamil Nadu',
    regionScope: 'Chennai',
    address: 'Red Cross Building, Montieth Road, Egmore, Chennai 600008',
    helpline: '044-28554425',
    timings: '8:00 AM – 8:00 PM (24×7 emergency tie-up)',
    componentsAvailable: ['Whole Blood', 'PRBC', 'Platelets / SDP', 'FFP', 'Rare / Bombay Oh Network'],
    eraktkoshCode: 'TN-CHN-011',
    licensed24x7: true,
    verifiedNote: 'NAT-screened components & thalassemia free replacement coordination.',
  },
  {
    id: 'bb_vhs_taramani',
    name: 'Voluntary Health Services (VHS) Rotary Blood Bank',
    category: 'Charitable Trust',
    city: 'Chennai',
    district: 'Chennai',
    state: 'Tamil Nadu',
    regionScope: 'Chennai',
    address: 'Rajiv Gandhi Salai (OMR), Taramani, Chennai 600113',
    helpline: '044-22541972',
    timings: '24 × 7 OMR / South Chennai Hub',
    componentsAvailable: ['Whole Blood', 'PRBC', 'Platelets / SDP', 'FFP', 'Cryo'],
    eraktkoshCode: 'TN-CHN-019',
    licensed24x7: true,
    verifiedNote: 'Regional NABH-accredited blood component bank serving OMR, Adyar & Guindy.',
  },
  {
    id: 'bb_apollo_greams',
    name: 'Apollo Hospitals Blood Centre (Greams Road)',
    category: 'Medical College / Hospital',
    city: 'Chennai',
    district: 'Chennai',
    state: 'Tamil Nadu',
    regionScope: 'Chennai',
    address: '21 Greams Lane, Thousand Lights, Chennai 600006',
    helpline: '044-28293333',
    timings: '24 × 7 ID-NAT Tested',
    componentsAvailable: ['Whole Blood', 'PRBC', 'Platelets / SDP', 'FFP', 'Cryo', 'Rare / Bombay Oh Network'],
    eraktkoshCode: 'TN-CHN-024',
    licensed24x7: true,
    verifiedNote: 'Single Donor Apheresis Platelets (SDP) & stem-cell apheresis unit.',
  },
  {
    id: 'bb_cmc_vellore',
    name: 'CMC Vellore Transfusion Medicine & Blood Bank',
    category: 'Medical College / Hospital',
    city: 'Vellore',
    district: 'Vellore',
    state: 'Tamil Nadu',
    regionScope: 'Tamil Nadu',
    address: 'Ida Scudder Road, Vellore, Tamil Nadu 632004',
    helpline: '0416-2282010',
    timings: '24 × 7 Apex Transfusion Center',
    componentsAvailable: ['Whole Blood', 'PRBC', 'Platelets / SDP', 'FFP', 'Cryo', 'Rare / Bombay Oh Network'],
    eraktkoshCode: 'TN-VLR-001',
    licensed24x7: true,
    verifiedNote: 'Major TN rare blood phenotype bank, bone marrow & hemophilia factor support.',
  },
  {
    id: 'bb_madurai_rajaji',
    name: 'Govt Rajaji Hospital Regional Blood Bank',
    category: 'Government',
    city: 'Madurai',
    district: 'Madurai',
    state: 'Tamil Nadu',
    regionScope: 'Tamil Nadu',
    address: 'Panagal Road, Alwarpuram, Madurai 625020',
    helpline: '0452-2532535',
    timings: '24 × 7 Southern TN Hub',
    componentsAvailable: ['Whole Blood', 'PRBC', 'Platelets / SDP', 'FFP'],
    eraktkoshCode: 'TN-MDU-001',
    licensed24x7: true,
    verifiedNote: 'Primary Govt component bank serving Madurai, Virudhunagar, Dindigul & Theni.',
  },
  {
    id: 'bb_coimbatore_gmc',
    name: 'Coimbatore Medical College Hospital (CMCH) Blood Bank',
    category: 'Government',
    city: 'Coimbatore',
    district: 'Coimbatore',
    state: 'Tamil Nadu',
    regionScope: 'Tamil Nadu',
    address: 'Trichy Road, Gopalapuram, Coimbatore 641018',
    helpline: '0422-2301393',
    timings: '24 × 7 Kongu Region Hub',
    componentsAvailable: ['Whole Blood', 'PRBC', 'Platelets / SDP', 'FFP', 'Cryo'],
    eraktkoshCode: 'TN-CBE-001',
    licensed24x7: true,
    verifiedNote: 'High-volume component separation for Coimbatore, Tiruppur & Nilgiris.',
  },
  {
    id: 'bb_trichy_mgmgh',
    name: 'KAPV Govt Medical College (MGMGH) Blood Bank',
    category: 'Government',
    city: 'Tiruchirappalli',
    district: 'Tiruchirappalli',
    state: 'Tamil Nadu',
    regionScope: 'Tamil Nadu',
    address: 'Periyamilaguparai, Trichy 620001',
    helpline: '0431-2401011',
    timings: '24 × 7 Delta Region Hub',
    componentsAvailable: ['Whole Blood', 'PRBC', 'Platelets / SDP', 'FFP'],
    eraktkoshCode: 'TN-TRY-001',
    licensed24x7: true,
    verifiedNote: 'Central Tamil Nadu emergency trauma & maternity blood bank.',
  },
  {
    id: 'bb_jipmer_puducherry',
    name: 'JIPMER Regional Blood Transfusion Center',
    category: 'Government',
    city: 'Puducherry',
    district: 'Puducherry',
    state: 'Puducherry',
    regionScope: 'All India',
    address: 'Dhanvantari Nagar, Puducherry 605006',
    helpline: '0413-2296562',
    timings: '24 × 7 Central Govt Institute',
    componentsAvailable: ['Whole Blood', 'PRBC', 'Platelets / SDP', 'FFP', 'Cryo'],
    eraktkoshCode: 'PY-PDY-001',
    licensed24x7: true,
    verifiedNote: 'Free/subsidized tertiary component issue serving Puducherry & Viluppuram/Cuddalore.',
  },
  {
    id: 'bb_aiims_delhi',
    name: 'AIIMS Main Blood Bank & CN Centre Transfusion Service',
    category: 'Government',
    city: 'New Delhi',
    district: 'New Delhi',
    state: 'Delhi NCR',
    regionScope: 'All India',
    address: 'Ansari Nagar East, New Delhi 110029',
    helpline: '011-26594438',
    timings: '24 × 7 National Apex Center',
    componentsAvailable: ['Whole Blood', 'PRBC', 'Platelets / SDP', 'FFP', 'Cryo', 'Rare / Bombay Oh Network'],
    eraktkoshCode: 'DL-NDL-001',
    licensed24x7: true,
    verifiedNote: 'National apex e-RaktKosh node with irradiated blood & irradiated apheresis kits.',
  },
  {
    id: 'bb_tata_mumbai',
    name: 'Tata Memorial Hospital (TMH) Oncology Blood Bank',
    category: 'Government',
    city: 'Mumbai',
    district: 'Mumbai',
    state: 'Maharashtra',
    regionScope: 'All India',
    address: 'Dr. E Borges Road, Parel, Mumbai 400012',
    helpline: '022-24177000',
    timings: '24 × 7 Oncology SDP Hub',
    componentsAvailable: ['PRBC', 'Platelets / SDP', 'FFP', 'Cryo', 'Rare / Bombay Oh Network'],
    eraktkoshCode: 'MH-MUM-002',
    licensed24x7: true,
    verifiedNote: 'National Bombay (Oh) phenotype collaborator & daily oncology platelet donor hub.',
  },
  {
    id: 'bb_tt_bglr',
    name: 'TTK Rotary Blood Bank (Bengaluru Medical Services Trust)',
    category: 'Charitable Trust',
    city: 'Bengaluru',
    district: 'Bengaluru Urban',
    state: 'Karnataka',
    regionScope: 'All India',
    address: 'New Thippasandra Main Road, HAL III Stage, Bengaluru 560075',
    helpline: '080-25287903',
    timings: '24 × 7 NABH Reference Center',
    componentsAvailable: ['Whole Blood', 'PRBC', 'Platelets / SDP', 'FFP', 'Cryo', 'Rare / Bombay Oh Network'],
    eraktkoshCode: 'KA-BLR-003',
    licensed24x7: true,
    verifiedNote: 'Immunohematology reference lab for rare antigens & cross-match incompatibility.',
  },
  {
    id: 'bb_nims_hyd',
    name: 'NIMS Hyderabad & Telangana Red Cross Blood Bank',
    category: 'Government',
    city: 'Hyderabad',
    district: 'Hyderabad',
    state: 'Telangana',
    regionScope: 'All India',
    address: 'Punjagutta, Hyderabad, Telangana 500082',
    helpline: '040-23489000',
    timings: '24 × 7 Tertiary Component Center',
    componentsAvailable: ['Whole Blood', 'PRBC', 'Platelets / SDP', 'FFP', 'Cryo'],
    eraktkoshCode: 'TG-HYD-001',
    licensed24x7: true,
    verifiedNote: '24×7 transplant, dengue platelet & Aarogyasri linked transfusion center.',
  },
  {
    id: 'bb_sskm_kolkata',
    name: 'Institute of Blood Transfusion Medicine (IBTM) / SSKM',
    category: 'Government',
    city: 'Kolkata',
    district: 'Kolkata',
    state: 'West Bengal',
    regionScope: 'All India',
    address: '205 NSC Bose / AJC Bose Road, Kolkata 700020',
    helpline: '033-22236242',
    timings: '24 × 7 Eastern India Nodal Bank',
    componentsAvailable: ['Whole Blood', 'PRBC', 'Platelets / SDP', 'FFP', 'Cryo'],
    eraktkoshCode: 'WB-KOL-001',
    licensed24x7: true,
    verifiedNote: 'Centralized Govt component testing & thalassemia free transfusion support.',
  },
  {
    id: 'bb_pgimer_chd',
    name: 'PGIMER Chandigarh Dept of Transfusion Medicine',
    category: 'Government',
    city: 'Chandigarh',
    district: 'Chandigarh',
    state: 'Chandigarh / Punjab',
    regionScope: 'All India',
    address: 'Sector 12, Chandigarh 160012',
    helpline: '0172-2756480',
    timings: '24 × 7 North India Apex Hub',
    componentsAvailable: ['Whole Blood', 'PRBC', 'Platelets / SDP', 'FFP', 'Cryo', 'Rare / Bombay Oh Network'],
    eraktkoshCode: 'CH-CHD-001',
    licensed24x7: true,
    verifiedNote: 'Automated donor apheresis & 100% voluntary replacement coordination.',
  },
];

export const SEEDED_BLOOD_VOLUNTEERS: BloodDonorVolunteer[] = [
  {
    id: 'bv_1',
    displayName: 'Karthikeyan M.',
    bloodGroup: 'O-',
    donationMode: 'Whole Blood & SDP',
    city: 'Chennai',
    district: 'Chennai Central',
    state: 'Tamil Nadu',
    regionScope: 'Chennai',
    lastDonatedDaysAgo: 120,
    availableNow: true,
    languages: ['Tamil', 'English'],
    coordinatorChannel: 'Relay via Desk (#MN-BV-101)',
    verifiedBadge: true,
  },
  {
    id: 'bv_2',
    displayName: 'Ananya Sundaresan',
    bloodGroup: 'A+',
    donationMode: 'Platelet Apheresis (SDP)',
    city: 'Chennai',
    district: 'Adyar / OMR',
    state: 'Tamil Nadu',
    regionScope: 'Chennai',
    lastDonatedDaysAgo: 98,
    availableNow: true,
    languages: ['Tamil', 'English', 'Hindi'],
    coordinatorChannel: 'Relay via Desk (#MN-BV-102)',
    verifiedBadge: true,
  },
  {
    id: 'bv_3',
    displayName: 'Praveen Kumar S.',
    bloodGroup: 'B-',
    donationMode: 'Whole Blood',
    city: 'Chennai',
    district: 'Anna Nagar',
    state: 'Tamil Nadu',
    regionScope: 'Chennai',
    lastDonatedDaysAgo: 145,
    availableNow: true,
    languages: ['Tamil', 'English'],
    coordinatorChannel: 'Relay via Desk (#MN-BV-103)',
    verifiedBadge: true,
  },
  {
    id: 'bv_4',
    displayName: 'Dr. Kavitha Balakrishnan',
    bloodGroup: 'AB-',
    donationMode: 'Whole Blood & SDP',
    city: 'Madurai',
    district: 'Madurai',
    state: 'Tamil Nadu',
    regionScope: 'Tamil Nadu',
    lastDonatedDaysAgo: 105,
    availableNow: true,
    languages: ['Tamil', 'English'],
    coordinatorChannel: 'Relay via Desk (#MN-BV-204)',
    verifiedBadge: true,
  },
  {
    id: 'bv_5',
    displayName: 'Senthil Nathan R.',
    bloodGroup: 'O+',
    donationMode: 'Platelet Apheresis (SDP)',
    city: 'Coimbatore',
    district: 'Coimbatore',
    state: 'Tamil Nadu',
    regionScope: 'Tamil Nadu',
    lastDonatedDaysAgo: 32,
    availableNow: true,
    languages: ['Tamil', 'English'],
    coordinatorChannel: 'Relay via Desk (#MN-BV-205)',
    verifiedBadge: true,
  },
  {
    id: 'bv_6',
    displayName: 'Mohamed Rizwan',
    bloodGroup: 'B+',
    donationMode: 'Whole Blood',
    city: 'Tiruchirappalli',
    district: 'Tiruchirappalli',
    state: 'Tamil Nadu',
    regionScope: 'Tamil Nadu',
    lastDonatedDaysAgo: 110,
    availableNow: true,
    languages: ['Tamil', 'Urdu', 'English'],
    coordinatorChannel: 'Relay via Desk (#MN-BV-206)',
    verifiedBadge: true,
  },
  {
    id: 'bv_7',
    displayName: 'Vigneshwaran T.',
    bloodGroup: 'Bombay (Oh)',
    donationMode: 'Whole Blood',
    city: 'Vellore',
    district: 'Vellore',
    state: 'Tamil Nadu',
    regionScope: 'Tamil Nadu',
    lastDonatedDaysAgo: 185,
    availableNow: true,
    languages: ['Tamil', 'English'],
    coordinatorChannel: 'Rare Registry Desk (#MN-RARE-01)',
    verifiedBadge: true,
  },
  {
    id: 'bv_8',
    displayName: 'Rohan Kulkarni',
    bloodGroup: 'A-',
    donationMode: 'Whole Blood & SDP',
    city: 'Mumbai',
    district: 'Mumbai',
    state: 'Maharashtra',
    regionScope: 'All India',
    lastDonatedDaysAgo: 132,
    availableNow: true,
    languages: ['Marathi', 'Hindi', 'English'],
    coordinatorChannel: 'Relay via Desk (#MN-BV-301)',
    verifiedBadge: true,
  },
  {
    id: 'bv_9',
    displayName: 'Meera Nair',
    bloodGroup: 'AB+',
    donationMode: 'Platelet Apheresis (SDP)',
    city: 'Kochi',
    district: 'Ernakulam',
    state: 'Kerala',
    regionScope: 'All India',
    lastDonatedDaysAgo: 60,
    availableNow: true,
    languages: ['Malayalam', 'English', 'Hindi'],
    coordinatorChannel: 'Relay via Desk (#MN-BV-302)',
    verifiedBadge: true,
  },
  {
    id: 'bv_10',
    displayName: 'Siddharth Verma',
    bloodGroup: 'O+',
    donationMode: 'Whole Blood & SDP',
    city: 'New Delhi',
    district: 'South Delhi',
    state: 'Delhi NCR',
    regionScope: 'All India',
    lastDonatedDaysAgo: 95,
    availableNow: true,
    languages: ['Hindi', 'English'],
    coordinatorChannel: 'Relay via Desk (#MN-BV-303)',
    verifiedBadge: true,
  },
  {
    id: 'bv_11',
    displayName: 'Harsha Vardhan Reddy',
    bloodGroup: 'B+',
    donationMode: 'Platelet Apheresis (SDP)',
    city: 'Hyderabad',
    district: 'Hyderabad',
    state: 'Telangana',
    regionScope: 'All India',
    lastDonatedDaysAgo: 28,
    availableNow: true,
    languages: ['Telugu', 'English', 'Hindi'],
    coordinatorChannel: 'Relay via Desk (#MN-BV-304)',
    verifiedBadge: true,
  },
  {
    id: 'bv_12',
    displayName: 'Deepika Chatterjee',
    bloodGroup: 'O-',
    donationMode: 'Whole Blood',
    city: 'Kolkata',
    district: 'Kolkata',
    state: 'West Bengal',
    regionScope: 'All India',
    lastDonatedDaysAgo: 150,
    availableNow: true,
    languages: ['Bengali', 'Hindi', 'English'],
    coordinatorChannel: 'Relay via Desk (#MN-BV-305)',
    verifiedBadge: true,
  },
];

export const ORGAN_AND_OTHER_DONOR_CENTERS: OrganAndOtherDonorCenter[] = [
  {
    id: 'org_transtan_tn',
    centerName: 'TRANSTAN — Transplant Authority of Tamil Nadu',
    category: 'Organ Donor Registry (NOTTO / TRANSTAN)',
    city: 'Chennai',
    state: 'Tamil Nadu',
    regionScope: 'Tamil Nadu',
    authorityBody: 'Govt of Tamil Nadu · THOA Nodal Authority',
    pledgeItems: ['Kidneys', 'Liver', 'Heart', 'Lungs', 'Pancreas', 'Small Bowel', 'Corneas', 'Skin'],
    helpline: '044-25305700',
    officialUrl: 'https://transtan.tn.gov.in/',
    onboardingGuidance: 'Official transparent waitlist & deceased organ allocation authority across all TN govt & private transplant centers.',
    legalNote: '100% voluntary, non-commercial under Transplantation of Human Organs & Tissues Act (THOTA).',
  },
  {
    id: 'org_notto_india',
    centerName: 'NOTTO — National Organ & Tissue Transplant Organisation',
    category: 'Organ Donor Registry (NOTTO / TRANSTAN)',
    city: 'New Delhi (Pan-India)',
    state: 'Delhi NCR',
    regionScope: 'All India',
    authorityBody: 'Ministry of Health & Family Welfare, Govt of India',
    pledgeItems: ['Form-7 National Donor Card', 'Heart', 'Kidneys', 'Liver', 'Lungs', 'Tissues'],
    helpline: '1800-11-4770 (Toll-Free 24×7)',
    officialUrl: 'https://notto.mohfw.gov.in/',
    onboardingGuidance: 'Generate official Aadhaar-linked Form-7 National Organ Donor Pledge card valid across every Indian state & SOTTO.',
    legalNote: 'Inform next-of-kin after pledging — family consent confirms bedside organ recovery.',
  },
  {
    id: 'org_sankara_eye',
    centerName: 'CU Shah Eye Bank — Sankara Nethralaya',
    category: 'Cornea / Eye Bank',
    city: 'Chennai',
    state: 'Tamil Nadu',
    regionScope: 'Chennai',
    authorityBody: 'EBAI Accredited Eye Bank',
    pledgeItems: ['Corneas / Whole Globe Retrieval', '24×7 Home Retrieval Team'],
    helpline: '044-28281919 / 1919',
    officialUrl: 'https://www.sankaranethralaya.org/',
    onboardingGuidance: 'Cornea retrieval takes place within 6 hours after passing; spectacle wearers and diabetics CAN donate eyes.',
    legalNote: 'Zero surgical cost to donor family; eye bank team visits home calmly upon call.',
  },
  {
    id: 'org_aravind_eye',
    centerName: 'Rotary Aravind International Eye Bank (Madurai & Coimbatore)',
    category: 'Cornea / Eye Bank',
    city: 'Madurai / Coimbatore',
    state: 'Tamil Nadu',
    regionScope: 'Tamil Nadu',
    authorityBody: 'Aravind Eye Care System · EBAI Hub',
    pledgeItems: ['Corneal Tissue Banking', 'District Retrieval Network'],
    helpline: '0452-4356100',
    officialUrl: 'https://aravind.org/',
    onboardingGuidance: 'Serves southern & western Tamil Nadu districts with free corneal transplants for needy patients.',
    legalNote: 'Registered under Human Organs & Tissues rules; 24-hour toll counseling.',
  },
  {
    id: 'org_datri_stem',
    centerName: 'DATRI & BMST — Blood Stem Cell / Bone Marrow Donor Registry',
    category: 'Bone Marrow & Stem Cell (HLA)',
    city: 'Chennai / Bengaluru (Pan-India)',
    state: 'Tamil Nadu',
    regionScope: 'All India',
    authorityBody: 'WMDA Accredited Indian Registry',
    pledgeItems: ['HLA Cheek-Swab Kit', 'PBSC Peripheral Stem Cell Donation', 'Leukemia / Thalassemia Match'],
    helpline: '044-24350610',
    officialUrl: 'https://datri.org/',
    onboardingGuidance: 'Adults aged 18–50 order a cheek swab; only 1 in 10,000 matches are asked to donate via outpatient apheresis.',
    legalNote: 'Voluntary, anonymous unrelated donor matching.',
  },
  {
    id: 'org_stanley_skin',
    centerName: 'Govt Stanley Skin Bank & Burn Reconstruction Center',
    category: 'Skin & Bone Tissue Bank',
    city: 'Chennai',
    state: 'Tamil Nadu',
    regionScope: 'Chennai',
    authorityBody: 'Govt Stanley Medical College',
    pledgeItems: ['Cadaver Skin Grafts (Burn Care)', 'Bone & Soft Tissue Allografts'],
    helpline: '044-25281347',
    officialUrl: 'https://www.stanleymedicalcollege.ac.in/',
    onboardingGuidance: 'Skin donation saves critical thermal burn victims from infection and fluid loss; retrieval leaves body intact.',
    legalNote: 'Approved under TRANSTAN tissue rules; strictly zero commercial exchange.',
  },
  {
    id: 'org_milk_egmore',
    centerName: 'Amma Human Milk Bank — IOG & ICH Egmore',
    category: 'Human Breast Milk Bank',
    city: 'Chennai / TN Districts',
    state: 'Tamil Nadu',
    regionScope: 'Tamil Nadu',
    authorityBody: 'NHM Tamil Nadu Maternal & NICU Network',
    pledgeItems: ['Pasteurized Donor Human Milk (PDHM)', 'NICU Preterm Nutrition'],
    helpline: '044-28191820',
    officialUrl: 'https://nhm.tn.gov.in/',
    onboardingGuidance: 'Lactating mothers with surplus milk can donate after standard viral screening to save NICU preterm babies.',
    legalNote: '100% free pasteurized distribution inside NICUs.',
  },
  {
    id: 'org_mmc_body',
    centerName: 'Madras Medical College (MMC) & AIIMS Whole Body Donation Cell',
    category: 'Whole Body Donation (Anatomical)',
    city: 'Chennai / New Delhi',
    state: 'Tamil Nadu',
    regionScope: 'All India',
    authorityBody: 'Anatomy Act State Medical Colleges',
    pledgeItems: ['Voluntary Body Pledge for Medical Research & MBBS Anatomy'],
    helpline: '044-25305301',
    officialUrl: 'https://www.mmchennai.org/',
    onboardingGuidance: 'Consent affidavit + 2 family witness signatures filed with nearest Government Medical College Anatomy Department.',
    legalNote: 'Families retain final decision honoring donor wishes.',
  },
];
