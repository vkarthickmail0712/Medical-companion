import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  Building2,
  ClipboardCheck,
  FileCheck2,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Scale,
  ShieldCheck,
  TrendingUp,
  X,
} from 'lucide-react';
import { BreadcrumbBar } from '../components/shared/BreadcrumbBar';
import { SkeletonCard } from '../design-system/AsyncPrimitives';
import { formatINRSimple, ROLE_PERMITTED_MODULES, computeUnitEconomics } from '../lib/recoveryEngine';
import type {
  BookingRecord,
  ClaimLineItem,
  ClinicalProtocol,
  CompanionProfile,
  ConsentAuditLog,
  DailyTaskLog,
  EnterpriseModuleId,
  EnterpriseRole,
  InsuranceClaim,
  PatientRecoveryCase,
  ProtocolReviewStatus,
  RecoveryOrganization,
  SosAlertRecord,
  SymptomLog,
  CareMessage,
} from '../types';

const HospitalPortal = lazy(() =>
  import('../components/recovery/HospitalPortal').then((m) => ({ default: m.HospitalPortal })),
);
const InsurerPortal = lazy(() =>
  import('../components/recovery/InsurerPortal').then((m) => ({ default: m.InsurerPortal })),
);
const AdminSafetyDesk = lazy(() =>
  import('../components/AdminSafetyDesk').then((m) => ({ default: m.AdminSafetyDesk })),
);
const AdminGovernancePortal = lazy(() =>
  import('../components/recovery/AdminGovernancePortal').then((m) => ({ default: m.AdminGovernancePortal })),
);

interface EnterpriseDesktopShellProps {
  role: EnterpriseRole;
  isAdmin: boolean;
  isSignedIn: boolean;
  // Companion dispatch & SOS ops
  companions: CompanionProfile[];
  bookings: BookingRecord[];
  sosAlerts: SosAlertRecord[];
  onToggleKyc: (companion: CompanionProfile) => void;
  onUpdateSosStatus: (alert: SosAlertRecord, status: 'acknowledged' | 'resolved') => void;
  onSeedCompanions: () => void;
  seeding: boolean;
  // Clinical, NHCX, & GxP governance
  protocols: ClinicalProtocol[];
  organizations: RecoveryOrganization[];
  cases: PatientRecoveryCase[];
  taskLogs: DailyTaskLog[];
  symptomLogs: SymptomLog[];
  messages: CareMessage[];
  claims: InsuranceClaim[];
  auditLogs: ConsentAuditLog[];
  onPublishCase: (newCase: Omit<PatientRecoveryCase, 'id' | 'updatedAtMs'>) => void;
  onResolveEscalation: (caseId: string, replyBody: string) => void;
  onHospitalReplyMessage: (caseId: string, body: string) => void;
  onLogPhotoAudit: (caseId: string, patientName: string) => void;
  onSubmitClaim: (claim: Omit<InsuranceClaim, 'id' | 'createdAtMs' | 'updatedAtMs'>) => void;
  onRespondClaimQuery: (claimId: string, queryId: string, responseText: string, fileName: string) => void;
  onRaiseQuery: (claimId: string, requiredDocType: string, queryText: string) => void;
  onAdjudicateClaim: (
    claimId: string,
    decision: 'approved' | 'partial_approved' | 'rejected' | 'settled',
    updatedItems: ClaimLineItem[],
    note: string,
    utrNumber?: string,
    expectedVersion?: number,
  ) => void;
  onSaveProtocol: (protocol: ClinicalProtocol) => void;
  onUpdateProtocolStatus: (protocolId: string, status: ProtocolReviewStatus) => void;
  onToggleOrgVerified: (orgId: string) => void;
  onUpdateOrgSla: (orgId: string, preauthMins: number, dischargeMins: number, followupHours: number) => void;
  onResetDemoData?: () => void;
  onNotify: (msg: string, tone?: 'ok' | 'alert') => void;
  onReturnHome?: () => void;
}

const MODULE_META: Record<
  EnterpriseModuleId,
  { label: string; subtitle: string; Icon: typeof Activity }
