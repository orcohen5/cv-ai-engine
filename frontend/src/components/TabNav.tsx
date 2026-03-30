export type AppTab = "generate" | "rank";

interface TabNavProps {
  active: AppTab;
  onSelect: (tab: AppTab) => void;
}

const tabs: { id: AppTab; label: string }[] = [
  { id: "generate", label: "Generate" },
  { id: "rank", label: "Rank" },
];

export function TabNav({ active, onSelect }: TabNavProps) {
  return (
    <nav className="flex gap-2 border-b border-slate-800 px-6" aria-label="Main">
      {tabs.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          onClick={() => onSelect(id)}
          className={`border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
            active === id
              ? "border-sky-500 text-sky-400"
              : "border-transparent text-slate-500 hover:text-slate-300"
          }`}
        >
          {label}
        </button>
      ))}
    </nav>
  );
}
