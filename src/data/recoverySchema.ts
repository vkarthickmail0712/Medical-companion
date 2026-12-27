// Reference PostgreSQL / Prisma Relational Schema & Supabase RLS Policy Blueprint
// Covers all 15 tables requested across Patient, Caregiver, Hospital Submitter,
// Insurance/TPA Adjudicator, and Super Admin roles aligned with ABDM/ABHA & NHCX.

export const PRISMA_SCHEMA_BLUEPRINT = `// prisma/schema.prisma — Post-Treatment Recovery & NHCX Claims Platform
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum UserRole {
  patient
  caregiver
  hospital_doctor
  hospital_tpa
  insurer_adjudicator
  super_admin
}

enum PreferredLang {
  en
  ta
  hi
}

enum OrgType {
  hospital
  insurer
  tpa
}

enum CareType {
  surgical_daycare
  inpatient_surgical
  acute_infectious
  chronic_care
}

enum ReviewStatus {
  draft
  clinically_reviewed
  published
}

enum MilestoneCategory {
  medication
  wound_hygiene
  diet
  mobility
  comfort
  followup_lab
}

enum CaseStatus {
  active
  recovering
  resolved
  escalated
}

enum ClaimType {
  cashless_preauth
  interim_enhancement
  discharge_final
  reimbursement
}

enum ClaimStatus {
  preauth_submitted
  query_raised
  approved
  partial_approved
  discharge_filed
  settled
  rejected
}

model User {
  id            String        @id @default(cuid())
  fullName      String        @map("full_name")
  phone         String        @unique
  email         String?       @unique
  role          UserRole
  abhaNumber    String?       @map("abha_number")
  preferredLang PreferredLang @default(en) @map("preferred_lang")
  createdAt     DateTime      @default(now()) @map("created_at")

  patientCases   PatientCase[]   @relation("PatientCases")
  doctorCases    PatientCase[]   @relation("DoctorCases")
  caregiverLinks CaregiverLink[]
  taskLogs       DailyTaskLog[]
  auditActions   ConsentAuditLog[] @relation("AuditActor")
  auditSubjects  ConsentAuditLog[] @relation("AuditSubject")

  @@map("users")
}

model Organization {
  id         String   @id @default(cuid())
  name       String
  orgType    OrgType  @map("org_type")
  registryId String   @unique @map("registry_id") // HFR or IRDAI ID
  verified   Boolean  @default(false)
  slaConfig  Json     @map("sla_config")

  hospitalCases  PatientCase[]
  hospitalClaims InsuranceClaim[] @relation("HospitalClaims")
  insurerClaims  InsuranceClaim[] @relation("InsurerClaims")

  @@map("organizations")
}

model ClinicalProtocol {
  id                   String       @id @default(cuid())
  slug                 String       @unique
  title                String
  icd10Code            String       @map("icd10_code")
  specialty            String
  careType             CareType     @map("care_type")
  recoveryDurationDays Int          @map("recovery_duration_days")
  version              String       @default("1.0")
  reviewStatus         ReviewStatus @default(draft) @map("review_status")
  overview             String
  dietRules            Json         @map("diet_rules")
  activityRestrictions Json         @map("activity_restrictions")
  redFlags             Json         @map("red_flags")
  referenceLinks       Json         @map("reference_links")
  updatedAt            DateTime     @updatedAt @map("updated_at")

  milestones ProtocolMilestone[]
  cases      PatientCase[]

  @@map("clinical_protocols")
}

model ProtocolMilestone {
  id             String            @id @default(cuid())
  protocolId     String            @map("protocol_id")
  dayOffsetStart Int               @map("day_offset_start")
  dayOffsetEnd   Int               @map("day_offset_end")
  hourOffset     Int?              @map("hour_offset")
  category       MilestoneCategory
  title          String
  instruction    String
  isCritical     Boolean           @default(false) @map("is_critical")

  protocol ClinicalProtocol @relation(fields: [protocolId], references: [id], onDelete: Cascade)
  logs     DailyTaskLog[]

  @@map("protocol_milestones")
}

model PatientCase {
  id                  String     @id @default(cuid())
  patientId           String     @map("patient_id")
  hospitalId          String?    @map("hospital_id")
  doctorId            String?    @map("doctor_id")
  protocolId          String     @map("protocol_id")
  uhid                String?
  diagnosisText       String     @map("diagnosis_text")
  procedureSubtype    String?    @map("procedure_subtype")
  procedureTimestamp  DateTime   @map("procedure_timestamp")
  dischargeSummaryUrl String?    @map("discharge_summary_url")
  status              CaseStatus @default(active)
  customInstructions  Json       @map("custom_instructions")
  careTeamPhone       String     @map("care_team_phone")
  nextFollowupDate    DateTime?  @map("next_followup_date")

  patient     User             @relation("PatientCases", fields: [patientId], references: [id])
  doctor      User?            @relation("DoctorCases", fields: [doctorId], references: [id])
  hospital    Organization?    @relation(fields: [hospitalId], references: [id])
  protocol    ClinicalProtocol @relation(fields: [protocolId], references: [id])
  caregivers  CaregiverLink[]
  medications CaseMedication[]
  taskLogs    DailyTaskLog[]
  symptomLogs SymptomLog[]
  messages    CareMessage[]
  claims      InsuranceClaim[]
  expenses    OutOfPocketExpense[]

  @@map("patient_cases")
}

model CaregiverLink {
  id               String   @id @default(cuid())
  caseId           String   @map("case_id")
  caregiverUserId  String   @map("caregiver_user_id")
  permissions      String   // read_only | read_and_reminders
  consentGrantedAt DateTime @default(now()) @map("consent_granted_at")

  patientCase PatientCase @relation(fields: [caseId], references: [id], onDelete: Cascade)
  caregiver   User        @relation(fields: [caregiverUserId], references: [id])

  @@map("caregiver_links")
}

model CaseMedication {
  id             String @id @default(cuid())
  caseId         String @map("case_id")
  drugName       String @map("drug_name")
  dosage         String
  frequencyLabel String @map("frequency_label")
  scheduledTimes Json   @map("scheduled_times")
  startDay       Int    @map("start_day")
  endDay         Int    @map("end_day")
  notes          String?

  patientCase PatientCase    @relation(fields: [caseId], references: [id], onDelete: Cascade)
  logs        DailyTaskLog[]

  @@map("case_medications")
}

model DailyTaskLog {
  id             String    @id @default(cuid())
  caseId         String    @map("case_id")
  milestoneId    String?   @map("milestone_id")
  medicationId   String?   @map("medication_id")
  logDate        DateTime  @map("log_date")
  completed      Boolean   @default(false)
  completedAt    DateTime? @map("completed_at")
  loggedByUserId String    @map("logged_by_user_id")

  patientCase PatientCase        @relation(fields: [caseId], references: [id], onDelete: Cascade)
  milestone   ProtocolMilestone? @relation(fields: [milestoneId], references: [id])
  medication  CaseMedication?    @relation(fields: [medicationId], references: [id])
  loggedBy    User               @relation(fields: [loggedByUserId], references: [id])

  @@map("daily_task_logs")
}

model SymptomLog {
  id               String   @id @default(cuid())
  caseId           String   @map("case_id")
  loggedAt         DateTime @default(now()) @map("logged_at")
  painScore        Int      @map("pain_score")
  temperatureF     Decimal  @map("temperature_f")
  swellingStatus   String   @map("swelling_status")
  bleedingOrOozing String   @map("bleeding_or_oozing")
  bpSystolic       Int?     @map("bp_systolic")
  bpDiastolic      Int?     @map("bp_diastolic")
  bloodSugar       Int?     @map("blood_sugar")
  notes            String?
  woundPhotoUrl    String?  @map("wound_photo_url")
  triggeredRedFlag Boolean  @default(false) @map("triggered_red_flag")

  patientCase PatientCase @relation(fields: [caseId], references: [id], onDelete: Cascade)

  @@map("symptom_logs")
}

model CareMessage {
  id            String    @id @default(cuid())
  caseId        String    @map("case_id")
  senderId      String    @map("sender_id")
  senderRole    String    @map("sender_role")
  body          String
  attachmentUrl String?   @map("attachment_url")
  slaDueAt      DateTime? @map("sla_due_at")
  resolvedAt    DateTime? @map("resolved_at")
  createdAt     DateTime  @default(now()) @map("created_at")

  patientCase PatientCase @relation(fields: [caseId], references: [id], onDelete: Cascade)

  @@map("care_messages")
}

model InsuranceClaim {
  id             String      @id @default(cuid())
  caseId         String      @map("case_id")
  hospitalId     String      @map("hospital_id")
  insurerId      String      @map("insurer_id")
  claimType      ClaimType   @map("claim_type")
  policyNumber   String      @map("policy_number")
  claimStatus    ClaimStatus @default(preauth_submitted) @map("claim_status")
  claimedAmount  Decimal     @map("claimed_amount")
  approvedAmount Decimal     @default(0) @map("approved_amount")
  deductedAmount Decimal     @default(0) @map("deducted_amount")
  slaDueAt       DateTime    @map("sla_due_at")
  fhirPayload    Json        @map("fhir_payload")
  createdAt      DateTime    @default(now()) @map("created_at")
  updatedAt      DateTime    @updatedAt @map("updated_at")

  patientCase PatientCase     @relation(fields: [caseId], references: [id])
  hospital    Organization    @relation("HospitalClaims", fields: [hospitalId], references: [id])
  insurer     Organization    @relation("InsurerClaims", fields: [insurerId], references: [id])
  lineItems   ClaimLineItem[]
  queries     ClaimQuery[]

  @@map("insurance_claims")
}

model ClaimLineItem {
  id              String  @id @default(cuid())
  claimId         String  @map("claim_id")
  category        String
  description     String
  billedAmount    Decimal @map("billed_amount")
  approvedAmount  Decimal @default(0) @map("approved_amount")
  deductionReason String? @map("deduction_reason")
  policyClauseRef String? @map("policy_clause_ref")

  claim InsuranceClaim @relation(fields: [claimId], references: [id], onDelete: Cascade)

  @@map("claim_line_items")
}

model ClaimQuery {
  id                    String    @id @default(cuid())
  claimId               String    @map("claim_id")
  raisedById            String    @map("raised_by_id")
  queryText             String    @map("query_text")
  requiredDocType       String    @map("required_doc_type")
  status                String    @default("open")
  responseText          String?   @map("response_text")
  responseAttachmentUrl String?   @map("response_attachment_url")
  createdAt             DateTime  @default(now()) @map("created_at")
  respondedAt           DateTime? @map("responded_at")

  claim InsuranceClaim @relation(fields: [claimId], references: [id], onDelete: Cascade)

  @@map("claim_queries")
}

model OutOfPocketExpense {
  id                       String   @id @default(cuid())
  caseId                   String   @map("case_id")
  expenseDate              DateTime @map("expense_date")
  vendorName               String   @map("vendor_name")
  category                 String   // pharmacy | lab | consult | supplies
  amount                   Decimal
  receiptUrl               String?  @map("receipt_url")
  eligibleForReimbursement Boolean  @default(true) @map("eligible_for_reimbursement")

  patientCase PatientCase @relation(fields: [caseId], references: [id], onDelete: Cascade)

  @@map("out_of_pocket_expenses")
}

model ConsentAuditLog {
  id               String   @id @default(cuid())
  actorUserId      String   @map("actor_user_id")
  subjectPatientId String   @map("subject_patient_id")
  resourceType     String   @map("resource_type")
  resourceId       String   @map("resource_id")
  action           String   // view | create | update | export | share
  consentPurpose   String   @map("consent_purpose")
  ipMeta           String?  @map("ip_meta")
  createdAt        DateTime @default(now()) @map("created_at")

  actor   User @relation("AuditActor", fields: [actorUserId], references: [id])
  subject User @relation("AuditSubject", fields: [subjectPatientId], references: [id])

  @@map("consent_audit_logs")
}
`;

