import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardPlus,
  Clock,
  Code2,
  FileText,
  FileUp,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  buildFhirClaimPacket,
  formatElapsedRecovery,
  formatINRSimple,
  getSlaStatus,
} from '../../lib/recoveryEngine';
import type {
  CareMessage,
  CaseMedication,
  ClinicalProtocol,
  DailyTaskLog,
  InsuranceClaim,
  NhcxClaimType,
  PatientRecoveryCase,
  RecoveryOrganization,
  SymptomLog,
} from '../../types';

interface HospitalPortalProps {
  protocols: ClinicalProtocol[];
  organizations: RecoveryOrganization[];
  cases: PatientRecoveryCase[];
  taskLogs?: DailyTaskLog[];
  symptomLogs: SymptomLog[];
  messages: CareMessage[];
  claims: InsuranceClaim[];
  onPublishCase: (newCase: Omit<PatientRecoveryCase, 'id' | 'updatedAtMs'>) => void;
  onResolveEscalation: (caseId: string, replyBody: string) => void;
  onHospitalReplyMessage: (caseId: string, body: string) => void;
  onLogPhotoAudit: (caseId: string, patientName: string) => void;
  onSubmitClaim: (claim: Omit<InsuranceClaim, 'id' | 'createdAtMs' | 'updatedAtMs'>) => void;
  onRespondClaimQuery: (claimId: string, queryId: string, responseText: string, fileName: string) => void;
  onNotify: (msg: string, tone?: 'ok' | 'alert') => void;
}

type HospitalTab = 'triage' | 'assign' | 'claims';

