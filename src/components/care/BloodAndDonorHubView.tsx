import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Building2,
  CheckCircle2,
  Droplets,
  ExternalLink,
  Heart,
  HeartHandshake,
  MapPin,
  Phone,
  QrCode,
  Search,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { QrPassModal } from '../shared/QrPassModal';
import {
  BLOOD_BANKS_DIRECTORY,
  INDIAN_STATES_LIST,
  ORGAN_AND_OTHER_DONOR_CENTERS,
  ORGAN_PLEDGE_OPTIONS,
  SEEDED_BLOOD_VOLUNTEERS,
  type BloodGroup,
  type CommunityDonorRegistration,
  type DonorRegionScope,
  type OrganOrOtherCategory,
} from '../../data/bloodAndOrganDirectory';
import { SEVA_SKILL_OPTIONS, type SevaVolunteerProfile } from '../../data/sevaVolunteers';
import { sanitizeExternalUrl } from '../../lib/recoveryEngine';

const DONOR_REG_STORAGE_KEY = 'manitha_neeyam_donor_registrations_v1';
const VOLUNTEER_STORAGE_KEY = 'manitha_neeyam_seva_volunteers_v1';

const BLOOD_GROUPS: BloodGroup[] = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'Bombay (Oh)'];

export type DonorHubSubTab = 'blood_banks' | 'blood_volunteers' | 'organ_donors' | 'online_onboarding';

interface BloodAndDonorHubViewProps {
  initialSubTab?: DonorHubSubTab;
  onSubTabChange?: (sub: DonorHubSubTab) => void;
  onRequestFreeSeva?: (volunteerName?: string) => void;
  onBookEscort?: (hospitalName: string, note: string) => void;
  onNotify?: (msg: string, tone?: 'ok' | 'alert') => void;
}

