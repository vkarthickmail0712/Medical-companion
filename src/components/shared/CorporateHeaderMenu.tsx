import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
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
  Droplets,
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
  UserCheck,
  UserPlus,
  Utensils,
  X,
} from 'lucide-react';
import type { DonorHubSubTab } from '../care/BloodAndDonorHubView';
import type { CareHubSubTab } from '../care/CareHubView';
import type { DecodeSubTab } from '../care/DecodeHubView';

export type NavAppTab =
  | 'book'
  | 'hospitals'
  | 'recovery'
  | 'claims'
  | 'records'
  | 'track'
  | 'companion'
  | 'admin'
  | 'profile';
export type SupportJumpTab = 'faqs' | 'query' | 'write' | 'about' | 'reviews' | 'social';

export interface MenuItemTarget {
  id: string;
  label: string;
  description: string;
  tab: NavAppTab;
  careSubTab?: CareHubSubTab;
  supportSubTab?: SupportJumpTab;
  decodeSubTab?: DecodeSubTab;
  donorSubTab?: DonorHubSubTab;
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
      { id: 'cs-donors', label: 'Blood Banks & Organ Donors', description: 'e-RaktKosh banks, rare blood & TRANSTAN/NOTTO', tab: 'hospitals', careSubTab: 'donors', donorSubTab: 'blood_banks', icon: Droplets },
      { id: 'cs-onboard', label: 'Online Donor & Care Registration', description: 'Blood donor, organ pledge & caregiver onboarding', tab: 'hospitals', careSubTab: 'donors', donorSubTab: 'online_onboarding', icon: UserPlus },
      { id: 'cs-companion', label: 'Attender Shift Console', description: 'Go online, OTP verify & live shift checklist', tab: 'companion', icon: UserCheck },
      { id: 'cs-hosp', label: 'Chennai & India Hospitals', description: '27 Chennai hubs, desks & pan-India referrals', tab: 'hospitals', careSubTab: 'directory', icon: Building2 },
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
      { id: 'cw-camp', label: 'Health & Blood Camps (30)', description: 'Free drives across Chennai, TN districts & India', tab: 'hospitals', careSubTab: 'camps', icon: Calendar },
      { id: 'cw-anat', label: 'Body Anatomy & Physiology', description: 'Interactive clickable organ atlas', tab: 'hospitals', careSubTab: 'anatomy', icon: Stethoscope },
      { id: 'cw-pat', label: 'Disease Patterns (Top 30)', description: 'India & state seasonal alerts', tab: 'hospitals', careSubTab: 'patterns', icon: TrendingUp },
      { id: 'cw-vax', label: 'BMI & 0–70+ Vaccine Chart', description: 'Lifespan mind map & UIP/IAP', tab: 'hospitals', careSubTab: 'wellness', icon: Activity },
      { id: 'cw-diet', label: 'Diet Advisor & Tracker', description: 'Nutrition plans & daily logs', tab: 'hospitals', careSubTab: 'diet', icon: Utensils },
      { id: 'cw-ayush', label: 'AYUSH & Holistic Care', description: 'Siddha, Ayurveda, Unani & Reiki', tab: 'hospitals', careSubTab: 'ayush', icon: Leaf },
    ],
  },
  {
    id: 'insurance',
    label: 'Insurance',
    items: [
      { id: 'ir-calc', label: 'Cost & 10 km Calculator', description: 'OPD/IPD packages, policy pros/cons & quotes', tab: 'hospitals', careSubTab: 'calculator', icon: Calculator },
      { id: 'ir-pol', label: 'Policy Decode & IT TPAs', description: 'Benchmarks, GMC & cashless desks', tab: 'hospitals', careSubTab: 'insurers', icon: ShieldCheck },
      { id: 'ir-sch', label: 'Govt Schemes (16)', description: 'PM-JAY, CMCHIS, CGHS & offers', tab: 'hospitals', careSubTab: 'schemes', icon: Landmark },
      { id: 'ir-rec', label: 'Recovery & Discharge Hub', description: 'Post-op checklists & timelines', tab: 'recovery', icon: HeartPulse },
      { id: 'ir-clm', label: 'Live NHCX Claims & Bills', description: 'Pre-auth SLAs, queries & expenses', tab: 'claims', icon: ShieldCheck },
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
      { id: 'co-faqs', label: 'FAQs & Help Center', description: 'Trilingual quick answers & flowcharts', tab: 'hospitals', careSubTab: 'support', supportSubTab: 'faqs', icon: HelpCircle },
      { id: 'co-query', label: 'Create Query / Ticket', description: 'Raise & track MNT tickets', tab: 'hospitals', careSubTab: 'support', supportSubTab: 'query', icon: MessageSquarePlus },
      { id: 'co-esc', label: 'Contacts & Escalation', description: '4-level SLA & DPO desk', tab: 'hospitals', careSubTab: 'support', supportSubTab: 'write', icon: Phone },
      { id: 'co-rev', label: 'Feedback & Star Reviews', description: 'Share rating & read stories', tab: 'hospitals', careSubTab: 'support', supportSubTab: 'reviews', icon: Star },
      { id: 'co-soc', label: 'Social Handles & Mail Admin', description: 'Community & Director contact', tab: 'hospitals', careSubTab: 'support', supportSubTab: 'social', icon: Share2 },
      { id: 'co-adm', label: 'Safety & Admin Governance', description: 'KYC & SOS operations desk', tab: 'admin', icon: Award },
    ],
  },
];

