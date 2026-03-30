import { isRecord, isStringArray } from "../llm/json.js";
import type {
  TailoredCv,
  TailoredEducation,
  TailoredExperience,
  TailorCvResult,
  TailoringNotes,
} from "./types.js";

function isTechnicalSkills(value: unknown): value is Record<string, string[]> {
  if (!isRecord(value)) return false;
  return Object.values(value).every((v) => isStringArray(v));
}

function isTailoredExperience(value: unknown): value is TailoredExperience {
  if (!isRecord(value)) return false;
  return (
    typeof value.title === "string" &&
    typeof value.company === "string" &&
    typeof value.period === "string" &&
    isStringArray(value.highlights)
  );
}

function isTailoredEducation(value: unknown): value is TailoredEducation {
  if (!isRecord(value)) return false;
  return (
    typeof value.degree === "string" &&
    typeof value.institution === "string" &&
    typeof value.period === "string" &&
    (typeof value.notes === "string" || value.notes === null)
  );
}

function isTailoredCv(value: unknown): value is TailoredCv {
  if (!isRecord(value)) return false;
  const additional = value.additional;
  if (!isRecord(additional)) return false;
  return (
    typeof value.full_name === "string" &&
    typeof value.email === "string" &&
    typeof value.phone === "string" &&
    typeof value.location === "string" &&
    (value.linkedin === null || typeof value.linkedin === "string") &&
    (value.github === null || typeof value.github === "string") &&
    typeof value.professional_summary === "string" &&
    isTechnicalSkills(value.technical_skills) &&
    Array.isArray(value.experience) &&
    value.experience.every(isTailoredExperience) &&
    Array.isArray(value.education) &&
    value.education.every(isTailoredEducation) &&
    isStringArray(additional.courses) &&
    isStringArray(additional.languages)
  );
}

function isTailoringNotes(value: unknown): value is TailoringNotes {
  if (!isRecord(value)) return false;
  return (
    isStringArray(value.changes_made) &&
    typeof value.match_score === "number" &&
    Number.isInteger(value.match_score) &&
    value.match_score >= 0 &&
    value.match_score <= 100 &&
    typeof value.match_explanation === "string"
  );
}

export function isTailorCvResult(value: unknown): value is TailorCvResult {
  if (!isRecord(value)) return false;
  return (
    isTailoredCv(value.tailored_cv) && isTailoringNotes(value.tailoring_notes)
  );
}
