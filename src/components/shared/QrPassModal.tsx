import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Printer,
  QrCode,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import {
  downloadQrPng,
  encodeManithaQrPayload,
  generateQrPngDataUrl,
  parseManithaQrPayload,
  type ManithaQrPayloadInput,
  type ParsedManithaQrResult,
} from '../../lib/qrUtils';

interface QrPassModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  badgeText?: string;
  payload: ManithaQrPayloadInput;
  filenameSlug: string;
  onNotify?: (msg: string, tone?: 'ok' | 'alert') => void;
}

export function QrPassModal({
  open,
  onClose,
  title,
  subtitle,
  badgeText = 'Verified Manitha Neeyam QR Pass',
  payload,
  filenameSlug,
  onNotify,
}: QrPassModalProps) {
  const [pngUrl, setPngUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const encodedString = useMemo(() => encodeManithaQrPayload(payload), [payload]);
  const parsedPreview = useMemo(() => parseManithaQrPayload(encodedString), [encodedString]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    void generateQrPngDataUrl(encodedString, 320).then((url) => {
      if (active) setPngUrl(url);
    });
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      active = false;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, encodedString, onClose]);

  if (!open) return null;

  const handleCopyPayload = async () => {
    try {
      await navigator.clipboard?.writeText(encodedString);
      setCopied(true);
      onNotify?.('Verification QR payload copied to clipboard.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify?.('Copy unavailable in this browser; download QR PNG instead.', 'alert');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs p-4 flex items-center justify-center overflow-y-auto"
    >
      <div className="bg-white border border-[#CBD5E1] rounded-2xl max-w-md w-full p-5 sm:p-6 space-y-4 shadow-2xl my-auto">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E] inline-flex items-center gap-1.5">
              <QrCode className="w-3.5 h-3.5 shrink-0" />
              <span>{badgeText}</span>
            </div>
            <h2 className="font-display text-lg font-extrabold text-[#0F2429] mt-0.5 leading-snug">
              {title}
            </h2>
            {subtitle && <p className="text-xs text-[#4A6066] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR pass modal"
            className="min-w-[44px] min-h-[44px] rounded-xl hover:bg-[#F1F5F9] flex items-center justify-center text-[#4A6066] shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* High-contrast white frame for reliable low-light hospital scanning */}
        <div className="rounded-2xl bg-[#F6FAFA] border border-[#DAE6E6] p-4 flex flex-col items-center gap-3">
          <div className="bg-white p-3 rounded-2xl border border-[#CBD5E1] shadow-xs">
            {pngUrl ? (
              <img
                src={pngUrl}
                alt={`QR code for ${title}`}
                className="w-52 h-52 object-contain block"
              />
            ) : (
              <div className="w-52 h-52 flex items-center justify-center text-xs text-[#4A6066]">
                Generating QR…
              </div>
            )}
          </div>
          <span className="text-[11px] font-medium text-[#475569] text-center">
            ISO/IEC 18004 QR · Signed offline integrity checksum
          </span>
        </div>

        {/* Structured Details */}
        <dl className="rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] divide-y divide-[#E2E8F0] text-xs">
          {parsedPreview.summaryLines.map((row) => (
            <div key={row.label} className="px-3.5 py-2 flex items-center justify-between gap-3">
              <dt className="text-[#475569] shrink-0">{row.label}</dt>
              <dd className="font-semibold text-[#0F172A] text-right break-words tabular-nums">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>

        {/* Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            type="button"
            disabled={!pngUrl}
            onClick={() => {
              downloadQrPng(pngUrl, filenameSlug);
              onNotify?.('QR pass PNG downloaded.');
            }}
            className="min-h-[44px] px-3 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Save PNG</span>
          </button>
          <button
            type="button"
            onClick={handleCopyPayload}
            className="min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-xs font-semibold inline-flex items-center justify-center gap-1.5"
          >
            {copied ? <Check className="w-4 h-4 text-[#166534]" /> : <Copy className="w-4 h-4 text-[#0F766E]" />}
            <span>{copied ? 'Copied' : 'Copy Data'}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-xs font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <Printer className="w-4 h-4 text-[#0F766E]" />
            <span>Print</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface BarcodeDetectorLike {
  detect(source: ImageBitmapSource): Promise<Array<{ rawValue?: string }>>;
}

interface QrScannerModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  samplePayloads?: Array<{ label: string; payload: ManithaQrPayloadInput }>;
  actionLabel?: string;
  onResolved?: (parsed: ParsedManithaQrResult) => void;
  onNotify?: (msg: string, tone?: 'ok' | 'alert') => void;
}

export function QrScannerModal({
  open,
  onClose,
  title = 'Scan & Verify Manitha Neeyam QR Pass',
  subtitle = 'Scan using live camera, upload a saved QR PNG, or paste a verification code.',
  samplePayloads,
  actionLabel = 'Apply Verified Pass',
  onResolved,
  onNotify,
}: QrScannerModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraMessage, setCameraMessage] = useState('');
  const [manualInput, setManualInput] = useState('');
  const [parsedResult, setParsedResult] = useState<ParsedManithaQrResult | null>(null);

  const stopCamera = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (!open) {
      stopCamera();
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopCamera();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      stopCamera();
    };
  }, [open, onClose]);

  if (!open) return null;

  const inspectRawValue = (raw: string) => {
    setManualInput(raw);
    const parsed = parseManithaQrPayload(raw);
    setParsedResult(parsed);
    if (parsed.isManithaQr && parsed.checksumValid) {
      onNotify?.(`Verified: ${parsed.title}`);
    } else if (parsed.isManithaQr && !parsed.checksumValid) {
      onNotify?.('QR checksum did not match — verify printed pass details.', 'alert');
    }
  };

  const getDetectorCtor = (): (new (opts: { formats: string[] }) => BarcodeDetectorLike) | null => {
    const win = window as unknown as {
      BarcodeDetector?: new (opts: { formats: string[] }) => BarcodeDetectorLike;
    };
    return typeof win.BarcodeDetector === 'function' ? win.BarcodeDetector : null;
  };

  const handleStartCamera = async () => {
    setCameraMessage('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraMessage('Camera access is not supported in this browser. Upload a QR PNG or paste the code below.');
      return;
    }
    const DetectorCtor = getDetectorCtor();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }

      if (!DetectorCtor) {
        setCameraMessage('Camera preview started. Live auto-decode requires Chrome/Edge/Android BarcodeDetector; upload PNG or paste code below if needed.');
        return;
      }

      const detector = new DetectorCtor({ formats: ['qr_code'] });
      const scanTick = async () => {
        if (!streamRef.current || !videoRef.current) return;
        if (videoRef.current.readyState >= 2) {
          try {
            const codes = await detector.detect(videoRef.current);
            const raw = codes.find((c) => typeof c.rawValue === 'string' && c.rawValue.trim())?.rawValue;
            if (raw) {
              stopCamera();
              inspectRawValue(raw);
              return;
            }
          } catch {
            // continue scanning next frame
          }
        }
        rafRef.current = window.requestAnimationFrame(() => {
          void scanTick();
        });
      };
      rafRef.current = window.requestAnimationFrame(() => {
        void scanTick();
      });
    } catch {
      setCameraMessage('Camera permission was blocked or unavailable. Upload a saved QR image or paste the QR string below.');
      stopCamera();
    }
  };

  const handleUploadQrImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCameraMessage('');
    const DetectorCtor = getDetectorCtor();
    if (!DetectorCtor) {
      setCameraMessage('Automatic QR image decoding requires Chrome/Edge BarcodeDetector. Paste the copied QR data string below to verify immediately.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    try {
      const bitmap = await createImageBitmap(file);
      const detector = new DetectorCtor({ formats: ['qr_code'] });
      const codes = await detector.detect(bitmap);
      bitmap.close?.();
      const raw = codes.find((c) => typeof c.rawValue === 'string' && c.rawValue.trim())?.rawValue;
      if (!raw) {
        setCameraMessage('No QR code detected inside that image. Try a clearer crop or paste the QR string below.');
      } else {
        inspectRawValue(raw);
      }
    } catch {
      setCameraMessage('Could not decode the uploaded image. Verify by pasting the QR payload below.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          stopCamera();
          onClose();
        }
      }}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs p-4 flex items-center justify-center overflow-y-auto"
    >
      <div className="bg-white border border-[#CBD5E1] rounded-2xl max-w-lg w-full p-5 sm:p-6 space-y-4 shadow-2xl my-auto">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E] inline-flex items-center gap-1.5">
              <ScanLine className="w-3.5 h-3.5 shrink-0" />
              <span>QR Pass Scanner &amp; Verifier</span>
            </div>
            <h2 className="font-display text-lg font-extrabold text-[#0F2429] mt-0.5 leading-snug">
              {title}
            </h2>
            <p className="text-xs text-[#4A6066] mt-0.5">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            aria-label="Close QR scanner"
            className="min-w-[44px] min-h-[44px] rounded-xl hover:bg-[#F1F5F9] flex items-center justify-center text-[#4A6066] shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Camera & Image Upload Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {cameraActive ? (
            <button
              type="button"
              onClick={stopCamera}
              className="min-h-[44px] px-4 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold inline-flex items-center justify-center gap-2"
            >
              <X className="w-4 h-4" />
              Stop Camera
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStartCamera}
              className="min-h-[44px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold inline-flex items-center justify-center gap-2"
            >
              <Camera className="w-4 h-4" />
              Start Camera Scan
            </button>
          )}
          <label className="min-h-[44px] px-4 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#0F766E] text-[#0F172A] text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4 text-[#0F766E]" />
            <span>Upload QR PNG</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUploadQrImage}
              className="hidden"
            />
          </label>
        </div>

        {cameraActive && (
          <div className="rounded-xl overflow-hidden border border-[#CBD5E1] bg-[#0F172A] aspect-video relative">
            <video
              ref={videoRef}
              muted
              playsInline
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-2 text-center text-[11px] font-semibold text-white bg-black/50 py-1">
              Point camera inside frame at a Manitha Neeyam QR Pass
            </div>
          </div>
        )}

        {cameraMessage && (
          <p role="status" className="rounded-xl bg-[#FFFBEB] border border-amber-300 px-3.5 py-2.5 text-xs text-[#92400E]">
            {cameraMessage}
          </p>
        )}

        {/* Paste / Verify Payload Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            inspectRawValue(manualInput);
          }}
          className="space-y-2"
        >
          <label htmlFor="qr-manual-verify-input" className="block text-xs font-semibold text-[#0F2429]">
            Or Paste QR String / Share Code (e.g. MNYQR1|... or MNY-XXXX)
          </label>
          <div className="flex gap-2">
            <input
              id="qr-manual-verify-input"
              type="text"
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              placeholder="Paste scanned QR string or share code..."
              className="flex-1 min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] text-xs font-mono"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-[#0F2429] hover:bg-[#0F766E] text-white text-xs font-semibold shrink-0"
            >
              Verify
            </button>
          </div>
        </form>

        {/* Optional Quick Test Payloads */}
        {samplePayloads && samplePayloads.length > 0 && (
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-[#475569]">Quick Test Passes:</div>
            <div className="flex flex-wrap gap-1.5">
              {samplePayloads.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => inspectRawValue(encodeManithaQrPayload(sample.payload))}
                  className="min-h-[38px] px-3 rounded-lg bg-[#E6F4F3] hover:bg-teal-100 text-[#0F766E] text-xs font-semibold"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Verification Output */}
        {parsedResult && (
          <div
            className={`rounded-2xl border p-4 space-y-3 ${
              parsedResult.isManithaQr && parsedResult.checksumValid
                ? 'bg-[#F0FDFA] border-[#0F766E]'
                : parsedResult.isManithaQr
                  ? 'bg-[#FFFBEB] border-amber-300'
                  : 'bg-[#F8FAFC] border-[#CBD5E1]'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {parsedResult.isManithaQr && parsedResult.checksumValid ? (
                <ShieldCheck className="w-5 h-5 text-[#0F766E] shrink-0 mt-0.5" />
              ) : (
                <ShieldAlert className="w-5 h-5 text-[#92400E] shrink-0 mt-0.5" />
              )}
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-[#0F2429]">{parsedResult.title}</div>
                <div className="text-xs text-[#475569]">{parsedResult.subtitle}</div>
              </div>
            </div>

            {parsedResult.summaryLines.length > 0 && (
              <dl className="rounded-xl bg-white border border-[#E2E8F0] divide-y divide-[#F1F5F9] text-xs">
                {parsedResult.summaryLines.map((row) => (
                  <div key={row.label} className="px-3 py-1.5 flex items-center justify-between gap-2">
                    <dt className="text-[#475569] shrink-0">{row.label}</dt>
                    <dd className="font-semibold text-[#0F172A] text-right break-words tabular-nums">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            {onResolved && parsedResult.isManithaQr && (
              <button
                type="button"
                onClick={() => {
                  onResolved(parsedResult);
                  stopCamera();
                  onClose();
                }}
                className="w-full min-h-[44px] rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{actionLabel}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
