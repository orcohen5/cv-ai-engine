import { useEffect, useRef, useState, type FormEvent } from "react";
import { tailorCv } from "../api/client";
import type { RankCvItem, TailorCvResult } from "../api/types";
import { formatTailoredCvPlainText } from "../utils/formatTailoredCvPlainText";
import { CvCard } from "./CvCard";
import { ErrorAlert } from "./ErrorAlert";
import { ExpandableSection } from "./ExpandableSection";
import { LoadingButton } from "./LoadingButton";
import { ScoreBadge } from "./ScoreBadge";

const DEFAULT_COUNT = 5;
const MIN_BATCH = 2;
const MAX_BATCH = 10;
const DIVERSITY_HINTS = [
  "a junior developer with 1-2 years experience, career switcher from a non-tech field",
  "a senior engineer with 8+ years, deep backend and infrastructure expertise",
  "a mid-level developer with 4 years, stronger on frontend but learning backend",
  "an experienced tech lead with 6+ years, architecture and team management background",
  "a bootcamp graduate with 2 years professional experience, strong self-taught drive",
  "a senior developer with 10+ years, most experience in a completely different tech stack",
  "a mid-level fullstack developer with 5 years, mostly startup experience",
  "a developer with 3 years and a strong academic/research background",
  "an experienced developer with 7+ years who recently relocated internationally",
  "a mid-level engineer with 4 years, transitioning from data engineering",
];

/** Rotates per generated CV so each call gets varied identity and language signals (batch calls are independent). */
const GENDER_PRESENTATION = [
  "woman",
  "man",
  "woman",
  "man",
  "non-binary person",
  "woman",
  "man",
  "woman",
  "man",
  "woman",
] as const;

const LANGUAGE_PROFILES = [
  "Hebrew native, English fluent, Arabic conversational",
  "English native, French conversational, German basic",
  "Spanish native, English fluent",
  "Hindi native, English fluent, Tamil conversational",
  "Polish native, English fluent, German conversational",
  "Mandarin native, English fluent",
  "Arabic native, English fluent, French conversational",
  "Portuguese native, English fluent",
  "Russian native, English fluent, Hebrew basic",
  "English native, Spanish fluent, Italian conversational",
] as const;

const NAME_DIVERSITY_NOTES = [
  "Avoid overused AI-given first names (e.g. Marcus, Alex, James, Sarah loop); pick a distinctive first name that fits the profile.",
  "Use a first name from a different cultural/linguistic background than generic US-English defaults.",
  "First and last name should feel specific to a real region or family background—not the same pattern as typical template CVs.",
  "Do not default to the same first name you used in other fictional CVs; vary given names widely.",
  "Choose a memorable first name that is not one of the most common English male tech names.",
  "Pick a full name where first and last name are equally distinctive.",
  "Avoid repeating Marcus, David, or Jennifer-style defaults; explore less common authentic given names.",
  "First name should not be the same as other candidates in a multi-CV demo—assume uniqueness matters.",
  "Vary naming conventions (e.g. patronymic style, hyphenated, diacritics where appropriate for the locale).",
  "Full name must read as a plausible individual, not a placeholder.",
] as const;

interface BatchItem {
  id: string;
  result: TailorCvResult;
}

interface GenerateBatchModeProps {
  onSendToRanking: (jobDescription: string, cvs: RankCvItem[]) => void;
}

export function GenerateBatchMode({ onSendToRanking }: GenerateBatchModeProps) {
  const [jobDescription, setJobDescription] = useState("");
  const [count, setCount] = useState(DEFAULT_COUNT);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<BatchItem[]>([]);
  const batchResultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (items.length > 0 && !loading) {
      batchResultsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [items.length, loading]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setItems([]);
    setLoading(true);
    const jd = jobDescription.trim();
    const n = Math.min(MAX_BATCH, Math.max(MIN_BATCH, count));
    const next: BatchItem[] = [];

    try {
      for (let i = 0; i < n; i++) {
        const hint = DIVERSITY_HINTS[i % DIVERSITY_HINTS.length];
        const gender = GENDER_PRESENTATION[i % GENDER_PRESENTATION.length];
        const languages = LANGUAGE_PROFILES[i % LANGUAGE_PROFILES.length];
        const nameNote = NAME_DIVERSITY_NOTES[i % NAME_DIVERSITY_NOTES.length];
        const cvText = `Generate a completely fictional but realistic CV for: ${hint}. This person is applying to the role described in the job description.

Identity and authenticity (this request):
- Present this candidate as a ${gender}. Include a balanced mix of backgrounds across generated CVs; do not default to men only.
- Full name: use a distinctive FIRST name and LAST name. ${nameNote} Avoid clichéd AI clusters for both parts (including overused surnames like "Chen", "Patel", "Kim", "Rivera", "Martinez" when they feel like templates).
- Languages section: use this exact profile as a baseline but you may adjust slightly for realism: "${languages}". Do NOT default every candidate to "English (Native), Spanish (Conversational)"—vary native language, fluency levels, and regional pairs across different CVs.
- Vary city/country, education institution style, and career narrative details so this CV does not read like a copy of others with only the name changed.

Candidate ${i + 1} of ${n}.`;
        const id = crypto.randomUUID();
        const result = await tailorCv(jd, cvText);
        next.push({ id, result });
        setItems([...next]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  function handleSendToRanking() {
    const jd = jobDescription.trim();
    if (!jd || items.length < 2) return;
    const cvs: RankCvItem[] = items.map((it) => ({
      id: it.id,
      content: formatTailoredCvPlainText(it.result.tailored_cv),
    }));
    onSendToRanking(jd, cvs);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="batch-jd"
            className="mb-1.5 block text-sm font-medium text-slate-300"
          >
            Job description
          </label>
          <textarea
            id="batch-jd"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the job description here..."
            rows={6}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
            required
          />
        </div>
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label
              htmlFor="batch-count"
              className="mb-1.5 block text-sm font-medium text-slate-300"
            >
              How many CVs to generate
            </label>
            <input
              id="batch-count"
              type="number"
              min={MIN_BATCH}
              max={MAX_BATCH}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="w-28 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
            />
          </div>
        </div>

        {error ? (
          <ErrorAlert message={error} onDismiss={() => setError(null)} />
        ) : null}

        <LoadingButton type="submit" loading={loading}>
          Generate CVs
        </LoadingButton>
      </form>

      {items.length > 0 ? (
        <div ref={batchResultsRef} className="scroll-mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-slate-300">
              Generated ({items.length})
            </h3>
            <button
              type="button"
              onClick={handleSendToRanking}
              className="rounded-lg border border-sky-500/50 bg-sky-600/20 px-4 py-2 text-sm font-medium text-sky-300 hover:bg-sky-600/30"
            >
              Send all to Ranking
            </button>
          </div>
          <ul className="grid gap-4 sm:grid-cols-1 lg:grid-cols-2">
            {items.map((it) => (
              <li key={it.id}>
                <ExpandableSection
                  title={`${it.result.tailored_cv.full_name} — match ${it.result.tailoring_notes.match_score}`}
                  defaultOpen={false}
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <ScoreBadge
                        score={it.result.tailoring_notes.match_score}
                        label="Match"
                      />
                      <p className="text-xs text-slate-400 line-clamp-3">
                        {it.result.tailored_cv.professional_summary}
                      </p>
                    </div>
                    <CvCard result={it.result} showTailoringNotes={false} />
                  </div>
                </ExpandableSection>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
