import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  ExternalLink,
  Flower2,
  Leaf,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import {
  AYUSH_HEALING_SYSTEMS,
  AYUSH_HOSPITALS_DIRECTORY,
  DRUG_HERB_SAFETY_MATRIX,
  type HospitalTier,
} from '../../data/ayushAndHealing';
import { WorkflowStepper } from '../shared/WorkflowStepper';

const SYSTEM_TABS = [
  'all',
  ...AYUSH_HEALING_SYSTEMS.map((s) => s.id),
] as const;

const TIER_OPTIONS: Array<'All' | HospitalTier> = [
  'All',
  'Apex / National Institute',
  'Govt Teaching & State Hospital',
  'Accredited Heritage / Specialty Center',
];

interface AyushAndHealingViewProps {
  onBookEscort: (note: string) => void;
}

export function AyushAndHealingView({ onBookEscort }: AyushAndHealingViewProps) {
  const [selectedSystemId, setSelectedSystemId] = useState<string>('siddha');
  const [hospitalSearch, setHospitalSearch] = useState('');
  const [tierFilter, setTierFilter] = useState<'All' | HospitalTier>('All');

  const activeSystems = useMemo(() => {
    if (selectedSystemId === 'all') return AYUSH_HEALING_SYSTEMS;
    return AYUSH_HEALING_SYSTEMS.filter((s) => s.id === selectedSystemId);
  }, [selectedSystemId]);

  const filteredHospitals = useMemo(() => {
    const q = hospitalSearch.trim().toLowerCase();
    return AYUSH_HOSPITALS_DIRECTORY.filter((h) => {
      if (tierFilter !== 'All' && h.classification !== tierFilter) return false;
      if (selectedSystemId !== 'all') {
        const sysName = AYUSH_HEALING_SYSTEMS.find((s) => s.id === selectedSystemId)?.name.toLowerCase() || '';
        const keyWord = selectedSystemId === 'naturopathy'
          ? 'naturopathy'
          : selectedSystemId === 'other_healing'
            ? 'sowa'
            : selectedSystemId;
        if (!h.system.toLowerCase().includes(keyWord) && !h.system.toLowerCase().includes(sysName.split(' ')[0])) {
          // If no direct match for other_healing, keep showing Sowa-Rigpa hub
          if (selectedSystemId !== 'other_healing') return false;
        }
      }
      if (!q) return true;
      return (
        h.name.toLowerCase().includes(q) ||
        h.city.toLowerCase().includes(q) ||
        h.state.toLowerCase().includes(q) ||
        h.system.toLowerCase().includes(q) ||
        h.keyDepartmentsAndProcedures.toLowerCase().includes(q)
      );
    });
  }, [hospitalSearch, tierFilter, selectedSystemId]);

  return (
    <div className="space-y-5">
      <WorkflowStepper
        title="AYUSH & Holistic Healing Guide · Classified Hospitals, Procedures & Medicines"
        activeStepNumber={1}
        steps={[
          { id: 'ay1', step: 1, label: 'Pick System', hint: 'Siddha / Ayurveda / Unani' },
          { id: 'ay2', step: 2, label: 'Hospital Tier', hint: 'Apex / State / Trust' },
          { id: 'ay3', step: 3, label: 'Procedures', hint: 'Varmam, Panchakarma...' },
          { id: 'ay4', step: 4, label: 'Common Medicines', hint: 'Uses & cautions' },
          { id: 'ay5', step: 5, label: 'Safety Check', hint: 'Drug-herb rules' },
        ]}
      />

      {/* Hero Header */}
      <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
          <div className="space-y-1 max-w-3xl">
            <div className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1.5">
              <Leaf className="w-4 h-4" />
              Ministry of AYUSH Statutory Systems &amp; Complementary Wellness Guide
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2429]">
              Siddha, Ayurveda, Unani, Homeopathy, Naturopathy &amp; Holistic Healing
            </h2>
            <p className="text-xs sm:text-sm text-[#4A6066] leading-relaxed">
              Clear hospital classifications, diagnostic exams, core therapeutic procedures (Varmam, Thokkanam, Panchakarma, Hijama, Hydro/Mud therapy, Reiki), commonly prescribed formulations, and mandatory safety checks with modern medicine.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onBookEscort('OPD escort to AYUSH / Indian Medicine hospital')}
            className="min-h-[42px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold whitespace-nowrap self-start shrink-0"
          >
            Book AYUSH Hospital Escort
          </button>
        </div>

        {/* System Filter Strip */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {SYSTEM_TABS.map((id) => {
            const sys = AYUSH_HEALING_SYSTEMS.find((s) => s.id === id);
            const isSelected = selectedSystemId === id;
            const label = id === 'all' ? 'All Systems (6)' : sys?.name || id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSelectedSystemId(id)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                  isSelected
                    ? 'bg-[#0F2429] text-white border-[#0F2429]'
                    : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Detailed Healing System Cards */}
      <div className="space-y-5">
        {activeSystems.map((sys) => {
          const isStatutory = sys.regulatoryClass === 'AYUSH Statutory Medical System';
          return (
            <section
              key={sys.id}
              className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
                    <span
                      className="font-extrabold uppercase tracking-wide"
                      style={{ color: sys.color }}
                    >
                      {sys.regulatoryClass}
                    </span>
                    <span className="text-[#9FB4B4]">·</span>
                    <span className="text-[#4A6066]">{sys.governingBody}</span>
                  </div>
                  <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#0F2429]">
                    {sys.name}
                  </h3>
                  <p className="text-xs text-[#4A6066]">{sys.subtitle} — {sys.originAndRegion}</p>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  <a
                    href={sys.officialPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[38px] px-3.5 rounded-xl bg-[#F6FAFA] border border-[#DAE6E6] hover:border-[#0F766E] text-[#0F766E] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    {sys.officialPortalLabel}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => onBookEscort(sys.escortNote)}
                    className="min-h-[38px] px-3.5 rounded-xl text-white text-xs font-semibold"
                    style={{ backgroundColor: sys.color }}
                  >
                    Book Escort
                  </button>
                </div>
              </div>

              {/* Hospital Classifications Grid */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#0F2429] inline-flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-[#0F766E]" />
                  Hospital Classification Tiers
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {sys.hospitalClassifications.map((hc) => (
                    <div
                      key={hc.tier}
                      className="rounded-xl border p-3 text-xs space-y-1"
                      style={{ backgroundColor: sys.softBg, borderColor: sys.border }}
                    >
                      <div className="font-bold text-[#0F2429]">{hc.tier}</div>
                      <div className="text-[11px] text-[#4A6066] leading-relaxed">{hc.scope}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Procedures & Diagnostic Approach */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-7 rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-4 space-y-2.5">
                  <div className="text-xs font-bold text-[#0F2429] inline-flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#0F766E]" />
                    Core Procedures &amp; Therapies
                  </div>
                  <div className="divide-y divide-[#E6EFEF]">
                    {sys.signatureProcedures.map((proc) => (
                      <div key={proc.name} className="py-2 first:pt-0 last:pb-0">
                        <div className="text-xs font-bold text-[#0F2429]">{proc.name}</div>
                        <div className="text-[11px] text-[#4A6066] leading-relaxed">{proc.purpose}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-3">
                  <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-4 space-y-1.5">
                    <div className="text-xs font-bold text-[#0F2429] inline-flex items-center gap-1.5">
                      <Stethoscope className="w-4 h-4 text-[#0F766E]" />
                      Diagnostic Method
                    </div>
                    <ul className="list-disc pl-4 text-[11px] text-[#4A6066] space-y-1 leading-relaxed">
                      {sys.diagnosticApproach.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl bg-[#F0FDFA] border border-teal-100 p-4 space-y-1.5">
                    <div className="text-xs font-bold text-[#0F766E] inline-flex items-center gap-1.5">
                      <Flower2 className="w-4 h-4" />
                      Best Supportive Use Cases
                    </div>
                    <ul className="list-disc pl-4 text-[11px] text-[#0F2429]/90 space-y-0.5 leading-relaxed">
                      {sys.bestSupportiveUseCases.map((u) => (
                        <li key={u}>{u}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Commonly Prescribed Medicines */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#0F2429]">
                  Commonly Prescribed Classical Formulations &amp; Key Cautions
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {sys.commonlyPrescribedMedicines.map((med) => (
                    <div
                      key={med.name}
                      className="rounded-xl border border-[#DAE6E6] bg-white p-3 space-y-1 text-xs"
                    >
                      <div className="font-bold text-[#0F2429]">{med.name}</div>
                      <div className="text-[11px] text-[#4A6066]">{med.typicalUse}</div>
                      <div className="text-[11px] text-[#92400E] leading-snug pt-0.5">
                        <strong>Caution:</strong> {med.caution}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Safety Banner */}
              <div
                className={`rounded-xl px-4 py-3 text-xs flex items-start gap-2 leading-relaxed border ${
                  isStatutory
                    ? 'bg-[#FFFBEB] border-amber-200 text-[#92400E]'
                    : 'bg-[#FEF2F2] border-red-200 text-[#991B1B]'
                }`}
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Clinical Safety &amp; Oversight:</strong> {sys.safetyAndInteractionNote}
                </span>
              </div>
            </section>
          );
        })}
      </div>

      {/* Classified Hospital & National Institute Directory */}
      <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base sm:text-lg font-extrabold text-[#0F2429] inline-flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#0F766E]" />
              Classified AYUSH Hospitals &amp; National Institutes ({filteredHospitals.length})
            </h3>
            <p className="text-xs text-[#4A6066]">
              Real apex institutes, state government teaching hospitals &amp; accredited heritage centers across Tamil Nadu &amp; India.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div className="relative md:col-span-7">
            <Search className="w-4 h-4 text-[#4A6066] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={hospitalSearch}
              onChange={(e) => setHospitalSearch(e.target.value)}
              placeholder="Search hospital, city, Tamil Nadu, Siddha, Panchakarma..."
              className="w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
            />
          </div>
          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value as 'All' | HospitalTier)}
            className="md:col-span-5 min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
          >
            {TIER_OPTIONS.map((t) => (
              <option key={t} value={t}>
                {t === 'All' ? 'All Hospital Classifications' : t}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredHospitals.map((h) => (
            <div
              key={h.id}
              className="rounded-xl border border-[#DAE6E6] bg-[#F6FAFA]/60 p-4 flex flex-col justify-between gap-2.5"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="font-bold text-[#0F766E]">{h.system}</span>
                  <span className="font-semibold text-[#4A6066]">{h.classification}</span>
                </div>
                <h4 className="font-display text-sm font-bold text-[#0F2429]">{h.name}</h4>
                <div className="text-[11px] font-medium text-[#4A6066]">
                  {h.city}, {h.state} · <span className="text-[#0F2429]">{h.typicalFeeHint}</span>
                </div>
                <p className="text-xs text-[#4A6066] leading-relaxed">{h.keyDepartmentsAndProcedures}</p>
              </div>
              <div className="pt-2 border-t border-[#E6EFEF] flex items-center justify-between gap-2">
                <a
                  href={h.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-semibold text-[#0F766E] inline-flex items-center gap-1 hover:underline"
                >
                  Official Portal
                  <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  type="button"
                  onClick={() => onBookEscort(`OPD escort to ${h.name} (${h.city})`)}
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#E6F4F3] hover:bg-teal-100 text-[#0F766E] text-[11px] font-semibold"
                >
                  Book Escort
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Drug-Herb & Safety Interaction Matrix */}
      <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
        <div>
          <h3 className="font-display text-base font-extrabold text-[#0F2429] inline-flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#DC2626]" />
            Safety Matrix: Mixing Traditional / Herbal Therapies with Modern Medicines
          </h3>
          <p className="text-xs text-[#4A6066]">
            Always share your full list of herbs, decoctions, tinctures &amp; fasting plans with your physician/surgeon.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[680px]">
            <thead>
              <tr className="border-b border-[#DAE6E6] text-[11px] uppercase tracking-wide text-[#4A6066]">
                <th className="py-2.5 pr-3 font-bold">Risk Area</th>
                <th className="py-2.5 pr-3 font-bold">Herb / Therapy</th>
                <th className="py-2.5 pr-3 font-bold">Modern Drug Class</th>
                <th className="py-2.5 font-bold">Mandatory Safety Rule</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4F4]">
              {DRUG_HERB_SAFETY_MATRIX.map((row) => (
                <tr key={row.category}>
                  <td className="py-3 pr-3 font-bold text-[#0F2429] whitespace-nowrap">{row.category}</td>
                  <td className="py-3 pr-3 text-[#4A6066]">{row.exampleHerbOrPractice}</td>
                  <td className="py-3 pr-3 text-[#0F2429]">{row.modernDrugInteraction}</td>
                  <td className="py-3 text-[#991B1B] font-medium leading-relaxed">{row.actionRule}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="bg-[#EEF4F4]/70 rounded-xl px-4 py-3 text-[11px] text-[#4A6066] flex items-start gap-2 leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
        <span>
          <strong className="text-[#0F2429]">Regulatory &amp; Clinical Honesty Notice:</strong> Siddha, Ayurveda, Unani, Homeopathy, Yoga &amp; Naturopathy, and Sowa-Rigpa are statutory systems recognized under India’s Ministry of AYUSH (NCISM / NCH). Reiki, Pranic Healing, Sound Therapy &amp; Aromatherapy are complementary relaxation practices and are not licensed medical systems. Never discontinue prescribed modern medicines for diabetes, BP, heart disease, TB, HIV, or cancer without your treating doctor’s approval. Call <strong className="text-[#0F2429]">108 / 112</strong> for emergencies.
        </span>
      </div>
    </div>
  );
}
