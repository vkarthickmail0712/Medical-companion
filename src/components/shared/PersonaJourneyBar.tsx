import { useState } from 'react';
import {
  Building2,
  GraduationCap,
  HeartPulse,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import type { CareHubSubTab } from '../care/CareHubView';
import { WorkflowStepper } from './WorkflowStepper';

type PersonaKey = 'patient' | 'attender' | 'hospital_agent' | 'student' | 'admin';

export interface PersonaNavTarget {
  tab: 'book' | 'hospitals' | 'recovery' | 'records' | 'track' | 'companion' | 'admin' | 'profile';
  careSubTab?: CareHubSubTab;
}

interface PersonaJourneyBarProps {
  onNavigate: (target: PersonaNavTarget) => void;
}

const PERSONA_DEFS: Array<{
  id: PersonaKey;
  label: string;
  tagline: string;
  Icon: typeof HeartPulse;
  steps: Array<{ id: string; label: string; hint: string; target: PersonaNavTarget }>;
}> = [
  {
    id: 'patient',
    label: 'Patient / Family',
    tagline: 'From checking symptoms to booking an attender, buying medicines & tracking recovery.',
    Icon: HeartPulse,
    steps: [
      { id: 'sym', label: 'Check Symptoms', hint: 'Find specialist', target: { tab: 'hospitals', careSubTab: 'shop' } },
      { id: 'hosp', label: 'Pick Hospital', hint: '27 hubs & Blood', target: { tab: 'hospitals', careSubTab: 'directory' } },
      { id: 'book', label: 'Book Attender', hint: 'Or ₹0 Seva help', target: { tab: 'book' } },
      { id: 'track', label: 'Live Track', hint: 'GPS + OTP', target: { tab: 'track' } },
      { id: 'rec', label: 'Track Recovery', hint: 'Meds & claims', target: { tab: 'recovery' } },
    ],
  },
  {
    id: 'attender',
    label: 'Attender',
    tagline: 'End-to-end field shift flow for companions escorting patients across hospitals.',
    Icon: UserCheck,
    steps: [
      { id: 'shift', label: 'Go Online', hint: 'Accept shift', target: { tab: 'companion' } },
      { id: 'otp', label: 'Verify Start OTP', hint: 'Meet patient', target: { tab: 'companion' } },
      { id: 'guide', label: 'Hospital & Blood', hint: 'Desks & banks', target: { tab: 'hospitals', careSubTab: 'donors' } },
      { id: 'amb', label: 'TN Ambulances', hint: '108 / 112 hubs', target: { tab: 'hospitals', careSubTab: 'ambulances' } },
      { id: 'end', label: 'Close Visit', hint: 'End OTP + log', target: { tab: 'companion' } },
    ],
  },
  {
    id: 'hospital_agent',
    label: 'Hospital Agent',
    tagline: 'Coordinate discharges, ABHA/KYC readiness, NHCX pre-auth & TPA queries fast.',
    Icon: Building2,
    steps: [
      { id: 'abha', label: 'Verify ABHA/KYC', hint: 'Policy docs', target: { tab: 'records' } },
      { id: 'ins', label: 'Decode Insurer', hint: 'Top 20 rules', target: { tab: 'hospitals', careSubTab: 'insurers' } },
      { id: 'sch', label: 'Govt Schemes', hint: 'CMCHIS / PM-JAY', target: { tab: 'hospitals', careSubTab: 'schemes' } },
      { id: 'rec', label: 'Recovery & NHCX', hint: 'Publish & claim', target: { tab: 'recovery' } },
      { id: 'med', label: 'Discharge Meds', hint: 'Generic savings', target: { tab: 'hospitals', careSubTab: 'shop' } },
    ],
  },
  {
    id: 'student',
    label: 'Student',
    tagline: 'MD/MBBS textbooks, body test decoder, YouTube lectures, PhD theses, hospital workflows & public health.',
    Icon: GraduationCap,
    steps: [
      { id: 'lib', label: 'Books & PhD Theses', hint: 'Refs & Lab Decoder', target: { tab: 'hospitals', careSubTab: 'library' } },
      { id: 'guide', label: 'Hospital & Camps', hint: '30 TN & India drives', target: { tab: 'hospitals', careSubTab: 'camps' } },
      { id: 'dept', label: 'Dept Mind Map', hint: 'Specialty tree', target: { tab: 'hospitals', careSubTab: 'departments' } },
      { id: 'ayush', label: 'AYUSH & Holistic', hint: 'Siddha / Ayurveda', target: { tab: 'hospitals', careSubTab: 'ayush' } },
      { id: 'pat', label: 'Disease Patterns', hint: 'Top 30 India', target: { tab: 'hospitals', careSubTab: 'patterns' } },
    ],
  },
  {
    id: 'admin',
    label: 'Admin',
    tagline: 'Governance flow across companion KYC, SOS triage, protocol CMS & DPDP audit logs.',
    Icon: ShieldCheck,
    steps: [
      { id: 'desk', label: 'Safety Desk', hint: 'SOS & KYC', target: { tab: 'admin' } },
      { id: 'cms', label: 'Protocol CMS', hint: 'Draft → Publish', target: { tab: 'recovery' } },
      { id: 'pass', label: 'Memberships', hint: 'User passes', target: { tab: 'hospitals', careSubTab: 'memberships' } },
      { id: 'prof', label: 'DPDP Consents', hint: 'Data & export', target: { tab: 'profile' } },
      { id: 'audit', label: 'Audit Trail', hint: '1-yr retention', target: { tab: 'recovery' } },
    ],
  },
];

export function PersonaJourneyBar({ onNavigate }: PersonaJourneyBarProps) {
  const [persona, setPersona] = useState<PersonaKey>('patient');
  const activeDef = PERSONA_DEFS.find((p) => p.id === persona) || PERSONA_DEFS[0];

  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#4A6066] mr-1 whitespace-nowrap shrink-0">
          Your Journey:
        </span>
        {PERSONA_DEFS.map(({ id, label, Icon }) => {
          const isActive = persona === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setPersona(id)}
              className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border transition-colors ${
                isActive
                  ? 'bg-[#0F2429] text-white border-[#0F2429]'
                  : 'bg-white text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          );
        })}
      </div>

      <WorkflowStepper
        title={`${activeDef.label} Start-to-End · ${activeDef.tagline}`}
        activeStepNumber={1}
        steps={activeDef.steps.map((s, idx) => ({
          id: `${activeDef.id}_${s.id}`,
          step: idx + 1,
          label: s.label,
          hint: s.hint,
          onClick: () => onNavigate(s.target),
        }))}
      />
    </div>
  );
}
