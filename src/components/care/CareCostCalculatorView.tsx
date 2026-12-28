import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  ExternalLink,
  HandHeart,
  MapPin,
  Printer,
  ShieldCheck,
  Sparkles,
  Store,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CHENNAI_HUBS,
  DISEASE_COST_PROFILES,
  INSURANCE_DECODE_OPTIONS,
  NEARBY_VENDOR_QUOTES,
  ROOM_TIER_META,
  formatInr,
  type CareMode,
  type ChennaiHub,
  type HospitalTier,
  type RoomTier,
} from '../../data/costCalculatorData';
import type { ServiceType } from '../../types';

type CalcTab = 'package' | 'insurance_decode' | 'vendors_10km';

interface CareCostCalculatorViewProps {
  onBookAssist?: (serviceType: ServiceType, addons: string[], note: string) => void;
  onOpenSevaVolunteers?: () => void;
  onNotify?: (msg: string, tone?: 'ok' | 'alert') => void;
}

const TIER_LABEL: Record<HospitalTier, string> = {
  govt_trust: 'Govt / Trust',
  mid_private: 'Mid-Tier Private',
  corporate_nabh: 'NABH Corporate',
};

export function CareCostCalculatorView({
  onBookAssist,
  onOpenSevaVolunteers,
  onNotify,
}: CareCostCalculatorViewProps) {
  const [activeTab, setActiveTab] = useState<CalcTab>('package');
  const [diseaseId, setDiseaseId] = useState<string>('dengue');
  const [careMode, setCareMode] = useState<CareMode>('ipd');
  const [hospitalTier, setHospitalTier] = useState<HospitalTier>('mid_private');
  const [roomTier, setRoomTier] = useState<RoomTier>('twin');
  const [stayDays, setStayDays] = useState<number>(4);
  const [insuranceId, setInsuranceId] = useState<string>('corp_gmc');
  const [includeAttender, setIncludeAttender] = useState<boolean>(true);
  const [includeTpaDesk, setIncludeTpaDesk] = useState<boolean>(true);
  const [includeHomePickup, setIncludeHomePickup] = useState<boolean>(false);
  const [sevaFreeWaiver, setSevaFreeWaiver] = useState<boolean>(false);
  const [hub, setHub] = useState<ChennaiHub>('tnagar');
  const [radiusKm, setRadiusKm] = useState<number>(10);

  const disease = useMemo(
    () => DISEASE_COST_PROFILES.find((d) => d.id === diseaseId) ?? DISEASE_COST_PROFILES[0],
    [diseaseId],
  );
  const insurance = useMemo(
    () => INSURANCE_DECODE_OPTIONS.find((i) => i.id === insuranceId) ?? INSURANCE_DECODE_OPTIONS[0],
    [insuranceId],
  );
  const roomMeta = useMemo(
    () => ROOM_TIER_META.find((r) => r.id === roomTier) ?? ROOM_TIER_META[1],
    [roomTier],
  );

  const handleDiseaseChange = (nextId: string) => {
    setDiseaseId(nextId);
    const next = DISEASE_COST_PROFILES.find((d) => d.id === nextId);
    if (next) setStayDays(next.typicalDaysIpd);
  };

  const computeBreakdown = useMemo(() => {
    return (tier: HospitalTier) => {
      if (careMode === 'opd') {
        const opd = disease.opdBaseCost[tier];
        const medicalSubtotal = opd.consult + opd.procedure + opd.tests + opd.meds;
        const attenderFee = includeAttender ? 650 : 0;
        const tpaFee = includeTpaDesk && insurance.opdSupport ? 250 : 0;
        const pickupFee = includeHomePickup ? 290 : 0;
        const mnSupportTotal = sevaFreeWaiver ? 0 : attenderFee + tpaFee + pickupFee;
        const grossTotal = medicalSubtotal + mnSupportTotal;
        const insShare = Math.min(disease.opdInsuredShare, insurance.coverageFactorOpd);
        const insuranceCovered = Math.round(medicalSubtotal * insShare);
        const netOutOfPocket = Math.max(0, grossTotal - insuranceCovered);
        return {
          tier,
          consultOrProcedure: opd.consult + opd.procedure,
          roomAndNursing: 0,
          tests: opd.tests,
          meds: opd.meds,
          consumables: 0,
          mnSupportTotal,
          grossTotal,
          insuranceCovered,
          netOutOfPocket,
          roomDeductionApplied: false,
        };
      }

      const ipd = disease.ipdBaseCost[tier];
      const roomAndNursing = Math.round(ipd.roomPerDay * roomMeta.multiplier * stayDays);
      const medicalSubtotal = ipd.procedure + roomAndNursing + ipd.tests + ipd.meds + ipd.consumables;
      const attenderFee = includeAttender ? stayDays * 1150 : 0;
      const tpaFee = includeTpaDesk ? 650 : 0;
      const pickupFee = includeHomePickup ? 390 : 0;
      const mnSupportTotal = sevaFreeWaiver ? 0 : attenderFee + tpaFee + pickupFee;
      const grossTotal = medicalSubtotal + mnSupportTotal;

      // Realistic room-rent cap deduction heuristic when user selects Single/ICU on older capped policies
      const roomDeductionApplied =
        (roomTier === 'single' || roomTier === 'icu') &&
        (insurance.id === 'corp_gmc' || insurance.id === 'star_optima');
      const consumablesShare = insurance.consumablesCovered ? ipd.consumables : 0;
      const eligibleBase = ipd.procedure + roomAndNursing + ipd.tests + ipd.meds + consumablesShare;
      const effectiveFactor = Math.max(
        0,
        insurance.coverageFactorIpd * disease.ipdInsuredShare - (roomDeductionApplied ? 0.1 : 0),
      );
      const insuranceCovered =
        insurance.id === 'self_pay' ? 0 : Math.round(Math.min(eligibleBase, eligibleBase * effectiveFactor * 1.12));
      const netOutOfPocket = Math.max(0, grossTotal - insuranceCovered);

      return {
        tier,
        consultOrProcedure: ipd.procedure,
        roomAndNursing,
        tests: ipd.tests,
        meds: ipd.meds,
        consumables: ipd.consumables,
        mnSupportTotal,
        grossTotal,
        insuranceCovered,
        netOutOfPocket,
        roomDeductionApplied,
      };
    };
  }, [careMode, disease, roomMeta, stayDays, roomTier, insurance, includeAttender, includeTpaDesk, includeHomePickup, sevaFreeWaiver]);

  const activeQuote = computeBreakdown(hospitalTier);
  const comparisonChartData = (['govt_trust', 'mid_private', 'corporate_nabh'] as HospitalTier[]).map((t) => {
    const q = computeBreakdown(t);
    return {
      tier: TIER_LABEL[t],
      'Insurance Est.': q.insuranceCovered,
      'Your Net Cost': q.netOutOfPocket,
      'Gross Total': q.grossTotal,
    };
  });

  // 10 km nearby vendor quotes
  const vendorQuotes = useMemo(() => {
    const baseMeds = activeQuote.meds;
    const baseTests = activeQuote.tests;
    return NEARBY_VENDOR_QUOTES.map((v) => {
      const distanceKm = v.distanceByHubKm[hub];
      const medsQuote = v.medicineDiscountPct > 0 ? Math.round(baseMeds * (1 - v.medicineDiscountPct / 100)) : null;
      const testsQuote = v.testDiscountPct > 0 ? Math.round(baseTests * (1 - v.testDiscountPct / 100)) : null;
      const combinedBest = (medsQuote ?? baseMeds) + (testsQuote ?? baseTests);
      const savingsVsMrp = Math.max(0, baseMeds + baseTests - combinedBest);
      return {
        ...v,
        distanceKm,
        medsQuote,
        testsQuote,
        combinedBest,
        savingsVsMrp,
      };
    })
      .filter((v) => v.distanceKm <= radiusKm)
      .sort((a, b) => b.savingsVsMrp - a.savingsVsMrp);
  }, [activeQuote.meds, activeQuote.tests, hub, radiusKm]);

  const lowestMedVendor = useMemo(
    () =>
      vendorQuotes
        .filter((v) => v.medsQuote !== null)
        .sort((a, b) => (a.medsQuote ?? 0) - (b.medsQuote ?? 0))[0],
    [vendorQuotes],
  );
  const lowestTestVendor = useMemo(
    () =>
      vendorQuotes
        .filter((v) => v.testsQuote !== null)
        .sort((a, b) => (a.testsQuote ?? 0) - (b.testsQuote ?? 0))[0],
    [vendorQuotes],
  );

  const combined10kmSavings = useMemo(() => {
    const mrp = activeQuote.meds + activeQuote.tests;
    const bestMed = lowestMedVendor?.medsQuote ?? activeQuote.meds;
    const bestTest = lowestTestVendor?.testsQuote ?? activeQuote.tests;
    return Math.max(0, mrp - (bestMed + bestTest));
  }, [activeQuote.meds, activeQuote.tests, lowestMedVendor, lowestTestVendor]);

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <div className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1.5">
              <Calculator className="w-4 h-4" />
              OPD / IPD Package Calculator · Insurance Decode · 10 km Vendor Quotes
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2429]">
              Healthcare Cost, Insurance &amp; 10 km Quote Calculator
            </h2>
            <p className="text-xs sm:text-sm text-[#4A6066] leading-relaxed">
              Estimate outpatient or inpatient package costs for common diseases, inspect insurance benefits/merits/demerits, and compare medication &amp; diagnostic quotes across nearby pharmacies and labs within a <strong>10 km radius</strong>.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 print-hidden shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[40px] px-3.5 rounded-xl border border-[#DAE6E6] hover:border-[#0F766E] bg-[#F6FAFA] text-[#0F2429] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5 text-[#0F766E]" /> Print Quote
            </button>
            <button
              type="button"
              onClick={() => {
                onBookAssist?.(
                  careMode === 'ipd' ? 'insurance_desk' : 'hospital_escort',
                  ['report_collection', ...(includeTpaDesk ? ['insurance_help'] : [])],
                  `Quote saved for ${disease.name} (${careMode.toUpperCase()} · Est. net ${formatInr(activeQuote.netOutOfPocket)})`,
                );
              }}
              className="min-h-[40px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              Book With Estimate
            </button>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[#EEF4F4]" role="tablist">
          {([
            ['package', '1. Package & Analytics', Calculator],
            ['insurance_decode', '2. Insurance Decode (Merits & Demerits)', ShieldCheck],
            ['vendors_10km', '3. 10 km Meds & Lab Quotes', Store],
          ] as const).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              onClick={() => setActiveTab(id)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                activeTab === id
                  ? 'bg-[#0F2429] text-white'
                  : 'bg-[#F6FAFA] text-[#4A6066] border border-[#DAE6E6] hover:border-[#0F766E]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* Shared Controls Card */}
      <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="calc-disease" className="text-[11px] font-bold text-[#0F2429]">
            Disease / Procedure
          </label>
          <select
            id="calc-disease"
            value={diseaseId}
            onChange={(e) => handleDiseaseChange(e.target.value)}
            className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-medium text-[#0F2429]"
          >
            {DISEASE_COST_PROFILES.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.specialty})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <span className="text-[11px] font-bold text-[#0F2429] block">Support Mode</span>
          <div className="grid grid-cols-2 gap-1.5 bg-[#F6FAFA] p-1 rounded-xl border border-[#DAE6E6]">
            {([
              ['opd', 'Outpatient (OPD)'],
              ['ipd', 'Inpatient (IPD)'],
            ] as const).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setCareMode(mode)}
                className={`min-h-[40px] rounded-xl text-[11px] font-bold transition-colors ${
                  careMode === mode ? 'bg-[#0F766E] text-white' : 'text-[#4A6066] hover:text-[#0F2429]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="calc-tier" className="text-[11px] font-bold text-[#0F2429]">
            Hospital Tier
          </label>
          <select
            id="calc-tier"
            value={hospitalTier}
            onChange={(e) => setHospitalTier(e.target.value as HospitalTier)}
            className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-medium text-[#0F2429]"
          >
            <option value="govt_trust">Govt / Trust Hospital</option>
            <option value="mid_private">Mid-Tier Private Hospital</option>
            <option value="corporate_nabh">NABH Corporate Multi-Specialty</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="calc-insurance" className="text-[11px] font-bold text-[#0F2429]">
            Insurance / Govt Scheme
          </label>
          <select
            id="calc-insurance"
            value={insuranceId}
            onChange={(e) => setInsuranceId(e.target.value)}
            className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-medium text-[#0F2429]"
          >
            {INSURANCE_DECODE_OPTIONS.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </select>
        </div>

        {careMode === 'ipd' && (
          <>
            <div className="space-y-1.5">
              <label htmlFor="calc-room" className="text-[11px] font-bold text-[#0F2429]">
                Room Category
              </label>
              <select
                id="calc-room"
                value={roomTier}
                onChange={(e) => setRoomTier(e.target.value as RoomTier)}
                className="w-full min-h-[40px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs text-[#0F2429]"
              >
                {ROOM_TIER_META.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="calc-days" className="text-[11px] font-bold text-[#0F2429] flex justify-between">
                <span>Estimated Stay</span>
                <span className="tabular-nums text-[#0F766E]">{stayDays} day(s)</span>
              </label>
              <input
                id="calc-days"
                type="range"
                min={1}
                max={14}
                value={stayDays}
                onChange={(e) => setStayDays(Number(e.target.value))}
                className="w-full accent-[#0F766E] mt-2"
              />
            </div>
          </>
        )}

        <div className="md:col-span-2 flex flex-wrap items-center gap-3 pt-1">
          <label className="text-xs font-medium text-[#0F2429] inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={includeAttender}
              onChange={(e) => setIncludeAttender(e.target.checked)}
              className="accent-[#0F766E] w-4 h-4"
            />
            Add Manitha Neeyam Attender
          </label>
          <label className="text-xs font-medium text-[#0F2429] inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={includeTpaDesk}
              onChange={(e) => setIncludeTpaDesk(e.target.checked)}
              className="accent-[#0F766E] w-4 h-4"
            />
            TPA / Insurance Desk Aid
          </label>
          <label className="text-xs font-medium text-[#0F2429] inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={includeHomePickup}
              onChange={(e) => setIncludeHomePickup(e.target.checked)}
              className="accent-[#0F766E] w-4 h-4"
            />
            Lab/Medicine Pickup
          </label>
        </div>

        <div className={`col-span-full rounded-xl border p-3 flex flex-wrap items-center justify-between gap-2 ${sevaFreeWaiver ? 'bg-[#F0FDFA] border-[#0F766E]' : 'bg-[#F6FAFA] border-[#DAE6E6]'}`}>
          <label className="text-xs font-semibold text-[#0F2429] inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={sevaFreeWaiver}
              onChange={(e) => setSevaFreeWaiver(e.target.checked)}
              className="accent-[#0F766E] w-4 h-4"
            />
            <HandHeart className="w-4 h-4 text-[#0F766E]" />
            <span>
              Cannot afford service charges? <strong>Apply 100% Free Seva Waiver (₹0)</strong> — match with a free community volunteer.
            </span>
          </label>
          {onOpenSevaVolunteers && (
            <button
              type="button"
              onClick={onOpenSevaVolunteers}
              className="min-h-[40px] px-3.5 rounded-xl bg-white hover:bg-[#E6F4F3] border border-[#0F766E]/40 text-[#0F766E] text-[11px] font-bold"
            >
              Browse Free Seva Volunteers →
            </button>
          )}
        </div>
      </section>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4">
          <div className="text-[11px] font-medium text-[#4A6066]">Estimated Package Gross</div>
          <div className="font-display text-2xl font-extrabold text-[#0F2429] tabular-nums mt-1">
            {formatInr(activeQuote.grossTotal)}
          </div>
          <div className="text-[11px] text-[#4A6066] mt-0.5">{TIER_LABEL[hospitalTier]} · {careMode.toUpperCase()}</div>
        </div>
        <div className="bg-[#F0FDFA] border border-teal-200 rounded-2xl p-4">
          <div className="text-[11px] font-medium text-[#0F766E]">Est. Insurance / Scheme Cover</div>
          <div className="font-display text-2xl font-extrabold text-[#0F766E] tabular-nums mt-1">
            −{formatInr(activeQuote.insuranceCovered)}
          </div>
          <div className="text-[11px] text-[#0F766E] mt-0.5">{insurance.type}</div>
        </div>
        <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4">
          <div className="text-[11px] font-medium text-amber-900">Your Est. Out-of-Pocket</div>
          <div className="font-display text-2xl font-extrabold text-amber-950 tabular-nums mt-1">
            {formatInr(activeQuote.netOutOfPocket)}
          </div>
          <div className="text-[11px] text-amber-900 mt-0.5">Includes non-payables &amp; add-ons</div>
        </div>
        <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4">
          <div className="text-[11px] font-medium text-[#4A6066]">10 km Meds + Lab Savings</div>
          <div className="font-display text-2xl font-extrabold text-[#0F766E] tabular-nums mt-1">
            Save {formatInr(combined10kmSavings)}
          </div>
          <div className="text-[11px] text-[#4A6066] mt-0.5">{vendorQuotes.length} vendors inside {radiusKm} km</div>
        </div>
      </div>

      {/* TAB 1: PACKAGE & ANALYTICS */}
      {activeTab === 'package' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Itemized Breakdown */}
          <div className="lg:col-span-6 bg-white border border-[#DAE6E6] rounded-2xl overflow-hidden">
            <div className="px-4 py-3 bg-[#F6FAFA] border-b border-[#DAE6E6] flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-[#0F2429]">
                Itemized Estimate · {disease.name}
              </h3>
              <span className="text-[11px] text-[#4A6066] tabular-nums">
                {careMode === 'ipd' ? `${stayDays} days · ${roomMeta.label}` : 'Outpatient visit'}
              </span>
            </div>
            <div className="divide-y divide-[#EEF4F4] text-xs">
              <div className="px-4 py-2.5 flex justify-between">
                <span className="text-[#4A6066]">{careMode === 'ipd' ? 'Procedure / Doctor Fees' : 'Consultation & OPD Procedure'}</span>
                <span className="font-mono font-semibold tabular-nums text-[#0F2429]">{formatInr(activeQuote.consultOrProcedure)}</span>
              </div>
              {careMode === 'ipd' && (
                <div className="px-4 py-2.5 flex justify-between">
                  <span className="text-[#4A6066]">Room, Nursing &amp; Monitoring ({stayDays}d)</span>
                  <span className="font-mono font-semibold tabular-nums text-[#0F2429]">{formatInr(activeQuote.roomAndNursing)}</span>
                </div>
              )}
              <div className="px-4 py-2.5 flex justify-between">
                <span className="text-[#4A6066]">Diagnostics &amp; Lab Tests</span>
                <span className="font-mono font-semibold tabular-nums text-[#0F2429]">{formatInr(activeQuote.tests)}</span>
              </div>
              <div className="px-4 py-2.5 flex justify-between">
                <span className="text-[#4A6066]">Medications</span>
                <span className="font-mono font-semibold tabular-nums text-[#0F2429]">{formatInr(activeQuote.meds)}</span>
              </div>
              {careMode === 'ipd' && (
                <div className="px-4 py-2.5 flex justify-between">
                  <span className="text-[#4A6066]">Consumables (Gloves, PPE, IV sets)</span>
                  <span className="font-mono font-semibold tabular-nums text-[#0F2429]">{formatInr(activeQuote.consumables)}</span>
                </div>
              )}
              <div className="px-4 py-2.5 flex justify-between">
                <span className="text-[#4A6066]">Manitha Neeyam Support Add-ons</span>
                <span className="font-mono font-semibold tabular-nums text-[#0F2429]">{formatInr(activeQuote.mnSupportTotal)}</span>
              </div>
              <div className="px-4 py-2.5 flex justify-between bg-[#F0FDFA] text-[#0F766E] font-semibold">
                <span>Est. Insurance / Govt Scheme Coverage</span>
                <span className="font-mono tabular-nums">−{formatInr(activeQuote.insuranceCovered)}</span>
              </div>
              <div className="px-4 py-3 flex justify-between bg-[#0F2429] text-white font-bold text-sm">
                <span>Net Estimated Out-of-Pocket</span>
                <span className="font-mono tabular-nums">{formatInr(activeQuote.netOutOfPocket)}</span>
              </div>
            </div>
            {(activeQuote.roomDeductionApplied || careMode === 'ipd') && (
              <div className="p-3.5 bg-amber-50/80 border-t border-amber-200 text-[11px] text-amber-950 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  {roomMeta.subLimitWarning} {disease.insuranceNotes}
                </span>
              </div>
            )}
          </div>

          {/* McKinsey-Style Tier Comparison Chart */}
          <div className="lg:col-span-6 bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
            <div>
              <h3 className="font-display text-sm font-bold text-[#0F2429]">
                Hospital Tier Analytics: Insured vs Your Net Out-of-Pocket
              </h3>
              <p className="text-[11px] text-[#4A6066] mt-0.5">
                Compare the exact same condition &amp; policy across Govt/Trust, Mid-Tier Private, and Corporate NABH hospitals.
              </p>
            </div>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonChartData} margin={{ top: 8, right: 12, left: 4, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5EFEF" />
                  <XAxis dataKey="tier" tick={{ fontSize: 11, fill: '#4A6066' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#4A6066' }} tickFormatter={(v) => `₹${Math.round(Number(v) / 1000)}k`} />
                  <Tooltip formatter={(val) => formatInr(Number(val))} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="Insurance Est." stackId="a" fill="#0F766E" radius={[0, 0, 4, 4]} />
                  <Bar dataKey="Your Net Cost" stackId="a" fill="#D97706" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#EEF4F4] text-xs">
              <div>
                <div className="font-bold text-[#0F2429] mb-1">Typical Diagnostic Tests</div>
                <div className="text-[11px] text-[#4A6066] leading-relaxed">{disease.requiredTests.join(' · ')}</div>
              </div>
              <div>
                <div className="font-bold text-[#0F2429] mb-1">Common Medication Classes</div>
                <div className="text-[11px] text-[#4A6066] leading-relaxed">{disease.commonMedications.join(' · ')}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INSURANCE DECODE (OFFERS, BENEFITS, MERITS & DEMERITS) */}
      {activeTab === 'insurance_decode' && (
        <div className="space-y-5">
          {/* Active Policy Deep Decode */}
          <section className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EEF4F4] pb-3">
              <div>
                <div className="text-[11px] font-semibold text-[#0F766E]">
                  Selected Policy Decode · {insurance.type}
                </div>
                <h3 className="font-display text-lg font-extrabold text-[#0F2429] mt-0.5">
                  {insurance.name}
                </h3>
                <p className="text-xs text-[#4A6066] mt-0.5">
                  Best for: {insurance.bestFor} · Desk: {insurance.tpaOrDesk}
                </p>
              </div>
              <div className="text-right text-xs tabular-nums">
                <div className="text-[#4A6066]">Cashless Pre-Auth TAT</div>
                <div className="font-bold text-[#0F766E]">{insurance.cashlessTat}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3">
                <div className="text-[#4A6066] text-[11px]">Room-Rent Rule</div>
                <div className="font-semibold text-[#0F2429] mt-0.5">{insurance.roomRentRule}</div>
              </div>
              <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3">
                <div className="text-[#4A6066] text-[11px]">Waiting Period</div>
                <div className="font-semibold text-[#0F2429] mt-0.5">{insurance.waitingPeriod}</div>
              </div>
              <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3">
                <div className="text-[#4A6066] text-[11px]">Co-Pay Clause</div>
                <div className="font-semibold text-[#0F2429] mt-0.5">{insurance.coPayNote}</div>
              </div>
              <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3">
                <div className="text-[#4A6066] text-[11px]">Consumables / OPD</div>
                <div className="font-semibold text-[#0F2429] mt-0.5">
                  {insurance.consumablesCovered ? 'Consumables Included' : 'Consumables Excluded'} ·{' '}
                  {insurance.opdSupport ? 'OPD Eligible' : 'IPD Only'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div className="rounded-xl bg-[#F0FDFA] border border-teal-200 p-3.5 space-y-2">
                <div className="font-bold text-[#0F766E] inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Offers
                </div>
                <ul className="space-y-1.5 text-[#0F2429] list-disc pl-4">
                  {insurance.offers.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
              <div className="rounded-xl bg-[#F6FAFA] border border-[#DAE6E6] p-3.5 space-y-2">
                <div className="font-bold text-[#0F2429] inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E]" /> Key Benefits
                </div>
                <ul className="space-y-1.5 text-[#0F2429] list-disc pl-4">
                  {insurance.benefits.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
              <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3.5 space-y-2">
                <div className="font-bold text-emerald-900 inline-flex items-center gap-1.5">
                  <ThumbsUp className="w-3.5 h-3.5" /> Merits (Pros)
                </div>
                <ul className="space-y-1.5 text-emerald-950 list-disc pl-4">
                  {insurance.merits.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
              <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-3.5 space-y-2">
                <div className="font-bold text-amber-900 inline-flex items-center gap-1.5">
                  <ThumbsDown className="w-3.5 h-3.5" /> Demerits &amp; Watch-Outs
                </div>
                <ul className="space-y-1.5 text-amber-950 list-disc pl-4">
                  {insurance.demerits.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            </div>
          </section>

          {/* All 8 Policies Comparative Matrix */}
          <section className="bg-white border border-[#DAE6E6] rounded-2xl overflow-hidden">
            <div className="px-4 py-3 bg-[#F6FAFA] border-b border-[#DAE6E6] text-xs font-bold text-[#0F2429]">
              Side-by-Side Comparison Across All 8 Policies &amp; Schemes
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F6FAFA]/60 border-b border-[#DAE6E6] text-[11px] font-bold text-[#4A6066]">
                    <th className="py-2.5 px-4">Policy / Scheme</th>
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Room Cap</th>
                    <th className="py-2.5 px-3">Consumables</th>
                    <th className="py-2.5 px-3">OPD</th>
                    <th className="py-2.5 px-3 text-right">Est. IPD Cover</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF4F4]">
                  {INSURANCE_DECODE_OPTIONS.map((opt) => (
                    <tr
                      key={opt.id}
                      onClick={() => setInsuranceId(opt.id)}
                      className={`cursor-pointer hover:bg-[#F6FAFA] ${opt.id === insuranceId ? 'bg-[#E6F4F3]/60' : ''}`}
                    >
                      <td className="py-2.5 px-4 font-semibold text-[#0F2429] min-w-[200px]">{opt.name}</td>
                      <td className="py-2.5 px-3 text-[#4A6066] whitespace-nowrap">{opt.type}</td>
                      <td className="py-2.5 px-3 text-[#4A6066] min-w-[170px]">{opt.roomRentRule}</td>
                      <td className="py-2.5 px-3 font-medium">{opt.consumablesCovered ? 'Yes' : 'No / Rider'}</td>
                      <td className="py-2.5 px-3 font-medium">{opt.opdSupport ? 'Yes / Wallet' : 'No'}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums text-[#0F766E]">
                        {Math.round(opt.coverageFactorIpd * 100)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: 10 KM RADIUS MEDICATION & DIAGNOSTIC VENDOR QUOTES */}
      {activeTab === 'vendors_10km' && (
        <div className="space-y-5">
          <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="space-y-1">
                <label htmlFor="calc-hub" className="text-[11px] font-bold text-[#0F2429] inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#0F766E]" /> Locality Hub
                </label>
                <select
                  id="calc-hub"
                  value={hub}
                  onChange={(e) => setHub(e.target.value as ChennaiHub)}
                  className="block min-h-[40px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-medium text-[#0F2429]"
                >
                  {CHENNAI_HUBS.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1 min-w-[200px]">
                <label htmlFor="calc-radius" className="text-[11px] font-bold text-[#0F2429] flex justify-between">
                  <span>Search Radius</span>
                  <span className="tabular-nums text-[#0F766E]">Within {radiusKm} km</span>
                </label>
                <input
                  id="calc-radius"
                  type="range"
                  min={2}
                  max={10}
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(Number(e.target.value))}
                  className="w-full accent-[#0F766E]"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3 text-xs">
              {lowestMedVendor && (
                <div className="rounded-xl bg-[#F0FDFA] border border-teal-200 px-3 py-2">
                  <div className="text-[10px] text-[#0F766E] font-bold">Best Medicine Quote</div>
                  <div className="font-bold text-[#0F2429] tabular-nums">
                    {lowestMedVendor.name.split(' ')[0]} · {formatInr(lowestMedVendor.medsQuote ?? 0)}
                  </div>
                </div>
              )}
              {lowestTestVendor && (
                <div className="rounded-xl bg-amber-50/80 border border-amber-200 px-3 py-2">
                  <div className="text-[10px] text-amber-900 font-bold">Best Lab / Test Quote</div>
                  <div className="font-bold text-[#0F2429] tabular-nums">
                    {lowestTestVendor.name.split(' ')[0]} · {formatInr(lowestTestVendor.testsQuote ?? 0)}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Vendor Comparison Table */}
          <section className="bg-white border border-[#DAE6E6] rounded-2xl overflow-hidden">
            <div className="px-4 py-3 bg-[#F6FAFA] border-b border-[#DAE6E6] flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#0F2429]">
              <span>Best Pharmacies, Apps &amp; Labs Within {radiusKm} km ({vendorQuotes.length})</span>
              <span className="font-mono text-[11px] font-normal text-[#4A6066] tabular-nums">
                Baseline Hospital MRP: Meds {formatInr(activeQuote.meds)} · Tests {formatInr(activeQuote.tests)}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F6FAFA]/60 border-b border-[#DAE6E6] text-[11px] font-bold text-[#4A6066]">
                    <th className="py-2.5 px-4">Vendor / App</th>
                    <th className="py-2.5 px-3 text-right">Dist.</th>
                    <th className="py-2.5 px-3 text-right">Meds Quote</th>
                    <th className="py-2.5 px-3 text-right">Lab/Test Quote</th>
                    <th className="py-2.5 px-3 text-right">Est. Savings</th>
                    <th className="py-2.5 px-4">Delivery / Home Sample</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF4F4]">
                  {vendorQuotes.map((v) => (
                    <tr key={v.id} className="hover:bg-[#F6FAFA]">
                      <td className="py-3 px-4 min-w-[210px]">
                        <div className="font-semibold text-[#0F2429]">{v.name}</div>
                        <div className="text-[11px] text-[#4A6066]">{v.vendorType} · {v.rating}★</div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[#4A6066] whitespace-nowrap">
                        {v.distanceKm.toFixed(1)} km
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold tabular-nums text-[#0F2429] whitespace-nowrap">
                        {v.medsQuote !== null ? `${formatInr(v.medsQuote)}` : '—'}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold tabular-nums text-[#0F2429] whitespace-nowrap">
                        {v.testsQuote !== null ? `${formatInr(v.testsQuote)}` : '—'}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold tabular-nums text-[#0F766E] whitespace-nowrap">
                        {v.savingsVsMrp > 0 ? `Save ${formatInr(v.savingsVsMrp)}` : '—'}
                      </td>
                      <td className="py-3 px-4 text-[#4A6066] min-w-[200px]">
                        {v.deliveryOrReportTat}
                        {v.homeSampleAvailable ? ' · Home sample' : ''}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap space-x-2">
                        <a
                          href={v.referenceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#0F766E] hover:underline font-semibold inline-flex items-center gap-0.5"
                        >
                          Site <ExternalLink className="w-3 h-3" />
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            onNotify?.(`Saved quote preference: ${v.name} (${v.distanceKm.toFixed(1)} km).`);
                            onBookAssist?.(
                              'hospital_escort',
                              ['report_collection'],
                              `Pickup/lab aid requested via ${v.name} for ${disease.name}.`,
                            );
                          }}
                          className="text-[#0F2429] hover:text-[#0F766E] font-semibold"
                        >
                          Pickup
                        </button>
                      </td>
                    </tr>
                  ))}
                  {vendorQuotes.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-[#4A6066]">
                        Increase radius slider to see vendors around your locality hub.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* Honest Benchmark Note */}
      <div className="bg-[#EEF4F4]/70 rounded-xl px-4 py-3 text-[11px] text-[#4A6066] flex items-start gap-2 leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
        <span>
          <strong>Benchmark Estimate Notice:</strong> Hospital package prices, insurance payout factors, and 10 km vendor discounts are curated illustrative Chennai/Tamil Nadu benchmarks for planning and comparison only. Always verify final package quotes, room-rent caps, and exact medicine/test MRPs directly with the hospital billing desk, insurer/TPA, or vendor app before paying.
        </span>
      </div>
    </div>
  );
}
