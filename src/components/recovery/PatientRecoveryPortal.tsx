import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  Download,
  ExternalLink,
  FileText,
  FileUp,
  MessageSquare,
  Phone,
  Plus,
  Printer,
  QrCode,
  Receipt,
  Send,
  ShieldCheck,
  Thermometer,
  Upload,
  UserPlus,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { QrPassModal } from '../shared/QrPassModal';
import { I18N_LABELS } from '../../data/recoveryProtocols';
import {
  computePayCounterNow,
  detectDuplicateExpense,
  evaluateRedFlags,
  exportExpensesCsv,
  formatDateIST,
  formatElapsedRecovery,
  formatINRPaise,
  formatINRSimple,
  formatTimeIST,
  fromPaise,
  getSlaStatus,
  sanitizeExternalUrl,
  stripImageExifAndValidate,
  toPaise,
} from '../../lib/recoveryEngine';
import type {
  BleedingStatus,
  CareMessage,
  ClinicalProtocol,
  DailyTaskLog,
  InsuranceClaim,
  MilestoneCategory,
  OutOfPocketExpense,
  PatientRecoveryCase,
  PreferredLang,
  RecoveryRole,
  SwellingStatus,
  SymptomLog,
} from '../../types';

export type PatientSubView = 'today' | 'checkin' | 'claims' | 'messages' | 'library' | 'caregiver' | 'onboarding';

interface PatientRecoveryPortalProps {
  role: RecoveryRole;
  lang: PreferredLang;
  onChangeLang: (lang: PreferredLang) => void;
  protocols: ClinicalProtocol[];
  cases: PatientRecoveryCase[];
  activeCase: PatientRecoveryCase | null;
  onSelectCase: (caseId: string) => void;
  taskLogs: DailyTaskLog[];
  symptomLogs: SymptomLog[];
  messages: CareMessage[];
  claims: InsuranceClaim[];
  expenses: OutOfPocketExpense[];
  onToggleTask: (caseId: string, taskKey: string, logDate: string) => void;
  onSubmitSymptom: (log: Omit<SymptomLog, 'id' | 'triggeredRedFlag' | 'redFlagSummary'>) => void;
  onSendMessage: (caseId: string, body: string, attachmentName?: string) => void;
  onCreateCase: (newCase: Omit<PatientRecoveryCase, 'id' | 'updatedAtMs'>) => void;
  onInviteCaregiver: (caseId: string, name: string, contact: string, permissions: 'read_only' | 'read_and_reminders') => void;
  onRevokeCaregiver: (caseId: string, caregiverId: string) => void;
  onRespondClaimQuery: (claimId: string, queryId: string, responseText: string, fileName: string) => void;
  onAddExpense: (expense: Omit<OutOfPocketExpense, 'id'>) => void;
  onUpdateExpense: (expense: OutOfPocketExpense) => void;
  onDeleteExpense: (expenseId: string) => void;
  onNotify: (msg: string, tone?: 'ok' | 'alert') => void;
  abhaNumberDefault: string;
  patientNameDefault: string;
  onBookTeleconsult: () => void;
  onFindEr: () => void;
  initialSubView?: PatientSubView;
  onSubViewChange?: (sub: PatientSubView) => void;
}

const CATEGORY_LABEL: Record<MilestoneCategory, string> = {
  medication: 'Medications',
  wound_hygiene: 'Wound & Hygiene Care',
  diet: 'Diet & Hydration',
  mobility: 'Mobility & Activity Restrictions',
  comfort: 'Comfort & Clothing Tips',
  followup_lab: 'Follow-Up & Labs',
};

const CLAIM_STEPS = [
  { id: 'preauth_submitted', label: 'Pre-Auth Submitted' },
  { id: 'query_raised', label: 'Query Raised' },
  { id: 'approved', label: 'Approved' },
  { id: 'discharge_filed', label: 'Discharge Filed' },
  { id: 'settled', label: 'Final Settlement' },
];

function claimStepIndex(status: InsuranceClaim['claimStatus']): number {
  switch (status) {
    case 'preauth_submitted':
      return 0;
    case 'query_raised':
      return 1;
    case 'approved':
    case 'partial_approved':
      return 2;
    case 'discharge_filed':
      return 3;
    case 'settled':
      return 4;
    case 'rejected':
      return 2;
    default:
      return 0;
  }
}

