export type RoleView = 'patient' | 'companion' | 'admin';

export type ServiceType =
  | 'hospital_escort'
  | 'family_sitter'
  | 'diagnostic_aid'
  | 'insurance_desk'
  | 'pharmacy_errands'
  | 'home_care'
  | 'urgent_assist';

export type BookingMode = 'now' | 'scheduled';
export type DurationType = 'hourly' | 'daily' | 'weekly' | 'custom';
export type PaymentMethod = 'upi' | 'card' | 'wallet' | 'cash';
export type BookingStatus =
  | 'requested'
  | 'assigned'
  | 'en_route'
  | 'arrived'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface CompanionProfile {
  id: string;
  name: string;
  roleTitle: string;
  avatarUrl: string;
  rating: number;
  totalVisits: number;
  yearsExperience: number;
  languages: string[];
  certifications: string[];
  specialties: ServiceType[];
  hourlyRate: number;
  dailyRate: number;
  weeklyRate: number;
  lat: number;
  lng: number;
  mapX: number; // normalized 0..100 for interactive city map
  mapY: number; // normalized 0..100
  area: string;
  available: boolean;
  kycVerified: boolean;
  isPublic: boolean;
  badgeNumber: string;
  etaMinutes: number;
  distanceKm: number;
  providerUid?: string;
}

export type HospitalCategory = 'private' | 'government' | 'specialty' | 'trust';
export type HospitalZone = 'Central' | 'South' | 'West' | 'North' | 'OMR / GST';

export interface HospitalPlace {
  id: string;
  name: string;
  area: string;
  zone: HospitalZone;
  category: HospitalCategory;
  address: string;
  pincode: string;
  lat: number;
  lng: number;
  mapX: number;
  mapY: number;
  departments: string;
  facilities: string[];
  attenderSupport: string[];
  featuredOnMap?: boolean;
}

export interface SupportiveFacility {
  id: string;
  title: string;
  summary: string;
  category: 'Navigation' | 'Diagnostics' | 'Insurance' | 'Mobility' | 'Care';
  addonId?: string;
}

export interface ServiceOption {
  id: ServiceType;
  title: string;
  shortLabel: string;
  summary: string;
  baseHourly: number;
  baseDaily: number;
  baseWeekly: number;
  highlights: string[];
}

export interface AddonOption {
  id: string;
  label: string;
  detail: string;
  price: number;
}

export interface MilestoneOption {
  id: string;
  label: string;
  description: string;
}

export interface PatientProfile {
  ownerId: string;
  displayName: string;
  phone: string;
  age: number;
  bloodGroup: string;
  allergies: string;
  mobilityNeeds: string;
  preferredHospital: string;
  homeAddress: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
}

