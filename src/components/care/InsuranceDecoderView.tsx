import { useMemo, useState } from 'react';
import {
  Building2,
  Calculator,
  CheckCircle2,
  ExternalLink,
  Landmark,
  Layers,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  POLICY_CLAUSE_GLOSSARY,
  TOP_20_INSURERS,
  type InsurerType,
} from '../../data/campsAndInsurers';
import {
  GOVT_AND_PRIVATE_SCHEMES_OFFERS,
  IT_COMPANY_GMC_AND_TPAS,
  MAJOR_INDIA_TPAS,
  POLICY_ARCHETYPES,
  POLICY_COMPARISON_BENCHMARKS,
} from '../../data/policyInsights';

interface InsuranceDecoderViewProps {
  onBookInsuranceHelp: (note: string) => void;
}

const INSURER_TYPES: Array<'All' | InsurerType> = ['All', 'Standalone', 'Private General', 'PSU', 'Govt Scheme'];

export function InsuranceDecoderView({ onBookInsuranceHelp }: InsuranceDecoderViewProps) {
  const [sectionTab, setSectionTab] = useState<'insurers' | 'benchmarks' | 'it_tpa' | 'schemes'>('insurers');
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | InsurerType>('All');
  const [compareIds, setCompareIds] = useState<string[]>(['star', 'hdfc_ergo', 'new_india']);
  const [clauseQuery, setClauseQuery] = useState('');
  const [itQuery, setItQuery] = useState('');
  const [schemeFilter, setSchemeFilter] = useState<'All' | 'Govt Free / Subsidized' | 'Employee / Defense Govt' | 'Private Retail / IRDAI Offer'>('All');

  // Room-Rent Proportionate Deduction Calculator
  const [totalBill, setTotalBill] = useState('200000');
  const [policyCap, setPolicyCap] = useState('5000');
  const [chosenRoom, setChosenRoom] = useState('8000');

  const filteredInsurers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOP_20_INSURERS.filter((ins) => {
      if (typeFilter !== 'All' && ins.type !== typeFilter) return false;
      if (!q) return true;
      return (
        ins.name.toLowerCase().includes(q) ||
        ins.shortName.toLowerCase().includes(q) ||
        ins.type.toLowerCase().includes(q) ||
        ins.plans.some((p) => p.planName.toLowerCase().includes(q) || p.roomRentRule.toLowerCase().includes(q))
      );
    });
  }, [query, typeFilter]);

  const comparedInsurers = useMemo(
    () => TOP_20_INSURERS.filter((i) => compareIds.includes(i.id)),
    [compareIds],
  );

  const filteredClauses = useMemo(() => {
    const q = clauseQuery.trim().toLowerCase();
    if (!q) return POLICY_CLAUSE_GLOSSARY;
    return POLICY_CLAUSE_GLOSSARY.filter(
      (c) => c.term.toLowerCase().includes(q) || c.plainMeaning.toLowerCase().includes(q),
    );
  }, [clauseQuery]);

  // Deduction math
  const billNum = Math.max(0, Number(totalBill) || 0);
  const capNum = Math.max(0, Number(policyCap) || 0);
  const roomNum = Math.max(1, Number(chosenRoom) || 1);
  const ratio = capNum > 0 && roomNum > capNum ? capNum / roomNum : 1;
  const estPayout = Math.round(billNum * ratio);
  const estGap = Math.max(0, billNum - estPayout);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2429] tracking-tight">
              Policy Decode, Comparison, IT Company TPAs &amp; Schemes
            </h1>
            <p className="text-xs sm:text-sm text-[#4A6066] mt-0.5 max-w-3xl">
              Compare room-rent caps, restoration, consumables, waiting periods, Policybazaar-style retail benchmarks, corporate IT company default TPAs, and Government / Private schemes &amp; IRDAI offers.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <a
              href="https://www.policybazaar.com/health-insurance/"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] px-4 rounded-xl border border-[#DAE6E6] hover:border-[#0F766E] bg-[#F6FAFA] text-[#0F2429] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              Official Policybazaar Quotes
              <ExternalLink className="w-3.5 h-3.5 text-[#0F766E]" />
            </a>
            <button
              type="button"
              onClick={() => onBookInsuranceHelp('Insurance pre-auth & policy decoding desk assistance requested.')}
              className="min-h-[42px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold"
            >
              Book TPA Desk Helper
            </button>
          </div>
        </div>

        {/* Policy Decode Sub-Navigation */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {([
            ['insurers', 'Top 20 Insurers & Calculator', ShieldCheck],
            ['benchmarks', 'Policy Types & Benefit Matrix', Layers],
            ['it_tpa', 'IT Company GMC & TPAs', Building2],
            ['schemes', 'Govt & Private Schemes / Offers', Landmark],
          ] as const).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSectionTab(key)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border transition-colors ${
                sectionTab === key
                  ? 'bg-[#0F766E] text-white border-[#0F766E]'
                  : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {sectionTab === 'insurers' && (

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#4A6066] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Star Health, HDFC ERGO, Optima, ReAssure, New India, CMCHIS..."
              className="w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
            />
          </div>
          <div className="flex gap-1 overflow-x-auto pb-0.5">
            {INSURER_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`min-h-[42px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border ${
                  typeFilter === t
                    ? 'bg-[#0F2429] text-white border-[#0F2429]'
                    : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        )}
      </div>

      {/* SECTION 1: TOP 20 INSURERS & CALCULATOR */}
      {sectionTab === 'insurers' && (
      <div className="space-y-5">
      {/* Live Room-Rent Proportionate Deduction Calculator */}
      <section className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-[#0F766E]" />
          <div>
            <h2 className="font-display text-base font-bold text-[#0F2429]">
              Room-Rent Proportionate Deduction Calculator
            </h2>
            <p className="text-xs text-[#4A6066]">
              Check how upgrading above your policy&apos;s daily room-rent cap affects total claim payout (illustrative estimate).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3 items-end text-xs">
          <div>
            <label className="block text-[11px] font-medium text-[#4A6066] mb-1">Hospital Bill (₹)</label>
            <input
              type="number"
              min={0}
              value={totalBill}
              onChange={(e) => setTotalBill(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#4A6066] mb-1">Policy Room Cap / Day (₹)</label>
            <input
              type="number"
              min={0}
              value={policyCap}
              onChange={(e) => setPolicyCap(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#4A6066] mb-1">Chosen Room / Day (₹)</label>
            <input
              type="number"
              min={1}
              value={chosenRoom}
              onChange={(e) => setChosenRoom(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] tabular-nums"
            />
          </div>
          <div className="rounded-xl bg-[#E6F4F3]/70 border border-[#0F766E]/30 px-3.5 py-2.5">
            <div className="text-[11px] text-[#4A6066]">Est. Payout ({Math.round(ratio * 100)}%)</div>
            <div className="font-display text-base font-bold text-[#0F766E] tabular-nums">
              ₹{estPayout.toLocaleString('en-IN')}
            </div>
          </div>
          <div className={`rounded-xl border px-3.5 py-2.5 ${estGap > 0 ? 'bg-red-50 border-red-200' : 'bg-[#F6FAFA] border-[#EEF4F4]'}`}>
            <div className="text-[11px] text-[#4A6066]">Est. Out-of-Pocket Gap</div>
            <div className={`font-display text-base font-bold tabular-nums ${estGap > 0 ? 'text-[#DC2626]' : 'text-[#0F2429]'}`}>
              ₹{estGap.toLocaleString('en-IN')}
            </div>
          </div>
        </div>
      </section>

      {/* Side-by-Side Comparison Table (up to 3 insurers) */}
      {comparedInsurers.length > 0 && (
        <section className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2 className="font-display text-base font-bold text-[#0F2429]">
              Side-by-Side Plan Decoder ({comparedInsurers.length} / 3)
            </h2>
            <span className="text-[11px] text-[#4A6066]">
              Click &quot;Compare&quot; on any insurer below to swap plans
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-[#DAE6E6] text-left bg-[#F6FAFA]">
                  <th className="py-2.5 px-3 font-semibold text-[#4A6066] w-36">Parameter</th>
                  {comparedInsurers.map((ins) => (
                    <th key={ins.id} className="py-2.5 px-3 font-bold text-[#0F2429]">
                      <div className="flex items-center justify-between gap-1">
                        <span>{ins.shortName}</span>
                        <button
                          type="button"
                          onClick={() => toggleCompare(ins.id)}
                          aria-label={`Remove ${ins.shortName} from comparison`}
                          className="text-[#4A6066] hover:text-[#DC2626]"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="text-[11px] font-normal text-[#0F766E]">{ins.plans[0].planName}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF4F4]">
                <tr>
                  <td className="py-2.5 px-3 font-medium text-[#4A6066]">Sum Insured</td>
                  {comparedInsurers.map((i) => <td key={i.id} className="py-2.5 px-3 tabular-nums font-semibold">{i.plans[0].sumInsured}</td>)}
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-medium text-[#4A6066]">Room Rent Rule</td>
                  {comparedInsurers.map((i) => <td key={i.id} className="py-2.5 px-3">{i.plans[0].roomRentRule}</td>)}
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-medium text-[#4A6066]">Pre / Post Days</td>
                  {comparedInsurers.map((i) => <td key={i.id} className="py-2.5 px-3 tabular-nums">{i.plans[0].prePostDays}</td>)}
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-medium text-[#4A6066]">PED Wait</td>
                  {comparedInsurers.map((i) => <td key={i.id} className="py-2.5 px-3">{i.plans[0].pedWait}</td>)}
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-medium text-[#4A6066]">Co-Pay</td>
                  {comparedInsurers.map((i) => <td key={i.id} className="py-2.5 px-3">{i.plans[0].coPay}</td>)}
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-medium text-[#4A6066]">NCB &amp; Bonus</td>
                  {comparedInsurers.map((i) => <td key={i.id} className="py-2.5 px-3">{i.plans[0].ncb}</td>)}
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-medium text-[#4A6066]">Restoration</td>
                  {comparedInsurers.map((i) => <td key={i.id} className="py-2.5 px-3">{i.plans[0].restoration}</td>)}
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Top 20 Insurers Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredInsurers.map((ins) => {
          const plan = ins.plans[0];
          const isCompared = compareIds.includes(ins.id);
          return (
            <article
              key={ins.id}
              className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3.5"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2 text-[11px]">
                  <span className="font-bold text-[#0F766E] tabular-nums">
                    #{ins.rank} · {ins.type}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleCompare(ins.id)}
                    className={`min-h-[28px] px-2.5 rounded-lg font-semibold border ${
                      isCompared
                        ? 'bg-[#0F766E] text-white border-[#0F766E]'
                        : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
                    }`}
                  >
                    {isCompared ? 'Compared' : '+ Compare'}
                  </button>
                </div>

                <div>
                  <h3 className="font-display text-sm font-bold text-[#0F2429] leading-snug">{ins.name}</h3>
                  <div className="text-xs font-medium text-[#0F766E] mt-0.5">{plan.planName}</div>
                  <p className="text-[11px] text-[#4A6066] mt-1">{ins.chennaiStrength}</p>
                </div>

                <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3 text-[11px] space-y-1">
                  <div><strong>Sum Insured:</strong> <span className="tabular-nums">{plan.sumInsured}</span></div>
                  <div><strong>Room Rent:</strong> {plan.roomRentRule}</div>
                  <div><strong>Pre / Post:</strong> <span className="tabular-nums">{plan.prePostDays}</span> · <strong>PED:</strong> {plan.pedWait}</div>
                  <div><strong>Co-Pay:</strong> {plan.coPay}</div>
                  <div><strong>Restoration:</strong> {plan.restoration}</div>
                </div>

                <ul className="space-y-1 text-[11px] text-[#0F2429]">
                  {ins.claimDeskTips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EEF4F4] text-xs">
                <a
                  href={ins.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#0F766E] inline-flex items-center gap-1 hover:underline"
                >
                  Official site
                  <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  type="button"
                  onClick={() => onBookInsuranceHelp(`Cashless TPA assistance for ${ins.shortName} (${plan.planName})`)}
                  className="font-semibold text-[#0F2429] hover:text-[#0F766E]"
                >
                  Get Desk Help →
                </button>
              </div>
            </article>
          );
        })}
      </section>
      </div>
      )}

      {/* SECTION 2: POLICY TYPES & BENEFIT COMPARISON MATRIX */}
      {sectionTab === 'benchmarks' && (
        <div className="space-y-5">
          <section className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-4">
            <div>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-[#0F2429]">
                All 8 Health Policy Types in India — What Fits You Best
              </h2>
              <p className="text-xs text-[#4A6066]">
                Compare retail, family, senior, super top-up, critical illness, maternity, OPD &amp; corporate GMC structures.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
              {POLICY_ARCHETYPES.map((arch) => (
                <div key={arch.id} className="rounded-xl bg-[#F6FAFA] border border-[#DAE6E6] p-3.5 space-y-2 text-xs">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wide text-[#0F766E] tabular-nums">
                      Typical SI: {arch.typicalSumInsured}
                    </div>
                    <h3 className="font-display text-sm font-bold text-[#0F2429] mt-0.5">{arch.name}</h3>
                    <div className="text-[11px] text-[#4A6066] mt-0.5">Best for: {arch.bestFor}</div>
                  </div>
                  <ul className="list-disc pl-4 text-[11px] text-[#0F2429]/90 space-y-0.5">
                    {arch.keyBenefits.map((b) => <li key={b}>{b}</li>)}
                  </ul>
                  <div className="text-[11px] text-[#92400E] bg-[#FFFBEB] border border-amber-200 rounded-lg p-2">
                    <strong>Watch-out:</strong> {arch.watchOut}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base sm:text-lg font-extrabold text-[#0F2429]">
                  Flagship Plan Benefit Comparison (IRDAI CIS Parameters)
                </h2>
                <p className="text-xs text-[#4A6066]">
                  Key features compared side-by-side: Room Rent, Restoration, Consumables (List I), NCB/Bonus, PED Waiting (max 36m IRDAI cap) &amp; Co-pay.
                </p>
              </div>
              <a
                href="https://www.policybazaar.com/health-insurance/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1 hover:underline shrink-0"
              >
                Check Live Premiums on Policybazaar
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[11px] min-w-[920px]">
                <thead>
                  <tr className="bg-[#F6FAFA] border-b border-[#DAE6E6] text-[#4A6066] uppercase tracking-wide">
                    <th className="py-2.5 px-3 font-bold">Insurer / Plan</th>
                    <th className="py-2.5 px-3 font-bold">Sum Insured</th>
                    <th className="py-2.5 px-3 font-bold">Room Rent</th>
                    <th className="py-2.5 px-3 font-bold">Restoration</th>
                    <th className="py-2.5 px-3 font-bold">Consumables</th>
                    <th className="py-2.5 px-3 font-bold">NCB / Bonus</th>
                    <th className="py-2.5 px-3 font-bold">PED / Co-pay</th>
                    <th className="py-2.5 px-3 font-bold">Standout</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF4F4]">
                  {POLICY_COMPARISON_BENCHMARKS.map((row) => (
                    <tr key={row.id} className="align-top">
                      <td className="py-3 px-3">
                        <div className="font-bold text-[#0F2429]">{row.insurer}</div>
                        <a
                          href={row.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#0F766E] font-semibold inline-flex items-center gap-0.5 hover:underline"
                        >
                          {row.planName}
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                        <div className="text-[10px] text-[#4A6066]">{row.tier}</div>
                      </td>
                      <td className="py-3 px-3 font-semibold tabular-nums">{row.sumInsured}</td>
                      <td className="py-3 px-3">{row.roomRent}</td>
                      <td className="py-3 px-3">{row.restoration}</td>
                      <td className="py-3 px-3">{row.consumables}</td>
                      <td className="py-3 px-3">{row.bonusNcb}</td>
                      <td className="py-3 px-3">{row.pedWait}<br /><span className="text-[#4A6066]">{row.coPay}</span></td>
                      <td className="py-3 px-3 text-[#4A6066] max-w-[180px]">{row.bestStandout}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* SECTION 3: IT COMPANY DEFAULT GMC & MAJOR TPAs */}
      {sectionTab === 'it_tpa' && (
        <div className="space-y-5">
          <section className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base sm:text-lg font-extrabold text-[#0F2429]">
                  Major IT Company Group Health (GMC) &amp; Typical TPA Ecosystem
                </h2>
                <p className="text-xs text-[#4A6066]">
                  Indicative corporate cover patterns &amp; commonly assigned TPAs — employers renew annually, so always verify your active e-Card on your HR portal.
                </p>
              </div>
              <input
                type="search"
                value={itQuery}
                onChange={(e) => setItQuery(e.target.value)}
                placeholder="Search TCS, Infosys, Wipro, Medi Assist..."
                className="w-full sm:w-64 min-h-[40px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {IT_COMPANY_GMC_AND_TPAS.filter((c) => {
                const q = itQuery.trim().toLowerCase();
                if (!q) return true;
                return (
                  c.company.toLowerCase().includes(q) ||
                  c.typicalTpaEcosystem.toLowerCase().includes(q) ||
                  c.hqIndiaHubs.toLowerCase().includes(q)
                );
              }).map((c) => (
                <div key={c.id} className="rounded-xl border border-[#DAE6E6] bg-[#F6FAFA]/70 p-4 space-y-2 text-xs">
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#0F2429]">{c.company}</h3>
                    <div className="text-[11px] text-[#0F766E] font-medium">{c.hqIndiaHubs}</div>
                  </div>
                  <div className="space-y-1 text-[11px] text-[#4A6066]">
                    <div><strong className="text-[#0F2429]">Typical Base:</strong> {c.typicalBaseCover}</div>
                    <div><strong className="text-[#0F2429]">Parents / Top-Up:</strong> {c.parentsAndTopUp}</div>
                    <div><strong className="text-[#0F2429]">TPA Ecosystem:</strong> {c.typicalTpaEcosystem}</div>
                    <div><strong className="text-[#0F2429]">Perks:</strong> {c.typicalPerks}</div>
                  </div>
                  <div className="rounded-lg bg-[#FFFBEB] border border-amber-200 p-2 text-[11px] text-[#92400E]">
                    <strong>Tip:</strong> {c.portabilityTip}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-3">
            <h2 className="font-display text-base font-extrabold text-[#0F2429]">
              Major IRDAI-Licensed Third-Party Administrators (TPAs) in India
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {MAJOR_INDIA_TPAS.map((tpa) => (
                <div key={tpa.id} className="rounded-xl border border-[#DAE6E6] bg-white p-4 space-y-2 text-xs flex flex-col justify-between">
                  <div className="space-y-1">
                    <h3 className="font-display text-sm font-bold text-[#0F2429]">{tpa.name}</h3>
                    <div className="text-[11px] font-semibold text-[#0F766E]">{tpa.roleNote}</div>
                    <p className="text-[11px] text-[#4A6066] leading-relaxed">{tpa.strength}</p>
                    <p className="text-[11px] text-[#0F2429]"><strong>Cashless tip:</strong> {tpa.cashlessTip}</p>
                  </div>
                  <div className="pt-2 border-t border-[#EEF4F4] flex items-center justify-between">
                    <a
                      href={tpa.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-semibold text-[#0F766E] inline-flex items-center gap-1 hover:underline"
                    >
                      Official Portal <ExternalLink className="w-3 h-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() => onBookInsuranceHelp(`Cashless desk help for ${tpa.name}`)}
                      className="text-[11px] font-semibold text-[#0F2429] hover:text-[#0F766E]"
                    >
                      Book Help →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* SECTION 4: GOVT & PRIVATE SCHEMES / OFFERS */}
      {sectionTab === 'schemes' && (
        <section className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-[#0F2429]">
                Government &amp; Private Health Schemes, Tax Breaks &amp; IRDAI Offers
              </h2>
              <p className="text-xs text-[#4A6066]">
                Public free/subsidized schemes (PM-JAY, 70+ Vay Vandana, TN CMCHIS, ESIC, CGHS) alongside retail tax &amp; IRDAI consumer protections.
              </p>
            </div>
            <div className="flex gap-1.5 overflow-x-auto">
              {(['All', 'Govt Free / Subsidized', 'Employee / Defense Govt', 'Private Retail / IRDAI Offer'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSchemeFilter(cat)}
                  className={`min-h-[36px] px-3 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 border ${
                    schemeFilter === cat
                      ? 'bg-[#0F2429] text-white border-[#0F2429]'
                      : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6]'
                  }`}
                >
                  {cat === 'All' ? 'All' : cat.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {GOVT_AND_PRIVATE_SCHEMES_OFFERS.filter((s) => schemeFilter === 'All' || s.category === schemeFilter).map((s) => (
              <div key={s.id} className="rounded-xl border border-[#DAE6E6] bg-[#F6FAFA]/60 p-4 flex flex-col justify-between gap-2.5 text-xs">
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-[#0F2429]">{s.name}</h3>
                    <span className="text-[10px] font-bold text-[#0F766E] shrink-0 text-right">{s.category}</span>
                  </div>
                  <div className="text-[11px] font-semibold text-[#0F766E]">{s.benefitValue}</div>
                  <div className="text-[11px] text-[#4A6066]"><strong className="text-[#0F2429]">Eligibility:</strong> {s.eligibility}</div>
                  <ul className="list-disc pl-4 text-[11px] text-[#0F2429]/90 space-y-0.5">
                    {s.keyPerks.map((p) => <li key={p}>{p}</li>)}
                  </ul>
                  <div className="text-[11px] text-[#4A6066]"><strong className="text-[#0F2429]">How to use:</strong> {s.howToUse}</div>
                </div>
                <div className="pt-2 border-t border-[#E6EFEF] flex items-center justify-between">
                  <a
                    href={s.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-semibold text-[#0F766E] inline-flex items-center gap-1 hover:underline"
                  >
                    Official Portal <ExternalLink className="w-3 h-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() => onBookInsuranceHelp(`Desk helper for ${s.name}`)}
                    className="text-[11px] font-semibold text-[#0F2429] hover:text-[#0F766E]"
                  >
                    Request Desk Help →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Plain-Language Policy Clause Decoder */}
      <section className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#0F766E]" />
            <div>
              <h2 className="font-display text-base font-bold text-[#0F2429]">
                Plain-Language Policy Term Decoder
              </h2>
              <p className="text-xs text-[#4A6066]">
                Decode common insurance jargon printed on Indian hospital policy schedules.
              </p>
            </div>
          </div>
          <input
            type="search"
            value={clauseQuery}
            onChange={(e) => setClauseQuery(e.target.value)}
            placeholder="Filter terms (PED, co-pay, room...)"
            className="w-full sm:w-64 min-h-[40px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredClauses.map((cl) => (
            <div key={cl.term} className="rounded-xl border border-[#EEF4F4] bg-[#F6FAFA]/70 p-3.5 space-y-1 text-xs">
              <div className="font-bold text-[#0F2429]">{cl.term}</div>
              <p className="text-[#4A6066] leading-relaxed">{cl.plainMeaning}</p>
              <p className="text-[11px] text-[#0F766E] pt-0.5">{cl.exampleTip}</p>
            </div>
          ))}
        </div>

        <p className="text-[11px] text-[#4A6066] bg-[#EEF4F4]/70 rounded-xl px-4 py-3 leading-relaxed">
          Educational decoder only — insurer plans, waiting periods, co-pays, room-rent caps, and IRDAI terms change across product versions and renewal years. Always verify exact coverage against your active policy schedule and hospital TPA desk before admission.
        </p>
      </section>
    </div>
  );
}
