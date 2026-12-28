import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Building2,
  CheckCircle2,
  Copy,
  Database,
  Download,
  FileCheck2,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PRISMA_SCHEMA_BLUEPRINT, SUPABASE_RLS_SQL } from '../../data/recoverySchema';
import { exportAuditCsv } from '../../lib/recoveryEngine';
import type {
  ClinicalProtocol,
  ConsentAuditLog,
  InsuranceClaim,
  PatientRecoveryCase,
  ProtocolReviewStatus,
  RecoveryOrganization,
} from '../../types';

interface AdminGovernancePortalProps {
  protocols: ClinicalProtocol[];
  organizations: RecoveryOrganization[];
  cases: PatientRecoveryCase[];
  claims: InsuranceClaim[];
  auditLogs: ConsentAuditLog[];
  onSaveProtocol: (protocol: ClinicalProtocol) => void;
  onUpdateProtocolStatus: (protocolId: string, status: ProtocolReviewStatus) => void;
  onToggleOrgVerified: (orgId: string) => void;
  onUpdateOrgSla: (orgId: string, preauthMins: number, dischargeMins: number, followupHours: number) => void;
  onResetDemoData?: () => void;
  onNotify: (msg: string, tone?: 'ok' | 'alert') => void;
  initialTab?: AdminTab;
  hideTabStrip?: boolean;
}

type AdminTab = 'protocols' | 'orgs' | 'analytics' | 'audit' | 'schema';