export interface BookingRecord {
  id: string;
  patientUid: string;
  patientName: string;
  companionId: string;
  companionName: string;
  companionProviderUid?: string;
  serviceType: ServiceType;
  bookingMode: BookingMode;
  durationType: DurationType;
  durationValue: number;
  scheduledDate?: string;
  scheduledSlot?: string;
  pickupAddress: string;
  hospitalName: string;
  pickupLat: number;
  pickupLng: number;
  hospitalLat: number;
  hospitalLng: number;
  addons: string[];
  notes: string;
  mobilityNeed: string;
  paymentMethod: PaymentMethod;
  paymentStatus: 'pending' | 'paid';
  baseFare: number;
  addonsFare: number;
  discount: number;
  totalFare: number;
  startOtp: string;
  endOtp: string;
  status: BookingStatus;
  milestones: string[];
  vitalsBp?: string;
  vitalsTemp?: string;
  vitalsSpo2?: string;
  vitalsPulse?: string;
  doctorNotes?: string;
  prescriptionSummary?: string;
  rating?: number;
  reviewNote?: string;
  shareCode: string;
  etaMinutes: number;
  distanceKm: number;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ChatMessage {
  id: string;
  senderUid: string;
  senderName: string;
  senderRole: 'patient' | 'companion' | 'admin';
  text: string;
  createdAtMs: number;
}

export interface SosAlertRecord {
  id: string;
  bookingId?: string;
  patientUid: string;
  patientName: string;
  companionName?: string;
  locationLabel: string;
  lat: number;
  lng: number;
  emergencyContactPhone?: string;
  message?: string;
  status: 'active' | 'acknowledged' | 'resolved';
  createdAtMs: number;
  updatedAtMs: number;
}

export type HealthReportType =
  | 'blood_test'
  | 'xray_imaging'
  | 'urine_test'
  | 'prescription'
  | 'discharge_summary'
  | 'health_check';

export type ReportSourceSystem =
  | 'ABHA / ABDM'
  | 'CMCHIS (State)'
  | 'PM-JAY (Central)'
  | 'Hospital Direct';

export interface ReportMetric {
  name: string;
  value: string;
  unit: string;
  referenceRange: string;
  flag: 'normal' | 'high' | 'low' | 'review';
}

export interface HealthRecord {
  id: string;
  ownerId: string;
  reportTitle: string;
  reportType: HealthReportType;
  sourceSystem: ReportSourceSystem;
  facilityName: string;
  patientName: string;
  reportDate: string;
  summary: string;
  recommendedFollowUp: string;
  abhaNumberRef: string;
  metrics: ReportMetric[];
  consentSharedWithCompanion: boolean;
  fileName: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface AbhaIdentity {
  abhaNumber: string;
  abhaAddress: string;
  cmchisCardId: string;
  pmjayId: string;
  cghsOrEchsId: string;
  consentToShare: boolean;
  lastSyncedLabel: string;
}

export interface InsuranceKycRecord {
  ownerId: string;
  insurerName: string;
  schemeType: 'Private Cashless' | 'CMCHIS (State)' | 'PM-JAY (Central)' | 'CGHS / ECHS' | 'Reimbursement';
  policyNumber: string;
  sumInsured: string;
  tpaName: string;
  agentName: string;
  agentId: string;
  agentPhone: string;
  aadhaarLast4: string;
  maskedPan: string;
  docsChecklist: string[];
  kycStatus: 'pending_check' | 'ready_for_tpa' | 'verified_by_desk' | 'action_needed';
  checkNote: string;
  updatedAtMs: number;
}

// ============================================================================
// Post-Treatment Recovery & NHCX Claims Platform Types (ABDM / ABHA-aligned)
// ============================================================================

export type PlatformPersona =
  | 'patient'
  | 'attender'
  | 'companion'
  | 'hospital_submitter'
  | 'insurance_tpa'
  | 'business_owner'
  | 'super_admin';

export type EnterpriseRole =
  | 'hospital_submitter'
  | 'insurance_tpa'
  | 'business_owner'
  | 'super_admin';

export type EnterpriseModuleId =
  | 'triage_discharges'
  | 'dispatch_ops'
  | 'claims_nhcx'
  | 'protocol_cms'
  | 'analytics_audit';

export type RecoveryRole =
  | 'patient'
  | 'caregiver'
  | 'hospital_submitter'
  | 'insurance_tpa'
  | 'business_owner'
  | 'super_admin';

export type PreferredLang = 'en' | 'ta' | 'hi';

export type ProtocolCareType =
  | 'surgical_daycare'
  | 'inpatient_surgical'
  | 'acute_infectious'
  | 'chronic_care';

export type ProtocolReviewStatus = 'draft' | 'clinically_reviewed' | 'published';

export type MilestoneCategory =
  | 'medication'
  | 'wound_hygiene'
  | 'diet'
  | 'mobility'
  | 'comfort'
  | 'followup_lab';

export interface RedFlagRule {
  id: string;
  symptom: string;
  severity: 'urgent' | 'emergency';
  actionPrompt: string;
  matchKey?: 'active_bleeding' | 'pus' | 'fever' | 'worsening_swelling' | 'high_pain' | 'sugar_extreme';
}

export interface ReferenceLink {
  sourceName: string;
  label: string;
  url: string;
}

export interface ProtocolMilestone {
  id: string;
  dayOffsetStart: number;
  dayOffsetEnd: number;
  hourOffset?: number | null;
  category: MilestoneCategory;
  title: string;
  instruction: string;
  isCritical: boolean;
}

export interface ProtocolMedicationTemplate {
  drugName: string;
  dosage: string;
  frequencyLabel: string;
  scheduledTimes: string[];
  startDay: number;
  endDay: number;
  notes: string;
}

export interface ClinicalProtocol {
  id: string;
  slug: string;
  title: string;
  icd10Code: string;
  specialty: string;
  careType: ProtocolCareType;
  recoveryDurationDays: number;
  version: string;
  reviewStatus: ProtocolReviewStatus;
  overview: string;
  subtypes: string[];
  subtypeNotes: Record<string, string>;
  medicationClasses: string[];
  defaultMedications: ProtocolMedicationTemplate[];
  dietRules: string[];
  activityRestrictions: string[];
  comfortTips: string[];
  faqs: Array<{ q: string; a: string }>;
  redFlags: RedFlagRule[];
  referenceLinks: ReferenceLink[];
  milestones: ProtocolMilestone[];
  requiresBpSugar: boolean;
  updatedAtMs: number;
}

export interface RecoveryOrganization {
  id: string;
  name: string;
  orgType: 'hospital' | 'insurer' | 'tpa';
  registryId: string; // HFR / IRDAI ID (preview)
  hprLeadDoctor?: string;
  verified: boolean;
  slaConfig: {
    preauthSlaMins: number;
    dischargeSlaMins: number;
    followupSlaHours: number;
  };
}

export interface RecoveryDemoUser {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  role: RecoveryRole;
  abhaNumber?: string;
  preferredLang: PreferredLang;
}

export interface CaseMedication {
  id: string;
  drugName: string;
  dosage: string;
  frequencyLabel: string;
  scheduledTimes: string[];
  startDay: number;
  endDay: number;
  notes: string;
}

export interface CaregiverLink {
  id: string;
  caregiverName: string;
  contact: string;
  permissions: 'read_only' | 'read_and_reminders';
  consentGrantedAtMs: number;
}

export type RecoveryCaseStatus = 'active' | 'recovering' | 'resolved' | 'escalated';

export interface PatientRecoveryCase {
  id: string;
  ownerId: string;
  patientName: string;
  patientPhone: string;
  abhaNumber: string;
  hospitalId: string;
  hospitalName: string;
  doctorName: string;
  protocolId: string;
  frozenProtocolVersion?: string;
  uhid: string;
  diagnosisText: string;
  procedureSubtype?: string;
  procedureTimestampMs: number;
  dischargeSummaryName?: string;
  status: RecoveryCaseStatus;
  escalationReason?: string;
  customInstructions: string[];
  careTeamPhone: string;
  nextFollowupDate: string;
  medications: CaseMedication[];
  caregivers: CaregiverLink[];
  updatedAtMs: number;
}

export interface DailyTaskLog {
  id: string;
  caseId: string;
  taskKey: string; // milestone:<id> or med:<id>:<time>
  logDate: string; // YYYY-MM-DD
  completed: boolean;
  completedAtMs?: number;
  loggedByRole: RecoveryRole;
  loggedByName?: string;
}

export type SwellingStatus = 'none' | 'mild' | 'moderate' | 'worsening';
export type BleedingStatus = 'none' | 'clear_pink' | 'active_bleeding' | 'pus';

export interface SymptomLog {
  id: string;
  caseId: string;
  loggedAtMs: number;
  painScore: number; // 1-10
  temperatureF: number;
  swellingStatus: SwellingStatus;
  bleedingOrOozing: BleedingStatus;
  bpSystolic?: number;
  bpDiastolic?: number;
  bloodSugar?: number;
  notes: string;
  woundPhotoDataUrl?: string;
  woundPhotoLabel?: string;
  triggeredRedFlag: boolean;
  redFlagSummary?: string;
}

export interface CareMessage {
  id: string;
  caseId: string;
  senderName: string;
  senderRole: RecoveryRole;
  body: string;
  attachmentName?: string;
  slaDueAtMs?: number;
  resolvedAtMs?: number;
  createdAtMs: number;
}

export type NhcxClaimType =
  | 'cashless_preauth'
  | 'interim_enhancement'
  | 'discharge_final'
  | 'reimbursement';

export type NhcxClaimStatus =
  | 'preauth_submitted'
  | 'query_raised'
  | 'approved'
  | 'partial_approved'
  | 'discharge_filed'
  | 'settled'
  | 'rejected';

export interface ClaimLineItem {
  id: string;
  category: string;
  description: string;
  billedAmount: number;
  approvedAmount: number;
  deductionReason: string;
  policyClauseRef: string;
}

export interface ClaimQuery {
  id: string;
  claimId: string;
  raisedByName: string;
  raisedByRole: RecoveryRole;
  queryText: string;
  requiredDocType: string;
  status: 'open' | 'responded' | 'closed';
  responseText?: string;
  responseAttachmentName?: string;
  createdAtMs: number;
  respondedAtMs?: number;
}

export interface InsuranceClaim {
  id: string;
  caseId: string;
  patientName: string;
  abhaNumber: string;
  hospitalId: string;
  hospitalName: string;
  hospitalHfrId: string;
  insurerId: string;
  insurerName: string;
  icd10Code: string;
  diagnosisText: string;
  claimType: NhcxClaimType;
  policyNumber: string;
  claimStatus: NhcxClaimStatus;
  claimedAmount: number;
  approvedAmount: number;
  deductedAmount: number;
  slaDueAtMs: number;
  lineItems: ClaimLineItem[];
  queries: ClaimQuery[];
  notes?: string;
  version?: number;
  asyncAckStatus?: '202_accepted_queued' | 'acknowledged';
  utrNumber?: string;
  settledAtMs?: number;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface OutOfPocketExpense {
  id: string;
  caseId: string;
  expenseDate: string;
  vendorName: string;
  category: 'pharmacy' | 'lab' | 'consult' | 'supplies';
  amount: number;
  receiptName: string;
  eligibleForReimbursement: boolean;
}

export interface ConsentAuditLog {
  id: string;
  actorName: string;
  actorRole: RecoveryRole;
  subjectPatientName: string;
  resourceType: 'patient_case' | 'wound_photo' | 'insurance_claim' | 'protocol' | 'discharge_summary' | 'expense_packet';
  resourceId: string;
  action: 'view' | 'create' | 'update' | 'export' | 'share';
  consentPurpose: string;
  createdAtMs: number;
}

export interface RecoveryNotification {
  id: string;
  category: 'medication' | 'red_flag' | 'claim';
  channel: 'push' | 'sms' | 'whatsapp';
  title: string;
  body: string;
  read: boolean;
  createdAtMs: number;
}

