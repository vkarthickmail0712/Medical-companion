import { ChevronRight, Home } from 'lucide-react';
import type { ReactNode } from 'react';

export interface BreadcrumbItem {
  id: string;
  label: string;
  onClick?: () => void;
}

interface BreadcrumbBarProps {
  items: BreadcrumbItem[];
  rightAction?: ReactNode;
}

export function BreadcrumbBar({ items, rightAction }: BreadcrumbBarProps) {
  if (items.length === 0) return null;

  return (
    <div className="bg-white border border-[#CBD5E1] rounded-xl sm:rounded-2xl px-2.5 py-1.5 sm:px-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
      <nav
        aria-label="Breadcrumb"
        className="min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <ol className="flex items-center flex-nowrap sm:flex-wrap gap-0.5 sm:gap-1 text-xs w-max sm:w-auto">
          {items.map((item, idx) => {
            const isLast = idx === items.length - 1;
            const isFirst = idx === 0;
            return (
              <li key={item.id} className="inline-flex items-center gap-0.5 sm:gap-1 shrink-0">
                {idx > 0 && (
                  <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" aria-hidden="true" />
                )}
                {item.onClick && !isLast ? (
                  <button
                    type="button"
                    onClick={item.onClick}
                    title={item.label}
                    className="min-h-[40px] px-2 sm:px-2.5 rounded-lg text-[#475569] hover:text-[#0F766E] hover:bg-[#F1F5F9] font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                  >
                    {isFirst && <Home className="w-3.5 h-3.5 text-[#0F766E] shrink-0" aria-hidden="true" />}
                    <span>{item.label}</span>
                  </button>
                ) : (
                  <span
                    aria-current={isLast ? 'page' : undefined}
                    title={item.label}
                    className={`min-h-[40px] px-2 sm:px-2.5 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap ${
                      isLast ? 'font-bold text-[#0F172A] bg-[#F1F5F9]' : 'font-medium text-[#475569]'
                    }`}
                  >
                    {isFirst && <Home className="w-3.5 h-3.5 text-[#0F766E] shrink-0" aria-hidden="true" />}
                    <span>{item.label}</span>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      {rightAction && <div className="shrink-0 ml-auto">{rightAction}</div>}
    </div>
  );
}
