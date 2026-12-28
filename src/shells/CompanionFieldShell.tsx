import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  IndianRupee,
  KeyRound,
  MessageSquare,
  Phone,
  Power,
  QrCode,
  ScanLine,
  Send,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Wallet,
} from 'lucide-react';
import { BreadcrumbBar } from '../components/shared/BreadcrumbBar';
import { QrPassModal, QrScannerModal } from '../components/shared/QrPassModal';
import { MILESTONES, formatINR, formatStatusLabel, getServiceById } from '../data/catalog';
import { fromPaise, toPaise } from '../lib/recoveryEngine';
import type { BookingRecord, ChatMessage, CompanionProfile } from '../types';

export type CompanionShellTab = 'jobs' | 'active_visit' | 'earnings' | 'kyc_safety';

interface CompanionFieldShellProps {
  companionProfile: CompanionProfile;
  online: boolean;
  onToggleOnline: () => void;
  bookings: BookingRecord[];
  activeBooking: BookingRecord | null;
  messages: ChatMessage[];
  onSelectBooking: (booking: BookingRecord) => void;
  onAcceptRequest: (booking: BookingRecord) => void;
  onDeclineRequest: (booking: BookingRecord) => void;
  onTriggerSos: (booking: BookingRecord) => void;
  onVerifyStartOtp: (booking: BookingRecord, otp: string) => boolean;
  onVerifyEndOtp: (booking: BookingRecord, otp: string) => boolean;
  onToggleMilestone: (booking: BookingRecord, milestoneId: string) => void;
  onSaveCareLog: (
    booking: BookingRecord,
    payload: {
      vitalsBp: string;
      vitalsTemp: string;
      vitalsSpo2: string;
      vitalsPulse: string;
      doctorNotes: string;
      prescriptionSummary: string;
    },
  ) => void;
  onSendMessage: (text: string, role: 'patient' | 'companion') => Promise<void>;
  onOpenSosModal: () => void;
  onReturnHome?: () => void;
}

const TRAINING_MODULES = [
  { id: 'tm_1', title: 'Elderly Wheelchair & Ramp Handling', status: 'Completed · 100%', duration: '15 min' },
  { id: 'tm_2', title: 'Non-Clinical Scope & Red-Flag Escalation (108)', status: 'Completed · 100%', duration: '20 min' },
  { id: 'tm_3', title: 'Hospital OPD Queue & Insurance TPA Etiquette', status: 'Completed · 100%', duration: '15 min' },
  { id: 'tm_4', title: 'DPDP Patient Privacy & Zero Photo Storage Rule', status: 'Completed · 100%', duration: '10 min' },
];