export function BloodAndDonorHubView({
  initialSubTab = 'blood_banks',
  onSubTabChange,
  onRequestFreeSeva,
  onBookEscort,
  onNotify,
}: BloodAndDonorHubViewProps) {
  const [subTab, setSubTab] = useState<DonorHubSubTab>(initialSubTab);
  const selectSubTab = (next: DonorHubSubTab) => {
    setSubTab(next);
    onSubTabChange?.(next);
  };
  const [scope, setScope] = useState<'All' | DonorRegionScope>('All');
  const [stateFilter, setStateFilter] = useState<string>('All');
  const [bloodGroupFilter, setBloodGroupFilter] = useState<'All' | BloodGroup>('All');
  const [organCategoryFilter, setOrganCategoryFilter] = useState<'All' | OrganOrOtherCategory>('All');
  const [search, setSearch] = useState('');
  const [loadingPreview, setLoadingPreview] = useState(false);

  const [registrations, setRegistrations] = useState<CommunityDonorRegistration[]>(() => {
    try {
      const raw = localStorage.getItem(DONOR_REG_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CommunityDonorRegistration[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    try {
      localStorage.setItem(DONOR_REG_STORAGE_KEY, JSON.stringify(registrations));
    } catch {
      // ignore storage errors
    }
  }, [registrations]);

  // Unified Online Onboarding Form State
  const [track, setTrack] = useState<CommunityDonorRegistration['track']>('blood_donor');
  const [fullName, setFullName] = useState('');
  const [ageInput, setAgeInput] = useState('28');
  const [weightInput, setWeightInput] = useState('62');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O+');
  const [donationMode, setDonationMode] = useState<'Whole Blood' | 'Platelet Apheresis (SDP)' | 'Whole Blood & SDP'>('Whole Blood & SDP');
  const [lastDonatedDate, setLastDonatedDate] = useState('');
  const [selectedOrgans, setSelectedOrgans] = useState<string[]>(['Kidneys (Living / Deceased)', 'Corneas / Eyes (Eye Bank)']);
  const [nextOfKinName, setNextOfKinName] = useState('');
  const [nextOfKinRelation, setNextOfKinRelation] = useState('Spouse / Parent');
  const [sevaSkills, setSevaSkills] = useState<string[]>([SEVA_SKILL_OPTIONS[0]]);
  const [roleBackground, setRoleBackground] = useState('Community Caregiving Volunteer');
  const [regState, setRegState] = useState('Tamil Nadu');
  const [districtCity, setDistrictCity] = useState('Chennai');
  const [languages, setLanguages] = useState<string[]>(['Tamil', 'English']);
  const [availability, setAvailability] = useState('Weekends & Emergency Calls');
  const [contactNumber, setContactNumber] = useState('');
  const [govIdLast4, setGovIdLast4] = useState('');
  const [eligibilityConfirmed, setEligibilityConfirmed] = useState(false);
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [formError, setFormError] = useState('');
  const [lastCreatedRecord, setLastCreatedRecord] = useState<CommunityDonorRegistration | null>(null);
  const [activeQrReg, setActiveQrReg] = useState<CommunityDonorRegistration | null>(null);

  const communityBloodVolunteers = useMemo(() => {
    return registrations
      .filter((r) => r.track === 'blood_donor' && r.bloodGroup)
      .map((r) => {
        const daysAgo = r.lastDonatedDate
          ? Math.max(0, Math.floor((Date.now() - new Date(r.lastDonatedDate).getTime()) / 86400000))
          : 120;
        const isEligibleNow =
          r.donationMode === 'Platelet Apheresis (SDP)' ? daysAgo >= 14 : daysAgo >= 90;
        return {
          id: r.id,
          displayName: r.fullName,
          bloodGroup: r.bloodGroup!,
          donationMode: r.donationMode || 'Whole Blood',
          city: r.districtCity,
          district: r.districtCity,
          state: r.state,
          regionScope:
            r.districtCity.toLowerCase().includes('chennai')
              ? ('Chennai' as const)
              : r.state === 'Tamil Nadu'
                ? ('Tamil Nadu' as const)
                : ('All India' as const),
          lastDonatedDaysAgo: Number.isFinite(daysAgo) ? daysAgo : 120,
          availableNow: isEligibleNow,
          languages: r.languages,
          coordinatorChannel: `Relay via Desk (${r.maskedContact})`,
          verifiedBadge: Boolean(r.govIdLast4),
        };
      });
  }, [registrations]);

  const allBloodVolunteers = useMemo(
    () => [...communityBloodVolunteers, ...SEEDED_BLOOD_VOLUNTEERS],
    [communityBloodVolunteers],
  );

  const filteredBanks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return BLOOD_BANKS_DIRECTORY.filter((b) => {
      if (scope !== 'All' && b.regionScope !== scope) return false;
      if (stateFilter !== 'All' && b.state !== stateFilter) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        b.district.toLowerCase().includes(q) ||
        b.state.toLowerCase().includes(q) ||
        b.componentsAvailable.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [scope, stateFilter, search]);

  const filteredVolunteers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allBloodVolunteers.filter((v) => {
      if (scope !== 'All' && v.regionScope !== scope) return false;
      if (stateFilter !== 'All' && v.state !== stateFilter) return false;
      if (bloodGroupFilter !== 'All' && v.bloodGroup !== bloodGroupFilter) return false;
      if (!q) return true;
      return (
        v.displayName.toLowerCase().includes(q) ||
        v.city.toLowerCase().includes(q) ||
        v.state.toLowerCase().includes(q) ||
        v.bloodGroup.toLowerCase().includes(q)
      );
    });
  }, [allBloodVolunteers, scope, stateFilter, bloodGroupFilter, search]);

  const filteredOrganCenters = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ORGAN_AND_OTHER_DONOR_CENTERS.filter((c) => {
      if (scope !== 'All' && c.regionScope !== scope) return false;
      if (stateFilter !== 'All' && c.state !== stateFilter) return false;
      if (organCategoryFilter !== 'All' && c.category !== organCategoryFilter) return false;
      if (!q) return true;
      return (
        c.centerName.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.pledgeItems.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [scope, stateFilter, organCategoryFilter, search]);

  const handleResetFilters = () => {
    setLoadingPreview(true);
    setScope('All');
    setStateFilter('All');
    setBloodGroupFilter('All');
    setOrganCategoryFilter('All');
    setSearch('');
    window.setTimeout(() => setLoadingPreview(false), 180);
  };

  const toggleLanguage = (lang: string) => {
    setLanguages((prev) =>
      prev.includes(lang) ? (prev.length > 1 ? prev.filter((l) => l !== lang) : prev) : [...prev, lang],
    );
  };

  const toggleOrganItem = (item: string) => {
    setSelectedOrgans((prev) =>
      prev.includes(item) ? (prev.length > 1 ? prev.filter((o) => o !== item) : prev) : [...prev, item],
    );
  };

  const toggleSevaSkill = (skill: string) => {
    setSevaSkills((prev) =>
      prev.includes(skill) ? (prev.length > 1 ? prev.filter((s) => s !== skill) : prev) : [...prev, skill],
    );
  };

  const handleSubmitOnboarding = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const age = Number(ageInput);
    const weight = Number(weightInput);

    if (!fullName.trim() || fullName.trim().length < 2) {
      setFormError('Enter your full name (minimum 2 characters).');
      return;
    }
    if (!Number.isFinite(age) || age < 18 || age > 75) {
      setFormError('Donor / Volunteer online registration requires age between 18 and 75 years.');
      return;
    }
    if (track === 'blood_donor' && (age > 65 || !Number.isFinite(weight) || weight < 45)) {
      setFormError('Indian NBTC Blood Donor guidelines require age 18–65 yrs and weight at least 45 kg.');
      return;
    }
    if (track === 'organ_pledge' && !nextOfKinName.trim()) {
      setFormError('Please name your Next-of-Kin / family witness so your organ/tissue pledge can be honored.');
      return;
    }
    if (!districtCity.trim()) {
      setFormError('Enter your district or city.');
      return;
    }
    const cleanedPhoneDigits = contactNumber.replace(/\D/g, '');
    if (cleanedPhoneDigits.length < 10) {
      setFormError('Enter a valid 10-digit mobile number for coordinator verification relay.');
      return;
    }
    if (!eligibilityConfirmed || !privacyConsent) {
      setFormError('Please tick both the voluntary pledge & DPDP coordinator-relay consent checkboxes.');
      return;
    }

    const maskedPhone = `+91 ••••• •${cleanedPhoneDigits.slice(-4)}`;
    const newReg: CommunityDonorRegistration = {
      id: `reg_${Date.now()}`,
      track,
      fullName: fullName.trim().slice(0, 80),
      age,
      weightKg: track === 'blood_donor' ? weight : undefined,
      bloodGroup: track === 'blood_donor' ? bloodGroup : undefined,
      donationMode: track === 'blood_donor' ? donationMode : undefined,
      lastDonatedDate: track === 'blood_donor' ? lastDonatedDate || undefined : undefined,
      organPledgeItems: track === 'organ_pledge' ? selectedOrgans : undefined,
      nextOfKinName: track === 'organ_pledge' ? nextOfKinName.trim().slice(0, 80) : undefined,
      nextOfKinRelation: track === 'organ_pledge' ? nextOfKinRelation.trim() : undefined,
      sevaSkills: track === 'caregiving_volunteer' ? sevaSkills : undefined,
      roleBackground: track === 'caregiving_volunteer' ? roleBackground.trim().slice(0, 80) : undefined,
      state: regState,
      districtCity: districtCity.trim().slice(0, 80),
      languages,
      availability: availability.trim().slice(0, 80) || 'Flexible',
      maskedContact: maskedPhone,
      govIdLast4: govIdLast4.replace(/\D/g, '').slice(-4) || undefined,
      privacyConsentAccepted: privacyConsent,
      eligibilityConfirmed,
      createdAtIso: new Date().toISOString(),
    };

    setRegistrations((prev) => [newReg, ...prev]);

    // If Caregiving Volunteer, also sync directly into Free Seva Volunteer directory
    if (track === 'caregiving_volunteer') {
      try {
        const raw = localStorage.getItem(VOLUNTEER_STORAGE_KEY);
        const existing = raw ? (JSON.parse(raw) as SevaVolunteerProfile[]) : [];
        const syncedSeva: SevaVolunteerProfile = {
          id: `sv-onb-${Date.now()}`,
          name: newReg.fullName,
          roleBackground: `${newReg.roleBackground || 'Community Seva Volunteer'} · ${regState}`,
          area: `${newReg.districtCity}, ${regState}`,
          languages: newReg.languages,
          availability: newReg.availability,
          sevaSkills: newReg.sevaSkills || [SEVA_SKILL_OPTIONS[0]],
          motivation: 'Registered via Manitha Neeyam Online Donor & Caregiving Onboarding portal (₹0 free help).',
          isCommunityJoined: true,
        };
        localStorage.setItem(VOLUNTEER_STORAGE_KEY, JSON.stringify([syncedSeva, ...existing]));
      } catch {
        // ignore storage errors
      }
    }

    setLastCreatedRecord(newReg);
    setFullName('');
    setContactNumber('');
    setGovIdLast4('');
    setEligibilityConfirmed(false);
    setPrivacyConsent(false);
    onNotify?.(
      track === 'blood_donor'
        ? `Blood donor volunteer ${newReg.fullName} (${newReg.bloodGroup}) registered safely.`
        : track === 'organ_pledge'
          ? `Organ & Tissue Pledge summary generated for ${newReg.fullName}.`
          : `Caregiving volunteer ${newReg.fullName} registered and synced to Free Seva Directory!`,
    );
  };

  return (
    <div className="space-y-5">
      {/* Hero Banner */}
      <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="text-xs font-semibold text-[#DC2626] inline-flex items-center gap-1.5">
              <Droplets className="w-4 h-4" />
              e-RaktKosh · NOTTO · TRANSTAN · Free Seva Caregiving Network
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2429] tracking-tight">
              Blood Banks, Organ &amp; Tissue Donors Directory &amp; Online Onboarding
            </h1>
            <p className="text-xs sm:text-sm text-[#4A6066] leading-relaxed">
              Locate 24×7 licensed Blood Banks across Chennai, Tamil Nadu districts, and All India apex hubs, connect with privacy-masked Blood Volunteers, explore Organ, Eye, Stem Cell &amp; Milk Banks, or complete your online registration as a Donor or Free Caregiving Volunteer.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => selectSubTab('online_onboarding')}
              className="min-h-[44px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <UserPlus className="w-4 h-4" />
              Online Donor / Volunteer Onboarding
            </button>
            {onRequestFreeSeva && (
              <button
                type="button"
                onClick={() => onRequestFreeSeva()}
                className="min-h-[44px] px-4 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <HeartHandshake className="w-4 h-4 text-emerald-700" />
                Need Free Care Help (₹0)
              </button>
            )}
          </div>
        </div>

        {/* 4 Summary Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl bg-[#FEF2F2] border border-red-200 p-3.5">
            <div className="text-[11px] font-medium text-[#991B1B]">Licensed Blood Banks</div>
            <div className="font-display text-xl font-extrabold text-[#DC2626] tabular-nums mt-0.5">
              {BLOOD_BANKS_DIRECTORY.length} Hubs
            </div>
            <div className="text-[10px] text-[#991B1B]">Chennai, TN &amp; Pan-India</div>
          </div>
          <div className="rounded-xl bg-[#F0FDFA] border border-teal-200 p-3.5">
            <div className="text-[11px] font-medium text-[#0F766E]">Blood Volunteers</div>
            <div className="font-display text-xl font-extrabold text-[#0F2429] tabular-nums mt-0.5">
              {allBloodVolunteers.length} Active
            </div>
            <div className="text-[10px] text-[#0F766E]">Incl. Bombay (Oh) &amp; SDP</div>
          </div>
          <div className="rounded-xl bg-[#EEF2FF] border border-indigo-200 p-3.5">
            <div className="text-[11px] font-medium text-[#3730A3]">Organ, Eye &amp; Stem Registries</div>
            <div className="font-display text-xl font-extrabold text-[#312E81] tabular-nums mt-0.5">
              {ORGAN_AND_OTHER_DONOR_CENTERS.length} Nodal
            </div>
            <div className="text-[10px] text-[#3730A3]">NOTTO · TRANSTAN · DATRI</div>
          </div>
          <div className="rounded-xl bg-[#FFFBEB] border border-amber-200 p-3.5">
            <div className="text-[11px] font-medium text-[#92400E]">My Online Registrations</div>
            <div className="font-display text-xl font-extrabold text-[#0F2429] tabular-nums mt-0.5">
              {registrations.length} Saved
            </div>
            <div className="text-[10px] text-[#92400E]">Blood, Organ &amp; Caregiving</div>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div role="tablist" aria-label="Blood and Donor Directory Tabs" className="flex gap-2 overflow-x-auto pb-1">
          {([
            ['blood_banks', 'Blood Banks Directory (TN & India)', Building2],
            ['blood_volunteers', 'Blood Donor Volunteers', Droplets],
            ['organ_donors', 'Organ, Eye, Stem Cell & Milk Banks', Heart],
            ['online_onboarding', 'Online Onboarding (Donor & Caregiver)', UserPlus],
          ] as const).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={subTab === key}
              onClick={() => selectSubTab(key)}
              className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border transition-colors ${
                subTab === key
                  ? 'bg-[#0F766E] text-white border-[#0F766E]'
                  : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* Filter Bar for Directory Views */}
      {subTab !== 'online_onboarding' && (
        <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <div className="relative md:col-span-4">
              <Search className="w-4 h-4 text-[#4A6066] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                aria-label="Search blood bank, city, component, or organ center"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search city, state, platelet/SDP, eye bank..."
                className="w-full min-h-[44px] pl-9 pr-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
              />
            </div>

            <select
              aria-label="Filter region scope"
              value={scope}
              onChange={(e) => setScope(e.target.value as 'All' | DonorRegionScope)}
              className="md:col-span-2 min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-medium"
            >
              <option value="All">All Regions</option>
              <option value="Chennai">Chennai Metro</option>
              <option value="Tamil Nadu">Tamil Nadu Districts</option>
              <option value="All India">Pan-India Apex</option>
            </select>

            <select
              aria-label="Filter by state"
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="md:col-span-3 min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-medium"
            >
              <option value="All">All Indian States ({INDIAN_STATES_LIST.length})</option>
              {INDIAN_STATES_LIST.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            {subTab === 'blood_volunteers' ? (
              <select
                aria-label="Filter blood group"
                value={bloodGroupFilter}
                onChange={(e) => setBloodGroupFilter(e.target.value as 'All' | BloodGroup)}
                className="md:col-span-3 min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-bold text-[#DC2626]"
              >
                <option value="All">All Blood Groups</option>
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    Blood Group: {bg}
                  </option>
                ))}
              </select>
            ) : subTab === 'organ_donors' ? (
              <select
                aria-label="Filter organ or tissue bank category"
                value={organCategoryFilter}
                onChange={(e) => setOrganCategoryFilter(e.target.value as 'All' | OrganOrOtherCategory)}
                className="md:col-span-3 min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-medium"
              >
                <option value="All">All Organ &amp; Tissue Categories</option>
                <option value="Organ Donor Registry (NOTTO / TRANSTAN)">Organ Donor Registry</option>
                <option value="Cornea / Eye Bank">Cornea / Eye Bank</option>
                <option value="Bone Marrow & Stem Cell (HLA)">Stem Cell / Bone Marrow</option>
                <option value="Skin & Bone Tissue Bank">Skin &amp; Tissue Bank</option>
                <option value="Human Breast Milk Bank">Human Milk Bank</option>
                <option value="Whole Body Donation (Anatomical)">Whole Body Donation</option>
              </select>
            ) : (
              <button
                type="button"
                onClick={handleResetFilters}
                className="md:col-span-3 min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] hover:border-[#0F766E] text-xs font-semibold text-[#0F2429]"
              >
                Reset Directory Filters
              </button>
            )}
          </div>
        </div>
      )}

      {loadingPreview && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4" aria-busy="true" aria-label="Loading directory">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-44 rounded-2xl bg-[#F6FAFA] border border-[#DAE6E6] flex items-center justify-center text-xs text-[#4A6066]">
              Loading verified directory records…
            </div>
          ))}
        </div>
      )}

      {/* TAB 1: BLOOD BANKS DIRECTORY */}
      {!loadingPreview && subTab === 'blood_banks' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredBanks.length === 0 ? (
            <div className="md:col-span-2 bg-white border border-[#DAE6E6] rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm font-semibold text-[#0F2429]">No blood banks matched your current filters.</p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="min-h-[44px] px-5 rounded-xl bg-[#0F766E] text-white text-xs font-semibold"
              >
                Show All Blood Banks Across TN &amp; India
              </button>
            </div>
          ) : (
            filteredBanks.map((bank) => (
              <article
                key={bank.id}
                className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2 text-[11px] font-semibold">
                    <span className="text-[#DC2626]">
                      {bank.category} · {bank.regionScope}
                    </span>
                    <span className="text-[#0F766E] font-mono tabular-nums">
                      e-RaktKosh: {bank.eraktkoshCode}
                    </span>
                  </div>
                  <h2 className="font-display text-base font-bold text-[#0F2429] leading-snug">
                    {bank.name}
                  </h2>
                  <div className="text-xs text-[#4A6066] inline-flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                    <span>{bank.address} ({bank.city}, {bank.state})</span>
                  </div>
                  <div className="text-xs text-[#0F2429] font-medium tabular-nums">
                    Timings: {bank.timings}
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {bank.componentsAvailable.map((comp) => (
                      <span
                        key={comp}
                        className="rounded-md bg-[#F6FAFA] border border-[#DAE6E6] px-2 py-0.5 text-[11px] font-medium text-[#0F2429]"
                      >
                        {comp}
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-[#4A6066] rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] px-3 py-2">
                    {bank.verifiedNote}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#EEF4F4] flex flex-wrap gap-2">
                  <a
                    href={`tel:${bank.helpline.replace(/[^+\d]/g, '')}`}
                    className="min-h-[44px] px-4 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Call Desk ({bank.helpline})
                  </a>
                  {onBookEscort && (
                    <button
                      type="button"
                      onClick={() =>
                        onBookEscort(
                          bank.name,
                          `Blood bank replacement/unit pickup escort selected for ${bank.name}.`,
                        )
                      }
                      className="min-h-[44px] px-4 rounded-xl bg-[#E6F4F3] hover:bg-teal-100 text-[#0F766E] text-xs font-semibold"
                    >
                      Book Attender for Blood Desk
                    </button>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      )}

      {/* TAB 2: BLOOD VOLUNTEER DONORS */}
      {!loadingPreview && subTab === 'blood_volunteers' && (
        <div className="space-y-4">
          <div className="rounded-xl bg-[#F0FDFA] border border-teal-200 px-4 py-3 text-xs text-[#0F2429] flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>DPDP Privacy Protection:</strong> Donor mobile numbers and home addresses are never exposed publicly. Requests connect through the verified Manitha Neeyam Blood Coordinator Desk.
            </span>
            <button
              type="button"
              onClick={() => {
                setTrack('blood_donor');
                selectSubTab('online_onboarding');
              }}
              className="min-h-[40px] text-xs font-bold text-[#0F766E] hover:underline"
            >
              Register as a Blood Volunteer →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredVolunteers.length === 0 ? (
              <div className="md:col-span-2 lg:col-span-3 bg-white border border-[#DAE6E6] rounded-2xl p-8 text-center space-y-3">
                <p className="text-sm font-semibold text-[#0F2429]">
                  No registered volunteer matched {bloodGroupFilter} in this filter.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="min-h-[44px] px-5 rounded-xl bg-[#0F766E] text-white text-xs font-semibold"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              filteredVolunteers.map((vol) => (
                <article
                  key={vol.id}
                  className="bg-white border border-[#DAE6E6] rounded-2xl p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-[#0F766E]">{vol.donationMode}</div>
                        <h3 className="font-display text-base font-bold text-[#0F2429] mt-0.5">
                          {vol.displayName}
                        </h3>
                      </div>
                      <span className="min-w-[46px] min-h-[36px] px-2.5 rounded-xl bg-[#FEF2F2] border border-red-200 text-[#DC2626] font-display text-sm font-extrabold inline-flex items-center justify-center tabular-nums">
                        {vol.bloodGroup}
                      </span>
                    </div>
                    <div className="text-xs text-[#4A6066]">
                      {vol.city}, {vol.district} · <strong>{vol.state}</strong>
                    </div>
                    <div className="text-[11px] text-[#4A6066] tabular-nums">
                      Last donated: {vol.lastDonatedDaysAgo} days ago · Languages: {vol.languages.join(', ')}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-semibold">
                      <span className={vol.availableNow ? 'text-[#0F766E]' : 'text-amber-700'}>
                        {vol.availableNow ? 'Eligible & Available' : 'Cooldown active (<90 days)'}
                      </span>
                      {vol.verifiedBadge && (
                        <span className="text-[#0F766E] inline-flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          ID Checked
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onNotify?.(
                        `Coordinator ping sent via ${vol.coordinatorChannel} for ${vol.bloodGroup} (${vol.city}). Never pay cash for voluntary blood donation.`,
                      )
                    }
                    className="w-full min-h-[44px] rounded-xl bg-[#0F2429] hover:bg-[#0F766E] text-white text-xs font-semibold"
                  >
                    Request Coordinator Relay ({vol.coordinatorChannel})
                  </button>
                </article>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: ORGAN & OTHER DONORS DIRECTORY */}
      {!loadingPreview && subTab === 'organ_donors' && (
        <div className="space-y-4">
          <div className="rounded-xl bg-[#EEF2FF] border border-indigo-200 p-4 text-xs text-[#1E1B4B] space-y-1">
            <div className="font-bold">National &amp; State Legal Organ, Cornea, Stem Cell &amp; Milk Registries (Zero Commercial Trade)</div>
            <p className="text-[#3730A3] leading-relaxed">
              Under the Transplantation of Human Organs &amp; Tissues Act (THOTA), organ &amp; tissue donation is strictly non-commercial. Register only on official government portals (NOTTO / TRANSTAN / SOTTO) or accredited banks listed below.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredOrganCenters.map((center) => (
              <article
                key={center.id}
                className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-[#3730A3]">
                    {center.category} · {center.regionScope}
                  </div>
                  <h3 className="font-display text-base font-bold text-[#0F2429] leading-snug">
                    {center.centerName}
                  </h3>
                  <div className="text-xs text-[#4A6066]">
                    {center.authorityBody} · {center.city}, {center.state}
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {center.pledgeItems.map((item) => (
                      <span
                        key={item}
                        className="rounded-md bg-[#F6FAFA] border border-[#DAE6E6] px-2 py-0.5 text-[11px] font-medium text-[#0F2429]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-[#4A6066] leading-relaxed">{center.onboardingGuidance}</p>
                  <p className="text-[11px] text-[#0F766E] font-medium">{center.legalNote}</p>
                </div>

                <div className="pt-2 border-t border-[#EEF4F4] flex flex-wrap gap-2">
                  <a
                    href={sanitizeExternalUrl(center.officialUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    Official Registry Portal
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setTrack('organ_pledge');
                      selectSubTab('online_onboarding');
                    }}
                    className="min-h-[44px] px-4 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] hover:border-[#0F766E] text-xs font-semibold text-[#0F2429]"
                  >
                    Record Family Pledge Notice
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: UNIFIED ONLINE ONBOARDING (DONOR & CAREGIVING VOLUNTEER) */}
      {subTab === 'online_onboarding' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form
            onSubmit={handleSubmitOnboarding}
            className="lg:col-span-7 bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4"
          >
            <div>
              <h2 className="font-display text-lg font-bold text-[#0F2429]">
                Online Donor &amp; Caregiving Volunteer Registration
              </h2>
              <p className="text-xs text-[#4A6066] mt-0.5">
                Choose a track below. Blood Donor volunteers list privately with masked coordinator relay; Caregiving volunteers automatically sync to the Free Seva (₹0) hub.
              </p>
            </div>

            {/* Track Switcher */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {([
                ['blood_donor', 'Blood / Platelet Donor', Droplets],
                ['organ_pledge', 'Organ / Eye / Stem Pledge', Heart],
                ['caregiving_volunteer', 'Caregiving Seva Volunteer', Users],
              ] as const).map(([key, label, Icon]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setTrack(key);
                    setFormError('');
                  }}
                  className={`min-h-[48px] px-3 rounded-xl text-xs font-semibold border inline-flex items-center justify-center gap-1.5 transition-colors ${
                    track === key
                      ? 'bg-[#0F766E] text-white border-[#0F766E]'
                      : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-[#4A6066] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-[#4A6066] mb-1">Age (yrs) *</label>
                  <input
                    type="number"
                    min={18}
                    max={75}
                    value={ageInput}
                    onChange={(e) => setAgeInput(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm tabular-nums"
                  />
                </div>
                {track === 'blood_donor' ? (
                  <div>
                    <label className="block text-xs font-medium text-[#4A6066] mb-1">Weight (kg) *</label>
                    <input
                      type="number"
                      min={30}
                      max={200}
                      value={weightInput}
                      onChange={(e) => setWeightInput(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm tabular-nums"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-medium text-[#4A6066] mb-1">ID Last 4 (Opt)</label>
                    <input
                      type="text"
                      maxLength={4}
                      placeholder="1234"
                      value={govIdLast4}
                      onChange={(e) => setGovIdLast4(e.target.value.replace(/\D/g, ''))}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm font-mono tabular-nums"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A6066] mb-1">State / UT *</label>
                <select
                  value={regState}
                  onChange={(e) => setRegState(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                >
                  {INDIAN_STATES_LIST.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A6066] mb-1">District / City *</label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={districtCity}
                  onChange={(e) => setDistrictCity(e.target.value)}
                  placeholder="e.g., Chennai, Madurai, Bengaluru"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A6066] mb-1">
                  Mobile Number * (Masked in public list)
                </label>
                <input
                  type="tel"
                  required
                  maxLength={18}
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  placeholder="+91 98400 00000"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A6066] mb-1">Preferred Availability</label>
                <input
                  type="text"
                  maxLength={80}
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  placeholder="Weekends / Emergency calls / Mornings"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                />
              </div>
            </div>

            {/* Track-specific fields */}
            {track === 'blood_donor' && (
              <div className="rounded-xl bg-[#FEF2F2]/60 border border-red-200 p-4 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#991B1B] mb-1">Blood Group *</label>
                    <select
                      value={bloodGroup}
                      onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-red-200 bg-white text-sm font-bold text-[#DC2626]"
                    >
                      {BLOOD_GROUPS.map((bg) => (
                        <option key={bg} value={bg}>
                          {bg}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#991B1B] mb-1">Donation Type</label>
                    <select
                      value={donationMode}
                      onChange={(e) => setDonationMode(e.target.value as 'Whole Blood' | 'Platelet Apheresis (SDP)' | 'Whole Blood & SDP')}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-red-200 bg-white text-xs font-semibold"
                    >
                      <option value="Whole Blood & SDP">Whole Blood &amp; SDP</option>
                      <option value="Whole Blood">Whole Blood (90-day gap)</option>
                      <option value="Platelet Apheresis (SDP)">Platelet Apheresis SDP (14-day)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#991B1B] mb-1">Last Donated (Optional)</label>
                    <input
                      type="date"
                      value={lastDonatedDate}
                      onChange={(e) => setLastDonatedDate(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-red-200 bg-white text-xs tabular-nums"
                    />
                  </div>
                </div>
              </div>
            )}

            {track === 'organ_pledge' && (
              <div className="rounded-xl bg-[#EEF2FF]/70 border border-indigo-200 p-4 space-y-3">
                <div className="text-xs font-bold text-[#3730A3]">
                  Select Organs / Tissues / Stem Cell / Body Pledge Focus:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {ORGAN_PLEDGE_OPTIONS.map((item) => {
                    const checked = selectedOrgans.includes(item);
                    return (
                      <label
                        key={item}
                        className="min-h-[40px] px-3 py-1.5 rounded-lg border border-indigo-200 bg-white flex items-center gap-2 text-xs cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleOrganItem(item)}
                          className="w-4 h-4 accent-[#0F766E]"
                        />
                        <span>{item}</span>
                      </label>
                    );
                  })}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#3730A3] mb-1">
                      Next-of-Kin / Witness Full Name *
                    </label>
                    <input
                      type="text"
                      value={nextOfKinName}
                      onChange={(e) => setNextOfKinName(e.target.value)}
                      placeholder="Family witness name"
                      className="w-full min-h-[44px] px-3 rounded-xl border border-indigo-200 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#3730A3] mb-1">Relationship</label>
                    <input
                      type="text"
                      value={nextOfKinRelation}
                      onChange={(e) => setNextOfKinRelation(e.target.value)}
                      placeholder="Spouse / Parent / Sibling"
                      className="w-full min-h-[44px] px-3 rounded-xl border border-indigo-200 bg-white text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {track === 'caregiving_volunteer' && (
              <div className="rounded-xl bg-[#F0FDFA] border border-teal-200 p-4 space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[#0F766E] mb-1">
                    Role / Background (e.g., Retired Nurse, Student, Citizen)
                  </label>
                  <input
                    type="text"
                    value={roleBackground}
                    onChange={(e) => setRoleBackground(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-teal-200 bg-white text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-[#0F766E]">Free Non-Clinical Seva Skills:</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {SEVA_SKILL_OPTIONS.map((skill) => (
                      <label
                        key={skill}
                        className="min-h-[40px] px-3 py-1.5 rounded-lg border border-teal-200 bg-white flex items-center gap-2 text-xs cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={sevaSkills.includes(skill)}
                          onChange={() => toggleSevaSkill(skill)}
                          className="w-4 h-4 accent-[#0F766E]"
                        />
                        <span>{skill}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Spoken Languages */}
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-[#4A6066]">Spoken Languages</div>
              <div className="flex flex-wrap gap-2">
                {['Tamil', 'English', 'Hindi', 'Telugu', 'Malayalam', 'Kannada', 'Bengali', 'Marathi'].map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => toggleLanguage(lang)}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold border ${
                      languages.includes(lang)
                        ? 'bg-[#0F766E] text-white border-[#0F766E]'
                        : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6]'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            {/* Unticked Explicit Consent Checkboxes */}
            <div className="space-y-2 pt-2 border-t border-[#EEF4F4]">
              <label className="flex items-start gap-2.5 text-xs text-[#0F2429] cursor-pointer min-h-[44px]">
                <input
                  type="checkbox"
                  checked={eligibilityConfirmed}
                  onChange={(e) => setEligibilityConfirmed(e.target.checked)}
                  className="mt-0.5 w-5 h-5 accent-[#0F766E] shrink-0"
                />
                <span>
                  I confirm this registration is <strong>100% voluntary with zero financial payment</strong>, and if enrolling for caregiving seva, I will follow strict non-clinical safety (no injections/diagnoses; dial 108 in emergencies).
                </span>
              </label>
              <label className="flex items-start gap-2.5 text-xs text-[#0F2429] cursor-pointer min-h-[44px]">
                <input
                  type="checkbox"
                  checked={privacyConsent}
                  onChange={(e) => setPrivacyConsent(e.target.checked)}
                  className="mt-0.5 w-5 h-5 accent-[#0F766E] shrink-0"
                />
                <span>
                  I consent under DPDP rules to store my registration locally and relay my masked availability via verified Manitha Neeyam coordinators.
                </span>
              </label>
            </div>

            {formError && (
              <p role="alert" className="rounded-xl bg-[#FEF2F2] border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-[#DC2626]">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="w-full sm:w-auto min-h-[46px] px-6 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              Complete Online Registration
            </button>
          </form>

          {/* Right Column: Confirmation Card & Local Registered Pool */}
          <div className="lg:col-span-5 space-y-4">
            {lastCreatedRecord && (
              <div className="rounded-2xl bg-[#F0FDFA] border-2 border-[#0F766E] p-5 space-y-2.5">
                <div className="text-xs font-bold text-[#0F766E] inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Registration Saved ({lastCreatedRecord.id})
                </div>
                <h3 className="font-display text-base font-extrabold text-[#0F2429]">
                  {lastCreatedRecord.fullName} · {lastCreatedRecord.districtCity}, {lastCreatedRecord.state}
                </h3>
                <p className="text-xs text-[#4A6066]">
                  Track: <strong>{lastCreatedRecord.track.replace('_', ' ')}</strong>
                  {lastCreatedRecord.bloodGroup ? ` · Blood Group ${lastCreatedRecord.bloodGroup}` : ''}
                  {lastCreatedRecord.nextOfKinName ? ` · Witness: ${lastCreatedRecord.nextOfKinName}` : ''}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveQrReg(lastCreatedRecord)}
                    className="min-h-[40px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <QrCode className="w-4 h-4" />
                    Show Donor Pledge QR
                  </button>
                  {lastCreatedRecord.track === 'organ_pledge' && (
                    <a
                      href="https://notto.mohfw.gov.in/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[40px] px-4 rounded-xl bg-[#0F2429] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      Generate Official Govt Form-7 on NOTTO
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            )}

            <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-[#0F2429]">
                  Your Browser Registrations ({registrations.length})
                </h3>
                <span className="text-[11px] font-semibold text-[#0F766E]">DPDP Masked</span>
              </div>
              {registrations.length === 0 ? (
                <p className="text-xs text-[#4A6066] py-6 text-center">
                  No online donor or caregiving registrations saved yet on this device. Complete the form on the left to add yours.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                  {registrations.map((reg) => (
                    <div
                      key={reg.id}
                      className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 font-bold text-[#0F2429]">
                        <span>{reg.fullName}</span>
                        <span className="text-[11px] text-[#0F766E] capitalize">
                          {reg.track.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="text-[#4A6066]">
                        {reg.districtCity}, {reg.state} · {reg.maskedContact}
                      </div>
                      {reg.bloodGroup && (
                        <div className="text-[#DC2626] font-bold">
                          Group: {reg.bloodGroup} ({reg.donationMode})
                        </div>
                      )}
                      {reg.organPledgeItems && reg.organPledgeItems.length > 0 && (
                        <div className="text-[#3730A3]">
                          Pledge: {reg.organPledgeItems.slice(0, 3).join(', ')}
                          {reg.organPledgeItems.length > 3 ? ` +${reg.organPledgeItems.length - 3}` : ''}
                        </div>
                      )}
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => setActiveQrReg(reg)}
                          className="min-h-[40px] px-3 rounded-lg border border-[#0F766E] bg-white hover:bg-[#E6F4F3] text-[#0F766E] text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          Pledge QR Card
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 space-y-2 text-xs text-[#4A6066]">
              <div className="font-bold text-[#0F2429] inline-flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-[#0F766E]" />
                Quick Medical Eligibility Facts
              </div>
              <ul className="list-disc pl-4 space-y-1">
                <li><strong>Whole Blood:</strong> 18–65 yrs, ≥45 kg, Hb ≥12.5 g/dL, 90-day minimum interval.</li>
                <li><strong>SDP Platelets:</strong> Wait 14 days between donations; crucial for Dengue &amp; oncology.</li>
                <li><strong>Cornea Pledge:</strong> Diabetics &amp; spectacle users can donate eyes safely after passing.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {activeQrReg && (
        <QrPassModal
          open={Boolean(activeQrReg)}
          onClose={() => setActiveQrReg(null)}
          title={`Donor & Seva Pledge · ${activeQrReg.fullName}`}
          subtitle={`${activeQrReg.districtCity}, ${activeQrReg.state}`}
          badgeText="Voluntary Pledge QR Card"
          filenameSlug={`manitha-pledge-${activeQrReg.id}`}
          payload={{
            kind: 'donor',
            donorId: activeQrReg.id,
            name: activeQrReg.fullName,
            bloodOrOrgan:
              activeQrReg.bloodGroup ||
              activeQrReg.organPledgeItems?.slice(0, 2).join(', ') ||
              activeQrReg.sevaSkills?.[0] ||
              'Community Seva',
            city: `${activeQrReg.districtCity}, ${activeQrReg.state}`,
            registryType: activeQrReg.track.replace('_', ' '),
            emergencyLine: activeQrReg.maskedContact,
          }}
          onNotify={onNotify}
        />
      )}
    </div>
  );
}
