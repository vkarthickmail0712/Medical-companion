import { useCallback, useEffect, useMemo, useState } from 'react';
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
  Building2,
  CheckCircle2,
  ClipboardList,
  FileScan,
  HeartPulse,
  Home,
  Navigation,
  ShieldAlert,
  UserCircle,
  X,
} from 'lucide-react';
import { AbhaRecordsView } from './components/AbhaRecordsView';
import { AdminSafetyDesk } from './components/AdminSafetyDesk';
import { BookingPanel, type BookingDraft } from './components/BookingPanel';
import { CareHubView, type CareHubSubTab } from './components/care/CareHubView';
import { CityMap } from './components/CityMap';
import { CompanionDashboard } from './components/CompanionDashboard';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LiveTrackingView } from './components/LiveTrackingView';
import { ProfileView } from './components/ProfileView';
import { RecoveryHub } from './components/recovery/RecoveryHub';
import { type DecodeSubTab } from './components/care/DecodeHubView';
import heroCareImg from './assets/images/manitha_hero_care_1798390325408.jpg';
import { CorporateFooter } from './components/shared/CorporateFooter';
import { CorporateHeaderMenu, type SupportJumpTab } from './components/shared/CorporateHeaderMenu';
import { FloatingQuickDock } from './components/shared/FloatingQuickDock';
import { HomepageStoryReel } from './components/shared/HomepageStoryReel';
import { PersonaJourneyBar } from './components/shared/PersonaJourneyBar';
import { SevaBuddyBot } from './components/shared/SevaBuddyBot';
import { ThirukkuralBanner } from './components/shared/ThirukkuralBanner';
import { WorkflowStepper } from './components/shared/WorkflowStepper';
import { LanguageProvider, LanguageSwitcher, useLanguage } from './i18n/LanguageContext';
import { DataFreshnessBar, DataUpdateEngineProvider } from './lib/dataUpdateEngine';
import {
  DEFAULT_PATIENT_PROFILE,
  HOSPITALS,
  INITIAL_COMPANIONS,
  MILESTONES,
  SERVICES,
  SUPPORTIVE_FACILITIES,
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
import type {
  AbhaIdentity,
  BookingRecord,
  ChatMessage,
  CompanionProfile,
  HealthRecord,
  InsuranceClaim,
  InsuranceKycRecord,
  PatientProfile,
  PatientRecoveryCase,
  SosAlertRecord,
} from './types';

type ActiveTab = 'book' | 'hospitals' | 'recovery' | 'records' | 'track' | 'companion' | 'admin' | 'profile';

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

function AppShell() {
  const { t } = useLanguage();
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [tab, setTab] = useState<ActiveTab>('book');
  const [careHubSubTab, setCareHubSubTab] = useState<CareHubSubTab>('directory');
  const [supportSubTab, setSupportSubTab] = useState<SupportJumpTab>('faqs');
  const [decodeSubTab, setDecodeSubTab] = useState<DecodeSubTab>('symptoms_decode');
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
    const TAB_TITLES: Record<string, string> = {
      book: 'Book a Hospital Companion',
      hospitals: 'Care, Hospitals & Insurance Hub',
      recovery: 'Post-Treatment Recovery & Claims',
      records: 'ABHA Health Records & KYC',
      track: 'Live Visit Tracking',
      companion: 'Attender Shift Dashboard',
      admin: 'Safety & Operations Desk',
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
      decode: 'Decode Symptoms, Tests & Medicines',
      updates: 'Data Updates Center',
      library: 'Books & PhD References',
      patterns: 'Top 30 Disease Trends',
      ayush: 'AYUSH & Holistic Care',
      wellness: 'Wellness & Vaccines',
      support: 'About, FAQs, Reviews & Admin',
    };
    const sectionLabel =
      tab === 'hospitals'
        ? CARE_TITLES[careHubSubTab] || TAB_TITLES.hospitals
        : TAB_TITLES[tab] || 'Manitha Neeyam';
    document.title = `${sectionLabel} • Manitha Neeyam`;
  }, [tab, careHubSubTab]);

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

  const isAdmin = Boolean(
    user?.emailVerified && user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase(),
  );

  const notify = useCallback((text: string, tone: 'ok' | 'alert' = 'ok') => {
    setToast({ text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3600);
  }, []);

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
      setTab('track');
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

  return (
    <div className="min-h-screen flex flex-col bg-[#F6FAFA] text-[#0F2429]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[#0F766E] focus:text-white focus:text-xs focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>
      {/* Desktop Top Bar Contract: 1-line brand — concise nav links — 1 primary action */}
      <header className="sticky top-0 z-30 h-[56px] sm:h-[64px] bg-white/95 backdrop-blur-md border-b border-[#DAE6E6]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setTab('book')}
            className="font-display text-lg font-extrabold tracking-tight text-[#0F766E] whitespace-nowrap shrink-0"
          >
            Manitha Neeyam
          </button>

          <CorporateHeaderMenu
            onSelect={(target) => {
              if (target.careSubTab) setCareHubSubTab(target.careSubTab);
              if (target.supportSubTab) setSupportSubTab(target.supportSubTab);
              if (target.decodeSubTab) setDecodeSubTab(target.decodeSubTab);
              setTab(target.tab);
            }}
          />

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <LanguageSwitcher compact />
            {user ? (
              <button
                type="button"
                onClick={() => setTab('profile')}
                className="min-h-[40px] px-3 rounded-xl bg-[#EEF4F4] hover:bg-[#DAE6E6] text-xs font-semibold text-[#0F2429] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <UserCircle className="w-4 h-4 text-[#0F766E]" />
                <span className="hidden sm:inline">{user.displayName?.split(' ')[0] || t('nav_profile')}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                disabled={signingIn}
                className="min-h-[40px] px-3 sm:px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
              >
                {signingIn ? t('nav_signing_in') : t('nav_signin')}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="main-content" tabIndex={-1} className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12 focus:outline-none">
        {!isOnline && (
          <div
            role="status"
            aria-live="polite"
            className="mb-4 rounded-xl bg-[#FFFBEB] border border-amber-300 px-4 py-2.5 text-xs font-medium text-[#92400E] flex items-center justify-between gap-2"
          >
            <span>You are offline. Saved recovery logs and guides remain available locally; live sync resumes when reconnected.</span>
          </div>
        )}
        {/* Toast feedback banner */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className={`fixed top-[68px] right-4 z-50 max-w-sm rounded-xl border px-4 py-3 shadow-lg flex items-center gap-2.5 text-sm font-medium transition-all ${
              toast.tone === 'alert'
                ? 'bg-red-600 text-white border-red-700'
                : 'bg-[#0F2429] text-white border-[#1C3840]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="flex-1">{toast.text}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="opacity-80 hover:opacity-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {tab === 'book' && (
          <div className="space-y-6">
            {/* Editorial hero header with generated companion care illustration */}
            <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2429] tracking-tight text-balance">
                    Trusted hospital attenders, ready when family cannot be there
                  </h1>
                  <p className="text-sm text-[#4A6066] mt-1.5 max-w-2xl leading-relaxed">
                    Book verified companions for outpatient visits, bedside sitting, blood/X-ray/urine tests, TPA insurance desks, medicines, and daily or weekly home care.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setDecodeSubTab('medicine_decode');
                      setCareHubSubTab('decode');
                      setTab('hospitals');
                    }}
                    className="min-h-[44px] px-5 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors shadow-xs"
                  >
                    Open Decode Center
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCareHubSubTab('seva');
                      setTab('hospitals');
                    }}
                    className="min-h-[44px] px-4 rounded-xl border border-emerald-300 hover:border-emerald-600 bg-emerald-50 text-emerald-900 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                  >
                    Free Seva Volunteers (₹0)
                  </button>
                  {activeBooking && activeBooking.status !== 'completed' && activeBooking.status !== 'cancelled' && (
                    <button
                      type="button"
                      onClick={() => setTab('track')}
                      className="min-h-[44px] px-3.5 rounded-xl bg-[#E6F4F3] text-[#0F766E] hover:bg-teal-100 text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      Track visit ({activeBooking.id})
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs font-semibold text-[#0F766E]">
                  <button
                    type="button"
                    onClick={() => {
                      setCareHubSubTab('calculator');
                      setTab('hospitals');
                    }}
                    className="min-h-[36px] hover:underline whitespace-nowrap"
                  >
                    Cost &amp; 10 km Calculator
                  </button>
                  <a
                    href="/manitha-neeyam-user-guide.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[36px] inline-flex items-center hover:underline whitespace-nowrap"
                  >
                    User Guide (PDF)
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setCareHubSubTab('offers');
                      setTab('hospitals');
                    }}
                    className="min-h-[36px] hover:underline whitespace-nowrap"
                  >
                    Offers &amp; Plans
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCareHubSubTab('patterns');
                      setTab('hospitals');
                    }}
                    className="min-h-[36px] hover:underline whitespace-nowrap"
                  >
                    Disease Trends (Top 30)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCareHubSubTab('anatomy');
                      setTab('hospitals');
                    }}
                    className="min-h-[36px] hover:underline whitespace-nowrap"
                  >
                    Anatomy &amp; Physiology
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCareHubSubTab('library');
                      setTab('hospitals');
                    }}
                    className="min-h-[36px] hover:underline whitespace-nowrap"
                  >
                    Books &amp; PhD Hub
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCareHubSubTab('ayush');
                      setTab('hospitals');
                    }}
                    className="min-h-[36px] hover:underline whitespace-nowrap"
                  >
                    AYUSH Care
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSupportSubTab('reviews');
                      setCareHubSubTab('support');
                      setTab('hospitals');
                    }}
                    className="min-h-[36px] hover:underline whitespace-nowrap"
                  >
                    Reviews &amp; Mail Admin
                  </button>
                </div>
              </div>
              <div className="lg:col-span-5">
                <div className="rounded-2xl overflow-hidden border border-[#DAE6E6] bg-[#F6FAFA] aspect-[16/10]">
                  <img
                    src={heroCareImg}
                    alt="Verified Manitha Neeyam hospital companion assisting an elderly parent calmly inside a modern hospital corridor"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* 10-Minute Periodic Data Freshness Bar */}
            <DataFreshnessBar
              onOpenSyncCenter={() => {
                setCareHubSubTab('updates');
                setTab('hospitals');
              }}
            />

            {/* Interactive Story Reel Slideshow (above Thirukkural banner) */}
            <HomepageStoryReel
              onNavigate={(careSubTab, supTab) => {
                if (supTab) setSupportSubTab(supTab);
                setCareHubSubTab(careSubTab);
                setTab('hospitals');
              }}
              onStartBooking={() => {
                document.getElementById('booking-panel-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
            />

            {/* Running 3-Language Thirukkural Inspiration Slider (Helping Buddy for Patients) */}
            <ThirukkuralBanner />

            <PersonaJourneyBar
              onNavigate={(target) => {
                if (target.careSubTab) setCareHubSubTab(target.careSubTab);
                setTab(target.tab);
              }}
            />

            {/* 2-Column Split on Desktop (Map + Facilities Left, Booking Sheet Right), Stacked Mobile-First */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-6 xl:col-span-7 flex flex-col gap-5">
                <CityMap
                  companions={companions}
                  hospitals={HOSPITALS}
                  selectedCompanionId={draft.companionId}
                  selectedHospitalName={draft.hospitalName}
                  pickupLabel={draft.pickupAddress}
                  onSelectCompanion={(c) => {
                    setDraft((prev) => ({ ...prev, companionId: c.id }));
                    notify(`Selected ${c.name} (${c.etaMinutes} min away).`);
                  }}
                  onSelectHospital={(h) => {
                    setDraft((prev) => ({ ...prev, hospitalName: h.name }));
                  }}
                  onUseCurrentLocation={handleUseCurrentLocation}
                />

                {/* Supportive Facilities Overview (balances left column with booking sheet) */}
                <div className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="font-display text-base font-bold text-[#0F2429]">
                        Coverage Across {HOSPITALS.length} Chennai Hospitals
                      </h2>
                      <p className="text-xs text-[#4A6066] mt-0.5">
                        Private multi-specialty, government medical colleges, specialty institutes &amp; trusts.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTab('hospitals')}
                      className="min-h-[38px] px-3.5 rounded-xl bg-[#E6F4F3] text-[#0F766E] hover:bg-teal-100 text-xs font-semibold whitespace-nowrap shrink-0"
                    >
                      Explore All
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {SUPPORTIVE_FACILITIES.slice(0, 6).map((fac) => (
                      <div
                        key={fac.id}
                        className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3"
                      >
                        <div className="text-xs font-semibold text-[#0F2429]">{fac.title}</div>
                        <p className="text-[11px] text-[#4A6066] mt-0.5 leading-relaxed">
                          {fac.summary}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-[#EEF4F4] flex items-center justify-between gap-2 text-xs text-[#4A6066] flex-wrap">
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setCareHubSubTab('shop');
                          setTab('hospitals');
                        }}
                        className="text-[#0F766E] font-bold hover:underline"
                      >
                        Symptoms &amp; Med Shop
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCareHubSubTab('patterns');
                          setTab('hospitals');
                        }}
                        className="text-[#0F766E] font-bold hover:underline"
                      >
                        Disease Patterns (Top 30)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCareHubSubTab('library');
                          setTab('hospitals');
                        }}
                        className="text-[#0F766E] font-bold hover:underline"
                      >
                        Study &amp; PhD Theses
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCareHubSubTab('ayush');
                          setTab('hospitals');
                        }}
                        className="text-[#0F766E] font-bold hover:underline"
                      >
                        AYUSH &amp; Siddha / Ayurveda
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCareHubSubTab('anatomy');
                          setTab('hospitals');
                        }}
                        className="text-[#0F766E] font-bold hover:underline"
                      >
                        Body Anatomy Map
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCareHubSubTab('offers');
                          setTab('hospitals');
                        }}
                        className="text-amber-800 font-semibold hover:underline"
                      >
                        Offers &amp; Coupons
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCareHubSubTab('updates');
                          setTab('hospitals');
                        }}
                        className="text-[#0F766E] font-medium hover:underline"
                      >
                        Data Updates (10-min)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCareHubSubTab('guide');
                          setTab('hospitals');
                        }}
                        className="text-[#0F766E] font-semibold hover:underline"
                      >
                        How Hospitals Work
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCareHubSubTab('camps');
                          setTab('hospitals');
                        }}
                        className="text-[#0F766E] font-medium hover:underline"
                      >
                        Free Camps
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCareHubSubTab('insurers');
                          setTab('hospitals');
                        }}
                        className="text-[#0F766E] font-medium hover:underline"
                      >
                        Top 20 Insurers
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCareHubSubTab('schemes');
                          setTab('hospitals');
                        }}
                        className="text-[#0F766E] font-medium hover:underline"
                      >
                        Govt Schemes
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCareHubSubTab('ambulances');
                          setTab('hospitals');
                        }}
                        className="text-[#DC2626] font-medium hover:underline"
                      >
                        TN Ambulances
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCareHubSubTab('diet');
                          setTab('hospitals');
                        }}
                        className="text-[#0F766E] font-medium hover:underline"
                      >
                        Diet Advisor
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCareHubSubTab('wellness');
                          setTab('hospitals');
                        }}
                        className="text-[#0F766E] font-medium hover:underline"
                      >
                        BMI &amp; Vaccines
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCareHubSubTab('departments');
                          setTab('hospitals');
                        }}
                        className="text-[#0F766E] font-medium hover:underline"
                      >
                        Dept Mind Map
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCareHubSubTab('support');
                          setTab('hospitals');
                        }}
                        className="text-[#0F766E] font-medium hover:underline"
                      >
                        FAQs, Queries &amp; Support
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCareHubSubTab('chat');
                          setTab('hospitals');
                        }}
                        className="text-[#0F766E] font-medium hover:underline"
                      >
                        AI Physio Chat
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCareHubSubTab('offers');
                          setTab('hospitals');
                        }}
                        className="text-[#0F766E] font-medium hover:underline"
                      >
                        Offers &amp; Plans
                      </button>
                    </div>
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => setTab('companion')}
                        className="text-[#0F766E] font-medium hover:underline"
                      >
                        Companion App
                      </button>
                      <button
                        type="button"
                        onClick={() => setTab('admin')}
                        className="inline-flex items-center gap-1 text-[#0F766E] font-medium hover:underline"
                      >
                        <ShieldAlert className="w-3.5 h-3.5" />
                        Safety Desk
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div id="booking-panel-section" className="lg:col-span-6 xl:col-span-5">
                <BookingPanel
                  draft={draft}
                  companions={companions}
                  onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
                  onSubmit={handleCreateBooking}
                  onBrowseHospitals={() => setTab('hospitals')}
                  onOpenSevaVolunteers={() => {
                    setCareHubSubTab('seva');
                    setTab('hospitals');
                  }}
                  isSubmitting={isSubmitting}
                  isSignedIn={Boolean(user)}
                />
              </div>
            </div>
          </div>
        )}

        {tab === 'hospitals' && (
          <CareHubView
            subTab={careHubSubTab}
            supportSubTab={supportSubTab}
            decodeSubTab={decodeSubTab}
            onChangeSubTab={setCareHubSubTab}
            onBookHospital={(hospital) => {
              setDraft((prev) => ({ ...prev, hospitalName: hospital.name }));
              setTab('book');
              notify(`Selected ${hospital.name}. Choose your shift and companion.`);
            }}
            onRequestFacility={(addonId) => {
              if (addonId) {
                setDraft((prev) => ({
                  ...prev,
                  addons: prev.addons.includes(addonId) ? prev.addons : [...prev.addons, addonId],
                }));
              }
              setTab('book');
              notify('Facility support selected. Finish your booking below.');
            }}
            onBookDepartmentSupport={(serviceType, addons, hospitalName) => {
              setDraft((prev) => ({
                ...prev,
                serviceType,
                hospitalName: hospitalName || prev.hospitalName,
                addons: Array.from(new Set([...prev.addons, ...addons])),
              }));
              setTab('book');
              notify('Department support & recommended add-ons applied.');
            }}
            onBookPhysioHome={() => {
              setDraft((prev) => ({ ...prev, serviceType: 'home_care' }));
              setTab('book');
              notify('Home care & physiotherapy support selected.');
            }}
            onRequestFreeSeva={(volunteerName) => {
              setDraft((prev) => ({
                ...prev,
                sevaFreeWaiver: true,
                notes: volunteerName
                  ? `[100% FREE SEVA VOLUNTEER REQUEST: ${volunteerName}] ${prev.notes.replace(/\[100% FREE SEVA.*?\]\s*/g, '')}`.trim()
                  : prev.notes,
              }));
              setTab('book');
              notify(
                volunteerName
                  ? `100% Free Seva Support (₹0) enabled — requested volunteer ${volunteerName}.`
                  : '100% Free Seva Support (₹0) enabled — fee completely waived.',
              );
            }}
            onOpenRecoveryTracker={() => setTab('recovery')}
            onNavigateApp={(nextTab) => setTab(nextTab)}
            onNotify={notify}
          />
        )}

        {tab === 'recovery' && (
          <div className="space-y-4">
            <WorkflowStepper
              title="Recovery & Claims Start-to-End Flow"
              activeStepNumber={2}
              steps={[
                { id: 'r1', step: 1, label: 'Onboard / Sync', hint: 'Protocol or UHID' },
                { id: 'r2', step: 2, label: 'Daily Checklist', hint: 'Meds & care' },
                { id: 'r3', step: 3, label: 'Symptom Check-In', hint: 'Red-flag triage' },
                { id: 'r4', step: 4, label: 'Claims & Queries', hint: 'NHCX & receipts' },
                { id: 'r5', step: 5, label: 'Buy Meds & Follow-Up', hint: 'Generic savings', onClick: () => { setCareHubSubTab('shop'); setTab('hospitals'); } },
              ]}
            />
            <RecoveryHub
            abhaNumberDefault={abhaIdentity.abhaNumber}
            patientNameDefault={profile.displayName || user?.displayName || 'Patient'}
            isSignedIn={Boolean(user)}
            onOpenHospitalGuide={() => {
              setCareHubSubTab('guide');
              setTab('hospitals');
            }}
            onSyncCaseRemote={async (c: PatientRecoveryCase) => {
              if (!user) return;
              try {
                await setDoc(doc(db, `users/${user.uid}/recoveryCases`, c.id), {
                  ownerId: user.uid,
                  patientName: c.patientName.slice(0, 80),
                  protocolId: c.protocolId.slice(0, 64),
                  diagnosisText: c.diagnosisText.slice(0, 160),
                  hospitalName: c.hospitalName.slice(0, 120),
                  uhid: c.uhid.slice(0, 40),
                  abhaNumber: c.abhaNumber.slice(0, 40),
                  status: c.status,
                  nextFollowupDate: c.nextFollowupDate.slice(0, 20),
                  createdAt: serverTimestamp(),
                  updatedAt: serverTimestamp(),
                });
              } catch (err) {
                console.warn('Recovery case remote sync skipped:', err);
              }
            }}
            onSyncClaimRemote={async (cl: InsuranceClaim) => {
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
            }}
            onBookTeleconsult={() => {
              setDraft((prev) => ({ ...prev, serviceType: 'urgent_assist' }));
              setTab('book');
              notify('Urgent teleconsult / companion request opened.');
            }}
            onFindEr={() => {
              setTab('hospitals');
              notify('Browse nearest Chennai emergency-ready hospitals.');
            }}
            onNotify={notify}
          />
          </div>
        )}

        {tab === 'records' && (
          <div className="space-y-4">
            <WorkflowStepper
              title="ABHA, Health Records & Insurance KYC Flow"
              activeStepNumber={1}
              steps={[
                { id: 'k1', step: 1, label: 'Link ABHA ID', hint: '14-digit format' },
                { id: 'k2', step: 2, label: 'Upload Reports', hint: 'Lab / discharge' },
                { id: 'k3', step: 3, label: 'Save Policy KYC', hint: 'Auto-fill claims' },
                { id: 'k4', step: 4, label: 'Decode Insurer', hint: 'Room-rent rules', onClick: () => { setCareHubSubTab('insurers'); setTab('hospitals'); } },
                { id: 'k5', step: 5, label: 'File Pre-Auth', hint: 'Recovery desk', onClick: () => setTab('recovery') },
              ]}
            />
            <AbhaRecordsView
              abha={abhaIdentity}
              records={healthRecords}
              insuranceKyc={insuranceKyc}
              patientName={profile.displayName || user?.displayName || 'Patient'}
              isSignedIn={Boolean(user)}
              onSaveAbha={handleSaveAbha}
              onAddRecord={handleAddHealthRecord}
              onToggleRecordConsent={handleToggleRecordConsent}
              onDeleteRecord={handleDeleteHealthRecord}
              onSaveInsuranceKyc={handleSaveInsuranceKyc}
              onNotify={notify}
            />
          </div>
        )}

        {tab === 'track' && (
          <div className="space-y-4">
            {!activeBooking ? (
              <div className="bg-white border border-[#DAE6E6] rounded-2xl p-10 text-center space-y-3">
                <ClipboardList className="w-9 h-9 text-[#0F766E] mx-auto" />
                <h2 className="font-display text-lg font-bold text-[#0F2429]">
                  No active visit to track
                </h2>
                <p className="text-sm text-[#4A6066]">
                  Book a hospital attender or health companion to view live GPS ETA, OTP pins, checklist updates, and chat.
                </p>
                <button
                  type="button"
                  onClick={() => setTab('book')}
                  className="min-h-[44px] px-5 rounded-xl bg-[#0F766E] text-white text-sm font-semibold"
                >
                  Book a Companion
                </button>
              </div>
            ) : (
              <LiveTrackingView
                booking={activeBooking}
                companions={companions}
                messages={currentMessages}
                onSendMessage={handleSendMessage}
                onTriggerSos={handleTriggerSos}
                onAdvanceStatus={handleAdvanceStatus}
                onPayAndRate={handlePayAndRate}
                onCancelBooking={(b) => handleAdvanceStatus(b, 'cancelled')}
                onNewBookingClick={() => setTab('book')}
                onCopyShareLink={handleCopyShareLink}
              />
            )}
          </div>
        )}

        {tab === 'companion' && (
          <div className="space-y-4">
            <WorkflowStepper
              title="Attender Shift Start-to-End Flow"
              activeStepNumber={companionOnline ? 2 : 1}
              steps={[
                { id: 'c1', step: 1, label: 'Go Online', hint: 'Ready for visits' },
                { id: 'c2', step: 2, label: 'Accept Request', hint: 'Hospital details' },
                { id: 'c3', step: 3, label: 'Verify Start OTP', hint: 'Confirm arrival' },
                { id: 'c4', step: 4, label: 'Complete Milestones', hint: 'Queue, labs, TPA' },
                { id: 'c5', step: 5, label: 'End OTP & Care Log', hint: 'Close visit' },
              ]}
            />
            <CompanionDashboard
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
              onVerifyStartOtp={handleVerifyStartOtp}
              onVerifyEndOtp={handleVerifyEndOtp}
              onToggleMilestone={handleToggleMilestone}
              onSaveCareLog={handleSaveCareLog}
              onSendMessage={handleSendMessage}
            />
          </div>
        )}

        {tab === 'admin' && (
          <div className="space-y-4">
            <WorkflowStepper
              title="Admin Safety & Governance Start-to-End Flow"
              activeStepNumber={1}
              steps={[
                { id: 'a1', step: 1, label: 'Review SOS Queue', hint: 'Active alerts' },
                { id: 'a2', step: 2, label: 'Verify Attender KYC', hint: 'ID & checks' },
                { id: 'a3', step: 3, label: 'Seed / Assign Pool', hint: 'Chennai coverage' },
                { id: 'a4', step: 4, label: 'Protocol CMS', hint: 'Draft → Publish', onClick: () => setTab('recovery') },
                { id: 'a5', step: 5, label: 'DPDP Audit Export', hint: '1-yr retention', onClick: () => setTab('recovery') },
              ]}
            />
            <AdminSafetyDesk
              isAdmin={isAdmin || !user}
              isSignedIn={Boolean(user)}
              companions={companions}
              bookings={bookings}
              sosAlerts={sosAlerts}
              onToggleKyc={handleToggleKyc}
              onUpdateSosStatus={handleUpdateSosStatus}
              onSeedCompanions={handleSeedCompanions}
              seeding={seeding}
            />
          </div>
        )}

        {tab === 'profile' && (
          <div className="space-y-4">
            <WorkflowStepper
              title="Profile, Safety & DPDP Setup Flow"
              activeStepNumber={1}
              steps={[
                { id: 'p1', step: 1, label: 'Identity & ABHA', hint: 'Name, lang, ID' },
                { id: 'p2', step: 2, label: 'Medical Safety', hint: 'Allergies & blood' },
                { id: 'p3', step: 3, label: 'Emergency & Policy', hint: 'SOS & insurer' },
                { id: 'p4', step: 4, label: 'DPDP Consents', hint: 'Unticked defaults' },
                { id: 'p5', step: 5, label: 'Save & Export', hint: 'JSON backup' },
              ]}
            />
            <ProfileView
              profile={profile}
              bookings={bookings}
              userEmail={user?.email}
              isSignedIn={Boolean(user)}
              abha={abhaIdentity}
              insuranceKyc={insuranceKyc}
              onSaveProfile={handleSaveProfile}
              onSaveAbha={handleSaveAbha}
              onSaveInsuranceKyc={handleSaveInsuranceKyc}
              onOpenBooking={(b) => {
                setSelectedBookingId(b.id);
                setTab('track');
              }}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
              onOpenPortal={(portal) => setTab(portal)}
              onNotify={notify}
            />
          </div>
        )}
      </main>

      {/* Enterprise Corporate Footer with Mobile App Links, Camps Newsletter & Mail Admin */}
      <CorporateFooter
        onNavigate={(careSubTab, supTab) => {
          if (supTab) setSupportSubTab(supTab);
          setCareHubSubTab(careSubTab);
          setTab('hospitals');
        }}
        onNotify={notify}
      />

      {/* Mobile Bottom Navigation Bar (5 thumb-friendly tabs, compact <= 15% cap with top bar) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#DAE6E6] pb-safe"
      >
        <div className="grid grid-cols-5 h-16 items-center">
          {([
            ['book', t('m_book'), Home],
            ['hospitals', t('m_hospitals'), Building2],
            ['recovery', t('m_recovery'), HeartPulse],
            ['records', t('m_abha'), FileScan],
            ['profile', t('m_profile'), UserCircle],
          ] as const).map(([key, label, Icon]) => {
            const active = tab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                  active ? 'text-[#0F766E]' : 'text-[#4A6066]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Desktop Floating Quick Access Dock */}
      <FloatingQuickDock
        onNavigate={(careSubTab, supTab) => {
          if (supTab) setSupportSubTab(supTab);
          setCareHubSubTab(careSubTab);
          setTab('hospitals');
        }}
      />

      {/* Always-On Floating Trilingual Seva Buddy Bot */}
      <SevaBuddyBot
        onNavigate={(nextTab, careSubTab) => {
          if (careSubTab) setCareHubSubTab(careSubTab);
          setTab(nextTab);
        }}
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
