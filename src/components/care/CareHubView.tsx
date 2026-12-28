import { useState } from 'react';
import {
  Activity,
  Ambulance,
  BookOpen,
  Building2,
  Calculator,
  Calendar,
  Crown,
  Database,
  Droplets,
  GraduationCap,
  HandHeart,
  HelpCircle,
  Landmark,
  Leaf,
  MessageSquare,
  Network,
  ShieldCheck,
  ShoppingBag,
  Stethoscope,
  Tag,
  TrendingUp,
  Utensils,
} from 'lucide-react';
import type { CareDepartment } from '../../data/careEcosystem';
import type { HospitalPlace, ServiceType } from '../../types';
import { HospitalsDirectory } from '../HospitalsDirectory';
import { AmbulancesDirectoryView } from './AmbulancesDirectoryView';
import { AyushAndHealingView } from './AyushAndHealingView';
import { BodyAnatomyPhysiologyView } from './BodyAnatomyPhysiologyView';
import { BloodAndDonorHubView, type DonorHubSubTab } from './BloodAndDonorHubView';
import { CampsCalendarView } from './CampsCalendarView';
import { CareCostCalculatorView } from './CareCostCalculatorView';
import { CareAssistantChat } from './CareAssistantChat';
import { DataFreshnessBar } from '../../lib/dataUpdateEngine';
import { DataUpdatesCenterView } from './DataUpdatesCenterView';
import { DecodeHubView, type DecodeSubTab } from './DecodeHubView';
import { DepartmentExplorer } from './DepartmentExplorer';
import { DietAdvisorTracker } from './DietAdvisorTracker';
import { DiseasePatternsView } from './DiseasePatternsView';
import { GovtSchemesView } from './GovtSchemesView';
import { HelpSupportHubView } from './HelpSupportHubView';
import { HospitalGuideView } from './HospitalGuideView';
import { InsuranceDecoderView } from './InsuranceDecoderView';
import { MedicalLibraryView } from './MedicalLibraryView';
import { MembershipCardsView } from './MembershipCardsView';
import { OffersAndCouponsView } from './OffersAndCouponsView';
import { PharmacyAndDoctorsView } from './PharmacyAndDoctorsView';
import { SevaVolunteerHubView } from './SevaVolunteerHubView';
import { WellnessToolsView } from './WellnessToolsView';
import type { SupportJumpTab } from '../shared/CorporateHeaderMenu';

export type CareHubSubTab =
  | 'directory'
  | 'shop'
  | 'anatomy'
  | 'patterns'
  | 'departments'
  | 'guide'
  | 'camps'
  | 'insurers'
  | 'schemes'
  | 'ambulances'
  | 'diet'
  | 'wellness'
  | 'library'
  | 'ayush'
  | 'chat'
  | 'support'
  | 'decode'
  | 'offers'
  | 'updates'
  | 'calculator'
  | 'seva'
  | 'donors'
  | 'memberships';

export const HUB_CLUSTERS: Array<{
  id: string;
  label: string;
  items: ReadonlyArray<readonly [CareHubSubTab, string, typeof Building2]>;
}> = [
  {
    id: 'care',
    label: 'Care & Hospitals',
    items: [
      ['seva', 'Free Seva Volunteers (₹0)', HandHeart],
      ['donors', 'Blood Bank & Donors (36)', Droplets],
      ['directory', 'Chennai Hospitals (27)', Building2],
      ['shop', 'Symptoms & Med Shop', ShoppingBag],
      ['ambulances', 'TN Ambulances (108)', Ambulance],
      ['offers', 'Offers, Coupons & Plans', Tag],
    ],
  },
  {
    id: 'clinical',
    label: 'Decode & Wellness',
    items: [
      ['decode', 'Decode Center (7 Tabs)', Activity],
      ['anatomy', 'Body Anatomy & Physiology', Stethoscope],
      ['patterns', 'Disease Patterns (Top 30)', TrendingUp],
      ['wellness', 'BMI & Vaccines (0–70+)', Activity],
      ['diet', 'Diet Advisor & Tracker', Utensils],
      ['ayush', 'AYUSH & Holistic Care', Leaf],
      ['camps', 'Camps: TN & India (30)', Calendar],
    ],
  },
  {
    id: 'policy',
    label: 'Insurance & Schemes',
    items: [
      ['calculator', 'Cost & 10 km Calculator', Calculator],
      ['insurers', 'Policy Decode & IT TPAs', ShieldCheck],
      ['schemes', 'Govt Schemes (16)', Landmark],
      ['memberships', 'Memberships & Care Passes', Crown],
      ['guide', 'Hospital Guide & Labs', BookOpen],
    ],
  },
  {
    id: 'academy',
    label: 'Academy & Research',
    items: [
      ['library', 'Study & Research Hub', GraduationCap],
      ['departments', 'Dept Mind Map & Tree', Network],
      ['chat', 'AI Physio & Care Chat', MessageSquare],
    ],
  },
  {
    id: 'company',
    label: 'Support & Sync',
    items: [
      ['support', 'FAQs, About & Escalation', HelpCircle],
      ['updates', 'Data Updates (10-min)', Database],
    ],
  },
];

