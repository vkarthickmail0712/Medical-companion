import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import {
  BODY_TEST_SECTIONS,
  BODY_TESTS_CATALOG,
  INTERACTIVE_LAB_MARKERS,
  SIX_STEP_DECODING_FRAMEWORK,
  type BodyTestSectionId,
} from '../../data/bodyTestsDecoder';

export function BodyTestsDecoderView() {
  const [sectionFilter, setSectionFilter] = useState<BodyTestSectionId>('all');
  const [search, setSearch] = useState('');

  // Interactive practice decoder
  const [simId, setSimId] = useState<string>(INTERACTIVE_LAB_MARKERS[0].id);
  const [simValueStr, setSimValueStr] = useState<string>(String(INTERACTIVE_LAB_MARKERS[0].defaultVal));

  const activeMarker = useMemo(
    () => INTERACTIVE_LAB_MARKERS.find((m) => m.id === simId) || INTERACTIVE_LAB_MARKERS[0],
    [simId],
  );

  const handleSelectMarker = (id: string) => {
    setSimId(id);
    const next = INTERACTIVE_LAB_MARKERS.find((m) => m.id === id);
    if (next) setSimValueStr(String(next.defaultVal));
  };

  const simInterpretation = useMemo(() => {
    const val = Number(simValueStr);
    if (!Number.isFinite(val) || simValueStr.trim() === '') {
      return { status: 'Enter a number', tone: 'text-[#4A6066]', bg: 'bg-[#F6FAFA] border-[#DAE6E6]', text: 'Type any sample lab result above to practice decoding.' };
    }
    if ((activeMarker.lowCrit !== undefined && val <= activeMarker.lowCrit) || (activeMarker.highCrit !== undefined && val >= activeMarker.highCrit)) {
      return { status: 'CRITICAL / URGENT RANGE', tone: 'text-[#DC2626]', bg: 'bg-[#FEF2F2] border-red-300', text: activeMarker.critHint };
    }
    if (val < activeMarker.lowNorm) {
      return { status: 'LOW (Below Reference)', tone: 'text-[#B45309]', bg: 'bg-[#FFFBEB] border-amber-200', text: activeMarker.lowHint };
    }
    if (val > activeMarker.highNorm) {
      return { status: 'HIGH (Above Reference)', tone: 'text-[#B45309]', bg: 'bg-[#FFFBEB] border-amber-200', text: activeMarker.highHint };
    }
    return { status: 'NORMAL REFERENCE RANGE', tone: 'text-[#0F766E]', bg: 'bg-[#F0FDFA] border-teal-200', text: activeMarker.normHint };
  }, [activeMarker, simValueStr]);

  const filteredTests = useMemo(() => {
    const q = search.trim().toLowerCase();
    return BODY_TESTS_CATALOG.filter((t) => {
      if (sectionFilter !== 'all' && t.section !== sectionFilter) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.shortCode.toLowerCase().includes(q) ||
        t.ifLowMeans.toLowerCase().includes(q) ||
        t.ifHighMeans.toLowerCase().includes(q) ||
        t.professorPearl.toLowerCase().includes(q)
      );
    });
  }, [sectionFilter, search]);

  const activeSectionMeta = sectionFilter === 'all'
    ? null
    : BODY_TEST_SECTIONS.find((s) => s.id === sectionFilter) || null;

  return (
    <div className="space-y-5">
      {/* 6-Step MD Professor Framework */}
      <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
        <div>
          <div className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1.5">
            <Stethoscope className="w-4 h-4" />
            MD Professor&apos;s Bedside Teaching Method
          </div>
          <h3 className="font-display text-lg font-extrabold text-[#0F2429] mt-0.5">
            6-Step Rule: How to Decode Any Body Test Report Safely
          </h3>
          <p className="text-xs text-[#4A6066] mt-0.5">
            Follow these 6 steps on every CBC, LFT, KFT, ABG, ECG, or scan printout before jumping to a diagnosis.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SIX_STEP_DECODING_FRAMEWORK.map((item) => (
            <div key={item.step} className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3.5 space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#0F766E] text-white text-[11px] font-extrabold inline-flex items-center justify-center tabular-nums shrink-0">
                  {item.step}
                </span>
                <div className="font-display text-xs font-bold text-[#0F2429]">{item.title}</div>
              </div>
              <p className="text-[11px] text-[#4A6066] leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Practice Lab Value Decoder */}
      <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              Interactive Practice Simulator
            </div>
            <h3 className="font-display text-base sm:text-lg font-extrabold text-[#0F2429]">
              Try Decoding a Sample Lab Value
            </h3>
          </div>
          <span className="text-[11px] font-semibold text-[#4A6066] tabular-nums">
            Normal Range: <strong className="text-[#0F2429]">{activeMarker.lowNorm}–{activeMarker.highNorm} {activeMarker.unit}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-6">
            <label className="block text-[11px] font-semibold text-[#4A6066] mb-1">Choose Body Test Marker</label>
            <select
              value={simId}
              onChange={(e) => handleSelectMarker(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-semibold"
            >
              {INTERACTIVE_LAB_MARKERS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} ({m.unit})
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <label className="block text-[11px] font-semibold text-[#4A6066] mb-1">
              Sample Value ({activeMarker.unit})
            </label>
            <input
              type="number"
              step="any"
              value={simValueStr}
              onChange={(e) => setSimValueStr(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-bold tabular-nums"
            />
          </div>
          <div className="md:col-span-3 flex gap-1.5">
            <button
              type="button"
              onClick={() => setSimValueStr(String(Math.max(0, Number((activeMarker.lowNorm * 0.8).toFixed(1)))))}
              className="flex-1 min-h-[42px] rounded-xl border border-[#DAE6E6] bg-[#FFFBEB] text-[11px] font-semibold text-[#92400E]"
            >
              Test Low
            </button>
            <button
              type="button"
              onClick={() => setSimValueStr(String(Number((activeMarker.highNorm * 1.25).toFixed(1))))}
              className="flex-1 min-h-[42px] rounded-xl border border-[#DAE6E6] bg-[#FEF2F2] text-[11px] font-semibold text-[#991B1B]"
            >
              Test High
            </button>
          </div>
        </div>

        <div className={`rounded-xl border p-4 space-y-1 ${simInterpretation.bg}`}>
          <div className={`text-xs font-extrabold uppercase tracking-wide inline-flex items-center gap-1.5 ${simInterpretation.tone}`}>
            {simInterpretation.status.includes('NORMAL') ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <AlertTriangle className="w-4 h-4" />
            )}
            {simInterpretation.status}
          </div>
          <p className="text-xs text-[#0F2429] leading-relaxed">{simInterpretation.text}</p>
        </div>
      </section>

      {/* Filterable 8 Sections Guide */}
      <section className="space-y-4">
        <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-extrabold text-[#0F2429] inline-flex items-center gap-2">
                <FlaskConical className="w-4 h-4 text-[#0F766E]" />
                Body Test Types &amp; Decoding Reference ({filteredTests.length})
              </h3>
              <p className="text-xs text-[#4A6066]">
                Select any diagnostic section below to inspect tube/prep rules, normal values, high/low meanings &amp; panic cutoffs.
              </p>
            </div>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSectionFilter('all')}
              className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border ${
                sectionFilter === 'all'
                  ? 'bg-[#0F2429] text-white border-[#0F2429]'
                  : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6]'
              }`}
            >
              All Sections ({BODY_TESTS_CATALOG.length})
            </button>
            {BODY_TEST_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => setSectionFilter(sec.id)}
                className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border ${
                  sectionFilter === sec.id
                    ? 'bg-[#0F766E] text-white border-[#0F766E]'
                    : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
                }`}
              >
                {sec.shortLabel}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[#4A6066] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search CBC, HbA1c, Troponin, ABG, ECG, Widal, Creatinine, MRI, B12..."
              className="w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
            />
          </div>

          {activeSectionMeta && (
            <div className="rounded-xl bg-[#F0FDFA] border border-teal-100 p-3.5 text-xs space-y-1">
              <div className="font-bold text-[#0F2429]">{activeSectionMeta.title}</div>
              <div className="text-[#4A6066]">{activeSectionMeta.overview}</div>
              <div className="text-[11px] font-semibold text-[#0F766E]">
                Tube / Prep Guide: {activeSectionMeta.tubeOrPrep}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTests.map((t) => {
            const secMeta = BODY_TEST_SECTIONS.find((s) => s.id === t.section);
            return (
              <article
                key={t.id}
                className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-2.5 flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-bold text-[#0F766E]">{secMeta?.shortLabel}</div>
                      <h4 className="font-display text-base font-extrabold text-[#0F2429] leading-snug">
                        {t.name}
                      </h4>
                    </div>
                    <span className="text-[11px] font-bold text-[#0F2429] bg-[#EEF4F4] px-2.5 py-1 rounded-lg shrink-0">
                      {t.shortCode}
                    </span>
                  </div>

                  <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3 text-xs space-y-1 tabular-nums">
                    <div><strong className="text-[#0F2429]">Normal Reference:</strong> <span className="text-[#0F766E] font-semibold">{t.normalRange}</span></div>
                    <div className="text-[11px] text-[#4A6066]"><strong>Sample / Prep:</strong> {t.sampleAndPrep}</div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                    <div className="rounded-xl bg-[#FFFBEB]/80 border border-amber-200 p-2.5 space-y-0.5">
                      <div className="font-bold text-[#92400E]">If Low (↓)</div>
                      <div className="text-[#4A6066] leading-relaxed">{t.ifLowMeans}</div>
                    </div>
                    <div className="rounded-xl bg-[#EEF2FF]/70 border border-indigo-200 p-2.5 space-y-0.5">
                      <div className="font-bold text-[#3730A3]">If High (↑)</div>
                      <div className="text-[#4A6066] leading-relaxed">{t.ifHighMeans}</div>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#FEF2F2]/80 border border-red-200 px-3 py-2 text-[11px] text-[#991B1B] flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#DC2626]" />
                    <span><strong>Critical Alert:</strong> {t.criticalAlert}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#EEF4F4] text-[11px] text-[#0F2429] leading-relaxed">
                  <strong className="text-[#0F766E]">Professor&apos;s Pearl:</strong> {t.professorPearl}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <div className="bg-[#EEF4F4]/70 rounded-xl px-4 py-3 text-[11px] text-[#4A6066] flex items-start gap-2 leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
        <span>
          <strong className="text-[#0F2429]">Educational Disclaimer:</strong> Reference ranges vary slightly between laboratories, analyzers, age, sex, and pregnancy. This decoder is designed strictly for medical student study and health literacy — never self-diagnose or adjust medications without a qualified physician. Call <strong className="text-[#0F2429]">108 / 112</strong> for emergencies.
        </span>
      </div>
    </div>
  );
}
