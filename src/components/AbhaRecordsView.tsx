import { useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Download,
  FileScan,
  FileText,
  IdCard,
  Loader2,
  Plus,
  QrCode,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { QrPassModal } from './shared/QrPassModal';
import type {
  AbhaIdentity,
  HealthRecord,
  HealthReportType,
  InsuranceKycRecord,
  ReportMetric,
  ReportSourceSystem,
} from '../types';
import { isValidAbhaFormat, normalizeAbhaInput } from '../lib/recoveryEngine';

interface AbhaRecordsViewProps {
  abha: AbhaIdentity;
  records: HealthRecord[];
  insuranceKyc: InsuranceKycRecord;
  patientName: string;
  isSignedIn: boolean;
  onSaveAbha: (next: AbhaIdentity) => void;
  onAddRecord: (record: Omit<HealthRecord, 'id' | 'ownerId' | 'createdAtMs' | 'updatedAtMs'>) => Promise<void>;
  onToggleRecordConsent: (record: HealthRecord) => Promise<void>;
  onDeleteRecord: (record: HealthRecord) => Promise<void>;
  onSaveInsuranceKyc: (next: InsuranceKycRecord) => Promise<void>;
  onNotify: (msg: string, tone?: 'ok' | 'alert') => void;
}

const REPORT_TYPE_LABELS: Record<HealthReportType, string> = {
  blood_test: 'Blood Test',
  xray_imaging: 'X-Ray / Scan',
  urine_test: 'Urine Test',
  prescription: 'Prescription',
  discharge_summary: 'Discharge Summary',
  health_check: 'Health Check',
};

const SOURCE_SYSTEMS: ReportSourceSystem[] = [
  'ABHA / ABDM',
  'CMCHIS (State)',
  'PM-JAY (Central)',
  'Hospital Direct',
];

const INSURERS = [
  'Star Health & Allied Insurance',
  'HDFC ERGO General Insurance',
  'ICICI Lombard Health',
  'New India Assurance',
  'United India Insurance',
  'CMCHIS (Tamil Nadu Chief Minister Scheme)',
  'PM-JAY (Ayushman Bharat)',
  'CGHS / ECHS',
  'Care Health Insurance',
  'Other Insurer / TPA',
];

const PRE_AUTH_DOCS = [
  { id: 'govt_id', label: 'Aadhaar / Govt. Photo ID (Masked copy)' },
  { id: 'health_card', label: 'Insurance E-Card / CMCHIS / PM-JAY Card' },
  { id: 'doctor_note', label: 'Consulting Doctor Admission / Test Advice' },
  { id: 'past_reports', label: 'Initial Lab / X-Ray / Urine Reports' },
  { id: 'estimate_letter', label: 'Hospital Treatment Cost Estimate' },
  { id: 'nominee_consent', label: 'Signed Guardian / Attender Authorization' },
];

export function AbhaRecordsView({
  abha,
  records,
  insuranceKyc,
  patientName,
  isSignedIn,
  onSaveAbha,
  onAddRecord,
  onToggleRecordConsent,
  onDeleteRecord,
  onSaveInsuranceKyc,
  onNotify,
}: AbhaRecordsViewProps) {
  const [section, setSection] = useState<'records' | 'abha' | 'kyc'>('records');
  const [abhaDraft, setAbhaDraft] = useState<AbhaIdentity>(abha);
  const [abhaError, setAbhaError] = useState('');
  const [showAbhaQr, setShowAbhaQr] = useState(false);
  const [kycDraft, setKycDraft] = useState<InsuranceKycRecord>(insuranceKyc);
  const [typeFilter, setTypeFilter] = useState<'all' | HealthReportType>('all');

  // Scanner states
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [scanSource, setScanSource] = useState<ReportSourceSystem>('ABHA / ABDM');
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState('');
  const [scannedPreview, setScannedPreview] = useState<{
    reportTitle: string;
    reportType: HealthReportType;
    facilityName: string;
    patientName: string;
    reportDate: string;
    summary: string;
    recommendedFollowUp: string;
    metrics: ReportMetric[];
    fileName: string;
  } | null>(null);
  const [savingScan, setSavingScan] = useState(false);

  // Manual quick entry toggle
  const [showManual, setShowManual] = useState(false);
  const [manualTitle, setManualTitle] = useState('');
  const [manualType, setManualType] = useState<HealthReportType>('blood_test');
  const [manualFacility, setManualFacility] = useState('');
  const [manualDate, setManualDate] = useState(new Date().toISOString().slice(0, 10));
  const [manualSummary, setManualSummary] = useState('');

  const filteredRecords = records.filter((r) => typeFilter === 'all' || r.reportType === typeFilter);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScanError('');
    setScannedPreview(null);

    if (file.size > 8 * 1024 * 1024) {
      setScanError('File must be smaller than 8 MB.');
      return;
    }

    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!allowed.includes(file.type)) {
      setScanError('Please upload a JPG, PNG, WebP image, or PDF medical report.');
      return;
    }

    setScanning(true);
    try {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = String(reader.result || '');
          const commaIdx = result.indexOf(',');
          resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
        };
        reader.onerror = () => reject(new Error('Could not read the selected file.'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/scan-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          mimeType: file.type,
          base64Data,
          sourceSystem: scanSource,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.report) {
        throw new Error(data.error || 'Report scanning failed. Please check the file and try again.');
      }

      setScannedPreview({
        ...data.report,
        fileName: file.name.slice(0, 120),
      });
      onNotify('Medical report scanned and extracted. Review before saving.');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to scan medical report.';
      setScanError(message);
    } finally {
      setScanning(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveScanned = async () => {
    if (!scannedPreview) return;
    setSavingScan(true);
    try {
      await onAddRecord({
        reportTitle: scannedPreview.reportTitle,
        reportType: scannedPreview.reportType,
        sourceSystem: scanSource,
        facilityName: scannedPreview.facilityName || 'Hospital / Lab',
        patientName: scannedPreview.patientName || patientName,
        reportDate: scannedPreview.reportDate || new Date().toISOString().slice(0, 10),
        summary: scannedPreview.summary,
        recommendedFollowUp: scannedPreview.recommendedFollowUp,
        abhaNumberRef: abhaDraft.abhaNumber || 'Not linked',
        metrics: scannedPreview.metrics || [],
        consentSharedWithCompanion: abhaDraft.consentToShare,
        fileName: scannedPreview.fileName,
      });
      setScannedPreview(null);
    } finally {
      setSavingScan(false);
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTitle.trim()) return;
    await onAddRecord({
      reportTitle: manualTitle.trim().slice(0, 120),
      reportType: manualType,
      sourceSystem: scanSource,
      facilityName: manualFacility.trim().slice(0, 120) || 'Chennai Hospital / Lab',
      patientName,
      reportDate: manualDate,
      summary: manualSummary.trim().slice(0, 800) || 'Manually linked health record.',
      recommendedFollowUp: 'Discuss with your doctor during the next visit.',
      abhaNumberRef: abhaDraft.abhaNumber || 'Not linked',
      metrics: [],
      consentSharedWithCompanion: abhaDraft.consentToShare,
      fileName: 'Manual Entry',
    });
    setManualTitle('');
    setManualFacility('');
    setManualSummary('');
    setShowManual(false);
  };

  const handleExportFhirJson = () => {
    const bundle = {
      resourceType: 'Bundle',
      type: 'document',
      timestamp: new Date().toISOString(),
      meta: {
        profile: ['https://nrces.in/ndhm/fhir/r4/StructureDefinition/DocumentBundle'],
        note: 'ABDM-structured summary exported from Manitha Neeyam',
      },
      patient: {
        name: patientName,
        abhaNumber: abhaDraft.abhaNumber,
        abhaAddress: abhaDraft.abhaAddress,
        cmchisCardId: abhaDraft.cmchisCardId,
        pmjayId: abhaDraft.pmjayId,
      },
      insurancePreAuth: {
        insurerName: kycDraft.insurerName,
        schemeType: kycDraft.schemeType,
        policyNumber: kycDraft.policyNumber,
        kycStatus: kycDraft.kycStatus,
      },
      entry: records.map((r) => ({
        resource: {
          resourceType: 'DiagnosticReport',
          id: r.id,
          status: 'final',
          code: { text: r.reportTitle },
          effectiveDateTime: r.reportDate,
          performer: [{ display: r.facilityName }],
          conclusion: r.summary,
          sourceSystem: r.sourceSystem,
          observations: r.metrics,
        },
      })),
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `manitha-neeyam-abha-bundle-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('ABDM-structured JSON health summary downloaded.');
  };

  const toggleDoc = (docId: string) => {
    const exists = kycDraft.docsChecklist.includes(docId);
    const next = exists
      ? kycDraft.docsChecklist.filter((d) => d !== docId)
      : [...kycDraft.docsChecklist, docId];
    setKycDraft((prev) => ({ ...prev, docsChecklist: next }));
  };

  const handleRunKycCheck = async () => {
    const issues: string[] = [];
    if (!kycDraft.policyNumber.trim() && kycDraft.schemeType !== 'PM-JAY (Central)') {
      issues.push('policy number');
    }
    if (!/^\d{4}$/.test(kycDraft.aadhaarLast4.trim())) {
      issues.push('last 4 digits of Aadhaar');
    }
    const cleanPan = kycDraft.maskedPan.trim().toUpperCase();
    if (cleanPan && !/^[A-Z]{5}\d{4}[A-Z]$/.test(cleanPan) && !cleanPan.includes('*')) {
      issues.push('valid PAN format (e.g. ABCDE1234F or XXXX1234F)');
    }
    if (!kycDraft.agentName.trim()) {
      issues.push('hospital insurance agent name');
    }
    if (kycDraft.docsChecklist.length < 4) {
      issues.push('at least 4 pre-auth documents checked');
    }

    const nextStatus = issues.length === 0 ? 'ready_for_tpa' : 'action_needed';
    const checkNote =
      issues.length === 0
        ? 'Format & document readiness passed. Ready to share with hospital TPA / insurance agent for official verification.'
        : `Complete missing items before TPA submission: ${issues.join(', ')}.`;

    const updated: InsuranceKycRecord = {
      ...kycDraft,
      maskedPan: cleanPan,
      kycStatus: nextStatus,
      checkNote,
      updatedAtMs: Date.now(),
    };
    setKycDraft(updated);
    await onSaveInsuranceKyc(updated);
  };

  const handleSaveAbhaClick = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = normalizeAbhaInput(abhaDraft.abhaNumber);
    if (cleaned && !isValidAbhaFormat(cleaned)) {
      setAbhaError('Use 14-digit ABHA format: XX-XXXX-XXXX-XXXX');
      onNotify('Check your 14-digit ABHA format (XX-XXXX-XXXX-XXXX).', 'alert');
      return;
    }
    setAbhaError('');
    const updated: AbhaIdentity = {
      ...abhaDraft,
      abhaNumber: cleaned,
      lastSyncedLabel: `Saved ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`,
    };
    setAbhaDraft(updated);
    onSaveAbha(updated);
  };

  return (
    <div className="space-y-6">
      {/* Header & Segmented Switcher */}
      <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#0F2429] tracking-tight">
            ABHA Health Records &amp; Insurance KYC
          </h1>
          <p className="text-sm text-[#4A6066] mt-0.5 max-w-2xl">
            Scan lab reports into your State (CMCHIS) &amp; Central (ABHA / PM-JAY) record locker and run KYC readiness checks for your hospital insurance agent.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-1 p-1 bg-[#EEF4F4] rounded-xl shrink-0">
          {([
            ['records', 'Scan & Reports'],
            ['abha', 'ABHA & IDs'],
            ['kyc', 'Insurance KYC'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSection(key)}
              className={`min-h-[40px] px-3 sm:px-4 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                section === key
                  ? 'bg-white text-[#0F2429] shadow-sm'
                  : 'text-[#4A6066] hover:text-[#0F2429]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Section 1: Scan & Integrate Medical Reports */}
      {section === 'records' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Report Scanner */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2 text-[#0F766E]">
                <FileScan className="w-5 h-5" />
                <h2 className="font-display text-base font-bold text-[#0F2429]">
                  Scan &amp; Integrate Medical Report
                </h2>
              </div>
              <p className="text-xs text-[#4A6066] leading-relaxed">
                Upload a photo or PDF of a blood test, X-ray report, urine test, prescription, or discharge summary to automatically extract key metrics into your health locker.
              </p>

              <div>
                <label htmlFor="report-source" className="block text-xs font-medium text-[#4A6066] mb-1.5">
                  Target Record System
                </label>
                <select
                  id="report-source"
                  value={scanSource}
                  onChange={(e) => setScanSource(e.target.value as ReportSourceSystem)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                >
                  {SOURCE_SYSTEMS.map((sys) => (
                    <option key={sys} value={sys}>
                      {sys}
                    </option>
                  ))}
                </select>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                capture="environment"
                onChange={handleFileChange}
                className="hidden"
                aria-label="Upload or scan medical report"
              />

              <button
                type="button"
                disabled={scanning}
                onClick={() => fileInputRef.current?.click()}
                className="w-full min-h-[96px] rounded-2xl border-2 border-dashed border-[#B7CECE] hover:border-[#0F766E] bg-[#F6FAFA] hover:bg-[#E6F4F3]/40 flex flex-col items-center justify-center gap-2 p-4 transition-colors"
              >
                {scanning ? (
                  <>
                    <Loader2 className="w-6 h-6 text-[#0F766E] animate-spin" />
                    <span className="text-sm font-semibold text-[#0F2429]">
                      Scanning &amp; extracting report details...
                    </span>
                  </>
                ) : (
                  <>
                    <Upload className="w-6 h-6 text-[#0F766E]" />
                    <span className="text-sm font-semibold text-[#0F2429]">
                      Tap to scan or upload JPG, PNG, PDF
                    </span>
                    <span className="text-[11px] text-[#4A6066]">Max 8 MB · Processed securely on server</span>
                  </>
                )}
              </button>

              {scanError && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700 font-medium">
                  {scanError}
                </div>
              )}

              {scannedPreview && (
                <div className="rounded-xl bg-[#F6FAFA] border border-[#0F766E]/40 p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-semibold text-[#0F766E]">
                        Extracted Preview · {REPORT_TYPE_LABELS[scannedPreview.reportType]}
                      </div>
                      <h3 className="font-display text-sm font-bold text-[#0F2429]">
                        {scannedPreview.reportTitle}
                      </h3>
                      <div className="text-xs text-[#4A6066]">
                        {scannedPreview.facilityName || 'Facility not detected'} · {scannedPreview.reportDate}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-[#0F2429] leading-relaxed">{scannedPreview.summary}</p>
                  {scannedPreview.metrics.length > 0 && (
                    <div className="max-h-[160px] overflow-y-auto border-t border-[#DAE6E6] pt-2 space-y-1">
                      {scannedPreview.metrics.map((m, idx) => (
                        <div key={`${m.name}-${idx}`} className="flex items-center justify-between text-xs gap-2">
                          <span className="text-[#4A6066] truncate">{m.name}</span>
                          <span className="font-medium text-[#0F2429] tabular-nums whitespace-nowrap">
                            {m.value} {m.unit}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      disabled={savingScan}
                      onClick={handleSaveScanned}
                      className="flex-1 min-h-[42px] rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold"
                    >
                      {savingScan ? 'Saving...' : 'Integrate into ABHA Locker'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setScannedPreview(null)}
                      className="min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-white text-xs font-medium text-[#4A6066]"
                    >
                      Discard
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowManual((prev) => !prev)}
                className="w-full min-h-[42px] rounded-xl border border-[#DAE6E6] text-xs font-semibold text-[#0F2429] hover:bg-[#F6FAFA] inline-flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4 text-[#0F766E]" />
                {showManual ? 'Hide Manual Entry' : 'Add Report Manually'}
              </button>

              {showManual && (
                <form onSubmit={handleManualSubmit} className="space-y-3 pt-2 border-t border-[#EEF4F4]">
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={manualTitle}
                    onChange={(e) => setManualTitle(e.target.value)}
                    placeholder="Report title (e.g. HbA1c Blood Test)"
                    className="w-full min-h-[40px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={manualType}
                      onChange={(e) => setManualType(e.target.value as HealthReportType)}
                      className="min-h-[40px] px-2.5 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
                    >
                      {Object.entries(REPORT_TYPE_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="date"
                      value={manualDate}
                      onChange={(e) => setManualDate(e.target.value)}
                      className="min-h-[40px] px-2.5 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
                    />
                  </div>
                  <input
                    type="text"
                    maxLength={120}
                    value={manualFacility}
                    onChange={(e) => setManualFacility(e.target.value)}
                    placeholder="Hospital or diagnostic lab name"
                    className="w-full min-h-[40px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                  />
                  <textarea
                    rows={2}
                    maxLength={800}
                    value={manualSummary}
                    onChange={(e) => setManualSummary(e.target.value)}
                    placeholder="Key readings or doctor note..."
                    className="w-full p-2.5 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm resize-none"
                  />
                  <button
                    type="submit"
                    className="w-full min-h-[42px] rounded-xl bg-[#0F766E] text-white text-xs font-semibold"
                  >
                    Save to Central Record Locker
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Right: Integrated Reports List */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold text-[#0F2429]">
                    Integrated Medical Reports ({filteredRecords.length})
                  </h2>
                  <p className="text-xs text-[#4A6066]">
                    Synced to {isSignedIn ? 'your private Firestore health locker' : 'this browser session'}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportFhirJson}
                  className="min-h-[38px] px-3.5 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] hover:border-[#0F766E] text-xs font-semibold text-[#0F2429] inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5 text-[#0F766E]" />
                  Export ABDM JSON
                </button>
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#EEF4F4] rounded-xl overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setTypeFilter('all')}
                  className={`min-h-[40px] px-3.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                    typeFilter === 'all' ? 'bg-white text-[#0F2429] shadow-sm' : 'text-[#4A6066]'
                  }`}
                >
                  All
                </button>
                {Object.entries(REPORT_TYPE_LABELS).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setTypeFilter(k as HealthReportType)}
                    className={`min-h-[40px] px-3.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                      typeFilter === k ? 'bg-white text-[#0F2429] shadow-sm' : 'text-[#4A6066]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {filteredRecords.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <FileText className="w-8 h-8 text-[#0F766E] mx-auto" />
                  <p className="text-sm font-medium text-[#0F2429]">No reports in this filter yet</p>
                  <p className="text-xs text-[#4A6066]">
                    Scan a lab report photo/PDF on the left or add a record manually.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredRecords.map((rec) => (
                    <article
                      key={rec.id}
                      className="rounded-xl border border-[#DAE6E6] bg-[#F6FAFA]/60 p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-[11px] font-medium text-[#0F766E]">
                            {rec.sourceSystem} · {REPORT_TYPE_LABELS[rec.reportType]} · {rec.reportDate}
                          </div>
                          <h3 className="font-display text-sm font-bold text-[#0F2429] mt-0.5">
                            {rec.reportTitle}
                          </h3>
                          <div className="text-xs text-[#4A6066]">{rec.facilityName}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteRecord(rec)}
                          className="p-2 rounded-lg text-[#4A6066] hover:text-red-700 hover:bg-red-50 shrink-0"
                          aria-label={`Delete ${rec.reportTitle}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-xs text-[#0F2429] leading-relaxed">{rec.summary}</p>

                      {rec.metrics.length > 0 && (
                        <div className="overflow-x-auto bg-white border border-[#EEF4F4] rounded-lg">
                          <table className="w-full text-xs text-left">
                            <thead className="bg-[#EEF4F4]/60 text-[#4A6066]">
                              <tr>
                                <th className="px-3 py-1.5 font-medium">Parameter</th>
                                <th className="px-3 py-1.5 font-medium">Value</th>
                                <th className="px-3 py-1.5 font-medium">Ref Range</th>
                                <th className="px-3 py-1.5 font-medium">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#EEF4F4]">
                              {rec.metrics.map((m, i) => (
                                <tr key={`${rec.id}-m-${i}`}>
                                  <td className="px-3 py-1.5 text-[#0F2429]">{m.name}</td>
                                  <td className="px-3 py-1.5 font-medium tabular-nums">
                                    {m.value} {m.unit}
                                  </td>
                                  <td className="px-3 py-1.5 text-[#4A6066] tabular-nums">
                                    {m.referenceRange || '—'}
                                  </td>
                                  <td
                                    className={`px-3 py-1.5 font-medium capitalize ${
                                      m.flag === 'high' || m.flag === 'low'
                                        ? 'text-amber-700'
                                        : m.flag === 'normal'
                                          ? 'text-emerald-700'
                                          : 'text-[#4A6066]'
                                    }`}
                                  >
                                    {m.flag}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2 pt-1 text-xs flex-wrap">
                        <span className="text-[#4A6066] truncate">
                          ABHA Ref: {rec.abhaNumberRef || 'Not linked'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleRecordConsent(rec)}
                          className={`font-medium inline-flex items-center gap-1 ${
                            rec.consentSharedWithCompanion ? 'text-emerald-700' : 'text-[#4A6066]'
                          }`}
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          {rec.consentSharedWithCompanion
                            ? 'Shared with Companion'
                            : 'Private (Tap to share)'}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Section 2: ABHA & State / Central Health IDs */}
      {section === 'abha' && (
        <form
          onSubmit={handleSaveAbhaClick}
          className="bg-white border border-[#DAE6E6] rounded-2xl p-5 sm:p-6 space-y-5 max-w-3xl"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-[#0F766E]">
                <IdCard className="w-5 h-5" />
                <h2 className="font-display text-lg font-bold text-[#0F2429]">
                  ABHA, State (CMCHIS) &amp; Central Health IDs
                </h2>
              </div>
              <p className="text-xs text-[#4A6066] mt-1">
                Store your health ID references so hospital attenders can coordinate OPD registration, diagnostics, and insurance desks faster.
              </p>
            </div>
            <span className="text-[11px] font-medium text-[#4A6066] shrink-0">
              {abhaDraft.lastSyncedLabel || 'Not saved'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4A6066] mb-1">
                ABHA Number (14 digits)
              </label>
              <input
                type="text"
                maxLength={20}
                value={abhaDraft.abhaNumber}
                onChange={(e) => {
                  setAbhaDraft({ ...abhaDraft, abhaNumber: e.target.value });
                  if (abhaError) setAbhaError('');
                }}
                placeholder="91-XXXX-XXXX-XXXX"
                aria-invalid={Boolean(abhaError)}
                className={`w-full min-h-[44px] px-3 rounded-xl border bg-[#F6FAFA] font-mono text-sm tabular-nums ${
                  abhaError ? 'border-[#DC2626]' : 'border-[#DAE6E6]'
                }`}
              />
              {abhaError && (
                <p role="alert" className="text-[11px] font-medium text-[#DC2626] mt-1">
                  {abhaError}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A6066] mb-1">
                ABHA Address (PHR)
              </label>
              <input
                type="text"
                maxLength={80}
                value={abhaDraft.abhaAddress}
                onChange={(e) => setAbhaDraft({ ...abhaDraft, abhaAddress: e.target.value })}
                placeholder="name@abdm"
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A6066] mb-1">
                Tamil Nadu CMCHIS Card Number (State)
              </label>
              <input
                type="text"
                maxLength={40}
                value={abhaDraft.cmchisCardId}
                onChange={(e) => setAbhaDraft({ ...abhaDraft, cmchisCardId: e.target.value })}
                placeholder="01XXXXXXXXXXXX"
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] font-mono text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A6066] mb-1">
                PM-JAY Ayushman Bharat ID (Central)
              </label>
              <input
                type="text"
                maxLength={40}
                value={abhaDraft.pmjayId}
                onChange={(e) => setAbhaDraft({ ...abhaDraft, pmjayId: e.target.value })}
                placeholder="PMJAY-TN-XXXX"
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] font-mono text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#4A6066] mb-1">
                CGHS / ECHS Card ID (Optional Central Scheme)
              </label>
              <input
                type="text"
                maxLength={40}
                value={abhaDraft.cghsOrEchsId}
                onChange={(e) => setAbhaDraft({ ...abhaDraft, cghsOrEchsId: e.target.value })}
                placeholder="Optional beneficiary ID"
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAbhaDraft({ ...abhaDraft, consentToShare: !abhaDraft.consentToShare })}
            className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-left"
          >
            <span
              className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 ${
                abhaDraft.consentToShare
                  ? 'bg-[#0F766E] border-[#0F766E] text-white'
                  : 'bg-white border-[#B8CACA]'
              }`}
            >
              {abhaDraft.consentToShare && <Check className="w-3.5 h-3.5" />}
            </span>
            <div className="text-xs text-[#0F2429]">
              <div className="font-semibold">Patient Consent for Companion &amp; TPA Desk</div>
              <div className="text-[#4A6066]">
                Allow your assigned hospital attender to view shared report summaries during active visits.
              </div>
            </div>
          </button>

          <p className="text-[11px] text-[#4A6066] leading-relaxed">
            Note: Direct live sync with the government ABDM gateway or CMCHIS portal requires official HIP/HIU sandbox credentials. Health IDs and scanned reports saved here remain in your private locker and can be exported anytime as an ABDM-structured JSON bundle.
          </p>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-sm font-semibold"
            >
              Save Health ID References
            </button>
            <button
              type="button"
              onClick={() => setShowAbhaQr(true)}
              className="min-h-[44px] px-4 rounded-xl border border-[#0F766E] bg-[#E6F4F3] text-sm font-semibold text-[#0F766E] hover:bg-teal-100 inline-flex items-center gap-1.5"
            >
              <QrCode className="w-4 h-4" />
              Show ABHA QR Card
            </button>
            <button
              type="button"
              onClick={handleExportFhirJson}
              className="min-h-[44px] px-4 rounded-xl border border-[#DAE6E6] text-sm font-medium text-[#0F2429] hover:bg-[#F6FAFA] inline-flex items-center gap-1.5"
            >
              <Download className="w-4 h-4 text-[#0F766E]" />
              Export ABDM Bundle
            </button>
          </div>
        </form>
      )}

      {/* Section 3: Insurance Agent & KYC Integration Check */}
      {section === 'kyc' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-[#DAE6E6] rounded-2xl p-5 sm:p-6 space-y-5">
            <div>
              <div className="flex items-center gap-2 text-[#0F766E]">
                <ShieldCheck className="w-5 h-5" />
                <h2 className="font-display text-lg font-bold text-[#0F2429]">
                  Insurance Agent &amp; KYC Readiness Check
                </h2>
              </div>
              <p className="text-xs text-[#4A6066] mt-1">
                Prepare masked Aadhaar/PAN, policy details, and hospital insurance agent contacts so your attender can speed up cashless TPA or CMCHIS pre-authorization.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-[#4A6066] mb-1">Insurer / Scheme</label>
                <select
                  value={kycDraft.insurerName}
                  onChange={(e) => setKycDraft({ ...kycDraft, insurerName: e.target.value })}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                >
                  {INSURERS.map((ins) => (
                    <option key={ins} value={ins}>
                      {ins}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A6066] mb-1">Claim Type</label>
                <select
                  value={kycDraft.schemeType}
                  onChange={(e) =>
                    setKycDraft({
                      ...kycDraft,
                      schemeType: e.target.value as InsuranceKycRecord['schemeType'],
                    })
                  }
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                >
                  <option>Private Cashless</option>
                  <option>CMCHIS (State)</option>
                  <option>PM-JAY (Central)</option>
                  <option>CGHS / ECHS</option>
                  <option>Reimbursement</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A6066] mb-1">Policy / Scheme Number</label>
                <input
                  type="text"
                  maxLength={60}
                  value={kycDraft.policyNumber}
                  onChange={(e) => setKycDraft({ ...kycDraft, policyNumber: e.target.value })}
                  placeholder="POL-2026-XXXXXX"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A6066] mb-1">TPA Name / Sum Insured</label>
                <input
                  type="text"
                  maxLength={80}
                  value={kycDraft.tpaName}
                  onChange={(e) => setKycDraft({ ...kycDraft, tpaName: e.target.value })}
                  placeholder="Medi Assist / ₹5,00,000"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A6066] mb-1">
                  Hospital Insurance Agent Name
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={kycDraft.agentName}
                  onChange={(e) => setKycDraft({ ...kycDraft, agentName: e.target.value })}
                  placeholder="Agent / TPA Desk Officer"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A6066] mb-1">Agent ID / Desk Phone</label>
                <input
                  type="text"
                  maxLength={24}
                  value={kycDraft.agentPhone}
                  onChange={(e) => setKycDraft({ ...kycDraft, agentPhone: e.target.value })}
                  placeholder="+91 44-XXXX-XXXX"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A6066] mb-1">
                  Aadhaar Last 4 Digits (Never full number)
                </label>
                <input
                  type="text"
                  maxLength={4}
                  value={kycDraft.aadhaarLast4}
                  onChange={(e) =>
                    setKycDraft({ ...kycDraft, aadhaarLast4: e.target.value.replace(/\D/g, '').slice(0, 4) })
                  }
                  placeholder="1234"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] font-mono text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A6066] mb-1">
                  Masked PAN (Optional)
                </label>
                <input
                  type="text"
                  maxLength={12}
                  value={kycDraft.maskedPan}
                  onChange={(e) => setKycDraft({ ...kycDraft, maskedPan: e.target.value.toUpperCase() })}
                  placeholder="XXXXX1234F"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] font-mono text-sm"
                />
              </div>
            </div>

            <div className="space-y-2 pt-3 border-t border-[#EEF4F4]">
              <div className="text-xs font-semibold text-[#0F2429]">
                Pre-Authorization Document Checklist
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PRE_AUTH_DOCS.map((item) => {
                  const checked = kycDraft.docsChecklist.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleDoc(item.id)}
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left text-xs transition-colors min-h-[44px] ${
                        checked
                          ? 'border-emerald-200 bg-emerald-50/70 text-[#0F2429]'
                          : 'border-[#DAE6E6] bg-white text-[#4A6066]'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                          checked
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-[#B8CACA] bg-white'
                        }`}
                      >
                        {checked && <Check className="w-3 h-3" />}
                      </span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={handleRunKycCheck}
              className="w-full sm:w-auto min-h-[46px] px-6 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-sm font-semibold"
            >
              Run KYC &amp; TPA Readiness Check
            </button>
          </div>

          {/* Status Summary Card */}
          <div className="lg:col-span-5 bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <CheckCircle2
                className={`w-5 h-5 ${
                  kycDraft.kycStatus === 'ready_for_tpa' || kycDraft.kycStatus === 'verified_by_desk'
                    ? 'text-emerald-600'
                    : kycDraft.kycStatus === 'action_needed'
                      ? 'text-amber-600'
                      : 'text-[#4A6066]'
                }`}
              />
              <h3 className="font-display text-base font-bold text-[#0F2429]">
                {kycDraft.kycStatus === 'ready_for_tpa'
                  ? 'Ready for Hospital TPA Check'
                  : kycDraft.kycStatus === 'verified_by_desk'
                    ? 'Verified by Insurance Desk'
                    : kycDraft.kycStatus === 'action_needed'
                      ? 'Action Needed Before TPA'
                      : 'Pending Readiness Check'}
              </h3>
            </div>

            <p className="text-sm text-[#4A6066] leading-relaxed">
              {kycDraft.checkNote ||
                'Fill in your insurer details, masked KYC suffix, assigned hospital insurance agent, and check off available pre-auth documents to run the readiness check.'}
            </p>

            <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3.5 space-y-1.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-[#4A6066]">Documents ready</span>
                <span className="font-semibold text-[#0F2429] tabular-nums">
                  {kycDraft.docsChecklist.length} / {PRE_AUTH_DOCS.length}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#4A6066]">Insurer / Scheme</span>
                <span className="font-medium text-[#0F2429] truncate max-w-[60%] text-right">
                  {kycDraft.insurerName}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#4A6066]">Assigned Agent</span>
                <span className="font-medium text-[#0F2429]">
                  {kycDraft.agentName || 'Not entered'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#4A6066]">Masked ID</span>
                <span className="font-mono text-[#0F2429] tabular-nums">
                  {kycDraft.aadhaarLast4 ? `XXXX-XXXX-${kycDraft.aadhaarLast4}` : 'Pending'}
                </span>
              </div>
            </div>

            <p className="text-[11px] text-[#4A6066] leading-relaxed">
              Important: Never enter a full 12-digit Aadhaar number. This tool performs a client-side format &amp; document readiness pre-check; official eKYC verification is completed directly by your hospital TPA or insurer agent.
            </p>
          </div>
        </div>
      )}

      <QrPassModal
        open={showAbhaQr}
        onClose={() => setShowAbhaQr(false)}
        title={`ABHA Health ID QR · ${patientName}`}
        subtitle="Scan at OPD counters, lab reception, or TPA insurance desks"
        badgeText="ABDM & Insurance Reference QR"
        filenameSlug={`manitha-abha-${abhaDraft.abhaNumber || 'health-id'}`}
        payload={{
          kind: 'abha_er',
          patientName,
          bloodGroup: `CMCHIS: ${abhaDraft.cmchisCardId || '—'}`,
          abhaNumber: abhaDraft.abhaNumber || 'Not linked',
          allergies: `Share Consent: ${abhaDraft.consentToShare ? 'Enabled' : 'Private'}`,
          emergencyPhone: '108 / 112',
          preferredHospital: kycDraft.insurerName || 'Hospital Insurance Desk',
        }}
        onNotify={onNotify}
      />
    </div>
  );
}