export function AdminGovernancePortal({
  protocols,
  organizations,
  cases,
  claims,
  auditLogs,
  onSaveProtocol,
  onUpdateProtocolStatus,
  onToggleOrgVerified,
  onUpdateOrgSla,
  onResetDemoData,
  onNotify,
  initialTab,
  hideTabStrip = false,
}: AdminGovernancePortalProps) {
  const [tab, setTab] = useState<AdminTab>(initialTab || 'protocols');
  useEffect(() => {
    if (initialTab) setTab(initialTab);
  }, [initialTab]);
  const [auditSearch, setAuditSearch] = useState('');
  const [schemaMode, setSchemaMode] = useState<'prisma' | 'rls'>('prisma');
  const [editingProtocolId, setEditingProtocolId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<ClinicalProtocol | null>(null);
  const [newMsTitle, setNewMsTitle] = useState('');
  const [newMsDayStart, setNewMsDayStart] = useState('0');
  const [newMsDayEnd, setNewMsDayEnd] = useState('7');
  const [newLinkSource, setNewLinkSource] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [newRfSymptom, setNewRfSymptom] = useState('');

  // Protocol CMS create/edit
  const [newTitle, setNewTitle] = useState('');
  const [newIcd, setNewIcd] = useState('');
  const [newSpecialty, setNewSpecialty] = useState('General Surgery');
  const [newDays, setNewDays] = useState('14');

  const adherenceChart = useMemo(
    () =>
      protocols.map((p) => ({
        name: p.icd10Code,
        adherence: p.slug.includes('circumcision') ? 92 : p.slug.includes('dengue') ? 84 : p.slug.includes('c-section') ? 88 : p.slug.includes('knee') ? 79 : 86,
      })),
    [protocols],
  );

  const tatChart = useMemo(
    () => [
      { stage: 'Pre-Auth', mins: 44 },
      { stage: 'Query Reply', mins: 95 },
      { stage: 'Discharge', mins: 132 },
      { stage: 'Settlement', mins: 165 },
    ],
    [],
  );

  const escalationChart = useMemo(
    () => [
      { label: 'Escalated', count: cases.filter((c) => c.status === 'escalated').length },
      { label: 'Active', count: cases.filter((c) => c.status === 'active').length },
      { label: 'Recovering', count: cases.filter((c) => c.status === 'recovering').length },
      { label: 'Resolved', count: cases.filter((c) => c.status === 'resolved').length },
    ],
    [cases],
  );

  const filteredAudits = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    if (!q) return auditLogs;
    return auditLogs.filter(
      (a) =>
        a.actorName.toLowerCase().includes(q) ||
        a.subjectPatientName.toLowerCase().includes(q) ||
        a.consentPurpose.toLowerCase().includes(q) ||
        a.resourceId.toLowerCase().includes(q),
    );
  }, [auditLogs, auditSearch]);

  const handleAddProtocol = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newIcd.trim()) return;
    const slug = newTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    onSaveProtocol({
      id: `proto_${Date.now()}`,
      slug: `${slug}-${String(Date.now()).slice(-3)}`,
      title: newTitle.trim(),
      icd10Code: newIcd.trim().toUpperCase(),
      specialty: newSpecialty.trim(),
      careType: 'surgical_daycare',
      recoveryDurationDays: Math.max(1, Number(newDays) || 14),
      version: '1.0',
      reviewStatus: 'draft',
      overview: 'Newly drafted clinical recovery protocol awaiting clinical board review before publishing.',
      subtypes: ['Standard Pathway'],
      subtypeNotes: {},
      medicationClasses: ['As prescribed on discharge summary'],
      defaultMedications: [],
      dietRules: ['Maintain adequate hydration and balanced nutrition.'],
      activityRestrictions: ['Avoid strenuous activity until doctor clearance.'],
      comfortTips: ['Follow dressing and hygiene instructions carefully.'],
      faqs: [],
      redFlags: [
        {
          id: `rf_${Date.now()}`,
          symptom: 'Fever ≥ 100.4°F or active bleeding',
          severity: 'urgent',
          actionPrompt: 'Contact treating physician promptly.',
          matchKey: 'fever',
        },
      ],
      referenceLinks: [
        { sourceName: 'WHO', label: 'WHO Health Topics', url: 'https://www.who.int/' },
      ],
      milestones: [
        {
          id: `ms_${Date.now()}`,
          dayOffsetStart: 0,
          dayOffsetEnd: 7,
          category: 'followup_lab',
          title: 'Initial 7-Day Recovery Review',
          instruction: 'Share check-in summary with your physician.',
          isCritical: true,
        },
      ],
      requiresBpSugar: false,
      updatedAtMs: Date.now(),
    });
    setNewTitle('');
    setNewIcd('');
  };

  return (
    <div className="space-y-4">
      {!hideTabStrip && (
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {([
              ['protocols', 'Protocol CMS', FileCheck2],
              ['orgs', 'Providers & TPAs', Building2],
              ['analytics', 'Analytics & TAT', BarChart3],
              ['audit', 'DPDP Audit Log', ShieldCheck],
              ['schema', 'Prisma / SQL Schema', Database],
            ] as const).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border transition-colors ${
                  tab === key
                    ? 'bg-[#0F766E] text-white border-[#0F766E]'
                    : 'bg-white text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          {onResetDemoData && (
            <button
              type="button"
              onClick={onResetDemoData}
              className="min-h-[40px] px-3 rounded-xl border border-[#DAE6E6] hover:border-[#DC2626] text-xs font-medium text-[#4A6066] hover:text-[#DC2626]"
            >
              Reset Demo Data
            </button>
          )}
        </div>
      )}

      {/* PROTOCOL CMS */}
      {tab === 'protocols' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddProtocol}
            className="bg-white border border-[#DAE6E6] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
          >
            <div className="sm:col-span-4">
              <label className="block text-[11px] font-medium text-[#4A6066] mb-1">New Protocol Title</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Laparoscopic Gallbladder Recovery"
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium text-[#4A6066] mb-1">ICD-10</label>
              <input
                type="text"
                required
                value={newIcd}
                onChange={(e) => setNewIcd(e.target.value)}
                placeholder="K80.2"
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium text-[#4A6066] mb-1">Specialty</label>
              <input
                type="text"
                value={newSpecialty}
                onChange={(e) => setNewSpecialty(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium text-[#4A6066] mb-1">Days</label>
              <input
                type="number"
                min={1}
                max={365}
                value={newDays}
                onChange={(e) => setNewDays(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs tabular-nums"
              />
            </div>
            <button
              type="submit"
              className="sm:col-span-2 min-h-[42px] rounded-xl bg-[#0F766E] text-white text-xs font-semibold inline-flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Draft
            </button>
          </form>

          <div className="bg-white border border-[#DAE6E6] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F6FAFA] border-b border-[#DAE6E6] text-left text-[#4A6066]">
                    <th className="py-2.5 px-4 font-semibold">Protocol</th>
                    <th className="py-2.5 px-4 font-semibold">ICD-10</th>
                    <th className="py-2.5 px-4 font-semibold">Duration</th>
                    <th className="py-2.5 px-4 font-semibold">Workflow Status</th>
                    <th className="py-2.5 px-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF4F4]">
                  {protocols.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#0F2429]">{p.title}</div>
                        <div className="text-[#4A6066]">
                          {p.specialty} · v{p.version} · {p.milestones.length} milestones · {p.referenceLinks.length} links
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-[#0F2429]">{p.icd10Code}</td>
                      <td className="py-3 px-4 tabular-nums">{p.recoveryDurationDays} days</td>
                      <td className="py-3 px-4 font-semibold">
                        <span className={
                          p.reviewStatus === 'published'
                            ? 'text-[#0F766E]'
                            : p.reviewStatus === 'clinically_reviewed'
                              ? 'text-amber-700'
                              : 'text-[#4A6066]'
                        }>
                          {p.reviewStatus.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProtocolId(p.id);
                              setEditDraft({
                                ...p,
                                milestones: p.milestones.map((m) => ({ ...m })),
                                redFlags: p.redFlags.map((r) => ({ ...r })),
                                referenceLinks: p.referenceLinks.map((l) => ({ ...l })),
                              });
                            }}
                            className="min-h-[40px] px-3 rounded-xl bg-[#F6FAFA] text-[#0F2429] border border-[#DAE6E6] hover:border-[#0F766E] font-semibold inline-flex items-center gap-1"
                          >
                            <Pencil className="w-3 h-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const copyId = `proto_${Date.now()}`;
                              onSaveProtocol({
                                ...p,
                                id: copyId,
                                slug: `${p.slug}-copy-${String(Date.now()).slice(-4)}`,
                                title: `${p.title} (Copy)`,
                                version: `${p.version}-draft`,
                                reviewStatus: 'draft',
                                milestones: p.milestones.map((m) => ({ ...m, id: `${m.id}_${Date.now().toString().slice(-3)}` })),
                                redFlags: p.redFlags.map((r) => ({ ...r, id: `${r.id}_${Date.now().toString().slice(-3)}` })),
                                referenceLinks: p.referenceLinks.map((l) => ({ ...l })),
                                updatedAtMs: Date.now(),
                              });
                            }}
                            className="min-h-[40px] px-3 rounded-xl bg-[#F6FAFA] text-[#4A6066] border border-[#DAE6E6] hover:border-[#0F766E] font-semibold inline-flex items-center gap-1"
                          >
                            <Copy className="w-3 h-3" />
                            Duplicate
                          </button>
                          {p.reviewStatus !== 'clinically_reviewed' && (
                            <button
                              type="button"
                              onClick={() => onUpdateProtocolStatus(p.id, 'clinically_reviewed')}
                              className="min-h-[40px] px-3 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 font-semibold"
                            >
                              Review
                            </button>
                          )}
                          {p.reviewStatus !== 'published' ? (
                            <button
                              type="button"
                              onClick={() => onUpdateProtocolStatus(p.id, 'published')}
                              className="min-h-[40px] px-3 rounded-xl bg-[#E6F4F3] text-[#0F766E] font-semibold"
                            >
                              Publish
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onUpdateProtocolStatus(p.id, 'draft')}
                              className="min-h-[40px] px-3 rounded-xl bg-[#F6FAFA] text-[#4A6066] border border-[#DAE6E6] font-medium"
                            >
                              Unpublish
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {editingProtocolId && editDraft && (
            <div className="bg-white border border-[#0F766E]/40 rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold text-[#0F2429]">
                    Edit Protocol: {editDraft.title}
                  </h3>
                  <p className="text-[11px] text-[#4A6066]">
                    Update clinical summary, version, milestones, red flags, and official reference portals.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingProtocolId(null);
                    setEditDraft(null);
                  }}
                  className="p-1.5 rounded-lg hover:bg-[#EEF4F4]"
                  aria-label="Close protocol editor"
                >
                  <X className="w-4 h-4 text-[#4A6066]" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 text-xs">
                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-medium text-[#4A6066] mb-1">Title</label>
                  <input
                    type="text"
                    value={editDraft.title}
                    onChange={(e) => setEditDraft({ ...editDraft, title: e.target.value })}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-[#4A6066] mb-1">ICD-10</label>
                  <input
                    type="text"
                    value={editDraft.icd10Code}
                    onChange={(e) => setEditDraft({ ...editDraft, icd10Code: e.target.value.toUpperCase() })}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-[#4A6066] mb-1">Specialty</label>
                  <input
                    type="text"
                    value={editDraft.specialty}
                    onChange={(e) => setEditDraft({ ...editDraft, specialty: e.target.value })}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-[#4A6066] mb-1">Version</label>
                  <input
                    type="text"
                    value={editDraft.version}
                    onChange={(e) => setEditDraft({ ...editDraft, version: e.target.value })}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] tabular-nums"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-[#4A6066] mb-1">Duration (Days)</label>
                  <input
                    type="number"
                    min={1}
                    max={365}
                    value={editDraft.recoveryDurationDays}
                    onChange={(e) =>
                      setEditDraft({
                        ...editDraft,
                        recoveryDurationDays: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="w-full min-h-[40px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] tabular-nums"
                  />
                </div>
                <div className="sm:col-span-12">
                  <label className="block text-[11px] font-medium text-[#4A6066] mb-1">Overview</label>
                  <textarea
                    rows={2}
                    value={editDraft.overview}
                    onChange={(e) => setEditDraft({ ...editDraft, overview: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA]"
                  />
                </div>
              </div>

              {/* Milestones editor */}
              <div className="space-y-2 border-t border-[#EEF4F4] pt-3">
                <div className="text-xs font-bold text-[#0F2429]">
                  Milestones ({editDraft.milestones.length})
                </div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {editDraft.milestones.map((ms) => (
                    <div
                      key={ms.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-[#0F2429] truncate">{ms.title}</div>
                        <div className="text-[11px] text-[#4A6066] tabular-nums">
                          Day {ms.dayOffsetStart}–{ms.dayOffsetEnd} · {ms.category.replace('_', ' ')}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setEditDraft({
                            ...editDraft,
                            milestones: editDraft.milestones.filter((m) => m.id !== ms.id),
                          })
                        }
                        className="p-1.5 rounded-lg text-[#4A6066] hover:text-[#DC2626]"
                        aria-label={`Remove milestone ${ms.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
                  <input
                    type="text"
                    placeholder="New milestone title..."
                    value={newMsTitle}
                    onChange={(e) => setNewMsTitle(e.target.value)}
                    className="sm:col-span-6 min-h-[38px] px-3 rounded-lg border border-[#DAE6E6] bg-white"
                  />
                  <input
                    type="number"
                    min={0}
                    value={newMsDayStart}
                    onChange={(e) => setNewMsDayStart(e.target.value)}
                    placeholder="Start"
                    className="sm:col-span-2 min-h-[38px] px-2.5 rounded-lg border border-[#DAE6E6] bg-white tabular-nums"
                  />
                  <input
                    type="number"
                    min={0}
                    value={newMsDayEnd}
                    onChange={(e) => setNewMsDayEnd(e.target.value)}
                    placeholder="End"
                    className="sm:col-span-2 min-h-[38px] px-2.5 rounded-lg border border-[#DAE6E6] bg-white tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newMsTitle.trim()) return;
                      const start = Math.max(0, Number(newMsDayStart) || 0);
                      const end = Math.max(start, Number(newMsDayEnd) || start);
                      setEditDraft({
                        ...editDraft,
                        milestones: [
                          ...editDraft.milestones,
                          {
                            id: `ms_${Date.now()}`,
                            dayOffsetStart: start,
                            dayOffsetEnd: end,
                            category: 'followup_lab',
                            title: newMsTitle.trim(),
                            instruction: 'Follow treating physician recovery instruction.',
                            isCritical: false,
                          },
                        ],
                      });
                      setNewMsTitle('');
                    }}
                    className="sm:col-span-2 min-h-[38px] rounded-lg bg-[#E6F4F3] text-[#0F766E] font-semibold"
                  >
                    + Add
                  </button>
                </div>
              </div>

              {/* Red flags editor */}
              <div className="space-y-2 border-t border-[#EEF4F4] pt-3">
                <div className="text-xs font-bold text-[#0F2429]">
                  Red-Flag Alerts ({editDraft.redFlags.length})
                </div>
                <div className="space-y-1.5">
                  {editDraft.redFlags.map((rf) => (
                    <div
                      key={rf.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-red-50/50 border border-red-200/70 px-3 py-2 text-xs"
                    >
                      <span className="text-[#0F2429]">{rf.symptom}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setEditDraft({
                            ...editDraft,
                            redFlags: editDraft.redFlags.filter((r) => r.id !== rf.id),
                          })
                        }
                        className="p-1 text-[#4A6066] hover:text-[#DC2626]"
                        aria-label={`Remove red flag ${rf.symptom}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 text-xs">
                  <input
                    type="text"
                    placeholder="Add red-flag symptom threshold..."
                    value={newRfSymptom}
                    onChange={(e) => setNewRfSymptom(e.target.value)}
                    className="flex-1 min-h-[38px] px-3 rounded-lg border border-[#DAE6E6] bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newRfSymptom.trim()) return;
                      setEditDraft({
                        ...editDraft,
                        redFlags: [
                          ...editDraft.redFlags,
                          {
                            id: `rf_${Date.now()}`,
                            symptom: newRfSymptom.trim(),
                            severity: 'urgent',
                            actionPrompt: 'Escalate to treating physician or ER promptly.',
                            matchKey: 'high_pain',
                          },
                        ],
                      });
                      setNewRfSymptom('');
                    }}
                    className="min-h-[38px] px-3.5 rounded-lg bg-[#E6F4F3] text-[#0F766E] font-semibold"
                  >
                    + Flag
                  </button>
                </div>
              </div>

              {/* Official reference links editor */}
              <div className="space-y-2 border-t border-[#EEF4F4] pt-3">
                <div className="text-xs font-bold text-[#0F2429]">
                  Reference Links ({editDraft.referenceLinks.length})
                </div>
                <div className="space-y-1.5">
                  {editDraft.referenceLinks.map((lnk, idx) => (
                    <div
                      key={`${lnk.url}-${idx}`}
                      className="flex items-center justify-between gap-2 rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] px-3 py-2 text-xs"
                    >
                      <div className="min-w-0 truncate">
                        <span className="font-semibold text-[#0F2429]">{lnk.sourceName}: </span>
                        <span className="text-[#4A6066]">{lnk.url}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setEditDraft({
                            ...editDraft,
                            referenceLinks: editDraft.referenceLinks.filter((_, i) => i !== idx),
                          })
                        }
                        className="p-1 text-[#4A6066] hover:text-[#DC2626]"
                        aria-label={`Remove link ${lnk.sourceName}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
                  <input
                    type="text"
                    placeholder="Source (e.g., WHO, AIIMS)"
                    value={newLinkSource}
                    onChange={(e) => setNewLinkSource(e.target.value)}
                    className="sm:col-span-4 min-h-[38px] px-3 rounded-lg border border-[#DAE6E6] bg-white"
                  />
                  <input
                    type="url"
                    placeholder="https://..."
                    value={newLinkUrl}
                    onChange={(e) => setNewLinkUrl(e.target.value)}
                    className="sm:col-span-6 min-h-[38px] px-3 rounded-lg border border-[#DAE6E6] bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const cleanSource = newLinkSource.trim();
                      const cleanUrl = newLinkUrl.trim();
                      if (!cleanSource || !cleanUrl) return;
                      if (!/^https:\/\/\S+\.\S+/i.test(cleanUrl)) {
                        onNotify('Reference links must start with https:// (valid public portal URL).', 'alert');
                        return;
                      }
                      setEditDraft({
                        ...editDraft,
                        referenceLinks: [
                          ...editDraft.referenceLinks,
                          {
                            sourceName: cleanSource,
                            label: `${cleanSource} Reference`,
                            url: cleanUrl,
                          },
                        ],
                      });
                      setNewLinkSource('');
                      setNewLinkUrl('');
                    }}
                    className="sm:col-span-2 min-h-[38px] rounded-lg bg-[#E6F4F3] text-[#0F766E] font-semibold"
                  >
                    + Link
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-[#EEF4F4]">
                <button
                  type="button"
                  onClick={() => {
                    setEditingProtocolId(null);
                    setEditDraft(null);
                  }}
                  className="min-h-[40px] px-4 rounded-xl border border-[#DAE6E6] text-xs font-semibold text-[#4A6066]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const invalidMilestone = editDraft.milestones.find(
                      (m) => m.dayOffsetEnd < m.dayOffsetStart,
                    );
                    if (invalidMilestone) {
                      onNotify(`Milestone "${invalidMilestone.title}" has end day before start day.`, 'alert');
                      return;
                    }
                    onSaveProtocol({ ...editDraft, updatedAtMs: Date.now() });
                    setEditingProtocolId(null);
                    setEditDraft(null);
                  }}
                  className="min-h-[40px] px-5 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold"
                >
                  Save Protocol Changes
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ORGANIZATIONS & SLA */}
      {tab === 'orgs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {organizations.map((org) => (
            <div key={org.id} className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-medium text-[#4A6066] uppercase">{org.orgType}</div>
                  <h3 className="font-display text-base font-bold text-[#0F2429]">{org.name}</h3>
                  <div className="text-xs text-[#4A6066] mt-0.5 tabular-nums">{org.registryId}</div>
                  {org.hprLeadDoctor && (
                    <div className="text-[11px] text-[#0F766E] mt-0.5">{org.hprLeadDoctor}</div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onToggleOrgVerified(org.id)}
                  className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1 ${
                    org.verified
                      ? 'bg-[#E6F4F3] text-[#0F766E]'
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {org.verified ? 'Verified' : 'Verify'}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#EEF4F4] text-[11px]">
                <div>
                  <div className="text-[#4A6066]">Pre-Auth SLA</div>
                  <input
                    type="number"
                    min={1}
                    value={org.slaConfig.preauthSlaMins}
                    onChange={(e) =>
                      onUpdateOrgSla(
                        org.id,
                        Math.max(1, Number(e.target.value) || 60),
                        org.slaConfig.dischargeSlaMins,
                        org.slaConfig.followupSlaHours,
                      )
                    }
                    className="w-full mt-1 min-h-[36px] px-2 rounded-lg border border-[#DAE6E6] bg-[#F6FAFA] tabular-nums"
                  />
                </div>
                <div>
                  <div className="text-[#4A6066]">Discharge (m)</div>
                  <input
                    type="number"
                    min={1}
                    value={org.slaConfig.dischargeSlaMins}
                    onChange={(e) =>
                      onUpdateOrgSla(
                        org.id,
                        org.slaConfig.preauthSlaMins,
                        Math.max(1, Number(e.target.value) || 180),
                        org.slaConfig.followupSlaHours,
                      )
                    }
                    className="w-full mt-1 min-h-[36px] px-2 rounded-lg border border-[#DAE6E6] bg-[#F6FAFA] tabular-nums"
                  />
                </div>
                <div>
                  <div className="text-[#4A6066]">Follow-Up (h)</div>
                  <input
                    type="number"
                    value={org.slaConfig.followupSlaHours}
                    onChange={(e) =>
                      onUpdateOrgSla(
                        org.id,
                        org.slaConfig.preauthSlaMins,
                        org.slaConfig.dischargeSlaMins,
                        Number(e.target.value) || 4,
                      )
                    }
                    className="w-full mt-1 min-h-[36px] px-2 rounded-lg border border-[#DAE6E6] bg-[#F6FAFA] tabular-nums"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ANALYTICS & TAT */}
      {tab === 'analytics' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4">
              <div className="text-[11px] text-[#4A6066]">Published Protocols</div>
              <div className="font-display text-2xl font-bold tabular-nums mt-0.5">
                {protocols.filter((p) => p.reviewStatus === 'published').length}
              </div>
            </div>
            <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4">
              <div className="text-[11px] text-[#4A6066]">Active Recovery Cases</div>
              <div className="font-display text-2xl font-bold tabular-nums mt-0.5">{cases.length}</div>
            </div>
            <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4">
              <div className="text-[11px] text-[#4A6066]">Escalated Red Flags</div>
              <div className="font-display text-2xl font-bold text-[#DC2626] tabular-nums mt-0.5">
                {cases.filter((c) => c.status === 'escalated').length}
              </div>
            </div>
            <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4">
              <div className="text-[11px] text-[#4A6066]">NHCX Claims Tracked</div>
              <div className="font-display text-2xl font-bold tabular-nums mt-0.5">{claims.length}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white border border-[#DAE6E6] rounded-2xl p-5">
              <h3 className="font-display text-sm font-bold text-[#0F2429] mb-3">
                Protocol Adherence Rate (%) by ICD-10
              </h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={adherenceChart}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EEF4F4" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="adherence" fill="#0F766E" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white border border-[#DAE6E6] rounded-2xl p-5">
              <h3 className="font-display text-sm font-bold text-[#0F2429] mb-3">
                Median Claim Turnaround Time (Minutes)
              </h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={tatChart}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EEF4F4" />
                    <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="mins" fill="#0F2429" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-5">
            <h3 className="font-display text-sm font-bold text-[#0F2429] mb-3">
              Cases by Status &amp; Red-Flag Escalations
            </h3>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={escalationChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EEF4F4" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#DC2626" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* DPDP CONSENT AUDIT LOG */}
      {tab === 'audit' && (
        <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <input
              type="search"
              placeholder="Search actor, patient, claim ID, or purpose..."
              value={auditSearch}
              onChange={(e) => setAuditSearch(e.target.value)}
              className="flex-1 max-w-md min-h-[42px] px-3.5 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
            />
            <button
              type="button"
              onClick={() => {
                exportAuditCsv(filteredAudits);
                onNotify('DPDP consent audit log CSV exported.');
              }}
              className="min-h-[42px] px-4 rounded-xl bg-[#E6F4F3] text-[#0F766E] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
          <p className="text-[11px] text-[#4A6066] bg-[#EEF4F4]/70 rounded-xl px-3.5 py-2">
            DPDP Rule 6(1)(e) readiness: immutable access &amp; consent logs record actor, role, resource ID, action, and timestamp — exportable for the 1-year minimum retention target.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#DAE6E6] text-left text-[#4A6066]">
                  <th className="py-2 pr-3 font-semibold">Timestamp</th>
                  <th className="py-2 pr-3 font-semibold">Actor</th>
                  <th className="py-2 pr-3 font-semibold">Patient</th>
                  <th className="py-2 pr-3 font-semibold">Resource</th>
                  <th className="py-2 pr-3 font-semibold">Action</th>
                  <th className="py-2 font-semibold">Consent Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF4F4]">
                {filteredAudits.map((a) => (
                  <tr key={a.id}>
                    <td className="py-2.5 pr-3 tabular-nums text-[#4A6066] whitespace-nowrap">
                      {new Date(a.createdAtMs).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-3 font-medium text-[#0F2429]">{a.actorName}</td>
                    <td className="py-2.5 pr-3">{a.subjectPatientName}</td>
                    <td className="py-2.5 pr-3 font-mono text-[11px]">{a.resourceId}</td>
                    <td className="py-2.5 pr-3 font-semibold text-[#0F766E]">{a.action}</td>
                    <td className="py-2.5 text-[#4A6066]">{a.consentPurpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PRISMA & SQL RLS REFERENCE VIEWER */}
      {tab === 'schema' && (
        <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setSchemaMode('prisma')}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold ${
                  schemaMode === 'prisma' ? 'bg-[#0F766E] text-white' : 'bg-[#F6FAFA] text-[#4A6066]'
                }`}
              >
                Prisma Schema (15 Tables)
              </button>
              <button
                type="button"
                onClick={() => setSchemaMode('rls')}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold ${
                  schemaMode === 'rls' ? 'bg-[#0F766E] text-white' : 'bg-[#F6FAFA] text-[#4A6066]'
                }`}
              >
                PostgreSQL RLS Policies
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard
                  ?.writeText(schemaMode === 'prisma' ? PRISMA_SCHEMA_BLUEPRINT : SUPABASE_RLS_SQL)
                  .catch(() => {});
                onNotify('Schema copied to clipboard.');
              }}
              className="min-h-[38px] px-3 rounded-lg border border-[#DAE6E6] text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy
            </button>
          </div>
          <p className="text-[11px] text-[#4A6066]">
            Reference relational blueprint matching all 15 requested tables. Runtime persistence currently runs on Manitha Neeyam’s live Firebase Firestore + local fallback.
          </p>
          <pre className="rounded-xl bg-[#0F2429] text-teal-100 p-4 text-[11px] font-mono overflow-x-auto max-h-[480px]">
            {schemaMode === 'prisma' ? PRISMA_SCHEMA_BLUEPRINT : SUPABASE_RLS_SQL}
          </pre>
        </div>
      )}
    </div>
  );
}
