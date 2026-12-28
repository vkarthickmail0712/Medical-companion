import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  Cpu,
  ExternalLink,
  FileText,
  FlaskConical,
  Globe,
  GraduationCap,
  MapPin,
  PlayCircle,
  ScrollText,
  Search,
  ShieldCheck,
  Stethoscope,
  Video,
} from 'lucide-react';
import {
  MEDICAL_TEXTBOOKS,
  MEDICAL_YOUTUBE_CHANNELS,
  ONLINE_REFERENCE_PORTALS,
  PHD_THESIS_ARCHIVE,
  REGIONAL_RESEARCH_BENCHMARKS,
  THESIS_ROADMAP_STEPS,
  type AcademicLevel,
  type MedicalSubject,
  type PhdThesisEntry,
  type ResearchScope,
} from '../../data/medicalLibrary';
import { WorkflowStepper } from '../shared/WorkflowStepper';
import { BodyTestsDecoderView } from './BodyTestsDecoderView';
import { ClinicalInferenceView } from './ClinicalInferenceView';
import { MedicalDevicesPhysicsView } from './MedicalDevicesPhysicsView';
import { sanitizeExternalUrl } from '../../lib/recoveryEngine';
import { useLanguage } from '../../i18n/LanguageContext';

const BOOKMARKS_KEY = 'manithaneeyam_student_library_bookmarks_v1';

type LibraryTab = 'books' | 'online' | 'youtube' | 'theses' | 'regional' | 'lab_decoder' | 'devices' | 'clinical_inference';

const ACADEMIC_LEVELS: AcademicLevel[] = ['All', 'MBBS', 'MD/MS', 'Super-Specialty', 'PhD / Research'];

const SUBJECT_OPTIONS: MedicalSubject[] = [
  'All',
  'Anatomy & Neuro',
  'Physiology & Biochem',
  'Pathology',
  'Pharmacology',
  'Microbiology & ID',
  'Community Medicine',
  'Internal Medicine',
  'Surgery & Ortho',
  'Pediatrics',
  'OBG',
  'Psychiatry',
  'Critical Care & EM',
  'Biostatistics & Research',
];

const DEGREE_TRACKS: Array<'All' | PhdThesisEntry['degreeTrack']> = [
  'All',
  'PhD Medical Sciences',
  'PhD Public Health & Epidemiology',
  'PhD Translational & Digital Health',
  'MD / DM Dissertation',
];

interface MedicalLibraryViewProps {
  onNotify?: (msg: string, tone?: 'ok' | 'alert') => void;
}

