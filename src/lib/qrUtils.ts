import QRCode from 'qrcode';

export type ManithaQrKind = 'visit' | 'abha_er' | 'donor' | 'pass';

export interface VisitQrInput {
  kind: 'visit';
  bookingId: string;
  shareCode: string;
  hospitalName: string;
  companionName: string;
  patientName: string;
  otpHint: string;
  startOtp?: string;
}

export interface AbhaErQrInput {
  kind: 'abha_er';
  patientName: string;
  bloodGroup: string;
  abhaNumber: string;
  allergies: string;
  emergencyPhone: string;
  preferredHospital: string;
}

export interface DonorQrInput {
  kind: 'donor';
  donorId: string;
  name: string;
  bloodOrOrgan: string;
  city: string;
  registryType: string;
  emergencyLine: string;
}

export interface PassQrInput {
  kind: 'pass';
  memberId: string;
  memberName: string;
  planName: string;
  status: string;
  familyCount: number;
  renewalDate: string;
}

export type ManithaQrPayloadInput =
  | VisitQrInput
  | AbhaErQrInput
  | DonorQrInput
  | PassQrInput;

export interface ParsedManithaQrResult {
  isManithaQr: boolean;
  checksumValid: boolean;
  kind: ManithaQrKind | 'booking_code' | 'external_url' | 'text';
  title: string;
  subtitle: string;
  summaryLines: Array<{ label: string; value: string }>;
  rawSafe: string;
  visitBookingId?: string;
  visitShareCode?: string;
  visitStartOtp?: string;
  abhaNumber?: string;
  donorId?: string;
  memberId?: string;
}

export const QR_PREFIX = 'MNYQR1|';