export function HospitalPortal({
  protocols,
  organizations,
  cases,
  taskLogs = [],
  symptomLogs,
  messages,
  claims,
  onPublishCase,
  onResolveEscalation,
  onHospitalReplyMessage,
  onLogPhotoAudit,
  onSubmitClaim,
  onRespondClaimQuery,
  onNotify,
}: HospitalPortalProps) {
  const [activeTab, setActiveTab] = useState<HospitalTab>('triage');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [drawerMetric, setDrawerMetric] = useState<'pain' | 'temp'>('pain');
  const [drawerReply, setDrawerReply] = useState('');
  const [fhirPreviewId, setFhirPreviewId] = useState<string | null>(null);
  const dischargeInputRef = useRef<HTMLInputElement>(null);

  // Assign Plan form
  const publishedProtocols = useMemo(
    () => protocols.filter((p) => p.reviewStatus === 'published'),
    [protocols],
  );
  const defaultProto = publishedProtocols[0] || protocols[0];
  const [patName, setPatName] = useState('');
  const [patAbha, setPatAbha] = useState('91-5510-8892-3412');
  const [patUhid, setPatUhid] = useState(`APL-CH-${String(Date.now()).slice(-6)}`);
  const [patPhone, setPatPhone] = useState('+91 98400 11223');
  const [selProtoId, setSelProtoId] = useState(defaultProto?.id || '');
  const [selSubtype, setSelSubtype] = useState(defaultProto?.subtypes[0] || '');
  const [customNote, setCustomNote] = useState('Return in 7 days for wound & dressing clearance.');
  const [followupDate, setFollowupDate] = useState(new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
  const [scanningDischarge, setScanningDischarge] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [dischargeFileLabel, setDischargeFileLabel] = useState('');
  const [draftMeds, setDraftMeds] = useState<Array<Omit<CaseMedication, 'id'>>>(() =>
    (defaultProto?.defaultMedications || []).map((m) => ({ ...m })),
  );
  const [bundleChecklist, setBundleChecklist] = useState<string[]>([
    'discharge_summary',
    'itemized_split',
  ]);

  // New Claim form (multi-row line items)
  const [claimCaseId, setClaimCaseId] = useState(cases[0]?.id || '');
  const [claimType, setClaimType] = useState<NhcxClaimType>('cashless_preauth');
  const [policyNo, setPolicyNo] = useState('SH-TN-2026-550120');
  const [insurerId, setInsurerId] = useState(
    organizations.find((o) => o.orgType !== 'hospital')?.id || 'org_star_tpa',
  );
  const [claimRows, setClaimRows] = useState<Array<{ id: string; category: string; description: string; billedAmount: string }>>([
    { id: 'row_1', category: 'Treatment Package', description: 'Day-care Surgical Package', billedAmount: '28000' },
    { id: 'row_2', category: 'Consumables & Pharmacy', description: 'OT Consumables & Post-Op Kit', billedAmount: '8000' },
  ]);

  // Query reply inbox
  const [queryTextMap, setQueryTextMap] = useState<Record<string, string>>({});

  const rankedCases = useMemo(() => {
    return cases
      .map((c) => {
        const logs = symptomLogs.filter((s) => s.caseId === c.id).sort((a, b) => b.loggedAtMs - a.loggedAtMs);
        const latest = logs[0];
        const tier: 'red' | 'amber' | 'green' =
          c.status === 'escalated'
            ? 'red'
            : latest && latest.painScore >= 6
              ? 'amber'
              : 'green';
        return { item: c, latest, tier, logs };
      })
      .sort((a, b) => {
        const rank = { red: 0, amber: 1, green: 2 };
        return rank[a.tier] - rank[b.tier];
      });
  }, [cases, symptomLogs]);

  const drawerCase = rankedCases.find((r) => r.item.id === selectedCaseId);
  const drawerMessages = useMemo(
    () =>
      drawerCase
        ? messages.filter((m) => m.caseId === drawerCase.item.id).sort((a, b) => a.createdAtMs - b.createdAtMs)
        : [],
    [messages, drawerCase],
  );

  const chartData = useMemo(() => {
    if (!drawerCase) return [];
    return [...drawerCase.logs]
      .reverse()
      .map((l) => ({
        time: new Date(l.loggedAtMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        pain: l.painScore,
        temp: l.temperatureF,
      }));
  }, [drawerCase]);

  const drawerAdherencePct = useMemo(() => {
    if (!drawerCase) return 0;
    const proto = protocols.find((p) => p.id === drawerCase.item.protocolId);
    const completed = taskLogs.filter((t) => t.caseId === drawerCase.item.id && t.completed).length;
    const baseline = Math.max(1, (proto?.milestones.length || 3) + drawerCase.item.medications.length);
    return Math.min(100, Math.round((completed / baseline) * 100));
  }, [drawerCase, taskLogs, protocols]);

  const handleDischargeUpload = async (file?: File) => {
    if (!file) return;
    setScanningDischarge(true);
    setDischargeFileLabel(file.name);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const base64Data = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
      const resp = await fetch('/api/scan-discharge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mimeType: file.type, base64Data, fileName: file.name }),
      });
      const data = await resp.json();
      if (!resp.ok || !data?.discharge) {
        onNotify(data?.error || 'Could not extract discharge summary.', 'alert');
        return;
      }
      const d = data.discharge;
      if (d.uhid) setPatUhid(d.uhid);
      if (d.followUpDate) setFollowupDate(d.followUpDate);
      if (d.procedureSubtype) setSelSubtype(d.procedureSubtype);
      if (Array.isArray(d.customInstructions) && d.customInstructions.length > 0) {
        setCustomNote(d.customInstructions.join(' '));
      }
      const matched = protocols.find((p) => p.slug === d.suggestedProtocolSlug);
      if (matched) setSelProtoId(matched.id);
      if (Array.isArray(d.medications) && d.medications.length > 0) {
        setDraftMeds(
          d.medications.map((m: { drugName?: string; dosage?: string; frequencyLabel?: string; notes?: string }) => ({
            drugName: m.drugName || 'Prescribed Medicine',
            dosage: m.dosage || 'As directed',
            frequencyLabel: m.frequencyLabel || 'Once daily',
            scheduledTimes: ['08:00 AM'],
            startDay: 0,
            endDay: 5,
            notes: m.notes || '',
          })),
        );
      }
      onNotify(`Extracted fields from ${file.name}. Review before publishing.`);
    } catch {
      onNotify('Upload failed. Ensure file is JPG, PNG, WebP, or PDF under 8 MB.', 'alert');
    } finally {
      setScanningDischarge(false);
    }
  };

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (publishing) return;
    const proto = publishedProtocols.find((p) => p.id === selProtoId);
    if (!proto) {
      onNotify('Select a clinically reviewed & published protocol before assigning.', 'alert');
      return;
    }
    if (!patName.trim()) return;
    setPublishing(true);
    onPublishCase({
      ownerId: 'usr_patient',
      patientName: patName.trim(),
      patientPhone: patPhone.trim(),
      abhaNumber: patAbha.trim(),
      hospitalId: 'org_apollo_greams',
      hospitalName: 'Apollo Hospitals, Greams Road',
      doctorName: 'Dr. Meenakshi Sundaram',
      protocolId: proto.id,
      frozenProtocolVersion: proto.version,
      uhid: patUhid.trim(),
      diagnosisText: `${proto.title} — Published Plan`,
      procedureSubtype: selSubtype || proto.subtypes[0] || '',
      procedureTimestampMs: Date.now(),
      dischargeSummaryName: dischargeFileLabel || undefined,
      status: 'active',
      customInstructions: [customNote.trim() || 'Follow discharge prescription carefully.'],
      careTeamPhone: '+91 44 2829 3333',
      nextFollowupDate: followupDate,
      medications: draftMeds
        .filter((m) => m.drugName.trim())
        .map((m, idx) => ({
          id: `med_h_${Date.now()}_${idx}`,
          ...m,
        })),
      caregivers: [],
    });
    setPatName('');
    setDischargeFileLabel('');
    setActiveTab('triage');
    window.setTimeout(() => setPublishing(false), 600);
  };

  const totalClaimAmount = claimRows.reduce((sum, r) => sum + (Number(r.billedAmount) || 0), 0);

  const handleClaimCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const targetCase = cases.find((c) => c.id === claimCaseId) || cases[0];
    const insurer = organizations.find((o) => o.id === insurerId);
    const proto = protocols.find((p) => p.id === targetCase?.protocolId);
    const validItems = claimRows
      .map((r, idx) => ({
        id: `li_${Date.now()}_${idx}`,
        category: r.category.trim() || 'Treatment',
        description: r.description.trim() || 'Hospital Service',
        billedAmount: Number(r.billedAmount) || 0,
        approvedAmount: 0,
        deductionReason: '',
        policyClauseRef: '',
      }))
      .filter((li) => li.billedAmount > 0);
    const amt = validItems.reduce((sum, li) => sum + li.billedAmount, 0);
    if (!targetCase || !insurer || amt <= 0) return;
    const slaMins = claimType === 'discharge_final' ? 180 : 60;
    onSubmitClaim({
      caseId: targetCase.id,
      patientName: targetCase.patientName,
      abhaNumber: targetCase.abhaNumber,
      hospitalId: targetCase.hospitalId,
      hospitalName: targetCase.hospitalName,
      hospitalHfrId: 'IN3310004821',
      insurerId: insurer.id,
      insurerName: insurer.name,
      icd10Code: proto?.icd10Code || 'N47.1',
      diagnosisText: targetCase.diagnosisText,
      claimType,
      policyNumber: policyNo.trim() || 'SH-PREVIEW-001',
      claimStatus: claimType === 'discharge_final' ? 'discharge_filed' : 'preauth_submitted',
      claimedAmount: amt,
      approvedAmount: 0,
      deductedAmount: 0,
      slaDueAtMs: Date.now() + slaMins * 60000,
      lineItems: validItems,
      queries: [],
      asyncAckStatus: '202_accepted_queued',
      notes: 'Submitted from Hospital NHCX/TPA Desk (preview schema · HTTP 202 queued).',
    });
    setClaimRows([
      { id: `row_${Date.now()}`, category: 'Treatment Package', description: 'Day-care Surgical Package', billedAmount: '28000' },
    ]);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {([
          ['triage', 'Post-Discharge Queue', AlertTriangle],
          ['assign', 'Assign & Publish Plan', ClipboardPlus],
          ['claims', 'Hospital NHCX / TPA Desk', ShieldCheck],
        ] as const).map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 border transition-colors ${
              activeTab === key
                ? 'bg-[#0F766E] text-white border-[#0F766E]'
                : 'bg-white text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: MONITORING QUEUE */}
      {activeTab === 'triage' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className={`${drawerCase ? 'lg:col-span-7' : 'lg:col-span-12'} bg-white border border-[#DAE6E6] rounded-2xl overflow-hidden`}>
            <div className="px-5 py-4 border-b border-[#EEF4F4] flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-[#0F2429]">
                  Post-Discharge Risk Triage Board
                </h2>
                <p className="text-xs text-[#4A6066]">
                  Red escalated cases sort automatically to the top with a 4-hour follow-up SLA.
                </p>
              </div>
              <span className="text-xs font-semibold text-[#4A6066] tabular-nums">
                {cases.length} active
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#DAE6E6] text-left text-[#4A6066] bg-[#F6FAFA]">
                    <th className="py-2.5 px-4 font-semibold">Risk</th>
                    <th className="py-2.5 px-4 font-semibold">Patient / UHID</th>
                    <th className="py-2.5 px-4 font-semibold">Diagnosis &amp; Day</th>
                    <th className="py-2.5 px-4 font-semibold">Latest Check-In</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF4F4]">
                  {rankedCases.map(({ item, latest, tier }) => {
                    const el = formatElapsedRecovery(item.procedureTimestampMs);
                    return (
                      <tr
                        key={item.id}
                        className={tier === 'red' ? 'bg-red-50/60' : tier === 'amber' ? 'bg-amber-50/40' : ''}
                      >
                        <td className="py-3 px-4 font-bold uppercase whitespace-nowrap">
                          <span className={tier === 'red' ? 'text-[#DC2626]' : tier === 'amber' ? 'text-amber-700' : 'text-[#0F766E]'}>
                            {tier === 'red' ? 'Red · Escalated' : tier === 'amber' ? 'Amber · Review' : 'Green · On Track'}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[#0F2429]">{item.patientName}</div>
                          <div className="text-[#4A6066] tabular-nums">{item.uhid}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-[#0F2429]">{item.diagnosisText}</div>
                          <div className="text-[#4A6066] tabular-nums">{el.label}</div>
                        </td>
                        <td className="py-3 px-4 text-[#4A6066] tabular-nums">
                          {latest ? (
                            <>
                              Pain {latest.painScore}/10 · {latest.temperatureF}°F
                              {latest.triggeredRedFlag && (
                                <div className="text-[#DC2626] font-semibold mt-0.5">
                                  {latest.redFlagSummary}
                                </div>
                              )}
                            </>
                          ) : (
                            'Awaiting check-in'
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCaseId(item.id);
                              if (item.id && symptomLogs.some((s) => s.caseId === item.id && s.woundPhotoDataUrl)) {
                                onLogPhotoAudit(item.id, item.patientName);
                              }
                            }}
                            className="min-h-[36px] px-3 rounded-lg bg-[#E6F4F3] text-[#0F766E] font-semibold hover:bg-teal-100"
                          >
                            Open
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Slide-over detail drawer */}
          {drawerCase && (
            <div className="lg:col-span-5 bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold text-[#0F2429]">
                    {drawerCase.item.patientName} · {drawerCase.item.uhid}
                  </h3>
                  <p className="text-xs text-[#4A6066] tabular-nums">
                    ABHA {drawerCase.item.abhaNumber} · 4h Follow-Up SLA Active
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCaseId(null)}
                  className="p-1.5 rounded-lg hover:bg-[#EEF4F4]"
                  aria-label="Close detail"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-2.5">
                  <div className="text-[11px] text-[#4A6066]">Checklist Adherence</div>
                  <div className="font-display text-lg font-bold text-[#0F766E] tabular-nums">{drawerAdherencePct}%</div>
                </div>
                <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-2.5">
                  <div className="text-[11px] text-[#4A6066]">Check-Ins Logged</div>
                  <div className="font-display text-lg font-bold text-[#0F2429] tabular-nums">{drawerCase.logs.length}</div>
                </div>
              </div>

              {chartData.length > 0 && (
                <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="text-[11px] font-semibold text-[#4A6066]">
                      {drawerMetric === 'pain' ? 'Pain (1–10) Trend' : 'Temperature (°F) Trend'}
                    </div>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => setDrawerMetric('pain')}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                          drawerMetric === 'pain' ? 'bg-[#0F766E] text-white' : 'bg-white text-[#4A6066] border border-[#DAE6E6]'
                        }`}
                      >
                        Pain
                      </button>
                      <button
                        type="button"
                        onClick={() => setDrawerMetric('temp')}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                          drawerMetric === 'temp' ? 'bg-[#DC2626] text-white' : 'bg-white text-[#4A6066] border border-[#DAE6E6]'
                        }`}
                      >
                        Temp (°F)
                      </button>
                    </div>
                  </div>
                  <div className="h-32 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <XAxis dataKey="time" tick={{ fontSize: 10 }} />
                        <YAxis domain={drawerMetric === 'pain' ? [0, 10] : [96, 104]} tick={{ fontSize: 10 }} width={28} />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey={drawerMetric}
                          stroke={drawerMetric === 'pain' ? '#0F766E' : '#DC2626'}
                          strokeWidth={2}
                          dot={{ r: 3 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* Private photo viewer notice */}
              {drawerCase.logs.some((l) => l.woundPhotoDataUrl) && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#0F2429]">
                    Private Wound Photo (access logged in DPDP audit trail · zero public URL / no anonymous GET)
                  </div>
                  {drawerCase.logs
                    .filter((l) => l.woundPhotoDataUrl)
                    .slice(0, 1)
                    .map((l) => (
                      <img
                        key={l.id}
                        src={l.woundPhotoDataUrl}
                        alt="Patient check-in wound progress"
                        className="w-full max-h-48 object-cover rounded-xl border border-[#DAE6E6]"
                      />
                    ))}
                </div>
              )}

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {drawerMessages.map((m) => (
                  <div key={m.id} className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-2.5 text-xs">
                    <div className="font-semibold text-[#0F2429]">{m.senderName}</div>
                    <div className="text-[#4A6066] mt-0.5">{m.body}</div>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="Write clinical reply to patient..."
                  value={drawerReply}
                  onChange={(e) => setDrawerReply(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!drawerReply.trim()) return;
                      onHospitalReplyMessage(drawerCase.item.id, drawerReply.trim());
                      setDrawerReply('');
                    }}
                    className="flex-1 min-h-[40px] px-3 rounded-xl bg-[#0F766E] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Send Reply
                  </button>
                  {drawerCase.tier === 'red' && (
                    <button
                      type="button"
                      onClick={() => {
                        onResolveEscalation(
                          drawerCase.item.id,
                          drawerReply.trim() || 'Escalation reviewed by surgical team. Continue prescribed care and call if symptoms return.',
                        );
                        setDrawerReply('');
                      }}
                      className="min-h-[40px] px-3 rounded-xl bg-[#0F2429] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Clear Alert
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ASSIGN & PUBLISH RECOVERY PLAN */}
      {activeTab === 'assign' && (
        <form
          onSubmit={handleAssignSubmit}
          className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4 max-w-3xl"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-[#0F2429]">
                Assign &amp; Publish Recovery Plan to Patient App
              </h2>
              <p className="text-xs text-[#4A6066] mt-0.5">
                Upload a discharge summary PDF/photo to pre-fill fields or customize protocol medications below.
              </p>
            </div>
            <div>
              <input
                ref={dischargeInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                className="hidden"
                onChange={(e) => {
                  handleDischargeUpload(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                disabled={scanningDischarge}
                onClick={() => dischargeInputRef.current?.click()}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#E6F4F3] text-[#0F766E] hover:bg-teal-100 disabled:opacity-60 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <FileUp className="w-3.5 h-3.5" />
                {scanningDischarge ? 'Scanning...' : dischargeFileLabel ? `Scanned: ${dischargeFileLabel}` : 'Scan Discharge Summary'}
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#4A6066] mb-1">Patient Full Name</label>
              <input
                type="text"
                required
                value={patName}
                onChange={(e) => setPatName(e.target.value)}
                placeholder="e.g., Senthil Velan"
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A6066] mb-1">ABHA Number</label>
              <input
                type="text"
                value={patAbha}
                onChange={(e) => setPatAbha(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A6066] mb-1">UHID</label>
              <input
                type="text"
                value={patUhid}
                onChange={(e) => setPatUhid(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A6066] mb-1">Patient Phone</label>
              <input
                type="text"
                value={patPhone}
                onChange={(e) => setPatPhone(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A6066] mb-1">Protocol Template (Published)</label>
              <select
                value={selProtoId}
                onChange={(e) => {
                  setSelProtoId(e.target.value);
                  const found = protocols.find((p) => p.id === e.target.value);
                  setSelSubtype(found?.subtypes[0] || '');
                  setDraftMeds((found?.defaultMedications || []).map((m) => ({ ...m })));
                }}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
              >
                {publishedProtocols.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.icd10Code})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A6066] mb-1">Subtype &amp; Follow-Up Date</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={selSubtype}
                  onChange={(e) => setSelSubtype(e.target.value)}
                  placeholder="Subtype"
                  className="flex-1 min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
                />
                <input
                  type="date"
                  value={followupDate}
                  onChange={(e) => setFollowupDate(e.target.value)}
                  className="min-h-[44px] px-2.5 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs tabular-nums"
                />
              </div>
            </div>
            <div className="sm:col-span-2 rounded-xl bg-[#F0FDFA] border border-teal-200 px-3.5 py-2.5 text-xs text-[#0F2429]">
              <strong>Surgeon Overrides Template:</strong> Selected template{' '}
              <span className="font-semibold text-[#0F766E]">
                {publishedProtocols.find((p) => p.id === selProtoId)?.title || 'Protocol'} (v
                {publishedProtocols.find((p) => p.id === selProtoId)?.version ?? 1})
              </span>{' '}
              serves as baseline only — surgeon custom instructions and edited medications below override app defaults in the patient tracker.
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#4A6066] mb-1">
                Surgeon Custom Instructions (Overrides Template)
              </label>
              <textarea
                rows={2}
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
              />
            </div>
          </div>

          {/* Editable Medication Schedule */}
          <div className="space-y-2 pt-2 border-t border-[#EEF4F4]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#0F2429]">
                Medication Schedule ({draftMeds.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  setDraftMeds((prev) => [
                    ...prev,
                    {
                      drugName: '',
                      dosage: '500 mg',
                      frequencyLabel: 'Twice daily',
                      scheduledTimes: ['08:00 AM', '08:00 PM'],
                      startDay: 0,
                      endDay: 5,
                      notes: 'After food',
                    },
                  ])
                }
                className="min-h-[40px] px-3.5 rounded-xl bg-[#E6F4F3] text-[#0F766E] text-xs font-semibold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Med
              </button>
            </div>
            <div className="space-y-2">
              {draftMeds.map((med, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-[#F6FAFA] border border-[#EEF4F4] rounded-xl p-2.5 text-xs">
                  <input
                    type="text"
                    placeholder="Drug name"
                    value={med.drugName}
                    onChange={(e) =>
                      setDraftMeds((prev) => prev.map((m, i) => (i === idx ? { ...m, drugName: e.target.value } : m)))
                    }
                    className="sm:col-span-4 min-h-[36px] px-2.5 rounded-lg border border-[#DAE6E6] bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Dosage"
                    value={med.dosage}
                    onChange={(e) =>
                      setDraftMeds((prev) => prev.map((m, i) => (i === idx ? { ...m, dosage: e.target.value } : m)))
                    }
                    className="sm:col-span-2 min-h-[36px] px-2.5 rounded-lg border border-[#DAE6E6] bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Frequency"
                    value={med.frequencyLabel}
                    onChange={(e) =>
                      setDraftMeds((prev) => prev.map((m, i) => (i === idx ? { ...m, frequencyLabel: e.target.value } : m)))
                    }
                    className="sm:col-span-3 min-h-[36px] px-2.5 rounded-lg border border-[#DAE6E6] bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Notes"
                    value={med.notes || ''}
                    onChange={(e) =>
                      setDraftMeds((prev) => prev.map((m, i) => (i === idx ? { ...m, notes: e.target.value } : m)))
                    }
                    className="sm:col-span-2 min-h-[36px] px-2.5 rounded-lg border border-[#DAE6E6] bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setDraftMeds((prev) => prev.filter((_, i) => i !== idx))}
                    className="sm:col-span-1 justify-self-end p-1.5 text-[#4A6066] hover:text-[#DC2626]"
                    aria-label="Remove medication"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={publishing}
            className="min-h-[44px] px-6 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] disabled:opacity-50 text-white text-sm font-semibold"
          >
            {publishing ? 'Publishing…' : 'Publish to Patient App'}
          </button>
        </form>
      )}

      {/* TAB 3: HOSPITAL NHCX / TPA DESK */}
      {activeTab === 'claims' && (
        <div className="space-y-4">
          {/* Pre-Discharge Complete-Bundle SOP Checklist (T-24h to T-1h) */}
          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-[#0F2429]">
                Pre-Discharge Complete-Bundle SOP Checklist (T-24h to T-1h IRDAI 3h Clearance)
              </div>
              <span className="text-[11px] font-semibold text-[#0F766E] tabular-nums">
                {bundleChecklist.length} / 5 docs verified
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
              {[
                ['discharge_summary', 'Signed Discharge Summary'],
                ['ot_notes', 'OT & Anaesthesia Notes'],
                ['itemized_split', 'Itemized Implant & Pharmacy Split'],
                ['diagnostic_reports', 'Diagnostic Lab & Scan Reports'],
                ['kyc_policy', 'ABHA + Policy KYC Copy'],
              ].map(([key, label]) => {
                const checked = bundleChecklist.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      setBundleChecklist((prev) =>
                        prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
                      )
                    }
                    className={`min-h-[40px] px-2.5 py-1.5 rounded-xl border text-left text-[11px] font-semibold flex items-center gap-2 transition-colors ${
                      checked
                        ? 'bg-[#E6F4F3] border-[#0F766E] text-[#0F766E]'
                        : 'bg-[#F6FAFA] border-[#DAE6E6] text-[#4A6066]'
                    }`}
                  >
                    <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${checked ? 'text-[#0F766E]' : 'text-[#9FB4B4]'}`} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form
            onSubmit={handleClaimCreate}
            className="lg:col-span-5 bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3.5"
          >
            <h2 className="font-display text-base font-bold text-[#0F2429]">
              Submit NHCX Pre-Auth / Claim
            </h2>
            <div>
              <label className="block text-xs font-medium text-[#4A6066] mb-1">Patient Case</label>
              <select
                value={claimCaseId}
                onChange={(e) => setClaimCaseId(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
              >
                {cases.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.patientName} · {c.uhid}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={claimType}
                onChange={(e) => setClaimType(e.target.value as NhcxClaimType)}
                className="min-h-[42px] px-2.5 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
              >
                <option value="cashless_preauth">Cashless Pre-Auth</option>
                <option value="interim_enhancement">Enhancement</option>
                <option value="discharge_final">Discharge Final</option>
              </select>
              <select
                value={insurerId}
                onChange={(e) => setInsurerId(e.target.value)}
                className="min-h-[42px] px-2.5 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
              >
                {organizations
                  .filter((o) => o.orgType !== 'hospital')
                  .map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
              </select>
            </div>
            <input
              type="text"
              value={policyNo}
              onChange={(e) => setPolicyNo(e.target.value)}
              placeholder="Policy number"
              className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
            />
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0F2429]">
                  Itemized Bill Lines ({claimRows.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setClaimRows((prev) => [
                      ...prev,
                      { id: `row_${Date.now()}`, category: 'Pharmacy', description: '', billedAmount: '0' },
                    ])
                  }
                  className="text-[11px] font-semibold text-[#0F766E] inline-flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  Add Row
                </button>
              </div>
              {claimRows.map((row) => (
                <div key={row.id} className="grid grid-cols-12 gap-1.5 items-center">
                  <input
                    type="text"
                    value={row.category}
                    onChange={(e) =>
                      setClaimRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, category: e.target.value } : r)))
                    }
                    placeholder="Category"
                    className="col-span-4 min-h-[38px] px-2 rounded-lg border border-[#DAE6E6] bg-[#F6FAFA] text-[11px]"
                  />
                  <input
                    type="text"
                    value={row.description}
                    onChange={(e) =>
                      setClaimRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, description: e.target.value } : r)))
                    }
                    placeholder="Description"
                    className="col-span-4 min-h-[38px] px-2 rounded-lg border border-[#DAE6E6] bg-[#F6FAFA] text-[11px]"
                  />
                  <input
                    type="number"
                    min={0}
                    value={row.billedAmount}
                    onChange={(e) =>
                      setClaimRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, billedAmount: e.target.value } : r)))
                    }
                    placeholder="₹"
                    className="col-span-3 min-h-[38px] px-2 rounded-lg border border-[#DAE6E6] bg-[#F6FAFA] text-[11px] tabular-nums"
                  />
                  <button
                    type="button"
                    disabled={claimRows.length <= 1}
                    onClick={() => setClaimRows((prev) => prev.filter((r) => r.id !== row.id))}
                    className="col-span-1 justify-self-center p-1 text-[#4A6066] hover:text-[#DC2626] disabled:opacity-30"
                    aria-label="Remove line item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <div className="text-right text-xs font-bold text-[#0F2429] tabular-nums pt-1">
                Total Claimed: {formatINRSimple(totalClaimAmount)}
              </div>
            </div>
            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[#0F766E] text-white text-xs font-semibold"
            >
              Submit NHCX Envelope (Preview)
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {claims.map((claim) => {
              const sla = getSlaStatus(claim.slaDueAtMs);
              const showJson = fhirPreviewId === claim.id;
              return (
                <div key={claim.id} className="bg-white border border-[#DAE6E6] rounded-2xl p-4 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2 text-xs">
                    <div>
                      <div className="font-bold text-[#0F2429]">
                        {claim.id} · {claim.patientName}
                      </div>
                      <div className="text-[#4A6066]">
                        {claim.insurerName} · {claim.claimType.replace('_', ' ')} · {formatINRSimple(claim.claimedAmount)}
                      </div>
                    </div>
                    <div className="text-right tabular-nums">
                      <div className="font-semibold text-[#0F766E]">{claim.claimStatus.replace('_', ' ')}</div>
                      <div className="text-[11px] text-[#4A6066] inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {sla.label}
                      </div>
                    </div>
                  </div>

                  {claim.queries.filter((q) => q.status === 'open').map((q) => (
                    <div key={q.id} className="rounded-xl bg-amber-50 border border-amber-200 p-3 space-y-2 text-xs">
                      <div className="font-semibold text-amber-900">
                        Open Query: {q.requiredDocType}
                      </div>
                      <p className="text-amber-900/90">{q.queryText}</p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Hospital TPA response..."
                          value={queryTextMap[q.id] || ''}
                          onChange={(e) => setQueryTextMap((p) => ({ ...p, [q.id]: e.target.value }))}
                          className="flex-1 min-h-[38px] px-3 rounded-lg border border-amber-300 bg-white text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            onRespondClaimQuery(
                              claim.id,
                              q.id,
                              queryTextMap[q.id] || 'Uploaded verified OT note & ID packet from hospital TPA desk.',
                              'Hospital_TPA_OT_Note.pdf',
                            );
                            setQueryTextMap((p) => ({ ...p, [q.id]: '' }));
                          }}
                          className="min-h-[38px] px-3 rounded-lg bg-[#0F766E] text-white font-semibold"
                        >
                          Reply
                        </button>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => {
                      setFhirPreviewId(showJson ? null : claim.id);
                      if (!showJson) onNotify('Viewing NHCX / FHIR R4 preview envelope.');
                    }}
                    className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    {showJson ? 'Hide' : 'Preview'} FHIR / NHCX JSON Packet
                  </button>
                  {showJson && (
                    <pre className="rounded-xl bg-[#0F2429] text-teal-100 p-3 text-[11px] overflow-x-auto max-h-60 font-mono">
                      {JSON.stringify(
                        buildFhirClaimPacket(claim, cases.find((c) => c.id === claim.caseId)),
                        null,
                        2,
                      )}
                    </pre>
                  )}
                  <div className="text-[11px] text-[#4A6066] inline-flex items-center gap-1">
                    <FileText className="w-3 h-3" />
                    ICD-10 {claim.icd10Code} · HFR {claim.hospitalHfrId}
                  </div>
                </div>
              );
            })}
          </div>
          </div>
        </div>
      )}
    </div>
  );
}
