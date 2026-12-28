import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bell,
  BookOpen,
  Building2,
  HeartPulse,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_CARE_MESSAGES,
  INITIAL_CLAIMS,
  INITIAL_EXPENSES,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORGANIZATIONS,
  INITIAL_PROTOCOLS,
  INITIAL_RECOVERY_CASES,
  INITIAL_SYMPTOM_LOGS,
  RECOVERY_DEMO_USERS,
} from '../../data/recoveryProtocols';
import { computeClaimTotalsPaise, dispatchNotificationLog, evaluateRedFlags } from '../../lib/recoveryEngine';
import type {
  CareMessage,
  ClaimLineItem,
  ClinicalProtocol,
  ConsentAuditLog,
  DailyTaskLog,
  InsuranceClaim,
  OutOfPocketExpense,
  PatientRecoveryCase,
  PreferredLang,
  ProtocolReviewStatus,
  RecoveryNotification,
  RecoveryOrganization,
  RecoveryRole,
  SymptomLog,
} from '../../types';
import type { RecoveryPlatformController } from '../../hooks/useRecoveryPlatformState';
import { AdminGovernancePortal } from './AdminGovernancePortal';
import { HospitalPortal } from './HospitalPortal';
import { InsurerPortal } from './InsurerPortal';
import { PatientRecoveryPortal, type PatientSubView } from './PatientRecoveryPortal';

const STORAGE_KEY = 'manithaneeyam_recovery_platform_v1';

interface PersistedRecoveryState {
  protocols: ClinicalProtocol[];
  organizations: RecoveryOrganization[];
  cases: PatientRecoveryCase[];
  taskLogs: DailyTaskLog[];
  symptomLogs: SymptomLog[];
  messages: CareMessage[];
  claims: InsuranceClaim[];
  expenses: OutOfPocketExpense[];
  auditLogs: ConsentAuditLog[];
  notifications: RecoveryNotification[];
}

function loadInitialState(): PersistedRecoveryState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedRecoveryState>;
      if (Array.isArray(parsed.protocols) && parsed.protocols.length >= 5) {
        return {
          protocols: parsed.protocols,
          organizations: parsed.organizations || INITIAL_ORGANIZATIONS,
          cases: parsed.cases || INITIAL_RECOVERY_CASES,
          taskLogs: parsed.taskLogs || [],
          symptomLogs: parsed.symptomLogs || INITIAL_SYMPTOM_LOGS,
          messages: parsed.messages || INITIAL_CARE_MESSAGES,
          claims: parsed.claims || INITIAL_CLAIMS,
          expenses: parsed.expenses || INITIAL_EXPENSES,
          auditLogs: parsed.auditLogs || INITIAL_AUDIT_LOGS,
          notifications: parsed.notifications || INITIAL_NOTIFICATIONS,
        };
      }
    }
  } catch {
    // fallback to seed
  }
  return {
    protocols: INITIAL_PROTOCOLS,
    organizations: INITIAL_ORGANIZATIONS,
    cases: INITIAL_RECOVERY_CASES,
    taskLogs: [],
    symptomLogs: INITIAL_SYMPTOM_LOGS,
    messages: INITIAL_CARE_MESSAGES,
    claims: INITIAL_CLAIMS,
    expenses: INITIAL_EXPENSES,
    auditLogs: INITIAL_AUDIT_LOGS,
    notifications: INITIAL_NOTIFICATIONS,
  };
}

interface RecoveryHubProps {
  initialRole?: RecoveryRole;
  initialPatientSubView?: PatientSubView;
  onPatientSubViewChange?: (sub: PatientSubView) => void;
  hideRoleSwitcher?: boolean;
  externalController?: RecoveryPlatformController;
  abhaNumberDefault: string;
  patientNameDefault: string;
  isSignedIn: boolean;
  onSyncCaseRemote?: (c: PatientRecoveryCase) => void;
  onSyncClaimRemote?: (cl: InsuranceClaim) => void;
  onBookTeleconsult: () => void;
  onFindEr: () => void;
  onOpenHospitalGuide?: () => void;
  onNotify: (msg: string, tone?: 'ok' | 'alert') => void;
}

