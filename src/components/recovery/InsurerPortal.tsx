import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Code2,
  HelpCircle,
  Scale,
} from 'lucide-react';
import {
  buildFhirClaimPacket,
  computeClaimTotalsPaise,
  formatINRPaise,
  formatINRSimple,
  getSlaStatus,
  validateNhcxClaimPacket,
} from '../../lib/recoveryEngine';
import type {
  ClaimLineItem,
  ConsentAuditLog,
  InsuranceClaim,
  NhcxClaimStatus,
  PatientRecoveryCase,
} from '../../types';

interface InsurerPortalProps {
  claims: InsuranceClaim[];
  cases: PatientRecoveryCase[];
  auditLogs: ConsentAuditLog[];
  onRaiseQuery: (claimId: string, requiredDocType: string, queryText: string) => void;
  onAdjudicateClaim: (
    claimId: string,
    decision: 'approved' | 'partial_approved' | 'rejected' | 'settled',
    updatedItems: ClaimLineItem[],
    note: string,
    utrNumber?: string,
    expectedVersion?: number,
  ) => void;
}

type QueueFilter = 'all' | 'preauth' | 'query' | 'discharge' | 'reimbursement' | 'completed';

export function InsurerPortal({
  claims,
  cases,
  auditLogs,
  onRaiseQuery,
  onAdjudicateClaim,
}: InsurerPortalProps) {
  const [filter, setFilter] = useState<QueueFilter>('all');
  const [selectedId, setSelectedId] = useState<string>(claims[0]?.id || '');
  const [rightTab, setRightTab] = useState<'query' | 'adjudicate' | 'audit'>('query');
  const [showFhir, setShowFhir] = useState(false);

  // Query Engine state
  const [docType, setDocType] = useState('OT Notes');
  const [queryText, setQueryText] = useState('');

  // Adjudication state
  const [decision, setDecision] = useState<'approved' | 'partial_approved' | 'rejected' | 'settled'>('partial_approved');
  const [adjNote, setAdjNote] = useState('');
  const [utrInput, setUtrInput] = useState('');
  const [draftItems, setDraftItems] = useState<Record<string, { approved: number; reason: string; clause: string }>>({});

  const filteredClaims = useMemo(() => {
    return claims.filter((c) => {
      if (filter === 'all') return true;
      if (filter === 'preauth') return c.claimStatus === 'preauth_submitted';
      if (filter === 'query') return c.claimStatus === 'query_raised';
      if (filter === 'discharge') return c.claimStatus === 'discharge_filed';
      if (filter === 'reimbursement') return c.claimType === 'reimbursement';
      if (filter === 'completed') return ['approved', 'partial_approved', 'settled', 'rejected'].includes(c.claimStatus);
      return true;
    });
  }, [claims, filter]);

  const activeClaim = claims.find((c) => c.id === selectedId) || filteredClaims[0] || claims[0];
  const activeCase = activeClaim ? cases.find((cs) => cs.id === activeClaim.caseId) : undefined;
  const claimAudits = useMemo(
    () => auditLogs.filter((a) => !activeClaim || a.resourceId === activeClaim.id || a.subjectPatientName === activeClaim.patientName),
    [auditLogs, activeClaim],
  );

  const pendingCount = claims.filter((c) => ['preauth_submitted', 'query_raised', 'discharge_filed'].includes(c.claimStatus)).length;
  const openQueriesCount = claims.reduce((sum, c) => sum + c.queries.filter((q) => q.status === 'open').length, 0);
  const queriesOver24h = claims.reduce(
    (sum, c) => sum + c.queries.filter((q) => q.status === 'open' && Date.now() - q.createdAtMs > 86400000).length,
    0,
  );
  const approvedTodayVal = claims.reduce((sum, c) => sum + c.approvedAmount, 0);

  const getItemDraft = (li: ClaimLineItem) => {
    return (
      draftItems[li.id] || {
        approved: li.approvedAmount > 0 ? li.approvedAmount : li.billedAmount,
        reason: li.deductionReason || '',
        clause: li.policyClauseRef || '',
      }
    );
  };

  const [queryError, setQueryError] = useState('');
  const [adjError, setAdjError] = useState('');

  const handleApplyAdjudication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClaim) return;
    setAdjError('');

    if (decision === 'settled' && utrInput.trim().length < 6) {
      setAdjError('Enter a valid Bank UTR Number (min 6 characters) before marking Claim Settled (UTR Paid).');
      return;
    }

    if (decision === 'rejected') {
      const hasLineReason = activeClaim.lineItems.some((li) => getItemDraft(li).reason.trim().length > 0);
      if (!hasLineReason && !adjNote.trim()) {
        setAdjError('Enter a rejection reason or policy citation before rejecting this claim.');
        return;
      }
    }

    if (decision === 'partial_approved') {
      const missingDeductionReason = activeClaim.lineItems.some((li) => {
        const d = getItemDraft(li);
        const approved = Math.max(0, Math.min(li.billedAmount, Number(d.approved) || 0));
        return li.billedAmount - approved > 0 && !d.reason.trim() && !adjNote.trim();
      });
      if (missingDeductionReason) {
        setAdjError('Every deducted line item requires a deduction reason & policy clause reference.');
        return;
      }
    }

    const nextItems: ClaimLineItem[] = activeClaim.lineItems.map((li) => {
      const d = getItemDraft(li);
      const approved =
        decision === 'approved' || decision === 'settled'
          ? li.billedAmount
          : decision === 'rejected'
            ? 0
            : Math.max(0, Math.min(li.billedAmount, Number(d.approved) || 0));
      const deducted = Math.round((li.billedAmount - approved) * 100) / 100;
      return {
        ...li,
        approvedAmount: approved,
        deductionReason:
          deducted > 0
            ? d.reason.trim() || adjNote.trim() || 'Policy exclusion / non-payable deduction'
            : '',
        policyClauseRef:
          deducted > 0 ? d.clause.trim() || 'Clause 4.2 · Policy Terms' : '',
      };
    });

    onAdjudicateClaim(
      activeClaim.id,
      decision,
      nextItems,
      adjNote.trim(),
      decision === 'settled' ? utrInput.trim() : undefined,
      activeClaim.version ?? 1,
    );
    setAdjNote('');
    if (decision === 'settled') setUtrInput('');
  };

  const statusTone = (status: NhcxClaimStatus) => {
    if (status === 'query_raised') return 'text-amber-700';
    if (status === 'rejected') return 'text-[#DC2626]';
    if (status === 'approved' || status === 'settled') return 'text-[#0F766E]';
    return 'text-[#0F2429]';
  };

  return (
    <div className="space-y-4">
      {/* KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Pending Claims', value: String(pendingCount) },
          { label: 'Queries Open / >24h', value: `${openQueriesCount} / ${queriesOver24h}` },
          { label: 'Target TAT (Pre-Auth / Discharge)', value: '1h / 3h' },
          { label: 'Approved Value', value: formatINRSimple(approvedTodayVal) },
        ].map((k) => (
          <div key={k.label} className="bg-white border border-[#DAE6E6] rounded-2xl p-4">
            <div className="text-[11px] font-medium text-[#4A6066]">{k.label}</div>
            <div className="font-display text-xl font-bold text-[#0F2429] tabular-nums mt-0.5">
              {k.value}
            </div>
          </div>
        ))}
      </div>

      {/* Queue filter tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {([
          ['all', 'All Claims'],
          ['preauth', 'New Pre-Auth'],
          ['query', 'Query Pending'],
          ['discharge', 'Discharge Clearance'],
          ['reimbursement', 'Reimbursement'],
          ['completed', 'Completed'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
              filter === key
                ? 'bg-[#0F766E] text-white border-[#0F766E]'
                : 'bg-white text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Claims Table */}
      <div className="bg-white border border-[#DAE6E6] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-[#F6FAFA] border-b border-[#DAE6E6] text-left text-[#4A6066]">
                <th className="py-2.5 px-4 font-semibold">Claim ID</th>
                <th className="py-2.5 px-4 font-semibold">Patient / Hospital</th>
                <th className="py-2.5 px-4 font-semibold">Type &amp; ICD-10</th>
                <th className="py-2.5 px-4 font-semibold text-right">Claimed</th>
                <th className="py-2.5 px-4 font-semibold">Status</th>
                <th className="py-2.5 px-4 font-semibold">SLA Clock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4F4]">
              {filteredClaims.map((c) => {
                const sla = getSlaStatus(c.slaDueAtMs);
                const selected = activeClaim?.id === c.id;
                return (
                  <tr
                    key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    className={`cursor-pointer transition-colors ${
                      selected ? 'bg-[#E6F4F3]/50' : 'hover:bg-[#F6FAFA]'
                    }`}
                  >
                    <td className="py-3 px-4 font-semibold text-[#0F2429] tabular-nums">{c.id}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#0F2429]">{c.patientName}</div>
                      <div className="text-[#4A6066]">{c.hospitalName}</div>
                    </td>
                    <td className="py-3 px-4 text-[#4A6066]">
                      {c.claimType.replace('_', ' ')} · {c.icd10Code}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-[#0F2429] tabular-nums">
                      {formatINRSimple(c.claimedAmount)}
                    </td>
                    <td className={`py-3 px-4 font-semibold ${statusTone(c.claimStatus)}`}>
                      {c.claimStatus.replace('_', ' ')}
                    </td>
                    <td className={`py-3 px-4 font-semibold tabular-nums ${
                      sla.tone === 'overdue' ? 'text-[#DC2626]' : sla.tone === 'warn' ? 'text-amber-700' : 'text-[#0F766E]'
                    }`}>
                      <Clock className="w-3.5 h-3.5 inline mr-1" />
                      {sla.label}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Split-Pane Case Review & Adjudication Workspace */}
      {activeClaim && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Pane: Policy Snapshot, Line Items, FHIR Packet */}
          <div className="lg:col-span-6 bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4 lg:max-h-[75vh] lg:overflow-y-auto">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-[#0F2429]">
                  {activeClaim.id} · {activeClaim.patientName}
                </h3>
                <p className="text-xs text-[#4A6066] mt-0.5 tabular-nums">
                  Policy {activeClaim.policyNumber} · HFR {activeClaim.hospitalHfrId} · ABHA {activeClaim.abhaNumber}
                </p>
                <div className="mt-1 flex flex-wrap gap-2 text-[11px]">
                  <span className="font-semibold text-[#0F766E]">
                    Version v{activeClaim.version ?? 1}
                  </span>
                  {activeClaim.claimStatus === 'settled' && activeClaim.utrNumber && (
                    <span className="font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md tabular-nums">
                      UTR Paid: {activeClaim.utrNumber}
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowFhir((v) => !v)}
                className="min-h-[36px] px-3 rounded-lg border border-[#DAE6E6] text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1"
              >
                <Code2 className="w-3.5 h-3.5" />
                FHIR JSON
              </button>
            </div>

            {showFhir && (() => {
              const packet = buildFhirClaimPacket(activeClaim, activeCase);
              const check = validateNhcxClaimPacket(packet);
              return (
                <div className="space-y-2">
                  <div
                    className={`rounded-xl border px-3 py-2 text-[11px] font-semibold flex flex-wrap items-center justify-between gap-2 ${
                      check.valid
                        ? 'bg-[#E6F4F3] border-[#0F766E]/40 text-[#0F766E]'
                        : 'bg-[#FEF2F2] border-red-300 text-[#DC2626]'
                    }`}
                  >
                    <span>
                      NHCX Check: HTTP {check.httpStatus} · outcome=&quot;{packet.outcome}&quot; · SLA {packet.acknowledgement.targetSlaSeconds}s
                    </span>
                    <span>{check.valid ? 'Ready (Valid ABHA & outcome)' : check.errors.join(' ')}</span>
                  </div>
                  <pre className="rounded-xl bg-[#0F2429] text-teal-100 p-3 text-[11px] overflow-x-auto max-h-56 font-mono">
                    {JSON.stringify(packet, null, 2)}
                  </pre>
                </div>
              );
            })()}

            <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3 text-xs space-y-1">
              <div className="font-semibold text-[#0F2429]">{activeClaim.diagnosisText}</div>
              <div className="text-[#4A6066]">
                Attachment: {activeCase?.dischargeSummaryName || 'Pre-Auth Clinical Sheet'} · ICD-10 {activeClaim.icd10Code}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#DAE6E6] text-left text-[#4A6066]">
                    <th className="py-2 pr-2 font-semibold">Item</th>
                    <th className="py-2 pr-2 font-semibold text-right">Billed</th>
                    <th className="py-2 font-semibold text-right">Approved</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF4F4]">
                  {activeClaim.lineItems.map((li) => (
                    <tr key={li.id}>
                      <td className="py-2.5 pr-2">
                        <div className="font-medium text-[#0F2429]">{li.description}</div>
                        <div className="text-[11px] text-[#4A6066]">{li.category}</div>
                        {li.deductionReason && (
                          <div className="text-[11px] text-amber-800 mt-0.5">
                            {li.deductionReason} ({li.policyClauseRef})
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 pr-2 text-right tabular-nums">{formatINRSimple(li.billedAmount)}</td>
                      <td className="py-2.5 text-right tabular-nums font-semibold text-[#0F766E]">
                        {formatINRSimple(li.approvedAmount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {(() => {
              const totals = computeClaimTotalsPaise(activeClaim.lineItems);
              return (
                <div className="rounded-xl bg-[#F6FAFA] border border-[#DAE6E6] p-3 flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                  <span>Billed: <strong className="text-[#0F2429]">{formatINRPaise(totals.claimedAmount)}</strong></span>
                  <span>Approved: <strong className="text-[#0F766E]">{formatINRPaise(totals.approvedAmount)}</strong></span>
                  <span>Deducted: <strong className="text-amber-800">{formatINRPaise(totals.deductedAmount)}</strong></span>
                </div>
              );
            })()}
          </div>

          {/* Right Pane: Raise Query | Adjudicate | Audit */}
          <div className="lg:col-span-6 bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4 lg:max-h-[75vh] lg:overflow-y-auto">
            <div className="grid grid-cols-3 gap-1.5">
              {([
                ['query', 'Raise Query', HelpCircle],
                ['adjudicate', 'Adjudicate', Scale],
                ['audit', 'Audit Log', CheckCircle2],
              ] as const).map(([key, label, Icon]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setRightTab(key)}
                  className={`min-h-[42px] rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 border ${
                    rightTab === key
                      ? 'bg-[#0F766E] text-white border-[#0F766E]'
                      : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>

            {rightTab === 'query' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const clean = queryText.trim();
                  if (clean.length < 15) {
                    setQueryError('Describe the missing document clearly (at least 15 characters).');
                    return;
                  }
                  setQueryError('');
                  onRaiseQuery(activeClaim.id, docType, clean);
                  setQueryText('');
                }}
                className="space-y-3"
              >
                <p className="text-xs text-[#4A6066]">
                  Itemized queries notify both the Hospital TPA Desk and Patient Tracker simultaneously.
                </p>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
                >
                  <option value="OT Notes">OT Notes</option>
                  <option value="Lab Report">Lab Report</option>
                  <option value="Itemized Pharmacy Breakup">Itemized Pharmacy Breakup</option>
                  <option value="KYC / Policy Copy">KYC / Policy Copy</option>
                </select>
                <textarea
                  rows={3}
                  required
                  value={queryText}
                  onChange={(e) => {
                    setQueryText(e.target.value);
                    if (queryError) setQueryError('');
                  }}
                  placeholder="Describe the exact document or clarification required (min 15 chars)..."
                  className="w-full px-3 py-2.5 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
                />
                {queryError && (
                  <p className="text-[11px] font-semibold text-[#DC2626]">{queryError}</p>
                )}
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold"
                >
                  Send Query to Hospital &amp; Patient
                </button>
              </form>
            )}

            {rightTab === 'adjudicate' && (
              <form onSubmit={handleApplyAdjudication} className="space-y-3.5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {([
                    ['approved', 'Approve Full'],
                    ['partial_approved', 'Partial'],
                    ['settled', 'Settle Final'],
                    ['rejected', 'Reject'],
                  ] as const).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setDecision(val)}
                      className={`min-h-[40px] rounded-xl text-xs font-semibold border ${
                        decision === val
                          ? val === 'rejected'
                            ? 'bg-[#DC2626] text-white border-[#DC2626]'
                            : 'bg-[#0F766E] text-white border-[#0F766E]'
                          : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {(decision === 'partial_approved' || decision === 'rejected') && (
                  <div className="space-y-2.5">
                    {activeClaim.lineItems.map((li) => {
                      const d = getItemDraft(li);
                      return (
                        <div key={li.id} className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3 space-y-2 text-xs">
                          <div className="flex items-center justify-between gap-2 font-semibold text-[#0F2429]">
                            <span>{li.description}</span>
                            <span className="tabular-nums">Billed {formatINRSimple(li.billedAmount)}</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <input
                              type="number"
                              min={0}
                              max={li.billedAmount}
                              disabled={decision === 'rejected'}
                              value={decision === 'rejected' ? 0 : d.approved}
                              onChange={(e) =>
                                setDraftItems((p) => ({
                                  ...p,
                                  [li.id]: { ...d, approved: Number(e.target.value) },
                                }))
                              }
                              placeholder="Approved ₹"
                              className="min-h-[38px] px-2.5 rounded-lg border border-[#DAE6E6] bg-white disabled:bg-[#EEF4F4] tabular-nums"
                            />
                            <input
                              type="text"
                              value={d.reason}
                              onChange={(e) =>
                                setDraftItems((p) => ({
                                  ...p,
                                  [li.id]: { ...d, reason: e.target.value },
                                }))
                              }
                              placeholder={decision === 'rejected' ? 'Rejection reason' : 'Deduction reason'}
                              className="min-h-[38px] px-2.5 rounded-lg border border-[#DAE6E6] bg-white"
                            />
                            <input
                              type="text"
                              value={d.clause}
                              onChange={(e) =>
                                setDraftItems((p) => ({
                                  ...p,
                                  [li.id]: { ...d, clause: e.target.value },
                                }))
                              }
                              placeholder="Clause ref"
                              className="min-h-[38px] px-2.5 rounded-lg border border-[#DAE6E6] bg-white"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {decision === 'settled' && (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 space-y-1.5">
                    <label className="block text-[11px] font-bold text-emerald-900">
                      Bank Settlement UTR Reference (Required for Final Payout)
                    </label>
                    <input
                      type="text"
                      value={utrInput}
                      onChange={(e) => {
                        setUtrInput(e.target.value);
                        if (adjError) setAdjError('');
                      }}
                      placeholder="e.g., UTR20261228AXIS9941"
                      className="w-full min-h-[40px] px-3 rounded-xl border border-emerald-300 bg-white text-xs font-mono text-[#0F2429]"
                    />
                  </div>
                )}

                <input
                  type="text"
                  value={adjNote}
                  onChange={(e) => {
                    setAdjNote(e.target.value);
                    if (adjError) setAdjError('');
                  }}
                  placeholder={decision === 'rejected' ? 'Required: Rejection reason / policy clause...' : 'Adjudication remark / IRDAI justification...'}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
                />
                {adjError && (
                  <p className="text-[11px] font-semibold text-[#DC2626]">{adjError}</p>
                )}
                <button
                  type="submit"
                  className="w-full min-h-[44px] rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold"
                >
                  {decision === 'settled' ? 'Confirm UTR Settlement (Paid)' : 'Save Decision & Notify Parties'}
                </button>
              </form>
            )}

            {rightTab === 'audit' && (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {claimAudits.map((a) => (
                  <div key={a.id} className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-2.5 text-xs">
                    <div className="font-semibold text-[#0F2429]">
                      {a.actorName} · {a.action}
                    </div>
                    <div className="text-[#4A6066] mt-0.5">{a.consentPurpose}</div>
                    <div className="text-[10px] text-[#4A6066] mt-1 tabular-nums">
                      {new Date(a.createdAtMs).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
