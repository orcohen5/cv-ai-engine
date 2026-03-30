import { isRecord } from "../llm/json.js";

function normalizeStringListField(value: unknown): string[] {
  if (typeof value === "string") {
    if (!value.trim()) return [];
    const lines = value
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    return lines.length > 0 ? lines : [value];
  }
  if (!Array.isArray(value)) return [];
  return value.map((x) => String(x));
}

function clampIntScore(n: number): number {
  const r = Math.round(n);
  return Math.min(100, Math.max(0, r));
}

function normalizeRankingEntry(
  entry: Record<string, unknown>,
): Record<string, unknown> {
  let score = 0;
  if (typeof entry.score === "number" && Number.isFinite(entry.score)) {
    score = clampIntScore(entry.score);
  }

  let rank = 0;
  if (typeof entry.rank === "number" && Number.isFinite(entry.rank)) {
    rank = Math.max(0, Math.round(entry.rank));
  }

  return {
    ...entry,
    rank,
    candidate_name:
      typeof entry.candidate_name === "string"
        ? entry.candidate_name
        : String(entry.candidate_name ?? ""),
    score,
    strengths: normalizeStringListField(entry.strengths),
    weaknesses: normalizeStringListField(entry.weaknesses),
    summary:
      typeof entry.summary === "string"
        ? entry.summary
        : String(entry.summary ?? ""),
  };
}

function normalizeRankAnalysis(
  analysis: Record<string, unknown>,
): Record<string, unknown> {
  const keyRaw = analysis.key_requirements;
  let key_requirements: string[];
  if (typeof keyRaw === "string") {
    key_requirements = keyRaw.trim() ? [keyRaw] : [];
  } else if (Array.isArray(keyRaw)) {
    key_requirements = keyRaw.map((x) => String(x));
  } else {
    key_requirements = [];
  }

  let total_candidates = 0;
  if (
    typeof analysis.total_candidates === "number" &&
    Number.isFinite(analysis.total_candidates)
  ) {
    total_candidates = Math.round(analysis.total_candidates);
  }

  let average_score = 0;
  if (
    typeof analysis.average_score === "number" &&
    Number.isFinite(analysis.average_score)
  ) {
    average_score = analysis.average_score;
  }

  return {
    ...analysis,
    total_candidates,
    average_score,
    job_description_summary:
      typeof analysis.job_description_summary === "string"
        ? analysis.job_description_summary
        : String(analysis.job_description_summary ?? ""),
    key_requirements,
    recommendation:
      typeof analysis.recommendation === "string"
        ? analysis.recommendation
        : String(analysis.recommendation ?? ""),
  };
}

/**
 * Coerce common LLM shape issues (string vs array, floats, markdown handled upstream).
 */
export function normalizeRankCvsPayload(value: unknown): unknown {
  if (!isRecord(value)) return value;
  const out: Record<string, unknown> = { ...value };

  if (Array.isArray(value.rankings)) {
    out.rankings = value.rankings.map((item) =>
      isRecord(item) ? normalizeRankingEntry(item) : item,
    );
  }

  if (isRecord(value.analysis)) {
    out.analysis = normalizeRankAnalysis(value.analysis);
  }

  return out;
}
