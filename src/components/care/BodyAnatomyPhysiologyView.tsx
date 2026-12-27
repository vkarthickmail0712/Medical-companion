import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  FlaskConical,
  HeartPulse,
  PlayCircle,
  RotateCcw,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import {
  ANATOMY_HOTSPOTS,
  PHYSIOLOGY_SYSTEMS,
  type BodySide,
} from '../../data/bodyAnatomyPhysiology';
import type { ServiceType } from '../../types';
import { WorkflowStepper } from '../shared/WorkflowStepper';

interface BodyAnatomyPhysiologyViewProps {
  onBookAssist: (serviceType: ServiceType, addons: string[], note: string) => void;
  onOpenSymptomFinder: () => void;
}

export function BodyAnatomyPhysiologyView({
  onBookAssist,
  onOpenSymptomFinder,
}: BodyAnatomyPhysiologyViewProps) {
  const [mode, setMode] = useState<'anatomy' | 'physiology'>('anatomy');
  const [side, setSide] = useState<BodySide>('front');
  const [selectedSpotId, setSelectedSpotId] = useState<string>('heart');
  const [selectedPhysId, setSelectedPhysId] = useState<string>('cardiovascular');

  const activeSpot = useMemo(
    () => ANATOMY_HOTSPOTS.find((h) => h.id === selectedSpotId) || ANATOMY_HOTSPOTS[0],
    [selectedSpotId],
  );

  const visibleSpots = useMemo(
    () => ANATOMY_HOTSPOTS.filter((h) => h.side === side),
    [side],
  );

  const activePhys = useMemo(
    () => PHYSIOLOGY_SYSTEMS.find((p) => p.id === selectedPhysId) || PHYSIOLOGY_SYSTEMS[0],
    [selectedPhysId],
  );

  const jumpToSpotPhysiology = (physId: string) => {
    setSelectedPhysId(physId);
    setMode('physiology');
  };

  return (
    <div className="space-y-5">
      <WorkflowStepper
        title="Interactive Body Anatomy & Physiology · Click Point → Check Department → Ask for Assist"
        activeStepNumber={mode === 'anatomy' ? 1 : 3}
        steps={[
          { id: 'an1', step: 1, label: 'Tap Body Point', hint: '16 front/back zones', onClick: () => setMode('anatomy') },
          { id: 'an2', step: 2, label: 'Check Recurring Issues', hint: 'Dept + tests + flags' },
          { id: 'an3', step: 3, label: 'Study Physiology', hint: '10 organ loops', onClick: () => setMode('physiology') },
          { id: 'an4', step: 4, label: 'Find Specialist', hint: 'Symptom finder', onClick: onOpenSymptomFinder },
          {
            id: 'an5',
            step: 5,
            label: 'Ask for Assist',
            hint: 'Book OPD escort',
            onClick: () => onBookAssist(activeSpot.recommendedService, ['report_collection'], activeSpot.assistPrompt),
          },
        ]}
      />

      {/* Mode Switcher */}
      <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0F2429]">
            Interactive Human Body Anatomy &amp; Physiology Atlas
          </h2>
          <p className="text-xs text-[#4A6066] mt-0.5">
            Click any point on the Front or Back body map to discover which hospital department to visit, recurring problems to check, key lab tests, and one-tap assistance.
          </p>
        </div>

        <div className="flex p-1 bg-[#EEF4F4] rounded-xl shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setMode('anatomy')}
            className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
              mode === 'anatomy' ? 'bg-white text-[#0F2429] shadow-sm' : 'text-[#4A6066]'
            }`}
          >
            <Stethoscope className="w-4 h-4 text-[#0F766E]" />
            Anatomy Map
          </button>
          <button
            type="button"
            onClick={() => setMode('physiology')}
            className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
              mode === 'physiology' ? 'bg-white text-[#0F2429] shadow-sm' : 'text-[#4A6066]'
            }`}
          >
            <Activity className="w-4 h-4 text-[#0F766E]" />
            Physiology Systems
          </button>
        </div>
      </section>

      {/* ANATOMY MAP MODE */}
      {mode === 'anatomy' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Interactive SVG Silhouette */}
          <div className="lg:col-span-5 bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex p-1 bg-[#EEF4F4] rounded-xl">
                {(['front', 'back'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setSide(s);
                      const first = ANATOMY_HOTSPOTS.find((h) => h.side === s);
                      if (first) setSelectedSpotId(first.id);
                    }}
                    className={`min-h-[36px] px-3.5 rounded-lg text-xs font-semibold capitalize ${
                      side === s ? 'bg-[#0F2429] text-white' : 'text-[#4A6066]'
                    }`}
                  >
                    {s} View
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  const nextSide = side === 'front' ? 'back' : 'front';
                  setSide(nextSide);
                  const first = ANATOMY_HOTSPOTS.find((h) => h.side === nextSide);
                  if (first) setSelectedSpotId(first.id);
                }}
                className="min-h-[36px] px-3 rounded-xl border border-[#DAE6E6] text-[11px] font-semibold text-[#0F766E] inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Flip Body
              </button>
            </div>

            <div className="rounded-2xl bg-[#F6FAFA] border border-[#EEF4F4] p-2 flex justify-center">
              <svg
                viewBox="0 0 280 510"
                className="w-full max-w-[300px] h-auto select-none"
                role="img"
                aria-label={`Interactive human body ${side} anatomy map`}
              >
                {/* Clean medical human silhouette */}
                <g fill="#E2EEEE" stroke="#B6CCCC" strokeWidth="2">
                  {/* Head */}
                  <ellipse cx="140" cy="52" rx="30" ry="36" />
                  {/* Neck */}
                  <rect x="126" y="84" width="28" height="24" rx="8" />
                  {/* Torso */}
                  <path d="M 96 112 C 110 104, 170 104, 184 112 L 194 148 L 182 280 C 176 306, 104 306, 98 280 L 86 148 Z" />
                  {/* Left Arm */}
                  <path d="M 94 118 C 76 122, 70 144, 66 206 L 56 286 C 55 298, 72 300, 74 288 L 88 214 L 96 154 Z" />
                  {/* Right Arm */}
                  <path d="M 186 118 C 204 122, 210 144, 214 206 L 224 286 C 225 298, 208 300, 206 288 L 192 214 L 184 154 Z" />
                  {/* Left Leg */}
                  <path d="M 102 290 L 98 468 C 98 482, 126 482, 128 468 L 136 306 Z" />
                  {/* Right Leg */}
                  <path d="M 178 290 L 182 468 C 182 482, 154 482, 152 468 L 144 306 Z" />
                </g>

                {/* Subtle spine/centerline cue for Back view */}
                {side === 'back' && (
                  <line x1="140" y1="108" x2="140" y2="290" stroke="#9FB4B4" strokeWidth="3" strokeDasharray="6 6" />
                )}

                {/* Subtle heart/lung silhouette hints for Front view */}
                {side === 'front' && (
                  <g fill="none" stroke="#B6CCCC" strokeWidth="1.2" opacity="0.65">
                    <ellipse cx="122" cy="154" rx="20" ry="26" />
                    <ellipse cx="158" cy="154" rx="20" ry="26" />
                  </g>
                )}

                {/* Interactive Hotspots */}
                {visibleSpots.map((spot) => {
                  const isActive = spot.id === selectedSpotId;
                  return (
                    <g
                      key={spot.id}
                      onClick={() => setSelectedSpotId(spot.id)}
                      style={{ cursor: 'pointer' }}
                    >
                      {isActive && (
                        <circle
                          cx={spot.x}
                          cy={spot.y}
                          r="18"
                          fill={spot.color}
                          fillOpacity="0.22"
                        />
                      )}
                      <circle
                        cx={spot.x}
                        cy={spot.y}
                        r={isActive ? 11 : 8.5}
                        fill={isActive ? spot.color : '#FFFFFF'}
                        stroke={spot.color}
                        strokeWidth={isActive ? 3 : 2.5}
                      />
                      <circle
                        cx={spot.x}
                        cy={spot.y}
                        r="3"
                        fill={isActive ? '#FFFFFF' : spot.color}
                      />
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Thumb-accessible Zone Buttons */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wide text-[#4A6066]">
                All Body Points ({ANATOMY_HOTSPOTS.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ANATOMY_HOTSPOTS.map((spot) => {
                  const isActive = spot.id === selectedSpotId;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => {
                        setSide(spot.side);
                        setSelectedSpotId(spot.id);
                      }}
                      className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                        isActive
                          ? 'text-white border-transparent'
                          : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
                      }`}
                      style={isActive ? { backgroundColor: spot.color } : undefined}
                    >
                      {spot.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Selected Body Point Action & Department Card */}
          <div className="lg:col-span-7 bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-extrabold uppercase tracking-wide" style={{ color: activeSpot.color }}>
                  {activeSpot.side.toUpperCase()} · {activeSpot.region}
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2429]">
                  {activeSpot.label}
                </h3>
                <div className="text-sm font-semibold text-[#0F766E]">
                  Department to Check: {activeSpot.department} ({activeSpot.specialist})
                </div>
              </div>
              <button
                type="button"
                onClick={() => jumpToSpotPhysiology(activeSpot.linkedPhysiologyId)}
                className="min-h-[38px] px-3.5 rounded-xl bg-[#EEF4F4] hover:bg-[#DAE6E6] text-[#0F2429] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 self-start"
              >
                <Activity className="w-3.5 h-3.5 text-[#0F766E]" />
                See Physiology
              </button>
            </div>

            {/* Common Recurring Problems */}
            <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-4 space-y-2">
              <div className="text-xs font-bold text-[#0F2429]">
                Common Recurring Problems to Check
              </div>
              <ul className="list-disc pl-5 text-xs text-[#0F2429]/90 space-y-1 leading-relaxed">
                {activeSpot.commonRecurringProblems.map((prob) => (
                  <li key={prob}>{prob}</li>
                ))}
              </ul>
            </div>

            {/* Red Flags */}
            <div className="rounded-xl bg-[#FEF2F2] border border-red-200 p-4 space-y-1.5">
              <div className="text-xs font-bold text-[#DC2626] inline-flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                Urgent Red Flags (Do Not Wait — Call 108 / Reach ER)
              </div>
              <ul className="list-disc pl-5 text-xs text-[#991B1B] space-y-1 leading-relaxed">
                {activeSpot.redFlags.map((flag) => (
                  <li key={flag}>{flag}</li>
                ))}
              </ul>
            </div>

            {/* Key Tests */}
            <div className="rounded-xl bg-[#F0FDFA] border border-teal-100 p-4 space-y-1.5">
              <div className="text-xs font-bold text-[#0F766E] inline-flex items-center gap-1.5">
                <FlaskConical className="w-4 h-4" />
                Common Screening &amp; Diagnostic Tests
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeSpot.keyTestsToCheck.map((test) => (
                  <span
                    key={test}
                    className="rounded-lg bg-white border border-teal-200 px-2.5 py-1 text-[11px] font-semibold text-[#0F2429]"
                  >
                    {test}
                  </span>
                ))}
              </div>
            </div>

            <div className="text-xs text-[#4A6066] leading-relaxed">
              <strong className="text-[#0F2429]">Everyday Self-Care Tip:</strong> {activeSpot.quickSelfCare}
            </div>

            {/* Ask for Assistance Call-to-Action Strip */}
            <div className="pt-3 border-t border-[#EEF4F4] bg-[#F6FAFA] -mx-4 -mb-4 sm:-mx-6 sm:-mb-6 p-4 sm:p-5 rounded-b-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-extrabold text-[#0F2429]">
                  Need assistance checking your {activeSpot.label}?
                </div>
                <div className="text-[11px] text-[#4A6066]">
                  We can arrange a verified hospital escort for {activeSpot.department} or help pick the right specialist.
                </div>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onBookAssist(activeSpot.recommendedService, ['report_collection'], activeSpot.assistPrompt)}
                  className="min-h-[42px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold"
                >
                  Ask for Assist &amp; Book
                </button>
                <button
                  type="button"
                  onClick={onOpenSymptomFinder}
                  className="min-h-[42px] px-4 rounded-xl border border-[#DAE6E6] bg-white text-[#0F2429] text-xs font-semibold"
                >
                  Find Doctors
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PHYSIOLOGY SYSTEMS MODE */}
      {mode === 'physiology' && (
        <div className="space-y-4">
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {PHYSIOLOGY_SYSTEMS.map((sys) => {
              const isSelected = sys.id === selectedPhysId;
              return (
                <button
                  key={sys.id}
                  type="button"
                  onClick={() => setSelectedPhysId(sys.id)}
                  className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                    isSelected
                      ? 'text-white border-transparent'
                      : 'bg-white text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
                  }`}
                  style={isSelected ? { backgroundColor: sys.color } : undefined}
                >
                  {sys.name}
                </button>
              );
            })}
          </div>

          <section
            className="bg-white border rounded-2xl p-4 sm:p-6 space-y-5"
            style={{ borderColor: activePhys.border }}
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wide inline-flex items-center gap-1.5" style={{ color: activePhys.color }}>
                  <HeartPulse className="w-4 h-4" />
                  Human Physiology System
                </div>
                <h3 className="font-display text-xl font-extrabold text-[#0F2429] mt-0.5">
                  {activePhys.name}
                </h3>
                <p className="text-xs text-[#4A6066] mt-0.5">{activePhys.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => onBookAssist('hospital_escort', ['report_collection'], `OPD escort for ${activePhys.linkedDepartment}`)}
                className="min-h-[40px] px-4 rounded-xl text-white text-xs font-semibold shrink-0 self-start"
                style={{ backgroundColor: activePhys.color }}
              >
                Book {activePhys.linkedDepartment.split('/')[0].trim()} Assist
              </button>
            </div>

            <p className="text-xs sm:text-sm text-[#0F2429]/90 leading-relaxed">
              {activePhys.coreFunction}
            </p>

            {/* Homeostatic Feedback Loop Strip */}
            <div
              className="rounded-xl border p-4 space-y-2.5"
              style={{ backgroundColor: activePhys.softBg, borderColor: activePhys.border }}
            >
              <div className="text-[11px] font-extrabold uppercase tracking-wide text-[#0F2429]">
                Homeostatic Negative-Feedback Loop
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {activePhys.homeostasisLoop.map((step, idx) => (
                  <div key={step} className="inline-flex items-center gap-1.5">
                    <span className="rounded-lg bg-white border border-black/10 px-3 py-1.5 text-[11px] font-bold text-[#0F2429]">
                      <span className="mr-1 tabular-nums" style={{ color: activePhys.color }}>{idx + 1}.</span>
                      {step}
                    </span>
                    {idx < activePhys.homeostasisLoop.length - 1 && (
                      <ArrowRight className="w-3.5 h-3.5 text-[#4A6066] shrink-0" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Key Normal Values */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {activePhys.normalParameters.map((np) => (
                <div key={np.label} className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3">
                  <div className="text-[11px] font-medium text-[#4A6066]">{np.label}</div>
                  <div className="font-display text-sm sm:text-base font-extrabold text-[#0F2429] tabular-nums mt-0.5">
                    {np.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Pathophysiology Link */}
            <div className="rounded-xl bg-[#FFFBEB] border border-amber-200 p-4 space-y-1.5">
              <div className="text-xs font-bold text-[#92400E]">
                What Happens When This System Fails (Clinical Link)
              </div>
              <ul className="list-disc pl-5 text-xs text-[#0F2429]/90 space-y-1">
                {activePhys.whenItFails.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            {/* Links */}
            <div className="pt-2 border-t border-[#EEF4F4] flex flex-wrap gap-2">
              <a
                href={activePhys.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[38px] px-3.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <PlayCircle className="w-4 h-4" />
                {activePhys.youtubeLabel}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={activePhys.refUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[38px] px-3.5 rounded-xl bg-[#E6F4F3] hover:bg-teal-100 text-[#0F766E] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                {activePhys.refLabel}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </section>
        </div>
      )}

      <div className="bg-[#EEF4F4]/70 rounded-xl px-4 py-3 text-[11px] text-[#4A6066] flex items-start gap-2 leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
        <span>
          <strong className="text-[#0F2429]">Guidance Notice:</strong> This interactive anatomy &amp; physiology atlas is designed for patient orientation and student education — it is not a medical diagnosis. Always consult the recommended specialist for recurring symptoms, and call <strong className="text-[#0F2429]">108 / 112</strong> immediately for emergency red flags.
        </span>
      </div>
    </div>
  );
}
