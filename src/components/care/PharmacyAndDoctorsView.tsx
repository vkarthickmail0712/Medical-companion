import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  ExternalLink,
  MapPin,
  Minus,
  Pill,
  Plus,
  Search,
  ShoppingBag,
  Stethoscope,
  Trash2,
} from 'lucide-react';
import {
  CHENNAI_AREA_DOCTOR_HUBS,
  MEDICINE_COST_CATALOG,
  MEDICINE_PLATFORMS,
  SYMPTOM_TO_SPECIALIST,
  type MedicineCatalogItem,
} from '../../data/pharmacyAndDoctors';
import { formatINRSimple } from '../../lib/recoveryEngine';
import type { ServiceType } from '../../types';
import { WorkflowStepper } from '../shared/WorkflowStepper';

const BASKET_STORAGE_KEY = 'manithaneeyam_medicine_basket_v1';

type ShopTab = 'symptoms' | 'doctors' | 'projector' | 'platforms';

interface PharmacyAndDoctorsViewProps {
  onBookEscort: (serviceType: ServiceType, addons: string[], hospitalName?: string, note?: string) => void;
  onOpenDepartmentMap?: () => void;
  onNotify: (msg: string, tone?: 'ok' | 'alert') => void;
}

const MED_CATEGORIES: Array<'All' | MedicineCatalogItem['category']> = [
  'All',
  'Post-Op & Pain',
  'Fever & Infection',
  'Diabetes & BP',
  'Heart & Lipids',
  'Ortho & Comfort',
  'Home Care Supplies',
];

const QUICK_SYMPTOMS = [
  'fever',
  'chest pain',
  'knee pain',
  'burning urination',
  'acidity',
  'cough',
  'high sugar',
  'pregnancy',
  'ear pain',
  'skin rash',
  'blurry vision',
  'anxiety',
];