const ROLE_OPTIONS: Array<{ id: RecoveryRole; label: string; Icon: typeof HeartPulse }> = [
  { id: 'patient', label: 'Patient', Icon: HeartPulse },
  { id: 'caregiver', label: 'Caregiver', Icon: Users },
  { id: 'hospital_submitter', label: 'Hospital', Icon: Building2 },
  { id: 'insurance_tpa', label: 'Insurance TPA', Icon: ShieldCheck },
  { id: 'super_admin', label: 'Admin', Icon: UserCheck },
];

export function RecoveryHub({
  initialRole,
  initialPatientSubView,
  onPatientSubViewChange,
  hideRoleSwitcher = false,
  externalController,
  abhaNumberDefault,
  patientNameDefault,
  isSignedIn,
  onSyncCaseRemote,
  onSyncClaimRemote,
  onBookTeleconsult,
  onFindEr,
  onOpenHospitalGuide,
  onNotify,
}: RecoveryHubProps) {
  const demoRolesEnabled = !import.meta.env.PROD || import.meta.env.VITE_ENABLE_DEMO_ROLES === 'true';
  const [internalState, setInternalState] = useState<PersistedRecoveryState>(loadInitialState);
  const [role, setRole] = useState<RecoveryRole>(initialRole || 'patient');
  const [lang, setLang] = useState<PreferredLang>('en');
  const [internalCaseId, setInternalCaseId] = useState<string>(() => internalState.cases[0]?.id || '');
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState<'all' | RecoveryNotification['category']>('all');

  const state = externalController ? externalController.state : internalState;
  const setState = setInternalState;
  const activeCaseId = externalController ? externalController.activeCaseId : internalCaseId;
  const setActiveCaseId = externalController ? externalController.setActiveCaseId : setInternalCaseId;

  useEffect(() => {
    if (initialRole) {
      setRole(initialRole);
    }
  }, [initialRole]);

  // Persist locally so refresh keeps every demo interaction intact across roles
  useEffect(() => {
    if (externalController) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors from large photos
    }
  }, [state, externalController]);

  const activeCase = useMemo(
    () => state.cases.find((c) => c.id === activeCaseId) || state.cases[0] || null,
    [state.cases, activeCaseId],
  );

  const unreadCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications],
  );

  const appendAudit = useCallback(
    (
      entry: Omit<ConsentAuditLog, 'id' | 'createdAtMs'>,
      prev: ConsentAuditLog[],
    ): ConsentAuditLog[] => [
      { ...entry, id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`, createdAtMs: Date.now() },
      ...prev.slice(0, 99),
    ],
    [],
  );

  const pushNotif = useCallback(
    (
      category: RecoveryNotification['category'],
      channel: RecoveryNotification['channel'],
      title: string,
      body: string,
      prev: RecoveryNotification[],
    ): RecoveryNotification[] => {
      dispatchNotificationLog(channel, title, body);
      return [
        { id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`, category, channel, title, body, read: false, createdAtMs: Date.now() },
        ...prev.slice(0, 39),
      ];
    },
    [],
  );

  const handleToggleTask = (caseId: string, taskKey: string, logDate: string) => {
    const actorLabel =
      role === 'patient'
        ? patientNameDefault || 'Patient'
        : role === 'caregiver'
          ? 'Family Caregiver'
          : role === 'hospital_submitter'
            ? 'Hospital Nurse'
            : 'Attender';
    setState((prev) => {
      const existing = prev.taskLogs.find(
        (l) => l.caseId === caseId && l.taskKey === taskKey && l.logDate === logDate,
      );
      const nextLogs = existing
        ? prev.taskLogs.map((l) =>
            l.id === existing.id
              ? {
                  ...l,
                  completed: !l.completed,
                  completedAtMs: Date.now(),
                  loggedByRole: role,
                  loggedByName: actorLabel,
                }
              : l,
          )
        : [
            ...prev.taskLogs,
            {
              id: `tl_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
              caseId,
              taskKey,
              logDate,
              completed: true,
              completedAtMs: Date.now(),
              loggedByRole: role,
              loggedByName: actorLabel,
            },
          ];
      return { ...prev, taskLogs: nextLogs };
    });
  };

  const handleSubmitSymptom = (
    payload: Omit<SymptomLog, 'id' | 'triggeredRedFlag' | 'redFlagSummary'>,
  ) => {
    const targetCase = state.cases.find((c) => c.id === payload.caseId);
    const proto = state.protocols.find((p) => p.id === targetCase?.protocolId);
    const evalRes = evaluateRedFlags(payload, proto);

    const newLog: SymptomLog = {
      ...payload,
      id: `sym_${Date.now()}`,
      triggeredRedFlag: evalRes.triggered,
      redFlagSummary: evalRes.triggered ? evalRes.summary : undefined,
    };

    setState((prev) => {
      const nextCases = prev.cases.map((c) =>
        c.id === payload.caseId && evalRes.triggered
          ? { ...c, status: 'escalated' as const, escalationReason: evalRes.summary, updatedAtMs: Date.now() }
          : c,
      );
      const nextMessages = evalRes.triggered
        ? [
            ...prev.messages,
            {
              id: `cm_${Date.now()}`,
              caseId: payload.caseId,
              senderName: 'Automated Red-Flag Monitor',
              senderRole: 'patient' as const,
              body: `URGENT ESCALATION: ${evalRes.summary}. Hospital triage queue notified immediately.`,
              slaDueAtMs: Date.now() + 4 * 3600000,
              createdAtMs: Date.now(),
            },
          ]
        : prev.messages;
      const nextNotifs = evalRes.triggered
        ? pushNotif(
            'red_flag',
            'whatsapp',
            'Red-Flag Escalation Triggered',
            `${targetCase?.patientName || 'Patient'}: ${evalRes.summary}`,
            prev.notifications,
          )
        : prev.notifications;
      const nextAudits = payload.woundPhotoDataUrl
        ? appendAudit(
            {
              actorName: targetCase?.patientName || 'Patient',
              actorRole: role,
              subjectPatientName: targetCase?.patientName || 'Patient',
              resourceType: 'wound_photo',
              resourceId: newLog.id,
              action: 'create',
              consentPurpose: 'Private symptom photo shared with treating care team',
            },
            prev.auditLogs,
          )
        : prev.auditLogs;

      return {
        ...prev,
        symptomLogs: [newLog, ...prev.symptomLogs],
        cases: nextCases,
        messages: nextMessages,
        notifications: nextNotifs,
        auditLogs: nextAudits,
      };
    });

    onNotify(
      evalRes.triggered
        ? `Red-Flag alert triggered: ${evalRes.summary}. Switch to Hospital view to review.`
        : 'Symptom check-in saved.',
      evalRes.triggered ? 'alert' : 'ok',
    );
  };

  const handleSendMessage = (caseId: string, body: string, attachmentName?: string) => {
    const actor = RECOVERY_DEMO_USERS.find((u) => u.role === role);
    setState((prev) => ({
      ...prev,
      messages: [
        ...prev.messages,
        {
          id: `cm_${Date.now()}`,
          caseId,
          senderName: actor?.fullName || (role === 'hospital_submitter' ? 'Dr. Meenakshi S.' : 'Patient'),
          senderRole: role,
          body,
          attachmentName,
          slaDueAtMs: Date.now() + 4 * 3600000,
          createdAtMs: Date.now(),
        },
      ],
    }));
    onNotify('Message sent to care team thread.');
  };

  const handleCreateOrPublishCase = (
    payload: Omit<PatientRecoveryCase, 'id' | 'updatedAtMs'>,
  ) => {
    const newCase: PatientRecoveryCase = {
      ...payload,
      id: `CASE-${String(Date.now()).slice(-4)}`,
      updatedAtMs: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      cases: [newCase, ...prev.cases],
      auditLogs: appendAudit(
        {
          actorName: role === 'hospital_submitter' ? 'Dr. Meenakshi Sundaram' : newCase.patientName,
          actorRole: role,
          subjectPatientName: newCase.patientName,
          resourceType: 'patient_case',
          resourceId: newCase.id,
          action: 'create',
          consentPurpose:
            role === 'hospital_submitter'
              ? 'Hospital published customized recovery protocol to patient app'
              : 'Patient started post-treatment recovery timeline',
        },
        prev.auditLogs,
      ),
      notifications: pushNotif(
        'medication',
        'push',
        'Recovery Plan Ready',
        `${newCase.diagnosisText} timeline generated for ${newCase.patientName}.`,
        prev.notifications,
      ),
    }));
    setActiveCaseId(newCase.id);
    if (isSignedIn && onSyncCaseRemote) onSyncCaseRemote(newCase);
    onNotify(`Recovery plan ${newCase.id} published for ${newCase.patientName}.`);
  };

  const handleResolveEscalation = (caseId: string, replyBody: string) => {
    const target = state.cases.find((c) => c.id === caseId);
    setState((prev) => ({
      ...prev,
      cases: prev.cases.map((c) =>
        c.id === caseId ? { ...c, status: 'recovering', escalationReason: undefined, updatedAtMs: Date.now() } : c,
      ),
      messages: [
        ...prev.messages,
        {
          id: `cm_${Date.now()}`,
          caseId,
          senderName: 'Dr. Meenakshi Sundaram',
          senderRole: 'hospital_submitter',
          body: replyBody,
          resolvedAtMs: Date.now(),
          createdAtMs: Date.now(),
        },
      ],
      notifications: pushNotif(
        'red_flag',
        'sms',
        'Care Team Responded',
        `Hospital reviewed escalation for ${target?.patientName || caseId}.`,
        prev.notifications,
      ),
    }));
    onNotify('Escalation addressed and care team reply sent.');
  };

  const handleInviteCaregiver = (
    caseId: string,
    caregiverName: string,
    contact: string,
    permissions: 'read_only' | 'read_and_reminders',
  ) => {
    const target = state.cases.find((c) => c.id === caseId);
    setState((prev) => ({
      ...prev,
      cases: prev.cases.map((c) =>
        c.id === caseId
          ? {
              ...c,
              caregivers: [
                ...c.caregivers,
                { id: `cg_${Date.now()}`, caregiverName, contact, permissions, consentGrantedAtMs: Date.now() },
              ],
            }
          : c,
      ),
      auditLogs: appendAudit(
        {
          actorName: target?.patientName || 'Patient',
          actorRole: 'patient',
          subjectPatientName: target?.patientName || 'Patient',
          resourceType: 'patient_case',
          resourceId: caseId,
          action: 'share',
          consentPurpose: `Caregiver access granted to ${caregiverName} (${permissions})`,
        },
        prev.auditLogs,
      ),
    }));
    onNotify(`${caregiverName} added as family caregiver.`);
  };

  const handleRevokeCaregiver = (caseId: string, caregiverId: string) => {
    const target = state.cases.find((c) => c.id === caseId);
    const cg = target?.caregivers.find((item) => item.id === caregiverId);
    setState((prev) => ({
      ...prev,
      cases: prev.cases.map((c) =>
        c.id === caseId
          ? { ...c, caregivers: c.caregivers.filter((item) => item.id !== caregiverId) }
          : c,
      ),
      auditLogs: appendAudit(
        {
          actorName: target?.patientName || 'Patient',
          actorRole: 'patient',
          subjectPatientName: target?.patientName || 'Patient',
          resourceType: 'patient_case',
          resourceId: caseId,
          action: 'update',
          consentPurpose: `Caregiver access revoked for ${cg?.caregiverName || caregiverId}`,
        },
        prev.auditLogs,
      ),
    }));
    onNotify(`Caregiver access revoked${cg ? ` for ${cg.caregiverName}` : ''}.`);
  };

  const handleRespondClaimQuery = (
    claimId: string,
    queryId: string,
    responseText: string,
    fileName: string,
  ) => {
    const target = state.claims.find((c) => c.id === claimId);
    let updatedClaim: InsuranceClaim | undefined;
    setState((prev) => {
      const nextClaims = prev.claims.map((c) => {
        if (c.id !== claimId) return c;
        const nextQueries = c.queries.map((q) =>
          q.id === queryId
            ? {
                ...q,
                status: 'responded' as const,
                responseText,
                responseAttachmentName: fileName,
                respondedAtMs: Date.now(),
              }
            : q,
        );
        const stillOpen = nextQueries.some((q) => q.status === 'open');
        updatedClaim = {
          ...c,
          queries: nextQueries,
          claimStatus: stillOpen ? 'query_raised' : 'preauth_submitted',
          updatedAtMs: Date.now(),
        };
        return updatedClaim;
      });
      return {
        ...prev,
        claims: nextClaims,
        auditLogs: appendAudit(
          {
            actorName: role === 'hospital_submitter' ? 'Hospital TPA Desk' : target?.patientName || 'Patient',
            actorRole: role,
            subjectPatientName: target?.patientName || 'Patient',
            resourceType: 'insurance_claim',
            resourceId: claimId,
            action: 'update',
            consentPurpose: `Query response uploaded (${fileName})`,
          },
          prev.auditLogs,
        ),
        notifications: pushNotif(
          'claim',
          'whatsapp',
          `Query Reply Received · ${claimId}`,
          `Attachment ${fileName} shared with Insurer/TPA & Hospital Desk.`,
          prev.notifications,
        ),
      };
    });
    if (isSignedIn && onSyncClaimRemote && updatedClaim) onSyncClaimRemote(updatedClaim);
    onNotify(`Document reply submitted for ${claimId}.`);
  };

  const handleSubmitClaim = (
    payload: Omit<InsuranceClaim, 'id' | 'createdAtMs' | 'updatedAtMs'>,
  ) => {
    const newClaim: InsuranceClaim = {
      ...payload,
      id: `CLM-NHCX-${String(Date.now()).slice(-3)}`,
      createdAtMs: Date.now(),
      updatedAtMs: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      claims: [newClaim, ...prev.claims],
      auditLogs: appendAudit(
        {
          actorName: 'Hospital TPA Desk',
          actorRole: 'hospital_submitter',
          subjectPatientName: newClaim.patientName,
          resourceType: 'insurance_claim',
          resourceId: newClaim.id,
          action: 'create',
          consentPurpose: `NHCX ${newClaim.claimType} packet submitted`,
        },
        prev.auditLogs,
      ),
      notifications: pushNotif(
        'claim',
        'push',
        `New Claim Filed · ${newClaim.id}`,
        `Submitted to ${newClaim.insurerName} (preview schema).`,
        prev.notifications,
      ),
    }));
    if (isSignedIn && onSyncClaimRemote) onSyncClaimRemote(newClaim);
    onNotify(`Claim ${newClaim.id} submitted to ${newClaim.insurerName}.`);
  };

  const handleRaiseQuery = (claimId: string, requiredDocType: string, queryText: string) => {
    const target = state.claims.find((c) => c.id === claimId);
    setState((prev) => ({
      ...prev,
      claims: prev.claims.map((c) =>
        c.id === claimId
          ? {
              ...c,
              claimStatus: 'query_raised',
              updatedAtMs: Date.now(),
              queries: [
                {
                  id: `qry_${Date.now()}`,
                  claimId,
                  raisedByName: 'Raghavendra Rao (TPA)',
                  raisedByRole: 'insurance_tpa',
                  requiredDocType,
                  queryText,
                  status: 'open',
                  createdAtMs: Date.now(),
                },
                ...c.queries,
              ],
            }
          : c,
      ),
      auditLogs: appendAudit(
        {
          actorName: 'Raghavendra Rao (TPA)',
          actorRole: 'insurance_tpa',
          subjectPatientName: target?.patientName || 'Patient',
          resourceType: 'insurance_claim',
          resourceId: claimId,
          action: 'update',
          consentPurpose: `TPA query raised (${requiredDocType})`,
        },
        prev.auditLogs,
      ),
      notifications: pushNotif(
        'claim',
        'whatsapp',
        `Query Raised · ${claimId}`,
        `${requiredDocType}: ${queryText.slice(0, 80)}`,
        prev.notifications,
      ),
    }));
    onNotify(`Query broadcast to Hospital & Patient for ${claimId}.`);
  };

  const handleAdjudicateClaim = (
    claimId: string,
    decision: 'approved' | 'partial_approved' | 'rejected' | 'settled',
    updatedItems: ClaimLineItem[],
    note: string,
    utrNumber?: string,
    expectedVersion?: number,
  ) => {
    const target = state.claims.find((c) => c.id === claimId);
    if (expectedVersion !== undefined && target && (target.version ?? 1) !== expectedVersion) {
      onNotify('Claim record changed since you opened it. Latest claim version reloaded.', 'alert');
      return;
    }
    const { claimedAmount, approvedAmount, deductedAmount } = computeClaimTotalsPaise(updatedItems);
    const cleanUtr = utrNumber?.trim() || target?.utrNumber;
    const nowMs = Date.now();
    setState((prev) => ({
      ...prev,
      claims: prev.claims.map((c) =>
        c.id === claimId
          ? {
              ...c,
              claimStatus: decision,
              lineItems: updatedItems,
              claimedAmount,
              approvedAmount,
              deductedAmount,
              version: (c.version ?? 1) + 1,
              utrNumber: decision === 'settled' ? cleanUtr : c.utrNumber,
              settledAtMs: decision === 'settled' ? nowMs : c.settledAtMs,
              notes: note || c.notes,
              updatedAtMs: nowMs,
            }
          : c,
      ),
      auditLogs: appendAudit(
        {
          actorName: 'Raghavendra Rao (TPA)',
          actorRole: 'insurance_tpa',
          subjectPatientName: target?.patientName || 'Patient',
          resourceType: 'insurance_claim',
          resourceId: claimId,
          action: 'update',
          consentPurpose:
            decision === 'settled' && cleanUtr
              ? `Claim settled with UTR ${cleanUtr} (Paid ₹${approvedAmount})`
              : `Claim adjudicated: ${decision} (Approved ₹${approvedAmount})`,
        },
        prev.auditLogs,
      ),
      notifications: pushNotif(
        'claim',
        'sms',
        `Claim ${decision.replace('_', ' ')} · ${claimId}`,
        decision === 'settled' && cleanUtr
          ? `UTR ${cleanUtr} issued · Paid ₹${approvedAmount.toLocaleString('en-IN')}`
          : `Approved ₹${approvedAmount.toLocaleString('en-IN')} · Deducted ₹${deductedAmount.toLocaleString('en-IN')}`,
        prev.notifications,
      ),
    }));
    onNotify(
      decision === 'settled' && cleanUtr
        ? `Claim ${claimId} settled (UTR ${cleanUtr}).`
        : `Claim ${claimId} marked ${decision.replace('_', ' ')}.`,
    );
  };

  const handleAddExpense = (payload: Omit<OutOfPocketExpense, 'id'>) => {
    setState((prev) => ({
      ...prev,
      expenses: [{ ...payload, id: `exp_${Date.now()}` }, ...prev.expenses],
    }));
    onNotify('Out-of-pocket receipt logged.');
  };

  const handleUpdateExpense = (expense: OutOfPocketExpense) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.map((ex) => (ex.id === expense.id ? expense : ex)),
    }));
    onNotify('Expense receipt updated.');
  };

  const handleDeleteExpense = (expenseId: string) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((ex) => ex.id !== expenseId),
    }));
    onNotify('Expense receipt removed.');
  };

  const handleSaveProtocol = (protocol: ClinicalProtocol) => {
    const exists = state.protocols.some((p) => p.id === protocol.id);
    setState((prev) => ({
      ...prev,
      protocols: exists
        ? prev.protocols.map((p) => (p.id === protocol.id ? protocol : p))
        : [protocol, ...prev.protocols],
      auditLogs: appendAudit(
        {
          actorName: 'Clinical Governance Lead',
          actorRole: 'super_admin',
          subjectPatientName: 'System Protocol',
          resourceType: 'protocol',
          resourceId: protocol.icd10Code,
          action: exists ? 'update' : 'create',
          consentPurpose: exists
            ? `Updated clinical protocol: ${protocol.title} (v${protocol.version})`
            : `Drafted clinical protocol: ${protocol.title}`,
        },
        prev.auditLogs,
      ),
    }));
    onNotify(exists ? `Protocol "${protocol.title}" updated.` : `Draft protocol "${protocol.title}" added.`);
  };

  const handleResetDemoData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    const fresh: PersistedRecoveryState = {
      protocols: INITIAL_PROTOCOLS,
      organizations: INITIAL_ORGANIZATIONS,
      cases: INITIAL_RECOVERY_CASES,
      taskLogs: [],
      symptomLogs: INITIAL_SYMPTOM_LOGS,
      messages: INITIAL_CARE_MESSAGES,
      claims: INITIAL_CLAIMS,
      expenses: INITIAL_EXPENSES,
      auditLogs: INITIAL_AUDIT_LOGS,
      notifications: INITIAL_NOTIFICATIONS,
    };
    setState(fresh);
    setActiveCaseId(fresh.cases[0]?.id || '');
    onNotify('Demo dataset reset to clean seed state.');
  };

  const handleUpdateProtocolStatus = (protocolId: string, reviewStatus: ProtocolReviewStatus) => {
    setState((prev) => ({
      ...prev,
      protocols: prev.protocols.map((p) =>
        p.id === protocolId ? { ...p, reviewStatus, updatedAtMs: Date.now() } : p,
      ),
    }));
    onNotify(`Protocol status updated to ${reviewStatus.replace('_', ' ')}.`);
  };

  return (
    <div className="space-y-5">
      {/* Header + Role Switcher Toolbar */}
      <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2429] tracking-tight">
              Post-Treatment Recovery &amp; NHCX Claims
            </h1>
            <p className="text-xs sm:text-sm text-[#4A6066] mt-0.5">
              ABDM / ABHA-aligned care pathways, red-flag escalation, and transparent insurance workflows. Preview mode runs locally with cloud backup when signed in.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start flex-wrap">
            {onOpenHospitalGuide && (
              <button
                type="button"
                onClick={onOpenHospitalGuide}
                className="min-h-[42px] px-3.5 rounded-xl border border-[#DAE6E6] hover:border-[#0F766E] bg-white text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4" />
                <span>How Hospitals Work &amp; Prep</span>
              </button>
            )}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="min-h-[42px] px-3.5 rounded-xl border border-[#DAE6E6] hover:border-[#0F766E] bg-[#F6FAFA] text-xs font-semibold text-[#0F2429] inline-flex items-center gap-2"
              >
                <Bell className="w-4 h-4 text-[#0F766E]" />
                <span>Alerts</span>
                {unreadCount > 0 && (
                  <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#DC2626] text-white text-[10px] font-bold inline-flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 max-w-[90vw] z-40 rounded-2xl bg-white border border-[#DAE6E6] shadow-xl p-3 space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-[#0F2429]">Notifications &amp; Webhooks</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (externalController) {
                          externalController.markAllNotificationsRead();
                        } else {
                          setState((p) => ({
                            ...p,
                            notifications: p.notifications.map((n) => ({ ...n, read: true })),
                          }));
                        }
                      }}
                      className="text-[11px] font-semibold text-[#0F766E]"
                    >
                      Mark read
                    </button>
                    <button type="button" onClick={() => setNotifOpen(false)} aria-label="Close alerts">
                      <X className="w-4 h-4 text-[#4A6066]" />
                    </button>
                  </div>
                </div>
                <div className="flex gap-1 overflow-x-auto pb-0.5">
                  {([
                    ['all', 'All'],
                    ['medication', 'Medication'],
                    ['red_flag', 'Red-Flag'],
                    ['claim', 'Claim'],
                  ] as const).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setNotifFilter(key)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-semibold whitespace-nowrap ${
                        notifFilter === key
                          ? 'bg-[#0F766E] text-white'
                          : 'bg-[#F6FAFA] text-[#4A6066] border border-[#DAE6E6]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {state.notifications
                    .filter((n) => notifFilter === 'all' || n.category === notifFilter)
                    .map((n) => (
                      <div
                        key={n.id}
                        className={`rounded-xl border p-2.5 text-xs ${
                          n.read ? 'bg-[#F6FAFA] border-[#EEF4F4]' : 'bg-[#E6F4F3]/50 border-[#0F766E]/30'
                        }`}
                      >
                        <div className="font-semibold text-[#0F2429] flex items-center justify-between gap-2">
                          <span>{n.title}</span>
                          <span className="text-[10px] uppercase text-[#4A6066]">{n.channel}</span>
                        </div>
                        <p className="text-[#4A6066] mt-0.5">{n.body}</p>
                      </div>
                    ))}
                  {state.notifications.filter((n) => notifFilter === 'all' || n.category === notifFilter).length === 0 && (
                    <p className="text-[11px] text-[#4A6066] text-center py-4">No notifications in this category.</p>
                  )}
                </div>
              </div>
            )}
            </div>
          </div>
        </div>

        {/* Instant Role Switcher (hidden when rendered inside role-scoped shell or production without VITE_ENABLE_DEMO_ROLES) */}
        {demoRolesEnabled && !hideRoleSwitcher && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#92400E] bg-[#FFFBEB] border border-amber-300 px-2.5 py-1 rounded-md whitespace-nowrap shrink-0">
              DEMO MODE · Sandbox
            </span>
            <span className="text-[11px] font-semibold text-[#4A6066] mr-1 whitespace-nowrap">
              Switch Role:
            </span>
            {ROLE_OPTIONS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setRole(id)}
                className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                  role === id
                    ? 'bg-[#0F2429] text-white'
                    : 'bg-[#F6FAFA] text-[#4A6066] border border-[#DAE6E6] hover:border-[#0F766E]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Role-scoped workspace */}
      {(role === 'patient' || role === 'caregiver') && (
        <PatientRecoveryPortal
          role={role}
          initialSubView={initialPatientSubView}
          onSubViewChange={onPatientSubViewChange}
          lang={lang}
          onChangeLang={setLang}
          protocols={state.protocols}
          cases={state.cases}
          activeCase={activeCase}
          onSelectCase={setActiveCaseId}
          taskLogs={state.taskLogs}
          symptomLogs={state.symptomLogs}
          messages={state.messages}
          claims={state.claims}
          expenses={state.expenses}
          onToggleTask={externalController ? externalController.handleToggleTask : handleToggleTask}
          onSubmitSymptom={externalController ? externalController.handleSubmitSymptom : handleSubmitSymptom}
          onSendMessage={externalController ? externalController.handleSendMessage : handleSendMessage}
          onCreateCase={externalController ? externalController.handleCreateOrPublishCase : handleCreateOrPublishCase}
          onInviteCaregiver={externalController ? externalController.handleInviteCaregiver : handleInviteCaregiver}
          onRevokeCaregiver={externalController ? externalController.handleRevokeCaregiver : handleRevokeCaregiver}
          onRespondClaimQuery={externalController ? externalController.handleRespondClaimQuery : handleRespondClaimQuery}
          onAddExpense={externalController ? externalController.handleAddExpense : handleAddExpense}
          onUpdateExpense={externalController ? externalController.handleUpdateExpense : handleUpdateExpense}
          onDeleteExpense={externalController ? externalController.handleDeleteExpense : handleDeleteExpense}
          onNotify={onNotify}
          abhaNumberDefault={abhaNumberDefault}
          patientNameDefault={patientNameDefault}
          onBookTeleconsult={onBookTeleconsult}
          onFindEr={onFindEr}
        />
      )}

      {role === 'hospital_submitter' && (
        <HospitalPortal
          protocols={state.protocols}
          organizations={state.organizations}
          cases={state.cases}
          taskLogs={state.taskLogs}
          symptomLogs={state.symptomLogs}
          messages={state.messages}
          claims={state.claims}
          onPublishCase={handleCreateOrPublishCase}
          onResolveEscalation={handleResolveEscalation}
          onHospitalReplyMessage={handleSendMessage}
          onLogPhotoAudit={(caseId, patientName) => {
            setState((prev) => ({
              ...prev,
              auditLogs: appendAudit(
                {
                  actorName: 'Dr. Meenakshi Sundaram',
                  actorRole: 'hospital_submitter',
                  subjectPatientName: patientName,
                  resourceType: 'wound_photo',
                  resourceId: caseId,
                  action: 'view',
                  consentPurpose: 'Clinical triage review of patient wound photo',
                },
                prev.auditLogs,
              ),
            }));
          }}
          onSubmitClaim={handleSubmitClaim}
          onRespondClaimQuery={handleRespondClaimQuery}
          onNotify={onNotify}
        />
      )}

      {role === 'insurance_tpa' && (
        <InsurerPortal
          claims={state.claims}
          cases={state.cases}
          auditLogs={state.auditLogs}
          onRaiseQuery={handleRaiseQuery}
          onAdjudicateClaim={handleAdjudicateClaim}
        />
      )}

      {role === 'super_admin' && (
        <AdminGovernancePortal
          protocols={state.protocols}
          organizations={state.organizations}
          cases={state.cases}
          claims={state.claims}
          auditLogs={state.auditLogs}
          onSaveProtocol={handleSaveProtocol}
          onUpdateProtocolStatus={handleUpdateProtocolStatus}
          onToggleOrgVerified={(orgId) => {
            setState((prev) => ({
              ...prev,
              organizations: prev.organizations.map((o) =>
                o.id === orgId ? { ...o, verified: !o.verified } : o,
              ),
            }));
            onNotify('Organization verification updated.');
          }}
          onUpdateOrgSla={(orgId, preauthSlaMins, dischargeSlaMins, followupSlaHours) => {
            setState((prev) => ({
              ...prev,
              organizations: prev.organizations.map((o) =>
                o.id === orgId
                  ? { ...o, slaConfig: { preauthSlaMins, dischargeSlaMins, followupSlaHours } }
                  : o,
              ),
            }));
          }}
          onResetDemoData={handleResetDemoData}
          onNotify={onNotify}
        />
      )}
    </div>
  );
}
