import { completeClaudeMessage } from "../llm/claude/message.js";
import {
  CLAUDE_MODEL_NAME,
  RANK_CVS_MAX_TOKENS,
} from "../llm/claude/config.js";
import {
  buildRankCvsPrompt,
  RANK_CVS_INSTRUCTION_PROMPT,
} from "../prompts/cvRanking.js";
import { MAX_RANK_CVS, MIN_RANK_CVS } from "./constants.js";
import type { RankCvsInput, RankCvsResult } from "./types.js";
import { parseRankCvsJson } from "./validate.js";

export type {
  RankCvsInput,
  RankCvsResult,
  RankCvsRequest,
  RankCvsResponse,
  RankingEntry,
  RankCvsAnalysis,
  RankCvItem,
} from "./types.js";

export async function rankCvs(input: RankCvsInput): Promise<RankCvsResult> {
  if (input.cvs.length < MIN_RANK_CVS) {
    throw new Error(
      `rankCvs requires at least ${MIN_RANK_CVS} CVs (same minimum as the HTTP API)`,
    );
  }
  if (input.cvs.length > MAX_RANK_CVS) {
    throw new Error(
      `rankCvs accepts at most ${MAX_RANK_CVS} CVs (same maximum as the HTTP API)`,
    );
  }

  const userPrompt = buildRankCvsPrompt(input.jobDescription, input.cvs);
  const raw = await completeClaudeMessage({
    prompt: RANK_CVS_INSTRUCTION_PROMPT,
    userPrompt,
    model: CLAUDE_MODEL_NAME,
    maxTokens: RANK_CVS_MAX_TOKENS,
  });
  return parseRankCvsJson(raw, input.cvs);
}