export function MedicalLibraryView({ onNotify }: MedicalLibraryViewProps) {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<LibraryTab>('books');
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<AcademicLevel>('All');
  const [subjectFilter, setSubjectFilter] = useState<MedicalSubject>('All');
  const [degreeFilter, setDegreeFilter] = useState<'All' | PhdThesisEntry['degreeTrack']>('All');
  const [portalCategory, setPortalCategory] = useState<string>('All');
  const [youtubePhase, setYoutubePhase] = useState<string>('All');
  const [scopeFilter, setScopeFilter] = useState<'All' | ResearchScope>('All');
  const [onlySaved, setOnlySaved] = useState(false);

  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(BOOKMARKS_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore storage errors
    }
  }, [bookmarks]);

  const toggleBookmark = (id: string, title: string) => {
    setBookmarks((prev) => {
      const next = { ...prev };
      if (next[id]) {
        delete next[id];
        onNotify?.(`Removed "${title}" from My Study List.`);
      } else {
        next[id] = true;
        onNotify?.(`Saved "${title}" to My Study List.`);
      }
      return next;
    });
  };

  const savedCount = Object.keys(bookmarks).length;

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MEDICAL_TEXTBOOKS.filter((b) => {
      if (onlySaved && !bookmarks[b.id]) return false;
      if (levelFilter !== 'All' && b.level !== levelFilter) return false;
      if (subjectFilter !== 'All' && b.subject !== subjectFilter) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.authors.toLowerCase().includes(q) ||
        b.subject.toLowerCase().includes(q) ||
        b.whyProfessorRecommends.toLowerCase().includes(q) ||
        b.keyChapters.some((ch) => ch.toLowerCase().includes(q))
      );
    });
  }, [search, levelFilter, subjectFilter, onlySaved, bookmarks]);

  const portalCategories = useMemo(
    () => ['All', ...Array.from(new Set(ONLINE_REFERENCE_PORTALS.map((p) => p.category)))],
    [],
  );

  const filteredPortals = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ONLINE_REFERENCE_PORTALS.filter((p) => {
      if (onlySaved && !bookmarks[p.id]) return false;
      if (portalCategory !== 'All' && p.category !== portalCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.bestFor.toLowerCase().includes(q)
      );
    });
  }, [search, portalCategory, onlySaved, bookmarks]);

  const youtubePhases = useMemo(
    () => ['All', ...Array.from(new Set(MEDICAL_YOUTUBE_CHANNELS.map((c) => c.phase)))],
    [],
  );

  const filteredYoutube = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MEDICAL_YOUTUBE_CHANNELS.filter((c) => {
      if (onlySaved && !bookmarks[c.id]) return false;
      if (youtubePhase !== 'All' && c.phase !== youtubePhase) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.focus.toLowerCase().includes(q) ||
        c.recommendedTopic.toLowerCase().includes(q)
      );
    });
  }, [search, youtubePhase, onlySaved, bookmarks]);

  const filteredTheses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PHD_THESIS_ARCHIVE.filter((t) => {
      if (onlySaved && !bookmarks[t.id]) return false;
      if (degreeFilter !== 'All' && t.degreeTrack !== degreeFilter) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.researchDomain.toLowerCase().includes(q) ||
        t.abstractSummary.toLowerCase().includes(q) ||
        t.institutionAnchor.toLowerCase().includes(q) ||
        t.keywords.some((kw) => kw.toLowerCase().includes(q))
      );
    });
  }, [search, degreeFilter, onlySaved, bookmarks]);

  const filteredRegional = useMemo(() => {
    const q = search.trim().toLowerCase();
    return REGIONAL_RESEARCH_BENCHMARKS.filter((r) => {
      if (onlySaved && !bookmarks[r.id]) return false;
      if (scopeFilter !== 'All' && r.scope !== scopeFilter) return false;
      if (!q) return true;
      return (
        r.regionName.toLowerCase().includes(q) ||
        r.flagshipInstitutions.some((inst) => inst.toLowerCase().includes(q)) ||
        r.topResearchStrengths.some((st) => st.toLowerCase().includes(q)) ||
        r.recommendedStudyFocus.toLowerCase().includes(q)
      );
    });
  }, [search, scopeFilter, onlySaved, bookmarks]);

  const activeStepNumber =
    activeTab === 'books'
      ? 1
      : activeTab === 'online'
        ? 2
        : activeTab === 'youtube'
          ? 3
          : activeTab === 'theses'
            ? 4
            : activeTab === 'regional'
              ? 5
              : activeTab === 'lab_decoder'
                ? 6
                : activeTab === 'devices'
                  ? 7
                  : 8;

  return (
    <div className="space-y-5">
      <WorkflowStepper
        title="Student & Scholar Medical Library · Curated by MD Teaching Faculty"
        activeStepNumber={activeStepNumber}
        steps={[
          { id: 'ml1', step: 1, label: 'Core Textbooks', hint: `${MEDICAL_TEXTBOOKS.length} standard books`, onClick: () => setActiveTab('books') },
          { id: 'ml2', step: 2, label: 'Online References', hint: `${ONLINE_REFERENCE_PORTALS.length} open portals`, onClick: () => setActiveTab('online') },
          { id: 'ml3', step: 3, label: 'YouTube Lectures', hint: `${MEDICAL_YOUTUBE_CHANNELS.length} channels`, onClick: () => setActiveTab('youtube') },
          { id: 'ml4', step: 4, label: 'PhD Thesis Archive', hint: `${PHD_THESIS_ARCHIVE.length} blueprints`, onClick: () => setActiveTab('theses') },
          { id: 'ml5', step: 5, label: 'Global / India / State', hint: `${REGIONAL_RESEARCH_BENCHMARKS.length} hubs`, onClick: () => setActiveTab('regional') },
          { id: 'ml6', step: 6, label: 'Body Tests & Labs', hint: 'Decode reports', onClick: () => setActiveTab('lab_decoder') },
          { id: 'ml7', step: 7, label: 'Devices & Physics', hint: 'Science & buy links', onClick: () => setActiveTab('devices') },
          { id: 'ml8', step: 8, label: t('lib_tab_clinical'), hint: t('lib_tab_clinical_hint'), onClick: () => setActiveTab('clinical_inference') },
        ]}
      />

      {/* Professor's Welcome Hero */}
      <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <div className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4" />
              MD / Teaching Professor&apos;s Curated Academic Desk
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2429]">
              Medical Books, Online References, YouTube Lectures &amp; PhD Thesis Library
            </h2>
            <p className="text-xs sm:text-sm text-[#4A6066] leading-relaxed">
              Structured reading path from <strong>1st-year MBBS</strong> through <strong>MD/MS, DM/MCh, and PhD doctoral defense</strong> — pairing gold-standard textbooks with open-access references (PubMed, StatPearls, Shodhganga, ICMR, WHO IRIS), verified teaching YouTube channels, and complete research thesis blueprints.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOnlySaved((v) => !v)}
            className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 border shrink-0 self-start transition-colors ${
              onlySaved
                ? 'bg-[#0F2429] text-white border-[#0F2429]'
                : 'bg-[#F6FAFA] text-[#0F2429] border-[#DAE6E6] hover:border-[#0F766E]'
            }`}
          >
            <BookmarkCheck className="w-4 h-4 text-[#0F766E]" />
            My Study List ({savedCount})
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3.5">
            <div className="text-[11px] font-medium text-[#4A6066]">Core Textbooks</div>
            <div className="font-display text-xl font-extrabold text-[#0F2429] tabular-nums mt-0.5">
              {MEDICAL_TEXTBOOKS.length}
            </div>
            <div className="text-[10px] text-[#0F766E] font-medium">MBBS · MD/MS · PhD</div>
          </div>
          <div className="rounded-xl bg-[#F0FDFA] border border-teal-100 p-3.5">
            <div className="text-[11px] font-medium text-[#0F766E]">Online Reference Portals</div>
            <div className="font-display text-xl font-extrabold text-[#0F2429] tabular-nums mt-0.5">
              {ONLINE_REFERENCE_PORTALS.length}
            </div>
            <div className="text-[10px] text-[#0F766E] font-medium">Open-access &amp; Govt</div>
          </div>
          <div className="rounded-xl bg-[#FEF2F2]/70 border border-red-200 p-3.5">
            <div className="text-[11px] font-medium text-[#991B1B]">YouTube Teaching Channels</div>
            <div className="font-display text-xl font-extrabold text-[#DC2626] tabular-nums mt-0.5">
              {MEDICAL_YOUTUBE_CHANNELS.length}
            </div>
            <div className="text-[10px] text-[#991B1B] font-medium">Verified lectures &amp; stats</div>
          </div>
          <div className="rounded-xl bg-[#EEF2FF] border border-indigo-200 p-3.5">
            <div className="text-[11px] font-medium text-[#3730A3]">PhD Thesis Blueprints</div>
            <div className="font-display text-xl font-extrabold text-[#312E81] tabular-nums mt-0.5">
              {PHD_THESIS_ARCHIVE.length}
            </div>
            <div className="text-[10px] text-[#3730A3] font-medium">With Shodhganga &amp; OATD</div>
          </div>
        </div>
      </section>

      {/* Primary Library Section Tabs + Global Search */}
      <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 space-y-3">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {([
            ['books', 'Books & Core References', BookOpen],
            ['online', 'Online Reference Portals', Globe],
            ['youtube', 'YouTube Video Lectures', Video],
            ['theses', 'PhD Theses & Research Guide', ScrollText],
            ['regional', 'Global, India & State Analysis', MapPin],
            ['lab_decoder', 'Body Tests & Lab Decoder', FlaskConical],
            ['devices', 'Medical Devices & Physics', Cpu],
            ['clinical_inference', t('lib_tab_clinical'), Stethoscope],
          ] as const).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border transition-colors ${
                activeTab === key
                  ? 'bg-[#0F766E] text-white border-[#0F766E]'
                  : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {activeTab !== 'lab_decoder' && activeTab !== 'devices' && activeTab !== 'clinical_inference' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div className={`relative ${activeTab === 'books' ? 'md:col-span-5' : 'md:col-span-7'}`}>
            <Search className="w-4 h-4 text-[#4A6066] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                activeTab === 'books'
                  ? 'Search textbook, author, chapter, or subject...'
                  : activeTab === 'online'
                    ? 'Search PubMed, StatPearls, Shodhganga, ECG...'
                    : activeTab === 'youtube'
                      ? 'Search channel, Ninja Nerd, biostatistics, ICU...'
                      : 'Search PhD thesis topic, dengue, AI, AMR, PM-JAY...'
              }
              className="w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
            />
          </div>

          {activeTab === 'books' && (
            <>
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value as AcademicLevel)}
                className="md:col-span-3 min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
              >
                {ACADEMIC_LEVELS.map((lv) => (
                  <option key={lv} value={lv}>
                    {lv === 'All' ? 'All Levels (MBBS–PhD)' : lv}
                  </option>
                ))}
              </select>
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value as MedicalSubject)}
                className="md:col-span-4 min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
              >
                {SUBJECT_OPTIONS.map((sb) => (
                  <option key={sb} value={sb}>
                    {sb === 'All' ? 'All Medical Subjects' : sb}
                  </option>
                ))}
              </select>
            </>
          )}

          {activeTab === 'online' && (
            <select
              value={portalCategory}
              onChange={(e) => setPortalCategory(e.target.value)}
              className="md:col-span-5 min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
            >
              {portalCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Reference Categories' : cat}
                </option>
              ))}
            </select>
          )}

          {activeTab === 'youtube' && (
            <select
              value={youtubePhase}
              onChange={(e) => setYoutubePhase(e.target.value)}
              className="md:col-span-5 min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
            >
              {youtubePhases.map((ph) => (
                <option key={ph} value={ph}>
                  {ph === 'All' ? 'All Teaching Phases' : ph}
                </option>
              ))}
            </select>
          )}

          {activeTab === 'theses' && (
            <select
              value={degreeFilter}
              onChange={(e) => setDegreeFilter(e.target.value as 'All' | PhdThesisEntry['degreeTrack'])}
              className="md:col-span-5 min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
            >
              {DEGREE_TRACKS.map((dt) => (
                <option key={dt} value={dt}>
                  {dt === 'All' ? 'All Doctoral & PG Tracks' : dt}
                </option>
              ))}
            </select>
          )}

          {activeTab === 'regional' && (
            <select
              value={scopeFilter}
              onChange={(e) => setScopeFilter(e.target.value as 'All' | ResearchScope)}
              className="md:col-span-5 min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
            >
              <option value="All">All Scopes (Global, India &amp; State-Wise)</option>
              <option value="Global">Global Benchmarks (US / UK / WHO)</option>
              <option value="India National">India National Apex Institutes</option>
              <option value="State-Wise">Indian State-Wise Hubs (TN &amp; States)</option>
            </select>
          )}
          </div>
        )}
      </div>

      {/* TAB 1: STANDARD TEXTBOOKS & REFERENCES */}
      {activeTab === 'books' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredBooks.length === 0 ? (
            <div className="md:col-span-2 bg-white border border-[#DAE6E6] rounded-2xl p-8 text-center text-xs text-[#4A6066]">
              No textbooks matched your filter. Try clearing the search or toggling off &quot;My Study List&quot;.
            </div>
          ) : (
            filteredBooks.map((book) => {
              const saved = Boolean(bookmarks[book.id]);
              return (
                <article
                  key={book.id}
                  className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-[#0F766E]">
                          {book.subject} · {book.level}
                        </div>
                        <h3 className="font-display text-base font-bold text-[#0F2429] leading-snug mt-0.5">
                          {book.title}
                        </h3>
                        <div className="text-[11px] text-[#4A6066] mt-0.5">
                          {book.authors} · <span className="italic">{book.editionNote}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(book.id, book.title)}
                        aria-label={saved ? 'Remove from study list' : 'Save to study list'}
                        className="min-w-[38px] min-h-[38px] rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] inline-flex items-center justify-center shrink-0 hover:border-[#0F766E]"
                      >
                        {saved ? (
                          <BookmarkCheck className="w-4 h-4 text-[#0F766E]" />
                        ) : (
                          <Bookmark className="w-4 h-4 text-[#4A6066]" />
                        )}
                      </button>
                    </div>

                    <div className="text-[11px] font-semibold text-[#B45309]">
                      Exam / Curriculum Relevance: {book.examRelevance}
                    </div>

                    <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3 text-xs text-[#0F2429]/90 leading-relaxed">
                      <strong className="text-[#0F2429]">Professor&apos;s Note:</strong> {book.whyProfessorRecommends}
                    </div>

                    <div className="space-y-1">
                      <div className="text-[11px] font-bold text-[#0F2429]">High-Yield Chapters to Master</div>
                      <ul className="list-disc pl-4 text-[11px] text-[#4A6066] grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-0.5">
                        {book.keyChapters.map((ch) => (
                          <li key={ch}>{ch}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-[#EEF4F4] flex flex-wrap items-center gap-2">
                    <a
                      href={sanitizeExternalUrl(book.onlineRefUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[36px] px-3 rounded-lg bg-[#E6F4F3] hover:bg-teal-100 text-[#0F766E] text-[11px] font-semibold inline-flex items-center gap-1.5"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      {book.onlineRefLabel}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={sanitizeExternalUrl(book.youtubeUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[36px] px-3 rounded-lg bg-[#FEF2F2] hover:bg-red-100 text-[#B91C1C] text-[11px] font-semibold inline-flex items-center gap-1.5"
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      {book.youtubeLabel}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: ONLINE REFERENCE PORTALS */}
      {activeTab === 'online' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPortals.map((portal) => {
            const saved = Boolean(bookmarks[portal.id]);
            return (
              <article
                key={portal.id}
                className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-bold text-[#0F766E]">{portal.category}</div>
                      <h3 className="font-display text-base font-bold text-[#0F2429] leading-snug">
                        {portal.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(portal.id, portal.name)}
                      aria-label={saved ? 'Remove portal' : 'Save portal'}
                      className="min-w-[38px] min-h-[38px] rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] inline-flex items-center justify-center shrink-0 hover:border-[#0F766E]"
                    >
                      {saved ? (
                        <BookmarkCheck className="w-4 h-4 text-[#0F766E]" />
                      ) : (
                        <Bookmark className="w-4 h-4 text-[#4A6066]" />
                      )}
                    </button>
                  </div>
                  <div className="text-[11px] font-semibold text-[#4A6066]">
                    Access: <span className="text-[#0F766E]">{portal.accessType}</span>
                  </div>
                  <p className="text-xs text-[#4A6066] leading-relaxed">{portal.description}</p>
                  <div className="text-[11px] text-[#0F2429] rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] px-3 py-2">
                    <strong>Best Used For:</strong> {portal.bestFor}
                  </div>
                </div>
                <div className="pt-2 border-t border-[#EEF4F4] flex justify-end">
                  <a
                    href={sanitizeExternalUrl(portal.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[38px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    Open Official Reference
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* TAB 3: YOUTUBE VIDEO LECTURES */}
      {activeTab === 'youtube' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredYoutube.map((ch) => {
            const saved = Boolean(bookmarks[ch.id]);
            return (
              <article
                key={ch.id}
                className="bg-white border border-[#DAE6E6] rounded-2xl p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wide text-[#DC2626]">
                        {ch.phase}
                      </div>
                      <h3 className="font-display text-base font-bold text-[#0F2429] leading-snug mt-0.5">
                        {ch.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(ch.id, ch.name)}
                      aria-label={saved ? 'Remove channel' : 'Save channel'}
                      className="min-w-[36px] min-h-[36px] rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] inline-flex items-center justify-center shrink-0 hover:border-[#0F766E]"
                    >
                      {saved ? (
                        <BookmarkCheck className="w-4 h-4 text-[#0F766E]" />
                      ) : (
                        <Bookmark className="w-4 h-4 text-[#4A6066]" />
                      )}
                    </button>
                  </div>
                  <div className="text-xs font-semibold text-[#0F2429]">{ch.focus}</div>
                  <p className="text-xs text-[#4A6066] leading-relaxed">{ch.whyWatch}</p>
                  <div className="text-[11px] bg-[#FEF2F2]/70 border border-red-100 rounded-xl px-3 py-2 text-[#991B1B]">
                    <strong>Start With:</strong> {ch.recommendedTopic}
                  </div>
                </div>
                <a
                  href={sanitizeExternalUrl(ch.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[38px] w-full rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  <PlayCircle className="w-4 h-4" />
                  Watch on YouTube
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </article>
            );
          })}
        </div>
      )}

      {/* TAB 4: DETAILED PHD THESES & RESEARCH ROADMAP */}
      {activeTab === 'theses' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4">
            {filteredTheses.length === 0 ? (
              <div className="bg-white border border-[#DAE6E6] rounded-2xl p-8 text-center text-xs text-[#4A6066]">
                No PhD thesis entries matched your filter. Try clearing the search box.
              </div>
            ) : (
              filteredTheses.map((thesis) => {
                const saved = Boolean(bookmarks[thesis.id]);
                return (
                  <article
                    key={thesis.id}
                    className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
                          <span className="font-bold text-[#4F46E5]">{thesis.degreeTrack}</span>
                          <span className="text-[#9FB4B4]">·</span>
                          <span className="font-semibold text-[#0F766E]">{thesis.researchDomain}</span>
                        </div>
                        <h3 className="font-display text-base sm:text-lg font-extrabold text-[#0F2429] leading-snug">
                          {thesis.title}
                        </h3>
                        <div className="text-[11px] text-[#4A6066]">
                          <strong className="text-[#0F2429]">Institutional Repository Focus:</strong> {thesis.institutionAnchor} ·{' '}
                          <strong className="text-[#0F2429]">Design:</strong> {thesis.studyDesign}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(thesis.id, thesis.title)}
                        aria-label={saved ? 'Remove thesis' : 'Save thesis'}
                        className="min-w-[40px] min-h-[40px] rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] inline-flex items-center justify-center shrink-0 hover:border-[#0F766E]"
                      >
                        {saved ? (
                          <BookmarkCheck className="w-4 h-4 text-[#0F766E]" />
                        ) : (
                          <Bookmark className="w-4 h-4 text-[#4A6066]" />
                        )}
                      </button>
                    </div>

                    <p className="text-xs text-[#4A6066] leading-relaxed">{thesis.abstractSummary}</p>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
                      <div className="lg:col-span-7 rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3.5 space-y-1.5">
                        <div className="text-[11px] font-bold text-[#0F2429] inline-flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-[#0F766E]" />
                          Detailed Methodology &amp; Analysis Plan
                        </div>
                        <ul className="list-disc pl-4 text-xs text-[#0F2429]/90 space-y-1">
                          {thesis.methodologyHighlights.map((m) => (
                            <li key={m}>{m}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="lg:col-span-5 rounded-xl bg-[#EEF2FF]/70 border border-indigo-100 p-3.5 space-y-2 text-xs">
                        <div>
                          <div className="text-[11px] font-bold text-[#3730A3]">Reporting Standard</div>
                          <div className="text-[#0F2429] font-medium">{thesis.guidelineStandard}</div>
                        </div>
                        <div>
                          <div className="text-[11px] font-bold text-[#3730A3]">Primary Outcome &amp; Impact</div>
                          <div className="text-[#4A6066] leading-relaxed">{thesis.primaryOutcomes}</div>
                        </div>
                        <div className="text-[10px] text-[#4A6066] pt-1">
                          <strong>Keywords:</strong> {thesis.keywords.join(', ')}
                        </div>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-[#EEF4F4] flex flex-wrap items-center gap-2">
                      <a
                        href={sanitizeExternalUrl(thesis.repositoryUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[38px] px-3.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[11px] font-semibold inline-flex items-center gap-1.5"
                      >
                        <ScrollText className="w-3.5 h-3.5" />
                        {thesis.repositoryLabel}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <a
                        href={sanitizeExternalUrl(thesis.supportingRefUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[38px] px-3.5 rounded-xl bg-[#E6F4F3] hover:bg-teal-100 text-[#0F766E] text-[11px] font-semibold inline-flex items-center gap-1.5"
                      >
                        <Globe className="w-3.5 h-3.5" />
                        {thesis.supportingRefLabel}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <a
                        href={sanitizeExternalUrl(thesis.youtubeMethodUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[38px] px-3.5 rounded-xl bg-[#FEF2F2] hover:bg-red-100 text-[#B91C1C] text-[11px] font-semibold inline-flex items-center gap-1.5"
                      >
                        <PlayCircle className="w-3.5 h-3.5" />
                        {thesis.youtubeMethodLabel}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </article>
                );
              })
            )}
          </div>

          {/* 7-Step MD / PhD Thesis Writing & Viva Roadmap */}
          <section
            id="thesis-roadmap-section"
            className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4"
          >
            <div>
              <div className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Start-to-End Doctoral Mentor Checklist
              </div>
              <h3 className="font-display text-lg font-extrabold text-[#0F2429] mt-0.5">
                7-Step MD / PhD Thesis Writing, Ethics &amp; Defense Roadmap
              </h3>
              <p className="text-xs text-[#4A6066] mt-0.5">
                Follow this exact sequence expected by Indian medical universities (NMC, ICMR, CTRI, Shodhganga) and international peer-reviewed journals.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {THESIS_ROADMAP_STEPS.map((st) => (
                <div
                  key={st.step}
                  className="rounded-xl bg-[#F6FAFA] border border-[#DAE6E6] p-3.5 flex flex-col justify-between gap-2.5"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="w-6 h-6 rounded-full bg-[#0F2429] text-white text-[11px] font-extrabold inline-flex items-center justify-center tabular-nums">
                        {st.step}
                      </span>
                      <span className="text-[10px] font-bold text-[#0F766E]">{st.deliverable}</span>
                    </div>
                    <h4 className="font-display text-sm font-bold text-[#0F2429]">{st.title}</h4>
                    <p className="text-[11px] text-[#4A6066] leading-relaxed">{st.detail}</p>
                    <div className="text-[10px] font-semibold text-[#0F2429]">Tool/Standard: {st.toolOrStandard}</div>
                  </div>
                  <a
                    href={sanitizeExternalUrl(st.linkUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-semibold text-[#0F766E] inline-flex items-center gap-1 hover:underline pt-1 border-t border-[#E6EFEF]"
                  >
                    {st.linkLabel}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 5: GLOBAL, INDIA & STATE-WISE RESEARCH ANALYSIS */}
      {activeTab === 'regional' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRegional.map((reg) => {
            const saved = Boolean(bookmarks[reg.id]);
            const scopeTone =
              reg.scope === 'Global'
                ? 'text-[#4F46E5]'
                : reg.scope === 'India National'
                  ? 'text-[#B45309]'
                  : 'text-[#0F766E]';
            return (
              <article
                key={reg.id}
                className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className={`text-[11px] font-bold uppercase tracking-wide ${scopeTone}`}>
                        {reg.scope}
                      </div>
                      <h3 className="font-display text-base font-extrabold text-[#0F2429] leading-snug mt-0.5">
                        {reg.regionName}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(reg.id, reg.regionName)}
                      aria-label={saved ? 'Remove hub' : 'Save hub'}
                      className="min-w-[38px] min-h-[38px] rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] inline-flex items-center justify-center shrink-0 hover:border-[#0F766E]"
                    >
                      {saved ? (
                        <BookmarkCheck className="w-4 h-4 text-[#0F766E]" />
                      ) : (
                        <Bookmark className="w-4 h-4 text-[#4A6066]" />
                      )}
                    </button>
                  </div>

                  <div className="text-[11px] text-[#4A6066]">
                    <strong className="text-[#0F2429]">Flagship Institutions:</strong>{' '}
                    {reg.flagshipInstitutions.join(' · ')}
                  </div>
                  <div className="text-[11px] font-medium text-[#0F2429]">
                    Curriculum / Standard: <span className="text-[#4A6066]">{reg.curriculumOrStandard}</span>
                  </div>
                  <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3 space-y-1">
                    <div className="text-[11px] font-bold text-[#0F2429]">Core Research Strengths</div>
                    <ul className="list-disc pl-4 text-[11px] text-[#4A6066] space-y-0.5">
                      {reg.topResearchStrengths.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <p className="text-xs text-[#0F766E] leading-relaxed">
                    <strong>Professor&apos;s Study Strategy:</strong> {reg.recommendedStudyFocus}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-[#EEF4F4] flex flex-wrap gap-2">
                  <a
                    href={sanitizeExternalUrl(reg.repositoryUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[36px] px-3 rounded-lg bg-[#0F766E] hover:bg-[#0D5F59] text-white text-[11px] font-semibold inline-flex items-center gap-1.5"
                  >
                    {reg.repositoryLabel}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href={sanitizeExternalUrl(reg.secondaryLinkUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[36px] px-3 rounded-lg bg-[#E6F4F3] hover:bg-teal-100 text-[#0F766E] text-[11px] font-semibold inline-flex items-center gap-1.5"
                  >
                    {reg.secondaryLinkLabel}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* TAB 6: BODY TESTS & LAB DECODER */}
      {activeTab === 'lab_decoder' && <BodyTestsDecoderView />}

      {/* TAB 7: MEDICAL DEVICES & PHYSICS */}
      {activeTab === 'devices' && <MedicalDevicesPhysicsView />}

      {/* TAB 8: SYMPTOM INFERENCE, VITALS TABLE & GARTNER REPORT */}
      {activeTab === 'clinical_inference' && <ClinicalInferenceView />}

      {/* Academic Honesty & Disclaimer Footer */}
      <div className="bg-[#EEF4F4]/70 rounded-xl px-4 py-3 text-[11px] text-[#4A6066] flex items-start gap-2 leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
        <span>
          <strong className="text-[#0F2429]">Academic Reference Notice:</strong> Textbooks, online portals, and YouTube channels link directly to official open-access platforms (PubMed/PMC, NCBI StatPearls, Shodhganga INFLIBNET, OATD, Harvard DASH, ICMR, CTRI, WHO IRIS) and verified teaching channels. Thesis entries serve as detailed research-design blueprints paired with live repository search links — always cite full original peer-reviewed papers and confirm IEC approval &amp; university thesis guidelines with your faculty guide.
        </span>
      </div>
    </div>
  );
}