export function PatientRecoveryPortal({
  role,
  lang,
  onChangeLang,
  protocols,
  cases,
  activeCase,
  onSelectCase,
  taskLogs,
  symptomLogs,
  messages,
  claims,
  expenses,
  onToggleTask,
  onSubmitSymptom,
  onSendMessage,
  onCreateCase,
  onInviteCaregiver,
  onRevokeCaregiver,
  onRespondClaimQuery,
  onAddExpense,
  onUpdateExpense,
  onDeleteExpense,
  onNotify,
  abhaNumberDefault,
  patientNameDefault,
  onBookTeleconsult,
  onFindEr,
  initialSubView,
  onSubViewChange,
}: PatientRecoveryPortalProps) {
  const t = I18N_LABELS[lang];
  const isCaregiver = role === 'caregiver';
  const publishedProtocols = useMemo(
    () => protocols.filter((p) => p.reviewStatus === 'published'),
    [protocols],
  );
  const protocol = useMemo(
    () => protocols.find((p) => p.id === activeCase?.protocolId) || publishedProtocols[0] || protocols[0],
    [protocols, activeCase, publishedProtocols],
  );

  const [subView, setSubView] = useState<PatientSubView>(
    initialSubView || (activeCase ? 'today' : 'onboarding'),
  );

  useEffect(() => {
    if (initialSubView) {
      setSubView(initialSubView);
    }
  }, [initialSubView]);

  const selectSubView = (next: PatientSubView) => {
    setSubView(next);
    onSubViewChange?.(next);
  };
  const elapsed = useMemo(
    () => (activeCase ? formatElapsedRecovery(activeCase.procedureTimestampMs) : { dayNumber: 0, hoursElapsed: 0, label: 'Day 0' }),
    [activeCase],
  );
  const [selectedDay, setSelectedDay] = useState<number>(elapsed.dayNumber);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    medication: true,
    wound_hygiene: true,
    diet: false,
    mobility: false,
    comfort: false,
    followup_lab: false,
  });

  // Check-in form state
  const [tempUnit, setTempUnit] = useState<'F' | 'C'>('F');
  const [painScore, setPainScore] = useState(3);
  const [tempInput, setTempInput] = useState('98.6');
  const [swelling, setSwelling] = useState<SwellingStatus>('mild');
  const [bleeding, setBleeding] = useState<BleedingStatus>('none');
  const [bpSys, setBpSys] = useState('');
  const [bpDia, setBpDia] = useState('');
  const [bloodSugar, setBloodSugar] = useState('');
  const [checkNotes, setCheckNotes] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [photoLabel, setPhotoLabel] = useState<string | undefined>(undefined);
  const photoRef = useRef<HTMLInputElement>(null);

  // Care Team chat
  const [chatBody, setChatBody] = useState('');

  // Caregiver invite form
  const [cgName, setCgName] = useState('');
  const [cgContact, setCgContact] = useState('');
  const [cgPerm, setCgPerm] = useState<'read_only' | 'read_and_reminders'>('read_and_reminders');

  // Claim query reply state
  const [queryReply, setQueryReply] = useState<Record<string, string>>({});
  const [queryFile, setQueryFile] = useState<Record<string, string>>({});
  const [expandedClaimId, setExpandedClaimId] = useState<string | null>(null);

  // Expense form state
  const [expVendor, setExpVendor] = useState('');
  const [expCat, setExpCat] = useState<OutOfPocketExpense['category']>('pharmacy');
  const [expAmount, setExpAmount] = useState('');
  const [expReceipt, setExpReceipt] = useState('');
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
  const [showPrintSummary, setShowPrintSummary] = useState(false);
  const [showErCard, setShowErCard] = useState(false);
  const [showErQr, setShowErQr] = useState(false);
  const [speakingEr, setSpeakingEr] = useState(false);

  useEffect(() => {
    if (!showPrintSummary && !showErCard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowPrintSummary(false);
        if (showErCard && typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
        setSpeakingEr(false);
        setShowErCard(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showPrintSummary, showErCard]);

  // Onboarding state
  const [onboardTab, setOnboardTab] = useState<'manual' | 'uhid' | 'upload'>('manual');
  const [authMode, setAuthMode] = useState<'otp' | 'abha'>('abha');
  const [authInput, setAuthInput] = useState(abhaNumberDefault || '91-4821-7745-0192');
  const [uhidCode, setUhidCode] = useState('APL-CH-889241');
  const [selProtocolId, setSelProtocolId] = useState(publishedProtocols[0]?.id || protocols[0]?.id || '');
  const [selSubtype, setSelSubtype] = useState('');
  const [procDateTime, setProcDateTime] = useState(new Date(Date.now() - 2 * 3600 * 1000).toISOString().slice(0, 16));
  const [obDiagnosis, setObDiagnosis] = useState('');
  const [obHospital, setObHospital] = useState('Apollo Hospitals, Greams Road');
  const [obFollowup, setObFollowup] = useState(new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
  const [obFileName, setObFileName] = useState('');
  const [scanning, setScanning] = useState(false);

  const activeCaseLogs = useMemo(
    () => taskLogs.filter((l) => l.caseId === activeCase?.id),
    [taskLogs, activeCase],
  );
  const activeSymptoms = useMemo(
    () => symptomLogs.filter((s) => s.caseId === activeCase?.id).sort((a, b) => b.loggedAtMs - a.loggedAtMs),
    [symptomLogs, activeCase],
  );
  const activeMessages = useMemo(
    () => messages.filter((m) => m.caseId === activeCase?.id).sort((a, b) => a.createdAtMs - b.createdAtMs),
    [messages, activeCase],
  );
  const activeClaims = useMemo(
    () => claims.filter((c) => c.caseId === activeCase?.id),
    [claims, activeCase],
  );
  const activeExpenses = useMemo(
    () => expenses.filter((e) => e.caseId === activeCase?.id),
    [expenses, activeCase],
  );

  const latestRedFlag = activeCase?.status === 'escalated' ? activeSymptoms.find((s) => s.triggeredRedFlag) : undefined;
  const logDateKey = useMemo(() => {
    if (!activeCase) return formatDateIST(Date.now());
    return formatDateIST(activeCase.procedureTimestampMs + selectedDay * 86400000);
  }, [activeCase, selectedDay]);

  const milestonesForDay = useMemo(() => {
    if (!protocol) return [];
    return protocol.milestones.filter(
      (m) => selectedDay >= m.dayOffsetStart && selectedDay <= m.dayOffsetEnd,
    );
  }, [protocol, selectedDay]);

  const medsForDay = useMemo(() => {
    if (!activeCase) return [];
    return activeCase.medications.filter((m) => selectedDay >= m.startDay && selectedDay <= m.endDay);
  }, [activeCase, selectedDay]);

  const totalTasksToday = milestonesForDay.length + medsForDay.length;
  const completedTasksToday = useMemo(() => {
    let done = 0;
    for (const m of milestonesForDay) {
      if (activeCaseLogs.some((l) => l.taskKey === `milestone:${m.id}` && l.logDate === logDateKey && l.completed)) {
        done += 1;
      }
    }
    for (const med of medsForDay) {
      if (activeCaseLogs.some((l) => l.taskKey === `med:${med.id}` && l.logDate === logDateKey && l.completed)) {
        done += 1;
      }
    }
    return done;
  }, [milestonesForDay, medsForDay, activeCaseLogs, logDateKey]);

  const adherencePct = totalTasksToday > 0 ? Math.round((completedTasksToday / totalTasksToday) * 100) : 100;

  const isTaskDone = (taskKey: string) =>
    activeCaseLogs.some((l) => l.taskKey === taskKey && l.logDate === logDateKey && l.completed);

  const dayTabs = useMemo(() => {
    const maxDays = Math.min(protocol?.recoveryDurationDays || 14, 42);
    const points = [0, 1, 2, 3, 5, 7, 10, 14, 21, 28, 35, 42].filter((d) => d <= maxDays);
    if (!points.includes(elapsed.dayNumber) && elapsed.dayNumber <= maxDays) {
      points.push(elapsed.dayNumber);
      points.sort((a, b) => a - b);
    }
    return points;
  }, [protocol, elapsed.dayNumber]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await stripImageExifAndValidate(file, 4 * 1024 * 1024);
      if (!res.ok) {
        onNotify(res.error, 'alert');
        return;
      }
      setPhotoDataUrl(res.dataUrl);
      setPhotoLabel(file.name);
      onNotify('Private wound photo attached with GPS/EXIF metadata stripped.');
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Keep check-in photos under 4 MB (JPG, PNG, WebP).',
        'alert',
      );
    }
  };

  const handleCheckInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCase || isCaregiver) return;
    const rawNum = Number(tempInput);
    const temperatureF = Number.isFinite(rawNum)
      ? tempUnit === 'C'
        ? (rawNum * 9) / 5 + 32
        : rawNum
      : 98.6;

    const previewEval = evaluateRedFlags(
      {
        painScore,
        temperatureF,
        swellingStatus: swelling,
        bleedingOrOozing: bleeding,
        bloodSugar: bloodSugar ? Number(bloodSugar) : undefined,
      },
      protocol,
    );

    onSubmitSymptom({
      caseId: activeCase.id,
      loggedAtMs: Date.now(),
      painScore,
      temperatureF: Math.round(temperatureF * 10) / 10,
      swellingStatus: swelling,
      bleedingOrOozing: bleeding,
      bpSystolic: bpSys ? Number(bpSys) : undefined,
      bpDiastolic: bpDia ? Number(bpDia) : undefined,
      bloodSugar: bloodSugar ? Number(bloodSugar) : undefined,
      notes: checkNotes.trim(),
      woundPhotoDataUrl: photoDataUrl,
      woundPhotoLabel: photoLabel,
    });

    setCheckNotes('');
    setPhotoDataUrl(undefined);
    setPhotoLabel(undefined);
    if (previewEval.triggered) {
      selectSubView('today');
    }
  };

  const handleDischargeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setObFileName(file.name);
    setScanning(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const dataUrl = String(reader.result || '');
          const base64Data = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
          const res = await fetch('/api/scan-discharge', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              mimeType: file.type || 'image/jpeg',
              base64Data,
              fileName: file.name,
            }),
          });
          if (res.ok) {
            const json = await res.json();
            const d = json.discharge;
            if (d) {
              const matchedProto = protocols.find((p) => p.slug === d.suggestedProtocolSlug);
              if (matchedProto) setSelProtocolId(matchedProto.id);
              if (d.diagnosisText) setObDiagnosis(d.diagnosisText);
              if (d.facilityName) setObHospital(d.facilityName);
              if (d.procedureSubtype) setSelSubtype(d.procedureSubtype);
              if (d.procedureDate) setProcDateTime(`${d.procedureDate}T09:00`);
              if (d.followUpDate) setObFollowup(d.followUpDate);
              onNotify('Discharge summary extracted. Review fields and start your plan.');
              return;
            }
          }
          onNotify('Auto-read unavailable; template fields prefilled for manual review.', 'alert');
          setObDiagnosis('Post-Discharge Recovery Plan');
        } catch {
          onNotify('Could not reach scanner; review and complete fields manually.', 'alert');
        } finally {
          setScanning(false);
        }
      };
      reader.readAsDataURL(file);
    } catch {
      setScanning(false);
    }
  };

  const handleCreateOnboardingCase = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenProto = publishedProtocols.find((p) => p.id === selProtocolId);
    if (!chosenProto) {
      onNotify('Only clinically reviewed and published protocols are available for patient onboarding.', 'alert');
      return;
    }
    const ts = new Date(procDateTime).getTime();
    if (!Number.isFinite(ts) || ts > Date.now() + 5 * 60 * 1000) {
      onNotify('Procedure or diagnosis date/time must be in the past or present (not a future date).', 'alert');
      return;
    }
    onCreateCase({
      ownerId: 'usr_patient',
      patientName: patientNameDefault || 'Aravindhan K.',
      patientPhone: '+91 98401 23456',
      abhaNumber: authMode === 'abha' ? authInput : abhaNumberDefault || '91-4821-7745-0192',
      hospitalId: 'org_apollo_greams',
      hospitalName: obHospital.trim() || 'Apollo Hospitals, Greams Road',
      doctorName: 'Treating Physician',
      protocolId: chosenProto.id,
      frozenProtocolVersion: chosenProto.version,
      uhid: onboardTab === 'uhid' ? uhidCode.trim() : `UHID-${String(Date.now()).slice(-6)}`,
      diagnosisText: obDiagnosis.trim() || chosenProto.title,
      procedureSubtype: selSubtype || chosenProto.subtypes[0] || '',
      procedureTimestampMs: Number.isFinite(ts) ? ts : Date.now(),
      dischargeSummaryName: obFileName || undefined,
      status: 'active',
      customInstructions: [
        'Follow your printed discharge prescription if doses differ from this template.',
      ],
      careTeamPhone: '+91 44 2829 3333',
      nextFollowupDate: obFollowup,
      medications: chosenProto.defaultMedications.map((m, idx) => ({
        id: `med_${Date.now()}_${idx}`,
        ...m,
      })),
      caregivers: [],
    });
    setSelectedDay(0);
    selectSubView('today');
  };

  const totalReimbursable = fromPaise(
    activeExpenses
      .filter((e) => e.eligibleForReimbursement)
      .reduce((acc, e) => acc + toPaise(e.amount), 0),
  );

  return (
    <div className="space-y-4">
      {/* Caregiver read-only banner */}
      {isCaregiver && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900 flex items-center gap-2.5">
          <Users className="w-4 h-4 shrink-0 text-amber-700" />
          <span>{t.readOnlyBanner}</span>
        </div>
      )}

      {/* Case switcher + Language switcher row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-[#DAE6E6] rounded-2xl p-3.5">
        <div className="flex items-center gap-2.5 flex-wrap">
          {cases.length > 0 && (
            <select
              aria-label="Select recovery case"
              value={activeCase?.id || ''}
              onChange={(e) => {
                onSelectCase(e.target.value);
                selectSubView('today');
              }}
              className="min-h-[40px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-semibold text-[#0F2429]"
            >
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.patientName} · {c.uhid}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={() => selectSubView('onboarding')}
            className="min-h-[40px] px-3 rounded-xl bg-[#E6F4F3] text-[#0F766E] hover:bg-teal-100 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            {t.onboarding}
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          {([
            ['en', 'English'],
            ['ta', 'தமிழ்'],
            ['hi', 'हिन्दी'],
          ] as const).map(([code, label]) => (
            <button
              key={code}
              type="button"
              onClick={() => onChangeLang(code)}
              className={`min-h-[44px] px-3 rounded-lg font-medium transition-colors ${
                lang === code
                  ? 'bg-[#0F766E] text-white'
                  : 'bg-[#F6FAFA] text-[#4A6066] hover:bg-[#EEF4F4]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Persistent Active Patient Name Banner (AT-002: prevents wrong-patient logging) */}
      {activeCase && (
        <div
          role="region"
          aria-label="Active patient context"
          className="rounded-xl bg-[#0F2429] text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <div className="min-w-0">
            <span className="text-teal-200 font-medium">{t.caringFor}: </span>
            <strong className="font-display text-sm font-bold text-white">{activeCase.patientName}</strong>
            <span className="text-teal-100/80 ml-2 tabular-nums">
              · {activeCase.uhid} · {elapsed.label}
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              type="button"
              onClick={() => setShowErQr(true)}
              className="min-h-[44px] px-3.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <QrCode className="w-4 h-4 text-teal-200" />
              <span>ER QR</span>
            </button>
            <button
              type="button"
              onClick={() => setShowErCard(true)}
              className="min-h-[44px] px-3.5 rounded-lg bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Volume2 className="w-4 h-4" />
              <span>{t.erVoiceCard}</span>
            </button>
          </div>
        </div>
      )}

      {/* Sub-navigation bar (thumb-friendly scrollable) */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {([
          ['today', t.today, CheckCircle2],
          ['checkin', t.checkin, Activity],
          ['claims', t.claims, ShieldCheck],
          ['messages', t.careTeam, MessageSquare],
          ['library', t.library, BookOpen],
          ['caregiver', t.caregiver, Users],
        ] as const).map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => selectSubView(key)}
            className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border transition-colors ${
              subView === key
                ? 'bg-[#0F766E] text-white border-[#0F766E]'
                : 'bg-white text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* STICKY NON-DISMISSIBLE RED-FLAG ESCALATION BANNER (UI-056 & UI-414) */}
      {latestRedFlag && (
        <div
          role="alert"
          className="sticky top-[56px] sm:top-[64px] z-20 rounded-2xl bg-[#DC2626] text-white p-4 sm:p-5 space-y-3 shadow-lg border border-red-800"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <div className="font-display text-sm sm:text-base font-bold leading-snug break-words whitespace-normal">
                {t.redFlagTitle}
              </div>
              <p className="text-xs sm:text-sm text-red-50 mt-1 leading-relaxed break-words whitespace-normal">
                {lang === 'en'
                  ? `${latestRedFlag.redFlagSummary || t.redFlagDefault} Alert shared with care team at ${formatTimeIST(latestRedFlag.loggedAtMs)} IST.`
                  : `${t.redFlagDefault}${latestRedFlag.temperatureF >= 100.4 ? ` (${latestRedFlag.temperatureF}°F)` : ''} · ${formatTimeIST(latestRedFlag.loggedAtMs)} IST`}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href="tel:108"
              className="min-h-[44px] px-4 rounded-xl bg-white text-[#DC2626] text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Phone className="w-4 h-4" />
              {t.call108}
            </a>
            <a
              href={`tel:${activeCase?.careTeamPhone || '+914428293333'}`}
              className="min-h-[44px] px-4 rounded-xl bg-red-900 hover:bg-red-950 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Phone className="w-4 h-4" />
              {t.callSurgeon}
            </a>
            <button
              type="button"
              onClick={() => setShowErCard(true)}
              className="min-h-[44px] px-4 rounded-xl bg-red-800 hover:bg-red-900 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Volume2 className="w-4 h-4" />
              {t.erVoiceCard}
            </button>
            <button
              type="button"
              onClick={onBookTeleconsult}
              className="min-h-[44px] px-4 rounded-xl border border-red-200/80 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              {t.urgentTeleconsult}
            </button>
            <button
              type="button"
              onClick={onFindEr}
              className="min-h-[44px] px-4 rounded-xl border border-red-200/80 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              {t.nearestEr}
            </button>
          </div>
        </div>
      )}

      {/* VIEW: ONBOARDING & CASE SETUP */}
      {subView === 'onboarding' && (
        <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-5 max-w-3xl">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F2429]">
              Start a Recovery Plan
            </h2>
            <p className="text-xs text-[#4A6066] mt-0.5">
              Preview onboarding using ABHA or Mobile OTP format validation (no live government OTP gateway connected).
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#F6FAFA] border border-[#EEF4F4]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('abha');
                  setAuthInput(abhaNumberDefault || '91-4821-7745-0192');
                }}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold ${
                  authMode === 'abha' ? 'bg-[#0F766E] text-white' : 'bg-white border border-[#DAE6E6] text-[#4A6066]'
                }`}
              >
                ABHA Number
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('otp');
                  setAuthInput('+91 98401 23456');
                }}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold ${
                  authMode === 'otp' ? 'bg-[#0F766E] text-white' : 'bg-white border border-[#DAE6E6] text-[#4A6066]'
                }`}
              >
                Mobile OTP
              </button>
            </div>
            <input
              type="text"
              value={authInput}
              onChange={(e) => setAuthInput(e.target.value)}
              placeholder={authMode === 'abha' ? '91-XXXX-XXXX-XXXX' : '+91 98400 00000'}
              className="min-h-[40px] px-3 rounded-xl border border-[#DAE6E6] bg-white text-sm tabular-nums"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {([
              ['manual', 'Manual Protocol'],
              ['upload', 'Upload Summary'],
              ['uhid', 'Sync UHID'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setOnboardTab(key)}
                className={`min-h-[44px] px-2 rounded-xl text-xs font-semibold border transition-colors ${
                  onboardTab === key
                    ? 'bg-[#E6F4F3] text-[#0F766E] border-[#0F766E]'
                    : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={handleCreateOnboardingCase} className="space-y-4">
            {onboardTab === 'upload' && (
              <label className="block rounded-2xl border-2 border-dashed border-[#0F766E]/40 bg-[#E6F4F3]/30 p-5 text-center cursor-pointer hover:bg-[#E6F4F3]/50">
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={handleDischargeUpload}
                  className="hidden"
                />
                <FileUp className="w-7 h-7 text-[#0F766E] mx-auto mb-1.5" />
                <div className="text-sm font-semibold text-[#0F2429]">
                  {scanning ? 'Extracting discharge details...' : obFileName || 'Drop PDF or photo of Discharge Summary'}
                </div>
                <p className="text-xs text-[#4A6066] mt-0.5">
                  Reads diagnosis, procedure date, hospital, and follow-up date into the confirmation form below.
                </p>
              </label>
            )}

            {onboardTab === 'uhid' && (
              <div>
                <label className="block text-xs font-medium text-[#4A6066] mb-1">
                  Hospital UHID / Case Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={uhidCode}
                    onChange={(e) => setUhidCode(e.target.value)}
                    className="flex-1 min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setObHospital('Apollo Hospitals, Greams Road');
                      setObDiagnosis('Phimosis — Post ZSR Stapler Circumcision');
                      setSelProtocolId('proto_circumcision');
                      setSelSubtype('ZSR Stapler');
                      onNotify('Matched hospital discharge summary template for UHID.');
                    }}
                    className="min-h-[44px] px-4 rounded-xl bg-[#0F2429] text-white text-xs font-semibold"
                  >
                    Fetch
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-[#4A6066] mb-1">Condition / Protocol</label>
                <select
                  value={selProtocolId}
                  onChange={(e) => {
                    setSelProtocolId(e.target.value);
                    const p = protocols.find((item) => item.id === e.target.value);
                    setSelSubtype(p?.subtypes[0] || '');
                  }}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                >
                  {publishedProtocols.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.icd10Code})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A6066] mb-1">Procedure Subtype</label>
                <select
                  value={selSubtype}
                  onChange={(e) => setSelSubtype(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                >
                  {(protocols.find((p) => p.id === selProtocolId)?.subtypes || ['Standard']).map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A6066] mb-1">Procedure / Diagnosis Date &amp; Time</label>
                <input
                  type="datetime-local"
                  value={procDateTime}
                  onChange={(e) => setProcDateTime(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A6066] mb-1">Next Follow-Up Date</label>
                <input
                  type="date"
                  value={obFollowup}
                  onChange={(e) => setObFollowup(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A6066] mb-1">Hospital / Clinic</label>
                <input
                  type="text"
                  value={obHospital}
                  onChange={(e) => setObHospital(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A6066] mb-1">Diagnosis Summary</label>
                <input
                  type="text"
                  value={obDiagnosis}
                  onChange={(e) => setObDiagnosis(e.target.value)}
                  placeholder="Optional custom label"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isCaregiver}
              className="w-full sm:w-auto min-h-[44px] px-6 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] disabled:opacity-50 text-white text-sm font-semibold"
            >
              Generate Recovery Timeline
            </button>
          </form>
        </div>
      )}

      {/* VIEW: TODAY / DAY-BY-DAY RECOVERY TRACKER */}
      {subView === 'today' && activeCase && protocol && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 space-y-4">
            {/* Active condition summary header */}
            <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-medium text-[#0F766E] tabular-nums">
                    {elapsed.label} · ICD-10 {protocol.icd10Code} · {activeCase.procedureSubtype || protocol.specialty}
                  </div>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-[#0F2429] mt-0.5">
                    {activeCase.diagnosisText}
                  </h2>
                  <p className="text-xs text-[#4A6066] mt-0.5">
                    {activeCase.hospitalName} · {activeCase.doctorName} · ABHA {activeCase.abhaNumber}
                  </p>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <div className="text-xs text-[#4A6066]">Next Follow-Up</div>
                  <div className="text-sm font-semibold text-[#0F2429] tabular-nums inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#0F766E]" />
                    {activeCase.nextFollowupDate}
                  </div>
                </div>
              </div>

              {/* Adherence progress */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#0F2429]">
                    Day {selectedDay} Checklist Progress
                  </span>
                  <span className="font-semibold text-[#0F766E] tabular-nums">
                    {completedTasksToday} / {totalTasksToday} done ({adherencePct}%)
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#EEF4F4] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0F766E] transition-all"
                    style={{ width: `${adherencePct}%` }}
                  />
                </div>
              </div>

              {/* Horizontal Timeline Scrubber with WCAG 2.5.7 Prev/Next Tap Controls */}
              <div className="pt-1 flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Previous day"
                  disabled={dayTabs.indexOf(selectedDay) <= 0}
                  onClick={() => {
                    const idx = dayTabs.indexOf(selectedDay);
                    if (idx > 0) setSelectedDay(dayTabs[idx - 1]);
                  }}
                  className="min-h-[40px] px-2.5 rounded-xl border border-[#DAE6E6] bg-white text-xs font-bold text-[#0F2429] disabled:opacity-35 shrink-0"
                >
                  Prev
                </button>
                <div className="flex gap-1.5 overflow-x-auto pb-0.5 flex-1">
                  {dayTabs.map((d) => {
                    const label = d === 0 ? 'Day 0' : d % 7 === 0 ? `Wk ${d / 7}` : `Day ${d}`;
                    const active = selectedDay === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setSelectedDay(d)}
                        className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 transition-colors ${
                          active
                            ? 'bg-[#0F2429] text-white'
                            : d === elapsed.dayNumber
                              ? 'bg-[#E6F4F3] text-[#0F766E]'
                              : 'bg-[#F6FAFA] text-[#4A6066] hover:bg-[#EEF4F4]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  aria-label="Next day"
                  disabled={dayTabs.indexOf(selectedDay) === dayTabs.length - 1}
                  onClick={() => {
                    const idx = dayTabs.indexOf(selectedDay);
                    if (idx >= 0 && idx < dayTabs.length - 1) setSelectedDay(dayTabs[idx + 1]);
                  }}
                  className="min-h-[40px] px-2.5 rounded-xl border border-[#DAE6E6] bg-white text-xs font-bold text-[#0F2429] disabled:opacity-35 shrink-0"
                >
                  Next
                </button>
              </div>
            </div>

            {/* Pinned Above-the-Fold Next Due Action + Clinical Authority Banner */}
            {(() => {
              const nextMed = medsForDay.find((m) => !isTaskDone(`med:${m.id}`));
              const nextMilestone = milestonesForDay.find((m) => !isTaskDone(`milestone:${m.id}`));
              const headline = nextMed
                ? `Next Dose Due: ${nextMed.drugName} (${nextMed.dosage}) · ${nextMed.scheduledTimes.join(', ')}`
                : nextMilestone
                  ? `Next Recovery Task: ${nextMilestone.title}`
                  : `All Day ${selectedDay} medications & recovery tasks logged!`;
              return (
                <div className="bg-[#F0FDFA] border border-teal-200 rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[#0F766E]">NEXT DUE NOW</span>
                      <span className="text-[11px] font-semibold text-[#0F2429] bg-white border border-[#CBD5E1] px-2 py-0.5 rounded-md tabular-nums">
                        Frozen Protocol v{activeCase.frozenProtocolVersion || protocol.version}
                      </span>
                    </div>
                    <div className="font-semibold text-[#0F2429]">{headline}</div>
                    <div className="text-[11px] text-[#4A6066]">
                      Surgeon Override Rule: Your signed hospital discharge prescription &amp; custom instructions override app template defaults.
                    </div>
                  </div>
                  {(nextMed || nextMilestone) && !isCaregiver && (
                    <button
                      type="button"
                      onClick={() =>
                        onToggleTask(
                          activeCase.id,
                          nextMed ? `med:${nextMed.id}` : `milestone:${nextMilestone!.id}`,
                          logDateKey,
                        )
                      }
                      className="min-h-[44px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold shrink-0"
                    >
                      Mark Next Due Done
                    </button>
                  )}
                </div>
              );
            })()}

            {/* Medications Checklist */}
            <div className="bg-white border border-[#DAE6E6] rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenGroups((p) => ({ ...p, medication: !p.medication }))}
                className="w-full min-h-[48px] px-4 sm:px-5 flex items-center justify-between text-left"
              >
                <span className="font-display text-sm font-bold text-[#0F2429]">
                  Medications ({medsForDay.length})
                </span>
                {openGroups.medication ? <ChevronUp className="w-4 h-4 text-[#4A6066]" /> : <ChevronDown className="w-4 h-4 text-[#4A6066]" />}
              </button>
              {openGroups.medication && (
                <div className="border-t border-[#EEF4F4] divide-y divide-[#EEF4F4]">
                  {medsForDay.length === 0 ? (
                    <p className="px-5 py-4 text-xs text-[#4A6066]">No scheduled medicines for Day {selectedDay}.</p>
                  ) : (
                    medsForDay.map((med) => {
                      const key = `med:${med.id}`;
                      const logEntry = activeCaseLogs.find(
                        (l) => l.taskKey === key && l.logDate === logDateKey && l.completed,
                      );
                      const done = Boolean(logEntry);
                      const givenTime = logEntry?.completedAtMs
                        ? formatTimeIST(logEntry.completedAtMs)
                        : '';
                      const givenBy =
                        logEntry?.loggedByName ||
                        (logEntry?.loggedByRole === 'caregiver'
                          ? 'Family Caregiver'
                          : logEntry?.loggedByRole === 'hospital_submitter'
                            ? 'Hospital Nurse'
                            : activeCase.patientName);
                      return (
                        <button
                          key={med.id}
                          type="button"
                          disabled={isCaregiver}
                          onClick={() => onToggleTask(activeCase.id, key, logDateKey)}
                          className="w-full min-h-[56px] text-left px-4 sm:px-5 py-3.5 flex items-start gap-3 hover:bg-[#F6FAFA] disabled:hover:bg-transparent transition-colors"
                        >
                          {done ? (
                            <CheckCircle2 className="w-5 h-5 text-[#0F766E] shrink-0 mt-0.5" />
                          ) : (
                            <Circle className="w-5 h-5 text-[#9FB4B4] shrink-0 mt-0.5" />
                          )}
                          <div className="flex-1 min-w-0">
                            <div className={`text-sm font-semibold ${done ? 'line-through text-[#4A6066]' : 'text-[#0F2429]'}`}>
                              {med.drugName} · {med.dosage}
                            </div>
                            <div className="text-xs text-[#4A6066] mt-0.5 tabular-nums">
                              {med.frequencyLabel} · {med.scheduledTimes.join(', ')}
                            </div>
                            {done && givenTime && (
                              <div className="mt-1 inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-900 tabular-nums">
                                Given by {givenBy} at {givenTime} · Do not re-dose
                              </div>
                            )}
                            {med.notes && (
                              <div className="text-[11px] text-[#4A6066] mt-1">{med.notes}</div>
                            )}
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            {/* Grouped Daily Protocol Milestones */}
            {(['wound_hygiene', 'diet', 'mobility', 'comfort', 'followup_lab'] as const).map((cat) => {
              const items = milestonesForDay.filter((m) => m.category === cat);
              if (items.length === 0) return null;
              const isOpen = openGroups[cat] ?? true;
              return (
                <div key={cat} className="bg-white border border-[#DAE6E6] rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenGroups((p) => ({ ...p, [cat]: !isOpen }))}
                    className="w-full min-h-[48px] px-4 sm:px-5 flex items-center justify-between text-left"
                  >
                    <span className="font-display text-sm font-bold text-[#0F2429]">
                      {CATEGORY_LABEL[cat]} ({items.length})
                    </span>
                    {isOpen ? <ChevronUp className="w-4 h-4 text-[#4A6066]" /> : <ChevronDown className="w-4 h-4 text-[#4A6066]" />}
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#EEF4F4] divide-y divide-[#EEF4F4]">
                      {items.map((m) => {
                        const key = `milestone:${m.id}`;
                        const done = isTaskDone(key);
                        return (
                          <button
                            key={m.id}
                            type="button"
                            disabled={isCaregiver}
                            onClick={() => onToggleTask(activeCase.id, key, logDateKey)}
                            className="w-full text-left px-4 sm:px-5 py-3.5 flex items-start gap-3 hover:bg-[#F6FAFA] disabled:hover:bg-transparent transition-colors"
                          >
                            {done ? (
                              <CheckCircle2 className="w-5 h-5 text-[#0F766E] shrink-0 mt-0.5" />
                            ) : (
                              <Circle className="w-5 h-5 text-[#9FB4B4] shrink-0 mt-0.5" />
                            )}
                            <div className="flex-1 min-w-0">
                              <div className={`text-sm font-semibold ${done ? 'line-through text-[#4A6066]' : 'text-[#0F2429]'}`}>
                                {m.title}
                                {m.isCritical && !done && (
                                  <span className="ml-2 text-[11px] font-semibold text-amber-700">· Priority</span>
                                )}
                              </div>
                              <p className="text-xs text-[#4A6066] mt-0.5 leading-relaxed">
                                {m.instruction}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Persistent clinical footer disclaimer */}
            <p className="text-[11px] text-[#4A6066] bg-[#EEF4F4]/70 rounded-xl px-4 py-3 leading-relaxed">
              {t.disclaimer}
            </p>
          </div>

          {/* Right sticky summary column */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
              <h3 className="font-display text-sm font-bold text-[#0F2429]">
                Surgeon Custom Instructions
              </h3>
              <ul className="space-y-2 text-xs text-[#4A6066] list-disc pl-4">
                {activeCase.customInstructions.map((note, i) => (
                  <li key={i} className="leading-relaxed">
                    {note}
                  </li>
                ))}
              </ul>
              {activeCase.procedureSubtype && protocol.subtypeNotes[activeCase.procedureSubtype] && (
                <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3 text-xs text-[#0F2429]">
                  <div className="font-semibold mb-0.5">{activeCase.procedureSubtype} Note</div>
                  <p className="text-[#4A6066] leading-relaxed">
                    {protocol.subtypeNotes[activeCase.procedureSubtype]}
                  </p>
                </div>
              )}
              <button
                type="button"
                onClick={() => selectSubView('checkin')}
                className="w-full min-h-[44px] rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold inline-flex items-center justify-center gap-2"
              >
                <Activity className="w-4 h-4" />
                Log 1-Minute Symptom Check-In
              </button>
            </div>

            {activeClaims.length > 0 && (
              <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-[#0F2429]">
                    Live Claim Status
                  </h3>
                  <button
                    type="button"
                    onClick={() => selectSubView('claims')}
                    className="text-xs font-semibold text-[#0F766E] hover:underline"
                  >
                    View
                  </button>
                </div>
                <div className="text-xs text-[#4A6066] tabular-nums">
                  {activeClaims[0].id} · {formatINRSimple(activeClaims[0].claimedAmount)}
                </div>
                <div className="text-xs font-semibold text-amber-700">
                  {activeClaims[0].claimStatus.replace('_', ' ')}
                </div>
                {activeClaims[0].queries.some((q) => q.status === 'open') && (
                  <p className="text-[11px] text-[#DC2626] font-medium">
                    Open TPA document query requires response.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW: 1-MINUTE SYMPTOM, VITALS & PHOTO CHECK-IN */}
      {subView === 'checkin' && activeCase && protocol && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form
            onSubmit={handleCheckInSubmit}
            className="lg:col-span-7 bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4"
          >
            <div>
              <h2 className="font-display text-lg font-bold text-[#0F2429]">
                1-Minute Symptom &amp; Vitals Check-In
              </h2>
              <p className="text-xs text-[#4A6066] mt-0.5">
                Automated red-flag screening alerts your surgeon instantly if fever, active bleeding, pus, worsening swelling, or severe pain is recorded.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label className="font-medium text-[#0F2429]">Pain Score (1–10)</label>
                <span className={`font-bold tabular-nums ${painScore >= 8 ? 'text-[#DC2626]' : 'text-[#0F766E]'}`}>
                  {painScore} / 10 {painScore <= 2 ? '· Minimal' : painScore <= 5 ? '· Mild–Moderate' : painScore <= 7 ? '· Strong' : '· Severe'}
                </span>
              </div>
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                  <button
                    key={num}
                    type="button"
                    disabled={isCaregiver}
                    aria-label={`Set pain score to ${num}`}
                    aria-pressed={painScore === num}
                    onClick={() => setPainScore(num)}
                    className={`min-h-[44px] min-w-[44px] rounded-lg text-xs font-bold tabular-nums border transition-colors ${
                      painScore === num
                        ? num >= 8
                          ? 'bg-[#DC2626] text-white border-[#DC2626]'
                          : 'bg-[#0F766E] text-white border-[#0F766E]'
                        : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={painScore}
                disabled={isCaregiver}
                onChange={(e) => setPainScore(Number(e.target.value))}
                className="w-full accent-[#0F766E]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-[#4A6066] inline-flex items-center gap-1">
                    <Thermometer className="w-3.5 h-3.5" />
                    Temperature
                  </label>
                  <div className="flex gap-1 text-[11px]">
                    <button
                      type="button"
                      onClick={() => {
                        if (tempUnit === 'C') {
                          setTempInput((((Number(tempInput) || 37) * 9) / 5 + 32).toFixed(1));
                          setTempUnit('F');
                        }
                      }}
                      className={`px-2 py-0.5 rounded ${tempUnit === 'F' ? 'bg-[#0F766E] text-white' : 'bg-[#EEF4F4]'}`}
                    >
                      °F
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (tempUnit === 'F') {
                          setTempInput((((Number(tempInput) || 98.6) - 32) * (5 / 9)).toFixed(1));
                          setTempUnit('C');
                        }
                      }}
                      className={`px-2 py-0.5 rounded ${tempUnit === 'C' ? 'bg-[#0F766E] text-white' : 'bg-[#EEF4F4]'}`}
                    >
                      °C
                    </button>
                  </div>
                </div>
                <input
                  type="number"
                  step="0.1"
                  disabled={isCaregiver}
                  value={tempInput}
                  onChange={(e) => setTempInput(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A6066] mb-1">Swelling Status</label>
                <select
                  disabled={isCaregiver}
                  value={swelling}
                  onChange={(e) => setSwelling(e.target.value as SwellingStatus)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                >
                  <option value="none">None</option>
                  <option value="mild">Mild (expected)</option>
                  <option value="moderate">Moderate</option>
                  <option value="worsening">Worsening / spreading (Red Flag)</option>
                </select>
              </div>

              <div className="sm:col-span-2 space-y-2">
                <label className="block text-xs font-medium text-[#4A6066]">Bleeding or Oozing</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  {([
                    ['none', 'None (dry)'],
                    ['clear_pink', 'Small pink spot (normal ooze)'],
                    ['active_bleeding', 'Soaking gauze (active bleeding)'],
                    ['pus', 'Pus / Foul Odor'],
                  ] as const).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      disabled={isCaregiver}
                      aria-pressed={bleeding === val}
                      onClick={() => setBleeding(val)}
                      className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold border transition-colors text-left sm:text-center leading-snug ${
                        bleeding === val
                          ? val === 'active_bleeding' || val === 'pus'
                            ? 'bg-[#DC2626] text-white border-[#DC2626]'
                            : 'bg-[#0F766E] text-white border-[#0F766E]'
                          : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {bleeding === 'active_bleeding' && (
                  <p role="alert" className="rounded-xl bg-[#FEF2F2] border border-red-300 px-3 py-2 text-xs font-semibold text-[#B91C1C]">
                    Apply firm clean-gauze pressure for 10–15 minutes and call your surgeon or 108 / ER immediately if soaking continues.
                  </p>
                )}
              </div>
            </div>

            {protocol.requiresBpSugar && (
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#4A6066] mb-1">BP Systolic</label>
                  <input
                    type="number"
                    placeholder="120"
                    disabled={isCaregiver}
                    value={bpSys}
                    onChange={(e) => setBpSys(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A6066] mb-1">BP Diastolic</label>
                  <input
                    type="number"
                    placeholder="80"
                    disabled={isCaregiver}
                    value={bpDia}
                    onChange={(e) => setBpDia(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A6066] mb-1">Sugar (mg/dL)</label>
                  <input
                    type="number"
                    placeholder="135"
                    disabled={isCaregiver}
                    value={bloodSugar}
                    onChange={(e) => setBloodSugar(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm tabular-nums"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#4A6066] mb-1">Notes</label>
              <textarea
                rows={2}
                disabled={isCaregiver}
                value={checkNotes}
                onChange={(e) => setCheckNotes(e.target.value)}
                placeholder="How are you feeling today? Note comfort, urination, sleep, or dressing status."
                className="w-full px-3 py-2.5 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
              />
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={photoRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={isCaregiver}
                    onClick={() => photoRef.current?.click()}
                    className="min-h-[44px] px-3.5 rounded-xl border border-[#DAE6E6] text-xs font-semibold text-[#0F2429] inline-flex items-center gap-1.5 hover:bg-[#F6FAFA]"
                  >
                    <Camera className="w-4 h-4 text-[#0F766E]" />
                    {photoLabel ? `Attached: ${photoLabel.slice(0, 18)}` : 'Optional Wound Photo'}
                  </button>
                  <span className="text-[11px] text-[#4A6066]">
                    Private local session only (no public URL) · JPG/PNG, max 4 MB
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isCaregiver}
                  className="min-h-[44px] px-6 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] disabled:opacity-50 text-white text-sm font-semibold shrink-0"
                >
                  Save Check-In
                </button>
              </div>

              {photoDataUrl && (
                <div className="flex items-center gap-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] p-2.5">
                  <img
                    src={photoDataUrl}
                    alt="Wound photo preview"
                    className="w-14 h-14 rounded-lg object-cover border border-[#DAE6E6] shrink-0"
                  />
                  <div className="min-w-0 flex-1 text-xs">
                    <div className="font-semibold text-[#0F2429] truncate">{photoLabel || 'Wound photo'}</div>
                    <div className="text-[#4A6066]">Logged privately with DPDP consent trail</div>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove attached wound photo"
                    onClick={() => {
                      setPhotoDataUrl(undefined);
                      setPhotoLabel(undefined);
                      if (photoRef.current) photoRef.current.value = '';
                    }}
                    className="min-h-[38px] px-3 rounded-lg border border-red-200 bg-[#FEF2F2] text-[#DC2626] text-xs font-semibold shrink-0"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          </form>

          <div className="lg:col-span-5 bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
            <h3 className="font-display text-sm font-bold text-[#0F2429]">
              Recent Check-Ins
            </h3>
            {activeSymptoms.length === 0 ? (
              <p className="text-xs text-[#4A6066] py-6 text-center">No check-ins logged yet.</p>
            ) : (
              <div className="space-y-2.5">
                {activeSymptoms.map((s) => (
                  <div
                    key={s.id}
                    className={`rounded-xl border p-3 text-xs space-y-1 ${
                      s.triggeredRedFlag ? 'bg-red-50 border-red-200' : 'bg-[#F6FAFA] border-[#EEF4F4]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-semibold">
                      <span className={s.triggeredRedFlag ? 'text-[#DC2626]' : 'text-[#0F2429]'}>
                        Pain {s.painScore}/10 · {s.temperatureF}°F
                      </span>
                      <span className="text-[11px] text-[#4A6066] tabular-nums">
                        {new Date(s.loggedAtMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className="text-[#4A6066]">
                      Swelling: {s.swellingStatus} · Bleeding: {s.bleedingOrOozing.replace('_', ' ')}
                    </div>
                    {s.notes && <p className="text-[#0F2429]">{s.notes}</p>}
                    {s.triggeredRedFlag && (
                      <div className="text-[#DC2626] font-semibold">
                        Red Flag: {s.redFlagSummary}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW: LIVE INSURANCE TRACKER & EXPENSES (PHASE 3) */}
      {subView === 'claims' && activeCase && (
        <div className="space-y-5">
          {activeClaims.length === 0 ? (
            <div className="bg-white border border-[#DAE6E6] rounded-2xl p-8 text-center text-sm text-[#4A6066]">
              No NHCX insurance claims filed for this case yet. Submit one from the Hospital Portal.
            </div>
          ) : (
            activeClaims.map((claim) => {
              const stepIdx = claimStepIndex(claim.claimStatus);
              const sla = getSlaStatus(claim.slaDueAtMs);
              const expanded = expandedClaimId === claim.id;
              return (
                <div key={claim.id} className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-medium text-[#4A6066] tabular-nums">
                        {claim.id} · Policy {claim.policyNumber} · {claim.insurerName}
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#0F2429] mt-0.5">
                        {claim.diagnosisText}
                      </h3>
                      <p className="text-xs text-[#4A6066] mt-0.5">
                        {claim.hospitalName} · {claim.claimType.replace('_', ' ')} · ICD-10 {claim.icd10Code}
                      </p>
                    </div>
                    <div className="text-left sm:text-right space-y-1">
                      {(() => {
                        const hasOpenQuery = claim.queries.some((q) => q.status === 'open');
                        const nextOwner = hasOpenQuery
                          ? { label: 'Action Needed: You', cls: 'bg-[#FEF2F2] text-[#B91C1C] border-red-300' }
                          : claim.claimStatus === 'preauth_submitted' || claim.claimStatus === 'discharge_filed'
                            ? { label: 'Next: Insurer', cls: 'bg-[#E6F4F3] text-[#0F766E] border-[#0F766E]/30' }
                            : claim.claimStatus === 'approved' || claim.claimStatus === 'partial_approved' || claim.claimStatus === 'settled'
                              ? { label: 'Next: Completed', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' }
                              : { label: 'Next: Hospital', cls: 'bg-[#F6FAFA] text-[#0F2429] border-[#DAE6E6]' };
                        return (
                          <div className="flex sm:justify-end">
                            <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold ${nextOwner.cls}`}>
                              Who Acts Next · {nextOwner.label}
                            </span>
                          </div>
                        );
                      })()}
                      <div className={`text-xs font-semibold tabular-nums ${
                        sla.tone === 'overdue' ? 'text-[#DC2626]' : sla.tone === 'warn' ? 'text-amber-700' : 'text-[#0F766E]'
                      }`}>
                        <Clock className="w-3.5 h-3.5 inline mr-1" />
                        {claim.queries.some((q) => q.status === 'open')
                          ? 'Upload requested doc to resume SLA clock'
                          : `${claim.claimType === 'discharge_final' ? 'IRDAI 3h Discharge SLA' : 'IRDAI 1h Pre-Auth SLA'}: ${sla.label}`}
                      </div>
                      <div className="text-sm font-bold text-[#0F2429] tabular-nums mt-1">
                        Claimed {formatINRPaise(claim.claimedAmount)} · Pay Counter Now: <span className="text-[#0F766E]">{formatINRPaise(computePayCounterNow(claim.claimedAmount, claim.approvedAmount))}</span>
                      </div>
                      {(claim.approvedAmount > 0 || claim.deductedAmount > 0 || claim.claimStatus === 'settled') && (
                        <div className="text-xs text-[#4A6066] tabular-nums">
                          Approved {formatINRPaise(claim.approvedAmount)} · Deducted {formatINRPaise(claim.deductedAmount)}
                          {claim.claimStatus === 'settled' && (
                            <span className="ml-1.5 font-bold text-emerald-700">
                              · UTR Paid{claim.utrNumber ? ` (${claim.utrNumber})` : ''}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 5-stage visual progress stepper */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {CLAIM_STEPS.map((st, idx) => {
                      const done = idx < stepIdx || (claim.claimStatus === 'settled' && idx === 4);
                      const current = idx === stepIdx && claim.claimStatus !== 'settled';
                      return (
                        <div
                          key={st.id}
                          className={`rounded-xl border px-3 py-2.5 text-xs ${
                            current
                              ? claim.claimStatus === 'query_raised'
                                ? 'bg-amber-50 border-amber-300 text-amber-900 font-semibold'
                                : claim.claimStatus === 'rejected'
                                  ? 'bg-red-50 border-red-300 text-[#DC2626] font-semibold'
                                  : 'bg-[#E6F4F3] border-[#0F766E] text-[#0F766E] font-semibold'
                              : done
                                ? 'bg-[#0F766E] border-[#0F766E] text-white font-medium'
                                : 'bg-[#F6FAFA] border-[#EEF4F4] text-[#4A6066]'
                          }`}
                        >
                          <div className="text-[10px] opacity-80 tabular-nums">Step {idx + 1}</div>
                          <div className="mt-0.5 leading-tight">{st.label}</div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Open queries panel */}
                  {claim.queries.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-[#0F2429]">
                        Insurer / TPA Queries ({claim.queries.length})
                      </h4>
                      {claim.queries.map((q) => (
                        <div
                          key={q.id}
                          className={`rounded-xl border p-3.5 space-y-2.5 ${
                            q.status === 'open' ? 'bg-amber-50/70 border-amber-200' : 'bg-[#F6FAFA] border-[#EEF4F4]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 text-xs">
                            <div>
                              <span className="font-semibold text-[#0F2429]">{q.requiredDocType}</span>
                              <span className="text-[#4A6066]"> · {q.raisedByName}</span>
                            </div>
                            <span className={`font-semibold ${q.status === 'open' ? 'text-amber-800' : 'text-[#0F766E]'}`}>
                              {q.status === 'open' ? 'Open' : 'Responded'}
                            </span>
                          </div>
                          <p className="text-xs text-[#0F2429] leading-relaxed">{q.queryText}</p>
                          {q.status === 'open' && !isCaregiver ? (
                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-1">
                              <input
                                type="text"
                                placeholder="Short reply note..."
                                value={queryReply[q.id] || ''}
                                onChange={(e) => setQueryReply((p) => ({ ...p, [q.id]: e.target.value }))}
                                className="sm:col-span-5 min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-white text-xs"
                              />
                              <label className="sm:col-span-4 min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-white text-xs text-[#4A6066] inline-flex items-center gap-1.5 cursor-pointer truncate">
                                <Upload className="w-3.5 h-3.5 shrink-0 text-[#0F766E]" />
                                <span className="truncate">{queryFile[q.id] || 'Attach OT note / ID'}</span>
                                <input
                                  type="file"
                                  className="hidden"
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) setQueryFile((p) => ({ ...p, [q.id]: f.name }));
                                  }}
                                />
                              </label>
                              <button
                                type="button"
                                onClick={() => {
                                  const file = queryFile[q.id] || 'OT_Note_Upload.pdf';
                                  const txt = queryReply[q.id] || `Uploaded requested document: ${file}`;
                                  onRespondClaimQuery(claim.id, q.id, txt, file);
                                  setQueryReply((p) => ({ ...p, [q.id]: '' }));
                                }}
                                className="sm:col-span-3 min-h-[42px] px-3 rounded-xl bg-[#0F766E] text-white text-xs font-semibold"
                              >
                                Send Reply
                              </button>
                            </div>
                          ) : q.responseText ? (
                            <div className="rounded-lg bg-white border border-[#DAE6E6] px-3 py-2 text-xs text-[#4A6066]">
                              <span className="font-semibold text-[#0F2429]">Response:</span> {q.responseText}
                              {q.responseAttachmentName && (
                                <span className="ml-2 text-[#0F766E] inline-flex items-center gap-1">
                                  <FileText className="w-3 h-3" />
                                  {q.responseAttachmentName}
                                </span>
                              )}
                            </div>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Line-item settlement breakdown drawer */}
                  <div className="border-t border-[#EEF4F4] pt-3">
                    <button
                      type="button"
                      onClick={() => setExpandedClaimId(expanded ? null : claim.id)}
                      className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1"
                    >
                      {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      {expanded ? 'Hide' : 'View'} Itemized Bill &amp; Deduction Breakdown ({claim.lineItems.length} rows)
                    </button>
                    {expanded && (
                      <div className="overflow-x-auto mt-3">
                        <table className="w-full text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-[#DAE6E6] text-left text-[#4A6066]">
                              <th className="py-2 pr-3 font-semibold">Category</th>
                              <th className="py-2 pr-3 font-semibold">Description</th>
                              <th className="py-2 pr-3 font-semibold text-right">Billed</th>
                              <th className="py-2 pr-3 font-semibold text-right">Approved</th>
                              <th className="py-2 font-semibold">Deduction Reason / Clause</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#EEF4F4]">
                            {claim.lineItems.map((li) => (
                              <tr key={li.id}>
                                <td className="py-2.5 pr-3 text-[#4A6066]">{li.category}</td>
                                <td className="py-2.5 pr-3 text-[#0F2429] font-medium">{li.description}</td>
                                <td className="py-2.5 pr-3 text-right tabular-nums">{formatINRSimple(li.billedAmount)}</td>
                                <td className="py-2.5 pr-3 text-right tabular-nums font-semibold text-[#0F766E]">
                                  {formatINRSimple(li.approvedAmount)}
                                </td>
                                <td className="py-2.5 text-[#4A6066]">
                                  {li.deductionReason ? `${li.deductionReason} (${li.policyClauseRef})` : '—'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {/* Post-Hospitalization Out-of-Pocket Expense Log */}
          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-[#0F2429] inline-flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-[#0F766E]" />
                  Out-of-Pocket Expense Log
                </h3>
                <p className="text-xs text-[#4A6066] mt-0.5 tabular-nums">
                  Total reimbursable receipts: <strong className="text-[#0F2429]">{formatINRPaise(totalReimbursable)}</strong> · Keep original GST/stamped physical bills for TPA scrutiny.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowPrintSummary(true)}
                  className="min-h-[42px] px-4 rounded-xl border border-[#DAE6E6] hover:border-[#0F766E] bg-white text-[#0F2429] text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5 text-[#0F766E]" />
                  Print Packet Summary
                </button>
                <button
                  type="button"
                  onClick={() => {
                    exportExpensesCsv(activeExpenses, activeCase.id);
                    onNotify('Reimbursement packet CSV exported.');
                  }}
                  className="min-h-[42px] px-4 rounded-xl bg-[#E6F4F3] text-[#0F766E] hover:bg-teal-100 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export Reimbursement CSV
                </button>
              </div>
            </div>

            {!isCaregiver && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const amt = Math.round(Number(expAmount) * 100) / 100;
                  if (!expVendor.trim()) {
                    onNotify('Enter a pharmacy, lab, or vendor name.', 'alert');
                    return;
                  }
                  if (!Number.isFinite(amt) || amt <= 0) {
                    onNotify('Enter a valid positive amount greater than ₹0.', 'alert');
                    return;
                  }
                  if (editingExpenseId) {
                    const existing = activeExpenses.find((ex) => ex.id === editingExpenseId);
                    if (existing) {
                      onUpdateExpense({
                        ...existing,
                        vendorName: expVendor.trim(),
                        category: expCat,
                        amount: amt,
                        receiptName: expReceipt.trim() || existing.receiptName,
                      });
                    }
                    setEditingExpenseId(null);
                  } else {
                    const expenseDate = formatDateIST(Date.now());
                    const dup = detectDuplicateExpense(activeExpenses, {
                      caseId: activeCase.id,
                      expenseDate,
                      vendorName: expVendor.trim(),
                      amount: amt,
                    });
                    if (dup) {
                      onNotify(`Possible duplicate bill: "${dup.vendorName}" for ₹${dup.amount} was already logged today (${dup.expenseDate}).`, 'alert');
                      return;
                    }
                    onAddExpense({
                      caseId: activeCase.id,
                      expenseDate,
                      vendorName: expVendor.trim(),
                      category: expCat,
                      amount: amt,
                      receiptName: expReceipt.trim() || `Receipt_${Date.now().toString().slice(-4)}.jpg`,
                      eligibleForReimbursement: true,
                    });
                  }
                  setExpVendor('');
                  setExpAmount('');
                  setExpReceipt('');
                }}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5"
              >
                <input
                  type="text"
                  required
                  placeholder="Pharmacy / Lab / Vendor"
                  value={expVendor}
                  onChange={(e) => setExpVendor(e.target.value)}
                  className="sm:col-span-4 min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
                />
                <select
                  value={expCat}
                  onChange={(e) => setExpCat(e.target.value as OutOfPocketExpense['category'])}
                  className="sm:col-span-2 min-h-[42px] px-2.5 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
                >
                  <option value="pharmacy">Pharmacy</option>
                  <option value="lab">Lab</option>
                  <option value="consult">Consult</option>
                  <option value="supplies">Supplies</option>
                </select>
                <input
                  type="number"
                  required
                  min={0.01}
                  step="0.01"
                  placeholder="₹ Amount"
                  value={expAmount}
                  onChange={(e) => setExpAmount(e.target.value)}
                  className="sm:col-span-2 min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs tabular-nums"
                />
                <input
                  type="text"
                  placeholder="Bill filename"
                  value={expReceipt}
                  onChange={(e) => setExpReceipt(e.target.value)}
                  className="sm:col-span-2 min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 min-h-[42px] rounded-xl bg-[#0F766E] text-white text-xs font-semibold"
                >
                  {editingExpenseId ? 'Save Edit' : 'Add Receipt'}
                </button>
              </form>
            )}

            <div className="divide-y divide-[#EEF4F4]">
              {activeExpenses.map((ex) => (
                <div key={ex.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#0F2429] truncate">{ex.vendorName}</div>
                    <div className="text-[#4A6066]">
                      {ex.expenseDate} · {ex.category} · {ex.receiptName}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-bold text-[#0F2429] tabular-nums">
                      {formatINRSimple(ex.amount)}
                    </span>
                    {!isCaregiver && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingExpenseId(ex.id);
                            setExpVendor(ex.vendorName);
                            setExpCat(ex.category);
                            setExpAmount(String(ex.amount));
                            setExpReceipt(ex.receiptName);
                          }}
                          className="min-h-[44px] px-3 rounded-lg border border-[#DAE6E6] bg-[#F6FAFA] hover:border-[#0F766E] text-[#0F2429] font-semibold"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (editingExpenseId === ex.id) {
                              setEditingExpenseId(null);
                              setExpVendor('');
                              setExpAmount('');
                              setExpReceipt('');
                            }
                            onDeleteExpense(ex.id);
                          }}
                          className="min-h-[44px] px-3 rounded-lg border border-red-200 bg-[#FEF2F2] text-[#DC2626] font-semibold"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {showPrintSummary && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Reimbursement Packet Summary"
              onClick={(e) => {
                if (e.target === e.currentTarget) setShowPrintSummary(false);
              }}
              className="fixed inset-0 z-50 bg-[#0F2429]/50 p-4 flex items-center justify-center print:static print:bg-white print:p-0"
            >
              <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-[#DAE6E6] shadow-2xl p-6 space-y-5 print:shadow-none print:border-0 print:max-h-none">
                <div className="flex items-start justify-between gap-3 border-b border-[#EEF4F4] pb-4">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-[#0F766E]">
                      Manitha Neeyam · Reimbursement Packet Summary
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#0F2429] mt-0.5">
                      {activeCase.patientName} ({activeCase.id})
                    </h3>
                    <p className="text-xs text-[#4A6066] tabular-nums mt-0.5">
                      UHID {activeCase.uhid} · ABHA {activeCase.abhaNumber} · {activeCase.hospitalName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPrintSummary(false)}
                    className="min-w-[44px] min-h-[44px] rounded-xl hover:bg-[#EEF4F4] flex items-center justify-center shrink-0 print:hidden"
                    aria-label="Close print preview"
                  >
                    <X className="w-4 h-4 text-[#4A6066]" />
                  </button>
                </div>

                {activeClaims[0] && (
                  <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3.5 text-xs grid grid-cols-2 sm:grid-cols-4 gap-2 tabular-nums">
                    <div>
                      <div className="text-[#4A6066]">Claim ID</div>
                      <div className="font-semibold text-[#0F2429]">{activeClaims[0].id}</div>
                    </div>
                    <div>
                      <div className="text-[#4A6066]">Policy No.</div>
                      <div className="font-semibold text-[#0F2429]">{activeClaims[0].policyNumber}</div>
                    </div>
                    <div>
                      <div className="text-[#4A6066]">Claimed</div>
                      <div className="font-semibold text-[#0F2429]">{formatINRSimple(activeClaims[0].claimedAmount)}</div>
                    </div>
                    <div>
                      <div className="text-[#4A6066]">Approved</div>
                      <div className="font-semibold text-[#0F766E]">{formatINRSimple(activeClaims[0].approvedAmount)}</div>
                    </div>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[#DAE6E6] text-left text-[#4A6066]">
                        <th className="py-2 pr-3 font-semibold">Date</th>
                        <th className="py-2 pr-3 font-semibold">Vendor</th>
                        <th className="py-2 pr-3 font-semibold">Category</th>
                        <th className="py-2 pr-3 font-semibold">Receipt File</th>
                        <th className="py-2 font-semibold text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF4F4]">
                      {activeExpenses.map((ex) => (
                        <tr key={ex.id}>
                          <td className="py-2 pr-3 tabular-nums text-[#4A6066]">{ex.expenseDate}</td>
                          <td className="py-2 pr-3 font-medium text-[#0F2429]">{ex.vendorName}</td>
                          <td className="py-2 pr-3 capitalize text-[#4A6066]">{ex.category}</td>
                          <td className="py-2 pr-3 text-[#4A6066]">{ex.receiptName}</td>
                          <td className="py-2 text-right tabular-nums font-semibold text-[#0F2429]">
                            {formatINRSimple(ex.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t-2 border-[#0F2429]">
                        <td colSpan={4} className="py-2.5 pr-3 text-right font-bold text-[#0F2429]">
                          Total Reimbursable Out-of-Pocket
                        </td>
                        <td className="py-2.5 text-right font-display font-bold text-[#0F766E] tabular-nums">
                          {formatINRSimple(totalReimbursable)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                <p className="text-[11px] text-[#4A6066] leading-relaxed">
                  Generated {new Date().toLocaleString()} · Attach original GST invoices and signed discharge summary when submitting to insurer/TPA. Preview summary — verify totals before filing.
                </p>

                <div className="flex justify-end gap-2 print:hidden">
                  <button
                    type="button"
                    onClick={() => setShowPrintSummary(false)}
                    className="min-h-[40px] px-4 rounded-xl border border-[#DAE6E6] text-xs font-semibold text-[#4A6066]"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="min-h-[40px] px-5 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print / Save PDF
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* VIEW: 7-DAY FOLLOW-UP Q&A */}
      {subView === 'messages' && activeCase && (
        <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4 max-w-3xl">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-[#0F2429]">
                7-Day Care Team Q&amp;A Thread
              </h2>
              <p className="text-xs text-[#4A6066]">
                Expected response within 4 hours from {activeCase.hospitalName}.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#0F766E] tabular-nums">4h SLA Target</span>
          </div>

          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            {activeMessages.map((m) => {
              const fromTeam = m.senderRole === 'hospital_submitter' || m.senderRole === 'super_admin';
              return (
                <div
                  key={m.id}
                  className={`rounded-2xl px-4 py-3 text-xs max-w-[85%] ${
                    fromTeam
                      ? 'bg-[#F6FAFA] border border-[#DAE6E6] text-[#0F2429]'
                      : 'ml-auto bg-[#0F766E] text-white'
                  }`}
                >
                  <div className={`font-semibold mb-1 ${fromTeam ? 'text-[#0F766E]' : 'text-teal-100'}`}>
                    {m.senderName}
                  </div>
                  <p className="leading-relaxed">{m.body}</p>
                  <div className={`text-[10px] mt-1 tabular-nums ${fromTeam ? 'text-[#4A6066]' : 'text-teal-100/80'}`}>
                    {new Date(m.createdAtMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!chatBody.trim()) return;
              onSendMessage(activeCase.id, chatBody.trim());
              setChatBody('');
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              placeholder={isCaregiver ? 'Read-only caregiver mode' : 'Ask about dressing, diet, or meds...'}
              disabled={isCaregiver}
              value={chatBody}
              onChange={(e) => setChatBody(e.target.value)}
              className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
            />
            <button
              type="submit"
              disabled={isCaregiver}
              className="min-h-[44px] px-4 rounded-xl bg-[#0F766E] disabled:opacity-50 text-white inline-flex items-center gap-1.5 text-xs font-semibold"
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </form>
        </div>
      )}

      {/* VIEW: KNOWLEDGE HUB */}
      {subView === 'library' && protocol && (
        <div className="space-y-4 max-w-4xl">
          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4">
            <div>
              <div className="text-xs font-medium text-[#0F766E]">
                ICD-10 {protocol.icd10Code} · {protocol.specialty} · v{protocol.version}
              </div>
              <h2 className="font-display text-lg font-bold text-[#0F2429] mt-0.5">{protocol.title}</h2>
              <p className="text-xs text-[#4A6066] mt-1 leading-relaxed">{protocol.overview}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-4 space-y-2">
                <h3 className="text-xs font-bold text-[#0F2429]">Diet &amp; Hydration Rules</h3>
                <ul className="space-y-1.5 text-xs text-[#4A6066] list-disc pl-4">
                  {protocol.dietRules.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-4 space-y-2">
                <h3 className="text-xs font-bold text-[#0F2429]">Activity Restrictions</h3>
                <ul className="space-y-1.5 text-xs text-[#4A6066] list-disc pl-4">
                  {protocol.activityRestrictions.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold text-[#0F2429]">Common Questions</h3>
              <div className="space-y-2">
                {protocol.faqs.map((f, i) => (
                  <div key={i} className="rounded-xl border border-[#EEF4F4] p-3 text-xs">
                    <div className="font-semibold text-[#0F2429]">{f.q}</div>
                    <p className="text-[#4A6066] mt-1 leading-relaxed">{f.a}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#EEF4F4]">
              <h3 className="text-xs font-bold text-[#0F2429]">Verified Official Reference Portals</h3>
              <div className="flex flex-wrap gap-2">
                {protocol.referenceLinks.map((lnk, i) => (
                  <a
                    key={i}
                    href={sanitizeExternalUrl(lnk.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] px-3.5 rounded-xl border border-[#DAE6E6] hover:border-[#0F766E] text-xs font-medium text-[#0F766E] inline-flex items-center gap-1.5"
                  >
                    <span>{lnk.sourceName}: {lnk.label}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ))}
              </div>
            </div>
          </div>
          <p className="text-[11px] text-[#4A6066] px-2">{t.disclaimer}</p>
        </div>
      )}

      {/* VIEW: FAMILY CAREGIVER MODE */}
      {subView === 'caregiver' && activeCase && (
        <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-5 max-w-2xl">
          <div>
            <h2 className="font-display text-base font-bold text-[#0F2429] inline-flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-[#0F766E]" />
              Family Caregiver Access
            </h2>
            <p className="text-xs text-[#4A6066] mt-0.5">
              Invite a spouse or family member with DPDP-logged read-only or reminder permissions.
            </p>
          </div>

          <div className="space-y-2">
            {activeCase.caregivers.length === 0 ? (
              <p className="text-xs text-[#4A6066]">No caregivers invited yet.</p>
            ) : (
              activeCase.caregivers.map((cg) => (
                <div key={cg.id} className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] px-3.5 py-3 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#0F2429] truncate">{cg.caregiverName}</div>
                    <div className="text-[#4A6066] truncate">{cg.contact}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-medium text-[#0F766E]">
                      {cg.permissions === 'read_and_reminders' ? 'Read & Reminders' : 'Read Only'}
                    </span>
                    {!isCaregiver && (
                      <button
                        type="button"
                        onClick={() => onRevokeCaregiver(activeCase.id, cg.id)}
                        className="min-h-[44px] px-3 rounded-lg border border-red-200 bg-[#FEF2F2] hover:bg-red-100 text-[#DC2626] font-semibold"
                      >
                        Revoke
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {!isCaregiver && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!cgName.trim() || !cgContact.trim()) return;
                onInviteCaregiver(activeCase.id, cgName.trim(), cgContact.trim(), cgPerm);
                setCgName('');
                setCgContact('');
              }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#EEF4F4]"
            >
              <input
                type="text"
                required
                placeholder="Family member name"
                value={cgName}
                onChange={(e) => setCgName(e.target.value)}
                className="min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
              />
              <input
                type="text"
                required
                placeholder="Phone or email"
                value={cgContact}
                onChange={(e) => setCgContact(e.target.value)}
                className="min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
              />
              <select
                value={cgPerm}
                onChange={(e) => setCgPerm(e.target.value as 'read_only' | 'read_and_reminders')}
                className="min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
              >
                <option value="read_and_reminders">Read &amp; Reminders</option>
                <option value="read_only">Read Only</option>
              </select>
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-[#0F766E] text-white text-sm font-semibold"
              >
                Grant Caregiver Access
              </button>
            </form>
          )}
        </div>
      )}
      {/* 5-Line ER Voice Readout Card Modal (AT-054) */}
      {showErCard && activeCase && (() => {
        const recentGiven = activeCaseLogs
          .filter((l) => l.taskKey.startsWith('med:') && l.completed)
          .sort((a, b) => (b.completedAtMs || 0) - (a.completedAtMs || 0))
          .slice(0, 3)
          .map((l) => {
            const medId = l.taskKey.replace('med:', '');
            const med = activeCase.medications.find((m) => m.id === medId);
            const ts = l.completedAtMs
              ? new Date(l.completedAtMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : '';
            return med ? `${med.drugName} ${med.dosage}${ts ? ` (${ts})` : ''}` : `Dose logged${ts ? ` (${ts})` : ''}`;
          });
        const lines = [
          `1. Patient: ${activeCase.patientName} (${activeCase.uhid})`,
          `2. Procedure / Condition: ${activeCase.diagnosisText}`,
          `3. Time Post-Op: ${elapsed.hoursElapsed} hours (${elapsed.label})`,
          `4. Meds Given Recently: ${recentGiven.length > 0 ? recentGiven.join('; ') : 'None logged today'}`,
          `5. Trigger / Notes: ${latestRedFlag?.redFlagSummary || 'Routine emergency check'} · Verify allergies on patient profile`,
        ];
        const handleSpeak = () => {
          if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
            onNotify('Voice readout is unavailable in this browser.', 'alert');
            return;
          }
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(lines.join('. '));
          utter.lang = lang === 'ta' ? 'ta-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
          utter.rate = 0.95;
          utter.onstart = () => setSpeakingEr(true);
          utter.onend = () => setSpeakingEr(false);
          utter.onerror = () => setSpeakingEr(false);
          window.speechSynthesis.speak(utter);
        };
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="5-Line ER Voice Readout Card"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                  window.speechSynthesis.cancel();
                }
                setSpeakingEr(false);
                setShowErCard(false);
              }
            }}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs p-4 flex items-center justify-center"
          >
            <div className="w-full max-w-lg rounded-2xl bg-white border-2 border-[#DC2626] p-5 sm:p-6 space-y-4 shadow-2xl">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#DC2626]">
                    5-Line ER Voice Readout Card
                  </div>
                  <h3 className="font-display text-lg font-extrabold text-[#0F2429] mt-0.5">
                    Read aloud to 108 / Emergency Triage
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                      window.speechSynthesis.cancel();
                    }
                    setSpeakingEr(false);
                    setShowErCard(false);
                  }}
                  aria-label="Close ER readout card"
                  className="min-w-[44px] min-h-[44px] rounded-xl hover:bg-[#EEF4F4] flex items-center justify-center text-[#4A6066]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ol className="space-y-2 rounded-xl bg-[#FEF2F2] border border-red-200 p-4 text-sm font-medium text-[#0F2429]">
                {lines.map((line) => (
                  <li key={line} className="leading-snug">{line}</li>
                ))}
              </ol>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleSpeak}
                  className="min-h-[44px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-bold inline-flex items-center gap-2"
                >
                  <Volume2 className="w-4 h-4" />
                  {speakingEr ? 'Speaking...' : 'Speak Readout Aloud'}
                </button>
                <a
                  href="tel:108"
                  className="min-h-[44px] px-4 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold inline-flex items-center gap-2"
                >
                  <Phone className="w-4 h-4" />
                  {t.call108}
                </a>
                <a
                  href={`tel:${activeCase.careTeamPhone || '+914428293333'}`}
                  className="min-h-[44px] px-4 rounded-xl border border-[#DAE6E6] text-[#0F2429] text-xs font-bold inline-flex items-center gap-2"
                >
                  <Phone className="w-4 h-4" />
                  {t.callSurgeon}
                </a>
                <button
                  type="button"
                  onClick={() => setShowErQr(true)}
                  className="min-h-[44px] px-4 rounded-xl bg-[#E6F4F3] border border-[#0F766E] text-[#0F766E] text-xs font-bold inline-flex items-center gap-2"
                >
                  <QrCode className="w-4 h-4" />
                  Show ER QR
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {activeCase && (
        <QrPassModal
          open={showErQr}
          onClose={() => setShowErQr(false)}
          title={`ER & ABHA Emergency QR · ${activeCase.patientName}`}
          subtitle="Scan at 108 ambulance / hospital ER triage desk for instant clinical handover"
          badgeText="5-Line ER Emergency QR Card"
          filenameSlug={`manitha-er-qr-${activeCase.uhid}`}
          payload={{
            kind: 'abha_er',
            patientName: `${activeCase.patientName} (${activeCase.uhid})`,
            bloodGroup: `${elapsed.label} Post-Op`,
            abhaNumber: activeCase.abhaNumber || 'Pending',
            allergies: activeCase.diagnosisText,
            emergencyPhone: activeCase.careTeamPhone || '108',
            preferredHospital: activeCase.hospitalName,
          }}
          onNotify={onNotify}
        />
      )}
    </div>
  );
}
