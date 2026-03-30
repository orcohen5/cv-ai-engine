import type { TailoredCv } from "../api/types";

/**
 * Plain-text representation of a tailored CV for ranking API `content` fields.
 */
export function formatTailoredCvPlainText(cv: TailoredCv): string {
  const lines: string[] = [];

  lines.push(cv.full_name);
  const contact = [cv.email, cv.phone, cv.location].filter(Boolean).join(" | ");
  lines.push(contact);
  if (cv.linkedin) lines.push(`LinkedIn: ${cv.linkedin}`);
  if (cv.github) lines.push(`GitHub: ${cv.github}`);
  lines.push("");
  lines.push("Professional summary");
  lines.push(cv.professional_summary);
  lines.push("");
  lines.push("Technical skills");
  for (const [category, skills] of Object.entries(cv.technical_skills)) {
    lines.push(`${category}: ${skills.join(", ")}`);
  }
  lines.push("");
  lines.push("Experience");
  for (const exp of cv.experience) {
    lines.push(`${exp.title} | ${exp.company} | ${exp.period}`);
    for (const h of exp.highlights) {
      lines.push(`- ${h}`);
    }
    lines.push("");
  }
  lines.push("Education");
  for (const ed of cv.education) {
    const note = ed.notes ? ` — ${ed.notes}` : "";
    lines.push(`${ed.degree} | ${ed.institution} | ${ed.period}${note}`);
  }
  if (cv.additional.courses.length || cv.additional.languages.length) {
    lines.push("");
    lines.push("Additional");
    if (cv.additional.courses.length) {
      lines.push(`Courses: ${cv.additional.courses.join(", ")}`);
    }
    if (cv.additional.languages.length) {
      lines.push(`Languages: ${cv.additional.languages.join(", ")}`);
    }
  }

  return lines.join("\n").trim();
}
