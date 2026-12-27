import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  CreditCard,
  HandHeart,
  MapPin,
  ShieldCheck,
  Star,
  Wallet,
} from 'lucide-react';
import {
  ADDONS,
  HOSPITALS,
  SERVICES,
  TIME_SLOTS,
  calculateEstimate,
  formatINR,
} from '../data/catalog';
import type {
  BookingMode,
  CompanionProfile,
  DurationType,
  PaymentMethod,
  ServiceType,
} from '../types';
import { CompanionAvatar } from './CompanionAvatar';

export interface BookingDraft {
  serviceType: ServiceType;
  bookingMode: BookingMode;
  durationType: DurationType;
  durationValue: number;
  scheduledDate: string;
  scheduledSlot: string;
  pickupAddress: string;
  hospitalName: string;
  addons: string[];
  notes: string;
  mobilityNeed: string;
  paymentMethod: PaymentMethod;
  companionId: string;
  sevaFreeWaiver?: boolean;
}

interface BookingPanelProps {
  draft: BookingDraft;
  companions: CompanionProfile[];
  onChange: (patch: Partial<BookingDraft>) => void;
  onSubmit: () => void;
  onBrowseHospitals?: () => void;
  onOpenSevaVolunteers?: () => void;
  isSubmitting: boolean;
  isSignedIn: boolean;
}

