import { useCallback, useState } from "react";
import type { RankCvItem } from "./api/types";
import { AppHeader } from "./components/AppHeader";
import { TabNav, type AppTab } from "./components/TabNav";
import { GeneratePage } from "./pages/Generate";
import { RankPage } from "./pages/Rank";

export default function App() {
  const [tab, setTab] = useState<AppTab>("generate");
  const [rankingPrefill, setRankingPrefill] = useState<{
    jobDescription: string;
    cvs: RankCvItem[];
  } | null>(null);

  const handleSendToRanking = useCallback(
    (jobDescription: string, cvs: RankCvItem[]) => {
      setRankingPrefill({ jobDescription, cvs });
      setTab("rank");
    },
    [],
  );

  const handleRankingPrefillConsumed = useCallback(() => {
    setRankingPrefill(null);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <AppHeader />
      <TabNav active={tab} onSelect={setTab} />

      <main className="px-4 py-8 sm:px-6">
        {tab === "generate" ? (
          <GeneratePage onSendToRanking={handleSendToRanking} />
        ) : (
          <RankPage
            rankingPrefill={rankingPrefill}
            onRankingPrefillConsumed={handleRankingPrefillConsumed}
          />
        )}
      </main>
    </div>
  );
}
