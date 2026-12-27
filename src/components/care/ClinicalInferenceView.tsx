import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Cpu,
  LayoutGrid,
  Printer,
  Search,
  ShieldAlert,
  Stethoscope,
  Table2,
} from 'lucide-react';
import {
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import {
  GARTNER_CLINICAL_REPORT_NODES,
  SYMPTOM_INFERENCE_CASES,
  VITALS_AND_TESTS_TABULAR_MATRIX,
  VITALS_TECHNIQUES,
  type MatrixCategory,
} from '../../data/clinicalInferenceAndVitals';
import { useLanguage } from '../../i18n/LanguageContext';

type ClinicalSubTab = 'inference' | 'matrix' | 'techniques' | 'gartner';

const MATRIX_CATEGORIES: Array<'All' | MatrixCategory> = [
  'All',
  'Routine Vitals',
  'Hematology',
  'Metabolic & Sugar',
  'Cardiac',
  'Kidney & Liver',
  'Thyroid & Immunity',
  'Urine & Infection',
];

const QUADRANT_COLOR: Record<string, string> = {
  'Act Immediately': '#DC2626',
  'High-Yield Workup': '#D97706',
  'Targeted Monitoring': '#0F766E',
  'Baseline Screen': '#2563EB',
};

export function ClinicalInferenceView() {
  const { t, pick } = useLanguage();
  const [subTab, setSubTab] = useState<ClinicalSubTab>('inference');
  const [search, setSearch] = useState('');
  const [matrixCategory, setMatrixCategory] = useState<'All' | MatrixCategory>('All');
  const [selectedGartnerId, setSelectedGartnerId] = useState<string>(GARTNER_CLINICAL_REPORT_NODES[0].id);

  const filteredCases = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return SYMPTOM_INFERENCE_CASES;
    return SYMPTOM_INFERENCE_CASES.filter(
      (c) =>
        c.symptom.en.toLowerCase().includes(q) ||
        c.symptom.ta.toLowerCase().includes(q) ||
        c.symptom.hi.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.deviceToTest.toLowerCase().includes(q) ||
        c.inferences.some((i) => i.toLowerCase().includes(q)) ||
        c.interferences.some((i) => i.toLowerCase().includes(q)) ||
        c.recommendedDiagnosis.some((d) => d.toLowerCase().includes(q)),
    );
  }, [search]);

  const filteredMatrix = useMemo(() => {
    const q = search.trim().toLowerCase();
    return VITALS_AND_TESTS_TABULAR_MATRIX.filter((row) => {
      if (matrixCategory !== 'All' && row.category !== matrixCategory) return false;
      if (!q) return true;
      return (
        row.name.toLowerCase().includes(q) ||
        row.category.toLowerCase().includes(q) ||
        row.diseasesToTestFor.toLowerCase().includes(q) ||
        row.deviceOrMethod.toLowerCase().includes(q) ||
        row.expectedNormal.toLowerCase().includes(q)
      );
    });
  }, [search, matrixCategory]);

  const selectedGartner = useMemo(
    () =>
      GARTNER_CLINICAL_REPORT_NODES.find((g) => g.id === selectedGartnerId) ??
      GARTNER_CLINICAL_REPORT_NODES[0],
    [selectedGartnerId],
  );

  const scatterData = useMemo(
    () =>
      GARTNER_CLINICAL_REPORT_NODES.map((g) => ({
        ...g,
        x: g.certaintyScore,
        y: g.urgencyScore,
        z: 180,
        label: g.cluster.en,
      })),
    [],
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
          <div className="space-y-1 max-w-3xl">
            <div className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1.5">
              <Stethoscope className="w-4 h-4" />
              {t('ci_badge')}
            </div>
            <h3 className="font-display text-lg sm:text-2xl font-extrabold text-[#0F2429]">
              {t('ci_title')}
            </h3>
            <p className="text-xs sm:text-sm text-[#4A6066] leading-relaxed">
              {t('ci_subtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="print-hidden min-h-[40px] px-3.5 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] hover:border-[#0F766E] text-xs font-semibold text-[#0F2429] inline-flex items-center gap-1.5 self-start shrink-0"
          >
            <Printer className="w-3.5 h-3.5 text-[#0F766E]" />
            {t('ci_print')}
          </button>
        </div>

        {/* Sub-tab bar */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {([
            ['inference', t('ci_tab_inference'), ClipboardList],
            ['matrix', t('ci_tab_matrix'), Table2],
            ['techniques', t('ci_tab_techniques'), Activity],
            ['gartner', t('ci_tab_gartner'), LayoutGrid],
          ] as const).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSubTab(key)}
              className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border transition-colors ${
                subTab === key
                  ? 'bg-[#0F766E] text-white border-[#0F766E]'
                  : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {/* Search & Category Filter */}
        {(subTab === 'inference' || subTab === 'matrix') && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <div className={`relative ${subTab === 'matrix' ? 'md:col-span-8' : 'md:col-span-12'}`}>
              <Search className="w-4 h-4 text-[#4A6066] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('ci_search_placeholder')}
                className="w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
              />
            </div>
            {subTab === 'matrix' && (
              <select
                value={matrixCategory}
                onChange={(e) => setMatrixCategory(e.target.value as 'All' | MatrixCategory)}
                className="md:col-span-4 min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-medium"
              >
                {MATRIX_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c === 'All' ? 'All Vital & Test Categories' : c}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}
      </section>

      {/* SUB-TAB 1: SYMPTOM INFERENCE, INTERFERENCES & DEVICES */}
      {subTab === 'inference' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredCases.map((item) => (
            <article key={item.id} className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-semibold text-[#0F766E]">{item.category} · {item.specialistDept}</div>
                  <h4 className="font-display text-base font-bold text-[#0F2429] mt-0.5">{pick(item.symptom)}</h4>
                  <p className="text-[11px] text-[#4A6066] mt-0.5">{item.durationPattern}</p>
                </div>
                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-lg shrink-0 ${
                    item.urgency === 'Emergency Check'
                      ? 'bg-red-50 text-red-700 border border-red-200'
                      : item.urgency === 'Prompt'
                        ? 'bg-amber-50 text-amber-800 border border-amber-200'
                        : 'bg-teal-50 text-teal-800 border border-teal-200'
                  }`}
                >
                  {item.urgency}
                </span>
              </div>

              <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3 space-y-1">
                <div className="text-[11px] font-bold text-[#0F2429]">1. Key Questions to Clarify</div>
                <ul className="list-disc pl-4 text-xs text-[#4A6066] space-y-0.5">
                  {item.keyQuestions.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3 space-y-1">
                  <div className="text-[11px] font-bold text-amber-900">2. Interferences / Confounders</div>
                  <ul className="list-disc pl-4 text-[11px] text-amber-950/90 space-y-0.5 leading-relaxed">
                    {item.interferences.map((inf) => (
                      <li key={inf}>{inf}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl bg-teal-50/70 border border-teal-200 p-3 space-y-1">
                  <div className="text-[11px] font-bold text-[#0F766E]">3. Clinical Inferences</div>
                  <ul className="list-disc pl-4 text-[11px] text-[#0F2429] space-y-0.5 leading-relaxed">
                    {item.inferences.map((inf) => (
                      <li key={inf}>{inf}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-xl bg-[#EEF4F4]/60 border border-[#DAE6E6] p-3 space-y-1.5">
                <div className="text-[11px] font-bold text-[#0F2429]">4. Recommended Diagnostic Workup</div>
                <div className="flex flex-wrap gap-1.5">
                  {item.recommendedDiagnosis.map((d) => (
                    <span key={d} className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-white border border-[#DAE6E6] text-[#0F2429]">
                      {d}
                    </span>
                  ))}
                </div>
              </div>

              <div className="text-xs text-[#4A6066] space-y-1 leading-relaxed">
                <div className="flex items-start gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                  <span><strong className="text-[#0F2429]">Device to Test:</strong> {item.deviceToTest}</span>
                </div>
                <div className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                  <span><strong className="text-[#0F2429]">Bedside Approach:</strong> {item.bedsideApproach}</span>
                </div>
              </div>

              <div className="rounded-xl bg-red-50/70 border border-red-200 px-3 py-2 text-[11px] text-red-800 flex items-start gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-[#DC2626] shrink-0 mt-0.5" />
                <span><strong>Red Flag (108/112):</strong> {item.redFlag}</span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* SUB-TAB 2: MULTI-COLUMN TABULAR MATRIX */}
      {subTab === 'matrix' && (
        <section className="bg-white border border-[#DAE6E6] rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[#DAE6E6] bg-[#F6FAFA] flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold text-[#0F2429]">
              Routine Vitals &amp; Common Body Tests Reference Matrix ({filteredMatrix.length} items)
            </div>
            <div className="text-[11px] text-[#4A6066]">
              Swipe horizontally on mobile to view all columns →
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left border-collapse">
              <thead>
                <tr className="bg-[#EEF4F4] text-[11px] font-bold text-[#0F2429] border-b border-[#DAE6E6]">
                  <th className="py-3 px-3 sticky left-0 bg-[#EEF4F4] z-10 min-w-[175px]">{t('col_test')}</th>
                  <th className="py-3 px-3 bg-sky-50/90 text-sky-950 min-w-[155px]">{t('col_low')}</th>
                  <th className="py-3 px-3 bg-emerald-50/90 text-emerald-950 min-w-[145px]">{t('col_normal')}</th>
                  <th className="py-3 px-3 bg-amber-50/90 text-amber-950 min-w-[155px]">{t('col_slight')}</th>
                  <th className="py-3 px-3 bg-red-50/90 text-red-950 min-w-[165px]">{t('col_high')}</th>
                  <th className="py-3 px-3 min-w-[165px]">{t('col_device')}</th>
                  <th className="py-3 px-3 min-w-[195px]">{t('col_diseases')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF4F4] text-xs">
                {filteredMatrix.map((row) => (
                  <tr key={row.id} className="hover:bg-[#F6FAFA]/70 align-top">
                    <td className="py-3 px-3 sticky left-0 bg-white z-10 border-r border-[#EEF4F4]">
                      <div className="text-[10px] font-semibold text-[#0F766E]">{row.category}</div>
                      <div className="font-semibold text-[#0F2429]">{row.name}</div>
                      <div className="font-mono text-[10px] text-[#4A6066]">{row.unit}</div>
                    </td>
                    <td className="py-3 px-3 bg-sky-50/40 text-sky-950 tabular-nums leading-snug">{row.lowValue}</td>
                    <td className="py-3 px-3 bg-emerald-50/40 text-emerald-950 font-medium tabular-nums leading-snug">{row.expectedNormal}</td>
                    <td className="py-3 px-3 bg-amber-50/40 text-amber-950 tabular-nums leading-snug">{row.slightHigh}</td>
                    <td className="py-3 px-3 bg-red-50/40 text-red-900 font-medium tabular-nums leading-snug">{row.highCritical}</td>
                    <td className="py-3 px-3 text-[#4A6066] leading-snug">{row.deviceOrMethod}</td>
                    <td className="py-3 px-3 text-[#0F2429] leading-snug">{row.diseasesToTestFor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* SUB-TAB 3: BEDSIDE VITALS TECHNIQUES */}
      {subTab === 'techniques' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {VITALS_TECHNIQUES.map((tech) => (
            <article key={tech.id} className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-display text-base font-bold text-[#0F2429]">{pick(tech.vital)}</h4>
                  <div className="text-[11px] text-[#4A6066] mt-0.5">{tech.device}</div>
                </div>
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 tabular-nums shrink-0">
                  {tech.targetNormal}
                </span>
              </div>
              <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3 space-y-1">
                <div className="text-[11px] font-bold text-[#0F2429]">Step-by-Step Bedside Technique</div>
                <ol className="list-decimal pl-4 text-xs text-[#4A6066] space-y-1 leading-relaxed">
                  {tech.steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
              </div>
              <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3 space-y-1">
                <div className="text-[11px] font-bold text-amber-900">Common Interference / Mistakes to Avoid</div>
                <ul className="list-disc pl-4 text-[11px] text-amber-950/90 space-y-0.5 leading-relaxed">
                  {tech.commonMistakes.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </div>
              <div className="text-xs text-[#0F766E] font-medium flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span><strong>Pro Double-Check:</strong> {tech.doubleCheck}</span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* SUB-TAB 4: GARTNER-STYLE QUICK CLINICAL REPORT */}
      {subTab === 'gartner' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <section className="lg:col-span-7 bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="space-y-0.5">
                <h4 className="font-display text-base font-bold text-[#0F2429]">
                  Gartner-Style Clinical Triage vs Diagnostic Yield Quadrant
                </h4>
                <p className="text-xs text-[#4A6066]">
                  Click any clinical cluster dot to inspect instant facts, key symptoms, suspected diseases, and recommended tests.
                </p>
              </div>

              <div className="h-[310px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 16, right: 20, bottom: 20, left: 6 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis
                      type="number"
                      dataKey="x"
                      domain={[50, 100]}
                      name="Diagnostic Yield"
                      tick={{ fontSize: 11, fill: '#4A6066' }}
                      label={{ value: 'Diagnostic Certainty / Yield →', position: 'insideBottom', offset: -10, fontSize: 11, fill: '#4A6066' }}
                    />
                    <YAxis
                      type="number"
                      dataKey="y"
                      domain={[15, 100]}
                      name="Urgency"
                      tick={{ fontSize: 11, fill: '#4A6066' }}
                      label={{ value: 'Urgency ↑', angle: -90, position: 'insideLeft', fontSize: 11, fill: '#4A6066' }}
                    />
                    <ZAxis type="number" dataKey="z" range={[180, 180]} />
                    <ReferenceLine x={75} stroke="#94A3B8" strokeDasharray="4 4" />
                    <ReferenceLine y={60} stroke="#94A3B8" strokeDasharray="4 4" />
                    <Tooltip
                      cursor={{ strokeDasharray: '3 3' }}
                      content={({ payload }) => {
                        const row = payload?.[0]?.payload as (typeof scatterData)[number] | undefined;
                        if (!row) return null;
                        return (
                          <div className="bg-white border border-[#DAE6E6] rounded-xl shadow-md p-2.5 text-xs max-w-[230px]">
                            <div className="font-bold text-[#0F2429]">{pick(row.cluster)}</div>
                            <div className="text-[11px] font-semibold" style={{ color: QUADRANT_COLOR[row.quadrant] }}>
                              {row.quadrant}
                            </div>
                            <div className="text-[11px] text-[#4A6066] mt-1">{row.keyFacts}</div>
                          </div>
                        );
                      }}
                    />
                    <Scatter
                      data={scatterData}
                      onClick={(point) => {
                        const row = (point as { payload?: { id?: string } })?.payload;
                        if (row?.id) setSelectedGartnerId(row.id);
                      }}
                    >
                      {scatterData.map((entry) => (
                        <Cell
                          key={entry.id}
                          fill={QUADRANT_COLOR[entry.quadrant]}
                          stroke={entry.id === selectedGartner.id ? '#0F2429' : '#FFFFFF'}
                          strokeWidth={entry.id === selectedGartner.id ? 3 : 1.5}
                          cursor="pointer"
                        />
                      ))}
                    </Scatter>
                  </ScatterChart>
                </ResponsiveContainer>
              </div>

              <div className="flex flex-wrap gap-3 text-[11px] font-semibold">
                {Object.entries(QUADRANT_COLOR).map(([qName, color]) => (
                  <span key={qName} className="inline-flex items-center gap-1.5 text-[#4A6066]">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                    {qName}
                  </span>
                ))}
              </div>
            </section>

            {/* Selected Executive Fact Card */}
            <aside className="lg:col-span-5 bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wide" style={{ color: QUADRANT_COLOR[selectedGartner.quadrant] }}>
                      {selectedGartner.quadrant}
                    </div>
                    <h4 className="font-display text-lg font-extrabold text-[#0F2429]">
                      {pick(selectedGartner.cluster)}
                    </h4>
                  </div>
                  <div className="text-right tabular-nums text-[11px] text-[#4A6066]">
                    <div>Urgency: <strong className="text-[#0F2429]">{selectedGartner.urgencyScore}/100</strong></div>
                    <div>Yield: <strong className="text-[#0F2429]">{selectedGartner.certaintyScore}/100</strong></div>
                  </div>
                </div>

                <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3 text-xs text-[#0F2429] leading-relaxed">
                  <strong>Quick Fact:</strong> {selectedGartner.keyFacts}
                </div>
                <div className="space-y-1 text-xs">
                  <div className="font-bold text-[#0F2429]">Key Symptoms</div>
                  <p className="text-[#4A6066]">{selectedGartner.symptoms}</p>
                </div>
                <div className="space-y-1 text-xs">
                  <div className="font-bold text-[#0F2429]">Suspected Disease Cluster</div>
                  <p className="text-[#4A6066]">{selectedGartner.potentialDiseases}</p>
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="font-bold text-[#0F2429]">Potential Tests to Order / Discuss</div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedGartner.potentialTests.map((pt) => (
                      <span key={pt} className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#E6F4F3] text-[#0F766E]">
                        {pt}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-[#EEF4F4] text-xs text-[#4A6066]">
                <strong className="text-[#0F2429]">Primary Device:</strong> {selectedGartner.primaryDevice}
              </div>
            </aside>
          </div>

          {/* All 8 Executive Flashcards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {GARTNER_CLINICAL_REPORT_NODES.map((node) => {
              const active = node.id === selectedGartner.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedGartnerId(node.id)}
                  className={`text-left rounded-2xl border p-3.5 space-y-1.5 transition-colors ${
                    active
                      ? 'bg-[#0F2429] text-white border-[#0F2429]'
                      : 'bg-white text-[#0F2429] border-[#DAE6E6] hover:border-[#0F766E]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                    <span style={{ color: active ? '#5EEAD4' : QUADRANT_COLOR[node.quadrant] }}>
                      {node.quadrant}
                    </span>
                    <span className={`tabular-nums ${active ? 'text-white/80' : 'text-[#4A6066]'}`}>
                      {node.urgencyScore}%
                    </span>
                  </div>
                  <div className="text-sm font-bold leading-snug">{pick(node.cluster)}</div>
                  <div className={`text-[11px] line-clamp-2 ${active ? 'text-white/80' : 'text-[#4A6066]'}`}>
                    {node.potentialTests.slice(0, 3).join(' · ')}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <div className="bg-[#EEF4F4]/70 rounded-xl px-4 py-3 text-[11px] text-[#4A6066] flex items-start gap-2 leading-relaxed">
        <ShieldAlert className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
        <span>{t('ci_disclaimer')}</span>
      </div>
    </div>
  );
}
