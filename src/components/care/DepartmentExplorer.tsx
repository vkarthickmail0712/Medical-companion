import { useMemo, useState } from 'react';
import {
  Building2,
  ChevronDown,
  ChevronRight,
  GitBranch,
  HeartHandshake,
  MessageSquare,
  Network,
  Search,
  Stethoscope,
} from 'lucide-react';
import {
  CARE_DEPARTMENTS,
  matchHospitalsForDepartment,
  type CareDepartment,
} from '../../data/careEcosystem';
import type { HospitalPlace, ServiceType } from '../../types';

interface DepartmentExplorerProps {
  onBookDepartmentSupport: (serviceType: ServiceType, addons: string[], hospitalName?: string) => void;
  onAskAiForDepartment: (dept: CareDepartment) => void;
  onSelectHospital: (hospital: HospitalPlace) => void;
}

export function DepartmentExplorer({
  onBookDepartmentSupport,
  onAskAiForDepartment,
  onSelectHospital,
}: DepartmentExplorerProps) {
  const [viewMode, setViewMode] = useState<'mindmap' | 'tree'>('mindmap');
  const [selectedId, setSelectedId] = useState<string>(CARE_DEPARTMENTS[0].id);
  const [search, setSearch] = useState('');
  const [expandedDepts, setExpandedDepts] = useState<Record<string, boolean>>({
    ortho: true,
    cardio: true,
  });

  const filteredDepts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return CARE_DEPARTMENTS;
    return CARE_DEPARTMENTS.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.tagline.toLowerCase().includes(q) ||
        d.inHospitalSupport.some((s) => s.toLowerCase().includes(q)) ||
        d.physioHomeAssist.some((s) => s.toLowerCase().includes(q)),
    );
  }, [search]);

  const activeDept =
    CARE_DEPARTMENTS.find((d) => d.id === selectedId) || filteredDepts[0] || CARE_DEPARTMENTS[0];
  const matchedHospitals = useMemo(
    () => matchHospitalsForDepartment(activeDept),
    [activeDept],
  );

  // Mind Map node coordinates (0..1000 x 0..560 SVG viewBox)
  const leftNodes = filteredDepts.slice(0, Math.ceil(filteredDepts.length / 2));
  const rightNodes = filteredDepts.slice(Math.ceil(filteredDepts.length / 2));

  const getNodeY = (index: number, count: number) => {
    if (count <= 1) return 280;
    const top = 76;
    const bottom = 484;
    return top + (index * (bottom - top)) / (count - 1);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar: Mind Map / Tree View toggle + search */}
      <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode('mindmap')}
            className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 border transition-colors ${
              viewMode === 'mindmap'
                ? 'bg-[#0F766E] text-white border-[#0F766E]'
                : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
            }`}
          >
            <Network className="w-4 h-4" />
            Mind Map
          </button>
          <button
            type="button"
            onClick={() => setViewMode('tree')}
            className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 border transition-colors ${
              viewMode === 'tree'
                ? 'bg-[#0F766E] text-white border-[#0F766E]'
                : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
            }`}
          >
            <GitBranch className="w-4 h-4" />
            Tree View
          </button>
        </div>

        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#4A6066] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter department, physio, dialysis, MRI..."
            className="w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
          />
        </div>
      </div>

      {/* MIND MAP VIEW */}
      {viewMode === 'mindmap' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Interactive SVG Mind Map Canvas */}
          <div className="xl:col-span-7 bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-[#0F2429]">
                  Hospital Departments &amp; Assistive Support Mind Map
                </h2>
                <p className="text-xs text-[#4A6066]">
                  Tap any department node to inspect hospital escort, home physio, recovery steps, and matching Chennai hospitals.
                </p>
              </div>
            </div>

            {/* Desktop SVG Mind Map */}
            <div className="hidden sm:block rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] overflow-hidden">
              <svg viewBox="0 0 1000 560" className="w-full h-auto" role="img" aria-label="Interactive hospital department mind map">
                {/* Connecting curved branches from Center Hub (500, 280) */}
                {leftNodes.map((dept, i) => {
                  const y = getNodeY(i, leftNodes.length);
                  const active = dept.id === activeDept.id;
                  return (
                    <path
                      key={`line_l_${dept.id}`}
                      d={`M 500 280 C 370 280, 320 ${y}, 240 ${y}`}
                      fill="none"
                      stroke={active ? '#0F766E' : '#CBD8D8'}
                      strokeWidth={active ? 3.5 : 1.75}
                    />
                  );
                })}
                {rightNodes.map((dept, i) => {
                  const y = getNodeY(i, rightNodes.length);
                  const active = dept.id === activeDept.id;
                  return (
                    <path
                      key={`line_r_${dept.id}`}
                      d={`M 500 280 C 630 280, 680 ${y}, 760 ${y}`}
                      fill="none"
                      stroke={active ? '#0F766E' : '#CBD8D8'}
                      strokeWidth={active ? 3.5 : 1.75}
                    />
                  );
                })}

                {/* Mini sub-branch spokes on active node hint */}
                {leftNodes.map((dept, i) => {
                  const y = getNodeY(i, leftNodes.length);
                  const active = dept.id === activeDept.id;
                  return (
                    <g
                      key={dept.id}
                      onClick={() => setSelectedId(dept.id)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={36}
                        y={y - 28}
                        width={214}
                        height={56}
                        rx={14}
                        fill={active ? '#0F766E' : '#FFFFFF'}
                        stroke={active ? '#0F766E' : '#DAE6E6'}
                        strokeWidth={active ? 2 : 1.5}
                      />
                      <text
                        x={143}
                        y={y - 4}
                        textAnchor="middle"
                        fill={active ? '#FFFFFF' : '#0F2429'}
                        fontSize="14"
                        fontWeight="700"
                      >
                        {dept.shortName}
                      </text>
                      <text
                        x={143}
                        y={y + 15}
                        textAnchor="middle"
                        fill={active ? '#CCFBF1' : '#4A6066'}
                        fontSize="10.5"
                      >
                        {dept.inHospitalSupport.length} assist · {dept.recoverySteps.length} steps
                      </text>
                    </g>
                  );
                })}

                {rightNodes.map((dept, i) => {
                  const y = getNodeY(i, rightNodes.length);
                  const active = dept.id === activeDept.id;
                  return (
                    <g
                      key={dept.id}
                      onClick={() => setSelectedId(dept.id)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={750}
                        y={y - 28}
                        width={214}
                        height={56}
                        rx={14}
                        fill={active ? '#0F766E' : '#FFFFFF'}
                        stroke={active ? '#0F766E' : '#DAE6E6'}
                        strokeWidth={active ? 2 : 1.5}
                      />
                      <text
                        x={857}
                        y={y - 4}
                        textAnchor="middle"
                        fill={active ? '#FFFFFF' : '#0F2429'}
                        fontSize="14"
                        fontWeight="700"
                      >
                        {dept.shortName}
                      </text>
                      <text
                        x={857}
                        y={y + 15}
                        textAnchor="middle"
                        fill={active ? '#CCFBF1' : '#4A6066'}
                        fontSize="10.5"
                      >
                        {dept.inHospitalSupport.length} assist · {dept.recoverySteps.length} steps
                      </text>
                    </g>
                  );
                })}

                {/* Center Hub */}
                <circle cx="500" cy="280" r="82" fill="#0F2429" />
                <circle cx="500" cy="280" r="70" fill="none" stroke="#14B8A6" strokeWidth="2" strokeDasharray="5 4" />
                <text x="500" y="272" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="800">
                  Manitha Neeyam
                </text>
                <text x="500" y="294" textAnchor="middle" fill="#99F6E4" fontSize="11.5" fontWeight="600">
                  Care &amp; Support Hub
                </text>
                <text x="500" y="313" textAnchor="middle" fill="#CBD5E1" fontSize="10">
                  {filteredDepts.length} Departments
                </text>
              </svg>
            </div>

            {/* Mobile compact mind-map node chips */}
            <div className="sm:hidden grid grid-cols-2 gap-2">
              {filteredDepts.map((dept) => {
                const active = dept.id === activeDept.id;
                return (
                  <button
                    key={dept.id}
                    type="button"
                    onClick={() => setSelectedId(dept.id)}
                    className={`min-h-[48px] px-3 rounded-xl text-left text-xs border transition-colors ${
                      active
                        ? 'bg-[#0F766E] text-white border-[#0F766E]'
                        : 'bg-[#F6FAFA] text-[#0F2429] border-[#DAE6E6]'
                    }`}
                  >
                    <div className="font-bold">{dept.shortName}</div>
                    <div className={`text-[10px] ${active ? 'text-teal-100' : 'text-[#4A6066]'}`}>
                      {dept.inHospitalSupport.length} assist · {dept.recoverySteps.length} phases
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Live Branch Inspector */}
          <div className="xl:col-span-5 bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
            <div>
              <div className="text-xs font-semibold text-[#0F766E]">Selected Department Branch</div>
              <h3 className="font-display text-lg font-bold text-[#0F2429] mt-0.5">
                {activeDept.name}
              </h3>
              <p className="text-xs text-[#4A6066] mt-0.5">{activeDept.tagline}</p>
            </div>

            <div className="space-y-3">
              <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3.5">
                <div className="text-xs font-bold text-[#0F2429] inline-flex items-center gap-1.5 mb-2">
                  <HeartHandshake className="w-4 h-4 text-[#0F766E]" />
                  In-Hospital Assistive Support
                </div>
                <ul className="space-y-1.5 text-xs text-[#4A6066] list-disc pl-4">
                  {activeDept.inHospitalSupport.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-[#E6F4F3]/40 border border-[#0F766E]/20 p-3.5">
                <div className="text-xs font-bold text-[#0F2429] inline-flex items-center gap-1.5 mb-2">
                  <Stethoscope className="w-4 h-4 text-[#0F766E]" />
                  Physiotherapy &amp; Home Assist
                </div>
                <ul className="space-y-1.5 text-xs text-[#4A6066] list-disc pl-4">
                  {activeDept.physioHomeAssist.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-[#0F2429]">Step-by-Step Recovery Path</div>
                <div className="space-y-2">
                  {activeDept.recoverySteps.map((st, idx) => (
                    <div key={idx} className="rounded-xl border border-[#EEF4F4] p-3 text-xs">
                      <div className="flex items-center justify-between gap-2 font-semibold text-[#0F2429]">
                        <span>{st.stage}</span>
                        <span className="text-[#0F766E] tabular-nums">{st.timeframe}</span>
                      </div>
                      <ul className="mt-1 space-y-1 text-[#4A6066] list-disc pl-4">
                        {st.steps.map((s, si) => (
                          <li key={si}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-[#0F2429] inline-flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#0F766E]" />
                  Matching Chennai Hospitals
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {matchedHospitals.map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => onSelectHospital(h)}
                      className="min-h-[34px] px-2.5 rounded-lg border border-[#DAE6E6] hover:border-[#0F766E] bg-[#F6FAFA] text-[11px] font-medium text-[#0F2429]"
                    >
                      {h.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#EEF4F4]">
              <button
                type="button"
                onClick={() =>
                  onBookDepartmentSupport(
                    activeDept.recommendedService,
                    activeDept.recommendedAddonIds,
                    matchedHospitals[0]?.name,
                  )
                }
                className="min-h-[44px] px-3 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold"
              >
                Book Attender
              </button>
              <button
                type="button"
                onClick={() => onAskAiForDepartment(activeDept)}
                className="min-h-[44px] px-3 rounded-xl bg-[#E6F4F3] hover:bg-teal-100 text-[#0F766E] text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Ask AI Physio
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TREE VIEW */}
      {viewMode === 'tree' && (
        <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-[#0F2429]">
                Hierarchical Department Support Tree
              </h2>
              <p className="text-xs text-[#4A6066]">
                Expand any department to see required hospital assistance, physiotherapy/home care, recovery stages, and matching hospitals.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  const all: Record<string, boolean> = {};
                  CARE_DEPARTMENTS.forEach((d) => {
                    all[d.id] = true;
                  });
                  setExpandedDepts(all);
                }}
                className="min-h-[36px] px-3 rounded-lg border border-[#DAE6E6] text-xs font-semibold text-[#0F766E]"
              >
                Expand All
              </button>
              <button
                type="button"
                onClick={() => setExpandedDepts({})}
                className="min-h-[36px] px-3 rounded-lg border border-[#DAE6E6] text-xs font-semibold text-[#4A6066]"
              >
                Collapse All
              </button>
            </div>
          </div>

          <div className="space-y-2 border-l border-[#DAE6E6] ml-2 pl-4">
            {filteredDepts.map((dept) => {
              const isOpen = Boolean(expandedDepts[dept.id]);
              const hospitals = matchHospitalsForDepartment(dept);
              return (
                <div key={dept.id} className="rounded-xl border border-[#DAE6E6] overflow-hidden">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedDepts((prev) => ({ ...prev, [dept.id]: !isOpen }))
                    }
                    className="w-full min-h-[52px] px-4 flex items-center justify-between gap-3 bg-[#F6FAFA] hover:bg-[#EEF4F4]/70 text-left"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4 text-[#0F766E] shrink-0" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-[#4A6066] shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#0F2429] truncate">{dept.name}</div>
                        <div className="text-[11px] text-[#4A6066] truncate">{dept.tagline}</div>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-[#0F766E] whitespace-nowrap shrink-0 tabular-nums">
                      {hospitals.length} hospitals
                    </span>
                  </button>

                  {isOpen && (
                    <div className="p-4 bg-white border-t border-[#EEF4F4] grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      <div className="space-y-1.5">
                        <div className="font-bold text-[#0F2429]">Hospital Assistance</div>
                        <ul className="space-y-1 text-[#4A6066] list-disc pl-4">
                          {dept.inHospitalSupport.map((x, i) => (
                            <li key={i}>{x}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-1.5">
                        <div className="font-bold text-[#0F2429]">Physio &amp; Home Support</div>
                        <ul className="space-y-1 text-[#4A6066] list-disc pl-4">
                          {dept.physioHomeAssist.map((x, i) => (
                            <li key={i}>{x}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-1.5">
                        <div className="font-bold text-[#0F2429]">Recovery Phases</div>
                        {dept.recoverySteps.map((st, i) => (
                          <div key={i} className="text-[#4A6066]">
                            <strong className="text-[#0F2429]">{st.stage}</strong> ({st.timeframe})
                          </div>
                        ))}
                        <div className="flex flex-wrap gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() =>
                              onBookDepartmentSupport(dept.recommendedService, dept.recommendedAddonIds, hospitals[0]?.name)
                            }
                            className="min-h-[36px] px-3 rounded-lg bg-[#0F766E] text-white font-semibold"
                          >
                            Book Support
                          </button>
                          <button
                            type="button"
                            onClick={() => onAskAiForDepartment(dept)}
                            className="min-h-[36px] px-3 rounded-lg bg-[#E6F4F3] text-[#0F766E] font-semibold"
                          >
                            Ask AI
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
