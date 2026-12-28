import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, ChevronRight, Compass, Home } from 'lucide-react';

export interface BreadcrumbItem {
  id: string;
  label: string;
  onClick?: () => void;
}

export interface BreadcrumbMenuOption {
  id: string;
  label: string;
  active?: boolean;
  onSelect: () => void;
}

export interface BreadcrumbMenuGroup {
  id: string;
  label: string;
  items: BreadcrumbMenuOption[];
}

interface BreadcrumbBarProps {
  items: BreadcrumbItem[];
  menuGroups?: BreadcrumbMenuGroup[];
  menuLabel?: string;
  rightAction?: ReactNode;
}

export function BreadcrumbBar({
  items,
  menuGroups,
  menuLabel = 'Menu',
  rightAction,
}: BreadcrumbBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  if (items.length === 0) return null;

  const hasMenu = Boolean(menuGroups && menuGroups.some((g) => g.items.length > 0));

  return (
    <div
      ref={barRef}
      className="relative bg-white border border-[#CBD5E1] rounded-xl sm:rounded-2xl px-2.5 py-1.5 sm:px-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2"
    >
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
                    className="min-h-[40px] px-2 sm:px-2.5 rounded-lg text-[#0F766E] hover:text-[#0F5156] hover:bg-[#E6F4F3]/70 font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                  >
                    {isFirst && <Home className="w-3.5 h-3.5 text-[#0F766E] shrink-0" aria-hidden="true" />}
                    <span>{item.label}</span>
                  </button>
                ) : (
                  <span
                    aria-current={isLast ? 'page' : undefined}
                    title={item.label}
                    className={`min-h-[40px] px-2 sm:px-2.5 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap ${
                      isLast
                        ? 'font-bold text-[#0F172A] bg-[#F1F5F9] border border-[#E2E8F0]'
                        : 'font-medium text-[#475569]'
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

      {(hasMenu || rightAction) && (
        <div className="flex items-center gap-1.5 shrink-0 ml-auto">
          {hasMenu && (
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="Open breadcrumb section navigation"
              className={`min-h-[40px] px-2.5 sm:px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                menuOpen
                  ? 'bg-[#E6F4F3] text-[#0F766E] border-[#0F766E]'
                  : 'bg-[#F8FAFC] text-[#0F172A] border-[#CBD5E1] hover:border-[#0F766E] hover:text-[#0F766E]'
              }`}
            >
              <Compass className="w-3.5 h-3.5 text-[#0F766E] shrink-0" aria-hidden="true" />
              <span>{menuLabel}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform shrink-0 ${menuOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>
          )}
          {rightAction}
        </div>
      )}

      {hasMenu && menuOpen && menuGroups && (
        <div
          role="menu"
          aria-label="Breadcrumb navigation menu"
          className="absolute right-0 top-full mt-1.5 z-40 w-[min(92vw,440px)] max-h-[70vh] overflow-y-auto bg-white border border-[#CBD5E1] rounded-2xl shadow-xl p-3 space-y-3"
        >
          {menuGroups.map((group) => (
            <div key={group.id} className="space-y-1.5">
              <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">
                {group.label}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {group.items.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    role="menuitem"
                    aria-current={opt.active ? 'page' : undefined}
                    onClick={() => {
                      opt.onSelect();
                      setMenuOpen(false);
                    }}
                    className={`min-h-[40px] px-2.5 py-1.5 rounded-xl text-left text-xs font-semibold transition-colors border ${
                      opt.active
                        ? 'bg-[#0F766E] text-white border-[#0F766E]'
                        : 'bg-[#F8FAFC] hover:bg-[#E6F4F3] text-[#0F172A] hover:text-[#0F766E] border-[#E2E8F0]'
                    }`}
                  >
                    <span className="block truncate">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
