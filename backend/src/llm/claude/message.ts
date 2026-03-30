import Anthropic from "@anthropic-ai/sdk";
import { getAnthropicClient } from "./client.js";

export function extractTextFromMessage(message: Anthropic.Message): string {
  const parts: string[] = [];
  for (const block of message.content) {
    if (block.type === "text") {
      parts.push(block.text);
    }
  }
  return parts.join("\n").trim();
}

export interface CompleteClaudeMessageParams {
  /** Instruction / role prompt (sent to the API as the system parameter). */
  prompt: string;
  /** User-turn content (job description, CV text, etc.). */
  userPrompt: string;
  model: string;
  maxTokens: number;
  /** Override client (e.g. tests); defaults to env-based singleton behavior via getAnthropicClient */
  client?: Anthropic;
}

/**
 * Single user turn with instruction prompt + user content. Returns concatenated text blocks only.
 */
export async function completeClaudeMessage(
  params: CompleteClaudeMessageParams,
): Promise<string> {
  const client = params.client ?? getAnthropicClient();
  const message = await client.messages.create({
    model: params.model,
    max_tokens: params.maxTokens,
    system: params.prompt,
    messages: [{ role: "user", content: params.userPrompt }],
  });

  const text = extractTextFromMessage(message);
  if (!text) {
    throw new Error("Claude returned an empty text response");
  }
  return text;
}
