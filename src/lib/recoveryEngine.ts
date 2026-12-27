import type {
  ClinicalProtocol,
  ConsentAuditLog,
  InsuranceClaim,
  OutOfPocketExpense,
  PatientRecoveryCase,
  RedFlagRule,
  SymptomLog,
} from '../types';

export function formatElapsedRecovery(procedureTimestampMs: number, nowMs = Date.now()): {
  dayNumber: number;
  hoursElapsed: number;
  label: string;
} {
  const diffMs = Math.max(0, nowMs - procedureTimestampMs);
  const hoursElapsed = Math.floor(diffMs / (3600 * 1000));
  const dayNumber = Math.floor(hoursElapsed / 24);
  const label =
    hoursElapsed < 48
      ? `Day ${dayNumber} · ${hoursElapsed} hrs post-op`
      : dayNumber < 14
        ? `Day ${dayNumber} · Recovery active`
        : `Week ${Math.floor(dayNumber / 7)} (Day ${dayNumber})`;
  return { dayNumber, hoursElapsed, label };
}

export function evaluateRedFlags(
  symptom: Pick<
    SymptomLog,
    'painScore' | 'temperatureF' | 'swellingStatus' | 'bleedingOrOozing' | 'bloodSugar'
  >,
  protocol?: ClinicalProtocol,
): { triggered: boolean; matchedRules: RedFlagRule[]; summary: string } {
  const matched: RedFlagRule[] = [];
  const rules = protocol?.redFlags || [];

  const checkMatch = (
    key: NonNullable<RedFlagRule['matchKey']>,
    fallbackSymptom: string,
    fallbackSeverity: 'urgent' | 'emergency',
    fallbackAction: string,
  ) => {
    const found = rules.find((r) => r.matchKey === key);
    if (found) {
      matched.push(found);
    } else {
      matched.push({
        id: `auto_${key}`,
        symptom: fallbackSymptom,
        severity: fallbackSeverity,
        actionPrompt: fallbackAction,
        matchKey: key,
      });
    }
  };

  if (symptom.bleedingOrOozing === 'active_bleeding') {
    checkMatch(
      'active_bleeding',
      'Active bright-red bleeding',
      'emergency',
      'Apply gentle sterile pressure and contact your surgeon or ER immediately.',
    );
  }
  if (symptom.bleedingOrOozing === 'pus') {
    checkMatch(
      'pus',
      'Pus or foul discharge',
      'urgent',
      'Request an urgent care-team review and share a private wound photo.',
    );
  }
  if (symptom.temperatureF >= 100.4) {
    checkMatch(
      'fever',
      `Elevated fever (${symptom.temperatureF.toFixed(1)}°F)`,
      'urgent',
      'Contact your care team promptly for infection evaluation.',
    );
  }
  if (symptom.swellingStatus === 'worsening') {
    checkMatch(
      'worsening_swelling',
      'Worsening swelling',
      'emergency',
      'Seek prompt clinical or emergency review to rule out complications.',
    );
  }
  if (symptom.painScore >= 8) {
    checkMatch(
      'high_pain',
      `Severe pain (${symptom.painScore}/10)`,
      'urgent',
      'Contact your surgeon to reassess pain control and wound status.',
    );
  }
  if (typeof symptom.bloodSugar === 'number' && (symptom.bloodSugar < 70 || symptom.bloodSugar > 300)) {
    checkMatch(
      'sugar_extreme',
      `Critical blood sugar (${symptom.bloodSugar} mg/dL)`,
      'emergency',
      'Follow acute sugar safety steps and alert your doctor or ER.',
    );
  }

  return {
    triggered: matched.length > 0,
    matchedRules: matched,
    summary: matched.map((m) => m.symptom).join(' · '),
  };
}

export function getSlaStatus(dueAtMs: number, nowMs = Date.now()): {
  label: string;
  tone: 'ok' | 'warn' | 'overdue';
  minutesLeft: number;
} {
  const diffMins = Math.round((dueAtMs - nowMs) / 60000);
  if (diffMins < 0) {
    const abs = Math.abs(diffMins);
    const hrs = Math.floor(abs / 60);
    return {
      label: hrs >= 1 ? `Overdue ${hrs}h ${abs % 60}m` : `Overdue ${abs}m`,
      tone: 'overdue',
      minutesLeft: diffMins,
    };
  }
  const hrs = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  const formatted = hrs >= 1 ? `${hrs}h ${mins}m left` : `${mins}m left`;
  return {
    label: formatted,
    tone: diffMins <= 30 ? 'warn' : 'ok',
    minutesLeft: diffMins,
  };
}

export function normalizeAbhaInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 14);
  if (digits.length !== 14) return raw.trim();
  return `${digits.slice(0, 2)}-${digits.slice(2, 6)}-${digits.slice(6, 10)}-${digits.slice(10, 14)}`;
}

export function isValidAbhaFormat(abha: string): boolean {
  if (!abha.trim()) return false;
  return /^\d{2}-\d{4}-\d{4}-\d{4}$/.test(normalizeAbhaInput(abha));
}