export function PharmacyAndDoctorsView({
  onBookEscort,
  onOpenDepartmentMap,
  onNotify,
}: PharmacyAndDoctorsViewProps) {
  const [activeTab, setActiveTab] = useState<ShopTab>('symptoms');

  // Symptom finder
  const [symptomQuery, setSymptomQuery] = useState('');

  // Area doctor finder
  const [zoneFilter, setZoneFilter] = useState<string>('all');
  const [specialtyFilter, setSpecialtyFilter] = useState('');

  // Medicine Cost Projector basket (itemId -> qty)
  const [medCategory, setMedCategory] = useState<'All' | MedicineCatalogItem['category']>('All');
  const [medSearch, setMedSearch] = useState('');
  const [monthsMultiplier, setMonthsMultiplier] = useState<1 | 2 | 3>(1);
  const [basket, setBasket] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem(BASKET_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, number>;
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      // ignore
    }
    return { med_pcm650: 1, med_panto: 1, med_dressing: 1 };
  });

  useEffect(() => {
    try {
      localStorage.setItem(BASKET_STORAGE_KEY, JSON.stringify(basket));
    } catch {
      // ignore
    }
  }, [basket]);

  const filteredSymptoms = useMemo(() => {
    const q = symptomQuery.trim().toLowerCase();
    if (!q) return SYMPTOM_TO_SPECIALIST;
    return SYMPTOM_TO_SPECIALIST.filter(
      (item) =>
        item.headline.toLowerCase().includes(q) ||
        item.specialist.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q) ||
        item.symptoms.some((s) => s.toLowerCase().includes(q)),
    );
  }, [symptomQuery]);

  const filteredAreas = useMemo(() => {
    const spec = specialtyFilter.trim().toLowerCase();
    return CHENNAI_AREA_DOCTOR_HUBS.filter((hub) => {
      if (zoneFilter !== 'all' && hub.id !== zoneFilter) return false;
      if (!spec) return true;
      return hub.recommendedCenters.some(
        (c) =>
          c.hospitalName.toLowerCase().includes(spec) ||
          c.standoutSpecialties.some((s) => s.toLowerCase().includes(spec)),
      );
    }).map((hub) => ({
      ...hub,
      recommendedCenters: !spec
        ? hub.recommendedCenters
        : hub.recommendedCenters.filter(
            (c) =>
              c.hospitalName.toLowerCase().includes(spec) ||
              c.standoutSpecialties.some((s) => s.toLowerCase().includes(spec)),
          ),
    }));
  }, [zoneFilter, specialtyFilter]);

  const filteredMedicines = useMemo(() => {
    const q = medSearch.trim().toLowerCase();
    return MEDICINE_COST_CATALOG.filter((m) => {
      if (medCategory !== 'All' && m.category !== medCategory) return false;
      if (!q) return true;
      return (
        m.genericName.toLowerCase().includes(q) ||
        m.brandExample.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
      );
    });
  }, [medCategory, medSearch]);

  const totals = useMemo(() => {
    let branded = 0;
    let generic = 0;
    let count = 0;
    for (const item of MEDICINE_COST_CATALOG) {
      const qty = basket[item.id] || 0;
      if (qty > 0) {
        branded += item.brandedPriceINR * qty;
        generic += item.genericPriceINR * qty;
        count += qty;
      }
    }
    const brandedScaled = branded * monthsMultiplier;
    const genericScaled = generic * monthsMultiplier;
    const savings = Math.max(0, brandedScaled - genericScaled);
    const pct = brandedScaled > 0 ? Math.round((savings / brandedScaled) * 100) : 0;
    return { brandedScaled, genericScaled, savings, pct, count };
  }, [basket, monthsMultiplier]);

  const updateQty = (id: string, delta: number) => {
    setBasket((prev) => {
      const nextQty = Math.max(0, (prev[id] || 0) + delta);
      const copy = { ...prev };
      if (nextQty === 0) delete copy[id];
      else copy[id] = nextQty;
      return copy;
    });
  };

  const stepNumber =
    activeTab === 'symptoms' ? 1 : activeTab === 'doctors' ? 2 : activeTab === 'projector' ? 3 : 4;

  return (
    <div className="space-y-5">
      {/* Start-to-End Guidance Stepper */}
      <WorkflowStepper
        title="Start-to-End Symptom, Doctor & Medicine Flow"
        activeStepNumber={stepNumber}
        steps={[
          {
            id: 'symptoms',
            step: 1,
            label: 'Check Symptom',
            hint: 'Right specialist',
            onClick: () => setActiveTab('symptoms'),
          },
          {
            id: 'doctors',
            step: 2,
            label: 'Area Doctors',
            hint: 'Chennai zones',
            onClick: () => setActiveTab('doctors'),
          },
          {
            id: 'projector',
            step: 3,
            label: 'Medicine Cost',
            hint: 'Brand vs generic',
            onClick: () => setActiveTab('projector'),
          },
          {
            id: 'platforms',
            step: 4,
            label: 'Buying Platforms',
            hint: '8 verified portals',
            onClick: () => setActiveTab('platforms'),
          },
          {
            id: 'escort',
            step: 5,
            label: 'Book Support',
            hint: 'Pharmacy / OPD',
            onClick: () =>
              onBookEscort(
                'pharmacy_errands',
                ['pharmacy_pickup'],
                undefined,
                'Added medicine pickup & pharmacy run request.',
              ),
          },
        ]}
      />

      {/* Section Header + Sub-Tab Controls */}
      <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1.5">
              <ShoppingBag className="w-4 h-4" />
              Medical Care Shopping, Cost Projector &amp; Specialist Finder
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2429] mt-0.5">
              Which Doctor to See, Where to Go &amp; How to Save on Medicines
            </h2>
            <p className="text-xs sm:text-sm text-[#4A6066] mt-1 max-w-3xl">
              Match symptoms to the right specialty, explore trusted Chennai hospital zones, project branded vs. generic medicine costs, and compare 8 official buying platforms.
            </p>
          </div>
          {totals.count > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab('projector')}
              className="min-h-[42px] px-4 rounded-xl bg-[#0F2429] text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap self-start sm:self-auto tabular-nums"
            >
              <Pill className="w-4 h-4 text-teal-300" />
              Basket ({totals.count}) · Save {formatINRSimple(totals.savings)}
            </button>
          )}
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {([
            ['symptoms', 'Symptom → Specialist', Stethoscope],
            ['doctors', 'Area-Wise Doctors (Chennai)', MapPin],
            ['projector', 'Medicine Cost Projector', Pill],
            ['platforms', '8 Buying Platforms', ShoppingBag],
          ] as const).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`min-h-[42px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border transition-colors ${
                activeTab === key
                  ? 'bg-[#0F766E] text-white border-[#0F766E]'
                  : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: SYMPTOM -> SPECIALIST FINDER */}
      {activeTab === 'symptoms' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
            <label htmlFor="symptom-search" className="block text-sm font-bold text-[#0F2429]">
              Describe your symptom to see which specialist doctor to consult
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#4A6066] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="symptom-search"
                type="search"
                value={symptomQuery}
                onChange={(e) => setSymptomQuery(e.target.value)}
                placeholder="Type a symptom (e.g., chest pain, knee swelling, burning urine, fever, acidity)..."
                className="w-full min-h-[46px] pl-10 pr-4 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {QUICK_SYMPTOMS.map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => setSymptomQuery(sym)}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-medium border transition-colors ${
                    symptomQuery.toLowerCase() === sym
                      ? 'bg-[#0F766E] text-white border-[#0F766E]'
                      : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
                  }`}
                >
                  {sym}
                </button>
              ))}
              {symptomQuery && (
                <button
                  type="button"
                  onClick={() => setSymptomQuery('')}
                  className="min-h-[36px] px-3 rounded-lg text-xs font-semibold text-[#0F766E] hover:underline"
                >
                  Clear filter
                </button>
              )}
            </div>
          </div>

          {filteredSymptoms.length === 0 ? (
            <div className="bg-white border border-[#DAE6E6] rounded-2xl p-8 text-center space-y-2">
              <Stethoscope className="w-7 h-7 text-[#0F766E] mx-auto" />
              <p className="text-sm font-semibold text-[#0F2429]">No exact symptom match found</p>
              <p className="text-xs text-[#4A6066]">
                For unclear or multiple symptoms, start with a <strong>General Physician (MD Internal Medicine)</strong> who can route you to the right specialist.
              </p>
              <button
                type="button"
                onClick={() => setSymptomQuery('')}
                className="min-h-[40px] px-4 rounded-xl bg-[#E6F4F3] text-[#0F766E] text-xs font-semibold mt-2"
              >
                Show All 16 Symptom Guides
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredSymptoms.map((rule) => {
                const isEmg = rule.urgency === 'emergency_108';
                const isSameDay = rule.urgency === 'same_day';
                return (
                  <div
                    key={rule.id}
                    className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-3 ${
                      isEmg
                        ? 'bg-[#FEF2F2]/60 border-red-200'
                        : 'bg-white border-[#DAE6E6]'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-bold uppercase tracking-wide text-[#0F766E]">
                            Check: {rule.specialist}
                          </div>
                          <h3 className="font-display text-sm sm:text-base font-bold text-[#0F2429] mt-0.5">
                            {rule.headline}
                          </h3>
                        </div>
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wide shrink-0 ${
                            isEmg
                              ? 'text-[#DC2626]'
                              : isSameDay
                                ? 'text-[#B45309]'
                                : 'text-[#0F766E]'
                          }`}
                        >
                          {isEmg ? 'Emergency 108' : isSameDay ? 'Same-Day OPD' : 'Planned Consult'}
                        </span>
                      </div>
                      <p className="text-xs text-[#4A6066] leading-relaxed">
                        {rule.whyThisDoctor}
                      </p>
                      <div className="text-xs text-[#0F2429]">
                        <span className="font-semibold">Department: </span>
                        <span className="text-[#4A6066]">{rule.department}</span>
                      </div>
                      <div className="text-xs text-[#0F2429]">
                        <span className="font-semibold">Common tests: </span>
                        <span className="text-[#4A6066]">{rule.commonTests.join(', ')}</span>
                      </div>
                      <div className={`text-[11px] rounded-xl px-3 py-2 flex items-start gap-1.5 ${
                        isEmg ? 'bg-red-100/80 text-[#991B1B]' : 'bg-[#FFFBEB] text-[#92400E]'
                      }`}>
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>
                          <strong>Go to ER / 108 if:</strong> {rule.whenToGoEr}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2 border-t border-[#EEF4F4]">
                      <button
                        type="button"
                        onClick={() => {
                          setSpecialtyFilter(rule.department.split(/[ /&]/)[0]);
                          setZoneFilter('all');
                          setActiveTab('doctors');
                        }}
                        className="min-h-[40px] px-3.5 rounded-xl bg-[#E6F4F3] hover:bg-teal-100 text-[#0F766E] text-xs font-semibold"
                      >
                        Find Area Centers
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onBookEscort(
                            rule.recommendedService,
                            isEmg ? ['wheelchair'] : ['report_collection'],
                            undefined,
                            `Consultation support for ${rule.specialist} (${rule.department})`,
                          )
                        }
                        className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold text-white ${
                          isEmg ? 'bg-[#DC2626] hover:bg-red-700' : 'bg-[#0F2429] hover:bg-[#1C3840]'
                        }`}
                      >
                        {isEmg ? 'Urgent Assist' : 'Book Attender'}
                      </button>
                      {onOpenDepartmentMap && rule.linkedCareDeptId && (
                        <button
                          type="button"
                          onClick={onOpenDepartmentMap}
                          className="min-h-[40px] px-3 text-xs font-semibold text-[#0F766E] hover:underline"
                        >
                          Dept Tree
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <p className="text-[11px] text-[#4A6066] bg-[#EEF4F4]/70 rounded-xl px-4 py-3 leading-relaxed">
            Educational triage guide only — not a medical diagnosis. When in doubt or experiencing severe chest pain, breathing trouble, heavy bleeding, or sudden weakness, call <strong className="text-[#0F2429]">108 / 112</strong> immediately.
          </p>
        </div>
      )}

      {/* TAB 2: AREA-WISE SPECIALIST DOCTOR HUBS (CHENNAI) */}
      {activeTab === 'doctors' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#4A6066] mb-1">
                Filter by Chennai Area / Zone
              </label>
              <select
                value={zoneFilter}
                onChange={(e) => setZoneFilter(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
              >
                <option value="all">All Chennai Zones (6 Major Hubs)</option>
                {CHENNAI_AREA_DOCTOR_HUBS.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.zone}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4A6066] mb-1">
                Filter by Specialty or Hospital
              </label>
              <input
                type="search"
                value={specialtyFilter}
                onChange={(e) => setSpecialtyFilter(e.target.value)}
                placeholder="e.g., Cardiology, Ortho, Oncology, Eye, Liver..."
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
              />
            </div>
          </div>

          <div className="space-y-4">
            {filteredAreas.map((hub) => (
              <section key={hub.id} className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
                <div>
                  <div className="flex items-center gap-1.5 text-[#0F766E] text-xs font-bold">
                    <MapPin className="w-4 h-4" />
                    {hub.zone}
                  </div>
                  <p className="text-[11px] text-[#4A6066] mt-0.5">Covers: {hub.localities}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {hub.recommendedCenters.map((center) => (
                    <div
                      key={center.hospitalName}
                      className="rounded-xl border border-[#EEF4F4] bg-[#F6FAFA]/70 p-3.5 flex flex-col justify-between gap-2.5"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-xs font-bold text-[#0F2429] leading-snug">
                            {center.hospitalName}
                          </h3>
                          <span className="text-[10px] font-semibold text-[#0F766E] shrink-0">
                            {center.sector}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#0F2429]">
                          <span className="font-semibold">Strong departments: </span>
                          <span className="text-[#4A6066]">
                            {center.standoutSpecialties.join(', ')}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#4A6066] leading-relaxed">{center.opdTip}</p>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E6EFEF]">
                        <a
                          href={center.portalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] font-semibold text-[#0F766E] inline-flex items-center gap-1 hover:underline"
                        >
                          Official OPD Portal
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            onBookEscort(
                              'hospital_escort',
                              ['report_collection'],
                              center.hospitalName,
                              `OPD escort selected for ${center.hospitalName}.`,
                            )
                          }
                          className="min-h-[34px] px-2.5 rounded-lg bg-[#E6F4F3] hover:bg-teal-100 text-[#0F766E] text-[11px] font-semibold"
                        >
                          Book Escort
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <p className="text-[11px] text-[#4A6066] bg-[#EEF4F4]/70 rounded-xl px-4 py-3 leading-relaxed">
            For accuracy and privacy, this guide lists verified hospital specialist departments rather than personal doctor phone numbers. Always confirm individual consultant OPD availability on the hospital&apos;s official portal.
          </p>
        </div>
      )}

      {/* TAB 3: MEDICINE COST PROJECTOR */}
      {activeTab === 'projector' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Medicine catalog */}
          <div className="lg:col-span-8 space-y-3">
            <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 space-y-3">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#4A6066] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={medSearch}
                    onChange={(e) => setMedSearch(e.target.value)}
                    placeholder="Search generic salt or brand (e.g., Dolo, Pantoprazole, Metformin)..."
                    className="w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
                  />
                </div>
                <select
                  value={medCategory}
                  onChange={(e) => setMedCategory(e.target.value as 'All' | MedicineCatalogItem['category'])}
                  className="min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
                >
                  {MED_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredMedicines.map((med) => {
                const qty = basket[med.id] || 0;
                const diff = med.brandedPriceINR - med.genericPriceINR;
                return (
                  <div
                    key={med.id}
                    className="bg-white border border-[#DAE6E6] rounded-2xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-xs font-bold text-[#0F2429]">{med.genericName}</h3>
                        <span className="text-[10px] font-semibold text-[#4A6066] shrink-0">
                          {med.prescriptionRequired ? 'Rx' : 'OTC'}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#4A6066]">
                        Brand ref: {med.brandExample} · {med.packLabel}
                      </div>
                      <p className="text-[11px] text-[#4A6066] leading-relaxed">{med.note}</p>
                    </div>

                    <div className="space-y-2.5 pt-2 border-t border-[#EEF4F4]">
                      <div className="flex items-center justify-between text-xs tabular-nums">
                        <div>
                          <span className="text-[#4A6066]">Brand: </span>
                          <span className="line-through text-[#4A6066]">{formatINRSimple(med.brandedPriceINR)}</span>
                        </div>
                        <div>
                          <span className="text-[#0F766E] font-bold">
                            Generic: {formatINRSimple(med.genericPriceINR)}
                          </span>
                          <span className="text-[10px] text-[#059669] ml-1.5 font-semibold">
                            (-{formatINRSimple(diff)})
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <div className="inline-flex items-center gap-1 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] p-0.5">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${med.genericName}`}
                            onClick={() => updateQty(med.id, -1)}
                            disabled={qty === 0}
                            className="min-h-[36px] min-w-[36px] rounded-lg inline-flex items-center justify-center text-[#0F2429] hover:bg-white disabled:opacity-35"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold tabular-nums">{qty}</span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${med.genericName}`}
                            onClick={() => updateQty(med.id, 1)}
                            className="min-h-[36px] min-w-[36px] rounded-lg inline-flex items-center justify-center text-[#0F766E] hover:bg-white"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => updateQty(med.id, 1)}
                          className="min-h-[38px] px-3 rounded-xl bg-[#E6F4F3] hover:bg-teal-100 text-[#0F766E] text-xs font-semibold"
                        >
                          {qty === 0 ? 'Add' : '+1 Pack'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Sticky Cost Projection Summary */}
          <aside className="lg:col-span-4 bg-[#0F2429] text-white rounded-2xl p-5 space-y-4 lg:sticky lg:top-20">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold">Projected Cost Summary</h3>
              {totals.count > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setBasket({});
                    onNotify('Medicine estimator basket cleared.');
                  }}
                  className="text-xs text-teal-200 hover:text-white inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] text-teal-200 font-semibold">Projection Duration</div>
              <div className="grid grid-cols-3 gap-1.5">
                {([1, 2, 3] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMonthsMultiplier(m)}
                    className={`min-h-[38px] rounded-xl text-xs font-semibold tabular-nums transition-colors ${
                      monthsMultiplier === m
                        ? 'bg-[#0F766E] text-white'
                        : 'bg-white/10 text-teal-100 hover:bg-white/15'
                    }`}
                  >
                    {m} {m === 1 ? 'Month' : 'Months'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 py-3 border-y border-white/15 text-xs tabular-nums">
              <div className="flex items-center justify-between">
                <span className="text-white/75">Branded Retail Est.</span>
                <span className="line-through text-white/75">{formatINRSimple(totals.brandedScaled)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-teal-100">Jan Aushadhi / Generic</span>
                <span className="font-extrabold text-white">{formatINRSimple(totals.genericScaled)}</span>
              </div>
              <div className="flex items-center justify-between text-emerald-300 font-bold pt-1">
                <span>Estimated Savings</span>
                <span>
                  {formatINRSimple(totals.savings)} ({totals.pct}%)
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setActiveTab('platforms')}
                className="w-full min-h-[44px] rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold"
              >
                Compare 8 Buying Platforms
              </button>
              <button
                type="button"
                onClick={() =>
                  onBookEscort(
                    'pharmacy_errands',
                    ['pharmacy_pickup'],
                    undefined,
                    `Attender pharmacy pickup requested (${totals.count} items, est. ₹${totals.genericScaled}).`,
                  )
                }
                className="w-full min-h-[42px] rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold"
              >
                Book Attender for Pickup
              </button>
            </div>

            <p className="text-[10px] text-white/65 leading-relaxed">
              Prices are approximate Chennai/India retail &amp; generic MRP references. Never substitute critical narrow-margin medicines (e.g., epilepsy, transplant, blood thinners) without your prescribing doctor&apos;s approval.
            </p>
          </aside>
        </div>
      )}

      {/* TAB 4: 8 ALTERNATE MEDICINE BUYING PLATFORMS */}
      {activeTab === 'platforms' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {MEDICINE_PLATFORMS.map((pl) => (
              <div
                key={pl.id}
                className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-bold text-[#0F766E]">{pl.type}</div>
                      <h3 className="font-display text-base font-bold text-[#0F2429]">{pl.name}</h3>
                    </div>
                    <span className="text-xs font-bold text-[#059669] tabular-nums shrink-0">
                      {pl.typicalSavings}
                    </span>
                  </div>
                  <div className="text-xs text-[#0F2429]">
                    <span className="font-semibold">Delivery: </span>
                    <span className="text-[#4A6066]">{pl.deliveryInfo}</span>
                  </div>
                  <div className="text-xs text-[#0F2429]">
                    <span className="font-semibold">Best for: </span>
                    <span className="text-[#4A6066]">{pl.bestFor}</span>
                  </div>
                  <p className="text-xs text-[#4A6066] leading-relaxed">{pl.pros}</p>
                </div>

                <div className="pt-2 border-t border-[#EEF4F4] flex items-center justify-between gap-2">
                  <a
                    href={pl.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] px-4 rounded-xl bg-[#E6F4F3] hover:bg-teal-100 text-[#0F766E] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    Visit Official Site
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      onBookEscort(
                        'pharmacy_errands',
                        ['pharmacy_pickup'],
                        undefined,
                        `Requested pharmacy bill/pickup assistance (${pl.name}).`,
                      )
                    }
                    className="text-xs font-semibold text-[#0F2429] hover:text-[#0F766E] hover:underline"
                  >
                    Pickup Help
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F2429]">
              <Building2 className="w-4 h-4 text-[#0F766E]" />
              Safe Medicine Buying &amp; Reimbursement Checklist
            </div>
            <ul className="text-xs text-[#4A6066] space-y-1 list-disc pl-5 leading-relaxed">
              <li>Always verify the <strong>batch number, MRP, and expiry date</strong> upon delivery.</li>
              <li>Save the <strong>GST-itemized invoice PDF</strong> with patient name &amp; doctor name for post-hospitalization insurance reimbursement claims.</li>
              <li>Check cold-chain ice packs on delivery for <strong>insulin, vaccines, and eye drops</strong>.</li>
              <li>Keep a copy of your valid <strong>prescription</strong> handy for Schedule H / H1 antibiotics and chronic medicines.</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
