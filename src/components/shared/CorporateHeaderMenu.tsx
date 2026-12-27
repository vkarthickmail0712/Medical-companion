import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Ambulance,
  Award,
  BookOpen,
  Building2,
  Calculator,
  Calendar,
  CalendarCheck2,
  ChevronDown,
  Cpu,
  Crown,
  Database,
  FileScan,
  FlaskConical,
  GraduationCap,
  HandHeart,
  HeartHandshake,
  HeartPulse,
  HelpCircle,
  Home,
  Landmark,
  Leaf,
  Menu,
  MessageSquare,
  MessageSquarePlus,
  Navigation,
  Network,
  Phone,
  Pill,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  Stethoscope,
  Tag,
  TrendingUp,
  Utensils,
  X,
} from 'lucide-react';
import type { CareHubSubTab } from '../care/CareHubView';
import type { DecodeSubTab } from '../care/DecodeHubView';

export type NavAppTab = 'book' | 'hospitals' | 'recovery' | 'records' | 'track' | 'admin' | 'profile';
export type SupportJumpTab = 'faqs' | 'query' | 'write' | 'about' | 'reviews' | 'social';

export interface MenuItemTarget {
  id: string;
  label: string;
  description: string;
  tab: NavAppTab;
  careSubTab?: CareHubSubTab;
  supportSubTab?: SupportJumpTab;
  decodeSubTab?: DecodeSubTab;
  icon: typeof Home;
}

export interface CorporateCluster {
  id: string;
  label: string;
  items: MenuItemTarget[];
}

