import { useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Download,
  Droplets,
  FileText,
  HandHeart,
  Mail,
  Phone,
  ScanLine,
  Star,
  Tag,
} from 'lucide-react';
import type { CareHubSubTab } from '../care/CareHubView';
import type { SupportJumpTab } from './CorporateHeaderMenu';
import { USER_GUIDE_PDF_FILENAME, USER_GUIDE_PDF_URL } from './AppFlowchartsSection';

interface FloatingQuickDockProps {
  onNavigate: (careSubTab: CareHubSubTab, supportSubTab?: SupportJumpTab) => void;
  onOpenQrScanner?: () => void;
}

export function FloatingQuickDock({ onNavigate, onOpenQrScanner }: FloatingQuickDockProps) {
  const [desktopExpanded, setDesktopExpanded] = useState(false);

  return (
    <>
      {/* Desktop Collapsible Floating Left Quick Dock (keeps 1280px cards unobstructed by default) */}
      <aside
        aria-label="Floating quick access links"
        className="print-hidden hidden md:flex fixed left-3 bottom-4 z-40 flex-col items-start gap-1.5"
      >
        {desktopExpanded && (
          <div className="bg-white/95 backdrop-blur-md border border-[#CBD5E1] rounded-2xl p-2 shadow-xl flex flex-col gap-1.5 min-w-[164px]">
            <a
              href="tel:108"
              title="Emergency 108 / 112"
              className="min-h-[40px] px-3 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors"
            >
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span>108 / 112 SOS</span>
            </a>
            {onOpenQrScanner && (
              <button
                type="button"
                onClick={() => {
                  onOpenQrScanner();
                  setDesktopExpanded(false);
                }}
                className="min-h-[40px] px-3 rounded-xl bg-[#E6F4F3] hover:bg-teal-100 border border-[#0F766E] text-[#0F766E] text-xs font-bold inline-flex items-center gap-2 text-left transition-colors"
              >
                <ScanLine className="w-3.5 h-3.5 shrink-0" />
                <span>Scan QR Pass</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onNavigate('seva');
                setDesktopExpanded(false);
              }}
              className="min-h-[40px] px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-semibold inline-flex items-center gap-2 text-left transition-colors"
            >
              <HandHeart className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span>Volunteer (₹0)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigate('donors');
                setDesktopExpanded(false);
              }}
              className="min-h-[40px] px-3 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-900 text-xs font-semibold inline-flex items-center gap-2 text-left transition-colors"
            >
              <Droplets className="w-3.5 h-3.5 text-red-700 shrink-0" />
              <span>Blood &amp; Donors</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigate('decode');
                setDesktopExpanded(false);
              }}
              className="min-h-[40px] px-3 rounded-xl bg-white hover:bg-[#E6F4F3] border border-[#DAE6E6] text-[#0F2429] text-xs font-semibold inline-flex items-center gap-2 text-left transition-colors"
            >
              <Activity className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
              <span>Decode Hub</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigate('offers');
                setDesktopExpanded(false);
              }}
              className="min-h-[40px] px-3 rounded-xl bg-white hover:bg-[#FFFBEB] border border-[#DAE6E6] text-[#0F2429] text-xs font-semibold inline-flex items-center gap-2 text-left transition-colors"
            >
              <Tag className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span>Offers &amp; Plans</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigate('support', 'reviews');
                setDesktopExpanded(false);
              }}
              className="min-h-[40px] px-3 rounded-xl bg-white hover:bg-[#E6F4F3] border border-[#DAE6E6] text-[#0F2429] text-xs font-semibold inline-flex items-center gap-2 text-left transition-colors"
            >
              <Star className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
              <span>Reviews</span>
            </button>
            <a
              href="mailto:vkarthickmail0712@gmail.com?subject=Manitha%20Neeyam%20Director%20Inquiry"
              className="min-h-[40px] px-3 rounded-xl bg-[#0F2429] hover:bg-[#0F766E] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span>Mail Admin</span>
            </a>
          </div>
        )}

        <div className="flex items-center gap-1.5 bg-white/95 backdrop-blur-md border border-[#CBD5E1] rounded-2xl p-1 shadow-lg">
          <a
            href={USER_GUIDE_PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            title="Open User Guide & Flowcharts (PDF)"
            className="min-h-[40px] px-3 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 shrink-0" />
            <span>Guide PDF</span>
          </a>
          {onOpenQrScanner && (
            <button
              type="button"
              onClick={onOpenQrScanner}
              aria-label="Scan Manitha Neeyam QR Pass"
              title="Scan QR Pass"
              className="min-h-[40px] px-2.5 rounded-xl bg-[#E6F4F3] hover:bg-teal-100 border border-[#0F766E]/40 text-[#0F766E] text-xs font-bold inline-flex items-center gap-1 transition-colors whitespace-nowrap"
            >
              <ScanLine className="w-3.5 h-3.5 shrink-0" />
              <span>Scan QR</span>
            </button>
          )}
          <a
            href={USER_GUIDE_PDF_URL}
            download={USER_GUIDE_PDF_FILENAME}
            aria-label="Download User Guide PDF"
            title="Download User Guide PDF"
            className="min-h-[40px] min-w-[40px] rounded-xl bg-[#F8FAFC] hover:bg-[#E6F4F3] border border-[#CBD5E1] text-[#0F766E] inline-flex items-center justify-center transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={() => setDesktopExpanded((v) => !v)}
            aria-expanded={desktopExpanded}
            aria-label={desktopExpanded ? 'Collapse quick shortcuts' : 'Expand quick shortcuts'}
            className="min-h-[40px] px-2.5 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#0F172A] text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap transition-colors"
          >
            <span>Quick</span>
            {desktopExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
        </div>
      </aside>

      {/* Mobile Floating Compact Guide PDF Link (aligned safely away from right-hand Seva Buddy on 360px+) */}
      <aside
        aria-label="Mobile quick guide PDF"
        className="print-hidden md:hidden fixed left-3 bottom-[68px] z-30 flex items-center"
      >
        <a
          href={USER_GUIDE_PDF_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open User Guide & Flowchart PDF"
          className="min-h-[44px] px-3 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white shadow-lg border border-white/80 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <FileText className="w-4 h-4 shrink-0" />
          <span>Guide PDF</span>
        </a>
      </aside>
    </>
  );
}
