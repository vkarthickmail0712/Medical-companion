import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Compass,
  ShieldCheck,
} from 'lucide-react';
import {
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';

const QA_CHECK_KEY = 'manithaneeyam_gartner_qa_priorities_v1';

interface QuadrantItem {
  name: string;
  persona: 'UI Tester' | 'Business Owner' | 'IT Admin' | 'Attender';
  readiness: number; // X axis: 0-100 Completeness of Implementation
  impact: number;    // Y axis: 0-100 Clinical / Safety / Strategic Impact
  size: number;
  note: string;
}

const QUADRANT_POINTS: QuadrantItem[] = [
  { name: 'Red-Flag Clarity & 108/ER', persona: 'UI Tester', readiness: 86, impact: 96, size: 220, note: 'Single-tap 1–10 pain, plain bleeding cues, sticky call/ER banners' },
  { name: 'WCAG 2.2 AA & Print CSS', persona: 'UI Tester', readiness: 78, impact: 76, size: 170, note: '44px touch targets, focus-visible, @media print, offline banner' },
  { name: 'Discharge Override & Trust', persona: 'Business Owner', readiness: 84, impact: 91, size: 200, note: 'Explicit disclaimer, honest DEMO badge, curated official links' },
  { name: 'IRDAI 1h / 3h SLA Tracking', persona: 'Business Owner', readiness: 72, impact: 88, size: 190, note: 'Pre-auth & discharge clocks, query validation & rejection reasons' },
  { name: 'DPDP Consent & 1-Yr Audit', persona: 'IT Admin', readiness: 68, impact: 94, size: 220, note: 'Unticked defaults, JSON export, audit notice; backend WORM pending' },
  { name: 'Server-Side RBAC & Signed URLs', persona: 'IT Admin', readiness: 58, impact: 97, size: 230, note: 'Highest remaining production-hardening priority before real PHI' },
  { name: 'CSV Formula & XSS Defense', persona: 'IT Admin', readiness: 90, impact: 80, size: 180, note: 'CSV injection escape + UTF-8 BOM + https URL validation active' },
  { name: 'Bedside Meds & Receipt Flow', persona: 'Attender', readiness: 80, impact: 89, size: 195, note: 'Edit/delete expenses, decimal rounding, allergy warning banner' },
  { name: 'Family Handoff & Tamil Copy', persona: 'Attender', readiness: 62, impact: 82, size: 175, note: 'Revoke caregiver ready; full Tamil/Hindi i18n expansion next' },
  { name: 'Anatomy, Lab & Device Atlas', persona: 'Business Owner', readiness: 92, impact: 74, size: 180, note: 'Interactive 16-point body map, physiology, lab decoder & devices' },
];

const TOP_5_PRIORITIES = [
  { id: 'p1', code: 'UI-066 · BO-014 · AT-053', title: 'Unify Urgent Red-Flag Clarity', detail: 'Non-ambiguous bleeding/fever cues, sticky above-fold Call/ER buttons & timestamped alert receipt.', status: 'Implemented in UI' },
  { id: 'p2', code: 'IT-006 · IT-011–020 · BO-040', title: 'Enforce Server-Side RBAC & Signed Media URLs', detail: 'Verify backend route guards & short-lived signed URLs for wound photos before real patient onboarding.', status: 'Pre-Launch Backend Gate' },
  { id: 'p3', code: 'UI-074 · BO-042 · IT-033', title: 'Make Discharge & Claim Math Transparent', detail: '2-decimal INR rounding, CSV formula escaping, mandatory query/rejection clauses & IRDAI SLA anchors.', status: 'Implemented' },
  { id: 'p4', code: 'UI-041 · AT-022 · AT-081', title: 'Bedside Attender Ergonomics & Print Support', detail: '44px tap targets, single-tap 1–10 pain, expense editing, @media print clean PDF views & shift notes.', status: 'Active / Expanding' },
  { id: 'p5', code: 'BO-061 · IT-071–080', title: 'Bake In DPDP Rules 2025 Auditability', detail: 'Unticked purpose-specific consents, JSON data export, account delete request & 1-yr audit retention notice.', status: 'Active / Rule 6 Ready' },
];

const PERSONA_BATCH_SUMMARY = [
  { persona: 'UI / UX Tester', range: 'UI-001–UI-100', count: 100, focus: '360px ergonomics, WCAG 2.2 AA, print CSS, Tamil/Hindi fit', color: '#0F766E' },
  { persona: 'Business Owner', range: 'BO-001–BO-100', count: 100, focus: 'Activation, trust, B2B hospital ROI, IRDAI SLA & DPDP liability', color: '#4F46E5' },
  { persona: 'IT Admin / Security', range: 'IT-001–IT-100', count: 100, focus: 'RBAC, upload safety, audit logs, NHCX/ABDM, backups & CI/CD', color: '#DC2626' },
  { persona: 'Attender / Caregiver', range: 'AT-001–AT-100', count: 100, focus: 'Bedside stress, med timing, receipts, discharge & red flags', color: '#D97706' },
];

export function ArchitectureQaMatrixView() {
  const [checked, setChecked] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(QA_CHECK_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : { p1: true, p3: true, p5: true };
    } catch {
      return { p1: true, p3: true, p5: true };
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(QA_CHECK_KEY, JSON.stringify(checked));
    } catch {
      // ignore
    }
  }, [checked]);

  const doneCount = TOP_5_PRIORITIES.filter((p) => checked[p.id]).length;

  return (
    <div className="space-y-5">
      <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1.5">
              <Compass className="w-4 h-4" />
              Gartner-Style Enterprise Architecture &amp; 4-Persona QA Readiness
            </div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0F2429] mt-0.5">
              Strategic Readiness Quadrant (Batch 1: 400 Cases Across 4 Personas)
            </h2>
            <p className="text-xs text-[#4A6066] mt-0.5 max-w-3xl">
              Plots key Manitha Neeyam capabilities across <strong>Implementation Readiness (X)</strong> vs <strong>Clinical, Safety &amp; Business Impact (Y)</strong> — clearly highlighting Leaders (top-right) and Pre-Launch Critical Gates (top-left).
            </p>
          </div>
          <span className="text-xs font-bold text-[#0F766E] tabular-nums shrink-0">
            {doneCount}/5 Launch Gates Checked
          </span>
        </div>

        {/* 4-Persona 400-Case Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PERSONA_BATCH_SUMMARY.map((item) => (
            <div key={item.persona} className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3.5 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#0F2429]">{item.persona}</span>
                <span className="text-[11px] font-extrabold tabular-nums" style={{ color: item.color }}>
                  {item.count} cases
                </span>
              </div>
              <div className="text-[10px] font-semibold text-[#4A6066] tabular-nums">{item.range}</div>
              <p className="text-[11px] text-[#4A6066] leading-snug">{item.focus}</p>
            </div>
          ))}
        </div>

        {/* Recharts Gartner-Style Quadrant Chart */}
        <div className="rounded-2xl border border-[#EEF4F4] bg-[#F6FAFA] p-3 sm:p-4 space-y-2">
          <div className="flex flex-wrap justify-between gap-2 text-[10px] font-extrabold uppercase tracking-wider text-[#4A6066] px-2">
            <span className="text-[#DC2626]">↖ High-Impact Pre-Launch Gates</span>
            <span className="text-[#0F766E]">↗ Leaders (Strong &amp; High Impact)</span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 14, right: 20, bottom: 16, left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DAE6E6" />
                <XAxis
                  type="number"
                  dataKey="readiness"
                  name="Readiness"
                  domain={[45, 100]}
                  unit="%"
                  tick={{ fontSize: 11, fill: '#4A6066' }}
                  label={{ value: 'Implementation Readiness (%) →', position: 'insideBottom', offset: -8, fontSize: 11, fill: '#4A6066' }}
                />
                <YAxis
                  type="number"
                  dataKey="impact"
                  name="Impact"
                  domain={[65, 100]}
                  unit="%"
                  tick={{ fontSize: 11, fill: '#4A6066' }}
                  label={{ value: 'Safety & Business Impact →', angle: -90, position: 'insideLeft', offset: 18, fontSize: 11, fill: '#4A6066' }}
                />
                <ZAxis type="number" dataKey="size" range={[90, 260]} />
                <ReferenceLine x={75} stroke="#0F2429" strokeDasharray="4 4" strokeOpacity={0.45} />
                <ReferenceLine y={85} stroke="#0F2429" strokeDasharray="4 4" strokeOpacity={0.45} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const p = payload[0].payload as QuadrantItem;
                    return (
                      <div className="bg-white border border-[#DAE6E6] rounded-xl shadow-md p-3 max-w-xs text-xs space-y-1">
                        <div className="font-bold text-[#0F2429]">{p.name}</div>
                        <div className="text-[11px] font-semibold text-[#0F766E]">{p.persona}</div>
                        <div className="text-[11px] text-[#4A6066] tabular-nums">
                          Readiness: <strong>{p.readiness}%</strong> · Impact: <strong>{p.impact}%</strong>
                        </div>
                        <p className="text-[11px] text-[#4A6066] leading-snug">{p.note}</p>
                      </div>
                    );
                  }}
                />
                <Scatter
                  name="Manitha Neeyam Pillars"
                  data={QUADRANT_POINTS}
                  fill="#0F766E"
                  fillOpacity={0.85}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-between gap-2 text-[10px] font-extrabold uppercase tracking-wider text-[#4A6066] px-2">
            <span>↙ Planned / Niche</span>
            <span className="text-[#4F46E5]">↘ Solid Differentiators</span>
          </div>
        </div>
      </section>

      {/* Top 5 Cross-Persona Fix Priorities Checklist */}
      <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
        <h3 className="font-display text-base font-extrabold text-[#0F2429]">
          Top 5 Cross-Persona Fix Priorities Before Production Launch
        </h3>
        <div className="space-y-2.5">
          {TOP_5_PRIORITIES.map((p) => {
            const done = Boolean(checked[p.id]);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setChecked((prev) => ({ ...prev, [p.id]: !prev[p.id] }))}
                className={`w-full text-left rounded-xl border p-3.5 flex items-start gap-3 transition-colors ${
                  done ? 'bg-[#F0FDFA] border-teal-200' : 'bg-[#F6FAFA] border-[#DAE6E6] hover:border-[#0F766E]'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="w-5 h-5 text-[#0F766E] shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-5 h-5 text-[#9FB4B4] shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-[#0F766E] tabular-nums">{p.code}</span>
                    <span className="font-semibold text-[#4A6066]">{p.status}</span>
                  </div>
                  <div className="text-sm font-bold text-[#0F2429]">{p.title}</div>
                  <p className="text-xs text-[#4A6066] leading-relaxed">{p.detail}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="bg-[#EEF4F4]/70 rounded-xl px-4 py-3 text-[11px] text-[#4A6066] flex items-start gap-2 leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
        <span>
          <strong className="text-[#0F2429]">Architecture Honesty Note:</strong> Quadrant positions represent internal pre-launch engineering self-assessment inspired by Gartner-style quadrant layout (not an official Gartner report). Complete backend server-side RBAC, signed private storage URLs, and WORM audit storage prior to live PHI traffic.
        </span>
      </div>
    </div>
  );
}