export function BookingPanel({
  draft,
  companions,
  onChange,
  onSubmit,
  onBrowseHospitals,
  onOpenSevaVolunteers,
  isSubmitting,
  isSignedIn,
}: BookingPanelProps) {
  const selectedService = SERVICES.find((s) => s.id === draft.serviceType) || SERVICES[0];
  const selectedCompanion = companions.find((c) => c.id === draft.companionId) || companions[0];
  const selectedHospital = HOSPITALS.find((h) => h.name === draft.hospitalName);
  const estimate = calculateEstimate(
    selectedService,
    selectedCompanion,
    draft.durationType,
    draft.durationValue,
    draft.addons,
  );
  const isSevaFree = Boolean(draft.sevaFreeWaiver);
  const displayTotal = isSevaFree ? 0 : estimate.totalFare;

  const toggleAddon = (id: string) => {
    const exists = draft.addons.includes(id);
    const next = exists ? draft.addons.filter((a) => a !== id) : [...draft.addons, id];
    onChange({ addons: next });
  };

  const durationUnitLabel =
    draft.durationType === 'hourly'
      ? draft.durationValue === 1
        ? 'hour'
        : 'hours'
      : draft.durationType === 'weekly'
        ? draft.durationValue === 1
          ? 'week'
          : 'weeks'
        : draft.durationValue === 1
          ? 'day'
          : 'days';

  const maxDuration =
    draft.durationType === 'hourly' ? 12 : draft.durationType === 'weekly' ? 8 : draft.durationType === 'daily' ? 14 : 30;

  return (
    <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0F2429] tracking-tight">
            Book a Health Companion
          </h2>
          <p className="text-sm text-[#4A6066] mt-0.5">
            Hospital escorts, bedside sitters, lab guides &amp; insurance desk help.
          </p>
        </div>
        <div className="text-right shrink-0">
          <div className="text-[11px] font-medium text-[#4A6066]">
            {isSevaFree ? 'Seva Care Total' : 'Estimated total'}
          </div>
          <div className="font-display text-xl font-bold text-[#0F766E] tabular-nums">
            {isSevaFree ? '₹0 Free' : formatINR(displayTotal)}
          </div>
        </div>
      </div>

      {/* 100% Free Seva Care Waiver Option */}
      <div className={`rounded-xl border p-3.5 transition-colors ${isSevaFree ? 'bg-[#F0FDFA] border-[#0F766E]' : 'bg-[#F6FAFA] border-[#DAE6E6]'}`}>
        <div className="flex items-start justify-between gap-3">
          <label className="flex items-start gap-2.5 cursor-pointer flex-1">
            <input
              type="checkbox"
              checked={isSevaFree}
              onChange={(e) => onChange({ sevaFreeWaiver: e.target.checked })}
              className="accent-[#0F766E] w-4 h-4 mt-0.5 shrink-0"
            />
            <span className="space-y-0.5">
              <span className="text-xs font-bold text-[#0F2429] inline-flex items-center gap-1.5">
                <HandHeart className="w-3.5 h-3.5 text-[#0F766E]" />
                Cannot afford? Request 100% Free Seva Support (₹0)
              </span>
              <span className="block text-[11px] text-[#4A6066] leading-snug">
                Waives 100% of platform &amp; companion charges and connects you with a free community Seva Volunteer.
              </span>
            </span>
          </label>
          {onOpenSevaVolunteers && (
            <button
              type="button"
              onClick={onOpenSevaVolunteers}
              className="text-[11px] font-semibold text-[#0F766E] hover:underline whitespace-nowrap shrink-0 mt-0.5"
            >
              View Volunteers
            </button>
          )}
        </div>
      </div>

      {/* Mode toggle: Book Now / Schedule Later */}
      <div className="grid grid-cols-2 gap-1 p-1 bg-[#EEF4F4] rounded-xl">
        <button
          type="button"
          onClick={() => onChange({ bookingMode: 'now' })}
          className={`min-h-[40px] rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-1.5 ${
            draft.bookingMode === 'now'
              ? 'bg-white text-[#0F2429] shadow-sm'
              : 'text-[#4A6066] hover:text-[#0F2429]'
          }`}
        >
          <Clock className="w-4 h-4" />
          Book Now
        </button>
        <button
          type="button"
          onClick={() => onChange({ bookingMode: 'scheduled' })}
          className={`min-h-[40px] rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-1.5 ${
            draft.bookingMode === 'scheduled'
              ? 'bg-white text-[#0F2429] shadow-sm'
              : 'text-[#4A6066] hover:text-[#0F2429]'
          }`}
        >
          <Calendar className="w-4 h-4" />
          Schedule Later
        </button>
      </div>

      {/* Locations */}
      <div className="space-y-3">
        <div>
          <label htmlFor="pickup-address" className="block text-xs font-medium text-[#4A6066] mb-1.5">
            Pickup / Patient Location
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-[#0F766E] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="pickup-address"
              type="text"
              value={draft.pickupAddress}
              onChange={(e) => onChange({ pickupAddress: e.target.value })}
              placeholder="Enter home address or ward"
              className="w-full min-h-[44px] pl-10 pr-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm text-[#0F2429] focus:bg-white transition-colors"
            />
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="hospital-select" className="text-xs font-medium text-[#4A6066]">
              Destination Hospital ({HOSPITALS.length} Chennai Hospitals)
            </label>
            {onBrowseHospitals && (
              <button
                type="button"
                onClick={onBrowseHospitals}
                className="text-xs font-medium text-[#0F766E] hover:underline"
              >
                View all &amp; facilities
              </button>
            )}
          </div>
          <select
            id="hospital-select"
            value={draft.hospitalName}
            onChange={(e) => onChange({ hospitalName: e.target.value })}
            className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm text-[#0F2429] focus:bg-white transition-colors"
          >
            {(['Central', 'South', 'West', 'North', 'OMR / GST'] as const).map((zone) => (
              <optgroup key={zone} label={`${zone} Chennai`}>
                {HOSPITALS.filter((h) => h.zone === zone).map((h) => (
                  <option key={h.id} value={h.name}>
                    {h.name} — {h.area}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          {selectedHospital && (
            <div className="mt-2 rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] px-3 py-2 text-[11px] text-[#4A6066] space-y-0.5">
              <div className="font-medium text-[#0F2429]">
                Facilities: {selectedHospital.facilities.slice(0, 4).join(' · ')}
              </div>
              <div>
                Support ready: {selectedHospital.attenderSupport.slice(0, 3).join(' · ')}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Schedule Date & Slot */}
      {draft.bookingMode === 'scheduled' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div>
            <label htmlFor="sched-date" className="block text-xs font-medium text-[#4A6066] mb-1.5">
              Visit Date
            </label>
            <input
              id="sched-date"
              type="date"
              value={draft.scheduledDate}
              onChange={(e) => onChange({ scheduledDate: e.target.value })}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm text-[#0F2429]"
            />
          </div>
          <div>
            <label htmlFor="sched-slot" className="block text-xs font-medium text-[#4A6066] mb-1.5">
              Start Time Slot
            </label>
            <select
              id="sched-slot"
              value={draft.scheduledSlot}
              onChange={(e) => onChange({ scheduledSlot: e.target.value })}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm text-[#0F2429]"
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Service Type Selection */}
      <div>
        <div className="text-xs font-medium text-[#4A6066] mb-2">Select Care Service</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {SERVICES.map((service) => {
            const active = draft.serviceType === service.id;
            return (
              <button
                key={service.id}
                type="button"
                onClick={() => onChange({ serviceType: service.id })}
                className={`text-left p-3 rounded-xl border transition-all min-h-[44px] ${
                  active
                    ? 'border-[#0F766E] bg-[#E6F4F3]/60'
                    : 'border-[#DAE6E6] bg-white hover:border-[#0F766E]/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#0F2429] truncate">
                    {service.shortLabel}
                  </span>
                  <span className="text-xs font-medium text-[#0F766E] tabular-nums shrink-0">
                    {formatINR(service.baseHourly)}/hr
                  </span>
                </div>
                <p className="text-xs text-[#4A6066] mt-1 line-clamp-2">{service.summary}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Duration & Package Selection */}
      <div className="space-y-3 border-t border-[#EEF4F4] pt-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[#4A6066]">Shift Duration / Package</span>
          <span className="text-sm font-semibold text-[#0F2429] tabular-nums">
            {draft.durationValue} {durationUnitLabel}
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1 p-1 bg-[#EEF4F4] rounded-xl">
          {(['hourly', 'daily', 'weekly', 'custom'] as DurationType[]).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() =>
                onChange({
                  durationType: type,
                  durationValue: type === 'hourly' ? 4 : type === 'weekly' ? 1 : type === 'daily' ? 2 : 5,
                })
              }
              className={`min-h-[36px] rounded-lg text-xs font-medium capitalize transition-colors ${
                draft.durationType === type
                  ? 'bg-white text-[#0F2429] shadow-sm'
                  : 'text-[#4A6066] hover:text-[#0F2429]'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
        <input
          type="range"
          min={draft.durationType === 'hourly' ? 2 : 1}
          max={maxDuration}
          value={Math.min(draft.durationValue, maxDuration)}
          onChange={(e) => onChange({ durationValue: Number(e.target.value) })}
          aria-label="Duration amount"
          className="w-full accent-[#0F766E] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-[#4A6066] tabular-nums">
          <span>Min {draft.durationType === 'hourly' ? '2 hrs' : '1'}</span>
          <span>Package savings apply automatically</span>
          <span>Max {maxDuration}</span>
        </div>
      </div>

      {/* Add-on assistance (diagnostics, cab, insurance, wheelchair, meds) */}
      <div className="space-y-2.5 border-t border-[#EEF4F4] pt-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[#4A6066]">
            Optional Support Add-ons
          </span>
          <span className="text-[11px] text-[#4A6066] tabular-nums">
            {draft.addons.length} selected
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {ADDONS.map((addon) => {
            const active = draft.addons.includes(addon.id);
            return (
              <button
                key={addon.id}
                type="button"
                onClick={() => toggleAddon(addon.id)}
                className={`flex items-start justify-between gap-2 text-left p-2.5 rounded-xl border transition-colors min-h-[44px] ${
                  active
                    ? 'border-[#0F766E] bg-[#E6F4F3]/50'
                    : 'border-[#DAE6E6] bg-white hover:border-[#0F766E]/40'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#0F2429] flex items-center gap-1.5">
                    <span
                      className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                        active
                          ? 'bg-[#0F766E] border-[#0F766E] text-white'
                          : 'border-[#B8CACA] bg-white'
                      }`}
                    >
                      {active && <Check className="w-3 h-3" />}
                    </span>
                    <span className="truncate">{addon.label}</span>
                  </div>
                  <p className="text-[11px] text-[#4A6066] mt-0.5 pl-5.5 truncate">{addon.detail}</p>
                </div>
                <span className="text-xs font-medium text-[#0F2429] tabular-nums shrink-0">
                  +{formatINR(addon.price)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Nearby Verified Companion Picker */}
      <div className="space-y-2.5 border-t border-[#EEF4F4] pt-5">
        <div className="text-xs font-medium text-[#4A6066]">Choose Your Verified Companion</div>
        <div className="space-y-2">
          {companions.map((comp) => {
            const active = comp.id === draft.companionId;
            return (
              <button
                key={comp.id}
                type="button"
                onClick={() => onChange({ companionId: comp.id })}
                className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-colors ${
                  active
                    ? 'border-[#0F766E] bg-[#E6F4F3]/50'
                    : 'border-[#DAE6E6] bg-white hover:border-[#0F766E]/40'
                }`}
              >
                <CompanionAvatar src={comp.avatarUrl} alt={comp.name} sizeClass="w-12 h-12" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#0F2429] truncate">{comp.name}</span>
                    <span className="text-xs font-semibold text-[#0F2429] tabular-nums shrink-0">
                      {formatINR(comp.hourlyRate)}/hr
                    </span>
                  </div>
                  <div className="text-xs text-[#4A6066] truncate">{comp.roleTitle}</div>
                  <div className="flex items-center gap-1.5 text-[11px] text-[#4A6066] mt-1 tabular-nums flex-wrap">
                    <span className="inline-flex items-center gap-0.5 text-[#0F2429] font-medium">
                      <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                      {comp.rating.toFixed(1)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{comp.etaMinutes} min away</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{comp.languages.join(', ')}</span>
                    {comp.kycVerified && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-0.5 text-emerald-700 font-medium">
                          <ShieldCheck className="w-3 h-3" />
                          Verified
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Patient Mobility & Care Notes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-[#EEF4F4] pt-5">
        <div>
          <label htmlFor="mobility-need" className="block text-xs font-medium text-[#4A6066] mb-1.5">
            Mobility Requirement
          </label>
          <select
            id="mobility-need"
            value={draft.mobilityNeed}
            onChange={(e) => onChange({ mobilityNeed: e.target.value })}
            className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm text-[#0F2429]"
          >
            <option>Independent walking</option>
            <option>Walking support / arm assist</option>
            <option>Wheelchair preferred</option>
            <option>Bedside / stretcher assistance</option>
          </select>
        </div>
        <div>
          <label htmlFor="pay-method" className="block text-xs font-medium text-[#4A6066] mb-1.5">
            {isSevaFree ? 'Cost Status' : 'Payment Method'}
          </label>
          {isSevaFree ? (
            <div className="min-h-[44px] px-3 rounded-xl border border-[#0F766E]/40 bg-[#F0FDFA] text-xs font-semibold text-[#0F766E] flex items-center gap-2">
              <HandHeart className="w-4 h-4 shrink-0" />
              100% Waived · Free Seva Volunteer (₹0)
            </div>
          ) : (
            <div className="relative">
              {draft.paymentMethod === 'card' ? (
                <CreditCard className="w-4 h-4 text-[#0F766E] absolute left-3 top-1/2 -translate-y-1/2" />
              ) : (
                <Wallet className="w-4 h-4 text-[#0F766E] absolute left-3 top-1/2 -translate-y-1/2" />
              )}
              <select
                id="pay-method"
                value={draft.paymentMethod}
                onChange={(e) => onChange({ paymentMethod: e.target.value as PaymentMethod })}
                className="w-full min-h-[44px] pl-10 pr-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm text-[#0F2429]"
              >
                <option value="upi">UPI (GPay / PhonePe)</option>
                <option value="card">Debit / Credit Card</option>
                <option value="wallet">Manitha Neeyam Wallet</option>
                <option value="cash">Cash after visit</option>
              </select>
            </div>
          )}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="care-notes" className="block text-xs font-medium text-[#4A6066] mb-1.5">
            Instructions for Companion (doctor, tests, insurance policy, medicines)
          </label>
          <textarea
            id="care-notes"
            rows={2}
            maxLength={500}
            value={draft.notes}
            onChange={(e) => onChange({ notes: e.target.value })}
            placeholder="e.g. Dr. Ramesh at 10:30 AM, fasting blood test + X-ray first, Star Health cashless desk."
            className="w-full p-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm text-[#0F2429] focus:bg-white resize-none"
          />
        </div>
      </div>

      {/* Price Breakdown */}
      <div className="rounded-xl bg-[#F6FAFA] border border-[#DAE6E6] p-4 space-y-2 text-sm">
        <div className="flex justify-between text-[#4A6066]">
          <span>
            {selectedService.shortLabel} ({draft.durationValue} {durationUnitLabel})
          </span>
          <span className="tabular-nums text-[#0F2429]">{formatINR(estimate.baseFare)}</span>
        </div>
        {estimate.addonsFare > 0 && (
          <div className="flex justify-between text-[#4A6066]">
            <span>Support add-ons ({draft.addons.length})</span>
            <span className="tabular-nums text-[#0F2429]">{formatINR(estimate.addonsFare)}</span>
          </div>
        )}
        {estimate.discount > 0 && (
          <div className="flex justify-between text-emerald-700 font-medium">
            <span>Package duration savings</span>
            <span className="tabular-nums">−{formatINR(estimate.discount)}</span>
          </div>
        )}
        {isSevaFree && (
          <div className="flex justify-between text-[#0F766E] font-semibold">
            <span>Seva Care Fee Waiver (100%)</span>
            <span className="tabular-nums">−{formatINR(estimate.totalFare)}</span>
          </div>
        )}
        <div className="flex justify-between pt-2 border-t border-[#DAE6E6] font-display font-bold text-[#0F2429]">
          <span>{isSevaFree ? 'Payable Total (Free Seva)' : 'Upfront Total'}</span>
          <span className="tabular-nums text-[#0F766E]">{isSevaFree ? '₹0' : formatINR(displayTotal)}</span>
        </div>
      </div>

      {/* Primary CTA */}
      <button
        type="button"
        disabled={isSubmitting || !draft.pickupAddress.trim()}
        onClick={onSubmit}
        className="w-full min-h-[50px] rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] disabled:opacity-60 text-white font-display font-semibold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.99] shadow-sm"
      >
        <span>
          {isSubmitting
            ? isSevaFree
              ? 'Matching free Seva volunteer...'
              : 'Assigning companion...'
            : isSevaFree
              ? 'Request Free Seva Volunteer · ₹0'
              : draft.bookingMode === 'now'
                ? `Find & Book Companion · ${formatINR(displayTotal)}`
                : `Schedule Visit · ${formatINR(displayTotal)}`}
        </span>
        <ArrowRight className="w-4 h-4" />
      </button>
      {!isSignedIn && (
        <p className="text-xs text-center text-[#4A6066]">
          Bookings work instantly in this session. Sign in with Google anytime to save history across devices.
        </p>
      )}
    </div>
  );
}