> = {
  triage_discharges: {
    label: 'Clinical Triage & Discharges',
    subtitle: 'Red→Amber→Green risk queue, slide-over vitals & 2-min discharge publisher',
    Icon: Activity,
  },
  dispatch_ops: {
    label: 'Dispatch & Companion Ops',
    subtitle: 'Active visits board, SOS emergency queue & companion KYC/police clearance',
    Icon: ClipboardCheck,
  },
  claims_nhcx: {
    label: 'Claims, SLA & NHCX Desk',
    subtitle: 'IRDAI 1h/3h timers, split-pane query resolution, deductions & UTR settlement',
    Icon: Scale,
  },
  protocol_cms: {
    label: 'Protocol CMS & Registry',
    subtitle: 'Pharma GxP Draft→Review→Publish lifecycle, HFR/HPR & TPA SLA configuration',
    Icon: FileCheck2,
  },
  analytics_audit: {
    label: 'Analytics, Unit Econ & Audit',
    subtitle: 'Executive KPIs, adherence/TAT trends & append-only DPDP CSV audit export',
    Icon: BarChart3,
  },
};

const ROLE_TITLES: Record<EnterpriseRole, string> = {
  hospital_submitter: 'Hospital Clinical & TPA Console',
  insurance_tpa: 'Insurer / TPA Adjudication Desk',
  business_owner: 'Business Operations & Unit Economics',
  super_admin: 'IT Security, GxP & Platform Admin',
};

