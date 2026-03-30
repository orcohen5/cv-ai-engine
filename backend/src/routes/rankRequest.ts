import { MAX_RANK_CVS, MIN_RANK_CVS } from "../cv-ranking/constants.js";
import type { RankCvItem } from "../cv-ranking/types.js";

export type RankRequestValidation =
  | { ok: true; data: { jobDescription: string; cvs: RankCvItem[] } }
  | { ok: false; error: string };

/**
 * Validates POST /api/rank JSON body.
 */
export function validateRankRequest(body: unknown): RankRequestValidation {
  if (body === null || typeof body !== "object") {
    return { ok: false, error: "Request body must be a JSON object" };
  }

  const b = body as Record<string, unknown>;

  if (typeof b.jobDescription !== "string") {
    return {
      ok: false,
      error: "jobDescription is required and must be a string",
    };
  }

  const jobDescription = b.jobDescription.trim();
  if (jobDescription.length === 0) {
    return {
      ok: false,
      error: "jobDescription must be a non-empty string",
    };
  }

  if (!Array.isArray(b.cvs)) {
    return { ok: false, error: "cvs is required and must be an array" };
  }

  if (b.cvs.length < MIN_RANK_CVS) {
    return {
      ok: false,
      error: `cvs must contain at least ${MIN_RANK_CVS} items`,
    };
  }
  if (b.cvs.length > MAX_RANK_CVS) {
    return {
      ok: false,
      error: `cvs must contain at most ${MAX_RANK_CVS} items`,
    };
  }

  for (let i = 0; i < b.cvs.length; i++) {
    const slot = i + 1;
    const item = b.cvs[i];
    if (item === null || typeof item !== "object") {
      return {
        ok: false,
        error: `CV #${slot} must be an object with id and content strings`,
      };
    }
    const cv = item as Record<string, unknown>;
    if (typeof cv.id !== "string") {
      return {
        ok: false,
        error: `CV #${slot}: id is required and must be a string`,
      };
    }
    if (typeof cv.content !== "string") {
      return {
        ok: false,
        error: `CV #${slot}: content is required and must be a string`,
      };
    }
    if (cv.id.trim().length === 0) {
      return {
        ok: false,
        error: `CV #${slot}: id must not be empty`,
      };
    }
    if (cv.content.trim().length === 0) {
      return {
        ok: false,
        error: `CV #${slot} is empty — paste CV text or remove this slot before ranking`,
      };
    }
  }

  const cvs: RankCvItem[] = b.cvs.map((item) => {
    const cv = item as Record<string, string>;
    return {
      id: cv.id.trim(),
      content: cv.content.trim(),
    };
  });

  return { ok: true, data: { jobDescription, cvs } };
}