interface CareHubViewProps {
  subTab: CareHubSubTab;
  supportSubTab?: SupportJumpTab;
  decodeSubTab?: DecodeSubTab;
  donorSubTab?: DonorHubSubTab;
  onChangeSubTab: (next: CareHubSubTab) => void;
  onChangeSupportSubTab?: (next: SupportJumpTab) => void;
  onChangeDecodeSubTab?: (next: DecodeSubTab) => void;
  onChangeDonorSubTab?: (next: DonorHubSubTab) => void;
  onBookHospital: (hospital: HospitalPlace) => void;
  onRequestFacility: (addonId?: string) => void;
  onBookDepartmentSupport: (serviceType: ServiceType, addons: string[], hospitalName?: string) => void;
  onBookPhysioHome: () => void;
  onRequestFreeSeva?: (volunteerName?: string) => void;
  onOpenRecoveryTracker?: () => void;
  onNavigateApp?: (tab: 'book' | 'recovery' | 'records' | 'track' | 'profile') => void;
  onNotify: (msg: string, tone?: 'ok' | 'alert') => void;
}

export function CareHubView({
  subTab,
  supportSubTab = 'faqs',
  decodeSubTab = 'symptoms_decode',
  donorSubTab = 'blood_banks',
  onChangeSubTab,
  onChangeSupportSubTab,
  onChangeDecodeSubTab,
  onChangeDonorSubTab,
  onBookHospital,
  onRequestFacility,
  onBookDepartmentSupport,
  onBookPhysioHome,
  onRequestFreeSeva,
  onOpenRecoveryTracker,
  onNavigateApp,
  onNotify,
}: CareHubViewProps) {
  const [chatDept, setChatDept] = useState<CareDepartment | null>(null);
  const [chatPrompt, setChatPrompt] = useState('');

  const activeCluster =
    HUB_CLUSTERS.find((c) => c.items.some(([k]) => k === subTab)) ?? HUB_CLUSTERS[0];

  return (
    <div className="space-y-4">
      {/* Data Freshness Engine Strip (10-minute periodic trend refresh) */}
      <DataFreshnessBar onOpenSyncCenter={() => onChangeSubTab('updates')} />

      {/* Formal Corporate Clustered Sub-Navigation */}
      <div className="bg-white border border-[#DAE6E6] rounded-2xl p-3 space-y-2.5">
        <div className="flex gap-1.5 overflow-x-auto pb-1 border-b border-[#EEF4F4]">
          {HUB_CLUSTERS.map((cluster) => {
            const isActiveCluster = cluster.id === activeCluster.id;
            return (
              <button
                key={cluster.id}
                type="button"
                onClick={() => onChangeSubTab(cluster.items[0][0])}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                  isActiveCluster
                    ? 'bg-[#0F766E] text-white'
                    : 'bg-[#F6FAFA] text-[#4A6066] hover:text-[#0F2429]'
                }`}
              >
                {cluster.label}
              </button>
            );
          })}
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {activeCluster.items.map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => onChangeSubTab(key)}
              className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border transition-colors ${
                subTab === key
                  ? 'bg-[#0F2429] text-white border-[#0F2429]'
                  : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'shop' && (
        <PharmacyAndDoctorsView
          onBookEscort={(serviceType, addons, hospitalName, note) => {
            onBookDepartmentSupport(serviceType, addons, hospitalName);
            if (note) onNotify(note);
          }}
          onOpenDepartmentMap={() => onChangeSubTab('departments')}
          onNotify={onNotify}
        />
      )}

      {subTab === 'anatomy' && (
        <BodyAnatomyPhysiologyView
          onBookAssist={(serviceType, addons, note) => {
            onBookDepartmentSupport(serviceType, addons);
            onNotify(note);
          }}
          onOpenSymptomFinder={() => onChangeSubTab('shop')}
        />
      )}

      {subTab === 'patterns' && (
        <DiseasePatternsView
          onOpenSymptomFinder={() => onChangeSubTab('shop')}
          onBookEscort={(note) => {
            onBookDepartmentSupport('hospital_escort', ['report_collection']);
            onNotify(note);
          }}
        />
      )}

      {subTab === 'directory' && (
        <HospitalsDirectory
          onBookHospital={onBookHospital}
          onRequestFacility={onRequestFacility}
          onQuickNavigate={(target) => onChangeSubTab(target)}
        />
      )}

      {subTab === 'departments' && (
        <DepartmentExplorer
          onBookDepartmentSupport={onBookDepartmentSupport}
          onAskAiForDepartment={(dept) => {
            setChatDept(dept);
            setChatPrompt(dept.chatPrompt);
            onChangeSubTab('chat');
          }}
          onSelectHospital={onBookHospital}
        />
      )}

      {subTab === 'guide' && (
        <HospitalGuideView
          onBookSupport={(serviceType, addons, note) => {
            onBookDepartmentSupport(serviceType, addons);
            if (note) onNotify(note);
          }}
          onOpenDepartmentMap={() => onChangeSubTab('departments')}
          onOpenRecoveryTracker={() => onOpenRecoveryTracker?.()}
        />
      )}

      {subTab === 'camps' && (
        <CampsCalendarView
          onBookCampEscort={(serviceType, addons, hospitalName, note) => {
            onBookDepartmentSupport(serviceType, addons, hospitalName);
            onNotify(note);
          }}
          onNotify={(msg) => onNotify(msg)}
        />
      )}

      {subTab === 'insurers' && (
        <InsuranceDecoderView
          onBookInsuranceHelp={(note) => {
            onBookDepartmentSupport('insurance_desk', ['insurance_help']);
            onNotify(note);
          }}
        />
      )}

      {subTab === 'schemes' && (
        <GovtSchemesView
          onBookSchemeDeskHelper={(schemeName) => {
            onBookDepartmentSupport('insurance_desk', ['insurance_help']);
            onNotify(`Added desk helper request for ${schemeName}.`);
          }}
        />
      )}

      {subTab === 'ambulances' && (
        <AmbulancesDirectoryView
          onBookTransferEscort={(_district, note) => {
            onBookDepartmentSupport('hospital_escort', ['cab_booking', 'wheelchair']);
            onNotify(note);
          }}
        />
      )}

      {subTab === 'diet' && <DietAdvisorTracker />}

      {subTab === 'wellness' && (
        <WellnessToolsView
          onBookClinicEscort={(note) => {
            onBookDepartmentSupport('hospital_escort', ['report_collection']);
            onNotify(note);
          }}
        />
      )}

      {subTab === 'library' && <MedicalLibraryView onNotify={onNotify} />}

      {subTab === 'ayush' && (
        <AyushAndHealingView
          onBookEscort={(note) => {
            onBookDepartmentSupport('hospital_escort', ['report_collection']);
            onNotify(note);
          }}
        />
      )}

      {subTab === 'chat' && (
        <CareAssistantChat
          initialDepartment={chatDept}
          initialPrompt={chatPrompt}
          onClearInitialPrompt={() => setChatPrompt('')}
          onBookPhysio={onBookPhysioHome}
        />
      )}

      {subTab === 'support' && (
        <HelpSupportHubView
          initialSubTab={supportSubTab}
          onSubTabChange={onChangeSupportSubTab}
          onNotify={onNotify}
          onNavigateCare={onChangeSubTab}
          onNavigateApp={onNavigateApp}
        />
      )}

      {subTab === 'decode' && (
        <DecodeHubView
          initialSubTab={decodeSubTab}
          onSubTabChange={onChangeDecodeSubTab}
          onBookEscort={(note) => {
            onBookDepartmentSupport('hospital_escort', ['report_collection']);
            onNotify(note);
          }}
          onOpenSyncCenter={() => onChangeSubTab('updates')}
        />
      )}

      {subTab === 'offers' && (
        <OffersAndCouponsView
          onNotify={onNotify}
          onBookWithOffer={(note) => {
            onBookPhysioHome();
            onNotify(note);
          }}
        />
      )}

      {subTab === 'updates' && (
        <DataUpdatesCenterView onOpenDomainTab={(next) => onChangeSubTab(next)} />
      )}

      {subTab === 'calculator' && (
        <CareCostCalculatorView
          onBookAssist={(serviceType, addons, note) => {
            onBookDepartmentSupport(serviceType, addons);
            onNotify(note);
          }}
          onOpenSevaVolunteers={() => onChangeSubTab('seva')}
          onNotify={onNotify}
        />
      )}

      {subTab === 'seva' && (
        <SevaVolunteerHubView
          onRequestFreeSeva={(vol) => {
            onRequestFreeSeva?.(vol?.name);
          }}
          onOpenDonorOnboarding={() => onChangeSubTab('donors')}
          onNotify={onNotify}
        />
      )}

      {subTab === 'donors' && (
        <BloodAndDonorHubView
          initialSubTab={donorSubTab}
          onSubTabChange={onChangeDonorSubTab}
          onRequestFreeSeva={(name) => onRequestFreeSeva?.(name)}
          onBookEscort={(hospitalName, note) => {
            onBookDepartmentSupport('hospital_escort', ['report_collection'], hospitalName);
            onNotify(note);
          }}
          onNotify={onNotify}
        />
      )}

      {subTab === 'memberships' && (
        <MembershipCardsView
          onSelectPlanNotify={(plan, billing) =>
            onNotify(`${plan.name} (${billing}) saved as your active care pass preview.`)
          }
          onBookWithPlan={onBookPhysioHome}
        />
      )}
    </div>
  );
}
