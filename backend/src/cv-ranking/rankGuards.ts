import { isRecord, isStringArray } from "../llm/json.js";
import type {
  RankCvsAnalysis,
  RankCvsResult,
  RankingEntry,
} from "./types.js";

function isRankingEntry(value: unknown): value is RankingEntry {
  if (!isRecord(value)) return false;
  return (
    typeof value.rank === "number" &&
    Number.isInteger(value.rank) &&
    value.rank >= 0 &&
    typeof value.candidate_name === "string" &&
    typeof value.score === "number" &&
    Number.isInteger(value.score) &&
    value.score >= 0 &&
    value.score <= 100 &&
    isStringArray(value.strengths) &&
    isStringArray(value.weaknesses) &&
    typeof value.summary === "string"
  );
}

function isRankCvsAnalysis(value: unknown): value is RankCvsAnalysis {
  if (!isRecord(value)) return false;
  return (
    typeof value.total_candidates === "number" &&
    Number.isInteger(value.total_candidates) &&
    typeof value.average_score === "number" &&
    Number.isFinite(value.average_score) &&
    typeof value.job_description_summary === "string" &&
    isStringArray(value.key_requirements) &&
    typeof value.recommendation === "string"
  );
}

export function isRankCvsResult(value: unknown): value is RankCvsResult {
  if (!isRecord(value)) return false;
  return (
    Array.isArray(value.rankings) &&
    value.rankings.every(isRankingEntry) &&
    isRankCvsAnalysis(value.analysis)
  );
}
