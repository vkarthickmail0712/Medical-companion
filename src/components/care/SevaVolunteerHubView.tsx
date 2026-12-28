import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Download,
  Droplets,
  FileText,
  HandHeart,
  Heart,
  MapPin,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { USER_GUIDE_PDF_FILENAME, USER_GUIDE_PDF_URL } from '../shared/AppFlowchartsSection';
import {
  SEEDED_SEVA_VOLUNTEERS,
  SEVA_SKILL_OPTIONS,
  type SevaVolunteerProfile,
} from '../../data/sevaVolunteers';

const VOLUNTEER_STORAGE_KEY = 'manitha_neeyam_seva_volunteers_v1';

interface SevaVolunteerHubViewProps {
  onRequestFreeSeva: (volunteer?: SevaVolunteerProfile) => void;
  onOpenDonorOnboarding?: () => void;
  onNotify?: (msg: string, tone?: 'ok' | 'alert') => void;
}

export function SevaVolunteerHubView({
  onRequestFreeSeva,
  onOpenDonorOnboarding,
  onNotify,
}: SevaVolunteerHubViewProps) {
  const [communityVolunteers, setCommunityVolunteers] = useState<SevaVolunteerProfile[]>(() => {
    try {
      const raw = localStorage.getItem(VOLUNTEER_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SevaVolunteerProfile[]) : [];
    } catch {
      return [];
    }
  });

  const [query, setQuery] = useState('');
  const [langFilter, setLangFilter] = useState<'All' | 'Tamil' | 'English' | 'Hindi'>('All');
  const [flowMode, setFlowMode] = useState<'family' | 'volunteer'>('family');
  const [showSignup, setShowSignup] = useState(false);

  // Signup form state
  const [volName, setVolName] = useState('');
  const [volRole, setVolRole] = useState('');
  const [volArea, setVolArea] = useState('');
  const [volAvailability, setVolAvailability] = useState('');
  const [volLanguages, setVolLanguages] = useState<string[]>(['Tamil', 'English']);
  const [volSkills, setVolSkills] = useState<string[]>([SEVA_SKILL_OPTIONS[0]]);
  const [volMotivation, setVolMotivation] = useState('');

  const allVolunteers = useMemo(
    () => [...communityVolunteers, ...SEEDED_SEVA_VOLUNTEERS],
    [communityVolunteers],
  );

  const filteredVolunteers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allVolunteers.filter((v) => {
      if (langFilter !== 'All' && !v.languages.some((l) => l.toLowerCase() === langFilter.toLowerCase())) {
        return false;
      }
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.area.toLowerCase().includes(q) ||
        v.roleBackground.toLowerCase().includes(q) ||
        v.sevaSkills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [allVolunteers, query, langFilter]);

  const toggleLanguage = (lang: string) => {
    setVolLanguages((prev) =>
      prev.includes(lang) ? (prev.length > 1 ? prev.filter((l) => l !== lang) : prev) : [...prev, lang],
    );
  };

  const toggleSkill = (skill: string) => {
    setVolSkills((prev) =>
      prev.includes(skill) ? (prev.length > 1 ? prev.filter((s) => s !== skill) : prev) : [...prev, skill],
    );
  };

  const handleJoinVolunteer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!volName.trim() || !volArea.trim()) {
      onNotify?.('Please enter your name and Chennai area to register as a Free Seva Volunteer.', 'alert');
      return;
    }
    const newVol: SevaVolunteerProfile = {
      id: `sv-u-${Date.now()}`,
      name: volName.trim().slice(0, 80),
      roleBackground: volRole.trim().slice(0, 90) || 'Community Seva Volunteer',
      area: volArea.trim().slice(0, 80),
      languages: volLanguages,
      availability: volAvailability.trim().slice(0, 80) || 'Flexible hours',
      sevaSkills: volSkills,
      motivation:
        volMotivation.trim().slice(0, 220) ||
        'Offering compassionate, zero-cost hospital guidance for families in need.',
      isCommunityJoined: true,
    };
    const next = [newVol, ...communityVolunteers];
    setCommunityVolunteers(next);
    try {
      localStorage.setItem(VOLUNTEER_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    setVolName('');
    setVolRole('');
    setVolArea('');
    setVolAvailability('');
    setVolMotivation('');
    setShowSignup(false);
    onNotify?.(`Thank you, ${newVol.name}! Your Free Seva Volunteer profile is now listed.`);
  };

  const handleRemoveVolunteer = (id: string, name: string) => {
    const next = communityVolunteers.filter((v) => v.id !== id);
    setCommunityVolunteers(next);
    try {
      localStorage.setItem(VOLUNTEER_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    onNotify?.(`Removed ${name} from your local volunteer list.`);
  };

  return (
    <div className="space-y-5">
      {/* Warm Mission Hero */}
      <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1.5">
              <HandHeart className="w-4 h-4" />
              100% Free Seva Care · Zero Cost Guarantee (₹0)
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2429]">
              Cannot Afford Support? Get a Free Seva Volunteer (100% Fee Waived)
            </h2>
            <p className="text-xs sm:text-sm text-[#4A6066] leading-relaxed">
              No family should face a hospital queue alone due to money. Enable <strong>100% Free Seva Care (₹0)</strong> to connect with kind-hearted volunteers—teachers, students, retired nurses, and citizens with genuine seva spirit—who offer free non-clinical guidance and companionship.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onRequestFreeSeva()}
              className="min-h-[44px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Heart className="w-3.5 h-3.5" />
              Request Free Support (₹0)
            </button>
            <button
              type="button"
              onClick={() => setShowSignup((v) => !v)}
              className="min-h-[44px] px-4 rounded-xl bg-[#F6FAFA] hover:bg-[#E6F4F3] border border-[#DAE6E6] text-[#0F2429] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <UserPlus className="w-3.5 h-3.5 text-[#0F766E]" />
              {showSignup ? 'Hide Volunteer Form' : 'Join as Seva Volunteer'}
            </button>
            {onOpenDonorOnboarding && (
              <button
                type="button"
                onClick={onOpenDonorOnboarding}
                className="min-h-[44px] px-4 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-900 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Droplets className="w-3.5 h-3.5 text-red-700" />
                Blood &amp; Organ Donor Hub
              </button>
            )}
            <a
              href={USER_GUIDE_PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-3.5 rounded-xl bg-[#0F2429] hover:bg-[#0F766E] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" />
              Guide PDF
            </a>
            <a
              href={USER_GUIDE_PDF_URL}
              download={USER_GUIDE_PDF_FILENAME}
              aria-label="Download Volunteer and App Guide PDF"
              title="Download PDF Guide"
              className="min-h-[44px] min-w-[44px] rounded-xl bg-[#F6FAFA] hover:bg-[#E6F4F3] border border-[#DAE6E6] text-[#0F766E] inline-flex items-center justify-center"
            >
              <Download className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Visual 4-Step Flowchart Inside Volunteer Module */}
        <div className="rounded-xl bg-[#F6FAFA] border border-[#DAE6E6] p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#0F2429]">
              How the Volunteer Module Works (Flowchart)
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setFlowMode('family')}
                className={`min-h-[40px] px-3.5 rounded-xl text-[11px] font-semibold border transition-colors ${
                  flowMode === 'family'
                    ? 'bg-[#0F766E] text-white border-[#0F766E]'
                    : 'bg-white text-[#4A6066] border-[#DAE6E6]'
                }`}
              >
                For Families (₹0 Help)
              </button>
              <button
                type="button"
                onClick={() => setFlowMode('volunteer')}
                className={`min-h-[40px] px-3.5 rounded-xl text-[11px] font-semibold border transition-colors ${
                  flowMode === 'volunteer'
                    ? 'bg-[#0F2429] text-white border-[#0F2429]'
                    : 'bg-white text-[#4A6066] border-[#DAE6E6]'
                }`}
              >
                For Volunteers (Join)
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-11 gap-1.5 items-stretch">
            {(flowMode === 'family'
              ? [
                  ['STEP 1', 'Pick Volunteer', 'Filter by area or language'],
                  ['STEP 2', 'Tap Request ₹0', 'Free Seva Waiver applied'],
                  ['STEP 3', 'Confirm Start OTP', 'Safe arrival check-in'],
                  ['STEP 4', 'Desk & Queue Aid', 'Share feedback after visit'],
                ]
              : [
                  ['JOIN 1', 'Click Join Form', 'Open zero-fee signup'],
                  ['JOIN 2', 'Add Locality & Hours', 'Weekdays or weekends'],
                  ['JOIN 3', 'Pick Seva Skills', 'OPD, forms, wheelchair'],
                  ['JOIN 4', 'Serve Safely', 'Non-clinical · call 108 in ER'],
                ]
            ).map(([tag, title, sub], idx) => (
              <div key={tag} className="contents">
                <div className="lg:col-span-2 rounded-lg bg-white border border-[#DAE6E6] px-3 py-2.5">
                  <div className="text-[11px] font-extrabold text-[#0F766E] tracking-wider">{tag}</div>
                  <div className="text-xs font-bold text-[#0F2429] mt-0.5">{title}</div>
                  <div className="text-[11px] text-[#4A6066]">{sub}</div>
                </div>
                {idx < 3 && (
                  <div aria-hidden="true" className="lg:col-span-1 flex items-center justify-center text-[#0F766E]">
                    <ArrowRight className="hidden lg:block w-4 h-4" />
                    <ArrowDown className="lg:hidden w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Search & Language Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-[#EEF4F4]">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter volunteers by language">
            {(['All', 'Tamil', 'English', 'Hindi'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLangFilter(lang)}
                className={`min-h-[44px] px-3.5 rounded-lg text-xs font-semibold transition-colors ${
                  langFilter === lang
                    ? 'bg-[#0F2429] text-white'
                    : 'bg-[#F6FAFA] text-[#4A6066] border border-[#DAE6E6] hover:border-[#0F766E]'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#4A6066] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              aria-label="Search volunteer by area, skill, or name"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search area, skill or name…"
              className="w-full min-h-[44px] pl-8 pr-3 rounded-lg border border-[#DAE6E6] bg-[#F6FAFA] text-xs text-[#0F2429]"
            />
          </div>
        </div>
      </section>

      {/* Join as Free Seva Volunteer Form */}
      {showSignup && (
        <form
          onSubmit={handleJoinVolunteer}
          className="bg-[#F0FDFA] border border-teal-200 rounded-2xl p-4 sm:p-6 space-y-4"
        >
          <div>
            <h3 className="font-display text-base font-bold text-[#0F2429]">
              Register as a Free Seva Volunteer (Zero-Fee Service)
            </h3>
            <p className="text-xs text-[#4A6066] mt-0.5">
              Anyone with genuine seva spirit can join to help families navigate hospital desks, read forms, or offer calm companionship.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              required
              aria-label="Volunteer full name"
              value={volName}
              onChange={(e) => setVolName(e.target.value)}
              placeholder="Full name *"
              className="min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-white text-xs text-[#0F2429]"
            />
            <input
              type="text"
              aria-label="Volunteer background"
              value={volRole}
              onChange={(e) => setVolRole(e.target.value)}
              placeholder="Background (e.g. Student, Retired)"
              className="min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-white text-xs text-[#0F2429]"
            />
            <input
              type="text"
              required
              aria-label="City or locality"
              value={volArea}
              onChange={(e) => setVolArea(e.target.value)}
              placeholder="City / Area (e.g. Adyar) *"
              className="min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-white text-xs text-[#0F2429]"
            />
            <input
              type="text"
              aria-label="Availability schedule"
              value={volAvailability}
              onChange={(e) => setVolAvailability(e.target.value)}
              placeholder="Availability (e.g. Weekends)"
              className="min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-white text-xs text-[#0F2429]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-[#0F2429]">Languages Spoken</div>
              <div className="flex flex-wrap gap-2">
                {['Tamil', 'English', 'Hindi', 'Telugu', 'Malayalam'].map((lang) => {
                  const active = volLanguages.includes(lang);
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => toggleLanguage(lang)}
                      className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold border transition-colors ${
                        active
                          ? 'bg-[#0F766E] border-[#0F766E] text-white'
                          : 'bg-white border-[#DAE6E6] text-[#4A6066]'
                      }`}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-[#0F2429]">How You Wish to Serve</div>
              <div className="flex flex-wrap gap-1.5">
                {SEVA_SKILL_OPTIONS.map((skill) => {
                  const active = volSkills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className={`min-h-[40px] px-3 rounded-xl text-[11px] font-medium border transition-colors ${
                        active
                          ? 'bg-[#0F2429] border-[#0F2429] text-white'
                          : 'bg-white border-[#DAE6E6] text-[#4A6066]'
                      }`}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <textarea
            rows={2}
            value={volMotivation}
            onChange={(e) => setVolMotivation(e.target.value)}
            placeholder="Short note on your seva spirit or who you would like to help…"
            className="w-full p-3 rounded-xl border border-[#DAE6E6] bg-white text-xs text-[#0F2429] resize-none"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowSignup(false)}
              className="min-h-[40px] px-4 rounded-xl border border-[#DAE6E6] bg-white text-xs font-semibold text-[#4A6066]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[40px] px-5 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Save Volunteer Profile (Free)
            </button>
          </div>
        </form>
      )}

      {/* Free Seva Volunteers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredVolunteers.map((v) => (
          <article
            key={v.id}
            className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3.5"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold text-[#0F2429]">{v.name}</h3>
                  <div className="text-[11px] text-[#4A6066]">{v.roleBackground}</div>
                </div>
                <span className="font-display text-sm font-extrabold text-[#0F766E] shrink-0 tabular-nums">
                  ₹0 Free
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#4A6066]">
                <span className="inline-flex items-center gap-1 text-[#0F2429] font-medium">
                  <MapPin className="w-3 h-3 text-[#0F766E]" />
                  {v.area}
                </span>
                <span aria-hidden="true">·</span>
                <span>{v.languages.join(', ')}</span>
              </div>

              <div className="text-[11px] text-[#0F766E] font-medium">{v.availability}</div>

              <p className="text-xs text-[#4A6066] leading-relaxed">{v.motivation}</p>

              <div className="text-[11px] text-[#0F2429] pt-1 border-t border-[#EEF4F4]">
                <span className="font-semibold text-[#4A6066]">Helps with: </span>
                {v.sevaSkills.join(' · ')}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onRequestFreeSeva(v)}
                className="min-h-[44px] flex-1 rounded-xl bg-[#F0FDFA] hover:bg-[#0F766E] text-[#0F766E] hover:text-white border border-teal-200 hover:border-[#0F766E] text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <HandHeart className="w-3.5 h-3.5" />
                Request {v.name.split(' ')[0]} · ₹0 Free
              </button>
              {v.isCommunityJoined && (
                <button
                  type="button"
                  onClick={() => handleRemoveVolunteer(v.id, v.name)}
                  aria-label={`Remove ${v.name}`}
                  title="Remove local signup"
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-red-200 bg-[#FEF2F2] hover:bg-red-100 text-[#DC2626] inline-flex items-center justify-center shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </article>
        ))}
        {filteredVolunteers.length === 0 && (
          <div className="col-span-full bg-white border border-[#DAE6E6] rounded-2xl p-8 text-center text-xs text-[#4A6066]">
            No volunteers matched your search. Clear the filter or click &ldquo;Join as Seva Volunteer&rdquo; to add the first volunteer in this area.
          </div>
        )}
      </div>

      {/* Honest Scope & Safety Disclaimer */}
      <div className="bg-[#EEF4F4]/70 rounded-xl px-4 py-3 text-[11px] text-[#4A6066] flex items-start gap-2 leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
        <span>
          <strong>Community Seva Notice:</strong> Pre-listed volunteer profiles are sample illustrative entries showing how free community seva matching works; community signups are saved locally on this device. Seva volunteers offer compassionate, <strong>non-clinical</strong> guidance only—for medical emergencies always call <strong>108 / 112</strong>.
        </span>
      </div>
    </div>
  );
}
