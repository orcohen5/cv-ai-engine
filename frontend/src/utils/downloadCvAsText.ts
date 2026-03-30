import type { TailoredCv } from "../api/types";
import { formatTailoredCvPlainText } from "./formatTailoredCvPlainText";

export function downloadCvAsText(cv: TailoredCv): void {
  const text = formatTailoredCvPlainText(cv);
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${cv.full_name.replace(/\s+/g, "_")}_CV.txt`;
  a.click();
  URL.revokeObjectURL(url);
}
