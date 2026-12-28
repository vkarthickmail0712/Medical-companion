import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Download,
  FileText,
  History,
  Lock,
  LogOut,
  Save,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { HOSPITALS, formatINR, formatStatusLabel, getServiceById } from '../data/catalog';
import { isValidAbhaFormat, normalizeAbhaInput } from '../lib/recoveryEngine';
import type {
  AbhaIdentity,
  BookingRecord,
  InsuranceKycRecord,
  PatientProfile,
  PreferredLang,
} from '../types';

const PROFILE_SETTINGS_KEY = 'manithaneeyam_profile_settings_v1';

interface ProfileLocalSettings {
  preferredLang: PreferredLang;
  chronicConditions: string;
  consents: {
    reminders: boolean;
    careTeamPhotos: boolean;
    insurerSharing: boolean;
    optionalAnalytics: boolean;
  };
  notifications: {
    inApp: boolean;
    push: boolean;
    sms: boolean;
    whatsapp: boolean;
    quietStart: string;
    quietEnd: string;
    snoozeMins: 10 | 15 | 30;
  };
}

const DEFAULT_SETTINGS: ProfileLocalSettings = {
  preferredLang: 'en',
  chronicConditions: '',
  consents: {
    // Unticked by default per DPDP privacy guidance
    reminders: false,
    careTeamPhotos: false,
    insurerSharing: false,
    optionalAnalytics: false,
  },
  notifications: {
    inApp: true,
    push: true,
    sms: false,
    whatsapp: false,
    quietStart: '22:00',
    quietEnd: '07:00',
    snoozeMins: 15,
  },
};

function loadSettings(): ProfileLocalSettings {
  try {
    const raw = localStorage.getItem(PROFILE_SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ProfileLocalSettings>;
      return {
        preferredLang:
          parsed.preferredLang === 'ta' || parsed.preferredLang === 'hi' ? parsed.preferredLang : 'en',
        chronicConditions: typeof parsed.chronicConditions === 'string' ? parsed.chronicConditions : '',
        consents: {
          reminders: Boolean(parsed.consents?.reminders),
          careTeamPhotos: Boolean(parsed.consents?.careTeamPhotos),
          insurerSharing: Boolean(parsed.consents?.insurerSharing),
          optionalAnalytics: Boolean(parsed.consents?.optionalAnalytics),
        },
        notifications: {
          inApp: parsed.notifications?.inApp ?? true,
          push: parsed.notifications?.push ?? true,
          sms: Boolean(parsed.notifications?.sms),
          whatsapp: Boolean(parsed.notifications?.whatsapp),
          quietStart: parsed.notifications?.quietStart || '22:00',
          quietEnd: parsed.notifications?.quietEnd || '07:00',
          snoozeMins:
            parsed.notifications?.snoozeMins === 10 || parsed.notifications?.snoozeMins === 30
              ? parsed.notifications.snoozeMins
              : 15,
        },
      };
    }
  } catch {
    // ignore storage read error
  }
  return DEFAULT_SETTINGS;
}

interface ProfileViewProps {
  profile: PatientProfile;
  bookings: BookingRecord[];
  userEmail?: string | null;
  isSignedIn: boolean;
  abha?: AbhaIdentity;
  insuranceKyc?: InsuranceKycRecord;
  onSaveProfile: (next: PatientProfile) => Promise<void>;
  onSaveAbha?: (next: AbhaIdentity) => void;
  onSaveInsuranceKyc?: (next: InsuranceKycRecord) => Promise<void> | void;
  onOpenBooking: (booking: BookingRecord) => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenPortal?: (portal: 'track' | 'companion' | 'admin' | 'recovery') => void;
  onNotify?: (msg: string, tone?: 'ok' | 'alert') => void;
}

