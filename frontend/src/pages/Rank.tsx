import { useEffect, useState, type FormEvent } from "react";
import { rankCvs } from "../api/client";
import type { RankCvItem, RankCvsResult } from "../api/types";
import { ErrorAlert } from "../components/ErrorAlert";
import { ExpandableSection } from "../components/ExpandableSection";
import { LoadingButton } from "../components/LoadingButton";
import { ScoreBadge } from "../components/ScoreBadge";

const MIN_CVS = 2;
const MAX_CVS = 20;

function newCvEntry(): RankCvItem {
  return { id: crypto.randomUUID(), content: "" };
}

interface RankPageProps {
  rankingPrefill: { jobDescription: string; cvs: RankCvItem[] } | null;
  onRankingPrefillConsumed: () => void;
}

function medalForRank(rank: number): string {
  if (rank === 1) return "🥇 ";
  if (rank === 2) return "🥈 ";
  if (rank === 3) return "🥉 ";
  return "";
}

export function RankPage({
  rankingPrefill,
  onRankingPrefillConsumed,
}: RankPageProps) {
  const [jobDescription, setJobDescription] = useState("");
  const [entries, setEntries] = useState<RankCvItem[]>(() => [
    newCvEntry(),
    newCvEntry(),
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RankCvsResult | null>(null);

  useEffect(() => {
    if (!rankingPrefill) return;
    setJobDescription(rankingPrefill.jobDescription);
    setEntries(
      rankingPrefill.cvs.map((c) => ({
        id: c.id,
        content: c.content,
      })),
    );
    setResult(null);
    setError(null);
    onRankingPrefillConsumed();
  }, [rankingPrefill, onRankingPrefillConsumed]);

  function addCv() {
    setEntries((prev) =>
      prev.length >= MAX_CVS ? prev : [...prev, newCvEntry()],
    );
  }

  function removeCv(index: number) {
    setEntries((prev) =>
      prev.length <= MIN_CVS
        ? prev
        : prev.filter((_, i) => i !== index),
    );
  }

  function updateContent(index: number, content: string) {
    setEntries((prev) =>
      prev.map((e, i) => (i === index ? { ...e, content } : e)),
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    setResult(null);
    try {
      for (let i = 0; i < entries.length; i++) {
        if (entries[i].content.trim().length === 0) {
          setError(
            `CV #${i + 1} is empty — paste CV text or remove that slot before ranking.`,
          );
          setLoading(false);
          return;
        }
      }
      const cvs: RankCvItem[] = entries.map((e) => ({
        id: e.id,
        content: e.content.trim(),
      }));
      const data = await rankCvs(jobDescription.trim(), cvs);
      setResult(data);
      requestAnimationFrame(() => {
        document.getElementById("rank-results")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="rank-jd"
            className="mb-1.5 block text-sm font-medium text-slate-300"
          >
            Job description
          </label>
          <textarea
            id="rank-jd"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the job description here..."
            rows={5}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
            required
          />
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-medium text-slate-300">
              CVs ({entries.length} / {MAX_CVS})
            </span>
            <button
              type="button"
              onClick={addCv}
              disabled={entries.length >= MAX_CVS}
              className="rounded-lg border border-slate-600 px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Add CV
            </button>
          </div>

          {entries.map((entry, index) => (
            <div
              key={entry.id}
              className="rounded-lg border border-slate-800 bg-slate-900/40 p-3"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <label
                  htmlFor={`cv-${entry.id}`}
                  className="text-sm font-medium text-slate-400"
                >
                  CV #{index + 1}
                </label>
                <button
                  type="button"
                  onClick={() => removeCv(index)}
                  disabled={entries.length <= MIN_CVS}
                  className="text-xs text-red-400 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Remove
                </button>
              </div>
              <textarea
                id={`cv-${entry.id}`}
                value={entry.content}
                onChange={(e) => updateContent(index, e.target.value)}
                placeholder={`Paste CV #${index + 1} here...`}
                rows={8}
                className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
              />
            </div>
          ))}
        </div>

        {error ? (
          <ErrorAlert message={error} onDismiss={() => setError(null)} />
        ) : null}

        <LoadingButton type="submit" loading={loading}>
          Rank CVs
        </LoadingButton>
      </form>

      {result ? (
        <div id="rank-results" className="scroll-mt-8 space-y-8">
          <h2 className="text-lg font-semibold text-slate-200">Results</h2>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-xs uppercase text-slate-500">
                  <th className="px-4 py-3">Rank</th>
                  <th className="px-4 py-3">Candidate</th>
                  <th className="px-4 py-3">Score</th>
                  <th className="px-4 py-3">Summary</th>
                </tr>
              </thead>
              <tbody>
                {result.rankings.map((r) => (
                  <tr
                    key={`${r.rank}-${r.cv_slot ?? r.rank}-${r.candidate_name}`}
                    className="border-b border-slate-800/80 last:border-0"
                  >
                    <td className="px-4 py-3 align-top text-slate-300">
                      {medalForRank(r.rank)}
                      {r.rank}
                    </td>
                    <td className="px-4 py-3 align-top font-medium text-slate-100">
                      <span>{r.candidate_name}</span>
                      {r.cv_slot != null ? (
                        <span className="ml-2 font-normal text-slate-500">
                          · CV #{r.cv_slot}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <div className="space-y-1">
                        <ScoreBadge score={r.score} />
                        <div className="h-1.5 w-full max-w-[120px] overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full bg-sky-500"
                            style={{ width: `${r.score}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="max-w-md px-4 py-3 align-top text-slate-400">
                      {r.summary}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3">
            {result.rankings.map((r) => (
              <ExpandableSection
                key={`detail-${r.rank}-${r.cv_slot ?? r.rank}-${r.candidate_name}`}
                title={
                  r.cv_slot != null
                    ? `${r.candidate_name} · CV #${r.cv_slot} — details`
                    : `${r.candidate_name} — details`
                }
                defaultOpen={false}
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <h4 className="mb-2 text-xs font-semibold uppercase text-emerald-500/90">
                      Strengths
                    </h4>
                    <ul className="list-inside list-disc space-y-1 text-sm text-emerald-100/90">
                      {r.strengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="mb-2 text-xs font-semibold uppercase text-red-400/90">
                      Weaknesses
                    </h4>
                    <ul className="list-inside list-disc space-y-1 text-sm text-red-100/80">
                      {r.weaknesses.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </ExpandableSection>
            ))}
          </div>

          <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
              Analysis
            </h3>
            <p className="mb-4 text-sm text-slate-300">
              {result.analysis.job_description_summary}
            </p>
            <div className="mb-4 flex flex-wrap gap-2">
              {result.analysis.key_requirements.map((k) => (
                <span
                  key={k}
                  className="rounded-md bg-slate-800 px-2.5 py-1 text-xs text-slate-200"
                >
                  {k}
                </span>
              ))}
            </div>
            <div className="mb-4 flex flex-wrap items-center gap-3 text-sm">
              <span className="text-slate-500">Average score:</span>
              <ScoreBadge
                score={Math.round(result.analysis.average_score)}
                label=""
              />
            </div>
            <p className="text-sm leading-relaxed text-slate-300">
              {result.analysis.recommendation}
            </p>
          </section>
        </div>
      ) : null}
    </div>
  );
}
