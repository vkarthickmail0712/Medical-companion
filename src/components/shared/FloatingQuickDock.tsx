import {
  Activity,
  Download,
  FileText,
  HandHeart,
  Mail,
  Phone,
  Star,
  Tag,
} from 'lucide-react';
import type { CareHubSubTab } from '../care/CareHubView';
import type { SupportJumpTab } from './CorporateHeaderMenu';
import { USER_GUIDE_PDF_FILENAME, USER_GUIDE_PDF_URL } from './AppFlowchartsSection';

interface FloatingQuickDockProps {
  onNavigate: (careSubTab: CareHubSubTab, supportSubTab?: SupportJumpTab) => void;
}

export function FloatingQuickDock({ onNavigate }: FloatingQuickDockProps) {
  return (
    <>
      {/* Desktop Floating Left Quick Dock */}
      <aside
        aria-label="Floating quick access links"
        className="print-hidden hidden md:flex fixed left-3 bottom-5 z-40 flex-col gap-1.5"
      >
        <a
          href="tel:108"
          title="Emergency 108 / 112"
          className="min-h-[38px] px-2.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white shadow-md text-[11px] font-bold inline-flex items-center gap-1.5 transition-transform hover:translate-x-0.5"
        >
          <Phone className="w-3.5 h-3.5" />
          <span>108 SOS</span>
        </a>
        <div className="flex items-center gap-1">
          <a
            href={USER_GUIDE_PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            title="Open User Guide & Flowcharts (PDF)"
            className="min-h-[38px] px-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white shadow-md text-[11px] font-bold inline-flex items-center gap-1.5 transition-transform hover:translate-x-0.5"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Guide PDF</span>
          </a>
          <a
            href={USER_GUIDE_PDF_URL}
            download={USER_GUIDE_PDF_FILENAME}
            aria-label="Download User Guide PDF"
            title="Download User Guide PDF"
            className="min-h-[38px] min-w-[34px] rounded-xl bg-white hover:bg-[#E6F4F3] border border-[#0F766E]/40 text-[#0F766E] shadow-sm inline-flex items-center justify-center transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
          </a>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('seva')}
          title="Free Seva Volunteer Module (₹0)"
          className="min-h-[36px] px-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-900 shadow-sm text-[11px] font-semibold inline-flex items-center gap-1.5 transition-transform hover:translate-x-0.5"
        >
          <HandHeart className="w-3.5 h-3.5 text-emerald-700" />
          <span>Volunteer</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('decode')}
          title="Decode Center"
          className="min-h-[36px] px-2.5 rounded-xl bg-white hover:bg-[#E6F4F3] border border-[#DAE6E6] text-[#0F2429] shadow-sm text-[11px] font-semibold inline-flex items-center gap-1.5 transition-transform hover:translate-x-0.5"
        >
          <Activity className="w-3.5 h-3.5 text-[#0F766E]" />
          <span>Decode</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('offers')}
          title="Offers, Coupons & Subscriptions"
          className="min-h-[36px] px-2.5 rounded-xl bg-white hover:bg-[#FFFBEB] border border-[#DAE6E6] text-[#0F2429] shadow-sm text-[11px] font-semibold inline-flex items-center gap-1.5 transition-transform hover:translate-x-0.5"
        >
          <Tag className="w-3.5 h-3.5 text-amber-700" />
          <span>Offers</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('support', 'reviews')}
          title="Feedback & Reviews"
          className="min-h-[36px] px-2.5 rounded-xl bg-white hover:bg-[#E6F4F3] border border-[#DAE6E6] text-[#0F2429] shadow-sm text-[11px] font-semibold inline-flex items-center gap-1.5 transition-transform hover:translate-x-0.5"
        >
          <Star className="w-3.5 h-3.5 text-[#D97706]" />
          <span>Reviews</span>
        </button>
        <a
          href="mailto:vkarthickmail0712@gmail.com?subject=Manitha%20Neeyam%20Director%20Inquiry"
          title="Mail Director / Admin"
          className="min-h-[36px] px-2.5 rounded-xl bg-[#0F2429] hover:bg-[#0F766E] text-white shadow-sm text-[11px] font-semibold inline-flex items-center gap-1.5 transition-transform hover:translate-x-0.5"
        >
          <Mail className="w-3.5 h-3.5" />
          <span>Mail Admin</span>
        </a>
      </aside>

      {/* Mobile Floating Compact Guide PDF + Volunteer Quick Access (bottom-left above nav bar) */}
      <aside
        aria-label="Mobile quick guide and volunteer links"
        className="print-hidden md:hidden fixed left-3 bottom-[74px] z-30 flex items-center gap-1.5"
      >
        <a
          href={USER_GUIDE_PDF_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open User Guide & Flowchart PDF"
          className="min-h-[40px] px-3 rounded-full bg-[#0F766E] text-white shadow-lg text-[11px] font-bold inline-flex items-center gap-1.5"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Guide PDF</span>
        </a>
        <button
          type="button"
          onClick={() => onNavigate('seva')}
          aria-label="Open Free Seva Volunteer Module"
          className="min-h-[40px] px-3 rounded-full bg-white border border-emerald-300 text-emerald-900 shadow-lg text-[11px] font-bold inline-flex items-center gap-1"
        >
          <HandHeart className="w-3.5 h-3.5 text-emerald-700" />
          <span>Volunteer</span>
        </button>
      </aside>
    </>
  );
}
