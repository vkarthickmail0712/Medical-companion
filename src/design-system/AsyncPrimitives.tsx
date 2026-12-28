import type { ReactNode } from 'react';
import { AlertCircle, RefreshCw, ShieldAlert } from 'lucide-react';

export function SkeletonCard({ lines = 3 }: { lines?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading content"
      className="bg-white border border-[#CBD5E1] rounded-2xl p-5 space-y-3"
    >
      <div className="h-5 w-44 bg-[#F1F5F9] rounded-lg" />
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className={`h-3.5 bg-[#F8FAFC] rounded-lg ${idx === lines - 1 ? 'w-2/3' : 'w-full'}`}
        />
      ))}
    </div>
  );
}

export function ActionableEmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="bg-white border border-[#CBD5E1] rounded-2xl p-7 text-center space-y-3">
      <div className="w-11 h-11 rounded-2xl bg-[#E6F4F3] text-[#0F766E] mx-auto flex items-center justify-center">
        {icon}
      </div>
      <h3 className="font-display text-base font-bold text-[#0F172A]">{title}</h3>
      <p className="text-xs sm:text-sm text-[#475569] max-w-md mx-auto leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <div className="pt-1">
          <button
            type="button"
            onClick={onAction}
            className="min-h-[44px] px-5 rounded-xl bg-[#0F766E] hover:bg-[#0F5156] text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  );
}

export function InlineFieldError({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-xs font-medium text-[#991B1B] mt-1 flex items-center gap-1.5">
      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
      <span>{message}</span>
    </p>
  );
}

export function RecoverableErrorCard({
  title,
  message,
  onRetry,
}: {
  title: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="bg-[#FEE2E2] border border-[#FCA5A5] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[#991B1B]"
    >
      <div className="flex items-start gap-2.5">
        <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <div className="text-sm font-bold">{title}</div>
          <p className="text-xs leading-relaxed">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="min-h-[44px] px-4 rounded-xl bg-white border border-[#FCA5A5] text-[#991B1B] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 hover:bg-red-50"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Retry
        </button>
      )}
    </div>
  );
}

export function ClinicalDisclaimerBanner() {
  return (
    <div className="rounded-xl bg-[#F1F5F9] border border-[#CBD5E1] px-4 py-2.5 text-xs text-[#475569] leading-relaxed">
      <strong className="text-[#0F172A]">Clinical Authority Rule:</strong> Your treating surgeon&apos;s written discharge summary and prescription always override app templates. For urgent emergencies, call <strong className="text-[#991B1B]">108 / 112</strong> or go to the nearest ER immediately.
    </div>
  );
}
