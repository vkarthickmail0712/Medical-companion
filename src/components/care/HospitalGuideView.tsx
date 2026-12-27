import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronRight,
  Circle,
  ClipboardCheck,
  Clock,
  ExternalLink,
  FlaskConical,
  Network,
  PhoneCall,
  RotateCcw,
  Search,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import {
  HEALING_PREP_CHECKLISTS,
  HOSPITAL_JOURNEY_STEPS,
  INDIA_DEPARTMENTS_DIRECTORY,
  INDIA_DIAGNOSTICS_CATALOG,
  INDIA_HEALTHCARE_SYSTEMS,
  type DiagnosticTestInfo,
} from '../../data/indiaHealthcareGuide';
import type { ServiceType } from '../../types';

const PREP_STORAGE_KEY = 'manithaneeyam_healing_prep_v1';

type GuideSection = 'journey' | 'prep' | 'diagnostics' | 'india_systems';

interface HospitalGuideViewProps {
  onBookSupport: (serviceType: ServiceType, addons: string[], note?: string) => void;
  onOpenDepartmentMap: (careDeptId?: string) => void;
  onOpenRecoveryTracker: () => void;
}

const DIAG_CATEGORY_LABELS: Record<'all' | DiagnosticTestInfo['category'], string> = {
  all: 'All (28)',
  blood_lab: 'Blood & Urine (14)',
  imaging: 'Imaging Scans (6)',
  cardiac_resp: 'Cardiac & Lung (5)',
  pathology_scope: 'Biopsy & Scopes (3)',
};

