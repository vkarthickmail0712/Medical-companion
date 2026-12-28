import { lazy, Suspense, useState, type ReactNode } from 'react';
import {
  Activity,
  BookOpen,
  Building2,
  CheckCircle2,
  Droplets,
  FileScan,
  HandHeart,
  HeartPulse,
  Home,
  Navigation,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Tent,
  UserCircle,
  Users,
} from 'lucide-react';
import { HUB_CLUSTERS, type CareHubSubTab } from '../components/care/CareHubView';
import { type DonorHubSubTab } from '../components/care/BloodAndDonorHubView';
import { type DecodeSubTab } from '../components/care/DecodeHubView';
import type { PatientSubView } from '../components/recovery/PatientRecoveryPortal';
import { BreadcrumbBar, type BreadcrumbItem, type BreadcrumbMenuGroup } from '../components/shared/BreadcrumbBar';
import { type SupportJumpTab } from '../components/shared/CorporateHeaderMenu';
import { ClinicalDisclaimerBanner, SkeletonCard } from '../design-system/AsyncPrimitives';
import type { RecoveryPlatformController } from '../hooks/useRecoveryPlatformState';
import heroCareImg from '../assets/images/manitha_hero_care_1798390325408.jpg';
import { BookingPanel, type BookingDraft } from '../components/BookingPanel';
import { CityMap } from '../components/CityMap';
import { LiveTrackingView } from '../components/LiveTrackingView';
import { AbhaRecordsView } from '../components/AbhaRecordsView';
import { ProfileView } from '../components/ProfileView';
import { HomepageStoryReel } from '../components/shared/HomepageStoryReel';
import { ThirukkuralBanner } from '../components/shared/ThirukkuralBanner';
import { DataFreshnessBar } from '../lib/dataUpdateEngine';
import { resolveExperimentCopy } from '../lib/abTesting';
import { HOSPITALS, SUPPORTIVE_FACILITIES } from '../data/catalog';
import { formatElapsedRecovery } from '../lib/recoveryEngine';
import type {
  AbhaIdentity,
  BookingRecord,
  ChatMessage,
  CompanionProfile,
  HealthRecord,
  HospitalPlace,
  InsuranceClaim,
  InsuranceKycRecord,
  PatientProfile,
  PatientRecoveryCase,
  PlatformPersona,
  ServiceType,
} from '../types';

const CareHubView = lazy(() =>
  import('../components/care/CareHubView').then((m) => ({ default: m.CareHubView })),
);
const RecoveryHub = lazy(() =>
  import('../components/recovery/RecoveryHub').then((m) => ({ default: m.RecoveryHub })),
);

export type ConsumerTab = 'home' | 'book_help' | 'recovery' | 'claims' | 'profile';

interface ConsumerMobileShellProps {
  persona: Extract<PlatformPersona, 'patient' | 'attender'>;
  activeTab: ConsumerTab;
  onChangeTab: (tab: ConsumerTab) => void;
  bookSubView?: 'new' | 'track';
  onChangeBookSubView?: (sub: 'new' | 'track') => void;
  claimsSubView?: 'claims' | 'abha';
  onChangeClaimsSubView?: (sub: 'claims' | 'abha') => void;
  // Care directory & modal triggers
  careDirectoryOpen: boolean;
  onOpenCareDirectory: (
    careSubTab: CareHubSubTab,
    options?: {
      supportSubTab?: SupportJumpTab;
      decodeSubTab?: DecodeSubTab;
      donorSubTab?: DonorHubSubTab;
    },
  ) => void;
  onCloseCareDirectory: () => void;
  careHubSubTab: CareHubSubTab;
  supportSubTab: SupportJumpTab;
  decodeSubTab: DecodeSubTab;
  donorSubTab: DonorHubSubTab;
  onChangeCareHubSubTab: (sub: CareHubSubTab) => void;
  onChangeSupportSubTab?: (sub: SupportJumpTab) => void;
  onChangeDecodeSubTab?: (sub: DecodeSubTab) => void;
  onChangeDonorSubTab?: (sub: DonorHubSubTab) => void;
  // Shared booking, tracking, ABHA, & recovery state
  profile: PatientProfile;
  userEmail?: string | null;
  isSignedIn: boolean;
  companions: CompanionProfile[];
  bookings: BookingRecord[];
  activeBooking: BookingRecord | null;
  messages: ChatMessage[];
  draft: BookingDraft;
  onChangeDraft: (patch: Partial<BookingDraft>) => void;
  onCreateBooking: () => void | Promise<void>;
  isSubmitting: boolean;
  onSelectBooking: (booking: BookingRecord) => void;
  onUseCurrentLocation: () => void;
  onAdvanceBookingStatus: (booking: BookingRecord, status: BookingRecord['status']) => void | Promise<void>;
  onPayAndRate: (booking: BookingRecord, rating: number, reviewNote: string) => void | Promise<void>;
  onTriggerSos: (booking: BookingRecord) => void | Promise<void>;
  onSendMessage: (text: string, role: 'patient' | 'companion') => Promise<void>;
  onCopyShareLink: (booking: BookingRecord) => void;
  abhaIdentity: AbhaIdentity;
  healthRecords: HealthRecord[];
  insuranceKyc: InsuranceKycRecord;
  onSaveProfile: (next: PatientProfile) => Promise<void>;
  onSaveAbha: (next: AbhaIdentity) => void;
  onAddHealthRecord: (payload: Omit<HealthRecord, 'id' | 'ownerId' | 'createdAtMs' | 'updatedAtMs'>) => Promise<void>;
  onToggleRecordConsent: (record: HealthRecord) => Promise<void>;
  onDeleteHealthRecord: (record: HealthRecord) => Promise<void>;
  onSaveInsuranceKyc: (next: InsuranceKycRecord) => Promise<void>;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenSosModal: () => void;
  recoveryController: RecoveryPlatformController;
  activeCasePreview?: PatientRecoveryCase | null;
  onSyncCaseRemote: (c: PatientRecoveryCase) => void | Promise<void>;
  onSyncClaimRemote: (cl: InsuranceClaim) => void | Promise<void>;
  onNotify: (msg: string, tone?: 'ok' | 'alert') => void;
  onSwitchToRole?: (tab: 'companion' | 'admin') => void;
  onNotifyBookSeva?: (volunteerName?: string) => void;
  onApplyHospitalToDraft: (hospital: HospitalPlace) => void;
  onApplyDeptSupport: (serviceType: ServiceType, addons: string[], hospitalName?: string) => void;
}

