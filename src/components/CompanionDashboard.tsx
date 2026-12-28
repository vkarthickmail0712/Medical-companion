import { useState } from 'react';
import {
  Check,
  ClipboardCheck,
  IndianRupee,
  KeyRound,
  MessageSquare,
  Power,
  Send,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { MILESTONES, formatINR, formatStatusLabel, getServiceById } from '../data/catalog';
import type { BookingRecord, ChatMessage } from '../types';

interface CompanionDashboardProps {
  online: boolean;
  kycVerified?: boolean;
  onToggleOnline: () => void;
  bookings: BookingRecord[];
  activeBooking: BookingRecord | null;
  messages: ChatMessage[];
  onSelectBooking: (booking: BookingRecord) => void;
  onAcceptRequest: (booking: BookingRecord) => void;
  onDeclineRequest: (booking: BookingRecord) => void;
  onTriggerSos?: (booking: BookingRecord) => void;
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
}

export function CompanionDashboard({
  online,
  kycVerified = true,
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
}: CompanionDashboardProps) {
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

  const incomingRequests = bookings.filter((b) => b.status === 'requested');
  const activeShifts = bookings.filter((b) => ['assigned', 'en_route', 'arrived', 'in_progress'].includes(b.status));
  const completedEarnings = bookings
    .filter((b) => b.status === 'completed')
    .reduce((sum, b) => sum + Math.round(b.totalFare * 0.82), 0);

  const selected = activeBooking || activeShifts[0] || null;

  const handleLoadSelected = (b: BookingRecord) => {
    onSelectBooking(b);
    setVitalsBp(b.vitalsBp || '');
    setVitalsTemp(b.vitalsTemp || '');
    setVitalsSpo2(b.vitalsSpo2 || '');
    setVitalsPulse(b.vitalsPulse || '');
    setDoctorNotes(b.doctorNotes || '');
    setPrescriptionSummary(b.prescriptionSummary || '');
    setOtpError('');
  };

  const handleStartOtp = () => {
    if (!selected) return;
    const ok = onVerifyStartOtp(selected, startOtpInput.trim());
    if (!ok) setOtpError(`Expected ${selected.startOtp} from patient.`);
    else {
      setOtpError('');
      setStartOtpInput('');
    }
  };

  const handleEndOtp = () => {
    if (!selected) return;
    const ok = onVerifyEndOtp(selected, endOtpInput.trim());
    if (!ok) setOtpError(`Expected ${selected.endOtp} from patient.`);
    else {
      setOtpError('');
      setEndOtpInput('');
    }
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    await onSendMessage(chatText.trim(), 'companion');
    setChatText('');
  };

  return (
    <div className="space-y-6">
      {/* Companion Status Strip */}
      <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-[#4A6066]">Companion Provider Console</div>
          <h2 className="font-display text-xl font-bold text-[#0F2429] mt-0.5">
            {online ? 'Accepting Hospital & Care Shifts' : 'Currently Offline'}
          </h2>
          <p className="text-sm text-[#4A6066] mt-0.5">
            Verify patient OTPs, update visit checklists, and log consultation vitals &amp; notes.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleOnline}
          className={`min-h-[46px] px-5 rounded-xl font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors shrink-0 ${
            online
              ? 'bg-[#0F766E] hover:bg-[#0D5F59] text-white'
              : 'bg-[#EEF4F4] hover:bg-[#DAE6E6] text-[#0F2429]'
          }`}
        >
          <Power className="w-4 h-4" />
          {online ? 'Online — Go Offline' : 'Offline — Go Online'}
        </button>
      </div>

      {/* Key Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4">
          <div className="text-xs font-medium text-[#4A6066]">Incoming Requests</div>
          <div className="font-display text-2xl font-bold text-[#0F2429] mt-1 tabular-nums">
            {incomingRequests.length}
          </div>
          <div className="text-xs text-[#4A6066] mt-0.5">Ready for acceptance</div>
        </div>
        <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4">
          <div className="text-xs font-medium text-[#4A6066]">Active Shifts</div>
          <div className="font-display text-2xl font-bold text-[#0F766E] mt-1 tabular-nums">
            {activeShifts.length}
          </div>
          <div className="text-xs text-[#4A6066] mt-0.5">Ongoing patient care</div>
        </div>
        <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4">
          <div className="text-xs font-medium text-[#4A6066] inline-flex items-center gap-1">
            <IndianRupee className="w-3.5 h-3.5" />
            Companion Payouts (82%)
          </div>
          <div className="font-display text-2xl font-bold text-[#0F2429] mt-1 tabular-nums">
            {formatINR(completedEarnings)}
          </div>
          <div className="text-xs text-[#4A6066] mt-0.5">From completed visits</div>
        </div>
      </div>

      {!kycVerified && (
        <div
          role="alert"
          className="rounded-2xl bg-[#FEF2F2] border border-red-300 p-4 flex items-start gap-3 text-xs text-[#991B1B]"
        >
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#DC2626]" />
          <div>
            <div className="font-bold text-[#991B1B]">KYC Verification Required Before Accepting Shifts</div>
            <p className="mt-0.5">
              Your companion Aadhaar/police verification status is currently pending review on the Safety &amp; Admin Governance Desk. Once verified, &quot;Accept Shift&quot; unlocks automatically.
            </p>
          </div>
        </div>
      )}

      {/* Incoming Requests */}
      {incomingRequests.length > 0 && (
        <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
          <h3 className="font-display text-base font-semibold text-[#0F2429]">
            Incoming Booking Requests
          </h3>
          {incomingRequests.map((req) => (
            <div
              key={req.id}
              className="rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="text-xs font-medium text-[#0F766E] tabular-nums">
                  {req.id} · {req.distanceKm} km away · Est. payout {formatINR(req.totalFare * 0.82)}
                </div>
                <div className="text-sm font-semibold text-[#0F2429]">
                  {req.patientName} — {getServiceById(req.serviceType).shortLabel}
                </div>
                <div className="text-xs text-[#4A6066] truncate">
                  {req.pickupAddress} → {req.hospitalName}
                </div>
                <div className="text-xs text-[#4A6066]">
                  Mobility: {req.mobilityNeed || 'Standard'}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={!kycVerified}
                  onClick={() => onAcceptRequest(req)}
                  title={!kycVerified ? 'Complete KYC verification on Admin Desk first' : 'Accept this shift'}
                  className="min-h-[44px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold"
                >
                  {kycVerified ? 'Accept Shift' : 'KYC Required'}
                </button>
                <button
                  type="button"
                  onClick={() => onDeclineRequest(req)}
                  className="min-h-[44px] px-4 rounded-xl border border-[#DAE6E6] bg-white hover:bg-red-50 hover:text-red-700 text-sm font-medium text-[#4A6066]"
                >
                  Decline
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Active Visit Workbench */}
      {!selected ? (
        <div className="bg-white border border-[#DAE6E6] rounded-2xl p-8 text-center">
          <Stethoscope className="w-8 h-8 text-[#0F766E] mx-auto mb-2" />
          <h3 className="font-display text-base font-semibold text-[#0F2429]">No active shift selected</h3>
          <p className="text-sm text-[#4A6066] mt-1">
            Book a visit in the Patient tab or accept an incoming request above to operate a live shift.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Shift selector & Checklist */}
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <div className="text-xs text-[#4A6066] tabular-nums">
                    {selected.id} · {formatStatusLabel(selected.status)}
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#0F2429]">
                    Patient: {selected.patientName}
                  </h3>
                  <p className="text-xs text-[#4A6066]">{selected.hospitalName}</p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {onTriggerSos && (
                    <button
                      type="button"
                      onClick={() => onTriggerSos(selected)}
                      className="min-h-[44px] px-3.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <ShieldAlert className="w-4 h-4" />
                      Companion SOS
                    </button>
                  )}
                  {activeShifts.length > 1 && (
                    <select
                      aria-label="Switch active shift"
                      value={selected.id}
                      onChange={(e) => {
                        const next = bookings.find((b) => b.id === e.target.value);
                        if (next) handleLoadSelected(next);
                      }}
                      className="min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-medium text-[#0F2429]"
                    >
                      {activeShifts.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.id} · {b.patientName}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div className="rounded-xl bg-[#F0FDFA] border border-teal-200 px-3 py-2.5 text-xs text-[#0F2429] flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                <span>
                  <strong>Non-Clinical Companion Scope:</strong> Assist with OPD queues, wheelchair navigation, form reading, translation (TA/EN/HI), &amp; pharmacy/lab receipts. Do NOT administer injections, alter doses, or diagnose — dial 108 in emergencies.
                </span>
              </div>

              {/* OTP Check-in / Check-out */}
              {selected.status !== 'completed' && selected.status !== 'cancelled' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#EEF4F4]">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#4A6066] inline-flex items-center gap-1">
                      <KeyRound className="w-3.5 h-3.5 text-[#0F766E]" />
                      Verify Start OTP ({selected.startOtp})
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        maxLength={4}
                        value={startOtpInput}
                        onChange={(e) => setStartOtpInput(e.target.value.replace(/\D/g, ''))}
                        placeholder="4-digit PIN"
                        className="flex-1 min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] font-mono text-sm tabular-nums"
                      />
                      <button
                        type="button"
                        onClick={handleStartOtp}
                        className="min-h-[42px] px-3 rounded-xl bg-[#0F766E] text-white text-xs font-semibold"
                      >
                        Start
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#4A6066] inline-flex items-center gap-1">
                      <KeyRound className="w-3.5 h-3.5 text-[#0F2429]" />
                      Verify End OTP ({selected.endOtp})
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        maxLength={4}
                        value={endOtpInput}
                        onChange={(e) => setEndOtpInput(e.target.value.replace(/\D/g, ''))}
                        placeholder="4-digit PIN"
                        className="flex-1 min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] font-mono text-sm tabular-nums"
                      />
                      <button
                        type="button"
                        onClick={handleEndOtp}
                        className="min-h-[42px] px-3 rounded-xl bg-[#0F2429] text-white text-xs font-semibold"
                      >
                        End
                      </button>
                    </div>
                  </div>
                  {otpError && (
                    <p className="sm:col-span-2 text-xs text-red-700 font-medium">{otpError}</p>
                  )}
                </div>
              )}

              {/* Toggleable Milestones */}
              <div className="pt-3 border-t border-[#EEF4F4]">
                <div className="flex items-center gap-2 mb-3">
                  <ClipboardCheck className="w-4 h-4 text-[#0F766E]" />
                  <span className="text-sm font-semibold text-[#0F2429]">Update Live Checklist</span>
                </div>
                <div className="space-y-2">
                  {MILESTONES.map((step) => {
                    const checked = selected.milestones.includes(step.id);
                    return (
                      <button
                        key={step.id}
                        type="button"
                        disabled={selected.status === 'completed' || selected.status === 'cancelled'}
                        onClick={() => onToggleMilestone(selected, step.id)}
                        className={`w-full flex items-center gap-3 p-2.5 rounded-xl border text-left transition-colors ${
                          checked
                            ? 'border-emerald-200 bg-emerald-50/70'
                            : 'border-[#DAE6E6] bg-white hover:border-[#0F766E]/50'
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 ${
                            checked
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-[#B8CACA] bg-white'
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5" />}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-[#0F2429]">{step.label}</div>
                          <div className="text-xs text-[#4A6066]">{step.description}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Vitals Logger & Chat Reply */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
              <h3 className="font-display text-base font-semibold text-[#0F2429]">
                Log Vitals &amp; Doctor Notes
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-medium text-[#4A6066]">BP (mmHg)</label>
                  <input
                    type="text"
                    value={vitalsBp}
                    onChange={(e) => setVitalsBp(e.target.value)}
                    placeholder="128/80"
                    className="w-full min-h-[40px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm mt-1"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-[#4A6066]">SpO2 (%)</label>
                  <input
                    type="text"
                    value={vitalsSpo2}
                    onChange={(e) => setVitalsSpo2(e.target.value)}
                    placeholder="98%"
                    className="w-full min-h-[40px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm mt-1"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-[#4A6066]">Temp (°F)</label>
                  <input
                    type="text"
                    value={vitalsTemp}
                    onChange={(e) => setVitalsTemp(e.target.value)}
                    placeholder="98.4 °F"
                    className="w-full min-h-[40px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm mt-1"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-[#4A6066]">Pulse (bpm)</label>
                  <input
                    type="text"
                    value={vitalsPulse}
                    onChange={(e) => setVitalsPulse(e.target.value)}
                    placeholder="74 bpm"
                    className="w-full min-h-[40px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm mt-1"
                  />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-medium text-[#4A6066]">Doctor Consultation Notes</label>
                <textarea
                  rows={2}
                  maxLength={1000}
                  value={doctorNotes}
                  onChange={(e) => setDoctorNotes(e.target.value)}
                  placeholder="Key instructions, review date, test outcomes..."
                  className="w-full p-2.5 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm mt-1 resize-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-[#4A6066]">Prescription / Medicine Summary</label>
                <textarea
                  rows={2}
                  maxLength={1000}
                  value={prescriptionSummary}
                  onChange={(e) => setPrescriptionSummary(e.target.value)}
                  placeholder="List purchased medicines and dosage timing..."
                  className="w-full p-2.5 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm mt-1 resize-none"
                />
              </div>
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
                className="w-full min-h-[44px] rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] disabled:opacity-50 text-white text-sm font-semibold"
              >
                Save &amp; Sync Care Log
              </button>
            </div>

            {/* Companion Chat Reply */}
            <div className="bg-white border border-[#DAE6E6] rounded-2xl overflow-hidden">
              <div className="px-4 py-3 border-b border-[#EEF4F4] flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#0F766E]" />
                <span className="font-display text-sm font-semibold text-[#0F2429]">
                  Family Updates Chat
                </span>
              </div>
              <div className="p-3 space-y-2 max-h-[180px] overflow-y-auto bg-[#F6FAFA]">
                {messages.length === 0 ? (
                  <p className="text-xs text-[#4A6066] text-center py-4">
                    Share live updates about queue tokens, labs, or pharmacy status.
                  </p>
                ) : (
                  messages.map((m) => (
                    <div
                      key={m.id}
                      className={`text-xs rounded-xl px-3 py-2 max-w-[85%] ${
                        m.senderRole === 'companion'
                          ? 'ml-auto bg-[#0F766E] text-white'
                          : 'bg-white border border-[#DAE6E6] text-[#0F2429]'
                      }`}
                    >
                      <div className="font-medium opacity-80">{m.senderName}</div>
                      <div>{m.text}</div>
                    </div>
                  ))
                )}
              </div>
              <form onSubmit={handleReply} className="p-2.5 border-t border-[#EEF4F4] flex gap-2">
                <input
                  type="text"
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  placeholder="Send update to family..."
                  className="flex-1 min-h-[40px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                />
                <button
                  type="submit"
                  className="min-h-[40px] px-3 rounded-xl bg-[#0F766E] text-white"
                  aria-label="Send update"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Itemized Per-Visit Payout & UTR Ledger */}
      <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-[#0F2429]">
              Itemized Per-Visit Payout &amp; UTR Settlement Ledger
            </h3>
            <p className="text-xs text-[#4A6066]">
              82% companion share on completed shifts settled via NEFT/IMPS UTR (18% platform safety &amp; ops fee).
            </p>
          </div>
          <span className="text-xs font-bold text-[#0F766E] tabular-nums">
            Total Earned: {formatINR(completedEarnings)}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-[#F6FAFA] border-b border-[#DAE6E6] text-left text-[#4A6066]">
                <th className="py-2.5 px-3 font-semibold">Visit ID</th>
                <th className="py-2.5 px-3 font-semibold">Hospital &amp; Date</th>
                <th className="py-2.5 px-3 font-semibold text-right">Gross Fare</th>
                <th className="py-2.5 px-3 font-semibold text-right">82% Net Payout</th>
                <th className="py-2.5 px-3 font-semibold">Bank UTR / Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4F4]">
              {bookings.filter((b) => b.status === 'completed').length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-5 px-3 text-center text-[#4A6066]">
                    Complete a shift (verify End OTP) to generate an itemized payout &amp; UTR settlement entry.
                  </td>
                </tr>
              ) : (
                bookings
                  .filter((b) => b.status === 'completed')
                  .map((b) => {
                    const net = Math.round(b.totalFare * 0.82);
                    return (
                      <tr key={b.id}>
                        <td className="py-2.5 px-3 font-semibold text-[#0F2429] tabular-nums">{b.id}</td>
                        <td className="py-2.5 px-3 text-[#4A6066]">
                          <div className="font-medium text-[#0F2429]">{b.hospitalName}</div>
                          <div className="tabular-nums">{b.scheduledDate} · {b.scheduledSlot}</div>
                        </td>
                        <td className="py-2.5 px-3 text-right tabular-nums">{formatINR(b.totalFare)}</td>
                        <td className="py-2.5 px-3 text-right font-bold text-[#0F766E] tabular-nums">
                          {formatINR(net)}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-[#0F766E]">
                          UTRMN{b.id.replace(/[^0-9A-Z]/gi, '').slice(-6)} · Paid
                        </td>
                      </tr>
                    );
                  })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
