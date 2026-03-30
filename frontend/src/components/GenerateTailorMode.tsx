import { useState, type FormEvent, type RefObject } from "react";
import { tailorCv } from "../api/client";
import type { TailorCvResult } from "../api/types";
import { CvCard } from "./CvCard";
import { ErrorAlert } from "./ErrorAlert";
import { LoadingButton } from "./LoadingButton";

interface GenerateTailorModeProps {
  onResult: () => void;
  resultRef: RefObject<HTMLDivElement>;
}

export function GenerateTailorMode({ onResult, resultRef }: GenerateTailorModeProps) {
  const [jobDescription, setJobDescription] = useState("");
  const [cvText, setCvText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TailorCvResult | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data = await tailorCv(jobDescription.trim(), cvText.trim());
      setResult(data);
      onResult();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="tailor-jd"
            className="mb-1.5 block text-sm font-medium text-slate-300"
          >
            Job description
          </label>
          <textarea
            id="tailor-jd"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the job description here..."
            rows={6}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
            required
          />
        </div>
        <div>
          <label
            htmlFor="tailor-cv"
            className="mb-1.5 block text-sm font-medium text-slate-300"
          >
            Your CV
          </label>
          <textarea
            id="tailor-cv"
            value={cvText}
            onChange={(e) => setCvText(e.target.value)}
            placeholder="Paste your CV here..."
            rows={10}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
            required
          />
        </div>

        {error ? (
          <ErrorAlert message={error} onDismiss={() => setError(null)} />
        ) : null}

        <LoadingButton type="submit" loading={loading}>
          Tailor CV
        </LoadingButton>
      </form>

      {result ? (
        <div ref={resultRef} className="scroll-mt-6 pt-2">
          <CvCard result={result} showTailoringNotes />
        </div>
      ) : null}
    </div>
  );
}
