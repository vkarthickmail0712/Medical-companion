import { Activity, Mail, Phone, Star, Tag } from 'lucide-react';
import type { CareHubSubTab } from '../care/CareHubView';
import type { SupportJumpTab } from './CorporateHeaderMenu';

interface FloatingQuickDockProps {
  onNavigate: (careSubTab: CareHubSubTab, supportSubTab?: SupportJumpTab) => void;
}

export function FloatingQuickDock({ onNavigate }: FloatingQuickDockProps) {
  return (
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
  );
}