export function sanitizeQrText(input: unknown, maxLen = 120): string {
  return String(input ?? '')
    .replace(/[\u0000-\u001F\u007F<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

/**
 * Deterministic 24-bit FNV-1a integrity checksum rendered as 6 uppercase hex characters.
 * Lets offline hospital desks and Field Companions detect truncated or tampered QR strings.
 */
export function computeQrChecksum(canonicalBody: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < canonicalBody.length; i += 1) {
    hash ^= canonicalBody.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).toUpperCase().padStart(8, '0').slice(0, 6);
}

function buildCanonicalMap(input: ManithaQrPayloadInput): Record<string, string | number> {
  switch (input.kind) {
    case 'visit':
      return {
        k: 'visit',
        bid: sanitizeQrText(input.bookingId, 32),
        sc: sanitizeQrText(input.shareCode, 24),
        h: sanitizeQrText(input.hospitalName, 56),
        c: sanitizeQrText(input.companionName, 40),
        p: sanitizeQrText(input.patientName, 40),
        oh: sanitizeQrText(input.otpHint, 12),
        ...(input.startOtp ? { otp: sanitizeQrText(input.startOtp, 6) } : {}),
      };
    case 'abha_er':
      return {
        k: 'abha_er',
        p: sanitizeQrText(input.patientName, 44),
        bg: sanitizeQrText(input.bloodGroup || 'Unknown', 16),
        ab: sanitizeQrText(input.abhaNumber || 'Pending ABHA', 24),
        al: sanitizeQrText(input.allergies || 'None reported', 64),
        em: sanitizeQrText(input.emergencyPhone || '108', 24),
        h: sanitizeQrText(input.preferredHospital || 'Nearest Emergency Center', 52),
      };
    case 'donor':
      return {
        k: 'donor',
        id: sanitizeQrText(input.donorId, 28),
        n: sanitizeQrText(input.name, 48),
        bo: sanitizeQrText(input.bloodOrOrgan, 56),
        ct: sanitizeQrText(input.city, 44),
        rt: sanitizeQrText(input.registryType, 40),
        el: sanitizeQrText(input.emergencyLine, 32),
      };
    case 'pass':
      return {
        k: 'pass',
        mid: sanitizeQrText(input.memberId, 28),
        n: sanitizeQrText(input.memberName, 44),
        pl: sanitizeQrText(input.planName, 48),
        st: sanitizeQrText(input.status, 16),
        fc: Math.max(0, Math.min(20, Number(input.familyCount) || 0)),
        rn: sanitizeQrText(input.renewalDate, 24),
      };
  }
}

function stableJsonStringify(map: Record<string, string | number>): string {
  const keys = Object.keys(map).sort();
  const ordered: Record<string, string | number> = {};
  for (const key of keys) {
    ordered[key] = map[key];
  }
  return JSON.stringify(ordered);
}

export function encodeManithaQrPayload(input: ManithaQrPayloadInput): string {
  const canonical = buildCanonicalMap(input);
  const bodyStr = stableJsonStringify(canonical);
  const chk = computeQrChecksum(bodyStr);
  const full = { ...canonical, chk };
  return `${QR_PREFIX}${JSON.stringify(full)}`;
}

export function parseManithaQrPayload(rawInput: string): ParsedManithaQrResult {
  const trimmed = String(rawInput ?? '').trim();
  const rawSafe = sanitizeQrText(trimmed, 420);

  if (!rawSafe) {
    return {
      isManithaQr: false,
      checksumValid: false,
      kind: 'text',
      title: 'Empty QR Payload',
      subtitle: 'No readable data found',
      summaryLines: [],
      rawSafe: '',
    };
  }

  if (trimmed.startsWith(QR_PREFIX)) {
    const jsonPart = trimmed.slice(QR_PREFIX.length);
    try {
      const parsed = JSON.parse(jsonPart) as Record<string, unknown>;
      const chkProvided = sanitizeQrText(parsed.chk, 12);
      const withoutChk: Record<string, string | number> = {};
      for (const [k, v] of Object.entries(parsed)) {
        if (k === 'chk') continue;
        if (typeof v === 'number') {
          withoutChk[k] = Number.isFinite(v) ? v : 0;
        } else {
          withoutChk[k] = sanitizeQrText(v, 80);
        }
      }
      const expectedChk = computeQrChecksum(stableJsonStringify(withoutChk));
      const checksumValid = Boolean(chkProvided) && chkProvided === expectedChk;
      const kind = String(withoutChk.k || '');

      if (kind === 'visit') {
        const bookingId = sanitizeQrText(withoutChk.bid, 32);
        const shareCode = sanitizeQrText(withoutChk.sc, 24);
        const hospitalName = sanitizeQrText(withoutChk.h, 56);
        const companionName = sanitizeQrText(withoutChk.c, 40);
        const patientName = sanitizeQrText(withoutChk.p, 40);
        const otpHint = sanitizeQrText(withoutChk.oh, 12);
        const startOtp = withoutChk.otp ? sanitizeQrText(withoutChk.otp, 6) : undefined;
        return {
          isManithaQr: true,
          checksumValid,
          kind: 'visit',
          title: `Visit Handshake Pass · ${bookingId || shareCode}`,
          subtitle: checksumValid ? 'Verified Manitha Neeyam Visit QR' : 'Checksum mismatch — verify manually',
          summaryLines: [
            { label: 'Booking ID', value: bookingId || '—' },
            { label: 'Patient', value: patientName || '—' },
            { label: 'Companion', value: companionName || '—' },
            { label: 'Hospital', value: hospitalName || '—' },
            { label: 'Share Code', value: shareCode || '—' },
            { label: 'OTP Check', value: otpHint || '—' },
          ],
          rawSafe,
          visitBookingId: bookingId,
          visitShareCode: shareCode,
          visitStartOtp: startOtp,
        };
      }

      if (kind === 'abha_er') {
        const patientName = sanitizeQrText(withoutChk.p, 44);
        const bloodGroup = sanitizeQrText(withoutChk.bg, 16);
        const abhaNumber = sanitizeQrText(withoutChk.ab, 24);
        const allergies = sanitizeQrText(withoutChk.al, 64);
        const emergencyPhone = sanitizeQrText(withoutChk.em, 24);
        const preferredHospital = sanitizeQrText(withoutChk.h, 52);
        return {
          isManithaQr: true,
          checksumValid,
          kind: 'abha_er',
          title: `ABHA & Emergency Readout · ${patientName}`,
          subtitle: checksumValid ? 'Verified Manitha Neeyam Emergency ID' : 'Checksum mismatch — verify manually',
          summaryLines: [
            { label: 'Patient', value: patientName || '—' },
            { label: 'Blood Group', value: bloodGroup || '—' },
            { label: 'ABHA Number', value: abhaNumber || '—' },
            { label: 'Known Allergies', value: allergies || 'None reported' },
            { label: 'ICE Phone', value: emergencyPhone || '108' },
            { label: 'Hospital', value: preferredHospital || '—' },
          ],
          rawSafe,
          abhaNumber,
        };
      }

      if (kind === 'donor') {
        const donorId = sanitizeQrText(withoutChk.id, 28);
        const name = sanitizeQrText(withoutChk.n, 48);
        const bloodOrOrgan = sanitizeQrText(withoutChk.bo, 56);
        const city = sanitizeQrText(withoutChk.ct, 44);
        const registryType = sanitizeQrText(withoutChk.rt, 40);
        const emergencyLine = sanitizeQrText(withoutChk.el, 32);
        return {
          isManithaQr: true,
          checksumValid,
          kind: 'donor',
          title: `Donor / Volunteer Pledge · ${name}`,
          subtitle: checksumValid ? 'Verified Manitha Neeyam Registry QR' : 'Checksum mismatch — verify manually',
          summaryLines: [
            { label: 'Registry ID', value: donorId || '—' },
            { label: 'Name', value: name || '—' },
            { label: 'Group / Pledge', value: bloodOrOrgan || '—' },
            { label: 'City / State', value: city || '—' },
            { label: 'Track', value: registryType || '—' },
            { label: 'Coordinator Line', value: emergencyLine || '—' },
          ],
          rawSafe,
          donorId,
        };
      }

      if (kind === 'pass') {
        const memberId = sanitizeQrText(withoutChk.mid, 28);
        const memberName = sanitizeQrText(withoutChk.n, 44);
        const planName = sanitizeQrText(withoutChk.pl, 48);
        const status = sanitizeQrText(withoutChk.st, 16);
        const familyCount = Number(withoutChk.fc || 0);
        const renewalDate = sanitizeQrText(withoutChk.rn, 24);
        return {
          isManithaQr: true,
          checksumValid,
          kind: 'pass',
          title: `Care Pass · ${memberName}`,
          subtitle: checksumValid ? 'Verified Manitha Neeyam Membership QR' : 'Checksum mismatch — verify manually',
          summaryLines: [
            { label: 'Member ID', value: memberId || '—' },
            { label: 'Holder', value: memberName || '—' },
            { label: 'Plan Tier', value: planName || '—' },
            { label: 'Status', value: status || 'active' },
            { label: 'Family Covered', value: `${familyCount} member(s)` },
            { label: 'Next Renewal', value: renewalDate || '—' },
          ],
          rawSafe,
          memberId,
        };
      }
    } catch {
      return {
        isManithaQr: true,
        checksumValid: false,
        kind: 'text',
        title: 'Corrupted Manitha Neeyam QR',
        subtitle: 'Payload structure could not be verified',
        summaryLines: [{ label: 'Raw Preview', value: rawSafe }],
        rawSafe,
      };
    }
  }

  // Fallback 1: Direct Visit Share Code or Booking ID like MNY-8492 / BK-2041
  const codeMatch = rawSafe.match(/\b((?:MNY|BK)-[A-Z0-9]{4,10})\b/i);
  if (codeMatch) {
    const code = codeMatch[1].toUpperCase();
    return {
      isManithaQr: true,
      checksumValid: false,
      kind: 'booking_code',
      title: `Visit Reference Code · ${code}`,
      subtitle: 'Quick booking lookup code (unverified unsigned string)',
      summaryLines: [{ label: 'Code', value: code }],
      rawSafe,
      visitShareCode: code.startsWith('MNY-') ? code : undefined,
      visitBookingId: code.startsWith('BK-') ? code : undefined,
    };
  }

  // Fallback 2: Standard HTTPS URL
  if (/^https?:\/\//i.test(rawSafe)) {
    return {
      isManithaQr: false,
      checksumValid: false,
      kind: 'external_url',
      title: 'External Web QR Code',
      subtitle: 'Inspect URL carefully before opening',
      summaryLines: [{ label: 'URL', value: rawSafe }],
      rawSafe,
    };
  }

  return {
    isManithaQr: false,
    checksumValid: false,
    kind: 'text',
    title: 'Plain Text QR Code',
    subtitle: 'Standard text content',
    summaryLines: [{ label: 'Content', value: rawSafe }],
    rawSafe,
  };
}

export async function generateQrPngDataUrl(text: string, width = 320): Promise<string> {
  return QRCode.toDataURL(text, {
    errorCorrectionLevel: 'M',
    margin: 2,
    width,
    color: {
      dark: '#0F2429',
      light: '#FFFFFF',
    },
  });
}

export async function generateQrSvg(text: string, width = 280): Promise<string> {
  return QRCode.toString(text, {
    type: 'svg',
    errorCorrectionLevel: 'M',
    margin: 2,
    width,
    color: {
      dark: '#0F2429',
      light: '#FFFFFF',
    },
  });
}

export function downloadQrPng(dataUrl: string, filename: string): void {
  if (!dataUrl || typeof document === 'undefined') return;
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '-');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = safeName.endsWith('.png') ? safeName : `${safeName}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
