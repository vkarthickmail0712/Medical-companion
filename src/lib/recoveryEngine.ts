import type {
  BookingRecord,
  ClinicalProtocol,
  ConsentAuditLog,
  EnterpriseModuleId,
  EnterpriseRole,
  InsuranceClaim,
  OutOfPocketExpense,
  PatientRecoveryCase,
  PlatformPersona,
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

export function escapeCsvCell(val: string | number): string {
  let str = String(val ?? '').replace(/\0/g, '');
  if (/^[\s\t\r]*[=+\-@]|^[\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function triggerCsvDownload(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const csv = [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.map(escapeCsvCell).join(','))].join('\n');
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

export function toPaise(amountInr: number): number {
  if (!Number.isFinite(amountInr)) return 0;
  return Math.round(amountInr * 100);
}

export function fromPaise(paise: number): number {
  if (!Number.isFinite(paise)) return 0;
  return Math.round(paise) / 100;
}

export function formatINRPaise(amountInr: number): string {
  const rounded = fromPaise(toPaise(amountInr));
  const hasDecimals = Math.abs(rounded - Math.round(rounded)) > 0.001;
  return `₹${rounded.toLocaleString('en-IN', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

export function computeClaimTotalsPaise(
  items: Array<{ billedAmount: number; approvedAmount: number }>,
): { claimedAmount: number; approvedAmount: number; deductedAmount: number } {
  let claimedP = 0;
  let approvedP = 0;
  for (const it of items) {
    const b = Math.max(0, toPaise(Number(it.billedAmount) || 0));
    const a = Math.max(0, Math.min(b, toPaise(Number(it.approvedAmount) || 0)));
    claimedP += b;
    approvedP += a;
  }
  const deductedP = Math.max(0, claimedP - approvedP);
  return {
    claimedAmount: fromPaise(claimedP),
    approvedAmount: fromPaise(approvedP),
    deductedAmount: fromPaise(deductedP),
  };
}

export function formatDateIST(timestampMs: number): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date(timestampMs));
    const y = parts.find((p) => p.type === 'year')?.value || '2026';
    const m = parts.find((p) => p.type === 'month')?.value || '01';
    const d = parts.find((p) => p.type === 'day')?.value || '01';
    return `${y}-${m}-${d}`;
  } catch {
    const istMs = timestampMs + 330 * 60 * 1000;
    return new Date(istMs).toISOString().slice(0, 10);
  }
}

export function formatTimeIST(timestampMs: number): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(timestampMs));
  } catch {
    return new Date(timestampMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}

export function formatDateTimeIST(timestampMs: number): string {
  return `${formatDateIST(timestampMs)} ${formatTimeIST(timestampMs)} IST`;
}

export function sanitizeExternalUrl(rawUrl: string | undefined | null): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '#';
  const cleaned = rawUrl.replace(/[\u0000-\u001F\u007F]/g, '').trim();
  if (!cleaned || cleaned.startsWith('//')) return '#';
  if (cleaned.startsWith('/') && !cleaned.startsWith('//')) {
    return cleaned;
  }
  if (!/^https?:\/\//i.test(cleaned)) {
    return '#';
  }
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return '#';
  } catch {
    return '#';
  }
}

export async function stripImageExifAndValidate(
  file: File,
  maxBytes = 10 * 1024 * 1024,
): Promise<{ ok: true; dataUrl: string } | { ok: false; error: string }> {
  const allowed = new Set(['image/jpeg', 'image/png', 'image/webp']);
  if (!allowed.has(file.type)) {
    return { ok: false, error: 'Upload a JPG, PNG, or WebP image file only.' };
  }
  if (file.size <= 0 || file.size > maxBytes) {
    return { ok: false, error: `Keep upload size under ${Math.round(maxBytes / (1024 * 1024))} MB.` };
  }
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('read_failed'));
    reader.readAsDataURL(file);
  }).catch(() => '');

  if (!rawDataUrl) return { ok: false, error: 'Could not read image file.' };
  if (typeof document === 'undefined') return { ok: true, dataUrl: rawDataUrl };

  // Re-encode via HTMLCanvasElement so embedded EXIF GPS / camera tags are stripped cleanly
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 1600;
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ ok: true, dataUrl: rawDataUrl });
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const stripped = canvas.toDataURL('image/jpeg', 0.86);
        resolve({ ok: true, dataUrl: stripped });
      } catch {
        resolve({ ok: true, dataUrl: rawDataUrl });
      }
    };
    img.onerror = () => resolve({ ok: false, error: 'Invalid or corrupted image file.' });
    img.src = rawDataUrl;
  });
}

export function dispatchNotificationLog(channel: 'push' | 'sms' | 'whatsapp', title: string, body: string) {
  // Adapter hook ready for real FCM / SMS / WhatsApp Business API env credentials in production
  console.info(`[Manitha Neeyam Notify · ${channel.toUpperCase()}] ${title} — ${body}`);
}

export function computePayCounterNow(
  claimedAmountInr: number,
  approvedAmountInr: number,
  depositPaidInr = 0,
): number {
  const claimedP = Math.max(0, toPaise(Number(claimedAmountInr) || 0));
  const approvedP = Math.max(0, Math.min(claimedP, toPaise(Number(approvedAmountInr) || 0)));
  const depositP = Math.max(0, toPaise(Number(depositPaidInr) || 0));
  return fromPaise(Math.max(0, claimedP - approvedP - depositP));
}

export function detectDuplicateExpense(
  existing: OutOfPocketExpense[],
  candidate: { caseId: string; expenseDate: string; vendorName: string; amount: number; excludeId?: string },
): OutOfPocketExpense | undefined {
  const cleanVendor = candidate.vendorName.trim().toLowerCase();
  const targetPaise = toPaise(candidate.amount);
  return existing.find(
    (e) =>
      e.id !== candidate.excludeId &&
      e.caseId === candidate.caseId &&
      e.expenseDate === candidate.expenseDate &&
      e.vendorName.trim().toLowerCase() === cleanVendor &&
      toPaise(e.amount) === targetPaise,
  );
}

export const ROLE_PERMITTED_MODULES: Record<EnterpriseRole, EnterpriseModuleId[]> = {
  hospital_submitter: ['triage_discharges', 'claims_nhcx'],
  insurance_tpa: ['claims_nhcx'],
  business_owner: ['dispatch_ops', 'analytics_audit'],
  super_admin: ['triage_discharges', 'dispatch_ops', 'claims_nhcx', 'protocol_cms', 'analytics_audit'],
};

export function canPersonaAccessModule(persona: PlatformPersona, moduleId: EnterpriseModuleId): boolean {
  if (persona === 'patient' || persona === 'attender' || persona === 'companion') {
    return false;
  }
  return ROLE_PERMITTED_MODULES[persona].includes(moduleId);
}

export function computeUnitEconomics(
  bookings: BookingRecord[],
  claims: InsuranceClaim[],
  cases: PatientRecoveryCase[],
) {
  const totalBookings = bookings.length;
  const filled = bookings.filter((b) => b.status !== 'cancelled').length;
  const fillRatePct = totalBookings > 0 ? Math.round((filled / totalBookings) * 100) : 100;
  const paidBookings = bookings.filter((b) => b.totalFare > 0 && b.status !== 'cancelled');
  const sevaBookings = bookings.filter((b) => b.totalFare === 0 && b.status !== 'cancelled');
  const gmvPaise = paidBookings.reduce((acc, b) => acc + toPaise(b.totalFare), 0);
  const companionPayoutPaise = Math.round(gmvPaise * 0.82);
  const platformGrossMarginPaise = gmvPaise - companionPayoutPaise;
  const escalatedCount = cases.filter((c) => c.status === 'escalated').length;
  const openQueryCount = claims.reduce((acc, c) => acc + c.queries.filter((q) => q.status === 'open').length, 0);
  return {
    totalBookings,
    fillRatePct,
    sevaFreeCount: sevaBookings.length,
    gmvInr: fromPaise(gmvPaise),
    companionPayoutInr: fromPaise(companionPayoutPaise),
    platformMarginInr: fromPaise(platformGrossMarginPaise),
    marginPct: paidBookings.length > 0 ? 18 : 0,
    escalatedCount,
    openQueryCount,
  };
}

