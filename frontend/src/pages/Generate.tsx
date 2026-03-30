import { useRef, useState } from "react";
import type { RankCvItem } from "../api/types";
import { GenerateBatchMode } from "../components/GenerateBatchMode";
import { GenerateTailorMode } from "../components/GenerateTailorMode";

type GenerateMode = "tailor" | "batch";

interface GeneratePageProps {
  onSendToRanking: (jobDescription: string, cvs: RankCvItem[]) => void;
}

export function GeneratePage({ onSendToRanking }: GeneratePageProps) {
  const [mode, setMode] = useState<GenerateMode>("tailor");
  const tailorResultRef = useRef<HTMLDivElement>(null);

  function scrollToTailorResult() {
    requestAnimationFrame(() => {
      tailorResultRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="flex flex-wrap gap-2 rounded-lg border border-slate-800 bg-slate-900/50 p-1">
        <button
          type="button"
          onClick={() => setMode("tailor")}
          className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
            mode === "tailor"
              ? "bg-slate-800 text-sky-400"
              : "text-slate-500 hover:text-slate-300"
          }`}
        >
          Tailor CV
        </button>
        <button
          type="button"
          onClick={() => setMode("batch")}
          className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
            mode === "batch"
              ? "bg-slate-800 text-sky-400"
              : "text-slate-500 hover:text-slate-300"
          }`}
        >
          Generate random CVs
        </button>
      </div>

      {mode === "tailor" ? (
        <GenerateTailorMode
          resultRef={tailorResultRef}
          onResult={scrollToTailorResult}
        />
      ) : (
        <GenerateBatchMode onSendToRanking={onSendToRanking} />
      )}
    </div>
  );
}
