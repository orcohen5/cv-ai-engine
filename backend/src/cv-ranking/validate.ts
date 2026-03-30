import { stripMarkdownJsonFence } from "../llm/markdownFence.js";
import type { RankCvsResult, RankCvItem } from "./types.js";
import { isRankCvsResult } from "./rankGuards.js";
import { normalizeRankCvsPayload } from "./rankPayloadNormalize.js";
import { normalizeRankCvsResult } from "./rankNormalize.js";

const RANK_SCHEMA_ERROR =
  "Model JSON did not match the CV ranking schema (rankings / analysis).";

export function parseRankCvsJson(
  raw: string,
  cvs: RankCvItem[],
): RankCvsResult {
  const unfenced = stripMarkdownJsonFence(raw);
  let parsed: unknown;
  try {
    parsed = JSON.parse(unfenced);
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    throw new Error(`Model response was not valid JSON: ${reason}`);
  }

  const normalized = normalizeRankCvsPayload(parsed);

  if (!isRankCvsResult(normalized)) {
    throw new Error(RANK_SCHEMA_ERROR);
  }

  return normalizeRankCvsResult(normalized, cvs);
}