export const SUPABASE_RLS_SQL = `-- PostgreSQL Row-Level Security (RLS) Policies per Role
ALTER TABLE patient_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE symptom_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE insurance_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE consent_audit_logs ENABLE ROW LEVEL SECURITY;

-- Patients & Linked Caregivers can view their own recovery case
CREATE POLICY "case_select_patient_or_caregiver"
ON patient_cases FOR SELECT
USING (
  patient_id = auth.uid()
  OR EXISTS (
    SELECT 1 FROM caregiver_links cl
    WHERE cl.case_id = patient_cases.id
      AND cl.caregiver_user_id = auth.uid()
  )
  OR hospital_id = (auth.jwt() ->> 'org_id')
  OR (auth.jwt() ->> 'role') = 'super_admin'
);

-- Private wound photos & symptom logs strictly scoped to patient, care team & admins
CREATE POLICY "symptom_select_authorized"
ON symptom_logs FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM patient_cases pc
    WHERE pc.id = symptom_logs.case_id
      AND (
        pc.patient_id = auth.uid()
        OR pc.hospital_id = (auth.jwt() ->> 'org_id')
        OR (auth.jwt() ->> 'role') = 'super_admin'
      )
  )
);

-- NHCX Claims visible to Patient, Submitting Hospital, Assigned Insurer/TPA & Super Admin
CREATE POLICY "claims_select_parties"
ON insurance_claims FOR SELECT
USING (
  hospital_id = (auth.jwt() ->> 'org_id')
  OR insurer_id = (auth.jwt() ->> 'org_id')
  OR EXISTS (
    SELECT 1 FROM patient_cases pc
    WHERE pc.id = insurance_claims.case_id AND pc.patient_id = auth.uid()
  )
  OR (auth.jwt() ->> 'role') = 'super_admin'
);

-- DPDP Audit Logs are append-only; readable only by Super Admin & data principal
CREATE POLICY "audit_insert_any_auth"
ON consent_audit_logs FOR INSERT
WITH CHECK (actor_user_id = auth.uid());

CREATE POLICY "audit_select_admin_or_subject"
ON consent_audit_logs FOR SELECT
USING (
  subject_patient_id = auth.uid()
  OR (auth.jwt() ->> 'role') = 'super_admin'
);
`;
