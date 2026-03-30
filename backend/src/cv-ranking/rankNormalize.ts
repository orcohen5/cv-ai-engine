import type { RankCvsResult, RankingEntry, RankCvItem } from "./types.js";

function extractNameFromCv(content: string): string {
  const line = content
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l.length > 0);
  if (!line) return "Unknown candidate";
  return line.slice(0, 200);
}

function normalizeName(s: string): string {
  return s.toLowerCase().replace(/\s+/g, " ").trim();
}

function matchScore(candidateName: string, cvFirstLine: string): number {
  const a = normalizeName(candidateName);
  const b = normalizeName(cvFirstLine);
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.includes(b) || b.includes(a)) return 0.9;
  const wordsA = new Set(a.split(/\s+/).filter((w) => w.length > 2));
  const wordsB = new Set(b.split(/\s+/).filter((w) => w.length > 2));
  let overlap = 0;
  for (const w of wordsA) {
    if (wordsB.has(w)) overlap++;
  }
  if (overlap >= 2) return 0.75;
  if (overlap === 1) return 0.45;
  return 0;
}

function syntheticRanking(name: string): RankingEntry {
  return {
    rank: 0,
    candidate_name: name.slice(0, 200),
    score: 0,
    strengths: [
      "Candidate was included in the pool; the model may have omitted a detailed entry.",
    ],
    weaknesses: [
      "Could not be fully evaluated in the automated ranking (incomplete model output).",
    ],
    summary:
      "This candidate was included in the batch; ranking was inferred or padded when the model returned fewer entries than requested.",
  };
}

function cloneRankingWithNote(base: RankingEntry, note: string): RankingEntry {
  return {
    ...base,
    summary: `${base.summary} ${note}`.trim(),
  };
}

/**
 * LLMs sometimes return one row per unique name, merge duplicates, or truncate output.
 * Produce exactly one ranking per CV by matching model rows to CVs (high score first),
 * then cloning for duplicate names or padding with synthetic rows.
 */
function reconcileRankingsToCvs(
  rankings: RankingEntry[],
  cvs: RankCvItem[],
): RankingEntry[] {
  const n = cvs.length;
  if (n === 0) return [];

  const ranked = [...rankings].sort((a, b) => b.score - a.score);
  const perCv: (RankingEntry | null)[] = Array(n).fill(null);
  const usedCv = new Set<number>();

  for (let j = 0; j < ranked.length; j++) {
    let bestI = -1;
    let bestScore = 0.35;
    const candName = ranked[j].candidate_name;
    for (let i = 0; i < n; i++) {
      if (usedCv.has(i)) continue;
      const m = matchScore(candName, extractNameFromCv(cvs[i].content));
      if (m > bestScore) {
        bestScore = m;
        bestI = i;
      }
    }
    if (bestI >= 0) {
      perCv[bestI] = ranked[j];
      usedCv.add(bestI);
    }
  }

  for (let i = 0; i < n; i++) {
    if (perCv[i] !== null) continue;

    const cvName = extractNameFromCv(cvs[i].content);
    const norm = normalizeName(cvName);

    for (let k = 0; k < n; k++) {
      if (k === i) continue;
      if (
        normalizeName(extractNameFromCv(cvs[k].content)) === norm &&
        perCv[k] !== null
      ) {
        perCv[i] = cloneRankingWithNote(
          perCv[k]!,
          "(Duplicate name in batch; same assessment applied.)",
        );
        break;
      }
    }

    if (perCv[i] !== null) continue;

    perCv[i] = syntheticRanking(cvName);
  }

  return perCv.map((r) => r!);
}

/**
 * After sorting by score, each row must map to exactly one request CV slot (1-based)
 * so the UI can label "CV #3" even when names match.
 */
function assignCvSlotsToSortedRankings(
  sortedByScoreDesc: RankingEntry[],
  cvs: RankCvItem[],
): RankingEntry[] {
  const n = cvs.length;
  const used = new Set<number>();
  const out: RankingEntry[] = [];

  for (const entry of sortedByScoreDesc) {
    let bestI = -1;
    let bestScore = 0.35;
    for (let i = 0; i < n; i++) {
      if (used.has(i)) continue;
      const m = matchScore(
        entry.candidate_name,
        extractNameFromCv(cvs[i].content),
      );
      if (m > bestScore) {
        bestScore = m;
        bestI = i;
      }
    }
    if (bestI < 0) {
      for (let i = 0; i < n; i++) {
        if (!used.has(i)) {
          bestI = i;
          break;
        }
      }
    }
    if (bestI >= 0) {
      used.add(bestI);
      out.push({ ...entry, cv_slot: bestI + 1 });
    }
  }

  return out;
}

/**
 * LLM output may have non-contiguous ranks, wrong order, wrong count, or 0-based ranks.
 * Sort by score descending and assign rank 1..n; align analysis counts and average.
 */
export function normalizeRankCvsResult(
  result: RankCvsResult,
  cvs: RankCvItem[],
): RankCvsResult {
  const expectedCvCount = cvs.length;
  if (expectedCvCount === 0) {
    throw new Error("Ranking requires at least one CV.");
  }

  let { rankings, analysis } = result;

  if (rankings.length !== expectedCvCount) {
    rankings = reconcileRankingsToCvs(rankings, cvs);
  }

  if (rankings.length !== expectedCvCount) {
    throw new Error(
      `Internal ranking reconciliation failed: expected ${expectedCvCount} entries, got ${rankings.length}.`,
    );
  }

  const sorted = [...rankings].sort((a, b) => b.score - a.score);
  const withSlots = assignCvSlotsToSortedRankings(sorted, cvs);
  const normalizedRankings: RankingEntry[] = withSlots.map((entry, index) => ({
    ...entry,
    rank: index + 1,
  }));

  const scores = normalizedRankings.map((r) => r.score);
  const average_score = scores.reduce((sum, s) => sum + s, 0) / scores.length;

  return {
    rankings: normalizedRankings,
    analysis: {
      ...analysis,
      total_candidates: expectedCvCount,
      average_score,
    },
  };
}
