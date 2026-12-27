export interface SevaVolunteerProfile {
  id: string;
  name: string;
  roleBackground: string;
  area: string;
  languages: string[];
  availability: string;
  sevaSkills: string[];
  motivation: string;
  isCommunityJoined?: boolean;
}

export const SEVA_SKILL_OPTIONS = [
  'OP Queue & Navigation Help',
  'Wheelchair & Walking Support',
  'Reading Tamil/English/Hindi Forms',
  'Lab / Pharmacy Counter Guidance',
  'Elderly Companionship & Calm Listening',
  'Govt Scheme (CMCHIS / PM-JAY) Kiosk Aid',
];

export const SEEDED_SEVA_VOLUNTEERS: SevaVolunteerProfile[] = [
  {
    id: 'sv-1',
    name: 'Meenakshi Sundaram',
    roleBackground: 'Retired School Teacher · Community Volunteer',
    area: 'T. Nagar / Mambalam',
    languages: ['Tamil', 'English'],
    availability: 'Mon–Fri · 8 AM – 1 PM',
    sevaSkills: ['OP Queue & Navigation Help', 'Reading Tamil/English/Hindi Forms', 'Elderly Companionship & Calm Listening'],
    motivation: 'Helping senior parents visit RGGGH and nearby clinics patiently without fear or confusion.',
  },
  {
    id: 'sv-2',
    name: 'Aravindh Krishnan',
    roleBackground: 'NSS Student Lead · B.Sc Nursing Volunteer',
    area: 'Kilpauk / Anna Nagar',
    languages: ['Tamil', 'English', 'Hindi'],
    availability: 'Weekends & Tue/Thu afternoons',
    sevaSkills: ['Wheelchair & Walking Support', 'Lab / Pharmacy Counter Guidance', 'OP Queue & Navigation Help'],
    motivation: 'Inspired by Thirukkural #950—offering free hospital guidance for families unable to afford private attenders.',
  },
  {
    id: 'sv-3',
    name: 'Fathima Begum',
    roleBackground: 'Homemaker & Neighborhood Care Helper',
    area: 'Royapettah / Triplicane',
    languages: ['Tamil', 'Hindi', 'Urdu'],
    availability: 'Daily mornings · 9 AM – 12 PM',
    sevaSkills: ['Elderly Companionship & Calm Listening', 'Govt Scheme (CMCHIS / PM-JAY) Kiosk Aid', 'Reading Tamil/English/Hindi Forms'],
    motivation: 'Supporting mothers, widows, and elderly patients with calm company at government outpatient desks.',
  },
  {
    id: 'sv-4',
    name: 'Subramanian R.',
    roleBackground: 'Retired Bank Officer · Senior Advocate',
    area: 'Adyar / Guindy',
    languages: ['Tamil', 'English'],
    availability: 'Mon, Wed, Fri · 10 AM – 4 PM',
    sevaSkills: ['Govt Scheme (CMCHIS / PM-JAY) Kiosk Aid', 'Reading Tamil/English/Hindi Forms', 'OP Queue & Navigation Help'],
    motivation: 'Helping families fill CMCHIS, PM-JAY 70+, and discharge paperwork calmly at zero charge.',
  },
  {
    id: 'sv-5',
    name: 'Priya Dharshini',
    roleBackground: 'Software Engineer · Weekend Seva Volunteer',
    area: 'Velachery / OMR',
    languages: ['Tamil', 'English', 'Hindi'],
    availability: 'Sat & Sun · Full day',
    sevaSkills: ['Wheelchair & Walking Support', 'Lab / Pharmacy Counter Guidance', 'Elderly Companionship & Calm Listening'],
    motivation: 'Dedicated weekend hours to accompany solitary elders for lab tests, eye checks, and medicine pickups.',
  },
  {
    id: 'sv-6',
    name: 'Rajeshwari Natarajan',
    roleBackground: 'Retired Govt Staff Nurse · Seva Mentor',
    area: 'Chromepet / Tambaram',
    languages: ['Tamil', 'English'],
    availability: 'Tue, Thu, Sat · 8 AM – 2 PM',
    sevaSkills: ['Elderly Companionship & Calm Listening', 'Reading Tamil/English/Hindi Forms', 'Lab / Pharmacy Counter Guidance'],
    motivation: 'Sharing calm hospital orientation and emotional reassurance for first-time admitted families at no cost.',
  },
];