export function EnterpriseDesktopShell(props: EnterpriseDesktopShellProps) {
  const { role } = props;
  const permittedModules = useMemo(() => ROLE_PERMITTED_MODULES[role], [role]);
  const [activeModule, setActiveModule] = useState<EnterpriseModuleId>(permittedModules[0]);
  const [railCollapsed, setRailCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [adminSubView, setAdminSubView] = useState<'protocols' | 'orgs' | 'schema'>('protocols');
  const [analyticsSubView, setAnalyticsSubView] = useState<'analytics' | 'audit'>(
    role === 'business_owner' ? 'analytics' : 'audit',
  );

  // RBAC state guard: always reset activeModule into the permitted set when role changes
  useEffect(() => {
    if (!permittedModules.includes(activeModule)) {
      setActiveModule(permittedModules[0]);
    }
    setAnalyticsSubView(role === 'business_owner' ? 'analytics' : 'audit');
  }, [role, permittedModules, activeModule]);

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileDrawerOpen]);

  const effectiveModule = permittedModules.includes(activeModule)
    ? activeModule
    : permittedModules[0];

  const econ = useMemo(
    () => computeUnitEconomics(props.bookings, props.claims, props.cases),
    [props.bookings, props.claims, props.cases],
  );

  const activeMeta = MODULE_META[effectiveModule];

  const renderRailItems = () => (
    <nav aria-label="Enterprise workspace modules" className="space-y-1">
      {permittedModules.map((modId) => {
        const meta = MODULE_META[modId];
        const Icon = meta.Icon;
        const selected = effectiveModule === modId;
        return (
          <button
            key={modId}
            type="button"
            onClick={() => {
              setActiveModule(modId);
              setMobileDrawerOpen(false);
            }}
            title={meta.label}
            className={`w-full min-h-[44px] px-3 rounded-xl flex items-center gap-2.5 text-left text-xs font-semibold transition-colors ${
              selected
                ? 'bg-[#0F766E] text-white'
                : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {!railCollapsed && <span className="truncate">{meta.label}</span>}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="flex flex-col lg:flex-row gap-5 items-start">
      {/* Desktop Fluent-2 Collapsible Left Rail */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-white border border-[#CBD5E1] rounded-2xl p-3 space-y-4 sticky top-[76px] transition-all ${
          railCollapsed ? 'w-[72px]' : 'w-[264px]'
        }`}
      >
        <div className="flex items-center justify-between gap-2 px-1">
          {!railCollapsed && (
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">
                Enterprise Console
              </div>
              <div className="text-xs font-bold text-[#0F172A] truncate">
                {ROLE_TITLES[role]}
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={() => setRailCollapsed((v) => !v)}
            aria-label={railCollapsed ? 'Expand sidebar rail' : 'Collapse sidebar rail'}
            className="min-h-[40px] min-w-[40px] rounded-lg hover:bg-[#F1F5F9] flex items-center justify-center text-[#475569]"
          >
            {railCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        {renderRailItems()}

        {!railCollapsed && (
          <div className="pt-3 border-t border-[#F1F5F9] px-1 text-[11px] text-[#475569] space-y-1">
            <div className="font-semibold text-[#0F172A] inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0F766E]" />
              RBAC Scoped Session
            </div>
            <p className="leading-snug">
              Showing {permittedModules.length} of 5 platform modules authorized for <strong className="text-[#0F172A]">{role.replace('_', ' ')}</strong>.
            </p>
          </div>
        )}
      </aside>

      {/* Mobile / Tablet Module Switcher */}
      <div className="lg:hidden w-full bg-white border border-[#CBD5E1] rounded-2xl p-3 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#0F766E] truncate">
            {ROLE_TITLES[role]}
          </div>
          <div className="text-xs sm:text-sm font-bold text-[#0F172A] truncate">{activeMeta.label}</div>
        </div>
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className="min-h-[44px] px-3 sm:px-3.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] text-xs font-semibold text-[#0F172A] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <Menu className="w-4 h-4 shrink-0" />
          <span>Modules ({permittedModules.length})</span>
        </button>
      </div>

      {mobileDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Enterprise Modules"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileDrawerOpen(false);
          }}
          className="lg:hidden fixed inset-0 z-50 bg-black/50 p-4 flex items-start justify-start"
        >
          <div className="w-full max-w-xs bg-white border border-[#CBD5E1] rounded-2xl p-4 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="font-display text-sm font-bold text-[#0F172A]">{ROLE_TITLES[role]}</div>
              <button
                type="button"
                aria-label="Close modules menu"
                onClick={() => setMobileDrawerOpen(false)}
                className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-[#F1F5F9] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderRailItems()}
          </div>
        </div>
      )}

      {/* Main High-Density Workspace */}
      <div className="flex-1 min-w-0 w-full space-y-5">
        <BreadcrumbBar
          items={(() => {
            const items = [
              ...(props.onReturnHome ? [{ id: 'bc-home', label: 'Home', onClick: props.onReturnHome }] : []),
              {
                id: `bc-role-${role}`,
                label: ROLE_TITLES[role],
                onClick: () => setActiveModule(permittedModules[0]),
              },
            ];
            if (effectiveModule === 'protocol_cms') {
              const adminSubLabels: Record<'protocols' | 'orgs' | 'schema', string> = {
                protocols: 'Protocol CMS',
                orgs: 'HFR-HPR Registry',
                schema: 'DB Schema & RLS',
              };
              return [
                ...items,
                {
                  id: 'bc-mod-protocol_cms',
                  label: activeMeta.label,
                  onClick: () => setAdminSubView('protocols'),
                },
                {
                  id: `bc-sub-admin-${adminSubView}`,
                  label: adminSubLabels[adminSubView],
                },
              ];
            }
            if (effectiveModule === 'analytics_audit') {
              const analyticsLabels: Record<'analytics' | 'audit', string> = {
                analytics: 'Executive KPIs & TAT',
                audit: 'DPDP Audit Log',
              };
              return [
                ...items,
                {
                  id: 'bc-mod-analytics_audit',
                  label: activeMeta.label,
                  onClick: () => setAnalyticsSubView(role === 'business_owner' ? 'analytics' : 'audit'),
                },
                {
                  id: `bc-sub-analytics-${analyticsSubView}`,
                  label: analyticsLabels[analyticsSubView],
                },
              ];
            }
            return [
              ...items,
              {
                id: `bc-mod-${effectiveModule}`,
                label: activeMeta.label,
              },
            ];
          })()}
          menuLabel="Modules"
          menuGroups={[
            {
              id: 'ent-modules',
              label: ROLE_TITLES[role],
              items: permittedModules.map((modId) => ({
                id: `ent-mod-${modId}`,
                label: MODULE_META[modId].label,
                active: effectiveModule === modId,
                onSelect: () => setActiveModule(modId),
              })),
            },
          ]}
          rightAction={
            props.onReturnHome ? (
              <button
                type="button"
                onClick={props.onReturnHome}
                className="min-h-[40px] px-3 rounded-xl bg-[#0F766E] hover:bg-[#0F5156] text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
              >
                Back to Home
              </button>
            ) : undefined
          }
        />
        <div className="bg-white border border-[#CBD5E1] rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#0F766E]">
              {ROLE_TITLES[role]}
            </div>
            <h1 className="font-display text-xl font-bold text-[#0F172A] mt-0.5">
              {activeMeta.label}
            </h1>
            <p className="text-xs text-[#475569] mt-0.5">{activeMeta.subtitle}</p>
          </div>
          {props.onResetDemoData && role === 'super_admin' && (
            <button
              type="button"
              onClick={props.onResetDemoData}
              className="min-h-[40px] px-3.5 rounded-xl border border-[#CBD5E1] hover:border-[#DC2626] text-xs font-semibold text-[#475569] hover:text-[#991B1B]"
            >
              Reset Sandbox Seed
            </button>
          )}
        </div>

        <Suspense fallback={<SkeletonCard lines={5} />}>
          {/* MODULE 1: CLINICAL TRIAGE & DISCHARGES */}
          {effectiveModule === 'triage_discharges' && (
            <HospitalPortal
              protocols={props.protocols}
              organizations={props.organizations}
              cases={props.cases}
              taskLogs={props.taskLogs}
              symptomLogs={props.symptomLogs}
              messages={props.messages}
              claims={props.claims}
              onPublishCase={props.onPublishCase}
              onResolveEscalation={props.onResolveEscalation}
              onHospitalReplyMessage={props.onHospitalReplyMessage}
              onLogPhotoAudit={props.onLogPhotoAudit}
              onSubmitClaim={props.onSubmitClaim}
              onRespondClaimQuery={props.onRespondClaimQuery}
              onNotify={props.onNotify}
            />
          )}

          {/* MODULE 2: DISPATCH & COMPANION OPS */}
          {effectiveModule === 'dispatch_ops' && (
            <AdminSafetyDesk
              isAdmin={props.isAdmin || role === 'business_owner' || role === 'super_admin'}
              isSignedIn={props.isSignedIn}
              companions={props.companions}
              bookings={props.bookings}
              sosAlerts={props.sosAlerts}
              onToggleKyc={props.onToggleKyc}
              onUpdateSosStatus={props.onUpdateSosStatus}
              onSeedCompanions={props.onSeedCompanions}
              seeding={props.seeding}
            />
          )}

          {/* MODULE 3: CLAIMS, SLA & NHCX DESK */}
          {effectiveModule === 'claims_nhcx' && (
            <div className="space-y-4">
              {role === 'hospital_submitter' ? (
                <div className="space-y-3">
                  <div className="rounded-xl bg-[#E6F4F3] border border-[#0F766E]/30 px-4 py-2.5 text-xs text-[#0F172A] flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#0F766E] shrink-0" />
                    <span>
                      <strong>Hospital NHCX &amp; TPA Submission Desk:</strong> Open tab &quot;Hospital NHCX / TPA Desk&quot; below to submit pre-auth bundles, upload OT notes for open queries, and track IRDAI 1h/3h SLA countdowns.
                    </span>
                  </div>
                  <HospitalPortal
                    protocols={props.protocols}
                    organizations={props.organizations}
                    cases={props.cases}
                    taskLogs={props.taskLogs}
                    symptomLogs={props.symptomLogs}
                    messages={props.messages}
                    claims={props.claims}
                    onPublishCase={props.onPublishCase}
                    onResolveEscalation={props.onResolveEscalation}
                    onHospitalReplyMessage={props.onHospitalReplyMessage}
                    onLogPhotoAudit={props.onLogPhotoAudit}
                    onSubmitClaim={props.onSubmitClaim}
                    onRespondClaimQuery={props.onRespondClaimQuery}
                    onNotify={props.onNotify}
                  />
                </div>
              ) : (
                <InsurerPortal
                  claims={props.claims}
                  cases={props.cases}
                  auditLogs={props.auditLogs}
                  onRaiseQuery={props.onRaiseQuery}
                  onAdjudicateClaim={props.onAdjudicateClaim}
                />
              )}
            </div>
          )}

          {/* MODULE 4: PROTOCOL CMS & PARTNER REGISTRY */}
          {effectiveModule === 'protocol_cms' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {([
                  ['protocols', 'Protocol CMS (Draft → Review → Publish)'],
                  ['orgs', 'Hospitals, HFR/HPR & TPA Registry'],
                  ['schema', 'DB Schema & RLS Blueprint'],
                ] as const).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setAdminSubView(key)}
                    className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold border transition-colors ${
                      adminSubView === key
                        ? 'bg-[#0F766E] text-white border-[#0F766E]'
                        : 'bg-white text-[#475569] border-[#CBD5E1] hover:border-[#0F766E]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <AdminGovernancePortal
                protocols={props.protocols}
                organizations={props.organizations}
                cases={props.cases}
                claims={props.claims}
                auditLogs={props.auditLogs}
                onSaveProtocol={props.onSaveProtocol}
                onUpdateProtocolStatus={props.onUpdateProtocolStatus}
                onToggleOrgVerified={props.onToggleOrgVerified}
                onUpdateOrgSla={props.onUpdateOrgSla}
                onResetDemoData={props.onResetDemoData}
                onNotify={props.onNotify}
                initialTab={adminSubView}
                hideTabStrip
              />
            </div>
          )}

          {/* MODULE 5: SECURITY, ANALYTICS & DPDP AUDIT */}
          {effectiveModule === 'analytics_audit' && (
            <div className="space-y-5">
              {/* Executive Unit Economics Summary */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 tabular-nums">
                <div className="bg-white border border-[#CBD5E1] rounded-2xl p-4">
                  <div className="text-[11px] font-medium text-[#475569]">Fill Rate / Seva Free Visits</div>
                  <div className="font-display text-xl font-bold text-[#0F172A] mt-0.5">
                    {econ.fillRatePct}% · {econ.sevaFreeCount} ₹0
                  </div>
                </div>
                <div className="bg-white border border-[#CBD5E1] rounded-2xl p-4">
                  <div className="text-[11px] font-medium text-[#475569]">Platform Gross Margin (18%)</div>
                  <div className="font-display text-xl font-bold text-[#166534] mt-0.5 inline-flex items-center gap-1">
                    <TrendingUp className="w-4 h-4" />
                    {formatINRSimple(econ.platformMarginInr)}
                  </div>
                </div>
                <div className="bg-white border border-[#CBD5E1] rounded-2xl p-4">
                  <div className="text-[11px] font-medium text-[#475569]">Red-Flag Active Cases</div>
                  <div className="font-display text-xl font-bold text-[#991B1B] mt-0.5">
                    {econ.escalatedCount}
                  </div>
                </div>
                <div className="bg-white border border-[#CBD5E1] rounded-2xl p-4">
                  <div className="text-[11px] font-medium text-[#475569]">Open Claim Queries</div>
                  <div className="font-display text-xl font-bold text-[#92400E] mt-0.5">
                    {econ.openQueryCount}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {([
                  ['analytics', 'Executive KPIs & TAT Charts'],
                  ['audit', 'Append-Only DPDP Audit Log'],
                ] as const).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setAnalyticsSubView(key)}
                    className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold border transition-colors ${
                      analyticsSubView === key
                        ? 'bg-[#0F766E] text-white border-[#0F766E]'
                        : 'bg-white text-[#475569] border-[#CBD5E1] hover:border-[#0F766E]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <AdminGovernancePortal
                protocols={props.protocols}
                organizations={props.organizations}
                cases={props.cases}
                claims={props.claims}
                auditLogs={props.auditLogs}
                onSaveProtocol={props.onSaveProtocol}
                onUpdateProtocolStatus={props.onUpdateProtocolStatus}
                onToggleOrgVerified={props.onToggleOrgVerified}
                onUpdateOrgSla={props.onUpdateOrgSla}
                onResetDemoData={props.onResetDemoData}
                onNotify={props.onNotify}
                initialTab={analyticsSubView}
                hideTabStrip
              />
            </div>
          )}
        </Suspense>
      </div>
    </div>
  );
}
