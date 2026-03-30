import { stripMarkdownJsonFence } from "../llm/markdownFence.js";
import type { TailorCvResult } from "./types.js";
import { isTailorCvResult } from "./tailorGuards.js";
import { normalizeTailorCvPayload } from "./tailorNormalize.js";

const TAILOR_SCHEMA_ERROR =
  "Model JSON did not match the tailor CV schema (tailored_cv / tailoring_notes).";

export function parseTailorCvJson(raw: string): TailorCvResult {
  const unfenced = stripMarkdownJsonFence(raw);
  let parsed: unknown;
  try {
    parsed = JSON.parse(unfenced);
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    throw new Error(`Model response was not valid JSON: ${reason}`);
  }

  const normalized = normalizeTailorCvPayload(parsed);

  if (!isTailorCvResult(normalized)) {
    throw new Error(TAILOR_SCHEMA_ERROR);
  }

  return normalized;
}