export function CompanionFieldShell({
  companionProfile,
  online,
  onToggleOnline,
  bookings,
  activeBooking,
  messages,
  onSelectBooking,
  onAcceptRequest,
  onDeclineRequest,
  onTriggerSos,
  onVerifyStartOtp,
  onVerifyEndOtp,
  onToggleMilestone,
  onSaveCareLog,
  onSendMessage,
  onOpenSosModal,
  onReturnHome,
}: CompanionFieldShellProps) {
  const [tab, setTab] = useState<CompanionShellTab>('jobs');
  const [startOtpInput, setStartOtpInput] = useState('');
  const [endOtpInput, setEndOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');
  const [vitalsBp, setVitalsBp] = useState(activeBooking?.vitalsBp || '');
  const [vitalsTemp, setVitalsTemp] = useState(activeBooking?.vitalsTemp || '');
  const [vitalsSpo2, setVitalsSpo2] = useState(activeBooking?.vitalsSpo2 || '');
  const [vitalsPulse, setVitalsPulse] = useState(activeBooking?.vitalsPulse || '');
  const [doctorNotes, setDoctorNotes] = useState(activeBooking?.doctorNotes || '');
  const [prescriptionSummary, setPrescriptionSummary] = useState(activeBooking?.prescriptionSummary || '');
  const [chatText, setChatText] = useState('');
  const [showCompanionQr, setShowCompanionQr] = useState(false);
  const [showVisitScanner, setShowVisitScanner] = useState(false);

  const incomingRequests = useMemo(
    () => bookings.filter((b) => b.status === 'requested'),
    [bookings],
  );
  const activeShifts = useMemo(
    () => bookings.filter((b) => ['assigned', 'en_route', 'arrived', 'in_progress'].includes(b.status)),
    [bookings],
  );
  const completedShifts = useMemo(
    () => bookings.filter((b) => b.status === 'completed'),
    [bookings],
  );
  const escrowedShifts = useMemo(
    () => bookings.filter((b) => ['assigned', 'en_route', 'arrived', 'in_progress'].includes(b.status) && b.totalFare > 0),
    [bookings],
  );

  const selected = activeBooking || activeShifts[0] || bookings[0] || null;

  const grossPaidCompleted = fromPaise(
    completedShifts.reduce((acc, b) => acc + Math.round(toPaise(b.totalFare) * 0.82), 0),
  );
  const tdsDeductedInr = fromPaise(Math.round(toPaise(grossPaidCompleted) * 0.01));
  const netSettledInr = fromPaise(toPaise(grossPaidCompleted) - toPaise(tdsDeductedInr));
  const escrowPendingInr = fromPaise(
    escrowedShifts.reduce((acc, b) => acc + Math.round(toPaise(b.totalFare) * 0.82), 0),
  );

  const handleLoadSelected = (b: BookingRecord) => {
    onSelectBooking(b);
    setVitalsBp(b.vitalsBp || '');
    setVitalsTemp(b.vitalsTemp || '');
    setVitalsSpo2(b.vitalsSpo2 || '');
    setVitalsPulse(b.vitalsPulse || '');
    setDoctorNotes(b.doctorNotes || '');
    setPrescriptionSummary(b.prescriptionSummary || '');
    setOtpError('');
    setTab('active_visit');
  };

  return (
    <div className="space-y-5 pb-24">
      {/* Persistent Companion Top Bar */}
      <div className="bg-white border border-[#CBD5E1] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-[#0F766E]">
            Verified Field Companion · {companionProfile.badgeNumber}
          </div>
          <h1 className="font-display text-lg font-bold text-[#0F172A] truncate">
            {companionProfile.name} · {companionProfile.area}
          </h1>
          <div className="text-xs text-[#475569]">
            Rating {companionProfile.rating.toFixed(1)} · {companionProfile.totalVisits} shifts · {companionProfile.kycVerified ? 'KYC & Police Verified' : 'KYC Verification Pending'}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() => setShowCompanionQr(true)}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#0F766E] text-[#0F172A] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <QrCode className="w-4 h-4 text-[#0F766E]" />
            My ID QR
          </button>
          <button
            type="button"
            onClick={onToggleOnline}
            className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
              online
                ? 'bg-[#0F766E] hover:bg-[#0F5156] text-white'
                : 'bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] border border-[#CBD5E1]'
            }`}
          >
            <Power className="w-4 h-4" />
            {online ? 'Online' : 'Offline'}
          </button>
          <button
            type="button"
            onClick={onOpenSosModal}
            className="min-h-[44px] px-4 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <ShieldAlert className="w-4 h-4" />
            SOS / Helpline
          </button>
        </div>
      </div>

      <BreadcrumbBar
        items={[
          ...(onReturnHome ? [{ id: 'bc-root', label: 'Home', onClick: onReturnHome }] : []),
          { id: 'bc-comp', label: 'Field Companion', onClick: () => setTab('jobs') },
          {
            id: `bc-tab-${tab}`,
            label:
              tab === 'jobs'
                ? 'Incoming Jobs'
                : tab === 'active_visit'
                  ? 'Active Visit'
                  : tab === 'earnings'
                    ? 'Earnings & UTR'
                    : 'KYC & Safety',
          },
        ]}
        menuLabel="Navigate"
        menuGroups={[
          {
            id: 'comp-tabs',
            label: 'Field Companion Workspace',
            items: [
              { id: 'ct-jobs', label: `Incoming Jobs (${incomingRequests.length})`, active: tab === 'jobs', onSelect: () => setTab('jobs') },
              { id: 'ct-active', label: `Active Visit (${activeShifts.length})`, active: tab === 'active_visit', onSelect: () => setTab('active_visit') },
              { id: 'ct-earn', label: 'Earnings & UTR', active: tab === 'earnings', onSelect: () => setTab('earnings') },
              { id: 'ct-kyc', label: 'KYC & Safety', active: tab === 'kyc_safety', onSelect: () => setTab('kyc_safety') },
            ],
          },
        ]}
        rightAction={
          onReturnHome ? (
            <button
              type="button"
              onClick={onReturnHome}
              className="min-h-[40px] px-3 rounded-xl bg-[#0F766E] hover:bg-[#0F5156] text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              Back to Home
            </button>
          ) : undefined
        }
      />

      {/* Desktop sub-tab navigation (mirrors 4 fixed mobile bottom tabs) */}
      <div className="hidden md:flex gap-2">
        {([
          ['jobs', `Jobs (${incomingRequests.length})`, ClipboardCheck],
          ['active_visit', `Active Visit (${activeShifts.length})`, Stethoscope],
          ['earnings', 'Earnings & UTR', Wallet],
          ['kyc_safety', 'KYC & Safety', ShieldCheck],
        ] as const).map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 border transition-colors ${
              tab === key
                ? 'bg-[#0F766E] text-white border-[#0F766E]'
                : 'bg-white text-[#475569] border-[#CBD5E1] hover:border-[#0F766E]'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: JOBS */}
      {tab === 'jobs' && (
        <div className="space-y-4">
          {!companionProfile.kycVerified && (
            <div
              role="alert"
              className="rounded-2xl bg-[#FEE2E2] border border-[#FCA5A5] p-4 flex items-start gap-3 text-xs text-[#991B1B]"
            >
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">KYC Approval Required to Accept Paid Shifts</div>
                <p className="mt-0.5">
                  Awaiting Safety Ops KYC &amp; police clearance verification before shift acceptance unlocks.
                </p>
              </div>
            </div>
          )}

          <div className="bg-white border border-[#CBD5E1] rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#0F172A]">
                Incoming Dispatch Requests ({incomingRequests.length})
              </h2>
              <span className="text-xs font-medium text-[#475569]">82% Companion Payout</span>
            </div>

            {incomingRequests.length === 0 ? (
              <p className="text-xs sm:text-sm text-[#475569] py-4">
                No waiting dispatch requests right now. Active assigned shifts appear in the Active Visit tab.
              </p>
            ) : (
              <div className="space-y-3">
                {incomingRequests.map((req) => (
                  <div
                    key={req.id}
                    className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="text-xs font-semibold text-[#0F766E] tabular-nums">
                        {req.id} · {req.distanceKm} km away · Est. payout {req.totalFare === 0 ? '₹0 Seva Credit' : formatINR(req.totalFare * 0.82)}
                      </div>
                      <div className="text-sm font-bold text-[#0F172A]">
                        {req.patientName} — {getServiceById(req.serviceType).shortLabel}
                      </div>
                      <div className="text-xs text-[#475569] truncate">
                        {req.pickupAddress} → {req.hospitalName}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={!companionProfile.kycVerified}
                        onClick={() => {
                          onAcceptRequest(req);
                          handleLoadSelected(req);
                        }}
                        className="min-h-[44px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0F5156] disabled:opacity-45 text-white text-xs font-semibold"
                      >
                        {companionProfile.kycVerified ? 'Accept Shift' : 'KYC Locked'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeclineRequest(req)}
                        className="min-h-[44px] px-4 rounded-xl border border-[#CBD5E1] bg-white text-[#475569] text-xs font-semibold hover:bg-red-50 hover:text-[#991B1B]"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {activeShifts.length > 0 && (
            <div className="bg-white border border-[#CBD5E1] rounded-2xl p-4 sm:p-5 space-y-3">
              <h3 className="font-display text-sm font-bold text-[#0F172A]">
                Your Assigned Shifts ({activeShifts.length})
              </h3>
              <div className="space-y-2">
                {activeShifts.map((shift) => (
                  <button
                    key={shift.id}
                    type="button"
                    onClick={() => handleLoadSelected(shift)}
                    className="w-full min-h-[52px] text-left rounded-xl border border-[#CBD5E1] hover:border-[#0F766E] bg-[#F8FAFC] px-4 py-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#0F172A] truncate">
                        {shift.patientName} · {shift.hospitalName}
                      </div>
                      <div className="text-xs text-[#475569] tabular-nums">
                        {shift.id} · {formatStatusLabel(shift.status)}
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#0F766E] shrink-0">Open Visit</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ACTIVE VISIT */}
      {tab === 'active_visit' && (
        <div className="space-y-5">
          {!selected ? (
            <div className="bg-white border border-[#CBD5E1] rounded-2xl p-8 text-center space-y-2">
              <Stethoscope className="w-8 h-8 text-[#0F766E] mx-auto" />
              <h2 className="font-display text-base font-bold text-[#0F172A]">No Active Visit Selected</h2>
              <p className="text-xs text-[#475569]">
                Accept a request in Jobs or ask the patient to book a visit first.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-7 bg-white border border-[#CBD5E1] rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium text-[#475569] tabular-nums">
                      {selected.id} · {formatStatusLabel(selected.status)} · Start OTP {selected.startOtp}
                    </div>
                    <h2 className="font-display text-lg font-bold text-[#0F172A] mt-0.5">
                      {selected.patientName} · {selected.hospitalName}
                    </h2>
                    <p className="text-xs text-[#475569] mt-0.5">{selected.pickupAddress}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setShowVisitScanner(true)}
                      className="min-h-[44px] px-3.5 rounded-xl bg-[#E6F4F3] border border-[#0F766E] hover:bg-teal-100 text-[#0F766E] text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <ScanLine className="w-4 h-4" />
                      Scan Visit QR
                    </button>
                    <button
                      type="button"
                      onClick={() => onTriggerSos(selected)}
                      className="min-h-[44px] px-4 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <ShieldAlert className="w-4 h-4" />
                      1-Tap Companion SOS
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-[#E6F4F3] border border-[#0F766E]/30 px-3.5 py-2.5 text-xs text-[#0F172A]">
                  <strong>Strict Non-Clinical Scope:</strong> Escort patient, manage OPD queues, read billing/TPA forms, translate, and coordinate pharmacy/lab receipts. Do NOT give injections or change prescriptions. Dial 108 in emergencies.
                </div>

                {selected.status !== 'completed' && selected.status !== 'cancelled' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#F1F5F9]">
                    <div className="space-y-1.5">
                      <label htmlFor="companion-start-otp" className="text-xs font-medium text-[#475569] inline-flex items-center gap-1">
                        <KeyRound className="w-3.5 h-3.5 text-[#0F766E]" />
                        Start OTP ({selected.startOtp})
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="companion-start-otp"
                          type="text"
                          maxLength={4}
                          value={startOtpInput}
                          onChange={(e) => setStartOtpInput(e.target.value.replace(/\D/g, ''))}
                          placeholder="4-digit PIN"
                          className="flex-1 min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] font-mono text-sm tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!onVerifyStartOtp(selected, startOtpInput.trim())) {
                              setOtpError(`Ask patient for Start OTP (${selected.startOtp}).`);
                            } else {
                              setOtpError('');
                              setStartOtpInput('');
                            }
                          }}
                          className="min-h-[44px] px-4 rounded-xl bg-[#0F766E] text-white text-xs font-semibold"
                        >
                          Start
                        </button>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="companion-end-otp" className="text-xs font-medium text-[#475569] inline-flex items-center gap-1">
                        <KeyRound className="w-3.5 h-3.5 text-[#0F172A]" />
                        End OTP ({selected.endOtp})
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="companion-end-otp"
                          type="text"
                          maxLength={4}
                          value={endOtpInput}
                          onChange={(e) => setEndOtpInput(e.target.value.replace(/\D/g, ''))}
                          placeholder="4-digit PIN"
                          className="flex-1 min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] font-mono text-sm tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!onVerifyEndOtp(selected, endOtpInput.trim())) {
                              setOtpError(`Ask patient for End OTP (${selected.endOtp}).`);
                            } else {
                              setOtpError('');
                              setEndOtpInput('');
                            }
                          }}
                          className="min-h-[44px] px-4 rounded-xl bg-[#0F172A] text-white text-xs font-semibold"
                        >
                          End
                        </button>
                      </div>
                    </div>
                    {otpError && (
                      <p className="sm:col-span-2 text-xs font-medium text-[#991B1B]">{otpError}</p>
                    )}
                  </div>
                )}

                <div className="pt-2 border-t border-[#F1F5F9] space-y-2">
                  <div className="text-sm font-bold text-[#0F172A]">Visit Milestones Checklist</div>
                  {MILESTONES.map((step) => {
                    const checked = selected.milestones.includes(step.id);
                    return (
                      <button
                        key={step.id}
                        type="button"
                        disabled={selected.status === 'completed' || selected.status === 'cancelled'}
                        onClick={() => onToggleMilestone(selected, step.id)}
                        className={`w-full min-h-[48px] flex items-center gap-3 p-3 rounded-xl border text-left transition-colors ${
                          checked ? 'border-emerald-300 bg-[#DCFCE7]/50' : 'border-[#CBD5E1] bg-white'
                        }`}
                      >
                        <CheckCircle2
                          className={`w-5 h-5 shrink-0 ${checked ? 'text-[#166534]' : 'text-[#94A3B8]'}`}
                        />
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-semibold text-[#0F172A]">{step.label}</div>
                          <div className="text-[11px] text-[#475569]">{step.description}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-5 space-y-5">
                <div className="bg-white border border-[#CBD5E1] rounded-2xl p-4 sm:p-5 space-y-3">
                  <h3 className="font-display text-base font-bold text-[#0F172A]">Log Observed Vitals &amp; Summary</h3>
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <input
                      type="text"
                      aria-label="Blood pressure"
                      value={vitalsBp}
                      onChange={(e) => setVitalsBp(e.target.value)}
                      placeholder="BP (e.g. 122/80)"
                      className="min-h-[42px] px-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
                    />
                    <input
                      type="text"
                      aria-label="Oxygen saturation SpO2"
                      value={vitalsSpo2}
                      onChange={(e) => setVitalsSpo2(e.target.value)}
                      placeholder="SpO2 (e.g. 98%)"
                      className="min-h-[42px] px-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
                    />
                    <input
                      type="text"
                      aria-label="Body temperature in Fahrenheit"
                      value={vitalsTemp}
                      onChange={(e) => setVitalsTemp(e.target.value)}
                      placeholder="Temp (°F)"
                      className="min-h-[42px] px-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
                    />
                    <input
                      type="text"
                      aria-label="Pulse rate in beats per minute"
                      value={vitalsPulse}
                      onChange={(e) => setVitalsPulse(e.target.value)}
                      placeholder="Pulse (bpm)"
                      className="min-h-[42px] px-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
                    />
                  </div>
                  <textarea
                    rows={2}
                    aria-label="Doctor consultation instructions and next date"
                    value={doctorNotes}
                    onChange={(e) => setDoctorNotes(e.target.value)}
                    placeholder="Doctor consultation instructions & next date..."
                    className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] text-xs"
                  />
                  <textarea
                    rows={2}
                    aria-label="Pharmacy receipts and lab samples collected"
                    value={prescriptionSummary}
                    onChange={(e) => setPrescriptionSummary(e.target.value)}
                    placeholder="Pharmacy receipts / lab samples collected..."
                    className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] text-xs"
                  />
                  <button
                    type="button"
                    disabled={selected.status === 'completed' || selected.status === 'cancelled'}
                    onClick={() =>
                      onSaveCareLog(selected, {
                        vitalsBp,
                        vitalsTemp,
                        vitalsSpo2,
                        vitalsPulse,
                        doctorNotes,
                        prescriptionSummary,
                      })
                    }
                    className="w-full min-h-[44px] rounded-xl bg-[#0F766E] hover:bg-[#0F5156] disabled:opacity-50 text-white text-xs font-semibold"
                  >
                    Sync Care Log to Family
                  </button>
                </div>

                <div className="bg-white border border-[#CBD5E1] rounded-2xl overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#F1F5F9] flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-[#0F766E]" />
                    <span className="font-display text-sm font-bold text-[#0F172A]">Masked Family Chat</span>
                  </div>
                  <div className="p-3 space-y-2 max-h-44 overflow-y-auto bg-[#F8FAFC]">
                    {messages.length === 0 ? (
                      <p className="text-xs text-[#475569] text-center py-4">Send live queue or lab status updates.</p>
                    ) : (
                      messages.map((m) => (
                        <div
                          key={m.id}
                          className={`text-xs rounded-xl px-3 py-2 max-w-[85%] ${
                            m.senderRole === 'companion'
                              ? 'ml-auto bg-[#0F766E] text-white'
                              : 'bg-white border border-[#CBD5E1] text-[#0F172A]'
                          }`}
                        >
                          <div className="font-semibold opacity-80">{m.senderName}</div>
                          <div>{m.text}</div>
                        </div>
                      ))
                    )}
                  </div>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!chatText.trim()) return;
                      await onSendMessage(chatText.trim(), 'companion');
                      setChatText('');
                    }}
                    className="p-2.5 border-t border-[#F1F5F9] flex gap-2"
                  >
                    <input
                      type="text"
                      aria-label="Send message to family"
                      value={chatText}
                      onChange={(e) => setChatText(e.target.value)}
                      placeholder="Update family..."
                      className="flex-1 min-h-[42px] px-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] text-xs"
                    />
                    <button type="submit" aria-label="Send message" className="min-h-[42px] px-3.5 rounded-xl bg-[#0F766E] text-white">
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: EARNINGS & UTR */}
      {tab === 'earnings' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
            <div className="bg-white border border-[#CBD5E1] rounded-2xl p-4">
              <div className="text-xs font-medium text-[#475569] inline-flex items-center gap-1">
                <IndianRupee className="w-3.5 h-3.5 text-[#0F766E]" />
                Settled Net Payout (After 1% TDS)
              </div>
              <div className="font-display text-2xl font-bold text-[#166534] mt-1">
                {formatINR(netSettledInr)}
              </div>
              <div className="text-[11px] text-[#475569] mt-0.5">
                Gross 82%: {formatINR(grossPaidCompleted)} · TDS 194C/194O: −{formatINR(tdsDeductedInr)}
              </div>
            </div>
            <div className="bg-white border border-[#CBD5E1] rounded-2xl p-4">
              <div className="text-xs font-medium text-[#475569]">Escrow Pending (Active Shifts)</div>
              <div className="font-display text-2xl font-bold text-[#92400E] mt-1">
                {formatINR(escrowPendingInr)}
              </div>
              <div className="text-[11px] text-[#475569] mt-0.5">
                {escrowedShifts.length} shifts awaiting End OTP settlement
              </div>
            </div>
            <div className="bg-white border border-[#CBD5E1] rounded-2xl p-4">
              <div className="text-xs font-medium text-[#475569]">GST &amp; Platform Split</div>
              <div className="font-display text-2xl font-bold text-[#0F172A] mt-1">82% / 18%</div>
              <div className="text-[11px] text-[#475569] mt-0.5">
                Zero deduction on 100% Free Seva volunteer service credits
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#CBD5E1] rounded-2xl overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 border-b border-[#F1F5F9]">
              <h2 className="font-display text-base font-bold text-[#0F172A]">
                Completed Shift UTR &amp; Tax Ledger
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#CBD5E1] text-left text-[#475569]">
                    <th className="py-2.5 px-4 font-semibold">Visit ID</th>
                    <th className="py-2.5 px-4 font-semibold">Hospital</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Customer Paid</th>
                    <th className="py-2.5 px-4 font-semibold text-right">82% Share</th>
                    <th className="py-2.5 px-4 font-semibold text-right">1% TDS</th>
                    <th className="py-2.5 px-4 font-semibold">Settlement UTR</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {completedShifts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-6 px-4 text-center text-[#475569]">
                        Complete a visit with End OTP verification to unlock its instant NEFT/IMPS UTR ledger row.
                      </td>
                    </tr>
                  ) : (
                    completedShifts.map((b) => {
                      const share = Math.round(b.totalFare * 0.82);
                      const tds = Math.round(share * 0.01);
                      return (
                        <tr key={b.id}>
                          <td className="py-3 px-4 font-mono font-semibold text-[#0F172A] tabular-nums">{b.id}</td>
                          <td className="py-3 px-4 text-[#475569]">{b.hospitalName}</td>
                          <td className="py-3 px-4 text-right tabular-nums">{formatINR(b.totalFare)}</td>
                          <td className="py-3 px-4 text-right font-semibold text-[#0F766E] tabular-nums">{formatINR(share)}</td>
                          <td className="py-3 px-4 text-right tabular-nums text-[#475569]">−{formatINR(tds)}</td>
                          <td className="py-3 px-4 font-mono text-[11px] font-semibold text-[#166534]">
                            UTRMN{b.id.replace(/[^0-9A-Z]/gi, '').slice(-6)} · Settled
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: KYC & SAFETY */}
      {tab === 'kyc_safety' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-6 bg-white border border-[#CBD5E1] rounded-2xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-[#0F172A]">
                  Police Clearance &amp; Identity Credentials
                </h2>
                <p className="text-xs text-[#475569] mt-0.5">
                  Shown to families during live hospital escort shifts for safe door-to-OPD handover.
                </p>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                  companionProfile.kycVerified
                    ? 'bg-[#DCFCE7] text-[#166534]'
                    : 'bg-[#FEF3C7] text-[#92400E]'
                }`}
              >
                {companionProfile.kycVerified ? 'Active & Verified' : 'Under Review'}
              </span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] p-3 flex justify-between">
                <span className="text-[#475569]">Aadhaar eKYC &amp; Liveness Match</span>
                <span className="font-bold text-[#166534]">Verified</span>
              </div>
              <div className="rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] p-3 flex justify-between">
                <span className="text-[#475569]">TN Police Verification Certificate</span>
                <span className="font-bold text-[#166534]">Cleared · Valid Dec 2027</span>
              </div>
              <div className="rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] p-3 flex justify-between">
                <span className="text-[#475569]">BLS / First-Aid Certification</span>
                <span className="font-bold text-[#0F766E]">{companionProfile.certifications.join(' · ')}</span>
              </div>
            </div>
            <div className="rounded-xl bg-[#FEF2F2] border border-[#FCA5A5] p-3.5 flex items-center justify-between gap-3">
              <div className="text-xs text-[#991B1B]">
                <div className="font-bold">24×7 Companion Safety &amp; Ops Helpline</div>
                <div>Use if any patient faints, falls, or a family disputes non-clinical scope.</div>
              </div>
              <a
                href="tel:108"
                className="min-h-[44px] px-4 rounded-xl bg-[#DC2626] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
              >
                <Phone className="w-4 h-4" />
                108 / Ops
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border border-[#CBD5E1] rounded-2xl p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-[#0F172A] inline-flex items-center gap-2">
              <Award className="w-4 h-4 text-[#0F766E]" />
              Mandatory Caregiver Training Modules
            </h2>
            <div className="divide-y divide-[#F1F5F9]">
              {TRAINING_MODULES.map((m) => (
                <div key={m.id} className="py-3 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#0F172A]">{m.title}</div>
                    <div className="text-[#475569] inline-flex items-center gap-1 mt-0.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      {m.duration}
                    </div>
                  </div>
                  <span className="font-semibold text-[#166534] shrink-0">{m.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mobile 4-Tab Fixed Bottom Navigation */}
      <nav
        aria-label="Companion field navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#CBD5E1] pb-safe"
      >
        <div className="grid grid-cols-4 h-14 sm:h-16 items-center">
          {([
            ['jobs', 'Jobs', ClipboardCheck],
            ['active_visit', 'Active Visit', Stethoscope],
            ['earnings', 'Earnings', Wallet],
            ['kyc_safety', 'KYC & Safety', ShieldCheck],
          ] as const).map(([key, label, Icon]) => {
            const active = tab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`min-h-[48px] px-1 flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${
                  active ? 'text-[#0F766E]' : 'text-[#475569]'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="truncate max-w-full">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <QrPassModal
        open={showCompanionQr}
        onClose={() => setShowCompanionQr(false)}
        title={`Field Companion ID · ${companionProfile.name}`}
        subtitle="Present this verified badge at hospital security & TPA desks"
        badgeText="KYC & Police Verified Companion QR"
        filenameSlug={`manitha-companion-${companionProfile.badgeNumber}`}
        payload={{
          kind: 'donor',
          donorId: companionProfile.badgeNumber,
          name: companionProfile.name,
          bloodOrOrgan: companionProfile.certifications.slice(0, 2).join(', '),
          city: companionProfile.area,
          registryType: companionProfile.kycVerified ? 'KYC Verified Companion' : 'KYC Pending',
          emergencyLine: '108 / Safety Ops',
        }}
      />

      <QrScannerModal
        open={showVisitScanner}
        onClose={() => setShowVisitScanner(false)}
        title="Scan Patient Visit Handshake QR"
        subtitle="Verify arrival and start active hospital visit automatically"
        actionLabel="Verify Visit & Check In"
        samplePayloads={
          selected
            ? [
                {
                  label: `Test Scan ${selected.id}`,
                  payload: {
                    kind: 'visit',
                    bookingId: selected.id,
                    shareCode: selected.shareCode,
                    hospitalName: selected.hospitalName,
                    companionName: companionProfile.name,
                    patientName: selected.patientName,
                    otpHint: 'OTP Verified',
                    startOtp: selected.startOtp,
                  },
                },
              ]
            : undefined
        }
        onResolved={(parsed) => {
          const target =
            bookings.find(
              (b) =>
                (parsed.visitBookingId && b.id === parsed.visitBookingId) ||
                (parsed.visitShareCode && b.shareCode === parsed.visitShareCode),
            ) || selected;
          if (!target) {
            setOtpError('Scanned QR did not match an assigned shift in your queue.');
            return;
          }
          onSelectBooking(target);
          if (parsed.visitStartOtp && onVerifyStartOtp(target, parsed.visitStartOtp)) {
            setOtpError('');
            setStartOtpInput('');
          } else {
            setStartOtpInput(parsed.visitStartOtp || target.startOtp);
            setOtpError('');
          }
        }}
      />
    </div>
  );
}
