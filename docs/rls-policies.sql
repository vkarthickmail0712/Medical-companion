-- PostgreSQL Row-Level Security (RLS) Policies per Role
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
