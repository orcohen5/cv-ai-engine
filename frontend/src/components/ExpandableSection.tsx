import { useState, type ReactNode } from "react";

interface ExpandableSectionProps {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
}

export function ExpandableSection({
  title,
  children,
  defaultOpen = false,
  className = "",
}: ExpandableSectionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div
      className={`rounded-lg border border-slate-800 bg-slate-900/40 ${className}`}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-sm font-medium text-slate-200 hover:bg-slate-800/50"
        aria-expanded={open}
      >
        <span>{title}</span>
        <span className="text-slate-500">{open ? "−" : "+"}</span>
      </button>
      {open ? <div className="border-t border-slate-800 px-4 py-3">{children}</div> : null}
    </div>
  );
}
