import type { TailorCvResult } from "../api/types";
import { downloadCvAsDocx } from "../utils/generateCvDocx";
import { downloadCvAsText } from "../utils/downloadCvAsText";
import { ScoreBadge } from "./ScoreBadge";

interface CvCardProps {
  result: TailorCvResult;
  showTailoringNotes?: boolean;
}

export function CvCard({ result, showTailoringNotes = true }: CvCardProps) {
  const { tailored_cv: cv, tailoring_notes: notes } = result;

  return (
    <article className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60 shadow-lg">
      <div className="border-b border-slate-800 bg-slate-900/80 px-5 py-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-xl font-semibold text-slate-50">{cv.full_name}</h2>
            <p className="mt-1 text-sm text-slate-400">
              {[cv.email, cv.phone, cv.location].filter(Boolean).join(" · ")}
            </p>
            <div className="mt-2 flex flex-wrap gap-3 text-xs text-sky-400">
              {cv.linkedin ? (
                <span>LinkedIn: {cv.linkedin}</span>
              ) : null}
              {cv.github ? <span>GitHub: {cv.github}</span> : null}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => void downloadCvAsDocx(cv)}
              className="rounded-md border border-sky-500/80 bg-sky-600/80 px-2.5 py-1.5 text-xs font-medium text-sky-50 hover:bg-sky-600"
            >
              Download .docx
            </button>
            <button
              type="button"
              onClick={() => downloadCvAsText(cv)}
              className="rounded-md border border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800/70"
            >
              Download .txt
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-6 px-5 py-5">
        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Professional summary
          </h3>
          <p className="text-sm leading-relaxed text-slate-300">
            {cv.professional_summary}
          </p>
        </section>

        <section>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Technical skills
          </h3>
          <div className="space-y-3">
            {Object.entries(cv.technical_skills).map(([category, skills]) => (
              <div key={category}>
                <p className="mb-1.5 text-xs font-medium text-slate-400">{category}</p>
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((s) => (
                    <span
                      key={`${category}-${s}`}
                      className="rounded-md bg-slate-800 px-2 py-0.5 text-xs text-slate-200"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Experience
          </h3>
          <ul className="space-y-4">
            {cv.experience.map((exp) => (
              <li key={`${exp.company}-${exp.period}`} className="text-sm">
                <p className="font-medium text-slate-100">
                  {exp.title} · {exp.company}
                </p>
                <p className="text-xs text-slate-500">{exp.period}</p>
                <ul className="mt-2 list-inside list-disc space-y-1 text-slate-300">
                  {exp.highlights.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Education
          </h3>
          <ul className="space-y-2 text-sm text-slate-300">
            {cv.education.map((ed) => (
              <li key={`${ed.institution}-${ed.period}`}>
                <span className="font-medium text-slate-200">{ed.degree}</span>
                {" — "}
                {ed.institution} ({ed.period})
                {ed.notes ? (
                  <span className="block text-xs text-slate-500">{ed.notes}</span>
                ) : null}
              </li>
            ))}
          </ul>
        </section>

        {(cv.additional.courses.length > 0 || cv.additional.languages.length > 0) ? (
          <section className="text-sm text-slate-400">
            {cv.additional.courses.length > 0 ? (
              <p>
                <span className="font-medium text-slate-500">Courses: </span>
                {cv.additional.courses.join(", ")}
              </p>
            ) : null}
            {cv.additional.languages.length > 0 ? (
              <p className="mt-1">
                <span className="font-medium text-slate-500">Languages: </span>
                {cv.additional.languages.join(", ")}
              </p>
            ) : null}
          </section>
        ) : null}
      </div>

      {showTailoringNotes ? (
        <footer className="border-t border-slate-800 bg-slate-950/50 px-5 py-4">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Tailoring notes
          </h3>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <ScoreBadge score={notes.match_score} label="Match" />
          </div>
          <ul className="mb-3 list-inside list-disc space-y-1 text-sm text-slate-400">
            {notes.changes_made.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
          <p className="text-sm leading-relaxed text-slate-300">
            {notes.match_explanation}
          </p>
        </footer>
      ) : null}
    </article>
  );
}
