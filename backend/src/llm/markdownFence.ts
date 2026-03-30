/**
 * Strip optional ``` / ```json fences from model output before JSON.parse.
 */
export function stripMarkdownJsonFence(text: string): string {
  let s = text.trim();
  const open = /^```(?:json)?\s*/i;
  const close = /\s*```\s*$/;
  if (open.test(s)) {
    s = s.replace(open, "").replace(close, "").trim();
  }
  return s;
}