export function HospitalGuideView({
  onBookSupport,
  onOpenDepartmentMap,
  onOpenRecoveryTracker,
}: HospitalGuideViewProps) {
  const [section, setSection] = useState<GuideSection>('journey');
  const [activeStepId, setActiveStepId] = useState<string>(HOSPITAL_JOURNEY_STEPS[0].id);

  // Prep checklist state persisted locally
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(PREP_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(PREP_STORAGE_KEY, JSON.stringify(checkedMap));
    } catch {
      // ignore storage errors
    }
  }, [checkedMap]);

  // Diagnostics filters
  const [diagSearch, setDiagSearch] = useState('');
  const [diagCategory, setDiagCategory] = useState<'all' | DiagnosticTestInfo['category']>('all');

  // Departments filter
  const [deptSearch, setDeptSearch] = useState('');

  const activeStep = useMemo(
    () => HOSPITAL_JOURNEY_STEPS.find((s) => s.id === activeStepId) || HOSPITAL_JOURNEY_STEPS[0],
    [activeStepId],
  );

  const totalPrepItems = useMemo(
    () => HEALING_PREP_CHECKLISTS.reduce((sum, g) => sum + g.items.length, 0),
    [],
  );
  const completedPrepItems = useMemo(
    () => Object.values(checkedMap).filter(Boolean).length,
    [checkedMap],
  );
  const prepPct = Math.round((completedPrepItems / Math.max(1, totalPrepItems)) * 100);

  const filteredDiagnostics = useMemo(() => {
    const q = diagSearch.trim().toLowerCase();
    return INDIA_DIAGNOSTICS_CATALOG.filter((d) => {
      if (diagCategory !== 'all' && d.category !== diagCategory) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.shortCode.toLowerCase().includes(q) ||
        d.department.toLowerCase().includes(q) ||
        d.whatItChecks.toLowerCase().includes(q)
      );
    });
  }, [diagSearch, diagCategory]);

  const filteredDepts = useMemo(() => {
    const q = deptSearch.trim().toLowerCase();
    if (!q) return INDIA_DEPARTMENTS_DIRECTORY;
    return INDIA_DEPARTMENTS_DIRECTORY.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.focus.toLowerCase().includes(q) ||
        d.commonSymptoms.some((s) => s.toLowerCase().includes(q)) ||
        d.commonTests.some((t) => t.toLowerCase().includes(q)),
    );
  }, [deptSearch]);

  const togglePrepItem = (key: string) => {
    setCheckedMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="bg-white border border-[#DAE6E6] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2429] tracking-tight">
              How Indian Hospitals Work &amp; Healing Guide
            </h1>
            <p className="text-xs sm:text-sm text-[#4A6066] leading-relaxed">
              One complete reference for patients and families in India: every step from OPD token to home healing, an interactive recovery preparation checklist, 28 lab tests &amp; scans, 18 departments, and ABDM/NHCX/insurance standards.
            </p>
          </div>
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs shrink-0 flex items-start gap-2.5">
            <PhoneCall className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-[#DC2626]">Medical Emergency in India</div>
              <div className="text-[#0F2429] tabular-nums mt-0.5">
                Ambulance: <strong>108</strong> · National Emergency: <strong>112</strong>
              </div>
              <div className="text-[11px] text-[#4A6066]">Go directly to nearest ER for chest pain, stroke signs, or heavy bleeding.</div>
            </div>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {([
            ['journey', 'How Hospitals Work (7 Steps)', BookOpen],
            ['prep', `Prepare for Healing (${prepPct}%)`, ClipboardCheck],
            ['diagnostics', 'Diagnostics & Labs (28)', FlaskConical],
            ['india_systems', 'Depts & India Standards', Building2],
          ] as const).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSection(key)}
              className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 border transition-colors ${
                section === key
                  ? 'bg-[#0F766E] text-white border-[#0F766E]'
                  : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 1: 7-STEP HOSPITAL JOURNEY */}
      {section === 'journey' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Step rail */}
          <div className="lg:col-span-4 bg-white border border-[#DAE6E6] rounded-2xl p-3 space-y-1">
            {HOSPITAL_JOURNEY_STEPS.map((st) => {
              const selected = st.id === activeStep.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setActiveStepId(st.id)}
                  className={`w-full min-h-[52px] px-3 py-2.5 rounded-xl text-left flex items-center gap-3 transition-colors ${
                    selected
                      ? 'bg-[#E6F4F3] text-[#0F2429]'
                      : 'hover:bg-[#F6FAFA] text-[#4A6066]'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-full text-xs font-bold inline-flex items-center justify-center shrink-0 tabular-nums ${
                      selected ? 'bg-[#0F766E] text-white' : 'bg-[#EEF4F4] text-[#0F2429]'
                    }`}
                  >
                    {st.stepNumber}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className={`text-xs font-bold truncate ${selected ? 'text-[#0F766E]' : 'text-[#0F2429]'}`}>
                      {st.shortTitle}
                    </div>
                    <div className="text-[11px] text-[#4A6066] tabular-nums">{st.durationLabel}</div>
                  </div>
                  <ChevronRight className={`w-4 h-4 shrink-0 ${selected ? 'text-[#0F766E]' : 'text-[#9FB4B4]'}`} />
                </button>
              );
            })}
          </div>

          {/* Right: Active Step Details */}
          <div className="lg:col-span-8 bg-white border border-[#DAE6E6] rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[#EEF4F4] pb-4">
              <div>
                <div className="text-xs font-semibold text-[#0F766E] tabular-nums">
                  Step {activeStep.stepNumber} of {HOSPITAL_JOURNEY_STEPS.length} · Typical time: {activeStep.durationLabel}
                </div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#0F2429] mt-0.5">
                  {activeStep.title}
                </h2>
                <p className="text-xs sm:text-sm text-[#4A6066] mt-1 leading-relaxed">{activeStep.summary}</p>
              </div>
            </div>

            <div className="text-xs bg-[#F6FAFA] border border-[#EEF4F4] rounded-xl px-4 py-3">
              <span className="font-semibold text-[#0F2429]">Who you talk to: </span>
              <span className="text-[#4A6066]">{activeStep.whoToTalkTo}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#EEF4F4] p-4 space-y-2">
                <h3 className="text-xs font-bold text-[#0F2429]">What Actually Happens</h3>
                <ul className="space-y-1.5 text-xs text-[#4A6066] list-disc pl-4 leading-relaxed">
                  {activeStep.whatHappens.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-[#EEF4F4] p-4 space-y-2">
                <h3 className="text-xs font-bold text-[#0F2429]">Documents to Carry</h3>
                <ul className="space-y-1.5 text-xs text-[#4A6066] list-disc pl-4 leading-relaxed">
                  {activeStep.documentsNeeded.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-amber-50/70 border border-amber-200/80 p-4 space-y-2">
                <h3 className="text-xs font-bold text-amber-900 inline-flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Common Mistakes to Avoid
                </h3>
                <ul className="space-y-1.5 text-xs text-amber-900/90 list-disc pl-4 leading-relaxed">
                  {activeStep.commonMistakes.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl bg-[#E6F4F3]/60 border border-[#0F766E]/25 p-4 space-y-2">
                <h3 className="text-xs font-bold text-[#0F766E] inline-flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5" />
                  How a Manitha Neeyam Attender Helps
                </h3>
                <ul className="space-y-1.5 text-xs text-[#0F2429] list-disc pl-4 leading-relaxed">
                  {activeStep.attenderSupport.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EEF4F4]">
              <button
                type="button"
                onClick={onOpenRecoveryTracker}
                className="min-h-[42px] px-4 rounded-xl border border-[#DAE6E6] hover:border-[#0F766E] text-xs font-semibold text-[#0F2429] inline-flex items-center gap-1.5"
              >
                <Activity className="w-4 h-4 text-[#0F766E]" />
                Open Recovery Tracker
              </button>
              <button
                type="button"
                onClick={() =>
                  onBookSupport(
                    activeStep.recommendedService,
                    activeStep.recommendedAddons,
                    `Step ${activeStep.stepNumber}: ${activeStep.shortTitle} support selected.`,
                  )
                }
                className="min-h-[42px] px-5 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold"
              >
                Book Attender for {activeStep.shortTitle}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: PREPARE FOR HEALING CHECKLIST */}
      {section === 'prep' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <h2 className="font-display text-base font-bold text-[#0F2429]">
                  Healing &amp; Recovery Readiness Checklist
                </h2>
                <p className="text-xs text-[#4A6066] mt-0.5">
                  Tick items as you prepare — saved automatically on this device.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCheckedMap({})}
                className="min-h-[38px] px-3 rounded-xl border border-[#DAE6E6] hover:border-[#0F766E] text-xs font-semibold text-[#4A6066] inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
            <div className="flex items-center justify-between text-xs pt-1">
              <span className="font-medium text-[#0F2429]">Overall Progress</span>
              <span className="font-bold text-[#0F766E] tabular-nums">
                {completedPrepItems} / {totalPrepItems} ready ({prepPct}%)
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-[#EEF4F4] overflow-hidden">
              <div className="h-full rounded-full bg-[#0F766E] transition-all" style={{ width: `${prepPct}%` }} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {HEALING_PREP_CHECKLISTS.map((group) => (
              <div key={group.id} className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
                <div>
                  <h3 className="font-display text-sm font-bold text-[#0F2429]">{group.title}</h3>
                  <p className="text-xs text-[#4A6066] mt-0.5">{group.subtitle}</p>
                </div>
                <div className="divide-y divide-[#EEF4F4]">
                  {group.items.map((item, idx) => {
                    const key = `${group.id}:${idx}`;
                    const done = Boolean(checkedMap[key]);
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => togglePrepItem(key)}
                        className="w-full py-2.5 flex items-start gap-2.5 text-left hover:bg-[#F6FAFA] rounded-lg px-1.5 transition-colors"
                      >
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-4 h-4 text-[#9FB4B4] shrink-0 mt-0.5" />
                        )}
                        <span className={`text-xs leading-relaxed ${done ? 'line-through text-[#4A6066]' : 'text-[#0F2429]'}`}>
                          {item}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 3: INDIA DIAGNOSTICS & LAB TESTS DIRECTORY */}
      {section === 'diagnostics' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#4A6066] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={diagSearch}
                  onChange={(e) => setDiagSearch(e.target.value)}
                  placeholder="Search CBC, MRI, Dengue, HbA1c, Echo, Biopsy, Thyroid..."
                  className="w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
                />
              </div>
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-0.5">
              {(['all', 'blood_lab', 'imaging', 'cardiac_resp', 'pathology_scope'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setDiagCategory(cat)}
                  className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border ${
                    diagCategory === cat
                      ? 'bg-[#0F2429] text-white border-[#0F2429]'
                      : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6]'
                  }`}
                >
                  {DIAG_CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredDiagnostics.map((test) => (
              <div
                key={test.id}
                className="bg-white border border-[#DAE6E6] rounded-2xl p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#0F766E] font-mono">{test.shortCode}</span>
                    <span className="text-xs font-bold text-[#0F2429] tabular-nums">{test.priceRangeINR}</span>
                  </div>
                  <h3 className="font-display text-sm font-bold text-[#0F2429] leading-snug">{test.name}</h3>
                  <div className="text-[11px] text-[#4A6066]">{test.department}</div>
                  <p className="text-xs text-[#4A6066] leading-relaxed">{test.whatItChecks}</p>
                  <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-2.5 text-[11px] space-y-1">
                    <div>
                      <strong className="text-[#0F2429]">Prep: </strong>
                      <span className="text-[#4A6066]">{test.prep}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[#4A6066] tabular-nums">
                      <Clock className="w-3 h-3 text-[#0F766E]" />
                      <span>Report TAT: {test.tat} · {test.sampleOrMethod}</span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onBookSupport(
                      'hospital_escort',
                      [test.recommendedAddon],
                      `Diagnostic escort selected for ${test.name}.`,
                    )
                  }
                  className="w-full min-h-[38px] rounded-xl bg-[#E6F4F3] hover:bg-teal-100 text-[#0F766E] text-xs font-semibold"
                >
                  Book Escort for {test.shortCode}
                </button>
              </div>
            ))}
          </div>

          <p className="text-[11px] text-[#4A6066] bg-[#EEF4F4]/70 rounded-xl px-4 py-3 leading-relaxed">
            Estimated INR price ranges reflect typical private NABL-accredited diagnostic centers in Chennai and metro India; government hospitals and scheme-empanelled centers offer lower or subsidized rates. Always confirm fasting instructions with your treating doctor or lab before the test.
          </p>
        </div>
      )}

      {/* SECTION 4: 18 INDIAN HOSPITAL DEPARTMENTS + INDIA STANDARDS */}
      {section === 'india_systems' && (
        <div className="space-y-5">
          {/* Departments directory */}
          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold text-[#0F2429]">
                  Indian Hospital Departments Directory (18)
                </h2>
                <p className="text-xs text-[#4A6066]">
                  Covers core inpatient, OPD, diagnostic, and super-specialty departments across Indian multi-specialty hospitals.
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-[#4A6066] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={deptSearch}
                  onChange={(e) => setDeptSearch(e.target.value)}
                  placeholder="Search department, symptom, or test..."
                  className="w-full min-h-[40px] pl-9 pr-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredDepts.map((d) => (
                <div key={d.id} className="rounded-xl border border-[#EEF4F4] bg-[#F6FAFA]/60 p-3.5 space-y-2.5 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <h3 className="text-xs font-bold text-[#0F2429]">{d.name}</h3>
                    <p className="text-[11px] text-[#4A6066] leading-relaxed">{d.focus}</p>
                    <div className="text-[11px] text-[#0F2429] pt-0.5">
                      <span className="font-semibold">Common symptoms: </span>
                      <span className="text-[#4A6066]">{d.commonSymptoms.join(', ')}</span>
                    </div>
                    <div className="text-[11px] text-[#0F2429]">
                      <span className="font-semibold">Key tests: </span>
                      <span className="text-[#4A6066]">{d.commonTests.join(', ')}</span>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-[#E6EFEF] space-y-2">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <a
                        href={d.helpfulUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-semibold text-[#0F766E] inline-flex items-center gap-1 hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        {d.helpfulLabel}
                      </a>
                      {d.linkedCareDeptId && (
                        <button
                          type="button"
                          onClick={() => onOpenDepartmentMap(d.linkedCareDeptId)}
                          className="text-[11px] font-semibold text-[#0F2429] inline-flex items-center gap-1 hover:text-[#0F766E] hover:underline"
                        >
                          <Network className="w-3.5 h-3.5 shrink-0" />
                          Mind Map
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onBookSupport(
                          'hospital_escort',
                          ['report_collection'],
                          `OPD & care support for ${d.name}`,
                        )
                      }
                      className="w-full min-h-[38px] rounded-xl bg-[#E6F4F3] hover:bg-teal-100 text-[#0F766E] text-xs font-semibold transition-colors"
                    >
                      Book Dept Attender
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* India Digital Health, Schemes & Accreditation Standards */}
          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#0F766E]" />
              <div>
                <h2 className="font-display text-base font-bold text-[#0F2429]">
                  India Healthcare Standards, Schemes &amp; Quality Bodies
                </h2>
                <p className="text-xs text-[#4A6066]">
                  Official public portals and digital health frameworks referenced across Manitha Neeyam.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {INDIA_HEALTHCARE_SYSTEMS.map((std) => (
                <div key={std.id} className="rounded-xl border border-[#DAE6E6] p-4 space-y-1.5 flex flex-col justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-[#0F766E]">{std.acronym}</span>
                      <span className="text-[#4A6066]">{std.category}</span>
                    </div>
                    <h3 className="text-xs font-bold text-[#0F2429]">{std.title}</h3>
                    <p className="text-xs text-[#4A6066] leading-relaxed">{std.summary}</p>
                  </div>
                  <a
                    href={std.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pt-2 text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1 hover:underline self-start"
                  >
                    Visit official portal
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ))}
            </div>

            <p className="text-[11px] text-[#4A6066] bg-[#EEF4F4]/70 rounded-xl px-4 py-3 leading-relaxed">
              Educational reference only — hospital workflows, insurance sub-limits, scheme eligibility, and diagnostic protocols vary by facility and policy terms. Always rely on your treating physician, hospital admission desk, and official government portals for final clinical or coverage decisions.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
