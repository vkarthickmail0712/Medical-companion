import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import {
  BookOpen,
  Building2,
  CheckCircle2,
  HeartPulse,
  Phone,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { type BookingDraft } from './components/BookingPanel';
import { type CareHubSubTab } from './components/care/CareHubView';
import { type DonorHubSubTab } from './components/care/BloodAndDonorHubView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { type DecodeSubTab } from './components/care/DecodeHubView';
import { CorporateFooter } from './components/shared/CorporateFooter';
import { CorporateHeaderMenu, type MenuItemTarget, type NavAppTab, type SupportJumpTab } from './components/shared/CorporateHeaderMenu';
import { FloatingQuickDock } from './components/shared/FloatingQuickDock';
import { QrScannerModal } from './components/shared/QrPassModal';
import { SevaBuddyBot } from './components/shared/SevaBuddyBot';
import { SkeletonCard } from './design-system/AsyncPrimitives';
import { useRecoveryPlatformState } from './hooks/useRecoveryPlatformState';
import { LanguageProvider, LanguageSwitcher, useLanguage } from './i18n/LanguageContext';
import { DataUpdateEngineProvider } from './lib/dataUpdateEngine';
import {
  DEFAULT_PATIENT_PROFILE,
  HOSPITALS,
  INITIAL_COMPANIONS,
  MILESTONES,
  SERVICES,
  TIME_SLOTS,
  calculateEstimate,
  createSampleBooking,
} from './data/catalog';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  testConnection,
} from './lib/firebase';
import { ConsumerMobileShell, type ConsumerTab } from './shells/ConsumerMobileShell';
import type {
  AbhaIdentity,
  BookingRecord,
  ChatMessage,
  CompanionProfile,
  EnterpriseRole,
  HealthRecord,
  InsuranceClaim,
  InsuranceKycRecord,
  PatientProfile,
  PatientRecoveryCase,
  PlatformPersona,
  RecoveryRole,
  SosAlertRecord,
} from './types';

const CompanionFieldShell = lazy(() =>
  import('./shells/CompanionFieldShell').then((m) => ({ default: m.CompanionFieldShell })),
);
const EnterpriseDesktopShell = lazy(() =>
  import('./shells/EnterpriseDesktopShell').then((m) => ({ default: m.EnterpriseDesktopShell })),
);

const LOCAL_BOOKINGS_KEY = 'manithaneeyam_bookings_v1';
const LOCAL_PROFILE_KEY = 'manithaneeyam_profile_v1';
const LOCAL_MESSAGES_KEY = 'manithaneeyam_messages_v1';
const LOCAL_SOS_KEY = 'manithaneeyam_sos_v1';
const LOCAL_ABHA_KEY = 'manithaneeyam_abha_v1';
const LOCAL_RECORDS_KEY = 'manithaneeyam_records_v1';
const LOCAL_KYC_KEY = 'manithaneeyam_kyc_v1';

const DEFAULT_ABHA: AbhaIdentity = {
  abhaNumber: '',
  abhaAddress: '',
  cmchisCardId: '',
  pmjayId: '',
  cghsOrEchsId: '',
  consentToShare: true,
  lastSyncedLabel: 'Not saved yet',
};

const DEFAULT_KYC: InsuranceKycRecord = {
  ownerId: 'guest',
  insurerName: 'Star Health & Allied Insurance',
  schemeType: 'Private Cashless',
  policyNumber: '',
  sumInsured: '',
  tpaName: '',
  agentName: '',
  agentId: '',
  agentPhone: '',
  aadhaarLast4: '',
  maskedPan: '',
  docsChecklist: ['govt_id', 'health_card'],
  kycStatus: 'pending_check',
  checkNote: '',
  updatedAtMs: Date.now(),
};

function toMillis(ts: unknown): number {
  if (ts && typeof ts === 'object' && 'toMillis' in ts) {
    return (ts as Timestamp).toMillis();
  }
  return Date.now();
}

