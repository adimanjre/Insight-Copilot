import { createOpenAI } from "@ai-sdk/openai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";

// Add new providers here — only this file needs to change.
const DEFAULT_MODELS = {
  openai: "gpt-4o-mini",
  google: "gemini-1.5-flash",
} as const;

export type AIProvider = keyof typeof DEFAULT_MODELS;

/**
 * Returns the active LanguageModel.
 * Provider is controlled by AI_PROVIDER env var (default: "openai").
 * Model can be overridden with AI_MODEL env var.
 */
export function getModel() {
  const provider = (process.env.AI_PROVIDER ?? "openai") as AIProvider;
  const modelId = process.env.AI_MODEL ?? DEFAULT_MODELS[provider] ?? DEFAULT_MODELS.openai;

  if (provider === "google") {
    return createGoogleGenerativeAI()(modelId);
  }

  return createOpenAI()(modelId);
}
