import type { RankCvsResult, RankCvItem, TailorCvResult } from "./types";

export type {
  RankCvsResult,
  RankCvItem,
  TailorCvResult,
  TailoredCv,
  TailoredEducation,
  TailoredExperience,
  TailoringNotes,
  RankingEntry,
  RankCvsAnalysis,
} from "./types";

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(
  /\/$/,
  "",
) ?? "/api";

async function parseErrorResponse(res: Response): Promise<string> {
  try {
    const data = (await res.json()) as { error?: string };
    return data.error ?? `Request failed (${res.status})`;
  } catch {
    return `Request failed (${res.status})`;
  }
}

export async function tailorCv(
  jobDescription: string,
  cvText: string,
): Promise<TailorCvResult> {
  const res = await fetch(`${API_BASE}/tailor`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jobDescription, cvText }),
  });
  if (!res.ok) {
    throw new Error(await parseErrorResponse(res));
  }
  return res.json() as Promise<TailorCvResult>;
}

export async function rankCvs(
  jobDescription: string,
  cvs: RankCvItem[],
): Promise<RankCvsResult> {
  const res = await fetch(`${API_BASE}/rank`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jobDescription, cvs }),
  });
  if (!res.ok) {
    throw new Error(await parseErrorResponse(res));
  }
  return res.json() as Promise<RankCvsResult>;
}
