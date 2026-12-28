import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Crown,
  PauseCircle,
  Pencil,
  PlayCircle,
  Plus,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { QrPassModal } from '../shared/QrPassModal';
import { MEMBERSHIP_PLANS, type MembershipPlan } from '../../data/careEcosystem';
import { formatINRSimple } from '../../lib/recoveryEngine';

const MEMBERSHIP_STORAGE_KEY = 'manithaneeyam_active_membership_v1';
const MEMBERSHIP_PROFILE_KEY = 'manithaneeyam_user_membership_profile_v1';

interface UserMembershipProfile {
  memberName: string;
  memberId: string;
  status: 'active' | 'paused';
  startedAt: string;
  familyMembers: string[];
  hoursUsed: number;
}

function generateMemberId(): string {
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `MN-CH-2026-${digits}`;
}

function createDefaultProfile(): UserMembershipProfile {
  return {
    memberName: 'Primary Member',
    memberId: generateMemberId(),
    status: 'active',
    startedAt: new Date().toISOString().slice(0, 10),
    familyMembers: [],
    hoursUsed: 0,
  };
}

function parseIncludedHours(label: string): number | null {
  const match = label.match(/(\d+)/);
  return match ? Number(match[1]) : null;
}

function formatRenewalDate(startedAt: string, billing: 'monthly' | 'annual'): string {
  const base = new Date(`${startedAt}T00:00:00`);
  if (Number.isNaN(base.getTime())) return '—';
  const next = new Date(base);
  if (billing === 'annual') {
    next.setFullYear(next.getFullYear() + 1);
  } else {
    next.setMonth(next.getMonth() + 1);
  }
  return next.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

interface MembershipCardsViewProps {
  onSelectPlanNotify: (plan: MembershipPlan, billing: 'monthly' | 'annual') => void;
  onBookWithPlan: () => void;
}

export function MembershipCardsView({
  onSelectPlanNotify,
  onBookWithPlan,
}: MembershipCardsViewProps) {
  const [billing, setBilling] = useState<'monthly' | 'annual'>('monthly');
  const [activePlanId, setActivePlanId] = useState<string>(() => {
    try {
      return localStorage.getItem(MEMBERSHIP_STORAGE_KEY) || 'plan_daypass';
    } catch {
      return 'plan_daypass';
    }
  });
  const [profile, setProfile] = useState<UserMembershipProfile>(() => {
    try {
      const raw = localStorage.getItem(MEMBERSHIP_PROFILE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<UserMembershipProfile>;
        return {
          memberName: parsed.memberName || 'Primary Member',
          memberId: parsed.memberId || generateMemberId(),
          status: parsed.status === 'paused' ? 'paused' : 'active',
          startedAt: parsed.startedAt || new Date().toISOString().slice(0, 10),
          familyMembers: Array.isArray(parsed.familyMembers) ? parsed.familyMembers : [],
          hoursUsed: typeof parsed.hoursUsed === 'number' && parsed.hoursUsed >= 0 ? parsed.hoursUsed : 0,
        };
      }
    } catch {
      // ignore storage read error
    }
    return createDefaultProfile();
  });
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.memberName);
  const [newFamilyMember, setNewFamilyMember] = useState('');
  const [showPassQr, setShowPassQr] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(MEMBERSHIP_STORAGE_KEY, activePlanId);
    } catch {
      // ignore
    }
  }, [activePlanId]);

  useEffect(() => {
    try {
      localStorage.setItem(MEMBERSHIP_PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // ignore
    }
  }, [profile]);

  const activePlan = MEMBERSHIP_PLANS.find((p) => p.id === activePlanId) || MEMBERSHIP_PLANS[0];
  const activePrice = billing === 'annual' ? activePlan.annualMonthlyPrice : activePlan.monthlyPrice;
  const maxHours = useMemo(() => parseIncludedHours(activePlan.includedHours), [activePlan.includedHours]);
  const renewalDate = useMemo(
    () => formatRenewalDate(profile.startedAt, billing),
    [profile.startedAt, billing],
  );
  const hoursRemaining = maxHours !== null ? Math.max(0, maxHours - profile.hoursUsed) : null;
  const usagePct = maxHours !== null && maxHours > 0 ? Math.min(100, Math.round((profile.hoursUsed / maxHours) * 100)) : 0;

  const handleSaveName = () => {
    const cleaned = nameDraft.trim() || 'Primary Member';
    setProfile((prev) => ({ ...prev, memberName: cleaned }));
    setNameDraft(cleaned);
    setEditingName(false);
  };

  const handleAddFamilyMember = () => {
    const cleaned = newFamilyMember.trim();
    if (!cleaned) return;
    if (profile.familyMembers.some((m) => m.toLowerCase() === cleaned.toLowerCase())) {
      setNewFamilyMember('');
      return;
    }
    setProfile((prev) => ({
      ...prev,
      familyMembers: [...prev.familyMembers, cleaned].slice(0, 6),
    }));
    setNewFamilyMember('');
  };

  const handleRemoveFamilyMember = (idx: number) => {
    setProfile((prev) => ({
      ...prev,
      familyMembers: prev.familyMembers.filter((_, i) => i !== idx),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header + Billing Toggle */}
      <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1.5">
            <Crown className="w-3.5 h-3.5" />
            User Membership Plan &amp; Care Passes
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2429] mt-0.5">
            Your Personal &amp; Family Health Care Membership
          </h2>
          <p className="text-xs sm:text-sm text-[#4A6066] mt-1 max-w-2xl">
            Manage your digital Member ID pass, covered family members, and monthly hours usage—or switch between day passes, family care plans, senior clubs, rehab passes, and NRI concierge tiers.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EEF4F4] self-start shrink-0">
          <button
            type="button"
            onClick={() => setBilling('monthly')}
            className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold transition-colors ${
              billing === 'monthly' ? 'bg-white text-[#0F2429] shadow-sm' : 'text-[#4A6066]'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBilling('annual')}
            className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold transition-colors ${
              billing === 'annual' ? 'bg-[#0F766E] text-white' : 'text-[#4A6066]'
            }`}
          >
            Annual (Save 20%)
          </button>
        </div>
      </div>

      {/* Digital User Membership Card */}
      <div className="rounded-2xl bg-[#0F2429] text-white p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
              <span className="inline-flex items-center gap-1.5 text-teal-300 font-semibold">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                Digital Care Member Pass
              </span>
              <span className="text-white/40">|</span>
              <span className="font-mono text-teal-100 tabular-nums">{profile.memberId}</span>
              <span className="text-white/40">|</span>
              <span
                className={`font-semibold ${
                  profile.status === 'active' ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {profile.status === 'active' ? 'Active' : 'Paused'}
              </span>
            </div>

            {editingName ? (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <input
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveName();
                  }}
                  maxLength={48}
                  aria-label="Primary member name"
                  className="min-h-[40px] px-3 rounded-xl bg-white/10 border border-white/25 text-white text-sm font-semibold placeholder:text-slate-300 focus:outline-none focus:border-teal-300"
                />
                <button
                  type="button"
                  onClick={handleSaveName}
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold"
                >
                  Save Name
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <h3 className="font-display text-xl sm:text-2xl font-bold truncate">
                  {profile.memberName}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setNameDraft(profile.memberName);
                    setEditingName(true);
                  }}
                  aria-label="Edit member name"
                  className="min-h-[40px] min-w-[40px] rounded-xl inline-flex items-center justify-center text-teal-200 hover:bg-white/10"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <p className="text-xs sm:text-sm text-teal-100/90">
              <strong className="text-white font-semibold">{activePlan.name}</strong> ·{' '}
              <span className="tabular-nums">
                {activePrice === 0 ? 'Pay per use' : `${formatINRSimple(activePrice)}/mo (${billing})`}
              </span>{' '}
              · Next renewal: <span className="tabular-nums">{renewalDate}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowPassQr(true)}
              className="min-h-[42px] px-3.5 rounded-xl bg-teal-400/20 hover:bg-teal-400/30 border border-teal-300/40 text-teal-100 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <QrCode className="w-4 h-4 text-teal-200" />
              Show Pass QR
            </button>
            <button
              type="button"
              onClick={() =>
                setProfile((prev) => ({
                  ...prev,
                  status: prev.status === 'active' ? 'paused' : 'active',
                }))
              }
              className="min-h-[42px] px-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              {profile.status === 'active' ? (
                <>
                  <PauseCircle className="w-4 h-4 text-amber-300" />
                  Pause Pass
                </>
              ) : (
                <>
                  <PlayCircle className="w-4 h-4 text-emerald-300" />
                  Resume Pass
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onBookWithPlan}
              className="min-h-[42px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold whitespace-nowrap"
            >
              Book Using Pass
            </button>
          </div>
        </div>

        {/* Usage & Family Slots */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-4 border-t border-white/15">
          {/* Benefit Hours Usage Tracker */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-teal-100">Plan Benefit Hours Used</span>
              <span className="font-mono tabular-nums text-white font-semibold">
                {maxHours !== null
                  ? `${profile.hoursUsed} / ${maxHours} hrs (${hoursRemaining} left)`
                  : `${profile.hoursUsed} hrs logged`}
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-teal-400 transition-all"
                style={{ width: `${maxHours !== null ? usagePct : Math.min(100, profile.hoursUsed * 10)}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setProfile((prev) => ({
                    ...prev,
                    hoursUsed: maxHours !== null ? Math.min(maxHours, prev.hoursUsed + 1) : prev.hoursUsed + 1,
                  }))
                }
                className="min-h-[40px] px-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Log 1 Hour Used
              </button>
              <button
                type="button"
                onClick={() => setProfile((prev) => ({ ...prev, hoursUsed: 0 }))}
                className="min-h-[40px] px-3.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-medium text-teal-200 inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Cycle
              </button>
              <span className="text-[11px] text-slate-300 ml-auto">
                Physio: {activePlan.physioSessions}
              </span>
            </div>
          </div>

          {/* Covered Family Members */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-teal-100 inline-flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                Covered Family Members ({profile.familyMembers.length}/6)
              </span>
              <span className="text-[11px] text-slate-300">Saved locally</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                aria-label="Add dependent parent or spouse name"
                value={newFamilyMember}
                onChange={(e) => setNewFamilyMember(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddFamilyMember();
                }}
                placeholder="Add parent or spouse name..."
                maxLength={40}
                className="flex-1 min-w-0 min-h-[40px] px-3 rounded-xl bg-white/10 border border-white/20 text-xs text-white placeholder:text-slate-300 focus:outline-none focus:border-teal-300"
              />
              <button
                type="button"
                onClick={handleAddFamilyMember}
                disabled={profile.familyMembers.length >= 6}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] disabled:opacity-40 text-white text-xs font-semibold shrink-0"
              >
                Add
              </button>
            </div>
            {profile.familyMembers.length === 0 ? (
              <p className="text-[11px] text-slate-300">
                Add up to 6 dependents so attenders know who is covered under this pass.
              </p>
            ) : (
              <ul className="divide-y divide-white/10 rounded-xl bg-white/5 px-3">
                {profile.familyMembers.map((member, idx) => (
                  <li key={`${member}-${idx}`} className="flex items-center justify-between py-1 text-xs">
                    <span className="text-white truncate">{member}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFamilyMember(idx)}
                      aria-label={`Remove ${member}`}
                      className="min-h-[40px] min-w-[40px] rounded-xl inline-flex items-center justify-center text-slate-300 hover:text-rose-300 hover:bg-white/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Gym-style Membership Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {MEMBERSHIP_PLANS.map((plan) => {
          const price = billing === 'annual' ? plan.annualMonthlyPrice : plan.monthlyPrice;
          const isCurrent = plan.id === activePlanId;
          return (
            <div
              key={plan.id}
              className={`rounded-2xl p-5 flex flex-col justify-between gap-5 border transition-colors ${
                plan.highlighted
                  ? 'bg-white border-[#0F766E] ring-1 ring-[#0F766E]/25 shadow-sm'
                  : 'bg-white border-[#DAE6E6] hover:border-[#0F766E]/60'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-[#0F766E]">
                      {plan.tierLabel}
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#0F2429] mt-0.5">
                      {plan.name}
                    </h3>
                  </div>
                  {isCurrent && (
                    <span className="text-[11px] font-bold text-[#0F766E] shrink-0">Active</span>
                  )}
                </div>

                <div>
                  <div className="flex items-baseline gap-1">
                    <span className="font-display text-3xl font-extrabold text-[#0F2429] tabular-nums">
                      {price === 0 ? 'Free' : formatINRSimple(price)}
                    </span>
                    {price > 0 && (
                      <span className="text-xs text-[#4A6066]">/ month</span>
                    )}
                  </div>
                  <p className="text-xs text-[#4A6066] mt-1 leading-relaxed">
                    {plan.tagline}
                  </p>
                </div>

                {/* Key pass metrics */}
                <div className="grid grid-cols-2 gap-2 py-3 border-y border-[#EEF4F4] text-xs">
                  <div>
                    <div className="text-[10px] text-[#4A6066]">Companion Hours</div>
                    <div className="font-semibold text-[#0F2429] tabular-nums">{plan.includedHours}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#4A6066]">Physio Support</div>
                    <div className="font-semibold text-[#0F2429]">{plan.physioSessions}</div>
                  </div>
                </div>

                <ul className="space-y-2 text-xs text-[#4A6066]">
                  {plan.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setActivePlanId(plan.id);
                    onSelectPlanNotify(plan, billing);
                  }}
                  className={`w-full min-h-[44px] rounded-xl text-xs font-semibold transition-colors ${
                    isCurrent
                      ? 'bg-[#EEF4F4] text-[#0F2429]'
                      : plan.highlighted
                        ? 'bg-[#0F766E] hover:bg-[#0D5F59] text-white'
                        : 'bg-[#0F2429] hover:bg-[#1C3840] text-white'
                  }`}
                >
                  {isCurrent ? 'Selected Plan' : plan.ctaLabel}
                </button>
                <div className="text-[11px] text-center text-[#4A6066]">
                  Best for: {plan.bestFor}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Comparison Table */}
      <div className="bg-white border border-[#DAE6E6] rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#EEF4F4]">
          <h3 className="font-display text-sm font-bold text-[#0F2429]">
            Compare All Membership Passes
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-[#F6FAFA] border-b border-[#DAE6E6] text-left text-[#4A6066]">
                <th className="py-2.5 px-4 font-semibold">Membership</th>
                <th className="py-2.5 px-4 font-semibold text-right">Monthly Rate</th>
                <th className="py-2.5 px-4 font-semibold">Included Hours</th>
                <th className="py-2.5 px-4 font-semibold">Physio Visits</th>
                <th className="py-2.5 px-4 font-semibold">Escorts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4F4]">
              {MEMBERSHIP_PLANS.map((p) => {
                const price = billing === 'annual' ? p.annualMonthlyPrice : p.monthlyPrice;
                return (
                  <tr key={p.id}>
                    <td className="py-3 px-4 font-semibold text-[#0F2429]">{p.name}</td>
                    <td className="py-3 px-4 text-right font-semibold tabular-nums">
                      {price === 0 ? 'Pay/use' : formatINRSimple(price)}
                    </td>
                    <td className="py-3 px-4 text-[#4A6066] tabular-nums">{p.includedHours}</td>
                    <td className="py-3 px-4 text-[#4A6066]">{p.physioSessions}</td>
                    <td className="py-3 px-4 text-[#4A6066]">{p.escortVisits}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <QrPassModal
        open={showPassQr}
        onClose={() => setShowPassQr(false)}
        title={`Digital Care Pass · ${profile.memberName}`}
        subtitle={`${activePlan.name} · Covered family benefits & hours pass`}
        badgeText="Member Care Pass QR"
        filenameSlug={`manitha-care-pass-${profile.memberId}`}
        payload={{
          kind: 'pass',
          memberId: profile.memberId,
          memberName: profile.memberName,
          planName: activePlan.name,
          status: profile.status,
          familyCount: profile.familyMembers.length,
          renewalDate,
        }}
      />
    </div>
  );
}
