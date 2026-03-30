interface ScoreBadgeProps {
  score: number;
  label?: string;
  className?: string;
}

function scoreTone(score: number): string {
  if (score > 75) return "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
  if (score > 50) return "bg-amber-500/20 text-amber-200 border-amber-500/40";
  return "bg-red-500/20 text-red-300 border-red-500/40";
}

export function ScoreBadge({ score, label, className = "" }: ScoreBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-1 text-sm font-semibold tabular-nums ${scoreTone(score)} ${className}`}
    >
      {label ? `${label}: ` : ""}
      {score}
    </span>
  );
}