interface CorporateHeaderMenuProps {
  activeTab?: NavAppTab | 'home';
  activeCareSubTab?: CareHubSubTab;
  activeSupportSubTab?: SupportJumpTab;
  activeDecodeSubTab?: DecodeSubTab;
  activeDonorSubTab?: DonorHubSubTab;
  onSelect: (target: MenuItemTarget) => void;
  onReturnHome?: () => void;
}

export function CorporateHeaderMenu({
  activeTab,
  activeCareSubTab,
  activeSupportSubTab,
  activeDecodeSubTab,
  activeDonorSubTab,
  onSelect,
  onReturnHome,
}: CorporateHeaderMenuProps) {
  const [openClusterId, setOpenClusterId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const clearHoverTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleHoverClose = () => {
    clearHoverTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenClusterId(null);
    }, 150);
  };

  const isItemActive = (item: MenuItemTarget): boolean => {
    if (!activeTab || item.tab !== activeTab) return false;
    if (item.tab !== 'hospitals') return true;
    if (item.careSubTab !== activeCareSubTab) return false;
    if (item.careSubTab === 'support') {
      return (item.supportSubTab || 'faqs') === (activeSupportSubTab || 'faqs');
    }
    if (item.careSubTab === 'decode') {
      return (item.decodeSubTab || 'symptoms_decode') === (activeDecodeSubTab || 'symptoms_decode');
    }
    if (item.careSubTab === 'donors') {
      return (item.donorSubTab || 'blood_banks') === (activeDonorSubTab || 'blood_banks');
    }
    return true;
  };

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenClusterId(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const lastOpen = openClusterId;
        setOpenClusterId(null);
        setMobileOpen(false);
        if (lastOpen) {
          triggerRefs.current[lastOpen]?.focus();
        }
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      clearHoverTimer();
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [openClusterId]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const handleChoose = (item: MenuItemTarget) => {
    clearHoverTimer();
    onSelect(item);
    setOpenClusterId(null);
    setMobileOpen(false);
  };

  const handleTriggerKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>, idx: number, clusterId: string) => {
    const count = CORPORATE_MENU_CLUSTERS.length;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = CORPORATE_MENU_CLUSTERS[(idx + 1) % count];
      setOpenClusterId(next.id);
      triggerRefs.current[next.id]?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = CORPORATE_MENU_CLUSTERS[(idx - 1 + count) % count];
      setOpenClusterId(prev.id);
      triggerRefs.current[prev.id]?.focus();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpenClusterId(clusterId);
      window.requestAnimationFrame(() => {
        const menu = document.getElementById(`corp-menu-${clusterId}`);
        const first = menu?.querySelector<HTMLButtonElement>('[role="menuitem"]');
        first?.focus();
      });
    }
  };

  const handleDropdownKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>, idx: number) => {
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'));
    if (items.length === 0) return;
    const currentIndex = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      items[(currentIndex + 1) % items.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      items[(currentIndex - 1 + items.length) % items.length]?.focus();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = CORPORATE_MENU_CLUSTERS[(idx + 1) % CORPORATE_MENU_CLUSTERS.length];
      setOpenClusterId(next.id);
      triggerRefs.current[next.id]?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = CORPORATE_MENU_CLUSTERS[(idx - 1 + CORPORATE_MENU_CLUSTERS.length) % CORPORATE_MENU_CLUSTERS.length];
      setOpenClusterId(prev.id);
      triggerRefs.current[prev.id]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      items[items.length - 1]?.focus();
    }
  };

  return (
    <div ref={navRef} className="flex items-center">
      {/* Desktop 6-Cluster Formal Corporate Menu Bar */}
      <nav
        aria-label="Desktop site navigation"
        role="menubar"
        className="hidden lg:flex items-center gap-0.5 xl:gap-1"
      >
        {CORPORATE_MENU_CLUSTERS.map((cluster, idx) => {
          const isOpen = openClusterId === cluster.id;
          const isClusterActive = cluster.items.some(isItemActive);
          const alignRight = idx >= 3;
          const menuId = `corp-menu-${cluster.id}`;

          return (
            <div
              key={cluster.id}
              className="relative"
              onPointerEnter={(e) => {
                if (e.pointerType !== 'mouse') return;
                clearHoverTimer();
                setOpenClusterId(cluster.id);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType !== 'mouse') return;
                scheduleHoverClose();
              }}
            >
              <button
                ref={(el) => {
                  triggerRefs.current[cluster.id] = el;
                }}
                type="button"
                role="menuitem"
                aria-haspopup="menu"
                aria-expanded={isOpen}
                aria-controls={isOpen ? menuId : undefined}
                onClick={() => setOpenClusterId(isOpen ? null : cluster.id)}
                onKeyDown={(e) => handleTriggerKeyDown(e, idx, cluster.id)}
                className={`min-h-[40px] px-2 xl:px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors ${
                  isOpen
                    ? 'bg-[#E6F4F3] text-[#0F766E]'
                    : isClusterActive
                      ? 'bg-[#F0FDFA] text-[#0F766E] border-b-2 border-[#0F766E]'
                      : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9]'
                }`}
              >
                {cluster.label}
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>

              {isOpen && (
                <div
                  id={menuId}
                  role="menu"
                  aria-label={`${cluster.label} submenu`}
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse') clearHoverTimer();
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType === 'mouse') scheduleHoverClose();
                  }}
                  onKeyDown={(e) => handleDropdownKeyDown(e, idx)}
                  className={`absolute top-full ${alignRight ? 'right-0' : 'left-0'} pt-1.5 z-50`}
                >
                  <div className="w-[320px] max-w-[calc(100vw-2rem)] max-h-[calc(100vh-88px)] overflow-y-auto bg-white border border-[#CBD5E1] rounded-2xl shadow-xl p-2 space-y-0.5">
                    <div className="px-2.5 pt-1 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#0F766E] border-b border-[#F1F5F9]">
                      {cluster.label}
                    </div>
                    {cluster.items.map((item) => {
                      const Icon = item.icon;
                      const active = isItemActive(item);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="menuitem"
                          aria-current={active ? 'page' : undefined}
                          onClick={() => handleChoose(item)}
                          className={`w-full min-h-[44px] text-left px-2.5 py-2 rounded-xl flex items-start gap-2.5 transition-colors group ${
                            active ? 'bg-[#E6F4F3] text-[#0F766E]' : 'hover:bg-[#F8FAFC]'
                          }`}
                        >
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                              active
                                ? 'bg-[#0F766E] text-white'
                                : 'bg-[#F1F5F9] group-hover:bg-[#E6F4F3] text-[#0F766E]'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <div className="min-w-0">
                            <div
                              className={`text-xs font-semibold leading-tight ${
                                active ? 'text-[#0F766E]' : 'text-[#0F172A] group-hover:text-[#0F766E]'
                              }`}
                            >
                              {item.label}
                            </div>
                            <div className="text-[10px] text-[#475569] leading-snug mt-0.5">
                              {item.description}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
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
        className="lg:hidden min-h-[40px] min-w-[40px] px-2 sm:px-3 rounded-lg border border-[#DAE6E6] bg-[#F6FAFA] text-[#0F2429] text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1 shrink-0"
      >
        {mobileOpen ? <X className="w-4 h-4 shrink-0" /> : <Menu className="w-4 h-4 shrink-0" />}
        <span>Menu</span>
      </button>

      {/* Slide-Down Grouped Mobile/Tablet Mega Menu */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Manitha Neeyam Corporate Directory"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileOpen(false);
          }}
          className="lg:hidden fixed inset-x-0 top-[52px] sm:top-[64px] bottom-14 md:bottom-0 z-50 bg-black/40 backdrop-blur-[1px] overflow-y-auto"
        >
          <div className="bg-white border-b border-[#DAE6E6] shadow-2xl p-4 sm:p-6 space-y-5 max-w-4xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEF4F4] pb-3">
              <div className="text-xs font-bold text-[#0F2429]">Manitha Neeyam Directory</div>
              <div className="flex items-center gap-2">
                {onReturnHome && (
                  <button
                    type="button"
                    onClick={() => {
                      onReturnHome();
                      setMobileOpen(false);
                    }}
                    className="min-h-[40px] px-3 rounded-xl bg-[#E6F4F3] text-[#0F766E] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Home className="w-3.5 h-3.5" />
                    Home
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="min-h-[44px] px-3.5 rounded-xl bg-[#F6FAFA] border border-[#DAE6E6] text-xs font-semibold text-[#0F2429]"
                >
                  Close
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {CORPORATE_MENU_CLUSTERS.map((cluster) => (
                <section key={cluster.id} className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E]">
                    {cluster.label}
                  </div>
                  <div className="space-y-1.5">
                    {cluster.items.map((item) => {
                      const Icon = item.icon;
                      const active = isItemActive(item);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-current={active ? 'page' : undefined}
                          onClick={() => handleChoose(item)}
                          className={`w-full min-h-[44px] text-left px-3 py-2 rounded-xl flex items-center gap-2.5 text-xs font-semibold transition-colors ${
                            active
                              ? 'bg-[#0F766E] text-white'
                              : 'bg-[#F6FAFA] hover:bg-[#E6F4F3] text-[#0F2429]'
                          }`}
                        >
                          <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-[#0F766E]'}`} />
                          <span className="truncate">{item.label}</span>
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
