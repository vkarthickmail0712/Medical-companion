import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Cpu,
  ExternalLink,
  PlayCircle,
  Search,
  ShieldCheck,
  ShoppingCart,
  Zap,
} from 'lucide-react';
import {
  MEDICAL_DEVICES_CATALOG,
  type DeviceCategory,
} from '../../data/medicalDevicesPhysics';

const CATEGORIES: DeviceCategory[] = [
  'All',
  'Home Monitoring & Vitals',
  'Respiratory & Oxygen',
  'Hospital & ICU',
  'Diagnostic Imaging',
];

export function MedicalDevicesPhysicsView() {
  const [category, setCategory] = useState<DeviceCategory>('All');
  const [search, setSearch] = useState('');

  const filteredDevices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MEDICAL_DEVICES_CATALOG.filter((d) => {
      if (category !== 'All' && d.category !== category) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.physicsPrinciple.toLowerCase().includes(q) ||
        d.scienceSummary.toLowerCase().includes(q) ||
        d.howToDecodeReadings.toLowerCase().includes(q)
      );
    });
  }, [category, search]);

  return (
    <div className="space-y-5">
      {/* Intro & Filter Controls */}
      <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
        <div>
          <div className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1.5">
            <Cpu className="w-4 h-4" />
            Biomedical Engineering · Physics, Signal Architecture &amp; Buy Guide
          </div>
          <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#0F2429] mt-0.5">
            How Medical Devices Work (Physics → Architecture → Decoding → Buy Options)
          </h3>
          <p className="text-xs sm:text-sm text-[#4A6066] mt-0.5 max-w-3xl">
            Understand the exact physics and engineering behind home monitors, oxygen concentrators, ICU equipment, ultrasound, CT, and MRI — with sensor-to-output architecture pipelines, artifact traps, physics YouTube lectures, and verified Indian purchase links.
          </p>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                category === cat
                  ? 'bg-[#0F766E] text-white border-[#0F766E]'
                  : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
              }`}
            >
              {cat === 'All' ? `All Devices (${MEDICAL_DEVICES_CATALOG.length})` : cat}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#4A6066] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search SpO2, BP, Beer-Lambert, PSA oxygen, Doppler, MRI, ECG, AED, nebulizer..."
            className="w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
          />
        </div>
      </section>

      {/* Device Architecture Cards */}
      <div className="space-y-4">
        {filteredDevices.map((dev) => (
          <article
            key={dev.id}
            className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4"
          >
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
                  <span className="font-bold text-[#0F766E]">{dev.category}</span>
                  <span className="text-[#9FB4B4]">·</span>
                  <span className="font-semibold text-[#4A6066]">{dev.setting}</span>
                </div>
                <h4 className="font-display text-lg font-extrabold text-[#0F2429]">
                  {dev.name}
                </h4>
                <div className="text-xs font-semibold text-[#4F46E5] inline-flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 shrink-0" />
                  Physics Principle: {dev.physicsPrinciple}
                </div>
              </div>
              <div className="rounded-xl bg-[#F0FDFA] border border-teal-100 px-3.5 py-2 text-right shrink-0 self-start">
                <div className="text-[10px] font-bold uppercase tracking-wide text-[#0F766E]">
                  Indicative India Price
                </div>
                <div className="text-xs font-extrabold text-[#0F2429] tabular-nums">
                  {dev.approxIndiaPriceInr}
                </div>
              </div>
            </div>

            {/* Science & Physics Explanation */}
            <p className="text-xs sm:text-[13px] text-[#0F2429]/90 leading-relaxed">
              {dev.scienceSummary}
            </p>

            {/* Visual Block Architecture Pipeline */}
            <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3.5 space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wide text-[#0F2429] inline-flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-[#0F766E]" />
                Device Signal Architecture Pipeline
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {dev.architecturePipeline.map((block, idx) => (
                  <div key={block} className="inline-flex items-center gap-1.5">
                    <div className="rounded-lg bg-white border border-[#DAE6E6] px-2.5 py-1.5 text-[11px] font-semibold text-[#0F2429] shadow-2xs">
                      <span className="text-[#0F766E] font-extrabold mr-1 tabular-nums">{idx + 1}.</span>
                      {block}
                    </div>
                    {idx < dev.architecturePipeline.length - 1 && (
                      <ArrowRight className="w-3.5 h-3.5 text-[#9FB4B4] shrink-0" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Decode vs Artifact Traps */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-[#F0FDFA] border border-teal-100 p-3.5 space-y-1">
                <div className="text-[11px] font-bold text-[#0F766E]">
                  How to Decode Readings &amp; Waveforms
                </div>
                <p className="text-[#0F2429]/90 leading-relaxed">{dev.howToDecodeReadings}</p>
              </div>
              <div className="rounded-xl bg-[#FFFBEB] border border-amber-200 p-3.5 space-y-1">
                <div className="text-[11px] font-bold text-[#92400E] inline-flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Common Artifact / Error Traps
                </div>
                <p className="text-[#0F2429]/90 leading-relaxed">{dev.commonArtifactTraps}</p>
              </div>
            </div>

            <div className="text-[11px] text-[#4A6066]">
              <strong className="text-[#0F2429]">Calibration &amp; Safety:</strong> {dev.calibrationAndSafety}
            </div>

            {/* Links: Buy Options + Physics YouTube + Reference */}
            <div className="pt-3 border-t border-[#EEF4F4] flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold text-[#4A6066] inline-flex items-center gap-1 mr-0.5">
                  <ShoppingCart className="w-3.5 h-3.5 text-[#0F766E]" />
                  Buy / Compare:
                </span>
                {dev.buyLinks.map((bl) => (
                  <a
                    key={bl.platform}
                    href={bl.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] px-3 rounded-xl bg-[#E6F4F3] hover:bg-teal-100 text-[#0F766E] text-[11px] font-semibold inline-flex items-center gap-1"
                  >
                    {bl.platform}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={dev.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] px-3 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[11px] font-semibold inline-flex items-center gap-1.5"
                >
                  <PlayCircle className="w-3.5 h-3.5" />
                  {dev.youtubeLabel}
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href={dev.refUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] px-3 rounded-xl border border-[#DAE6E6] hover:border-[#0F766E] text-[#0F2429] text-[11px] font-semibold inline-flex items-center gap-1"
                >
                  {dev.refLabel}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Buying & Regulatory Safety Footer */}
      <div className="bg-[#EEF4F4]/70 rounded-xl px-4 py-3 text-[11px] text-[#4A6066] flex items-start gap-2 leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
        <span>
          <strong className="text-[#0F2429]">Device Buying &amp; Safety Notice:</strong> Before purchasing home medical equipment in India, verify <strong>CDSCO license, BIS / CE / FDA validation, warranty, and local service support</strong>. Prices shown are indicative estimates only and vary by brand and seller. Hospital imaging assets (CT/MRI/USG) are provided for biomedical physics study and scan-literacy reference. Always consult a physician before home oxygen, CPAP/BiPAP, or nebulizer therapy.
        </span>
      </div>
    </div>
  );
}
