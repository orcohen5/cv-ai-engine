import { completeClaudeMessage } from "../llm/claude/message.js";
import {
  CLAUDE_MODEL_NAME,
  TAILOR_CV_MAX_TOKENS,
} from "../llm/claude/config.js";
import {
  buildTailorCvPrompt,
  TAILOR_CV_INSTRUCTION_PROMPT,
} from "../prompts/cvTailoring.js";
import type { TailorCvInput, TailorCvResult } from "./types.js";
import { parseTailorCvJson } from "./validate.js";

export type {
  TailorCvInput,
  TailorCvResult,
  TailoredCv,
  TailoredEducation,
  TailoredExperience,
  TailoringNotes,
} from "./types.js";

export async function tailorCv(input: TailorCvInput): Promise<TailorCvResult> {
  const userPrompt = buildTailorCvPrompt(input.jobDescription, input.cvText);
  const raw = await completeClaudeMessage({
    prompt: TAILOR_CV_INSTRUCTION_PROMPT,
    userPrompt,
    model: CLAUDE_MODEL_NAME,
    maxTokens: TAILOR_CV_MAX_TOKENS,
  });
  return parseTailorCvJson(raw);
}
