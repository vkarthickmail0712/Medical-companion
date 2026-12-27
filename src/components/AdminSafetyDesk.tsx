import { useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  Database,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import {
  POSTGRES_SCHEMA_PREVIEW,
  formatINR,
  formatStatusLabel,
  getServiceById,
} from '../data/catalog';
import type { BookingRecord, CompanionProfile, SosAlertRecord } from '../types';
import { CompanionAvatar } from './CompanionAvatar';

interface AdminSafetyDeskProps {
  isAdmin: boolean;
  isSignedIn: boolean;
  companions: CompanionProfile[];
  bookings: BookingRecord[];
  sosAlerts: SosAlertRecord[];
  onToggleKyc: (companion: CompanionProfile) => void;
  onUpdateSosStatus: (alert: SosAlertRecord, status: 'acknowledged' | 'resolved') => void;
  onSeedCompanions: () => void;
  seeding: boolean;
}

export function AdminSafetyDesk({
  isAdmin,
  isSignedIn,
  companions,
  bookings,
  sosAlerts,
  onToggleKyc,
  onUpdateSosStatus,
  onSeedCompanions,
  seeding,
}: AdminSafetyDeskProps) {
  const [subTab, setSubTab] = useState<'ops' | 'kyc' | 'schema'>('ops');

  const activeSosCount = sosAlerts.filter((s) => s.status !== 'resolved').length;
  const grossBookingValue = bookings.reduce((sum, b) => sum + b.totalFare, 0);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-[#4A6066]">Admin Operations &amp; Safety</div>
          <h2 className="font-display text-xl font-bold text-[#0F2429] mt-0.5">
            Safety Desk &amp; Companion Verification
          </h2>
          <p className="text-sm text-[#4A6066] mt-0.5">
            Monitor active visits, respond to SOS emergencies, and approve companion KYC credentials.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#EEF4F4] rounded-xl shrink-0">
          {([
            ['ops', 'Operations'],
            ['kyc', 'KYC Directory'],
            ['schema', 'Schema & API'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSubTab(key)}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                subTab === key
                  ? 'bg-white text-[#0F2429] shadow-sm'
                  : 'text-[#4A6066] hover:text-[#0F2429]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4">
          <div className="text-xs font-medium text-[#4A6066]">Active SOS Alerts</div>
          <div className={`font-display text-2xl font-bold mt-1 tabular-nums ${activeSosCount > 0 ? 'text-[#DC2626]' : 'text-[#0F2429]'}`}>
            {activeSosCount}
          </div>
        </div>
        <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4">
          <div className="text-xs font-medium text-[#4A6066]">Tracked Bookings</div>
          <div className="font-display text-2xl font-bold text-[#0F2429] mt-1 tabular-nums">
            {bookings.length}
          </div>
        </div>
        <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4">
          <div className="text-xs font-medium text-[#4A6066]">Verified Companions</div>
          <div className="font-display text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
            {companions.filter((c) => c.kycVerified).length} / {companions.length}
          </div>
        </div>
        <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4">
          <div className="text-xs font-medium text-[#4A6066]">Total Volume</div>
          <div className="font-display text-2xl font-bold text-[#0F766E] mt-1 tabular-nums">
            {formatINR(grossBookingValue)}
          </div>
        </div>
      </div>

      {subTab === 'ops' && (
        <div className="space-y-5">
          {/* Per-Booking Unit Economics Margin Verification */}
          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-semibold text-[#0F2429]">
                  Per-Booking Unit Economics (Standard Paid Visit)
                </h3>
                <p className="text-xs text-[#4A6066]">
                  Customer Price − Companion Payout − Support/KYC Overhead = Gross Contribution Margin. Free Seva (₹0) visits are donor/volunteer-subsidized separately.
                </p>
              </div>
              <span className="text-xs font-bold text-[#0F766E] bg-[#E6F4F3] px-3 py-1.5 rounded-lg tabular-nums self-start">
                Healthy Margin: +₹220 / visit (22%)
              </span>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs tabular-nums">
              <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3">
                <div className="text-[#4A6066]">Avg. Customer Price (4h)</div>
                <div className="font-display text-lg font-bold text-[#0F2429] mt-0.5">₹1,000</div>
              </div>
              <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3">
                <div className="text-[#4A6066]">Companion Payout (68%)</div>
                <div className="font-display text-lg font-bold text-[#0F2429] mt-0.5">−₹680</div>
              </div>
              <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3">
                <div className="text-[#4A6066]">Support, KYC &amp; Safety</div>
                <div className="font-display text-lg font-bold text-[#0F2429] mt-0.5">−₹100</div>
              </div>
              <div className="rounded-xl bg-[#E6F4F3] border border-[#0F766E]/30 p-3">
                <div className="text-[#0F766E] font-medium">Gross Margin (&gt; ₹0)</div>
                <div className="font-display text-lg font-bold text-[#0F766E] mt-0.5">+₹220 (22%)</div>
              </div>
            </div>
          </div>

          {/* SOS Alerts Queue */}
          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2">
              <AlertOctagon className="w-4 h-4 text-[#DC2626]" />
              <h3 className="font-display text-base font-semibold text-[#0F2429]">
                SOS Emergency Queue
              </h3>
            </div>
            {sosAlerts.length === 0 ? (
              <p className="text-sm text-[#4A6066] py-3">
                No emergency alerts triggered. Use the red SOS button on any live visit to test rapid response dispatch.
              </p>
            ) : (
              <div className="space-y-2.5">
                {sosAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      alert.status === 'resolved'
                        ? 'border-[#DAE6E6] bg-[#F6FAFA]'
                        : 'border-red-200 bg-red-50/70'
                    }`}
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-xs font-semibold uppercase tracking-wide text-[#DC2626]">
                        {alert.status} · {alert.id}
                      </div>
                      <div className="text-sm font-bold text-[#0F2429]">
                        {alert.patientName} — {alert.locationLabel}
                      </div>
                      <div className="text-xs text-[#4A6066] tabular-nums">
                        GPS: {alert.lat.toFixed(4)}, {alert.lng.toFixed(4)}
                        {alert.emergencyContactPhone ? ` · ICE: ${alert.emergencyContactPhone}` : ''}
                      </div>
                    </div>
                    {alert.status !== 'resolved' && (
                      <div className="flex gap-2 shrink-0">
                        {alert.status === 'active' && isAdmin && (
                          <button
                            type="button"
                            onClick={() => onUpdateSosStatus(alert, 'acknowledged')}
                            className="min-h-[40px] px-3 rounded-xl bg-amber-600 text-white text-xs font-semibold"
                          >
                            Acknowledge
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onUpdateSosStatus(alert, 'resolved')}
                          className="min-h-[40px] px-3 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                        >
                          Mark Resolved
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Bookings Table */}
          <div className="bg-white border border-[#DAE6E6] rounded-2xl overflow-hidden">
            <div className="px-4 sm:px-5 py-4 border-b border-[#EEF4F4]">
              <h3 className="font-display text-base font-semibold text-[#0F2429]">
                Booking Monitor
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F6FAFA] text-xs font-medium text-[#4A6066] border-b border-[#EEF4F4]">
                  <tr>
                    <th className="px-4 py-3">Booking</th>
                    <th className="px-4 py-3">Patient</th>
                    <th className="px-4 py-3">Companion</th>
                    <th className="px-4 py-3">Service</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Fare</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF4F4]">
                  {bookings.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-[#4A6066]">
                        No bookings created yet.
                      </td>
                    </tr>
                  ) : (
                    bookings.map((b) => (
                      <tr key={b.id} className="hover:bg-[#F6FAFA]/70">
                        <td className="px-4 py-3 font-mono text-xs text-[#0F2429] tabular-nums">{b.id}</td>
                        <td className="px-4 py-3 font-medium text-[#0F2429]">{b.patientName}</td>
                        <td className="px-4 py-3 text-[#4A6066]">{b.companionName}</td>
                        <td className="px-4 py-3 text-[#4A6066]">{getServiceById(b.serviceType).shortLabel}</td>
                        <td className="px-4 py-3 font-medium text-[#0F766E]">{formatStatusLabel(b.status)}</td>
                        <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatINR(b.totalFare)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {subTab === 'kyc' && (
        <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-semibold text-[#0F2429]">
                Companion KYC &amp; Certifications
              </h3>
              <p className="text-xs text-[#4A6066]">
                Review police verification, nursing/first-aid credentials, and toggle active approval.
              </p>
            </div>
            {isSignedIn && isAdmin && (
              <button
                type="button"
                disabled={seeding}
                onClick={onSeedCompanions}
                className="min-h-[40px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] disabled:opacity-50 text-white text-xs font-semibold whitespace-nowrap"
              >
                {seeding ? 'Syncing...' : 'Sync Companion Catalog to Firestore'}
              </button>
            )}
          </div>

          <div className="divide-y divide-[#EEF4F4]">
            {companions.map((comp) => (
              <div key={comp.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <CompanionAvatar src={comp.avatarUrl} alt={comp.name} sizeClass="w-12 h-12" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#0F2429] flex items-center gap-1.5">
                      <span>{comp.name}</span>
                      {comp.kycVerified && <ShieldCheck className="w-4 h-4 text-emerald-600" />}
                    </div>
                    <div className="text-xs text-[#4A6066]">
                      {comp.badgeNumber} · {comp.certifications.join(', ')}
                    </div>
                    <div className="text-xs text-[#4A6066]">
                      {comp.area} · {comp.languages.join(', ')} · {formatINR(comp.hourlyRate)}/hr
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleKyc(comp)}
                  className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 ${
                    comp.kycVerified
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                      : 'bg-[#0F766E] text-white hover:bg-[#0D5F59]'
                  }`}
                >
                  {comp.kycVerified ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Verified
                    </>
                  ) : (
                    <>
                      <UserCheck className="w-3.5 h-3.5" />
                      Approve KYC
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'schema' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-[#0F766E]" />
              <h3 className="font-display text-base font-semibold text-[#0F2429]">
                Reference PostgreSQL + PostGIS Schema
              </h3>
            </div>
            <pre className="p-4 rounded-xl bg-[#0F2429] text-[#E6F4F3] text-xs font-mono overflow-x-auto leading-relaxed">
              {POSTGRES_SCHEMA_PREVIEW}
            </pre>
          </div>
          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
            <h3 className="font-display text-base font-semibold text-[#0F2429]">
              Core Platform Endpoints &amp; Live Collections
            </h3>
            <div className="divide-y divide-[#EEF4F4] text-sm">
              {[
                ['POST /api/bookings', 'Create instant or scheduled visit with upfront fare & OTP pair'],
                ['GET /companions', 'Live geospatial directory of KYC-verified health companions'],
                ['PATCH /bookings/:id', 'Start/End OTP verification, milestones, vitals & notes'],
                ['POST /bookings/:id/messages', 'Masked real-time chat scoped to patient & companion'],
                ['POST /sosAlerts', 'One-tap emergency dispatch with live GPS & ICE contacts'],
                ['PATCH /companions/:id', 'Admin KYC verification & companion online toggle'],
              ].map(([route, desc]) => (
                <div key={route} className="py-3">
                  <div className="font-mono text-xs font-semibold text-[#0F766E]">{route}</div>
                  <div className="text-xs text-[#4A6066] mt-0.5">{desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
