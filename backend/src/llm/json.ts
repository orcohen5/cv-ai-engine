export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((x) => typeof x === "string");
}

/**
 * Parse model output as JSON and validate with a type guard. Clear errors on failure.
 */
export function parseModelJson<T>(
  raw: string,
  isValid: (value: unknown) => value is T,
  invalidShapeMessage: string,
): T {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    throw new Error(`Model response was not valid JSON: ${reason}`);
  }

  if (!isValid(parsed)) {
    throw new Error(invalidShapeMessage);
  }

  return parsed;
}
