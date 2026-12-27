import { useMemo, useState } from 'react';
import { Calculator, CheckCircle2, Copy, Crown, ShieldCheck, Tag } from 'lucide-react';
import { useDataUpdateEngine } from '../../lib/dataUpdateEngine';
import { MembershipCardsView } from './MembershipCardsView';

interface PromoCoupon {
  code: string;
  title: string;
  category: 'Escort & Sitting' | 'Senior Care' | 'Lab & Diagnostics' | 'Corporate / IT' | 'Bundles';
  discountType: 'percent' | 'flat';
  value: number;
  maxDiscount: number;
  minBooking: number;
  validity: string;
  eligibility: string;
  highlights: string;
}

const PROMO_COUPONS: PromoCoupon[] = [
  {
    code: 'FIRSTCARE15',
    title: 'First Hospital Escort Welcome Offer',
    category: 'Escort & Sitting',
    discountType: 'percent',
    value: 15,
    maxDiscount: 300,
    minBooking: 600,
    validity: 'Valid till 31 Mar 2027',
    eligibility: 'New families booking their first OPD escort or bedside shift.',
    highlights: '15% off up to ₹300 on any verified hospital attender booking.',
  },
  {
    code: 'SENIOR20',
    title: 'Elder Dignity & Senior Care Discount',
    category: 'Senior Care',
    discountType: 'percent',
    value: 20,
    maxDiscount: 450,
    minBooking: 750,
    validity: 'Ongoing Community Program',
    eligibility: 'Patients aged 60+ with wheelchair escort or dialysis visit support.',
    highlights: '20% off up to ₹450 for routine follow-ups and geriatric visits.',
  },
  {
    code: 'CORPTPA10',
    title: 'IT Employee & Corporate GMC Desk Offer',
    category: 'Corporate / IT',
    discountType: 'percent',
    value: 10,
    maxDiscount: 250,
    minBooking: 500,
    validity: 'Valid till 30 Jun 2027',
    eligibility: 'IT/Corporate staff coordinating cashless pre-auth via Medi Assist, Paramount, or FHPL.',
    highlights: '10% off insurance desk coordination & discharge billing escort.',
  },
  {
    code: 'LABESCORT100',
    title: 'Fast Diagnostic & Lab Aid Flat Savings',
    category: 'Lab & Diagnostics',
    discountType: 'flat',
    value: 100,
    maxDiscount: 100,
    minBooking: 450,
    validity: 'Valid till 31 Mar 2027',
    eligibility: 'Blood test, X-ray, ultrasound, or scan accompaniment bookings.',
    highlights: 'Flat ₹100 off morning fasting lab & report collection errands.',
  },
  {
    code: 'WEEKCARE500',
    title: '7-Day Post-Op Home Recovery Bundle',
    category: 'Bundles',
    discountType: 'flat',
    value: 500,
    maxDiscount: 500,
    minBooking: 3500,
    validity: 'Valid till 31 Dec 2027',
    eligibility: 'Multi-day discharge recovery & daily home-care companion pass.',
    highlights: 'Flat ₹500 off weekly care packages with vitals log checklists.',
  },
  {
    code: 'FAMILYBUNDLE',
    title: 'Annual Family Care Pass Bonus',
    category: 'Bundles',
    discountType: 'percent',
    value: 18,
    maxDiscount: 600,
    minBooking: 1500,
    validity: 'Valid till 31 Dec 2027',
    eligibility: 'Households enrolling parents + kids on one membership card.',
    highlights: '18% off combined outpatient, pharmacy errand & vaccine clinic escorts.',
  },
];

interface OffersAndCouponsViewProps {
  onBookWithOffer?: (note: string) => void;
  onNotify?: (msg: string, tone?: 'ok' | 'alert') => void;
}