function randomOtp(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function parseInitialRoute(): {
  persona: PlatformPersona;
  consumerTab: ConsumerTab;
  careDirectoryOpen: boolean;
  careSubTab: CareHubSubTab;
} {
  if (typeof window === 'undefined') {
    return { persona: 'patient', consumerTab: 'home', careDirectoryOpen: false, careSubTab: 'directory' };
  }
  const path = window.location.pathname.toLowerCase();
  if (path.startsWith('/admin') || path.startsWith('/cms') || path.startsWith('/audit')) {
    return { persona: 'super_admin', consumerTab: 'home', careDirectoryOpen: false, careSubTab: 'directory' };
  }
  if (path.startsWith('/ops')) {
    return { persona: 'business_owner', consumerTab: 'home', careDirectoryOpen: false, careSubTab: 'directory' };
  }
  if (path.startsWith('/hospital')) {
    return { persona: 'hospital_submitter', consumerTab: 'home', careDirectoryOpen: false, careSubTab: 'directory' };
  }
  if (path.startsWith('/insurer')) {
    return { persona: 'insurance_tpa', consumerTab: 'home', careDirectoryOpen: false, careSubTab: 'directory' };
  }
  if (path.startsWith('/companion')) {
    return { persona: 'companion', consumerTab: 'home', careDirectoryOpen: false, careSubTab: 'directory' };
  }
  if (path.startsWith('/recovery')) {
    return { persona: 'patient', consumerTab: 'recovery', careDirectoryOpen: false, careSubTab: 'directory' };
  }
  if (path.startsWith('/donors')) {
    return { persona: 'patient', consumerTab: 'home', careDirectoryOpen: true, careSubTab: 'donors' };
  }
  if (path.startsWith('/camps')) {
    return { persona: 'patient', consumerTab: 'home', careDirectoryOpen: true, careSubTab: 'camps' };
  }
  if (path.startsWith('/seva')) {
    return { persona: 'patient', consumerTab: 'home', careDirectoryOpen: true, careSubTab: 'seva' };
  }
  if (path.startsWith('/calculator')) {
    return { persona: 'patient', consumerTab: 'home', careDirectoryOpen: true, careSubTab: 'calculator' };
  }
  return { persona: 'patient', consumerTab: 'home', careDirectoryOpen: false, careSubTab: 'directory' };
}

const PERSONA_SWITCHER_GROUPS: Array<{
  shellLabel: string;
  items: Array<{ id: PlatformPersona; label: string; Icon: typeof HeartPulse }>;
}> = [
  {
    shellLabel: 'Consumer',
    items: [
      { id: 'patient', label: 'Patient', Icon: HeartPulse },
      { id: 'attender', label: 'Family Attender', Icon: Users },
    ],
  },
  {
    shellLabel: 'Field',
    items: [{ id: 'companion', label: 'Companion', Icon: UserCheck }],
  },
  {
    shellLabel: 'Enterprise',
    items: [
      { id: 'hospital_submitter', label: 'Hospital', Icon: Building2 },
      { id: 'insurance_tpa', label: 'Insurance / TPA', Icon: ShieldCheck },
      { id: 'business_owner', label: 'Business Ops', Icon: TrendingUp },
      { id: 'super_admin', label: 'IT / Admin', Icon: ShieldAlert },
    ],
  },
];

function AppShell() {
  const { t } = useLanguage();
  const initialRoute = useMemo(() => parseInitialRoute(), []);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [persona, setPersona] = useState<PlatformPersona>(initialRoute.persona);
  const [consumerTab, setConsumerTab] = useState<ConsumerTab>(initialRoute.consumerTab);
  const [bookSubView, setBookSubView] = useState<'new' | 'track'>('new');
  const [claimsSubView, setClaimsSubView] = useState<'claims' | 'abha'>('claims');
  const [careDirectoryOpen, setCareDirectoryOpen] = useState(initialRoute.careDirectoryOpen);
  const [careHubSubTab, setCareHubSubTab] = useState<CareHubSubTab>(initialRoute.careSubTab);
  const [supportSubTab, setSupportSubTab] = useState<SupportJumpTab>('faqs');
  const [decodeSubTab, setDecodeSubTab] = useState<DecodeSubTab>('symptoms_decode');
  const [donorSubTab, setDonorSubTab] = useState<DonorHubSubTab>('blood_banks');
  const [showSosModal, setShowSosModal] = useState(false);
  const [showGlobalQrScanner, setShowGlobalQrScanner] = useState(false);
  const [companions, setCompanions] = useState<CompanionProfile[]>(INITIAL_COMPANIONS);
  const [companionOnline, setCompanionOnline] = useState(true);
  const [profile, setProfile] = useState<PatientProfile>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_PROFILE_KEY);
      if (saved) return JSON.parse(saved) as PatientProfile;
    } catch {
      // ignore
    }
    return DEFAULT_PATIENT_PROFILE;
  });
  const [bookings, setBookings] = useState<BookingRecord[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_BOOKINGS_KEY);
      if (saved) return JSON.parse(saved) as BookingRecord[];
    } catch {
      // ignore
    }
    return [createSampleBooking('guest', DEFAULT_PATIENT_PROFILE.displayName)];
  });
  const [localMessages, setLocalMessages] = useState<Record<string, ChatMessage[]>>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_MESSAGES_KEY);
      if (saved) return JSON.parse(saved) as Record<string, ChatMessage[]>;
    } catch {
      // ignore
    }
    return {};
  });
  const [firestoreMessages, setFirestoreMessages] = useState<ChatMessage[]>([]);
  const [sosAlerts, setSosAlerts] = useState<SosAlertRecord[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_SOS_KEY);
      if (saved) return JSON.parse(saved) as SosAlertRecord[];
    } catch {
      // ignore
    }
    return [];
  });
  const [abhaIdentity, setAbhaIdentity] = useState<AbhaIdentity>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_ABHA_KEY);
      if (saved) return JSON.parse(saved) as AbhaIdentity;
    } catch {
      // ignore
    }
    return DEFAULT_ABHA;
  });
  const [healthRecords, setHealthRecords] = useState<HealthRecord[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_RECORDS_KEY);
      if (saved) return JSON.parse(saved) as HealthRecord[];
    } catch {
      // ignore
    }
    return [];
  });
  const [insuranceKyc, setInsuranceKyc] = useState<InsuranceKycRecord>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_KYC_KEY);
      if (saved) return JSON.parse(saved) as InsuranceKycRecord;
    } catch {
      // ignore
    }
    return DEFAULT_KYC;
  });
  const [selectedBookingId, setSelectedBookingId] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine,
  );
  const [toast, setToast] = useState<{ text: string; tone: 'ok' | 'alert' } | null>(null);

  useEffect(() => {
    const onUp = () => setIsOnline(true);
    const onDown = () => setIsOnline(false);
    window.addEventListener('online', onUp);
    window.addEventListener('offline', onDown);
    return () => {
      window.removeEventListener('online', onUp);
      window.removeEventListener('offline', onDown);
    };
  }, []);

  useEffect(() => {
    const CONSUMER_TITLES: Record<ConsumerTab, string> = {
      home: 'Calm Companion & Recovery Home',
      book_help: bookSubView === 'track' ? 'Live Visit Tracking & OTP' : 'Book a Hospital Companion',
      recovery: 'Post-Treatment Recovery & Daily Checklist',
      claims: claimsSubView === 'abha' ? 'ABHA Health Records & KYC' : 'NHCX Claims & Receipts',
      profile: 'Patient Profile & Privacy',
    };
    const CARE_TITLES: Record<string, string> = {
      guide: 'Clinical Departments & India Hospitals',
      directory: 'Tamil Nadu & Chennai Hospitals',
      camps: 'Free Health Camps',
      calculator: 'Cost, Insurance & 10 km Calculator',
      insurers: 'Insurance Policies & IT TPAs',
      schemes: 'Government Health Schemes',
      offers: 'Offers, Coupons & Plans',
      seva: '100% Free Seva Volunteers',
      donors: 'Blood Banks, Organ Donors & Onboarding',
      decode: 'Decode Symptoms, Tests & Medicines',
      updates: 'Data Updates Center',
      library: 'Books & PhD References',
      patterns: 'Top 30 Disease Trends',
      anatomy: 'Body Anatomy & Physiology',
      ayush: 'AYUSH & Holistic Care',
      wellness: 'Wellness & Vaccines',
      memberships: 'Memberships & Care Passes',
      support: 'About, FAQs, Reviews & Admin',
    };
    const PERSONA_TITLES: Record<PlatformPersona, string> = {
      patient: careDirectoryOpen
        ? CARE_TITLES[careHubSubTab] || 'Care Directories'
        : CONSUMER_TITLES[consumerTab],
      attender: careDirectoryOpen
        ? CARE_TITLES[careHubSubTab] || 'Care Directories'
        : `${CONSUMER_TITLES[consumerTab]} (Attender)`,
      companion: 'Field Companion Shift Console',
      hospital_submitter: 'Hospital Clinical & TPA Console',
      insurance_tpa: 'Insurer / TPA Adjudication Desk',
      business_owner: 'Business Operations & Unit Economics',
      super_admin: 'IT Security, GxP & Platform Admin',
    };
    document.title = `${PERSONA_TITLES[persona]} • Manitha Neeyam`;
  }, [persona, consumerTab, bookSubView, claimsSubView, careDirectoryOpen, careHubSubTab]);

  const [draft, setDraft] = useState<BookingDraft>({
    serviceType: 'hospital_escort',
    bookingMode: 'now',
    durationType: 'hourly',
    durationValue: 4,
    scheduledDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    scheduledSlot: TIME_SLOTS[1],
    pickupAddress: DEFAULT_PATIENT_PROFILE.homeAddress,
    hospitalName: HOSPITALS[0].name,
    addons: ['wheelchair', 'blood_test'],
    notes: '',
    mobilityNeed: 'Wheelchair preferred',
    paymentMethod: 'upi',
    companionId: INITIAL_COMPANIONS[0].id,
  });

  const demoRolesEnabled = !import.meta.env.PROD || import.meta.env.VITE_ENABLE_DEMO_ROLES === 'true';
  const isAdmin = Boolean(
    user?.emailVerified && user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase(),
  );
  const restrictedRoleDenied =
    !demoRolesEnabled &&
    !isAdmin &&
    (persona === 'hospital_submitter' ||
      persona === 'insurance_tpa' ||
      persona === 'business_owner' ||
      persona === 'super_admin');

  const notify = useCallback((text: string, tone: 'ok' | 'alert' = 'ok') => {
    setToast({ text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3600);
  }, []);

  const syncRecoveryCaseRemote = useCallback(
    async (c: PatientRecoveryCase) => {
      if (!user) return;
      try {
        const ref = doc(db, `users/${user.uid}/recoveryCases`, c.id);
        const snap = await getDoc(ref);
        const fields = {
          patientName: c.patientName.slice(0, 80),
          protocolId: c.protocolId.slice(0, 64),
          diagnosisText: c.diagnosisText.slice(0, 160),
          hospitalName: c.hospitalName.slice(0, 120),
          uhid: c.uhid.slice(0, 40),
          abhaNumber: c.abhaNumber.slice(0, 40),
          status: c.status,
          nextFollowupDate: c.nextFollowupDate.slice(0, 20),
          updatedAt: serverTimestamp(),
        };
        if (snap.exists()) {
          await updateDoc(ref, fields);
        } else {
          await setDoc(ref, {
            ...fields,
            ownerId: user.uid,
            createdAt: serverTimestamp(),
          });
        }
      } catch (err) {
        console.warn('Recovery case remote sync skipped:', err);
      }
    },
    [user],
  );

  const syncRecoveryClaimRemote = useCallback(
    async (cl: InsuranceClaim) => {
      if (!user) return;
      try {
        const ref = doc(db, `users/${user.uid}/recoveryClaims`, cl.id);
        const snap = await getDoc(ref);
        const fields = {
          insurerName: cl.insurerName.slice(0, 100),
          policyNumber: cl.policyNumber.slice(0, 60),
          claimType: cl.claimType,
          claimStatus: cl.claimStatus,
          claimedAmount: cl.claimedAmount,
          approvedAmount: cl.approvedAmount,
          deductedAmount: cl.deductedAmount,
          updatedAt: serverTimestamp(),
        };
        if (snap.exists()) {
          await updateDoc(ref, fields);
        } else {
          await setDoc(ref, {
            ...fields,
            ownerId: user.uid,
            caseId: cl.caseId.slice(0, 64),
            createdAt: serverTimestamp(),
          });
        }
      } catch (err) {
        console.warn('Recovery claim remote sync skipped:', err);
      }
    },
    [user],
  );

  const recoveryRoleForState: RecoveryRole = useMemo(() => {
    if (persona === 'attender') return 'caregiver';
    if (
      persona === 'hospital_submitter' ||
      persona === 'insurance_tpa' ||
      persona === 'business_owner' ||
      persona === 'super_admin'
    ) {
      return persona;
    }
    return 'patient';
  }, [persona]);

  const recoveryController = useRecoveryPlatformState({
    role: recoveryRoleForState,
    patientNameDefault: profile.displayName || user?.displayName || 'Patient',
    isSignedIn: Boolean(user),
    onSyncCaseRemote: syncRecoveryCaseRemote,
    onSyncClaimRemote: syncRecoveryClaimRemote,
    onNotify: notify,
  });

  // Boot connection check & Auth listener
  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Persist local guest state when signed out
  useEffect(() => {
    if (!user) {
      try {
        localStorage.setItem(LOCAL_BOOKINGS_KEY, JSON.stringify(bookings));
      } catch {
        // ignore
      }
    }
  }, [bookings, user]);

  useEffect(() => {
    if (!user) {
      try {
        localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(profile));
      } catch {
        // ignore
      }
    }
  }, [profile, user]);

  useEffect(() => {
    if (!user) {
      try {
        localStorage.setItem(LOCAL_MESSAGES_KEY, JSON.stringify(localMessages));
      } catch {
        // ignore
      }
    }
  }, [localMessages, user]);

  useEffect(() => {
    if (!user) {
      try {
        localStorage.setItem(LOCAL_SOS_KEY, JSON.stringify(sosAlerts));
      } catch {
        // ignore
      }
    }
  }, [sosAlerts, user]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_ABHA_KEY, JSON.stringify(abhaIdentity));
    } catch {
      // ignore
    }
  }, [abhaIdentity]);

  useEffect(() => {
    if (!user) {
      try {
        localStorage.setItem(LOCAL_RECORDS_KEY, JSON.stringify(healthRecords));
      } catch {
        // ignore
      }
    }
  }, [healthRecords, user]);

  useEffect(() => {
    if (!user) {
      try {
        localStorage.setItem(LOCAL_KYC_KEY, JSON.stringify(insuranceKyc));
      } catch {
        // ignore
      }
    }
  }, [insuranceKyc, user]);

  // Load private profile & public companions when authenticated
  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;

    const loadUserAndCatalog = async () => {
      try {
        const userSnap = await getDoc(doc(db, 'users', user.uid));
        if (active && userSnap.exists()) {
          const data = userSnap.data() as Partial<PatientProfile>;
          setProfile((prev) => ({
            ...prev,
            ...data,
            ownerId: user.uid,
          }));
          if (data.homeAddress) {
            setDraft((prev) => ({ ...prev, pickupAddress: data.homeAddress || prev.pickupAddress }));
          }
        } else if (active) {
          setProfile((prev) => ({
            ...prev,
            ownerId: user.uid,
            displayName: user.displayName || prev.displayName,
          }));
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
      }

      try {
        const compQuery = query(
          collection(db, 'companions'),
          where('isPublic', '==', true),
          limit(20),
        );
        const snap = await getDocs(compQuery);
        if (active && !snap.empty) {
          const fetched: CompanionProfile[] = snap.docs.map((d) => {
            const raw = d.data();
            const fallback = INITIAL_COMPANIONS.find((c) => c.id === d.id) || INITIAL_COMPANIONS[0];
            return {
              ...fallback,
              id: d.id,
              name: String(raw.name || fallback.name),
              roleTitle: String(raw.roleTitle || fallback.roleTitle),
              avatarUrl: String(raw.avatarUrl || fallback.avatarUrl),
              rating: Number(raw.rating ?? fallback.rating),
              totalVisits: Number(raw.totalVisits ?? fallback.totalVisits),
              yearsExperience: Number(raw.yearsExperience ?? fallback.yearsExperience),
              languages: Array.isArray(raw.languages) ? raw.languages : fallback.languages,
              certifications: Array.isArray(raw.certifications) ? raw.certifications : fallback.certifications,
              hourlyRate: Number(raw.hourlyRate ?? fallback.hourlyRate),
              dailyRate: Number(raw.dailyRate ?? fallback.dailyRate),
              weeklyRate: Number(raw.weeklyRate ?? fallback.weeklyRate),
              area: String(raw.area || fallback.area),
              available: Boolean(raw.available ?? true),
              kycVerified: Boolean(raw.kycVerified ?? true),
              isPublic: Boolean(raw.isPublic ?? true),
              badgeNumber: String(raw.badgeNumber || fallback.badgeNumber),
            };
          });
          setCompanions(fetched);
        }
      } catch (error) {
        console.warn('Companions directory fetch fell back to local catalog:', error);
      }
    };

    loadUserAndCatalog();
    return () => {
      active = false;
    };
  }, [authReady, user]);

  // Live Firestore bookings listener
  useEffect(() => {
    if (!authReady || !user) return;
    const q = isAdmin
      ? query(collection(db, 'bookings'), orderBy('createdAt', 'desc'), limit(40))
      : query(
          collection(db, 'bookings'),
          where('patientUid', '==', user.uid),
          limit(40),
        );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: BookingRecord[] = snap.docs
          .map((d) => {
            const raw = d.data();
            return {
              id: d.id,
              patientUid: String(raw.patientUid || ''),
              patientName: String(raw.patientName || ''),
              companionId: String(raw.companionId || 'comp_meena'),
              companionName: String(raw.companionName || 'Companion'),
              companionProviderUid: raw.companionProviderUid ? String(raw.companionProviderUid) : undefined,
              serviceType: raw.serviceType,
              bookingMode: raw.bookingMode,
              durationType: raw.durationType,
              durationValue: Number(raw.durationValue || 1),
              scheduledDate: raw.scheduledDate,
              scheduledSlot: raw.scheduledSlot,
              pickupAddress: String(raw.pickupAddress || ''),
              hospitalName: String(raw.hospitalName || ''),
              pickupLat: Number(raw.pickupLat || 13.0334),
              pickupLng: Number(raw.pickupLng || 80.2699),
              hospitalLat: Number(raw.hospitalLat || 13.0631),
              hospitalLng: Number(raw.hospitalLng || 80.2518),
              addons: Array.isArray(raw.addons) ? raw.addons : [],
              notes: String(raw.notes || ''),
              mobilityNeed: String(raw.mobilityNeed || ''),
              paymentMethod: raw.paymentMethod || 'upi',
              paymentStatus: raw.paymentStatus || 'pending',
              baseFare: Number(raw.baseFare || 0),
              addonsFare: Number(raw.addonsFare || 0),
              discount: Number(raw.discount || 0),
              totalFare: Number(raw.totalFare || 0),
              startOtp: String(raw.startOtp || '0000'),
              endOtp: String(raw.endOtp || '0000'),
              status: raw.status || 'requested',
              milestones: Array.isArray(raw.milestones) ? raw.milestones : [],
              vitalsBp: raw.vitalsBp,
              vitalsTemp: raw.vitalsTemp,
              vitalsSpo2: raw.vitalsSpo2,
              vitalsPulse: raw.vitalsPulse,
              doctorNotes: raw.doctorNotes,
              prescriptionSummary: raw.prescriptionSummary,
              rating: raw.rating ? Number(raw.rating) : undefined,
              reviewNote: raw.reviewNote,
              shareCode: String(raw.shareCode || 'MNY-LIVE'),
              etaMinutes: Number(raw.etaMinutes || 10),
              distanceKm: Number(raw.distanceKm || 2.1),
              createdAtMs: toMillis(raw.createdAt),
              updatedAtMs: toMillis(raw.updatedAt),
            } as BookingRecord;
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setBookings(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'bookings');
      },
    );
    return unsub;
  }, [authReady, user, isAdmin]);

  // Live Firestore SOS alerts listener
  useEffect(() => {
    if (!authReady || !user) return;
    const q = isAdmin
      ? query(collection(db, 'sosAlerts'), orderBy('createdAt', 'desc'), limit(25))
      : query(collection(db, 'sosAlerts'), where('patientUid', '==', user.uid), limit(25));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: SosAlertRecord[] = snap.docs
          .map((d) => {
            const raw = d.data();
            return {
              id: d.id,
              bookingId: raw.bookingId,
              patientUid: String(raw.patientUid || ''),
              patientName: String(raw.patientName || ''),
              companionName: raw.companionName,
              locationLabel: String(raw.locationLabel || ''),
              lat: Number(raw.lat || 13.0334),
              lng: Number(raw.lng || 80.2699),
              emergencyContactPhone: raw.emergencyContactPhone,
              message: raw.message,
              status: raw.status || 'active',
              createdAtMs: toMillis(raw.createdAt),
              updatedAtMs: toMillis(raw.updatedAt),
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setSosAlerts(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'sosAlerts');
      },
    );
    return unsub;
  }, [authReady, user, isAdmin]);

  // Escape key dismissal for SOS modal
  useEffect(() => {
    if (!showSosModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowSosModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showSosModal]);

  // Live Firestore health records & insurance KYC for authenticated owner
  useEffect(() => {
    if (!authReady || !user) return;
    const recordsPath = `users/${user.uid}/healthRecords`;
    const recQ = query(
      collection(db, recordsPath),
      where('ownerId', '==', user.uid),
      limit(40),
    );
    const unsubRecords = onSnapshot(
      recQ,
      (snap) => {
        const list: HealthRecord[] = snap.docs
          .map((d) => {
            const raw = d.data();
            return {
              id: d.id,
              ownerId: String(raw.ownerId || user.uid),
              reportTitle: String(raw.reportTitle || 'Medical Report'),
              reportType: raw.reportType || 'health_check',
              sourceSystem: raw.sourceSystem || 'ABHA / ABDM',
              facilityName: String(raw.facilityName || ''),
              patientName: String(raw.patientName || ''),
              reportDate: String(raw.reportDate || ''),
              summary: String(raw.summary || ''),
              recommendedFollowUp: String(raw.recommendedFollowUp || ''),
              abhaNumberRef: String(raw.abhaNumberRef || ''),
              metrics: Array.isArray(raw.metrics) ? raw.metrics : [],
              consentSharedWithCompanion: Boolean(raw.consentSharedWithCompanion ?? true),
              fileName: String(raw.fileName || ''),
              createdAtMs: toMillis(raw.createdAt),
              updatedAtMs: toMillis(raw.updatedAt),
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setHealthRecords(list);
      },
      (error) => {
        console.warn('Health records listener error:', error);
      },
    );

    getDoc(doc(db, `users/${user.uid}/insuranceKyc`, 'primary'))
      .then((snap) => {
        if (snap.exists()) {
          const raw = snap.data();
          setInsuranceKyc((prev) => ({
            ...prev,
            ownerId: user.uid,
            insurerName: String(raw.insurerName || prev.insurerName),
            schemeType: raw.schemeType || prev.schemeType,
            policyNumber: String(raw.policyNumber || ''),
            sumInsured: String(raw.sumInsured || ''),
            tpaName: String(raw.tpaName || ''),
            agentName: String(raw.agentName || ''),
            agentId: String(raw.agentId || ''),
            agentPhone: String(raw.agentPhone || ''),
            aadhaarLast4: String(raw.aadhaarLast4 || ''),
            maskedPan: String(raw.maskedPan || ''),
            docsChecklist: Array.isArray(raw.docsChecklist) ? raw.docsChecklist : prev.docsChecklist,
            kycStatus: raw.kycStatus || 'pending_check',
            checkNote: String(raw.checkNote || ''),
            updatedAtMs: toMillis(raw.updatedAt),
          }));
        }
      })
      .catch((err) => console.warn('Insurance KYC fetch skipped:', err));

    return unsubRecords;
  }, [authReady, user]);

  const activeBooking = useMemo(() => {
    if (selectedBookingId) {
      const found = bookings.find((b) => b.id === selectedBookingId);
      if (found) return found;
    }
    const ongoing = bookings.find((b) =>
      ['requested', 'assigned', 'en_route', 'arrived', 'in_progress'].includes(b.status),
    );
    return ongoing || bookings[0] || null;
  }, [bookings, selectedBookingId]);

  // Live Firestore messages listener for active booking
  const activeBookingId = activeBooking?.id || '';
  useEffect(() => {
    if (!authReady || !user || !activeBookingId) {
      setFirestoreMessages([]);
      return;
    }
    const existsInRemote = bookings.some((b) => b.id === activeBookingId);
    if (!existsInRemote) {
      setFirestoreMessages([]);
      return;
    }
    const path = `bookings/${activeBookingId}/messages`;
    const q = query(collection(db, path), orderBy('createdAt', 'asc'), limit(60));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: ChatMessage[] = snap.docs.map((d) => {
          const raw = d.data();
          return {
            id: d.id,
            senderUid: String(raw.senderUid || ''),
            senderName: String(raw.senderName || 'User'),
            senderRole: raw.senderRole || 'patient',
            text: String(raw.text || ''),
            createdAtMs: toMillis(raw.createdAt),
          };
        });
        setFirestoreMessages(list);
      },
      (error) => {
        console.warn('Message listener skipped:', error);
      },
    );
    return unsub;
  }, [authReady, user, activeBookingId, bookings]);

  const currentMessages = user
    ? firestoreMessages
    : (activeBooking && localMessages[activeBooking.id]) || [];

  const handleSignIn = async () => {
    if (signingIn) return;
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
      notify('Signed in with Google. Your bookings now sync securely.');
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        notify('Sign-in was cancelled. You can continue using the app locally.');
      } else if (code === 'auth/popup-blocked') {
        notify('Popup was blocked by your browser. Allow popups to sign in, or continue locally.', 'alert');
      } else if (code === 'auth/unauthorized-domain') {
        notify('This preview domain is not yet authorized for Google sign-in. Continuing locally.', 'alert');
      } else {
        console.warn('Sign in error:', code || error);
        notify('Could not complete sign-in right now. You can continue using the app locally.', 'alert');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    notify('Signed out.');
  };

  const handleCreateBooking = async () => {
    if (draft.pickupAddress.trim().length < 2) {
      notify('Please enter a pickup address (at least 2 characters) before booking.', 'alert');
      return;
    }
    const selectedService = SERVICES.find((s) => s.id === draft.serviceType) || SERVICES[0];
    const selectedCompanion = companions.find((c) => c.id === draft.companionId) || companions[0];
    const selectedHospital = HOSPITALS.find((h) => h.name === draft.hospitalName) || HOSPITALS[0];
    const estimate = calculateEstimate(
      selectedService,
      selectedCompanion,
      draft.durationType,
      draft.durationValue,
      draft.addons,
    );

    const id = `MNY-${String(Date.now()).slice(-7)}`;
    const startOtp = randomOtp();
    const endOtp = randomOtp();
    const shareCode = `MNY-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const initialStatus = draft.bookingMode === 'now' ? 'assigned' : 'requested';
    const initialMilestones = initialStatus === 'assigned' ? ['assigned'] : [];

    const isSevaFree = Boolean(draft.sevaFreeWaiver);
    const grossFare = estimate.baseFare + estimate.addonsFare;
    const effectiveDiscount = Math.min(500000, Math.max(0, isSevaFree ? grossFare : estimate.discount));
    const effectiveTotal = isSevaFree ? 0 : Math.max(0, estimate.totalFare);
    // Keep paymentStatus 'pending' on create to satisfy Firestore bookings create rule (totalFare === 0 marks Free Seva Waived)
    const effectivePaymentStatus: 'pending' | 'paid' = 'pending';
    const noteBase = draft.notes.trim();
    const effectiveNotes = (
      isSevaFree && !noteBase.includes('FREE SEVA')
        ? `[100% FREE SEVA VOLUNTEER REQUEST] ${noteBase}`.trim()
        : noteBase
    ).slice(0, 500);

    const newRecord: BookingRecord = {
      id,
      patientUid: user?.uid || 'guest',
      patientName: (profile.displayName || user?.displayName || 'Patient').slice(0, 80),
      companionId: selectedCompanion.id,
      companionName: (isSevaFree ? `${selectedCompanion.name} (Seva Volunteer)` : selectedCompanion.name).slice(0, 80),
      serviceType: draft.serviceType,
      bookingMode: draft.bookingMode,
      durationType: draft.durationType,
      durationValue: draft.durationValue,
      scheduledDate: draft.bookingMode === 'scheduled' ? draft.scheduledDate : '',
      scheduledSlot: draft.bookingMode === 'scheduled' ? draft.scheduledSlot : '',
      pickupAddress: draft.pickupAddress.trim().slice(0, 200),
      hospitalName: selectedHospital.name.slice(0, 120),
      pickupLat: 13.0334,
      pickupLng: 80.2699,
      hospitalLat: selectedHospital.lat,
      hospitalLng: selectedHospital.lng,
      addons: draft.addons.slice(0, 10),
      notes: effectiveNotes,
      mobilityNeed: draft.mobilityNeed.slice(0, 60),
      paymentMethod: draft.paymentMethod,
      paymentStatus: effectivePaymentStatus,
      baseFare: estimate.baseFare,
      addonsFare: estimate.addonsFare,
      discount: effectiveDiscount,
      totalFare: effectiveTotal,
      startOtp,
      endOtp,
      status: initialStatus,
      milestones: initialMilestones,
      vitalsBp: '',
      vitalsTemp: '',
      vitalsSpo2: '',
      vitalsPulse: '',
      doctorNotes: '',
      prescriptionSummary: '',
      shareCode,
      etaMinutes: selectedCompanion.etaMinutes,
      distanceKm: selectedCompanion.distanceKm,
      createdAtMs: Date.now(),
      updatedAtMs: Date.now(),
    };

    setIsSubmitting(true);
    try {
      if (user) {
        try {
          await setDoc(doc(db, 'bookings', id), {
            patientUid: user.uid,
            patientName: newRecord.patientName,
            companionId: newRecord.companionId,
            companionName: newRecord.companionName,
            serviceType: newRecord.serviceType,
            bookingMode: newRecord.bookingMode,
            durationType: newRecord.durationType,
            durationValue: newRecord.durationValue,
            scheduledDate: newRecord.scheduledDate,
            scheduledSlot: newRecord.scheduledSlot,
            pickupAddress: newRecord.pickupAddress,
            hospitalName: newRecord.hospitalName,
            pickupLat: newRecord.pickupLat,
            pickupLng: newRecord.pickupLng,
            hospitalLat: newRecord.hospitalLat,
            hospitalLng: newRecord.hospitalLng,
            addons: newRecord.addons,
            notes: newRecord.notes,
            mobilityNeed: newRecord.mobilityNeed,
            paymentMethod: newRecord.paymentMethod,
            paymentStatus: newRecord.paymentStatus,
            baseFare: newRecord.baseFare,
            addonsFare: newRecord.addonsFare,
            discount: newRecord.discount,
            totalFare: newRecord.totalFare,
            startOtp: newRecord.startOtp,
            endOtp: newRecord.endOtp,
            status: newRecord.status,
            milestones: newRecord.milestones,
            vitalsBp: '',
            vitalsTemp: '',
            vitalsSpo2: '',
            vitalsPulse: '',
            doctorNotes: '',
            prescriptionSummary: '',
            shareCode: newRecord.shareCode,
            etaMinutes: newRecord.etaMinutes,
            distanceKm: newRecord.distanceKm,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, `bookings/${id}`);
        }
      } else {
        setBookings((prev) => [newRecord, ...prev]);
      }

      setSelectedBookingId(id);
      setPersona((prev) => (prev === 'attender' ? 'attender' : 'patient'));
      setCareDirectoryOpen(false);
      setConsumerTab('book_help');
      setBookSubView('track');
      notify(`Companion ${selectedCompanion.name} booked · Start OTP ${startOtp}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const patchBooking = async (booking: BookingRecord, patch: Record<string, unknown>) => {
    if (user) {
      try {
        await updateDoc(doc(db, 'bookings', booking.id), {
          ...patch,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `bookings/${booking.id}`);
      }
    } else {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === booking.id ? ({ ...b, ...patch, updatedAtMs: Date.now() } as BookingRecord) : b,
        ),
      );
    }
  };

  const handleAdvanceStatus = async (booking: BookingRecord, status: BookingRecord['status']) => {
    const milestoneMap: Record<BookingRecord['status'], string[]> = {
      requested: [],
      assigned: ['assigned'],
      en_route: ['assigned', 'en_route'],
      arrived: ['assigned', 'en_route', 'arrived'],
      in_progress: ['assigned', 'en_route', 'arrived', 'reached_hospital'],
      completed: MILESTONES.map((m) => m.id),
      cancelled: booking.milestones,
    };
    const merged = Array.from(new Set([...booking.milestones, ...(milestoneMap[status] || [])]));
    await patchBooking(booking, {
      status,
      milestones: merged,
      etaMinutes: status === 'arrived' || status === 'in_progress' || status === 'completed' ? 0 : booking.etaMinutes,
    });
    notify(`Visit status updated to ${status.replace('_', ' ')}.`);
  };

  const handleToggleMilestone = async (booking: BookingRecord, milestoneId: string) => {
    const exists = booking.milestones.includes(milestoneId);
    const next = exists
      ? booking.milestones.filter((m) => m !== milestoneId)
      : [...booking.milestones, milestoneId];
    await patchBooking(booking, { milestones: next.slice(0, 12) });
  };

  const handleSaveCareLog = async (
    booking: BookingRecord,
    payload: {
      vitalsBp: string;
      vitalsTemp: string;
      vitalsSpo2: string;
      vitalsPulse: string;
      doctorNotes: string;
      prescriptionSummary: string;
    },
  ) => {
    await patchBooking(booking, {
      vitalsBp: payload.vitalsBp.slice(0, 24),
      vitalsTemp: payload.vitalsTemp.slice(0, 24),
      vitalsSpo2: payload.vitalsSpo2.slice(0, 24),
      vitalsPulse: payload.vitalsPulse.slice(0, 24),
      doctorNotes: payload.doctorNotes.slice(0, 1000),
      prescriptionSummary: payload.prescriptionSummary.slice(0, 1000),
    });
    notify('Care log and vitals synced to patient live view.');
  };

  const handleVerifyStartOtp = (booking: BookingRecord, otp: string): boolean => {
    if (otp !== booking.startOtp) return false;
    handleAdvanceStatus(booking, 'in_progress');
    return true;
  };

  const handleVerifyEndOtp = (booking: BookingRecord, otp: string): boolean => {
    if (otp !== booking.endOtp) return false;
    handleAdvanceStatus(booking, 'completed');
    return true;
  };

  const handlePayAndRate = async (booking: BookingRecord, rating: number, reviewNote: string) => {
    await patchBooking(booking, {
      paymentStatus: 'paid',
      rating: Math.max(1, Math.min(5, rating)),
      reviewNote: reviewNote.slice(0, 400),
    });
    notify(
      booking.totalFare === 0
        ? 'Free Seva visit confirmed and review saved. Thank you.'
        : 'Payment recorded and review saved. Thank you.',
    );
  };

  const handleSendMessage = async (text: string, role: 'patient' | 'companion') => {
    if (!activeBooking) return;
    const cleanText = text.trim().slice(0, 500);
    if (!cleanText) return;
    const msgId = `msg_${Date.now()}`;
    const senderName =
      role === 'patient'
        ? profile.displayName || user?.displayName || 'Family'
        : activeBooking.companionName;

    if (user) {
      try {
        await setDoc(doc(db, `bookings/${activeBooking.id}/messages`, msgId), {
          senderUid: user.uid,
          senderName: senderName.slice(0, 80),
          senderRole: role,
          text: cleanText,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `bookings/${activeBooking.id}/messages/${msgId}`);
      }
    } else {
      const nextMsg: ChatMessage = {
        id: msgId,
        senderUid: 'guest',
        senderName,
        senderRole: role,
        text: cleanText,
        createdAtMs: Date.now(),
      };
      setLocalMessages((prev) => ({
        ...prev,
        [activeBooking.id]: [...(prev[activeBooking.id] || []), nextMsg],
      }));
    }
  };

  const handleTriggerSos = async (booking: BookingRecord) => {
    const id = `SOS-${String(Date.now()).slice(-6)}`;
    const record: SosAlertRecord = {
      id,
      bookingId: booking.id,
      patientUid: user?.uid || 'guest',
      patientName: booking.patientName,
      companionName: booking.companionName,
      locationLabel: `${booking.hospitalName} (${booking.pickupAddress})`.slice(0, 180),
      lat: booking.pickupLat,
      lng: booking.pickupLng,
      emergencyContactPhone: profile.emergencyContactPhone || '+91 98400 78910',
      message: 'One-tap SOS triggered from active visit live screen.',
      status: 'active',
      createdAtMs: Date.now(),
      updatedAtMs: Date.now(),
    };

    if (user) {
      try {
        await setDoc(doc(db, 'sosAlerts', id), {
          bookingId: record.bookingId,
          patientUid: user.uid,
          patientName: record.patientName,
          companionName: record.companionName,
          locationLabel: record.locationLabel,
          lat: record.lat,
          lng: record.lng,
          emergencyContactPhone: record.emergencyContactPhone,
          message: record.message,
          status: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `sosAlerts/${id}`);
      }
    } else {
      setSosAlerts((prev) => [record, ...prev]);
    }
    notify('SOS Alert dispatched to Safety Desk and emergency contact.', 'alert');
  };

  const handleUpdateSosStatus = async (alert: SosAlertRecord, status: 'acknowledged' | 'resolved') => {
    if (user) {
      try {
        await updateDoc(doc(db, 'sosAlerts', alert.id), {
          status,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `sosAlerts/${alert.id}`);
      }
    } else {
      setSosAlerts((prev) =>
        prev.map((a) => (a.id === alert.id ? { ...a, status, updatedAtMs: Date.now() } : a)),
      );
    }
    notify(`SOS alert marked as ${status}.`);
  };

  const handleToggleKyc = async (comp: CompanionProfile) => {
    const nextVal = !comp.kycVerified;
    setCompanions((prev) => prev.map((c) => (c.id === comp.id ? { ...c, kycVerified: nextVal } : c)));
    if (user && isAdmin) {
      try {
        await setDoc(
          doc(db, 'companions', comp.id),
          {
            name: comp.name,
            roleTitle: comp.roleTitle,
            avatarUrl: comp.avatarUrl,
            rating: comp.rating,
            totalVisits: comp.totalVisits,
            yearsExperience: comp.yearsExperience,
            languages: comp.languages,
            certifications: comp.certifications,
            specialties: comp.specialties,
            hourlyRate: comp.hourlyRate,
            dailyRate: comp.dailyRate,
            weeklyRate: comp.weeklyRate,
            lat: comp.lat,
            lng: comp.lng,
            area: comp.area,
            available: comp.available,
            kycVerified: nextVal,
            isPublic: true,
            badgeNumber: comp.badgeNumber,
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `companions/${comp.id}`);
      }
    }
    notify(`${comp.name} verification ${nextVal ? 'approved' : 'paused'}.`);
  };

  const handleSeedCompanions = async () => {
    if (!user || !isAdmin) return;
    setSeeding(true);
    try {
      for (const comp of INITIAL_COMPANIONS) {
        await setDoc(doc(db, 'companions', comp.id), {
          name: comp.name,
          roleTitle: comp.roleTitle,
          avatarUrl: comp.avatarUrl,
          rating: comp.rating,
          totalVisits: comp.totalVisits,
          yearsExperience: comp.yearsExperience,
          languages: comp.languages,
          certifications: comp.certifications,
          specialties: comp.specialties,
          hourlyRate: comp.hourlyRate,
          dailyRate: comp.dailyRate,
          weeklyRate: comp.weeklyRate,
          lat: comp.lat,
          lng: comp.lng,
          area: comp.area,
          available: comp.available,
          kycVerified: comp.kycVerified,
          isPublic: true,
          badgeNumber: comp.badgeNumber,
          updatedAt: serverTimestamp(),
        });
      }
      notify('Companion directory synced to Firestore.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'companions');
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveProfile = async (next: PatientProfile) => {
    const clean: PatientProfile = {
      ...next,
      ownerId: user?.uid || 'guest',
      displayName: next.displayName.trim().slice(0, 80) || 'Patient',
      phone: next.phone.trim().slice(0, 24),
      age: Math.max(0, Math.min(130, Number(next.age) || 0)),
      bloodGroup: next.bloodGroup.slice(0, 10),
      allergies: next.allergies.slice(0, 240),
      mobilityNeeds: next.mobilityNeeds.slice(0, 120),
      preferredHospital: next.preferredHospital.slice(0, 120),
      homeAddress: next.homeAddress.slice(0, 220),
      emergencyContactName: next.emergencyContactName.slice(0, 80),
      emergencyContactPhone: next.emergencyContactPhone.slice(0, 24),
    };
    setProfile(clean);
    if (user) {
      try {
        const ref = doc(db, 'users', user.uid);
        const exists = await getDoc(ref);
        if (exists.exists()) {
          await updateDoc(ref, {
            displayName: clean.displayName,
            phone: clean.phone,
            age: clean.age,
            bloodGroup: clean.bloodGroup,
            allergies: clean.allergies,
            mobilityNeeds: clean.mobilityNeeds,
            preferredHospital: clean.preferredHospital,
            homeAddress: clean.homeAddress,
            emergencyContactName: clean.emergencyContactName,
            emergencyContactPhone: clean.emergencyContactPhone,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            ownerId: user.uid,
            displayName: clean.displayName,
            phone: clean.phone,
            age: clean.age,
            bloodGroup: clean.bloodGroup,
            allergies: clean.allergies,
            mobilityNeeds: clean.mobilityNeeds,
            preferredHospital: clean.preferredHospital,
            homeAddress: clean.homeAddress,
            emergencyContactName: clean.emergencyContactName,
            emergencyContactPhone: clean.emergencyContactPhone,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
      }
    }
    notify('Patient medical profile saved.');
  };

  const handleSaveAbha = (next: AbhaIdentity) => {
    setAbhaIdentity(next);
    notify('ABHA & State/Central health IDs saved.');
  };

  const handleAddHealthRecord = async (
    payload: Omit<HealthRecord, 'id' | 'ownerId' | 'createdAtMs' | 'updatedAtMs'>,
  ) => {
    const id = `REC-${String(Date.now()).slice(-7)}`;
    const now = Date.now();
    const record: HealthRecord = {
      ...payload,
      id,
      ownerId: user?.uid || 'guest',
      createdAtMs: now,
      updatedAtMs: now,
    };

    if (user) {
      try {
        await setDoc(doc(db, `users/${user.uid}/healthRecords`, id), {
          ownerId: user.uid,
          reportTitle: record.reportTitle.slice(0, 120),
          reportType: record.reportType,
          sourceSystem: record.sourceSystem,
          facilityName: record.facilityName.slice(0, 120),
          patientName: record.patientName.slice(0, 80),
          reportDate: record.reportDate.slice(0, 20),
          summary: record.summary.slice(0, 800),
          recommendedFollowUp: record.recommendedFollowUp.slice(0, 400),
          abhaNumberRef: record.abhaNumberRef.slice(0, 40),
          metrics: record.metrics.slice(0, 20),
          consentSharedWithCompanion: record.consentSharedWithCompanion,
          fileName: record.fileName.slice(0, 120),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}/healthRecords/${id}`);
      }
    } else {
      setHealthRecords((prev) => [record, ...prev]);
    }
    notify(`Integrated "${record.reportTitle}" into ${record.sourceSystem}.`);
  };

  const handleToggleRecordConsent = async (record: HealthRecord) => {
    const nextVal = !record.consentSharedWithCompanion;
    if (user) {
      try {
        await updateDoc(doc(db, `users/${user.uid}/healthRecords`, record.id), {
          consentSharedWithCompanion: nextVal,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}/healthRecords/${record.id}`);
      }
    } else {
      setHealthRecords((prev) =>
        prev.map((r) => (r.id === record.id ? { ...r, consentSharedWithCompanion: nextVal } : r)),
      );
    }
    notify(nextVal ? 'Report shared with assigned companion.' : 'Report set to private.');
  };

  const handleDeleteHealthRecord = async (record: HealthRecord) => {
    if (user) {
      const { deleteDoc } = await import('firebase/firestore');
      try {
        await deleteDoc(doc(db, `users/${user.uid}/healthRecords`, record.id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/healthRecords/${record.id}`);
      }
    } else {
      setHealthRecords((prev) => prev.filter((r) => r.id !== record.id));
    }
    notify('Health report removed.');
  };

  const handleSaveInsuranceKyc = async (next: InsuranceKycRecord) => {
    const clean: InsuranceKycRecord = {
      ...next,
      ownerId: user?.uid || 'guest',
      updatedAtMs: Date.now(),
    };
    setInsuranceKyc(clean);
    if (user) {
      const ref = doc(db, `users/${user.uid}/insuranceKyc`, 'primary');
      try {
        const snap = await getDoc(ref);
        const body = {
          insurerName: clean.insurerName.slice(0, 100),
          schemeType: clean.schemeType.slice(0, 40),
          policyNumber: clean.policyNumber.slice(0, 60),
          sumInsured: clean.sumInsured.slice(0, 40),
          tpaName: clean.tpaName.slice(0, 80),
          agentName: clean.agentName.slice(0, 80),
          agentId: clean.agentId.slice(0, 40),
          agentPhone: clean.agentPhone.slice(0, 24),
          aadhaarLast4: clean.aadhaarLast4.slice(0, 4),
          maskedPan: clean.maskedPan.slice(0, 12),
          docsChecklist: clean.docsChecklist.slice(0, 10),
          kycStatus: clean.kycStatus === 'verified_by_desk' ? 'ready_for_tpa' : clean.kycStatus,
          checkNote: clean.checkNote.slice(0, 400),
          updatedAt: serverTimestamp(),
        };
        if (snap.exists()) {
          await updateDoc(ref, body);
        } else {
          await setDoc(ref, {
            ...body,
            ownerId: user.uid,
            createdAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}/insuranceKyc/primary`);
      }
    }
    notify(
      clean.kycStatus === 'ready_for_tpa'
        ? 'KYC readiness check passed — ready for hospital TPA.'
        : 'Insurance KYC check saved. Please complete flagged items.',
      clean.kycStatus === 'ready_for_tpa' ? 'ok' : 'alert',
    );
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      notify('Geolocation is not available in this browser.', 'alert');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const label = `GPS ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`;
        setDraft((prev) => ({ ...prev, pickupAddress: label }));
        notify('Current GPS location applied to pickup.');
      },
      () => {
        notify('Unable to read GPS permission. Using default Mylapore pickup.', 'alert');
      },
    );
  };

  const handleCopyShareLink = (booking: BookingRecord) => {
    const shareText = `Manitha Neeyam Live Visit (${booking.id}): ${booking.companionName} escorting ${booking.patientName} to ${booking.hospitalName}. Tracking code: ${booking.shareCode}`;
    navigator.clipboard?.writeText(shareText).catch(() => {});
    notify(`Live family tracking summary copied (${booking.shareCode}).`);
  };

  const navigateFromLegacyTab = useCallback(
    (
      nextTab: NavAppTab,
      opts?: {
        careSubTab?: CareHubSubTab;
        supportSubTab?: SupportJumpTab;
        decodeSubTab?: DecodeSubTab;
        donorSubTab?: DonorHubSubTab;
      },
    ) => {
      if (opts?.careSubTab) setCareHubSubTab(opts.careSubTab);
      if (opts?.supportSubTab) setSupportSubTab(opts.supportSubTab);
      if (opts?.decodeSubTab) setDecodeSubTab(opts.decodeSubTab);
      if (opts?.donorSubTab) setDonorSubTab(opts.donorSubTab);

      if (nextTab === 'companion') {
        setPersona('companion');
        setCareDirectoryOpen(false);
        return;
      }
      if (nextTab === 'admin') {
        setPersona('super_admin');
        setCareDirectoryOpen(false);
        return;
      }

      setPersona((prev) => (prev === 'attender' ? 'attender' : 'patient'));
      if (nextTab === 'hospitals') {
        setConsumerTab('home');
        setCareDirectoryOpen(true);
        return;
      }
      setCareDirectoryOpen(false);
      if (nextTab === 'recovery') {
        setConsumerTab('recovery');
      } else if (nextTab === 'claims') {
        setConsumerTab('claims');
        setClaimsSubView('claims');
      } else if (nextTab === 'records') {
        setConsumerTab('claims');
        setClaimsSubView('abha');
      } else if (nextTab === 'track') {
        setConsumerTab('book_help');
        setBookSubView('track');
      } else if (nextTab === 'profile') {
        setConsumerTab('profile');
      } else {
        setConsumerTab('book_help');
        setBookSubView('new');
      }
    },
    [],
  );

  const handleDesktopMenuSelect = useCallback(
    (target: MenuItemTarget) => {
      navigateFromLegacyTab(target.tab, {
        careSubTab: target.careSubTab,
        supportSubTab: target.supportSubTab,
        decodeSubTab: target.decodeSubTab,
        donorSubTab: target.donorSubTab,
      });
    },
    [navigateFromLegacyTab],
  );

  const headerActiveTab: NavAppTab | 'home' = useMemo(() => {
    if (persona === 'companion') return 'companion';
    if (persona === 'super_admin' || persona === 'business_owner') return 'admin';
    if (persona === 'hospital_submitter' || persona === 'insurance_tpa') return 'recovery';
    if (careDirectoryOpen) return 'hospitals';
    if (consumerTab === 'recovery') return 'recovery';
    if (consumerTab === 'claims') return claimsSubView === 'abha' ? 'records' : 'claims';
    if (consumerTab === 'book_help') return bookSubView === 'track' ? 'track' : 'book';
    if (consumerTab === 'profile') return 'profile';
    return 'home';
  }, [persona, careDirectoryOpen, consumerTab, claimsSubView, bookSubView]);

  const isConsumerShell = persona === 'patient' || persona === 'attender';
  const isEnterpriseShell =
    persona === 'hospital_submitter' ||
    persona === 'insurance_tpa' ||
    persona === 'business_owner' ||
    persona === 'super_admin';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] overflow-x-hidden">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[#0F766E] focus:text-white focus:text-xs focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Desktop Top Bar Contract: 1-line brand — desktop site menu — language & profile/sign-in */}
      <header className="sticky top-0 z-30 h-[52px] sm:h-[64px] bg-white/95 backdrop-blur-md border-b border-[#CBD5E1]">
        <div className="max-w-7xl mx-auto h-full px-2.5 sm:px-6 flex items-center justify-between gap-1.5 sm:gap-3 xl:gap-5">
          <button
            type="button"
            onClick={() => {
              setPersona('patient');
              setCareDirectoryOpen(false);
              setConsumerTab('home');
            }}
            className="font-display text-sm sm:text-lg font-extrabold tracking-tight text-[#0F766E] whitespace-nowrap min-w-0 truncate"
          >
            Manitha Neeyam
          </button>

          <CorporateHeaderMenu
            activeTab={headerActiveTab}
            activeCareSubTab={careHubSubTab}
            activeSupportSubTab={supportSubTab}
            activeDecodeSubTab={decodeSubTab}
            activeDonorSubTab={donorSubTab}
            onSelect={handleDesktopMenuSelect}
            onReturnHome={() => {
              setPersona('patient');
              setCareDirectoryOpen(false);
              setConsumerTab('home');
            }}
          />

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <LanguageSwitcher compact />
            {user ? (
              <button
                type="button"
                onClick={() => {
                  setPersona('patient');
                  setCareDirectoryOpen(false);
                  setConsumerTab('profile');
                }}
                className="min-h-[40px] px-2.5 sm:px-3 rounded-xl bg-[#F1F5F9] hover:bg-[#CBD5E1] text-xs font-semibold text-[#0F172A] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <UserCircle className="w-4 h-4 text-[#0F766E]" />
                <span className="hidden sm:inline">{user.displayName?.split(' ')[0] || t('nav_profile')}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                disabled={signingIn}
                className="min-h-[40px] px-2.5 sm:px-4 rounded-xl bg-[#0F766E] hover:bg-[#0F5156] disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
              >
                {signingIn ? t('nav_signing_in') : t('nav_signin')}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Sandbox 7-Persona Switcher Ribbon (gated off in production unless VITE_ENABLE_DEMO_ROLES=true) */}
      {demoRolesEnabled && (
        <div className="bg-white border-b border-[#CBD5E1] px-3 sm:px-6 py-2">
          <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto pb-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#92400E] bg-[#FEF3C7] border border-amber-300 px-2.5 py-1 rounded-md whitespace-nowrap shrink-0">
              DEMO MODE · Sandbox
            </span>
            {PERSONA_SWITCHER_GROUPS.map((grp) => (
              <div key={grp.shellLabel} className="inline-flex items-center gap-1 pl-2 border-l border-[#E2E8F0] shrink-0">
                <span className="text-[10px] font-bold uppercase text-[#475569] mr-0.5 whitespace-nowrap">
                  {grp.shellLabel}:
                </span>
                {grp.items.map(({ id, label, Icon }) => {
                  const selected = persona === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setPersona(id);
                        setCareDirectoryOpen(false);
                      }}
                      className={`min-h-[38px] px-2.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors ${
                        selected
                          ? 'bg-[#0F2429] text-white'
                          : 'bg-[#F8FAFC] text-[#475569] border border-[#CBD5E1] hover:border-[#0F766E]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {label}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main id="main-content" tabIndex={-1} className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12 focus:outline-none">
        {!isOnline && (
          <div
            role="status"
            aria-live="polite"
            className="mb-4 rounded-xl bg-[#FEF3C7] border border-amber-300 px-4 py-2.5 text-xs font-medium text-[#92400E] flex items-center justify-between gap-2"
          >
            <span>You are offline. Saved recovery logs and guides remain available locally; live sync resumes when reconnected.</span>
          </div>
        )}

        {/* Toast feedback banner */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className={`fixed top-[60px] sm:top-[68px] left-3 right-3 sm:left-auto sm:right-4 z-50 sm:max-w-sm rounded-xl border px-4 py-2.5 shadow-lg flex items-center gap-2.5 text-sm font-medium transition-all ${
              toast.tone === 'alert'
                ? 'bg-[#DC2626] text-white border-[#B91C1C]'
                : 'bg-[#0F172A] text-white border-[#1E293B]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="flex-1">{toast.text}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="min-w-[36px] min-h-[36px] rounded-lg inline-flex items-center justify-center opacity-90 hover:opacity-100 hover:bg-white/10 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Production RBAC HTTP 403 Route Guard */}
        {restrictedRoleDenied && (
          <div
            role="alert"
            className="bg-white border border-red-300 rounded-2xl p-6 sm:p-8 max-w-xl mx-auto text-center space-y-3"
          >
            <div className="text-xs font-bold uppercase tracking-wider text-[#DC2626]">
              HTTP 403 · Access Restricted
            </div>
            <h2 className="font-display text-xl font-bold text-[#0F172A]">
              Authorized Clinical or Administrative Sign-In Required
            </h2>
            <p className="text-xs text-[#475569] leading-relaxed">
              This route is restricted in production mode. Sign in with an approved institutional or admin credential to open governance, dispatch, and NHCX adjudication portals.
            </p>
            <div className="flex justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setPersona('patient');
                  setConsumerTab('home');
                  setCareDirectoryOpen(false);
                }}
                className="min-h-[44px] px-5 rounded-xl bg-[#0F766E] text-white text-xs font-semibold"
              >
                Return to Patient Home
              </button>
            </div>
          </div>
        )}

        {/* SHELL 1: CONSUMER MOBILE SHELL (Patient + Family Attender) */}
        {isConsumerShell && !restrictedRoleDenied && (
          <ConsumerMobileShell
            persona={persona}
            activeTab={consumerTab}
            onChangeTab={setConsumerTab}
            bookSubView={bookSubView}
            onChangeBookSubView={setBookSubView}
            claimsSubView={claimsSubView}
            onChangeClaimsSubView={setClaimsSubView}
            careDirectoryOpen={careDirectoryOpen}
            onOpenCareDirectory={(subTab, opts) => {
              setCareHubSubTab(subTab);
              if (opts?.supportSubTab) setSupportSubTab(opts.supportSubTab);
              if (opts?.decodeSubTab) setDecodeSubTab(opts.decodeSubTab);
              if (opts?.donorSubTab) setDonorSubTab(opts.donorSubTab);
              setCareDirectoryOpen(true);
            }}
            onCloseCareDirectory={() => setCareDirectoryOpen(false)}
            careHubSubTab={careHubSubTab}
            supportSubTab={supportSubTab}
            decodeSubTab={decodeSubTab}
            donorSubTab={donorSubTab}
            onChangeCareHubSubTab={setCareHubSubTab}
            onChangeSupportSubTab={setSupportSubTab}
            onChangeDecodeSubTab={setDecodeSubTab}
            onChangeDonorSubTab={setDonorSubTab}
            profile={profile}
            userEmail={user?.email}
            isSignedIn={Boolean(user)}
            companions={companions}
            bookings={bookings}
            activeBooking={activeBooking}
            messages={currentMessages}
            draft={draft}
            onChangeDraft={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
            onCreateBooking={handleCreateBooking}
            isSubmitting={isSubmitting}
            onSelectBooking={(b) => setSelectedBookingId(b.id)}
            onUseCurrentLocation={handleUseCurrentLocation}
            onAdvanceBookingStatus={handleAdvanceStatus}
            onPayAndRate={handlePayAndRate}
            onTriggerSos={handleTriggerSos}
            onSendMessage={handleSendMessage}
            onCopyShareLink={handleCopyShareLink}
            abhaIdentity={abhaIdentity}
            healthRecords={healthRecords}
            insuranceKyc={insuranceKyc}
            onSaveProfile={handleSaveProfile}
            onSaveAbha={handleSaveAbha}
            onAddHealthRecord={handleAddHealthRecord}
            onToggleRecordConsent={handleToggleRecordConsent}
            onDeleteHealthRecord={handleDeleteHealthRecord}
            onSaveInsuranceKyc={handleSaveInsuranceKyc}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onOpenSosModal={() => setShowSosModal(true)}
            recoveryController={recoveryController}
            activeCasePreview={recoveryController.activeCase}
            onSyncCaseRemote={syncRecoveryCaseRemote}
            onSyncClaimRemote={syncRecoveryClaimRemote}
            onNotify={notify}
            onSwitchToRole={(portal) => setPersona(portal === 'companion' ? 'companion' : 'super_admin')}
            onNotifyBookSeva={(volunteerName) => {
              setDraft((prev) => ({
                ...prev,
                sevaFreeWaiver: true,
                notes: volunteerName
                  ? `[100% FREE SEVA VOLUNTEER REQUEST: ${volunteerName}] ${prev.notes.replace(/\[100% FREE SEVA.*?\]\s*/g, '')}`.trim()
                  : prev.notes,
              }));
              notify(
                volunteerName
                  ? `100% Free Seva Support (₹0) enabled — requested volunteer ${volunteerName}.`
                  : '100% Free Seva Support (₹0) enabled — fee completely waived.',
              );
            }}
            onApplyHospitalToDraft={(hospital) => {
              setDraft((prev) => ({ ...prev, hospitalName: hospital.name }));
              notify(`Selected ${hospital.name}. Choose your shift and companion.`);
            }}
            onApplyDeptSupport={(serviceType, addons, hospitalName) => {
              setDraft((prev) => ({
                ...prev,
                serviceType,
                hospitalName: hospitalName || prev.hospitalName,
                addons: Array.from(new Set([...prev.addons, ...addons])),
              }));
              notify('Department support & recommended add-ons applied.');
            }}
          />
        )}

        {/* SHELL 2: COMPANION FIELD SHELL */}
        {persona === 'companion' && !restrictedRoleDenied && (
          <Suspense fallback={<SkeletonCard lines={5} />}>
            <CompanionFieldShell
              companionProfile={companions[0]}
              online={companionOnline}
              onToggleOnline={() => {
                setCompanionOnline((prev) => !prev);
                notify(!companionOnline ? 'You are now online for shift requests.' : 'You are now offline.');
              }}
              bookings={bookings}
              activeBooking={activeBooking}
              messages={currentMessages}
              onSelectBooking={(b) => setSelectedBookingId(b.id)}
              onAcceptRequest={(b) => handleAdvanceStatus(b, 'assigned')}
              onDeclineRequest={(b) => handleAdvanceStatus(b, 'cancelled')}
              onTriggerSos={(b) => {
                void handleTriggerSos(b);
              }}
              onVerifyStartOtp={handleVerifyStartOtp}
              onVerifyEndOtp={handleVerifyEndOtp}
              onToggleMilestone={handleToggleMilestone}
              onSaveCareLog={handleSaveCareLog}
              onSendMessage={handleSendMessage}
              onOpenSosModal={() => setShowSosModal(true)}
              onReturnHome={() => {
                setPersona('patient');
                setCareDirectoryOpen(false);
                setConsumerTab('home');
              }}
            />
          </Suspense>
        )}

        {/* SHELL 3: ENTERPRISE DESKTOP SHELL (Hospital, Insurance/TPA, Business Ops, Super Admin) */}
        {isEnterpriseShell && !restrictedRoleDenied && (
          <Suspense fallback={<SkeletonCard lines={6} />}>
            <EnterpriseDesktopShell
              role={persona as EnterpriseRole}
              isAdmin={isAdmin || (!user && demoRolesEnabled)}
              isSignedIn={Boolean(user)}
              companions={companions}
              bookings={bookings}
              sosAlerts={sosAlerts}
              onToggleKyc={handleToggleKyc}
              onUpdateSosStatus={handleUpdateSosStatus}
              onSeedCompanions={handleSeedCompanions}
              seeding={seeding}
              protocols={recoveryController.state.protocols}
              organizations={recoveryController.state.organizations}
              cases={recoveryController.state.cases}
              taskLogs={recoveryController.state.taskLogs}
              symptomLogs={recoveryController.state.symptomLogs}
              messages={recoveryController.state.messages}
              claims={recoveryController.state.claims}
              auditLogs={recoveryController.state.auditLogs}
              onPublishCase={recoveryController.handleCreateOrPublishCase}
              onResolveEscalation={recoveryController.handleResolveEscalation}
              onHospitalReplyMessage={recoveryController.handleSendMessage}
              onLogPhotoAudit={recoveryController.handleLogPhotoAudit}
              onSubmitClaim={recoveryController.handleSubmitClaim}
              onRespondClaimQuery={recoveryController.handleRespondClaimQuery}
              onRaiseQuery={recoveryController.handleRaiseQuery}
              onAdjudicateClaim={recoveryController.handleAdjudicateClaim}
              onSaveProtocol={recoveryController.handleSaveProtocol}
              onUpdateProtocolStatus={recoveryController.handleUpdateProtocolStatus}
              onToggleOrgVerified={recoveryController.handleToggleOrgVerified}
              onUpdateOrgSla={recoveryController.handleUpdateOrgSla}
              onResetDemoData={recoveryController.handleResetDemoData}
              onNotify={notify}
              onReturnHome={() => {
                setPersona('patient');
                setCareDirectoryOpen(false);
                setConsumerTab('home');
              }}
            />
          </Suspense>
        )}
      </main>

      {/* SOS & Urgent Care Quick Modal (accessible from Consumer & Companion shells) */}
      {showSosModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Emergency SOS and Urgent Care Help"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowSosModal(false);
          }}
          className="fixed inset-0 z-50 bg-black/55 p-4 flex items-center justify-center"
        >
          <div className="bg-white border border-[#CBD5E1] rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#DC2626]">
                  24×7 Emergency &amp; Help
                </div>
                <h2 className="font-display text-lg font-bold text-[#0F172A]">
                  Immediate SOS &amp; Care Support
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowSosModal(false)}
                aria-label="Close SOS dialog"
                className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-[#F1F5F9] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <a
                href="tel:108"
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold flex items-center justify-between"
              >
                <span className="inline-flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  Call 108 / 112 Medical Emergency
                </span>
                <span>Ambulance Dispatch</span>
              </a>

              {activeBooking && (
                <button
                  type="button"
                  onClick={() => {
                    void handleTriggerSos(activeBooking);
                    setShowSosModal(false);
                  }}
                  className="w-full min-h-[46px] px-4 rounded-xl bg-[#FEE2E2] hover:bg-[#FECACA] text-[#991B1B] font-bold flex items-center justify-between"
                >
                  <span className="inline-flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4" />
                    Dispatch Live GPS SOS Alert
                  </span>
                  <span>{activeBooking.id}</span>
                </button>
              )}

              <a
                href="/manitha-neeyam-user-guide.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] px-4 rounded-xl border border-[#CBD5E1] hover:border-[#0F766E] text-[#0F172A] font-semibold flex items-center justify-between"
              >
                <span className="inline-flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#0F766E]" />
                  Open User Guide &amp; Step-by-Step PDF
                </span>
                <span className="text-[#0F766E]">PDF</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  setShowSosModal(false);
                  navigateFromLegacyTab('hospitals', { careSubTab: 'support', supportSubTab: 'faqs' });
                }}
                className="w-full min-h-[44px] px-4 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] font-semibold text-left"
              >
                View FAQs, Care Flowcharts &amp; Support Desk
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Corporate Footer (shown cleanly on Consumer Shell) */}
      {isConsumerShell && (
        <CorporateFooter
          onNavigate={(careSubTab, supTab) => {
            navigateFromLegacyTab('hospitals', {
              careSubTab,
              supportSubTab: supTab,
            });
          }}
          onNotify={notify}
        />
      )}

      {/* Desktop Floating Quick Access Dock */}
      {isConsumerShell && (
        <FloatingQuickDock
          onNavigate={(careSubTab, supTab) => {
            navigateFromLegacyTab('hospitals', {
              careSubTab,
              supportSubTab: supTab,
            });
          }}
          onOpenQrScanner={() => setShowGlobalQrScanner(true)}
        />
      )}

      {/* Always-On Floating Trilingual Seva Buddy Bot (Consumer & Companion) */}
      {(isConsumerShell || persona === 'companion') && (
        <SevaBuddyBot
          onNavigate={(nextTab, careSubTab) => {
            navigateFromLegacyTab(nextTab, { careSubTab });
          }}
        />
      )}

      <QrScannerModal
        open={showGlobalQrScanner}
        onClose={() => setShowGlobalQrScanner(false)}
        title="Manitha Neeyam QR Pass Scanner & Verifier"
        subtitle="Verify Visit Handshake QR, ABHA ER Cards, Donor Pledges, or Care Membership Passes"
        actionLabel="Open Verified Record in App"
        samplePayloads={[
          ...(activeBooking
            ? [
                {
                  label: `Sample Visit QR (${activeBooking.id})`,
                  payload: {
                    kind: 'visit' as const,
                    bookingId: activeBooking.id,
                    shareCode: activeBooking.shareCode,
                    hospitalName: activeBooking.hospitalName,
                    companionName: activeBooking.companionName,
                    patientName: activeBooking.patientName,
                    otpHint: 'OTP Verified',
                    startOtp: activeBooking.startOtp,
                  },
                },
              ]
            : []),
          {
            label: 'Sample ABHA ER QR',
            payload: {
              kind: 'abha_er',
              patientName: profile.displayName || 'Patient',
              bloodGroup: profile.bloodGroup || 'O+',
              abhaNumber: abhaIdentity.abhaNumber || '91-4821-7745-0192',
              allergies: profile.allergies || 'No known allergies',
              emergencyPhone: profile.emergencyContactPhone || '+91 98400 78910',
              preferredHospital: profile.preferredHospital || HOSPITALS[0].name,
            },
          },
        ]}
        onResolved={(parsed) => {
          if (parsed.kind === 'visit' || parsed.kind === 'booking_code') {
            const match = bookings.find(
              (b) =>
                (parsed.visitBookingId && b.id === parsed.visitBookingId) ||
                (parsed.visitShareCode && b.shareCode === parsed.visitShareCode),
            );
            if (match) {
              setSelectedBookingId(match.id);
            }
            setPersona('patient');
            setCareDirectoryOpen(false);
            setConsumerTab('book_help');
            setBookSubView('track');
            notify(`Opened verified Visit Tracking (${match?.id || parsed.visitBookingId || parsed.visitShareCode}).`);
          } else if (parsed.kind === 'abha_er') {
            setPersona('patient');
            setCareDirectoryOpen(false);
            setConsumerTab('claims');
            setClaimsSubView('abha');
            notify(`Verified Emergency / ABHA QR (${parsed.abhaNumber || 'Record'}).`);
          } else if (parsed.kind === 'donor') {
            navigateFromLegacyTab('hospitals', { careSubTab: 'donors', donorSubTab: 'online_onboarding' });
            notify(`Verified Donor / Companion ID QR (${parsed.donorId || 'Pass'}).`);
          } else if (parsed.kind === 'pass') {
            navigateFromLegacyTab('hospitals', { careSubTab: 'offers' });
            notify(`Verified Care Pass Membership QR (${parsed.memberId || 'Active'}).`);
          }
        }}
        onNotify={notify}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <DataUpdateEngineProvider>
          <AppShell />
        </DataUpdateEngineProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
