/**
 * GroqCloud live QA adapter (Phase-4 / P6-S7).
 * OpenAI-compatible Chat Completions via fetch — no SDK.
 * Aligns with lib/llm.ts (GROQ_API_KEY, default openai/gpt-oss-20b).
 * Supports response_format json_object for structured reviewer output.
 */
import { DEFAULT_MODEL, getGroqApiKey, GROQ_URL, LLM_MODEL } from "@/lib/llm";
import type {
  ChatCompletionRequest,
  ChatCompletionResult,
  LiveModelProvider,
  ProviderAvailability,
} from "@/lib/qa/live/providers/types";

export const GROQ_DEFAULT_QA_MODEL = LLM_MODEL || DEFAULT_MODEL;

/** Approximate public list prices for cost ceilings (informational; verify before batch spend). */
export const GROQ_OSS_20B_COST_PER_1M = {
  inputUsd: 0.1,
  outputUsd: 0.5,
  basis: "openai/gpt-oss-20b approximate public list on GroqCloud (verify current pricing before batch)",
};

export class GroqLiveProvider implements LiveModelProvider {
  readonly id = "groq" as const;
  readonly displayName = "GroqCloud";
  private readonly apiKey: string | null;
  private readonly defaultModel: string;

  constructor(options?: { apiKey?: string; defaultModel?: string }) {
    this.apiKey = options?.apiKey?.trim() || getGroqApiKey();
    this.defaultModel = options?.defaultModel ?? GROQ_DEFAULT_QA_MODEL;
  }

  checkAvailability(): ProviderAvailability {
    if (!this.apiKey) {
      return {
        provider: "groq",
        available: false,
        reason: "GROQ_API_KEY not set in process environment",
        modelDefault: this.defaultModel,
      };
    }
    return {
      provider: "groq",
      available: true,
      modelDefault: this.defaultModel,
    };
  }

  async complete(req: ChatCompletionRequest): Promise<ChatCompletionResult> {
    const avail = this.checkAvailability();
    if (!avail.available) {
      throw new Error(avail.reason ?? "Groq provider unavailable");
    }
    const model = req.model || this.defaultModel;
    const timeoutMs = req.timeoutMs ?? 60_000;
    const t0 = Date.now();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(GROQ_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: req.messages,
          temperature: req.temperature ?? 0.2,
          max_tokens: req.maxTokens ?? 2048,
          ...(req.jsonObject ? { response_format: { type: "json_object" } } : {}),
        }),
        signal: controller.signal,
      });
      const latencyMs = Date.now() - t0;
      const body = (await res.json()) as {
        id?: string;
        model?: string;
        choices?: Array<{
          finish_reason?: string;
          message?: { content?: string };
        }>;
        usage?: {
          prompt_tokens?: number;
          completion_tokens?: number;
          total_tokens?: number;
        };
        error?: { message?: string };
      };
      if (!res.ok) {
        throw new Error(body.error?.message ?? `Groq HTTP ${res.status}`);
      }
      const content = body.choices?.[0]?.message?.content ?? "";
      return {
        provider: "groq",
        model: body.model ?? model,
        content,
        finishReason: body.choices?.[0]?.finish_reason,
        usage: body.usage
          ? {
              promptTokens: body.usage.prompt_tokens,
              completionTokens: body.usage.completion_tokens,
              totalTokens: body.usage.total_tokens,
            }
          : undefined,
        latencyMs,
        requestId: body.id,
        rawExcerpt: content.slice(0, 500),
      };
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        throw new Error(`Groq timeout after ${timeoutMs}ms`);
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }
}