const SERVICE_CLUSTERS = [
  {
    id: 'hospital_escort' as ServiceType,
    title: 'OPD Escort & Wheelchair Help',
    detail: '4-hr verified human companion for queues, vitals & consultation',
    cta: 'Book OPD Escort',
  },
  {
    id: 'family_sitter' as ServiceType,
    title: '24×7 Bedside Sitter',
    detail: 'Day or overnight ward sitting with OTP handover',
    cta: 'Book Bedside Sitter',
  },
  {
    id: 'diagnostic_aid' as ServiceType,
    title: 'Lab, X-Ray & Sample Pick-up',
    detail: 'Fasting morning blood test escort & digital report filing',
    cta: 'Book Diagnostic Aid',
  },
  {
    id: 'insurance_desk' as ServiceType,
    title: 'Cashless Pre-Auth & TPA Runner',
    detail: 'NHCX bundle submission, discharge desk & GST bill check',
    cta: 'Book TPA Desk Help',
  },
];

export function ConsumerMobileShell(props: ConsumerMobileShellProps) {
  const {
    persona,
    activeTab,
    onChangeTab,
    careDirectoryOpen,
    onOpenCareDirectory,
    onCloseCareDirectory,
  } = props;

  const isAttender = persona === 'attender';
  const [internalBookSubView, setInternalBookSubView] = useState<'new' | 'track'>('new');
  const [internalClaimsSubView, setInternalClaimsSubView] = useState<'claims' | 'abha'>('claims');
  const [recoverySubView, setRecoverySubView] = useState<PatientSubView>('today');

  const bookSubView = props.bookSubView ?? internalBookSubView;
  const setBookSubView = (sub: 'new' | 'track') => {
    setInternalBookSubView(sub);
    props.onChangeBookSubView?.(sub);
  };
  const claimsSubView = props.claimsSubView ?? internalClaimsSubView;
  const setClaimsSubView = (sub: 'claims' | 'abha') => {
    setInternalClaimsSubView(sub);
    props.onChangeClaimsSubView?.(sub);
  };

  const breadcrumbs: BreadcrumbItem[] = (() => {
    const root: BreadcrumbItem = {
      id: 'bc-home',
      label: 'Home',
      onClick: () => {
        onCloseCareDirectory();
        onChangeTab('home');
      },
    };
    if (careDirectoryOpen) {
      const cluster = HUB_CLUSTERS.find((c) => c.items.some(([k]) => k === props.careHubSubTab)) || HUB_CLUSTERS[0];
      const currentItem = cluster.items.find(([k]) => k === props.careHubSubTab);
      const baseCrumbs: BreadcrumbItem[] = [
        root,
        {
          id: `bc-cluster-${cluster.id}`,
          label: cluster.label,
          onClick: () => props.onChangeCareHubSubTab(cluster.items[0][0]),
        },
      ];

      if (props.careHubSubTab === 'decode') {
        const decodeLabels: Record<DecodeSubTab, string> = {
          body_functions: 'Body Functions',
          device_functions: 'Device Functions',
          test_reports: 'Test Reports',
          disease_symptoms: 'Disease Symptoms',
          symptoms_decode: 'Symptoms Decode',
          medicine_decode: 'Medicine Purpose & Timing',
          disease_routine: 'Disease Routine Advice',
        };
        return [
          ...baseCrumbs,
          {
            id: 'bc-sub-decode',
            label: currentItem?.[1] || 'Decode Hub',
            onClick: () => props.onChangeDecodeSubTab?.('symptoms_decode'),
          },
          {
            id: `bc-decode-${props.decodeSubTab}`,
            label: decodeLabels[props.decodeSubTab] || 'Symptoms Decode',
          },
        ];
      }

      if (props.careHubSubTab === 'donors') {
        const donorLabels: Record<DonorHubSubTab, string> = {
          blood_banks: 'Blood Banks Directory',
          blood_volunteers: 'Blood Donor Volunteers',
          organ_donors: 'Organ & Tissue Donors',
          online_onboarding: 'Online Onboarding',
        };
        return [
          ...baseCrumbs,
          {
            id: 'bc-sub-donors',
            label: currentItem?.[1] || 'Blood & Organ Donors',
            onClick: () => props.onChangeDonorSubTab?.('blood_banks'),
          },
          {
            id: `bc-donor-${props.donorSubTab}`,
            label: donorLabels[props.donorSubTab] || 'Blood Banks Directory',
          },
        ];
      }

      if (props.careHubSubTab === 'support') {
        const supportLabels: Record<SupportJumpTab, string> = {
          faqs: 'FAQs',
          query: 'Create Query',
          write: 'Contacts & Escalation',
          about: 'About Us',
          reviews: 'Feedback & Reviews',
          social: 'Social Handles',
        };
        return [
          ...baseCrumbs,
          {
            id: 'bc-sub-support',
            label: currentItem?.[1] || 'Help & Support',
            onClick: () => props.onChangeSupportSubTab?.('faqs'),
          },
          {
            id: `bc-support-${props.supportSubTab}`,
            label: supportLabels[props.supportSubTab] || 'FAQs',
          },
        ];
      }

      return [
        ...baseCrumbs,
        {
          id: `bc-sub-${props.careHubSubTab}`,
          label: currentItem?.[1] || 'Care Directory',
        },
      ];
    }
    if (activeTab === 'home') {
      return [
        root,
        {
          id: 'bc-home-overview',
          label: isAttender ? 'Family Attender Overview' : 'Care Overview',
        },
      ];
    }
    if (activeTab === 'book_help') {
      return [
        root,
        {
          id: 'bc-book',
          label: 'Book Help',
          onClick: () => setBookSubView('new'),
        },
        {
          id: 'bc-book-sub',
          label: bookSubView === 'track' ? 'Live Track & OTP' : 'New Companion Booking',
        },
      ];
    }
    if (activeTab === 'recovery') {
      const recoverySubLabels: Record<PatientSubView, string> = {
        today: "Today's Care Plan",
        checkin: '1-Min Symptom Check-In',
        claims: 'Claims & Out-of-Pocket',
        messages: 'Care Team Messages',
        library: 'Recovery Protocols',
        caregiver: 'Family & Caregivers',
        onboarding: 'New Case / Discharge Scan',
      };
      return [
        root,
        {
          id: 'bc-rec',
          label: 'Post-Op Recovery',
          onClick: () => setRecoverySubView('today'),
        },
        {
          id: `bc-rec-${recoverySubView}`,
          label: recoverySubLabels[recoverySubView] || "Today's Care Plan",
        },
      ];
    }
    if (activeTab === 'claims') {
      return [
        root,
        {
          id: 'bc-clm',
          label: 'Claims & Docs',
          onClick: () => setClaimsSubView('claims'),
        },
        {
          id: 'bc-clm-sub',
          label: claimsSubView === 'abha' ? 'ABHA Health Records & KYC' : 'Live NHCX Claims',
        },
      ];
    }
    return [root, { id: 'bc-prof', label: 'Profile & Privacy' }];
  })();

  const breadcrumbMenuGroups: BreadcrumbMenuGroup[] = [
    {
      id: 'bmg-care',
      label: 'Primary Care Navigation',
      items: [
        {
          id: 'nav-home',
          label: 'Home · Care Overview',
          active: activeTab === 'home' && !careDirectoryOpen,
          onSelect: () => {
            onCloseCareDirectory();
            onChangeTab('home');
          },
        },
        {
          id: 'nav-book',
          label: 'Book Attender & Escort',
          active: activeTab === 'book_help' && bookSubView === 'new' && !careDirectoryOpen,
          onSelect: () => {
            onCloseCareDirectory();
            onChangeTab('book_help');
            setBookSubView('new');
          },
        },
        {
          id: 'nav-track',
          label: 'Live Visit Track & OTP',
          active: activeTab === 'book_help' && bookSubView === 'track' && !careDirectoryOpen,
          onSelect: () => {
            onCloseCareDirectory();
            onChangeTab('book_help');
            setBookSubView('track');
          },
        },
        {
          id: 'nav-recovery',
          label: 'Post-Op Recovery Plan',
          active: activeTab === 'recovery' && recoverySubView !== 'checkin' && !careDirectoryOpen,
          onSelect: () => {
            onCloseCareDirectory();
            onChangeTab('recovery');
            setRecoverySubView('today');
          },
        },
        {
          id: 'nav-checkin',
          label: 'Symptom Check-In',
          active: activeTab === 'recovery' && recoverySubView === 'checkin' && !careDirectoryOpen,
          onSelect: () => {
            onCloseCareDirectory();
            onChangeTab('recovery');
            setRecoverySubView('checkin');
          },
        },
        {
          id: 'nav-claims',
          label: 'Live NHCX Claims',
          active: activeTab === 'claims' && claimsSubView === 'claims' && !careDirectoryOpen,
          onSelect: () => {
            onCloseCareDirectory();
            onChangeTab('claims');
            setClaimsSubView('claims');
          },
        },
        {
          id: 'nav-abha',
          label: 'ABHA Health Records & KYC',
          active: activeTab === 'claims' && claimsSubView === 'abha' && !careDirectoryOpen,
          onSelect: () => {
            onCloseCareDirectory();
            onChangeTab('claims');
            setClaimsSubView('abha');
          },
        },
        {
          id: 'nav-profile',
          label: 'Profile & Privacy',
          active: activeTab === 'profile' && !careDirectoryOpen,
          onSelect: () => {
            onCloseCareDirectory();
            onChangeTab('profile');
          },
        },
      ],
    },
    {
      id: 'bmg-directories',
      label: 'Care Directories, Decode & Help',
      items: [
        {
          id: 'dir-hospitals',
          label: 'Chennai & India Hospitals',
          active: careDirectoryOpen && props.careHubSubTab === 'directory',
          onSelect: () => onOpenCareDirectory('directory'),
        },
        {
          id: 'dir-seva',
          label: 'Free Seva Volunteers (₹0)',
          active: careDirectoryOpen && props.careHubSubTab === 'seva',
          onSelect: () => onOpenCareDirectory('seva'),
        },
        {
          id: 'dir-donors',
          label: 'Blood Banks & Organ Donors',
          active: careDirectoryOpen && props.careHubSubTab === 'donors',
          onSelect: () => onOpenCareDirectory('donors', { donorSubTab: 'blood_banks' }),
        },
        {
          id: 'dir-decode',
          label: 'Decode Center (Labs & Meds)',
          active: careDirectoryOpen && props.careHubSubTab === 'decode',
          onSelect: () => onOpenCareDirectory('decode', { decodeSubTab: 'symptoms_decode' }),
        },
        {
          id: 'dir-camps',
          label: 'Health & Blood Camps',
          active: careDirectoryOpen && props.careHubSubTab === 'camps',
          onSelect: () => onOpenCareDirectory('camps'),
        },
        {
          id: 'dir-calc',
          label: 'Cost & 10 km Calculator',
          active: careDirectoryOpen && props.careHubSubTab === 'calculator',
          onSelect: () => onOpenCareDirectory('calculator'),
        },
        {
          id: 'dir-insurers',
          label: 'Policy Decode & Schemes',
          active: careDirectoryOpen && (props.careHubSubTab === 'insurers' || props.careHubSubTab === 'schemes'),
          onSelect: () => onOpenCareDirectory('insurers'),
        },
        {
          id: 'dir-support',
          label: 'FAQs, About & Support',
          active: careDirectoryOpen && props.careHubSubTab === 'support',
          onSelect: () => onOpenCareDirectory('support', { supportSubTab: 'faqs' }),
        },
      ],
    },
  ];

  const elapsed = props.activeCasePreview
    ? formatElapsedRecovery(props.activeCasePreview.procedureTimestampMs)
    : null;

  const heroVariant = resolveExperimentCopy(
    props.userEmail || props.profile.displayName || 'guest',
  );

  const nextActionCard = (() => {
    if (props.activeBooking && !['completed', 'cancelled'].includes(props.activeBooking.status)) {
      return {
        eyebrow: 'Live Visit Active',
        title: `${props.activeBooking.companionName} · ${props.activeBooking.hospitalName}`,
        meta: `Start OTP ${props.activeBooking.startOtp} · End OTP ${props.activeBooking.endOtp}`,
        ctaLabel: 'Open Live Track',
        onClick: () => {
          onChangeTab('book_help');
          setBookSubView('track');
        },
      };
    }
    if (props.activeCasePreview) {
      return {
        eyebrow: 'Recovery Check-In Due',
        title: `${props.activeCasePreview.diagnosisText} (${elapsed?.label || 'Active'})`,
        meta: `${props.activeCasePreview.hospitalName} · Next follow-up ${props.activeCasePreview.nextFollowupDate}`,
        ctaLabel: 'Open Today Checklist',
        onClick: () => onChangeTab('recovery'),
      };
    }
    return {
      eyebrow: 'Ready When Needed',
      title: 'Book a verified hospital companion or start recovery tracking',
      meta: heroVariant.subheadline,
      ctaLabel: 'Book Help Now',
      onClick: () => onChangeTab('book_help'),
    };
  })();

  const renderSection = (): ReactNode => {
    if (careDirectoryOpen) {
      return (
        <div className="space-y-4">
          <Suspense fallback={<SkeletonCard lines={6} />}>
            <CareHubView
              subTab={props.careHubSubTab}
              supportSubTab={props.supportSubTab}
              decodeSubTab={props.decodeSubTab}
              donorSubTab={props.donorSubTab}
              onChangeSubTab={props.onChangeCareHubSubTab}
              onChangeSupportSubTab={props.onChangeSupportSubTab}
              onChangeDecodeSubTab={props.onChangeDecodeSubTab}
              onChangeDonorSubTab={props.onChangeDonorSubTab}
              onBookHospital={(h) => {
                props.onApplyHospitalToDraft(h);
                onCloseCareDirectory();
                onChangeTab('book_help');
                setBookSubView('new');
              }}
              onRequestFacility={(addonId) => {
                if (addonId) {
                  props.onChangeDraft({
                    addons: props.draft.addons.includes(addonId)
                      ? props.draft.addons
                      : [...props.draft.addons, addonId],
                  });
                }
                onCloseCareDirectory();
                onChangeTab('book_help');
                setBookSubView('new');
              }}
              onBookDepartmentSupport={(serviceType, addons, hospitalName) => {
                props.onApplyDeptSupport(serviceType, addons, hospitalName);
                onCloseCareDirectory();
                onChangeTab('book_help');
                setBookSubView('new');
              }}
              onBookPhysioHome={() => {
                props.onChangeDraft({ serviceType: 'home_care' });
                onCloseCareDirectory();
                onChangeTab('book_help');
                setBookSubView('new');
              }}
              onRequestFreeSeva={(volunteerName) => {
                props.onNotifyBookSeva?.(volunteerName);
                onCloseCareDirectory();
                onChangeTab('book_help');
                setBookSubView('new');
              }}
              onOpenRecoveryTracker={() => {
                onCloseCareDirectory();
                onChangeTab('recovery');
              }}
              onNavigateApp={(t) => {
                onCloseCareDirectory();
                if (t === 'book') onChangeTab('book_help');
                else if (t === 'recovery') onChangeTab('recovery');
                else if (t === 'records') {
                  onChangeTab('claims');
                  setClaimsSubView('abha');
                } else if (t === 'profile') onChangeTab('profile');
                else if (t === 'track') {
                  onChangeTab('book_help');
                  setBookSubView('track');
                }
              }}
              onNotify={props.onNotify}
            />
          </Suspense>
        </div>
      );
    }

    if (activeTab === 'home') {
      return (
        <div className="space-y-5">
          {/* Calm Mobile/Consumer Hero: Single Primary Triage + 100% Free Seva Option */}
          <div className="bg-white border border-[#CBD5E1] rounded-2xl p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-7 space-y-4">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight text-balance">
                Calm hospital companions &amp; recovery support for every family
              </h1>
              <p className="text-sm text-[#475569] leading-relaxed max-w-2xl">
                Verified bedside attenders across {HOSPITALS.length} hospitals, post-discharge checklists, cashless NHCX tracking, and 100% Free Seva volunteers when you cannot afford care fees.
              </p>

              {/* 1 Pinned Next Action Now Card */}
              <div className="rounded-xl bg-[#E6F4F3] border border-[#0F766E]/30 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-[#0F766E]">
                    Next Action Now · {nextActionCard.eyebrow}
                  </div>
                  <div className="text-sm font-bold text-[#0F172A] mt-0.5 truncate">
                    {nextActionCard.title}
                  </div>
                  <div className="text-xs text-[#475569] mt-0.5">{nextActionCard.meta}</div>
                </div>
                <button
                  type="button"
                  onClick={nextActionCard.onClick}
                  className="min-h-[44px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0F5156] text-white text-xs font-semibold shrink-0"
                >
                  {nextActionCard.ctaLabel}
                </button>
              </div>

              {/* Dual Clean Launchers */}
              <div
                data-ab-experiment={heroVariant.experimentId}
                data-ab-variant={heroVariant.variant}
                className="flex flex-wrap gap-2.5"
              >
                <button
                  type="button"
                  onClick={() => {
                    onChangeTab('book_help');
                    setBookSubView('new');
                  }}
                  className="min-h-[44px] px-5 rounded-xl bg-[#0F766E] hover:bg-[#0F5156] text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <HeartPulse className="w-4 h-4 shrink-0" />
                  {heroVariant.primaryCta}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTab('recovery')}
                  className="min-h-[44px] px-4 rounded-xl border border-[#CBD5E1] hover:border-[#0F766E] bg-white text-[#0F172A] text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <Activity className="w-4 h-4 text-[#0F766E] shrink-0" />
                  {heroVariant.secondaryCta}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenCareDirectory('seva')}
                  className="min-h-[44px] px-4 rounded-xl bg-[#DCFCE7] border border-emerald-300 text-[#166534] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <HandHeart className="w-4 h-4 shrink-0" />
                  Free Seva (₹0)
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-[#CBD5E1] bg-[#F8FAFC] aspect-[16/10]">
                <img
                  src={heroCareImg}
                  alt="Verified Manitha Neeyam hospital companion assisting a senior patient calmly inside a hospital corridor"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          <DataFreshnessBar onOpenSyncCenter={() => onOpenCareDirectory('updates')} />

          {/* Clustered Knowledge, Camps, Blood/Organ Donors & Tools Launcher Grid */}
          <section className="bg-white border border-[#CBD5E1] rounded-2xl p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-[#0F172A]">
                  Care Directories, Camps, Blood/Organ Banks &amp; Calculators
                </h2>
                <p className="text-xs text-[#475569]">
                  Grouped calmly out of the daily triage flow so you can focus when it matters.
                </p>
              </div>
              <a
                href="/manitha-neeyam-user-guide.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] px-3.5 rounded-xl bg-[#E6F4F3] text-[#0F766E] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <BookOpen className="w-4 h-4" />
                User Guide (PDF)
              </a>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {[
                { label: `Hospitals (${HOSPITALS.length})`, sub: 'Chennai & India', Icon: Building2, action: () => onOpenCareDirectory('directory') },
                { label: 'Health Camps (30)', sub: 'TN & Pan-India', Icon: Tent, action: () => onOpenCareDirectory('camps') },
                { label: 'Blood & Organ (36)', sub: 'Banks + Onboarding', Icon: Droplets, action: () => onOpenCareDirectory('donors', { donorSubTab: 'blood_banks' }) },
                { label: 'Decode Hub (7)', sub: 'Meds, Lab, Symptoms', Icon: FileScan, action: () => onOpenCareDirectory('decode', { decodeSubTab: 'medicine_decode' }) },
                { label: 'Cost & 10 km Calc', sub: 'Travel + Policy est.', Icon: ShieldCheck, action: () => onOpenCareDirectory('calculator') },
                { label: 'FAQs & Flowcharts', sub: 'Books, AYUSH, Trends', Icon: BookOpen, action: () => onOpenCareDirectory('support', { supportSubTab: 'faqs' }) },
              ].map(({ label, sub, Icon, action }) => (
                <button
                  key={label}
                  type="button"
                  onClick={action}
                  className="min-h-[76px] p-3 rounded-xl border border-[#CBD5E1] hover:border-[#0F766E] bg-[#F8FAFC] hover:bg-[#E6F4F3]/40 text-left flex flex-col justify-between transition-colors"
                >
                  <Icon className="w-4 h-4 text-[#0F766E]" />
                  <div>
                    <div className="text-xs font-bold text-[#0F172A] leading-tight">{label}</div>
                    <div className="text-[11px] text-[#475569] mt-0.5">{sub}</div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <HomepageStoryReel
            onNavigate={(careSubTab, supTab) => onOpenCareDirectory(careSubTab, { supportSubTab: supTab })}
            onStartBooking={() => onChangeTab('book_help')}
          />

          <ThirukkuralBanner />
          <ClinicalDisclaimerBanner />
        </div>
      );
    }

    if (activeTab === 'book_help') {
      return (
        <div className="space-y-5">
          {/* Sub-toggle: New Booking vs Live Tracking */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#CBD5E1] rounded-2xl p-3.5">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setBookSubView('new')}
                className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold border ${
                  bookSubView === 'new'
                    ? 'bg-[#0F766E] text-white border-[#0F766E]'
                    : 'bg-[#F8FAFC] text-[#475569] border-[#CBD5E1]'
                }`}
              >
                New Companion Booking
              </button>
              <button
                type="button"
                onClick={() => setBookSubView('track')}
                className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 ${
                  bookSubView === 'track'
                    ? 'bg-[#0F766E] text-white border-[#0F766E]'
                    : 'bg-[#F8FAFC] text-[#475569] border-[#CBD5E1]'
                }`}
              >
                <Navigation className="w-3.5 h-3.5" />
                Live Track &amp; OTP ({props.bookings.length})
              </button>
            </div>
            <button
              type="button"
              onClick={() => onOpenCareDirectory('calculator')}
              className="text-xs font-semibold text-[#0F766E] hover:underline"
            >
              Open 10 km Fare &amp; Insurance Calculator
            </button>
          </div>

          {bookSubView === 'track' ? (
            props.activeBooking ? (
              <LiveTrackingView
                booking={props.activeBooking}
                companions={props.companions}
                messages={props.messages}
                onSendMessage={props.onSendMessage}
                onTriggerSos={props.onTriggerSos}
                onAdvanceStatus={props.onAdvanceBookingStatus}
                onPayAndRate={props.onPayAndRate}
                onCancelBooking={(b) => props.onAdvanceBookingStatus(b, 'cancelled')}
                onNewBookingClick={() => setBookSubView('new')}
                onCopyShareLink={props.onCopyShareLink}
              />
            ) : (
              <div className="bg-white border border-[#CBD5E1] rounded-2xl p-8 text-center space-y-3">
                <CheckCircle2 className="w-8 h-8 text-[#0F766E] mx-auto" />
                <div className="font-display text-base font-bold text-[#0F172A]">No Active Visit</div>
                <button
                  type="button"
                  onClick={() => setBookSubView('new')}
                  className="min-h-[44px] px-5 rounded-xl bg-[#0F766E] text-white text-xs font-semibold"
                >
                  Book a Companion
                </button>
              </div>
            )
          ) : (
            <>
              {/* Quick Service Clusters + Repeat Care Pack */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {SERVICE_CLUSTERS.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => props.onChangeDraft({ serviceType: sc.id })}
                    className={`rounded-2xl border p-4 text-left transition-colors space-y-1.5 ${
                      props.draft.serviceType === sc.id
                        ? 'bg-[#E6F4F3]/60 border-[#0F766E]'
                        : 'bg-white border-[#CBD5E1] hover:border-[#0F766E]'
                    }`}
                  >
                    <div className="text-xs font-bold text-[#0F172A]">{sc.title}</div>
                    <p className="text-[11px] text-[#475569] leading-snug">{sc.detail}</p>
                    <div className="text-[11px] font-semibold text-[#0F766E] pt-0.5">{sc.cta}</div>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-6 xl:col-span-7 space-y-4">
                  <CityMap
                    companions={props.companions}
                    hospitals={HOSPITALS}
                    selectedCompanionId={props.draft.companionId}
                    selectedHospitalName={props.draft.hospitalName}
                    pickupLabel={props.draft.pickupAddress}
                    onSelectCompanion={(c) => {
                      props.onChangeDraft({ companionId: c.id });
                      props.onNotify(`Selected ${c.name} (${c.etaMinutes} min away).`);
                    }}
                    onSelectHospital={(h) => props.onChangeDraft({ hospitalName: h.name })}
                    onUseCurrentLocation={props.onUseCurrentLocation}
                  />
                  <div className="bg-white border border-[#CBD5E1] rounded-2xl p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0F172A]">
                        Supportive Facilities Across {HOSPITALS.length} Hospitals
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenCareDirectory('directory')}
                        className="text-xs font-semibold text-[#0F766E] hover:underline"
                      >
                        Browse All
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {SUPPORTIVE_FACILITIES.slice(0, 4).map((fac) => (
                        <div key={fac.id} className="rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] p-2.5">
                          <div className="text-xs font-semibold text-[#0F172A]">{fac.title}</div>
                          <div className="text-[11px] text-[#475569]">{fac.summary}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6 xl:col-span-5">
                  <BookingPanel
                    draft={props.draft}
                    companions={props.companions}
                    onChange={props.onChangeDraft}
                    onSubmit={() => {
                      props.onCreateBooking();
                      setBookSubView('track');
                    }}
                    onBrowseHospitals={() => onOpenCareDirectory('directory')}
                    onOpenSevaVolunteers={() => onOpenCareDirectory('seva')}
                    isSubmitting={props.isSubmitting}
                    isSignedIn={props.isSignedIn}
                  />
                </div>
              </div>
            </>
          )}
        </div>
      );
    }

    if (activeTab === 'recovery') {
      return (
        <div className="space-y-4">
          <Suspense fallback={<SkeletonCard lines={5} />}>
            <RecoveryHub
              initialRole={isAttender ? 'caregiver' : 'patient'}
              initialPatientSubView={recoverySubView}
              onPatientSubViewChange={setRecoverySubView}
              hideRoleSwitcher
              externalController={props.recoveryController}
              abhaNumberDefault={props.abhaIdentity.abhaNumber}
              patientNameDefault={props.profile.displayName || 'Patient'}
              isSignedIn={props.isSignedIn}
              onOpenHospitalGuide={() => onOpenCareDirectory('guide')}
              onSyncCaseRemote={props.onSyncCaseRemote}
              onSyncClaimRemote={props.onSyncClaimRemote}
              onBookTeleconsult={() => {
                props.onChangeDraft({ serviceType: 'urgent_assist' });
                onChangeTab('book_help');
                setBookSubView('new');
              }}
              onFindEr={() => onOpenCareDirectory('directory')}
              onNotify={props.onNotify}
            />
          </Suspense>
        </div>
      );
    }

    if (activeTab === 'claims') {
      return (
        <div className="space-y-4">
          <div className="bg-white border border-[#CBD5E1] rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setClaimsSubView('claims')}
                className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold border ${
                  claimsSubView === 'claims'
                    ? 'bg-[#0F766E] text-white border-[#0F766E]'
                    : 'bg-[#F8FAFC] text-[#475569] border-[#CBD5E1]'
                }`}
              >
                Live NHCX Claims &amp; Receipts
              </button>
              <button
                type="button"
                onClick={() => setClaimsSubView('abha')}
                className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold border ${
                  claimsSubView === 'abha'
                    ? 'bg-[#0F766E] text-white border-[#0F766E]'
                    : 'bg-[#F8FAFC] text-[#475569] border-[#CBD5E1]'
                }`}
              >
                ABHA Health Records &amp; KYC Locker
              </button>
            </div>
            <button
              type="button"
              onClick={() => onOpenCareDirectory('insurers')}
              className="text-xs font-semibold text-[#0F766E] hover:underline"
            >
              Decode Insurers &amp; Schemes
            </button>
          </div>

          {claimsSubView === 'abha' ? (
            <AbhaRecordsView
              abha={props.abhaIdentity}
              records={props.healthRecords}
              insuranceKyc={props.insuranceKyc}
              patientName={props.profile.displayName || 'Patient'}
              isSignedIn={props.isSignedIn}
              onSaveAbha={props.onSaveAbha}
              onAddRecord={props.onAddHealthRecord}
              onToggleRecordConsent={props.onToggleRecordConsent}
              onDeleteRecord={props.onDeleteHealthRecord}
              onSaveInsuranceKyc={props.onSaveInsuranceKyc}
              onNotify={props.onNotify}
            />
          ) : (
            <Suspense fallback={<SkeletonCard lines={5} />}>
              <RecoveryHub
                initialRole={isAttender ? 'caregiver' : 'patient'}
                initialPatientSubView="claims"
                hideRoleSwitcher
                externalController={props.recoveryController}
                abhaNumberDefault={props.abhaIdentity.abhaNumber}
                patientNameDefault={props.profile.displayName || 'Patient'}
                isSignedIn={props.isSignedIn}
                onOpenHospitalGuide={() => onOpenCareDirectory('guide')}
                onSyncCaseRemote={props.onSyncCaseRemote}
                onSyncClaimRemote={props.onSyncClaimRemote}
                onBookTeleconsult={() => {
                  props.onChangeDraft({ serviceType: 'urgent_assist' });
                  onChangeTab('book_help');
                }}
                onFindEr={() => onOpenCareDirectory('directory')}
                onNotify={props.onNotify}
              />
            </Suspense>
          )}
        </div>
      );
    }

    return (
      <ProfileView
        profile={props.profile}
        bookings={props.bookings}
        userEmail={props.userEmail}
        isSignedIn={props.isSignedIn}
        abha={props.abhaIdentity}
        insuranceKyc={props.insuranceKyc}
        onSaveProfile={props.onSaveProfile}
        onSaveAbha={props.onSaveAbha}
        onSaveInsuranceKyc={props.onSaveInsuranceKyc}
        onOpenBooking={(b) => {
          props.onSelectBooking(b);
          onChangeTab('book_help');
          setBookSubView('track');
        }}
        onSignIn={props.onSignIn}
        onSignOut={props.onSignOut}
        onOpenPortal={(portal) => {
          if (portal === 'track') {
            onChangeTab('book_help');
            setBookSubView('track');
          } else if (portal === 'recovery') {
            onChangeTab('recovery');
          } else {
            props.onSwitchToRole?.(portal);
          }
        }}
        onNotify={props.onNotify}
      />
    );
  };

  return (
    <div className="space-y-4">
      {/* Persistent Consumer Context Strip (Always shows Caring For + Top-Right SOS) */}
      <div className="bg-white border border-[#CBD5E1] rounded-2xl px-3 sm:px-4 py-2 sm:py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs min-w-0">
          {isAttender && (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#FEF3C7] text-[#92400E] px-2 py-0.5 font-bold shrink-0">
              <Users className="w-3.5 h-3.5" />
              Attender View · Read-Only
            </span>
          )}
          <span className="text-[#475569] shrink-0">Caring for:</span>
          <strong className="font-display text-sm font-bold text-[#0F172A] truncate">
            {props.activeCasePreview?.patientName || props.profile.displayName || 'Patient'}
          </strong>
          {props.activeCasePreview && (
            <span className="text-[#475569] tabular-nums hidden sm:inline shrink-0">
              · {props.activeCasePreview.uhid}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Desktop Consumer 5-Tab Bar */}
          <nav aria-label="Consumer views" className="hidden md:flex items-center gap-1">
            {([
              ['home', 'Home'],
              ['book_help', 'Book Help'],
              ['recovery', 'Recovery'],
              ['claims', 'Claims & Docs'],
              ['profile', 'Profile'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  onCloseCareDirectory();
                  onChangeTab(key);
                }}
                className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  activeTab === key && !careDirectoryOpen
                    ? 'bg-[#0F766E] text-white'
                    : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={props.onOpenSosModal}
            className="min-h-[40px] px-3 sm:px-3.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <ShieldAlert className="w-4 h-4" />
            SOS / Help
          </button>
        </div>
      </div>

      {/* Live Semantic Breadcrumb Menu (always shown across Home, tabs, and Care Directory) */}
      <BreadcrumbBar
        items={breadcrumbs}
        menuLabel="Navigate"
        menuGroups={breadcrumbMenuGroups}
        rightAction={
          careDirectoryOpen || activeTab !== 'home' ? (
            <button
              type="button"
              onClick={() => {
                onCloseCareDirectory();
                onChangeTab('home');
              }}
              className="min-h-[40px] px-3 rounded-xl bg-[#0F766E] hover:bg-[#0F5156] text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              Back to Home
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenCareDirectory('directory')}
              className="min-h-[40px] px-3 rounded-xl bg-[#E6F4F3] hover:bg-[#D1ECEA] text-[#0F766E] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              Care Directories
            </button>
          )
        }
      />

      {renderSection()}

      {/* Mobile 5-Tab Fixed Bottom Bar */}
      <nav
        aria-label="Consumer mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#CBD5E1] pb-safe"
      >
        <div className="grid grid-cols-5 h-14 sm:h-16 items-center">
          {([
            ['home', 'Home', Home],
            ['book_help', 'Book Help', Phone],
            ['recovery', 'Recovery', HeartPulse],
            ['claims', 'Claims', ShieldCheck],
            ['profile', 'Profile', UserCircle],
          ] as const).map(([key, label, Icon]) => {
            const active = activeTab === key && !careDirectoryOpen;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  onCloseCareDirectory();
                  onChangeTab(key);
                }}
                className={`min-h-[48px] min-w-0 px-1 flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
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
    </div>
  );
}