export function ProfileView({
  profile,
  bookings,
  userEmail,
  isSignedIn,
  abha,
  insuranceKyc,
  onSaveProfile,
  onSaveAbha,
  onSaveInsuranceKyc,
  onOpenBooking,
  onSignIn,
  onSignOut,
  onOpenPortal,
  onNotify,
}: ProfileViewProps) {
  const [form, setForm] = useState<PatientProfile>(profile);
  const [abhaInput, setAbhaInput] = useState(abha?.abhaNumber || '');
  const [abhaError, setAbhaError] = useState('');
  const [settings, setSettings] = useState<ProfileLocalSettings>(loadSettings);
  const [saving, setSaving] = useState(false);

  // Insurance quick card draft synced with shared insuranceKyc
  const [insurerDraft, setInsurerDraft] = useState(insuranceKyc?.insurerName || '');
  const [tpaDraft, setTpaDraft] = useState(insuranceKyc?.tpaName || '');
  const [policyDraft, setPolicyDraft] = useState(insuranceKyc?.policyNumber || '');
  const [sumInsuredDraft, setSumInsuredDraft] = useState(insuranceKyc?.sumInsured || '');
  const [schemeDraft, setSchemeDraft] = useState<InsuranceKycRecord['schemeType']>(
    insuranceKyc?.schemeType || 'Private Cashless',
  );

  // Confirmation modals
  const [confirmWithdrawOpen, setConfirmWithdrawOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  useEffect(() => {
    if (abha) setAbhaInput(abha.abhaNumber);
  }, [abha]);

  useEffect(() => {
    if (insuranceKyc) {
      setInsurerDraft(insuranceKyc.insurerName);
      setTpaDraft(insuranceKyc.tpaName);
      setPolicyDraft(insuranceKyc.policyNumber);
      setSumInsuredDraft(insuranceKyc.sumInsured);
      setSchemeDraft(insuranceKyc.schemeType);
    }
  }, [insuranceKyc]);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage write error
    }
  }, [settings]);

  useEffect(() => {
    if (!confirmWithdrawOpen && !confirmDeleteOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setConfirmWithdrawOpen(false);
        setConfirmDeleteOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmWithdrawOpen, confirmDeleteOpen]);

  const allergyList = form.allergies
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s && s.toLowerCase() !== 'none');

  const chronicList = settings.chronicConditions
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedAbha = normalizeAbhaInput(abhaInput);
    if (cleanedAbha && !isValidAbhaFormat(cleanedAbha)) {
      setAbhaError('Use 14-digit ABHA format: XX-XXXX-XXXX-XXXX');
      onNotify?.('Check your 14-digit ABHA format (XX-XXXX-XXXX-XXXX).', 'alert');
      return;
    }
    setAbhaInput(cleanedAbha);
    setAbhaError('');
    setSaving(true);
    try {
      await onSaveProfile(form);
      if (onSaveAbha && abha) {
        onSaveAbha({
          ...abha,
          abhaNumber: cleanedAbha,
          lastSyncedLabel: `Updated ${new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`,
        });
      }
      if (onSaveInsuranceKyc && insuranceKyc) {
        await onSaveInsuranceKyc({
          ...insuranceKyc,
          insurerName: insurerDraft.trim(),
          tpaName: tpaDraft.trim(),
          policyNumber: policyDraft.trim(),
          sumInsured: sumInsuredDraft.trim(),
          schemeType: schemeDraft,
          updatedAtMs: Date.now(),
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleExportMyData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      notice: 'Manitha Neeyam DPDP personal data export (local preview + synced profile)',
      profile: form,
      abhaNumber: abhaInput || null,
      insurancePolicy: {
        insurerName: insurerDraft,
        tpaName: tpaDraft,
        policyNumber: policyDraft,
        sumInsured: sumInsuredDraft,
        schemeType: schemeDraft,
      },
      preferences: settings,
      bookingsCount: bookings.length,
      bookings: bookings.map((b) => ({
        id: b.id,
        serviceType: b.serviceType,
        hospitalName: b.hospitalName,
        status: b.status,
        totalFare: b.totalFare,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `manitha-neeyam-my-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify?.('Personal data exported as JSON.');
  };

  const handleWithdrawAllConsents = () => {
    setSettings((prev) => ({
      ...prev,
      consents: {
        reminders: false,
        careTeamPhotos: false,
        insurerSharing: false,
        optionalAnalytics: false,
      },
    }));
    if (onSaveAbha && abha) {
      onSaveAbha({ ...abha, consentToShare: false });
    }
    setConfirmWithdrawOpen(false);
    onNotify?.('All optional DPDP consents withdrawn. Critical SOS safety remains active.');
  };

  const handleRequestDeletion = () => {
    try {
      localStorage.removeItem(PROFILE_SETTINGS_KEY);
    } catch {
      // ignore
    }
    setSettings(DEFAULT_SETTINGS);
    setConfirmDeleteOpen(false);
    onNotify?.('Local profile preferences cleared. For cloud account deletion, contact support from your verified email.');
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left column: 6 structured Profile & DPDP cards */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-5">
          {/* 1. Identity & Health ID Card */}
          <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-[#0F766E]">
                  <UserCircle className="w-5 h-5" />
                  <h2 className="font-display text-lg font-bold text-[#0F2429]">
                    Identity &amp; Health ID
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-[#4A6066] mt-0.5">
                  Core profile details, 14-digit ABHA identifier, and preferred display language.
                </p>
              </div>
              {isSignedIn ? (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="min-h-[44px] px-3.5 rounded-xl border border-[#DAE6E6] text-xs font-semibold text-[#4A6066] hover:text-[#DC2626] hover:bg-red-50 inline-flex items-center gap-1.5 shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="min-h-[44px] px-3.5 rounded-xl bg-[#0F766E] text-white text-xs font-semibold hover:bg-[#0D5F59] shrink-0"
                >
                  Sign in with Google
                </button>
              )}
            </div>

            {userEmail && (
              <div className="text-xs text-[#4A6066] bg-[#F6FAFA] border border-[#DAE6E6] rounded-xl px-3.5 py-2.5">
                Verified email: <span className="font-semibold text-[#0F2429]">{userEmail}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="prof-display-name" className="block text-xs font-medium text-[#4A6066] mb-1">Full Name *</label>
                <input
                  id="prof-display-name"
                  type="text"
                  required
                  maxLength={80}
                  value={form.displayName}
                  onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                />
              </div>
              <div>
                <label htmlFor="prof-phone" className="block text-xs font-medium text-[#4A6066] mb-1">Mobile Number</label>
                <input
                  id="prof-phone"
                  type="tel"
                  maxLength={24}
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="prof-abha" className="block text-xs font-medium text-[#4A6066] mb-1">
                  14-Digit ABHA Number (optional)
                </label>
                <input
                  id="prof-abha"
                  type="text"
                  placeholder="91-XXXX-XXXX-XXXX"
                  maxLength={20}
                  value={abhaInput}
                  onChange={(e) => {
                    setAbhaInput(e.target.value);
                    if (abhaError) setAbhaError('');
                  }}
                  aria-invalid={Boolean(abhaError)}
                  className={`w-full min-h-[44px] px-3 rounded-xl border bg-[#F6FAFA] text-sm font-mono tabular-nums ${
                    abhaError ? 'border-[#DC2626]' : 'border-[#DAE6E6]'
                  }`}
                />
                {abhaError && (
                  <p role="alert" className="text-[11px] font-medium text-[#DC2626] mt-1">{abhaError}</p>
                )}
              </div>
              <div>
                <label htmlFor="prof-lang" className="block text-xs font-medium text-[#4A6066] mb-1">Preferred Language</label>
                <select
                  id="prof-lang"
                  value={settings.preferredLang}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      preferredLang: e.target.value as PreferredLang,
                    }))
                  }
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                >
                  <option value="en">English</option>
                  <option value="ta">தமிழ் (Tamil)</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="prof-address" className="block text-xs font-medium text-[#4A6066] mb-1">Home Address</label>
                <input
                  id="prof-address"
                  type="text"
                  maxLength={220}
                  value={form.homeAddress}
                  onChange={(e) => setForm({ ...form, homeAddress: e.target.value })}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                />
              </div>
            </div>
          </section>

          {/* 2. Medical Safety Snapshot */}
          <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#0F766E]">
              <ShieldAlert className="w-5 h-5" />
              <h2 className="font-display text-base font-bold text-[#0F2429]">
                Medical Safety Snapshot
              </h2>
            </div>

            {allergyList.length > 0 && (
              <div className="rounded-xl bg-[#FEF2F2] border border-red-200 px-3.5 py-2.5 flex items-start gap-2 text-xs text-[#991B1B]">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#DC2626]" />
                <div>
                  <span className="font-bold">Drug / Allergy Alert:</span> {allergyList.join(' · ')}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="prof-age" className="block text-xs font-medium text-[#4A6066] mb-1">Age (years)</label>
                <input
                  id="prof-age"
                  type="number"
                  min={0}
                  max={130}
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="prof-blood-group" className="block text-xs font-medium text-[#4A6066] mb-1">Blood Group</label>
                <select
                  id="prof-blood-group"
                  value={form.bloodGroup}
                  onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                >
                  {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="prof-allergies" className="block text-xs font-medium text-[#4A6066] mb-1">
                  Known Allergies (comma-separated)
                </label>
                <input
                  id="prof-allergies"
                  type="text"
                  maxLength={240}
                  placeholder="e.g., Penicillin, Sulfa"
                  value={form.allergies}
                  onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                />
              </div>
              <div>
                <label htmlFor="prof-chronic" className="block text-xs font-medium text-[#4A6066] mb-1">
                  Chronic Conditions (optional)
                </label>
                <input
                  id="prof-chronic"
                  type="text"
                  maxLength={200}
                  placeholder="e.g., Type 2 Diabetes, Hypertension"
                  value={settings.chronicConditions}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, chronicConditions: e.target.value }))
                  }
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                />
              </div>
              <div>
                <label htmlFor="prof-mobility" className="block text-xs font-medium text-[#4A6066] mb-1">Mobility Needs</label>
                <input
                  id="prof-mobility"
                  type="text"
                  maxLength={120}
                  value={form.mobilityNeeds}
                  onChange={(e) => setForm({ ...form, mobilityNeeds: e.target.value })}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                />
              </div>
              <div>
                <label htmlFor="prof-hospital" className="block text-xs font-medium text-[#4A6066] mb-1">Preferred Hospital</label>
                <select
                  id="prof-hospital"
                  value={form.preferredHospital}
                  onChange={(e) => setForm({ ...form, preferredHospital: e.target.value })}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                >
                  {HOSPITALS.map((h) => (
                    <option key={h.id} value={h.name}>
                      {h.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {chronicList.length > 0 && (
              <div className="text-xs text-[#4A6066]">
                <span className="font-semibold text-[#0F2429]">Active tags:</span>{' '}
                {chronicList.join(' · ')}
              </div>
            )}
          </section>

          {/* 3. Emergency Contact & Family Caregiver Access */}
          <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-[#DC2626]">
                <Users className="w-5 h-5" />
                <h2 className="font-display text-base font-bold text-[#0F2429]">
                  Emergency Contact &amp; Caregivers
                </h2>
              </div>
              {onOpenPortal && (
                <button
                  type="button"
                  onClick={() => onOpenPortal('recovery')}
                  className="min-h-[36px] px-2 text-xs font-semibold text-[#0F766E] hover:underline whitespace-nowrap"
                >
                  Manage Caregivers
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="prof-ec-name" className="block text-xs font-medium text-[#4A6066] mb-1">
                  Emergency Contact Name
                </label>
                <input
                  id="prof-ec-name"
                  type="text"
                  maxLength={80}
                  value={form.emergencyContactName}
                  onChange={(e) => setForm({ ...form, emergencyContactName: e.target.value })}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                />
              </div>
              <div>
                <label htmlFor="prof-ec-phone" className="block text-xs font-medium text-[#4A6066] mb-1">
                  Emergency Contact Phone
                </label>
                <input
                  id="prof-ec-phone"
                  type="tel"
                  maxLength={24}
                  value={form.emergencyContactPhone}
                  onChange={(e) => setForm({ ...form, emergencyContactPhone: e.target.value })}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm tabular-nums"
                />
              </div>
            </div>
          </section>

          {/* 4. Insurance & Policy Card */}
          <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#0F766E]">
              <FileText className="w-5 h-5" />
              <h2 className="font-display text-base font-bold text-[#0F2429]">
                Insurance Policy Card
              </h2>
            </div>
            <p className="text-xs text-[#4A6066]">
              Synced with your ABHA &amp; KYC Locker so claim desks do not need policy numbers retyped.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="prof-insurer" className="block text-xs font-medium text-[#4A6066] mb-1">Insurer Name</label>
                <input
                  id="prof-insurer"
                  type="text"
                  placeholder="e.g., Star Health, HDFC ERGO"
                  value={insurerDraft}
                  onChange={(e) => setInsurerDraft(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                />
              </div>
              <div>
                <label htmlFor="prof-tpa" className="block text-xs font-medium text-[#4A6066] mb-1">TPA Name</label>
                <input
                  id="prof-tpa"
                  type="text"
                  placeholder="e.g., Medi Assist, In-house"
                  value={tpaDraft}
                  onChange={(e) => setTpaDraft(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                />
              </div>
              <div>
                <label htmlFor="prof-policy" className="block text-xs font-medium text-[#4A6066] mb-1">Policy Number</label>
                <input
                  id="prof-policy"
                  type="text"
                  placeholder="POL-XXXX-XXXX"
                  value={policyDraft}
                  onChange={(e) => setPolicyDraft(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="prof-sum-insured" className="block text-xs font-medium text-[#4A6066] mb-1">Sum Insured (INR)</label>
                <input
                  id="prof-sum-insured"
                  type="text"
                  placeholder="e.g., ₹5,00,000"
                  value={sumInsuredDraft}
                  onChange={(e) => setSumInsuredDraft(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm tabular-nums"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="prof-scheme" className="block text-xs font-medium text-[#4A6066] mb-1">Coverage Type</label>
                <select
                  id="prof-scheme"
                  value={schemeDraft}
                  onChange={(e) => setSchemeDraft(e.target.value as InsuranceKycRecord['schemeType'])}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                >
                  <option value="Private Cashless">Private Cashless</option>
                  <option value="CMCHIS (State)">CMCHIS (State)</option>
                  <option value="PM-JAY (Central)">PM-JAY (Central)</option>
                  <option value="CGHS / ECHS">CGHS / ECHS</option>
                  <option value="Reimbursement">Reimbursement</option>
                </select>
              </div>
            </div>
          </section>

          {/* 5. DPDP Privacy & Consent Center */}
          <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#0F766E]">
              <Lock className="w-5 h-5" />
              <h2 className="font-display text-base font-bold text-[#0F2429]">
                DPDP Privacy &amp; Consent Center
              </h2>
            </div>
            <p className="text-xs text-[#4A6066]">
              Optional consents start unticked by default. You can export your data or withdraw consent anytime.
            </p>
            <div className="divide-y divide-[#EEF4F4]">
              {([
                [
                  'reminders',
                  'Recovery Reminders',
                  'Allow scheduled medication, dressing, and follow-up nudges for active recovery timelines.',
                ],
                [
                  'careTeamPhotos',
                  'Care-Team Wound Photo Sharing',
                  'Allow uploaded symptom photos to be visible strictly to your assigned hospital doctor/nurse (logged).',
                ],
                [
                  'insurerSharing',
                  'Insurer / TPA Record Sharing',
                  'Allow pre-auth packets, discharge summaries, and claim replies to be routed to your selected TPA.',
                ],
                [
                  'optionalAnalytics',
                  'Optional Service Analytics',
                  'Help improve navigation speed and readability with de-identified app usage metrics.',
                ],
              ] as const).map(([key, title, purpose]) => (
                <label
                  key={key}
                  className="flex items-start gap-3 py-3 cursor-pointer min-h-[44px]"
                >
                  <input
                    type="checkbox"
                    checked={settings.consents[key]}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        consents: { ...prev.consents, [key]: e.target.checked },
                      }))
                    }
                    className="mt-0.5 w-5 h-5 accent-[#0F766E] shrink-0"
                  />
                  <div className="text-xs leading-relaxed">
                    <div className="font-semibold text-[#0F2429]">{title}</div>
                    <div className="text-[#4A6066]">{purpose}</div>
                  </div>
                </label>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={handleExportMyData}
                className="min-h-[42px] px-3.5 rounded-xl bg-[#E6F4F3] hover:bg-teal-100 text-[#0F766E] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Export My Data (JSON)
              </button>
              <button
                type="button"
                onClick={() => setConfirmWithdrawOpen(true)}
                className="min-h-[42px] px-3.5 rounded-xl border border-amber-300 bg-[#FFFBEB] hover:bg-amber-100 text-[#92400E] text-xs font-semibold"
              >
                Withdraw Consent
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(true)}
                className="min-h-[42px] px-3.5 rounded-xl border border-red-200 bg-[#FEF2F2] hover:bg-red-100 text-[#DC2626] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Request Account Deletion
              </button>
            </div>
          </section>

          {/* 6. Notification Preferences */}
          <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#0F766E]">
              <Bell className="w-5 h-5" />
              <h2 className="font-display text-base font-bold text-[#0F2429]">
                Notification Preferences
              </h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {([
                ['inApp', 'In-App'],
                ['push', 'Push'],
                ['sms', 'SMS'],
                ['whatsapp', 'WhatsApp'],
              ] as const).map(([key, label]) => (
                <label
                  key={key}
                  className="min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] flex items-center gap-2 text-xs font-medium text-[#0F2429] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={settings.notifications[key]}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        notifications: { ...prev.notifications, [key]: e.target.checked },
                      }))
                    }
                    className="w-4 h-4 accent-[#0F766E]"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="prof-quiet-start" className="block text-xs font-medium text-[#4A6066] mb-1">Quiet Hours Start</label>
                <input
                  id="prof-quiet-start"
                  type="time"
                  value={settings.notifications.quietStart}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      notifications: { ...prev.notifications, quietStart: e.target.value },
                    }))
                  }
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="prof-quiet-end" className="block text-xs font-medium text-[#4A6066] mb-1">Quiet Hours End</label>
                <input
                  id="prof-quiet-end"
                  type="time"
                  value={settings.notifications.quietEnd}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      notifications: { ...prev.notifications, quietEnd: e.target.value },
                    }))
                  }
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="prof-snooze" className="block text-xs font-medium text-[#4A6066] mb-1">Medication Snooze</label>
                <select
                  id="prof-snooze"
                  value={settings.notifications.snoozeMins}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      notifications: {
                        ...prev.notifications,
                        snoozeMins: Number(e.target.value) as 10 | 15 | 30,
                      },
                    }))
                  }
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm tabular-nums"
                >
                  <option value={10}>10 minutes</option>
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                </select>
              </div>
            </div>
            <p className="text-[11px] text-[#4A6066]">
              Critical medication reminders and red-flag safety alerts override quiet hours and marketing opt-out.
            </p>
          </section>

          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto min-h-[46px] px-6 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving profile...' : 'Save All Profile Settings'}
          </button>
        </form>

        {/* Right column: Visits & Portals */}
        <div className="lg:col-span-5 bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[#0F766E]" />
            <h3 className="font-display text-base font-semibold text-[#0F2429]">
              Your Visits &amp; Invoices
            </h3>
          </div>
          {bookings.length === 0 ? (
            <p className="text-sm text-[#4A6066] py-6 text-center">
              No hospital visits booked yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {bookings.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onOpenBooking(b)}
                  className="w-full text-left p-3.5 rounded-xl border border-[#DAE6E6] hover:border-[#0F766E] bg-[#F6FAFA]/60 hover:bg-[#E6F4F3]/30 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#0F2429] truncate">
                      {getServiceById(b.serviceType).shortLabel}
                    </span>
                    <span className="text-sm font-bold text-[#0F2429] tabular-nums shrink-0">
                      {formatINR(b.totalFare)}
                    </span>
                  </div>
                  <div className="text-xs text-[#4A6066] truncate mt-0.5">{b.hospitalName}</div>
                  <div className="text-[11px] text-[#4A6066] mt-1 tabular-nums">
                    {b.companionName} · {formatStatusLabel(b.status)} · {b.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
                  </div>
                </button>
              ))}
            </div>
          )}

          {onOpenPortal && (
            <div className="pt-4 border-t border-[#EEF4F4] space-y-2.5">
              <div className="text-xs font-semibold text-[#4A6066] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0F766E]" />
                Switch Portal
              </div>
              <div className="grid grid-cols-2 gap-2">
                {([
                  ['recovery', 'Recovery & Claims'],
                  ['track', 'Live Track'],
                  ['companion', 'Companion App'],
                  ['admin', 'Safety Desk'],
                ] as const).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onOpenPortal(key)}
                    className="min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] hover:border-[#0F766E] bg-[#F6FAFA] text-xs font-semibold text-[#0F2429] text-left"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 7. Clinical Disclaimer Footer */}
      <footer className="text-xs text-[#4A6066] bg-[#EEF4F4]/70 rounded-2xl px-4 py-3 leading-relaxed">
        Your treating surgeon&apos;s written discharge summary and medication chart always override app templates. For medical emergencies, call <strong className="text-[#0F2429]">108 / 112</strong> or go to the nearest ER immediately.
      </footer>

      {/* Withdraw Consent Confirmation Modal */}
      {confirmWithdrawOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Withdraw optional consents confirmation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmWithdrawOpen(false);
          }}
          className="fixed inset-0 z-50 bg-[#0F2429]/50 p-4 flex items-center justify-center"
        >
          <div className="w-full max-w-md bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display text-base font-bold text-[#0F2429]">
                Withdraw Optional Consents?
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setConfirmWithdrawOpen(false)}
                className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-[#EEF4F4] inline-flex items-center justify-center text-[#4A6066]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#4A6066] leading-relaxed">
              This turns off reminders, wound-photo sharing with the care team, insurer/TPA sharing, and optional analytics. Existing bookings and SOS safety remain intact.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmWithdrawOpen(false)}
                className="min-h-[44px] px-4 rounded-xl border border-[#DAE6E6] text-xs font-semibold text-[#0F2429]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleWithdrawAllConsents}
                className="min-h-[44px] px-4 rounded-xl bg-[#D97706] hover:bg-amber-700 text-white text-xs font-semibold"
              >
                Confirm Withdraw
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Request Account Deletion Modal */}
      {confirmDeleteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Request account deletion confirmation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmDeleteOpen(false);
          }}
          className="fixed inset-0 z-50 bg-[#0F2429]/50 p-4 flex items-center justify-center"
        >
          <div className="w-full max-w-md bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display text-base font-bold text-[#DC2626]">
                Request Account Deletion
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setConfirmDeleteOpen(false)}
                className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-[#EEF4F4] inline-flex items-center justify-center text-[#4A6066]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#4A6066] leading-relaxed">
              Clearing local preferences resets DPDP toggles and chronic condition tags on this browser. Export your JSON data first if you need a copy.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(false)}
                className="min-h-[44px] px-4 rounded-xl border border-[#DAE6E6] text-xs font-semibold text-[#0F2429]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRequestDeletion}
                className="min-h-[44px] px-4 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white text-xs font-semibold"
              >
                Clear Local Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
