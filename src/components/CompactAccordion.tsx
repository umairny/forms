import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

interface CompactAccordionProps {
  title: string;
  badge?: string;
  defaultOpen?: boolean;
  action?: ReactNode;
  children: ReactNode;
}

export function CompactAccordion({
  title,
  badge,
  defaultOpen = true,
  action,
  children,
}: CompactAccordionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="border-b border-slate-200/80 last:border-b-0">
      <div className="flex items-center justify-between gap-1.5 py-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex-1 min-w-0 flex items-center gap-1.5 text-left group cursor-pointer"
        >
          <ChevronDown
            className={`w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 shrink-0 transition-transform ${
              open ? '' : '-rotate-90'
            }`}
            strokeWidth={2}
            aria-hidden="true"
          />
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-700 group-hover:text-slate-950 truncate">
            {title}
          </h2>
          {badge && (
            <span className="px-1.5 py-0.25 text-[10px] font-medium tabular-nums rounded bg-slate-100 text-slate-500 truncate max-w-[110px]">
              {badge}
            </span>
          )}
        </button>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {open && <div className="pb-3 space-y-2.5">{children}</div>}
    </section>
  );
}
