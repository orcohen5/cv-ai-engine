export interface ValidatedTailorBody {
  jobDescription: string;
  cvText: string;
}

export type TailorRequestValidation =
  | { ok: true; data: ValidatedTailorBody }
  | { ok: false; error: string };

/**
 * Validates POST /api/tailor JSON body.
 */
export function validateTailorRequest(body: unknown): TailorRequestValidation {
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
  if (typeof b.cvText !== "string") {
    return { ok: false, error: "cvText is required and must be a string" };
  }

  const jobDescription = b.jobDescription.trim();
  const cvText = b.cvText.trim();

  if (jobDescription.length === 0) {
    return {
      ok: false,
      error: "jobDescription must be a non-empty string",
    };
  }
  if (cvText.length === 0) {
    return { ok: false, error: "cvText must be a non-empty string" };
  }

  return { ok: true, data: { jobDescription, cvText } };
}