export function OffersAndCouponsView({ onBookWithOffer, onNotify }: OffersAndCouponsViewProps) {
  const { snapshot, formatTime } = useDataUpdateEngine();
  const [offersTab, setOffersTab] = useState<'coupons' | 'plans'>('coupons');
  const [category, setCategory] = useState<string>('All');
  const [baseAmount, setBaseAmount] = useState<number>(1200);
  const [appliedCode, setAppliedCode] = useState<string>('FIRSTCARE15');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(PROMO_COUPONS.map((c) => c.category)))],
    [],
  );

  const visibleCoupons = useMemo(
    () => (category === 'All' ? PROMO_COUPONS : PROMO_COUPONS.filter((c) => c.category === category)),
    [category],
  );

  const activeCoupon = useMemo(
    () => PROMO_COUPONS.find((c) => c.code.toUpperCase() === appliedCode.trim().toUpperCase()),
    [appliedCode],
  );

  const calc = useMemo(() => {
    if (!activeCoupon) return { valid: false, reason: 'Enter a valid promo code from the list.', discount: 0, net: baseAmount };
    if (baseAmount < activeCoupon.minBooking) {
      return {
        valid: false,
        reason: `Minimum booking value for ${activeCoupon.code} is ₹${activeCoupon.minBooking}.`,
        discount: 0,
        net: baseAmount,
      };
    }
    const raw =
      activeCoupon.discountType === 'percent'
        ? Math.round((baseAmount * activeCoupon.value) / 100)
        : activeCoupon.value;
    const discount = Math.min(raw, activeCoupon.maxDiscount);
    return { valid: true, reason: `${activeCoupon.code} applied successfully!`, discount, net: Math.max(0, baseAmount - discount) };
  }, [activeCoupon, baseAmount]);

  const copyCode = (code: string) => {
    navigator.clipboard?.writeText(code).then(
      () => onNotify?.(`Copied coupon code: ${code}`),
      () => onNotify?.(`Coupon code: ${code}`),
    );
    setAppliedCode(code);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <div className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1.5">
              <Tag className="w-4 h-4" />
              Promotional Offers, Coupons &amp; Subscription Plans
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2429]">
              Save on Hospital Escorts, Senior Care, Bundles &amp; Membership Passes
            </h2>
            <p className="text-xs sm:text-sm text-[#4A6066] leading-relaxed">
              Apply instant promotional coupon codes OR choose a recurring family/senior subscription pass. Latest offer refresh: <strong className="text-[#0F2429] tabular-nums">{formatTime(snapshot.lastRefreshedAt)}</strong>.
            </p>
          </div>

          <div className="flex gap-1.5 bg-[#F6FAFA] p-1 rounded-xl border border-[#DAE6E6] self-start shrink-0">
            <button
              type="button"
              onClick={() => setOffersTab('coupons')}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                offersTab === 'coupons' ? 'bg-[#0F766E] text-white' : 'text-[#4A6066] hover:text-[#0F2429]'
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
              Coupons &amp; Estimator
            </button>
            <button
              type="button"
              onClick={() => setOffersTab('plans')}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                offersTab === 'plans' ? 'bg-[#0F766E] text-white' : 'text-[#4A6066] hover:text-[#0F2429]'
              }`}
            >
              <Crown className="w-3.5 h-3.5" />
              Subscription Plans
            </button>
          </div>
        </div>

        {offersTab === 'coupons' && (
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#EEF4F4]">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold border transition-colors ${
                  category === cat
                    ? 'bg-[#0F2429] text-white border-[#0F2429]'
                    : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </section>

      {offersTab === 'plans' ? (
        <MembershipCardsView
          onSelectPlanNotify={(plan, billing) =>
            onNotify?.(`${plan.name} (${billing}) selected as your active care pass preview.`)
          }
          onBookWithPlan={() => onBookWithOffer?.('Ready to book with your selected subscription pass.')}
        />
      ) : (
        <>

      {/* Interactive Coupon Estimator */}
      <section className="bg-gradient-to-br from-[#F0FDFA] to-white border border-teal-200 rounded-2xl p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-7 space-y-2.5">
          <div className="text-xs font-bold text-[#0F766E] inline-flex items-center gap-1.5">
            <Calculator className="w-4 h-4" />
            Live Coupon Savings Estimator
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="text-xs font-medium text-[#0F2429] space-y-1">
              Estimated Service Fee (₹)
              <input
                type="number"
                min={200}
                step={100}
                value={baseAmount}
                onChange={(e) => setBaseAmount(Math.max(0, Number(e.target.value) || 0))}
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-white text-sm font-semibold tabular-nums"
              />
            </label>
            <label className="text-xs font-medium text-[#0F2429] space-y-1">
              Promo Code
              <input
                type="text"
                value={appliedCode}
                onChange={(e) => setAppliedCode(e.target.value.toUpperCase())}
                placeholder="e.g. SENIOR20"
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-white font-mono text-sm font-bold uppercase"
              />
            </label>
          </div>
          <div className={`text-xs font-semibold inline-flex items-center gap-1.5 ${calc.valid ? 'text-[#0F766E]' : 'text-amber-800'}`}>
            <CheckCircle2 className="w-3.5 h-3.5" />
            {calc.reason}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#DAE6E6] rounded-xl p-4 flex items-center justify-between gap-4">
          <div className="space-y-0.5 text-xs">
            <div className="text-[#4A6066]">Discount Saved</div>
            <div className="font-display text-xl font-extrabold text-[#0F766E] tabular-nums">−₹{calc.discount}</div>
          </div>
          <div className="h-10 w-px bg-[#EEF4F4]" />
          <div className="space-y-0.5 text-xs text-right">
            <div className="text-[#4A6066]">Estimated Payable</div>
            <div className="font-display text-2xl font-extrabold text-[#0F2429] tabular-nums">₹{calc.net}</div>
          </div>
        </div>
      </section>

      {/* Coupon Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleCoupons.map((c) => {
          const isSelected = appliedCode.toUpperCase() === c.code;
          return (
            <article
              key={c.code}
              className={`bg-white border rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 transition-colors ${
                isSelected ? 'border-[#0F766E] ring-1 ring-[#0F766E]/20' : 'border-[#DAE6E6]'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-[#0F766E] bg-[#E6F4F3] px-2.5 py-1 rounded-lg">
                    {c.category}
                  </span>
                  <span className="font-display text-sm font-extrabold text-[#0F2429] tabular-nums">
                    {c.discountType === 'percent' ? `${c.value}% OFF` : `₹${c.value} OFF`}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-[#0F2429] leading-snug">{c.title}</h3>
                <p className="text-xs text-[#4A6066] leading-relaxed">{c.highlights}</p>
                <div className="text-[11px] text-[#4A6066] space-y-0.5 pt-1 border-t border-[#EEF4F4]">
                  <div><strong className="text-[#0F2429]">Min Booking:</strong> ₹{c.minBooking} · Max saving ₹{c.maxDiscount}</div>
                  <div><strong className="text-[#0F2429]">Eligibility:</strong> {c.eligibility}</div>
                  <div><strong className="text-[#0F2429]">Validity:</strong> {c.validity}</div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-dashed border-[#DAE6E6]">
                <button
                  type="button"
                  onClick={() => copyCode(c.code)}
                  className="flex-1 min-h-[40px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] hover:border-[#0F766E] font-mono text-xs font-bold text-[#0F2429] inline-flex items-center justify-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5 text-[#0F766E]" />
                  {c.code}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAppliedCode(c.code);
                    onBookWithOffer?.(`Ready to book with promo code ${c.code} (${c.title}).`);
                  }}
                  className="min-h-[40px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold"
                >
                  Apply &amp; Book
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <div className="bg-[#EEF4F4]/70 rounded-xl px-4 py-3 text-[11px] text-[#4A6066] flex items-start gap-2">
        <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
        <span>
          One promotional coupon applies per visit booking. Offers reflect illustrative launch pricing benchmarks and do not alter hospital bills or third-party pharmacy MRPs.
        </span>
      </div>
        </>
      )}
    </div>
  );
}