export const CORPORATE_MENU_CLUSTERS: CorporateCluster[] = [
  {
    id: 'services',
    label: 'Care Services',
    items: [
      { id: 'cs-book', label: 'Book Attender & Escort', description: 'OPD, sitting, lab aid & home care', tab: 'book', icon: Home },
      { id: 'cs-seva', label: 'Free Seva Volunteers (₹0)', description: '100% waived help for needy families', tab: 'hospitals', careSubTab: 'seva', icon: HandHeart },
      { id: 'cs-hosp', label: 'Chennai Hospitals (27)', description: 'Directory, desks & booking links', tab: 'hospitals', careSubTab: 'directory', icon: Building2 },
      { id: 'cs-shop', label: 'Symptoms & Med Shop', description: 'Doctor lookup & medicine prep', tab: 'hospitals', careSubTab: 'shop', icon: ShoppingBag },
      { id: 'cs-track', label: 'Live Visit Tracker', description: 'Active OTP, map & updates', tab: 'track', icon: Navigation },
      { id: 'cs-amb', label: 'Ambulances & 108/112', description: 'TN emergency & transfer directory', tab: 'hospitals', careSubTab: 'ambulances', icon: Ambulance },
      { id: 'cs-offers', label: 'Offers, Coupons & Plans', description: 'Promo codes & subscription passes', tab: 'hospitals', careSubTab: 'offers', icon: Tag },
    ],
  },
  {
    id: 'decode',
    label: 'Decode',
    items: [
      { id: 'dc-body', label: 'Body Functions', description: 'Organs, anatomy & physiology loops', tab: 'hospitals', careSubTab: 'decode', decodeSubTab: 'body_functions', icon: Stethoscope },
      { id: 'dc-dev', label: 'Device Functions', description: 'Physics, signal pipeline & buy links', tab: 'hospitals', careSubTab: 'decode', decodeSubTab: 'device_functions', icon: Cpu },
      { id: 'dc-rep', label: 'Test Reports', description: 'Decode blood, urine & lab panels', tab: 'hospitals', careSubTab: 'decode', decodeSubTab: 'test_reports', icon: FlaskConical },
      { id: 'dc-ds', label: 'Disease Symptoms', description: 'Top 30 seasonal patterns & alerts', tab: 'hospitals', careSubTab: 'decode', decodeSubTab: 'disease_symptoms', icon: TrendingUp },
      { id: 'dc-sd', label: 'Symptoms Decode', description: 'Inferences, vitals table & Gartner view', tab: 'hospitals', careSubTab: 'decode', decodeSubTab: 'symptoms_decode', icon: Activity },
      { id: 'dc-med', label: 'Medicine Purpose & Timing', description: 'Before/after food & safety rules', tab: 'hospitals', careSubTab: 'decode', decodeSubTab: 'medicine_decode', icon: Pill },
      { id: 'dc-rt', label: 'Disease Routine Advice', description: 'Daily morning-to-sleep care plans', tab: 'hospitals', careSubTab: 'decode', decodeSubTab: 'disease_routine', icon: CalendarCheck2 },
    ],
  },
  {
    id: 'clinical',
    label: 'Wellness',
    items: [
      { id: 'cw-anat', label: 'Body Anatomy & Physiology', description: 'Interactive clickable organ atlas', tab: 'hospitals', careSubTab: 'anatomy', icon: Stethoscope },
      { id: 'cw-pat', label: 'Disease Patterns (Top 30)', description: 'India & state seasonal alerts', tab: 'hospitals', careSubTab: 'patterns', icon: TrendingUp },
      { id: 'cw-vax', label: 'BMI & 0–70+ Vaccine Chart', description: 'Lifespan mind map & UIP/IAP', tab: 'hospitals', careSubTab: 'wellness', icon: Activity },
      { id: 'cw-diet', label: 'Diet Advisor & Tracker', description: 'Nutrition plans & daily logs', tab: 'hospitals', careSubTab: 'diet', icon: Utensils },
      { id: 'cw-ayush', label: 'AYUSH & Holistic Care', description: 'Siddha, Ayurveda, Unani & Reiki', tab: 'hospitals', careSubTab: 'ayush', icon: Leaf },
      { id: 'cw-camp', label: 'Health Camps Calendar', description: 'Upcoming screening drives', tab: 'hospitals', careSubTab: 'camps', icon: Calendar },
    ],
  },
  {
    id: 'insurance',
    label: 'Insurance',
    items: [
      { id: 'ir-calc', label: 'Cost & 10 km Calculator', description: 'OPD/IPD packages, policy pros/cons & quotes', tab: 'hospitals', careSubTab: 'calculator', icon: Calculator },
      { id: 'ir-pol', label: 'Policy Decode & IT TPAs', description: 'Benchmarks, GMC & cashless desks', tab: 'hospitals', careSubTab: 'insurers', icon: ShieldCheck },
      { id: 'ir-sch', label: 'Govt Schemes (16)', description: 'PM-JAY, CMCHIS, CGHS & offers', tab: 'hospitals', careSubTab: 'schemes', icon: Landmark },
      { id: 'ir-rec', label: 'Recovery & Discharge Hub', description: 'Post-op checklists & logs', tab: 'recovery', icon: HeartPulse },
      { id: 'ir-abha', label: 'ABHA & Health Records', description: 'Lab scan OCR & DPDP vault', tab: 'records', icon: FileScan },
      { id: 'ir-mem', label: 'Memberships & Care Passes', description: 'Family & senior care plans', tab: 'hospitals', careSubTab: 'memberships', icon: Crown },
      { id: 'ir-guide', label: 'Hospital Guide & Labs', description: 'Admission & billing checklists', tab: 'hospitals', careSubTab: 'guide', icon: BookOpen },
    ],
  },
  {
    id: 'academy',
    label: 'Academy',
    items: [
      { id: 'ar-lib', label: 'Study & Research Library', description: 'Textbooks, portals & PhD theses', tab: 'hospitals', careSubTab: 'library', icon: GraduationCap },
      { id: 'ar-inf', label: 'Symptom Inference & Vitals', description: 'Table matrix & Gartner report', tab: 'hospitals', careSubTab: 'decode', decodeSubTab: 'symptoms_decode', icon: Cpu },
      { id: 'ar-dept', label: 'Dept Mind Map & Tree', description: 'Specialty routing & care pathways', tab: 'hospitals', careSubTab: 'departments', icon: Network },
      { id: 'ar-chat', label: 'AI Physio & Care Chat', description: 'Guided home mobility & dept Q&A', tab: 'hospitals', careSubTab: 'chat', icon: MessageSquare },
      { id: 'ar-sync', label: 'Data Sync & Trend Engine', description: '10-minute refresh monitor', tab: 'hospitals', careSubTab: 'updates', icon: Database },
    ],
  },
  {
    id: 'company',
    label: 'Company',
    items: [
      { id: 'co-about', label: 'About Us, Stats & Stories', description: 'Mission, vision & impact', tab: 'hospitals', careSubTab: 'support', supportSubTab: 'about', icon: HeartHandshake },
      { id: 'co-faqs', label: 'FAQs & Help Center', description: 'Trilingual quick answers', tab: 'hospitals', careSubTab: 'support', supportSubTab: 'faqs', icon: HelpCircle },
      { id: 'co-query', label: 'Create Query / Ticket', description: 'Raise & track MNT tickets', tab: 'hospitals', careSubTab: 'support', supportSubTab: 'query', icon: MessageSquarePlus },
      { id: 'co-esc', label: 'Contacts & Escalation', description: '4-level SLA & DPO desk', tab: 'hospitals', careSubTab: 'support', supportSubTab: 'write', icon: Phone },
      { id: 'co-rev', label: 'Feedback & Star Reviews', description: 'Share rating & read stories', tab: 'hospitals', careSubTab: 'support', supportSubTab: 'reviews', icon: Star },
      { id: 'co-soc', label: 'Social Handles & Mail Admin', description: 'Community & Director contact', tab: 'hospitals', careSubTab: 'support', supportSubTab: 'social', icon: Share2 },
      { id: 'co-adm', label: 'Safety & Admin Governance', description: 'KYC & SOS operations desk', tab: 'admin', icon: Award },
    ],
  },
];