export function validateNhcxClaimPacket(packet: {
  outcome?: unknown;
  acknowledgement?: { targetSlaSeconds?: unknown; status?: unknown };
  patient?: { identifier?: { value?: unknown } };
}): { valid: boolean; errors: string[]; httpStatus: 202 | 422 } {
  const errors: string[] = [];
  const allowedOutcomes = new Set(['complete', 'partial', 'error', 'queued']);
  if (typeof packet.outcome !== 'string' || !allowedOutcomes.has(packet.outcome.trim())) {
    errors.push('Mandatory ClaimResponse.outcome must be queued, complete, partial, or error.');
  }
  const sla = Number(packet.acknowledgement?.targetSlaSeconds);
  if (!Number.isFinite(sla) || sla <= 0 || sla > 30) {
    errors.push('Acknowledgement SLA must be queued in 30 seconds or less.');
  }
  const abhaVal = String(packet.patient?.identifier?.value ?? '').trim();
  if (!isValidAbhaFormat(abhaVal)) {
    errors.push('Valid 14-digit ABHA identifier (XX-XXXX-XXXX-XXXX) is required.');
  }
  return {
    valid: errors.length === 0,
    errors,
    httpStatus: errors.length === 0 ? 202 : 422,
  };
}

export function buildFhirClaimPacket(claim: InsuranceClaim, patientCase?: PatientRecoveryCase) {
  const abhaValue = (claim.abhaNumber || '').trim();
  const abhaFormatValid = isValidAbhaFormat(abhaValue);
  const outcome: 'complete' | 'partial' | 'error' | 'queued' =
    claim.claimStatus === 'approved' || claim.claimStatus === 'settled'
      ? 'complete'
      : claim.claimStatus === 'partial_approved'
        ? 'partial'
        : claim.claimStatus === 'rejected'
          ? 'error'
          : 'queued';
  const acknowledgement = {
    status: outcome === 'queued' ? 'queued' : 'acknowledged',
    httpCode: 202,
    targetSlaSeconds: 30,
    acknowledgedAt: outcome === 'queued' ? null : new Date(claim.updatedAtMs).toISOString(),
  };

  return {
    resourceType: 'Claim',
    id: claim.id,
    status: 'active',
    outcome,
    acknowledgement,
    profileNotice: 'NHCX / ABDM FHIR R4 Preview Schema — requires accredited gateway keys for live submission.',
    type: {
      coding: [
        {
          system: 'https://nrces.in/ndhm/fhir/r4/CodeSystem/ndhm-claim-type',
          code: claim.claimType,
        },
      ],
    },
    use: claim.claimType === 'cashless_preauth' ? 'preauthorization' : 'claim',
    patient: {
      identifier: {
        system: 'https://healthid.abdm.gov.in',
        value: abhaValue || 'NOT-LINKED',
      },
      abhaFormatValid,
      display: claim.patientName,
    },
    insurer: {
      identifier: { value: claim.insurerId },
      display: claim.insurerName,
    },
    provider: {
      identifier: {
        system: 'https://facility.abdm.gov.in',
        value: claim.hospitalHfrId,
      },
      display: claim.hospitalName,
    },
    insurance: [
      {
        sequence: 1,
        focal: true,
        coverage: {
          identifier: { value: claim.policyNumber },
        },
      },
    ],
    diagnosis: [
      {
        sequence: 1,
        diagnosisCodeableConcept: {
          coding: [
            {
              system: 'http://hl7.org/fhir/sid/icd-10',
              code: claim.icd10Code,
              display: claim.diagnosisText,
            },
          ],
        },
      },
    ],
    supportingInfo: patientCase
      ? [
          {
            category: 'discharge-summary',
            valueString: patientCase.dischargeSummaryName || patientCase.uhid,
          },
        ]
      : [],
    item: claim.lineItems.map((li, idx) => ({
      sequence: idx + 1,
      category: { text: li.category },
      productOrService: { text: li.description },
      net: { value: li.billedAmount, currency: 'INR' },
      adjudication: [
        {
          category: { text: 'benefit' },
          amount: { value: li.approvedAmount, currency: 'INR' },
          reason: li.deductionReason ? { text: `${li.deductionReason} (${li.policyClauseRef})` } : undefined,
        },
      ],
    })),
    total: {
      value: claim.claimedAmount,
      currency: 'INR',
    },
    updatedAt: new Date(claim.updatedAtMs).toISOString(),
  };
}

export function triggerCsvDownload(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const escapeCell = (val: string | number) => {
    let str = String(val ?? '');
    if (/^[=+\-@\t\r]/.test(str)) {
      str = `'${str}`;
    }
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportExpensesCsv(expenses: OutOfPocketExpense[], caseId: string) {
  triggerCsvDownload(
    `reimbursement-packet-${caseId}.csv`,
    ['Date', 'Vendor', 'Category', 'Amount (INR)', 'Receipt File', 'Reimbursable'],
    expenses.map((e) => [
      e.expenseDate,
      e.vendorName,
      e.category,
      e.amount,
      e.receiptName,
      e.eligibleForReimbursement ? 'Yes' : 'No',
    ]),
  );
}

export function exportAuditCsv(logs: ConsentAuditLog[]) {
  triggerCsvDownload(
    'dpdp-consent-audit-log.csv',
    ['Timestamp', 'Actor', 'Role', 'Patient', 'Resource Type', 'Resource ID', 'Action', 'Purpose'],
    logs.map((l) => [
      new Date(l.createdAtMs).toISOString(),
      l.actorName,
      l.actorRole,
      l.subjectPatientName,
      l.resourceType,
      l.resourceId,
      l.action,
      l.consentPurpose,
    ]),
  );
}

export function formatINRSimple(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function dispatchNotificationLog(channel: 'push' | 'sms' | 'whatsapp', title: string, body: string) {
  // Adapter hook ready for real FCM / SMS / WhatsApp Business API env credentials in production
  console.info(`[Manitha Neeyam Notify · ${channel.toUpperCase()}] ${title} — ${body}`);
}
