import { isRecord } from "../llm/json.js";

function toNullableStringField(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  if (typeof v === "string") return v.length === 0 ? null : v;
  return null;
}

function toStringArrayLoose(v: unknown): string[] {
  if (v === null || v === undefined) return [];
  if (typeof v === "string") return v.length > 0 ? [v] : [];
  if (!Array.isArray(v)) return [];
  return v.map((x) => String(x));
}

function normalizeTechnicalSkills(v: unknown): Record<string, string[]> {
  if (!isRecord(v)) return {};
  const out: Record<string, string[]> = {};
  for (const [key, val] of Object.entries(v)) {
    if (typeof val === "string") {
      out[key] = val.length > 0 ? [val] : [];
    } else if (Array.isArray(val)) {
      out[key] = val.map((x) => String(x));
    } else {
      out[key] = [];
    }
  }
  return out;
}

function normalizeExperienceEntry(
  item: Record<string, unknown>,
): Record<string, unknown> {
  const highlightsRaw = item.highlights;
  let highlights: string[];
  if (typeof highlightsRaw === "string") {
    if (highlightsRaw.length === 0) {
      highlights = [];
    } else {
      const lines = highlightsRaw
        .split(/\r?\n/)
        .map((l) => l.replace(/^[-•*\s]+/, "").trim())
        .filter(Boolean);
      highlights = lines.length > 0 ? lines : [highlightsRaw];
    }
  } else {
    highlights = toStringArrayLoose(highlightsRaw);
  }
  return {
    ...item,
    title: typeof item.title === "string" ? item.title : String(item.title ?? ""),
    company:
      typeof item.company === "string" ? item.company : String(item.company ?? ""),
    period: typeof item.period === "string" ? item.period : String(item.period ?? ""),
    highlights,
  };
}

function normalizeEducationEntry(
  item: Record<string, unknown>,
): Record<string, unknown> {
  const notes = toNullableStringField(item.notes);
  return {
    ...item,
    degree: typeof item.degree === "string" ? item.degree : String(item.degree ?? ""),
    institution:
      typeof item.institution === "string"
        ? item.institution
        : String(item.institution ?? ""),
    period: typeof item.period === "string" ? item.period : String(item.period ?? ""),
    notes,
  };
}

function normalizeTailoredCv(cv: Record<string, unknown>): Record<string, unknown> {
  const additionalRaw = cv.additional;
  const additional = isRecord(additionalRaw) ? additionalRaw : {};

  return {
    ...cv,
    full_name:
      typeof cv.full_name === "string"
        ? cv.full_name
        : String(cv.full_name ?? ""),
    email: typeof cv.email === "string" ? cv.email : String(cv.email ?? ""),
    phone: typeof cv.phone === "string" ? cv.phone : String(cv.phone ?? ""),
    location:
      typeof cv.location === "string" ? cv.location : String(cv.location ?? ""),
    linkedin: toNullableStringField(cv.linkedin),
    github: toNullableStringField(cv.github),
    professional_summary:
      typeof cv.professional_summary === "string"
        ? cv.professional_summary
        : String(cv.professional_summary ?? ""),
    technical_skills: normalizeTechnicalSkills(cv.technical_skills),
    experience: Array.isArray(cv.experience)
      ? cv.experience.map((e) =>
          isRecord(e) ? normalizeExperienceEntry(e) : e,
        )
      : [],
    education: Array.isArray(cv.education)
      ? cv.education.map((e) =>
          isRecord(e) ? normalizeEducationEntry(e) : e,
        )
      : [],
    additional: {
      courses: toStringArrayLoose(additional.courses),
      languages: toStringArrayLoose(additional.languages),
    },
  };
}

function clampIntScore(n: number): number {
  const r = Math.round(n);
  return Math.min(100, Math.max(0, r));
}

function normalizeTailoringNotes(
  notes: Record<string, unknown>,
): Record<string, unknown> {
  const rawScore = notes.match_score;
  let match_score = 0;
  if (typeof rawScore === "number" && Number.isFinite(rawScore)) {
    match_score = clampIntScore(rawScore);
  }

  const changes = notes.changes_made;
  const changes_made = Array.isArray(changes)
    ? changes.map((x) => String(x))
    : [];

  return {
    ...notes,
    changes_made,
    match_score,
    match_explanation:
      typeof notes.match_explanation === "string"
        ? notes.match_explanation
        : String(notes.match_explanation ?? ""),
  };
}

export function normalizeTailorCvPayload(value: unknown): unknown {
  if (!isRecord(value)) return value;
  const out: Record<string, unknown> = { ...value };

  if (isRecord(value.tailored_cv)) {
    out.tailored_cv = normalizeTailoredCv(value.tailored_cv);
  }

  if (isRecord(value.tailoring_notes)) {
    out.tailoring_notes = normalizeTailoringNotes(value.tailoring_notes);
  }

  return out;
}