interface CorporateHeaderMenuProps {
  onSelect: (target: MenuItemTarget) => void;
}

export function CorporateHeaderMenu({ onSelect }: CorporateHeaderMenuProps) {
  const [openClusterId, setOpenClusterId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenClusterId(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenClusterId(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const handleChoose = (item: MenuItemTarget) => {
    onSelect(item);
    setOpenClusterId(null);
    setMobileOpen(false);
  };

  return (
    <div ref={navRef} className="flex items-center">
      {/* Desktop 5-Cluster Formal Corporate Menu Bar */}
      <nav aria-label="Corporate navigation" className="hidden lg:flex items-center gap-1">
        {CORPORATE_MENU_CLUSTERS.map((cluster) => {
          const isOpen = openClusterId === cluster.id;
          return (
            <div key={cluster.id} className="relative">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenClusterId(isOpen ? null : cluster.id)}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors ${
                  isOpen
                    ? 'bg-[#E6F4F3] text-[#0F766E]'
                    : 'text-[#4A6066] hover:text-[#0F2429] hover:bg-[#F6FAFA]'
                }`}
              >
                {cluster.label}
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>

              {isOpen && (
                <div
                  role="menu"
                  className="absolute top-full left-0 mt-2 w-[310px] bg-white border border-[#DAE6E6] rounded-2xl shadow-xl p-2 z-50 space-y-0.5"
                >
                  <div className="px-2.5 pt-1 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#0F766E] border-b border-[#EEF4F4]">
                    {cluster.label}
                  </div>
                  {cluster.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="menuitem"
                        onClick={() => handleChoose(item)}
                        className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-[#F6FAFA] flex items-start gap-2.5 transition-colors group"
                      >
                        <div className="w-7 h-7 rounded-lg bg-[#EEF4F4] group-hover:bg-[#E6F4F3] text-[#0F766E] flex items-center justify-center shrink-0 mt-0.5">
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#0F2429] group-hover:text-[#0F766E] leading-tight">
                            {item.label}
                          </div>
                          <div className="text-[10px] text-[#4A6066] leading-snug mt-0.5">
                            {item.description}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Tablet / Mobile Corporate Menu Trigger */}
      <button
        type="button"
        onClick={() => setMobileOpen((v) => !v)}
        aria-label="Open full corporate directory menu"
        aria-expanded={mobileOpen}
        className="lg:hidden min-h-[38px] px-2.5 rounded-lg border border-[#DAE6E6] bg-[#F6FAFA] text-[#0F2429] text-xs font-semibold inline-flex items-center gap-1.5"
      >
        {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        <span className="hidden sm:inline">Menu</span>
      </button>

      {/* Slide-Down Grouped Mobile/Tablet Mega Menu */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[56px] sm:top-[64px] bottom-16 md:bottom-0 z-50 bg-black/35 backdrop-blur-[1px] overflow-y-auto">
          <div className="bg-white border-b border-[#DAE6E6] shadow-2xl p-4 sm:p-6 space-y-5 max-w-4xl mx-auto">
            <div className="flex items-center justify-between border-b border-[#EEF4F4] pb-2">
              <div className="text-xs font-bold text-[#0F2429]">Manitha Neeyam Corporate Directory</div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="min-h-[34px] px-2.5 rounded-lg bg-[#F6FAFA] text-xs font-semibold text-[#4A6066]"
              >
                Close
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {CORPORATE_MENU_CLUSTERS.map((cluster) => (
                <section key={cluster.id} className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E]">
                    {cluster.label}
                  </div>
                  <div className="space-y-1">
                    {cluster.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleChoose(item)}
                          className="w-full text-left px-2.5 py-2 rounded-xl bg-[#F6FAFA] hover:bg-[#E6F4F3] flex items-center gap-2.5 text-xs font-semibold text-[#0F2429]"
                        >
                          <Icon className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
