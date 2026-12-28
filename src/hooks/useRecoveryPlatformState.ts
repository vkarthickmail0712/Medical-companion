import { useCallback, useEffect, useMemo, useState } from 'react';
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
} from '../data/recoveryProtocols';
import { computeClaimTotalsPaise, dispatchNotificationLog, evaluateRedFlags } from '../lib/recoveryEngine';
import type {
  CareMessage,
  ClaimLineItem,
  ClinicalProtocol,
  ConsentAuditLog,
  DailyTaskLog,
  InsuranceClaim,
  OutOfPocketExpense,
  PatientRecoveryCase,
  ProtocolReviewStatus,
  RecoveryNotification,
  RecoveryOrganization,
  RecoveryRole,
  SymptomLog,
} from '../types';

const STORAGE_KEY = 'manithaneeyam_recovery_platform_v1';

export interface PersistedRecoveryState {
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

function createSeedState(): PersistedRecoveryState {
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
  return createSeedState();
}

interface UseRecoveryPlatformOptions {
  role: RecoveryRole;
  patientNameDefault: string;
  isSignedIn: boolean;
  onSyncCaseRemote?: (c: PatientRecoveryCase) => void | Promise<void>;
  onSyncClaimRemote?: (cl: InsuranceClaim) => void | Promise<void>;
  onNotify: (msg: string, tone?: 'ok' | 'alert') => void;
}

export function useRecoveryPlatformState({
  role,
  patientNameDefault,
  isSignedIn,
  onSyncCaseRemote,
  onSyncClaimRemote,
  onNotify,
}: UseRecoveryPlatformOptions) {
  const [state, setState] = useState<PersistedRecoveryState>(loadInitialState);
  const [activeCaseId, setActiveCaseId] = useState<string>(() => state.cases[0]?.id || '');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors from uploaded wound photos
    }
  }, [state]);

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

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const handleToggleTask = useCallback(
    (caseId: string, taskKey: string, logDate: string) => {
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
    },
    [role, patientNameDefault],
  );

  const handleSubmitSymptom = useCallback(
    (payload: Omit<SymptomLog, 'id' | 'triggeredRedFlag' | 'redFlagSummary'>) => {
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
          ? `Red-Flag alert triggered: ${evalRes.summary}. Hospital triage queue notified.`
          : 'Symptom check-in saved.',
        evalRes.triggered ? 'alert' : 'ok',
      );
    },
    [state.cases, state.protocols, role, appendAudit, pushNotif, onNotify],
  );

  const handleSendMessage = useCallback(
    (caseId: string, body: string, attachmentName?: string) => {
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
    },
    [role, onNotify],
  );

  const handleCreateOrPublishCase = useCallback(
    (payload: Omit<PatientRecoveryCase, 'id' | 'updatedAtMs'>) => {
      const proto = state.protocols.find((p) => p.id === payload.protocolId);
      const newCase: PatientRecoveryCase = {
        ...payload,
        frozenProtocolVersion: payload.frozenProtocolVersion || proto?.version || '1.0',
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
      if (isSignedIn && onSyncCaseRemote) void onSyncCaseRemote(newCase);
      onNotify(`Recovery plan ${newCase.id} published for ${newCase.patientName}.`);
    },
    [state.protocols, role, isSignedIn, onSyncCaseRemote, appendAudit, pushNotif, onNotify],
  );

  const handleResolveEscalation = useCallback(
    (caseId: string, replyBody: string) => {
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
    },
    [state.cases, pushNotif, onNotify],
  );

  const handleInviteCaregiver = useCallback(
    (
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
    },
    [state.cases, appendAudit, onNotify],
  );

  const handleRevokeCaregiver = useCallback(
    (caseId: string, caregiverId: string) => {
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
    },
    [state.cases, appendAudit, onNotify],
  );

  const handleRespondClaimQuery = useCallback(
    (claimId: string, queryId: string, responseText: string, fileName: string) => {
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
      if (isSignedIn && onSyncClaimRemote && updatedClaim) void onSyncClaimRemote(updatedClaim);
      onNotify(`Document reply submitted for ${claimId}.`);
    },
    [state.claims, role, isSignedIn, onSyncClaimRemote, appendAudit, pushNotif, onNotify],
  );

  const handleSubmitClaim = useCallback(
    (payload: Omit<InsuranceClaim, 'id' | 'createdAtMs' | 'updatedAtMs'>) => {
      const newClaim: InsuranceClaim = {
        ...payload,
        asyncAckStatus: payload.asyncAckStatus || '202_accepted_queued',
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
          `Submitted to ${newClaim.insurerName} (HTTP 202 queued).`,
          prev.notifications,
        ),
      }));
      if (isSignedIn && onSyncClaimRemote) void onSyncClaimRemote(newClaim);
      onNotify(`Claim ${newClaim.id} submitted to ${newClaim.insurerName}.`);
    },
    [isSignedIn, onSyncClaimRemote, appendAudit, pushNotif, onNotify],
  );

  const handleRaiseQuery = useCallback(
    (claimId: string, requiredDocType: string, queryText: string) => {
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
    },
    [state.claims, appendAudit, pushNotif, onNotify],
  );

  const handleAdjudicateClaim = useCallback(
    (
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
                asyncAckStatus: 'acknowledged',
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
    },
    [state.claims, appendAudit, pushNotif, onNotify],
  );

  const handleAddExpense = useCallback(
    (payload: Omit<OutOfPocketExpense, 'id'>) => {
      setState((prev) => ({
        ...prev,
        expenses: [{ ...payload, id: `exp_${Date.now()}` }, ...prev.expenses],
      }));
      onNotify('Out-of-pocket receipt logged.');
    },
    [onNotify],
  );

  const handleUpdateExpense = useCallback(
    (expense: OutOfPocketExpense) => {
      setState((prev) => ({
        ...prev,
        expenses: prev.expenses.map((ex) => (ex.id === expense.id ? expense : ex)),
      }));
      onNotify('Expense receipt updated.');
    },
    [onNotify],
  );

  const handleDeleteExpense = useCallback(
    (expenseId: string) => {
      setState((prev) => ({
        ...prev,
        expenses: prev.expenses.filter((ex) => ex.id !== expenseId),
      }));
      onNotify('Expense receipt removed.');
    },
    [onNotify],
  );

  const handleSaveProtocol = useCallback(
    (protocol: ClinicalProtocol) => {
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
    },
    [state.protocols, appendAudit, onNotify],
  );

  const handleUpdateProtocolStatus = useCallback(
    (protocolId: string, reviewStatus: ProtocolReviewStatus) => {
      setState((prev) => ({
        ...prev,
        protocols: prev.protocols.map((p) =>
          p.id === protocolId ? { ...p, reviewStatus, updatedAtMs: Date.now() } : p,
        ),
      }));
      onNotify(`Protocol status updated to ${reviewStatus.replace('_', ' ')}.`);
    },
    [onNotify],
  );

  const handleToggleOrgVerified = useCallback(
    (orgId: string) => {
      setState((prev) => ({
        ...prev,
        organizations: prev.organizations.map((o) =>
          o.id === orgId ? { ...o, verified: !o.verified } : o,
        ),
      }));
      onNotify('Organization verification updated.');
    },
    [onNotify],
  );

  const handleUpdateOrgSla = useCallback(
    (orgId: string, preauthSlaMins: number, dischargeSlaMins: number, followupSlaHours: number) => {
      setState((prev) => ({
        ...prev,
        organizations: prev.organizations.map((o) =>
          o.id === orgId
            ? { ...o, slaConfig: { preauthSlaMins, dischargeSlaMins, followupSlaHours } }
            : o,
        ),
      }));
    },
    [],
  );

  const handleLogPhotoAudit = useCallback(
    (caseId: string, patientName: string) => {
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
    },
    [appendAudit],
  );

  const handleResetDemoData = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    const fresh = createSeedState();
    setState(fresh);
    setActiveCaseId(fresh.cases[0]?.id || '');
    onNotify('Demo dataset reset to clean seed state.');
  }, [onNotify]);

  return {
    state,
    activeCaseId,
    setActiveCaseId,
    activeCase,
    unreadCount,
    markAllNotificationsRead,
    handleToggleTask,
    handleSubmitSymptom,
    handleSendMessage,
    handleCreateOrPublishCase,
    handleResolveEscalation,
    handleInviteCaregiver,
    handleRevokeCaregiver,
    handleRespondClaimQuery,
    handleSubmitClaim,
    handleRaiseQuery,
    handleAdjudicateClaim,
    handleAddExpense,
    handleUpdateExpense,
    handleDeleteExpense,
    handleSaveProtocol,
    handleUpdateProtocolStatus,
    handleToggleOrgVerified,
    handleUpdateOrgSla,
    handleLogPhotoAudit,
    handleResetDemoData,
  };
}

export type RecoveryPlatformController = ReturnType<typeof useRecoveryPlatformState>;
