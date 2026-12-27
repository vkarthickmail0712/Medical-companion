import { useState } from 'react';
import {
  Activity,
  Ambulance,
  BookOpen,
  Building2,
  Calendar,
  Compass,
  Crown,
  GraduationCap,
  HelpCircle,
  Landmark,
  Leaf,
  MessageSquare,
  Network,
  ShieldCheck,
  ShoppingBag,
  Stethoscope,
  TrendingUp,
  Utensils,
} from 'lucide-react';
import type { CareDepartment } from '../../data/careEcosystem';
import type { HospitalPlace, ServiceType } from '../../types';
import { HospitalsDirectory } from '../HospitalsDirectory';
import { AmbulancesDirectoryView } from './AmbulancesDirectoryView';
import { ArchitectureQaMatrixView } from './ArchitectureQaMatrixView';
import { AyushAndHealingView } from './AyushAndHealingView';
import { BodyAnatomyPhysiologyView } from './BodyAnatomyPhysiologyView';
import { CampsCalendarView } from './CampsCalendarView';
import { CareAssistantChat } from './CareAssistantChat';
import { DepartmentExplorer } from './DepartmentExplorer';
import { DietAdvisorTracker } from './DietAdvisorTracker';
import { DiseasePatternsView } from './DiseasePatternsView';
import { GovtSchemesView } from './GovtSchemesView';
import { HelpSupportHubView } from './HelpSupportHubView';
import { HospitalGuideView } from './HospitalGuideView';
import { InsuranceDecoderView } from './InsuranceDecoderView';
import { MedicalLibraryView } from './MedicalLibraryView';
import { MembershipCardsView } from './MembershipCardsView';
import { PharmacyAndDoctorsView } from './PharmacyAndDoctorsView';
import { WellnessToolsView } from './WellnessToolsView';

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
  | 'qa_matrix'
  | 'chat'
  | 'support'
  | 'memberships';

interface CareHubViewProps {
  subTab: CareHubSubTab;
  onChangeSubTab: (next: CareHubSubTab) => void;
  onBookHospital: (hospital: HospitalPlace) => void;
  onRequestFacility: (addonId?: string) => void;
  onBookDepartmentSupport: (serviceType: ServiceType, addons: string[], hospitalName?: string) => void;
  onBookPhysioHome: () => void;
  onOpenRecoveryTracker?: () => void;
  onNotify: (msg: string, tone?: 'ok' | 'alert') => void;
}

export function CareHubView({
  subTab,
  onChangeSubTab,
  onBookHospital,
  onRequestFacility,
  onBookDepartmentSupport,
  onBookPhysioHome,
  onOpenRecoveryTracker,
  onNotify,
}: CareHubViewProps) {
  const [chatDept, setChatDept] = useState<CareDepartment | null>(null);
  const [chatPrompt, setChatPrompt] = useState('');

  return (
    <div className="space-y-5">
      {/* Unified Care Hub Sub-Navigation (ordered Start-to-End by patient journey) */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {([
          ['shop', 'Symptoms, Doctors & Med Shop', ShoppingBag],
          ['anatomy', 'Body Anatomy & Physiology', Stethoscope],
          ['patterns', 'Disease Patterns (Top 30)', TrendingUp],
          ['directory', 'Chennai Hospitals (27)', Building2],
          ['departments', 'Dept Mind Map & Tree', Network],
          ['guide', 'Hospital Guide & Labs', BookOpen],
          ['camps', 'Camps Calendar', Calendar],
          ['insurers', 'Top 20 Insurers', ShieldCheck],
          ['schemes', 'Govt Schemes (16)', Landmark],
          ['ambulances', 'TN Ambulances', Ambulance],
          ['diet', 'Diet Advisor & Tracker', Utensils],
          ['wellness', 'BMI & Vaccines', Activity],
          ['library', 'Study & Research Hub', GraduationCap],
          ['ayush', 'AYUSH & Holistic Care', Leaf],
          ['qa_matrix', 'QA & Architecture Matrix', Compass],
          ['chat', 'AI Physio & Care Chat', MessageSquare],
          ['support', 'FAQs, Queries & Support', HelpCircle],
          ['memberships', 'Memberships & Passes', Crown],
        ] as const).map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => onChangeSubTab(key)}
            className={`min-h-[42px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border transition-colors ${
              subTab === key
                ? 'bg-[#0F2429] text-white border-[#0F2429]'
                : 'bg-white text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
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

      {subTab === 'qa_matrix' && <ArchitectureQaMatrixView />}

      {subTab === 'chat' && (
        <CareAssistantChat
          initialDepartment={chatDept}
          initialPrompt={chatPrompt}
          onClearInitialPrompt={() => setChatPrompt('')}
          onBookPhysio={onBookPhysioHome}
        />
      )}

      {subTab === 'support' && <HelpSupportHubView onNotify={onNotify} />}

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
