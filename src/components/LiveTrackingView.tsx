import { useEffect, useState } from 'react';
import {
  AlertOctagon,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  FileText,
  MessageSquare,
  Phone,
  QrCode,
  Receipt,
  Send,
  Share2,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import {
  ADDONS,
  HOSPITALS,
  MILESTONES,
  formatINR,
  formatStatusLabel,
  getServiceById,
} from '../data/catalog';
import type { BookingRecord, ChatMessage, CompanionProfile } from '../types';
import { CityMap } from './CityMap';
import { CompanionAvatar } from './CompanionAvatar';
import { QrPassModal } from './shared/QrPassModal';

interface LiveTrackingViewProps {
  booking: BookingRecord;
  companions: CompanionProfile[];
  messages: ChatMessage[];
  onSendMessage: (text: string, role: 'patient' | 'companion') => Promise<void>;
  onTriggerSos: (booking: BookingRecord) => void;
  onAdvanceStatus: (booking: BookingRecord, status: BookingRecord['status']) => void;
  onPayAndRate: (booking: BookingRecord, rating: number, reviewNote: string) => void;
  onCancelBooking: (booking: BookingRecord) => void;
  onNewBookingClick: () => void;
  onCopyShareLink: (booking: BookingRecord) => void;
}

export function LiveTrackingView({
  booking,
  companions,
  messages,
  onSendMessage,
  onTriggerSos,
  onAdvanceStatus,
  onPayAndRate,
  onCancelBooking,
  onNewBookingClick,
  onCopyShareLink,
}: LiveTrackingViewProps) {
  const [chatInput, setChatInput] = useState('');
  const [sendingChat, setSendingChat] = useState(false);
  const [showCallModal, setShowCallModal] = useState(false);
  const [showInvoice, setShowInvoice] = useState(false);
  const [showVisitQr, setShowVisitQr] = useState(false);
  const [selectedRating, setSelectedRating] = useState(booking.rating || 5);
  const [reviewText, setReviewText] = useState(booking.reviewNote || '');

  useEffect(() => {
    if (!showCallModal && !showInvoice) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowCallModal(false);
        setShowInvoice(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showCallModal, showInvoice]);

  const companion = companions.find((c) => c.id === booking.companionId) || companions[0];
  const service = getServiceById(booking.serviceType);

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || sendingChat) return;
    setSendingChat(true);
    try {
      await onSendMessage(trimmed, 'patient');
      setChatInput('');
    } finally {
      setSendingChat(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top status bar with SOS button */}
      <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="text-xs font-medium text-[#4A6066] tabular-nums">
            Booking {booking.id} · {formatStatusLabel(booking.status)}
          </div>
          <h2 className="font-display text-xl font-bold text-[#0F2429] mt-0.5 truncate">
            {service.title}
          </h2>
          <p className="text-sm text-[#4A6066] truncate mt-0.5">
            {booking.hospitalName} · {booking.durationValue}{' '}
            {booking.durationType === 'hourly' ? 'hrs' : booking.durationType === 'weekly' ? 'wks' : 'days'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() => onCopyShareLink(booking)}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm font-medium text-[#0F2429] hover:border-[#0F766E] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Share2 className="w-4 h-4 text-[#0F766E]" />
            Share Live Link
          </button>
          <button
            type="button"
            onClick={() => setShowVisitQr(true)}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#0F766E] bg-[#E6F4F3] text-sm font-semibold text-[#0F766E] hover:bg-teal-100 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <QrCode className="w-4 h-4" />
            Visit QR
          </button>
          <button
            type="button"
            onClick={() => setShowInvoice(true)}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm font-medium text-[#0F2429] hover:border-[#0F766E] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Receipt className="w-4 h-4 text-[#0F766E]" />
            Invoice
          </button>
          <button
            type="button"
            onClick={() => onTriggerSos(booking)}
            className="min-h-[44px] px-4 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-semibold inline-flex items-center gap-1.5 shadow-sm transition-colors whitespace-nowrap"
          >
            <AlertOctagon className="w-4 h-4" />
            SOS
          </button>
        </div>
      </div>

      {/* Main 2-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live Map + Companion Card + OTP */}
        <div className="lg:col-span-7 space-y-5">
          <CityMap
            companions={companions}
            hospitals={HOSPITALS}
            selectedCompanionId={booking.companionId}
            selectedHospitalName={booking.hospitalName}
            pickupLabel={booking.pickupAddress}
            activeBooking={booking}
            compact
          />

          {/* Companion Card */}
          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-start gap-3.5">
              <CompanionAvatar src={companion.avatarUrl} alt={companion.name} sizeClass="w-16 h-16" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-[#0F2429] truncate">
                    {companion.name}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#0F2429] tabular-nums shrink-0">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    {companion.rating.toFixed(1)}
                  </span>
                </div>
                <p className="text-sm text-[#4A6066] truncate">{companion.roleTitle}</p>
                <div className="text-xs text-[#4A6066] mt-1 flex items-center gap-1.5 flex-wrap">
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    KYC Verified
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Badge {companion.badgeNumber}</span>
                  <span aria-hidden="true">·</span>
                  <span>{companion.languages.join(', ')}</span>
                </div>
                <div className="text-xs text-[#4A6066] mt-1">
                  {companion.certifications.join(' · ')}
                </div>
              </div>
            </div>

            {/* OTP verification strip */}
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#EEF4F4]">
              <div className="rounded-xl bg-[#F6FAFA] border border-[#DAE6E6] p-3">
                <div className="text-[11px] font-medium text-[#4A6066]">Start Visit OTP</div>
                <div className="font-mono text-2xl font-semibold tracking-[0.2em] text-[#0F766E] mt-0.5 tabular-nums">
                  {booking.startOtp}
                </div>
                <div className="text-[11px] text-[#4A6066] mt-0.5">Share on arrival</div>
              </div>
              <div className="rounded-xl bg-[#F6FAFA] border border-[#DAE6E6] p-3">
                <div className="text-[11px] font-medium text-[#4A6066]">End Visit OTP</div>
                <div className="font-mono text-2xl font-semibold tracking-[0.2em] text-[#0F2429] mt-0.5 tabular-nums">
                  {booking.endOtp}
                </div>
                <div className="text-[11px] text-[#4A6066] mt-0.5">Share after safe drop</div>
              </div>
            </div>

            {/* Quick actions */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShowCallModal(true)}
                className="min-h-[44px] rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Phone className="w-4 h-4" />
                Masked Call
              </button>
              <button
                type="button"
                onClick={() => onCopyShareLink(booking)}
                className="min-h-[44px] rounded-xl border border-[#DAE6E6] bg-white hover:bg-[#F6FAFA] text-[#0F2429] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Copy className="w-4 h-4 text-[#0F766E]" />
                Code: {booking.shareCode}
              </button>
            </div>

            {/* Demo progress control for easy evaluation */}
            {booking.status !== 'completed' && booking.status !== 'cancelled' && (
              <div className="pt-3 border-t border-[#EEF4F4] flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs text-[#4A6066]">
                  Quick status update:
                </span>
                <div className="flex items-center gap-2 flex-wrap">
                  {booking.status === 'requested' && (
                    <button
                      type="button"
                      onClick={() => onAdvanceStatus(booking, 'en_route')}
                      className="min-h-[40px] text-xs font-medium px-3.5 rounded-xl bg-[#E6F4F3] text-[#0F766E] hover:bg-teal-100"
                    >
                      Mark En Route
                    </button>
                  )}
                  {(booking.status === 'assigned' || booking.status === 'en_route') && (
                    <button
                      type="button"
                      onClick={() => onAdvanceStatus(booking, 'arrived')}
                      className="min-h-[40px] text-xs font-medium px-3.5 rounded-xl bg-[#E6F4F3] text-[#0F766E] hover:bg-teal-100"
                    >
                      Mark Arrived
                    </button>
                  )}
                  {booking.status === 'arrived' && (
                    <button
                      type="button"
                      onClick={() => onAdvanceStatus(booking, 'in_progress')}
                      className="min-h-[40px] text-xs font-medium px-3.5 rounded-xl bg-[#E6F4F3] text-[#0F766E] hover:bg-teal-100"
                    >
                      Start Visit
                    </button>
                  )}
                  {booking.status === 'in_progress' && (
                    <button
                      type="button"
                      onClick={() => onAdvanceStatus(booking, 'completed')}
                      className="min-h-[40px] text-xs font-medium px-3.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
                    >
                      Complete Visit
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onCancelBooking(booking)}
                    className="min-h-[40px] text-xs font-medium px-3.5 rounded-xl text-[#4A6066] hover:text-red-700 hover:bg-red-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Care Milestones Timeline */}
          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5">
            <div className="flex items-center gap-2 mb-4">
              <ClipboardList className="w-4 h-4 text-[#0F766E]" />
              <h3 className="font-display text-base font-semibold text-[#0F2429]">
                Live Visit Checklist
              </h3>
            </div>
            <div className="space-y-3">
              {MILESTONES.map((step, index) => {
                const done = booking.milestones.includes(step.id);
                return (
                  <div key={step.id} className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[11px] font-semibold ${
                        done
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#EEF4F4] text-[#4A6066]'
                      }`}
                    >
                      {done ? <Check className="w-3 h-3" /> : index + 1}
                    </div>
                    <div className="min-w-0 flex-1 pb-2.5 border-b border-[#EEF4F4] last:border-b-0 last:pb-0">
                      <div
                        className={`text-sm font-medium ${
                          done ? 'text-[#0F2429]' : 'text-[#4A6066]'
                        }`}
                      >
                        {step.label}
                      </div>
                      <div className="text-xs text-[#4A6066]">{step.description}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Vitals/Summary + Live Chat + Rating */}
        <div className="lg:col-span-5 space-y-5">
          {/* Vitals & Doctor Summary */}
          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#0F766E]" />
              <h3 className="font-display text-base font-semibold text-[#0F2429]">
                Vitals &amp; Care Summary
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-sm">
              <div className="rounded-xl bg-[#F6FAFA] border border-[#DAE6E6] p-3">
                <div className="text-[11px] text-[#4A6066]">Blood Pressure</div>
                <div className="font-semibold text-[#0F2429] tabular-nums mt-0.5">
                  {booking.vitalsBp || 'Not logged yet'}
                </div>
              </div>
              <div className="rounded-xl bg-[#F6FAFA] border border-[#DAE6E6] p-3">
                <div className="text-[11px] text-[#4A6066]">SpO2</div>
                <div className="font-semibold text-[#0F2429] tabular-nums mt-0.5">
                  {booking.vitalsSpo2 || 'Not logged yet'}
                </div>
              </div>
              <div className="rounded-xl bg-[#F6FAFA] border border-[#DAE6E6] p-3">
                <div className="text-[11px] text-[#4A6066]">Temperature</div>
                <div className="font-semibold text-[#0F2429] tabular-nums mt-0.5">
                  {booking.vitalsTemp || 'Not logged yet'}
                </div>
              </div>
              <div className="rounded-xl bg-[#F6FAFA] border border-[#DAE6E6] p-3">
                <div className="text-[11px] text-[#4A6066]">Pulse Rate</div>
                <div className="font-semibold text-[#0F2429] tabular-nums mt-0.5">
                  {booking.vitalsPulse || 'Not logged yet'}
                </div>
              </div>
            </div>

            {booking.addons.length > 0 && (
              <div className="pt-2 border-t border-[#EEF4F4]">
                <div className="text-xs font-medium text-[#4A6066] mb-1">Requested Add-ons</div>
                <div className="text-xs text-[#0F2429]">
                  {booking.addons
                    .map((id) => ADDONS.find((a) => a.id === id)?.label || id)
                    .join(' · ')}
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-[#EEF4F4] space-y-2 text-sm">
              <div>
                <div className="text-xs font-medium text-[#4A6066]">Doctor Consultation Notes</div>
                <p className="text-[#0F2429] mt-0.5 text-sm">
                  {booking.doctorNotes || 'Companion will add notes during consultation.'}
                </p>
              </div>
              <div>
                <div className="text-xs font-medium text-[#4A6066]">Prescriptions &amp; Follow-up</div>
                <p className="text-[#0F2429] mt-0.5 text-sm">
                  {booking.prescriptionSummary || 'Pharmacy bills and medicine schedule will appear here.'}
                </p>
              </div>
            </div>
          </div>

          {/* In-app Chat */}
          <div className="bg-white border border-[#DAE6E6] rounded-2xl overflow-hidden flex flex-col">
            <div className="px-4 py-3.5 border-b border-[#EEF4F4] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#0F766E]" />
                <h3 className="font-display text-base font-semibold text-[#0F2429]">
                  Masked In-App Chat
                </h3>
              </div>
              <span className="text-xs text-[#4A6066] tabular-nums">{messages.length} messages</span>
            </div>

            <div className="p-4 space-y-2.5 max-h-[260px] overflow-y-auto bg-[#F6FAFA]">
              {messages.length === 0 ? (
                <p className="text-xs text-[#4A6066] text-center py-6">
                  Send instructions about parking, gate number, lab tokens, or patient comfort.
                </p>
              ) : (
                messages.map((msg) => {
                  const isMine = msg.senderRole === 'patient';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm ${
                          isMine
                            ? 'bg-[#0F766E] text-white'
                            : 'bg-white border border-[#DAE6E6] text-[#0F2429]'
                        }`}
                      >
                        <div className={`text-[10px] mb-0.5 ${isMine ? 'text-teal-100' : 'text-[#4A6066]'}`}>
                          {msg.senderName}
                        </div>
                        <div>{msg.text}</div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form onSubmit={handleChatSubmit} className="p-3 border-t border-[#EEF4F4] flex gap-2 bg-white">
              <input
                type="text"
                aria-label="Message companion"
                maxLength={500}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Message companion..."
                className="flex-1 min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm text-[#0F2429] focus:bg-white"
              />
              <button
                type="submit"
                disabled={sendingChat || !chatInput.trim()}
                className="min-h-[44px] min-w-[44px] px-3.5 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] disabled:opacity-50 text-white flex items-center justify-center transition-colors"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Post-visit Payment & Rating */}
          {booking.status === 'completed' && (
            <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="w-5 h-5" />
                <h3 className="font-display text-base font-semibold">
                  {booking.rating ? 'Thank you for your feedback' : 'Confirm Payment & Rate Visit'}
                </h3>
              </div>

              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setSelectedRating(star)}
                    className="p-1.5 rounded-lg hover:bg-[#EEF4F4] transition-colors"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= selectedRating
                          ? 'text-amber-500 fill-amber-500'
                          : 'text-[#CBD8D8]'
                      }`}
                    />
                  </button>
                ))}
                <span className="text-sm font-medium text-[#0F2429] ml-2 tabular-nums">
                  {selectedRating}/5
                </span>
              </div>

              <textarea
                rows={2}
                maxLength={400}
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="How was the companion's support with hospital procedures and care?"
                className="w-full p-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm text-[#0F2429] resize-none"
              />

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onPayAndRate(booking, selectedRating, reviewText)}
                  className="flex-1 min-h-[44px] rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-sm font-semibold transition-colors"
                >
                  {booking.paymentStatus === 'paid'
                    ? 'Update Review'
                    : booking.totalFare === 0
                      ? 'Submit Review (₹0 Seva Waived)'
                      : `Pay ${formatINR(booking.totalFare)} & Submit Review`}
                </button>
                <button
                  type="button"
                  onClick={onNewBookingClick}
                  className="min-h-[44px] px-4 rounded-xl border border-[#DAE6E6] text-sm font-medium text-[#0F2429] hover:bg-[#F6FAFA]"
                >
                  New Visit
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Masked Call Modal */}
      {showCallModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Masked call preview for ${companion.name}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCallModal(false);
          }}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-6 max-w-sm w-full text-center space-y-4 shadow-xl">
            <div className="mx-auto w-fit">
              <CompanionAvatar src={companion.avatarUrl} alt={companion.name} sizeClass="w-20 h-20" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-[#0F2429]">{companion.name}</h3>
              <p className="text-sm text-[#4A6066] mt-0.5">
                Masked virtual line protects your phone number
              </p>
              <div className="font-mono text-base font-semibold text-[#0F766E] mt-2 tabular-nums">
                +91 44-4900-XXXX
              </div>
            </div>
            <div className="flex gap-2 justify-center pt-1">
              <button
                type="button"
                onClick={() => setShowCallModal(false)}
                className="min-h-[44px] px-6 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                End Call Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Digital Invoice Modal */}
      {showInvoice && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Digital Care Invoice"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowInvoice(false);
          }}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-6 max-w-md w-full space-y-4 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0F2429]">Digital Care Invoice</h3>
                <p className="text-xs text-[#4A6066] tabular-nums">
                  {booking.id} · {booking.totalFare === 0 ? 'Free Seva Waiver' : `${booking.paymentMethod.toUpperCase()} · ${booking.paymentStatus === 'paid' ? 'Paid' : 'Pending'}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowInvoice(false)}
                className="min-w-[44px] min-h-[44px] rounded-xl hover:bg-[#EEF4F4] flex items-center justify-center text-[#4A6066]"
                aria-label="Close invoice"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-sm border-t border-b border-[#EEF4F4] py-4">
              <div className="flex justify-between">
                <span className="text-[#4A6066]">Patient</span>
                <span className="font-medium text-[#0F2429]">{booking.patientName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4A6066]">Companion</span>
                <span className="font-medium text-[#0F2429]">{booking.companionName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4A6066]">Service</span>
                <span className="font-medium text-[#0F2429]">{service.shortLabel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4A6066]">Hospital</span>
                <span className="font-medium text-[#0F2429] text-right max-w-[60%] truncate">{booking.hospitalName}</span>
              </div>
            </div>

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#4A6066]">Base care fee</span>
                <span className="tabular-nums text-[#0F2429]">{formatINR(booking.baseFare)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4A6066]">Support add-ons</span>
                <span className="tabular-nums text-[#0F2429]">{formatINR(booking.addonsFare)}</span>
              </div>
              {booking.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Package discount</span>
                  <span className="tabular-nums">−{formatINR(booking.discount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-[#DAE6E6] font-display font-bold text-[#0F2429] text-base">
                <span>Total Amount</span>
                <span className="tabular-nums">{formatINR(booking.totalFare)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="w-full min-h-[44px] rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-sm font-semibold"
            >
              Print / Save PDF Invoice
            </button>
          </div>
        </div>
      )}

      <QrPassModal
        open={showVisitQr}
        onClose={() => setShowVisitQr(false)}
        title={`Visit Handshake QR · ${booking.id}`}
        subtitle={`Show this QR to ${companion.name} on arrival for instant verified check-in`}
        badgeText="Verified Visit Pass QR"
        filenameSlug={`manitha-visit-${booking.id}`}
        payload={{
          kind: 'visit',
          bookingId: booking.id,
          shareCode: booking.shareCode,
          hospitalName: booking.hospitalName,
          companionName: companion.name,
          patientName: booking.patientName,
          otpHint: 'OTP Verified',
          startOtp: booking.startOtp,
        }}
      />
    </div>
  );
}
