/**
 * GroqCloud OpenAI-compatible chat helper (server-only).
 * Single provider — no secondary-provider fallback.
 * Used for optional Advisor prose and Mimir only — never for scoring.
 */

export const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
export const DEFAULT_MODEL = "openai/gpt-oss-20b";
const DEFAULT_TIMEOUT_MS = 25_000;
const DEFAULT_MAX_TOKENS = 1024;
const DEFAULT_RETRY_DELAY_MS = 1_500;
const MAX_RETRY_DELAY_MS = 5_000;

export const LLM_MODEL = process.env.GROQ_MODEL?.trim() || DEFAULT_MODEL;

export function getGroqApiKey(): string | null {
  const key = process.env.GROQ_API_KEY?.trim();
  return key || null;
}

export function isLlmConfigured(): boolean {
  return Boolean(getGroqApiKey());
}

export class LlmError extends Error {
  status?: number;
  code: string;

  constructor(message: string, opts?: { status?: number; code?: string }) {
    super(message);
    this.name = "LlmError";
    this.status = opts?.status;
    this.code = opts?.code ?? "provider";
  }
}

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

type ChatCompletionResponse = {
  choices?: Array<{ message?: { content?: string | null } }>;
  model?: string;
};

function getTimeoutMs(override?: number): number {
  if (typeof override === "number" && override >= 3_000 && override <= 55_000) {
    return override;
  }
  const raw = Number(process.env.GROQ_TIMEOUT_MS);
  if (Number.isFinite(raw) && raw >= 3_000 && raw <= 55_000) return raw;
  return DEFAULT_TIMEOUT_MS;
}

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

function shouldRetry(status: number): boolean {
  return status === 429 || (status >= 500 && status <= 599);
}

function retryDelayMs(response: Response): number {
  const header = response.headers.get("retry-after");
  if (header) {
    const asNum = Number(header);
    if (Number.isFinite(asNum) && asNum >= 0) {
      return Math.min(Math.max(asNum * 1000, 0), MAX_RETRY_DELAY_MS);
    }
    const asDate = Date.parse(header);
    if (Number.isFinite(asDate)) {
      const delta = asDate - Date.now();
      if (delta > 0) return Math.min(delta, MAX_RETRY_DELAY_MS);
    }
  }
  return DEFAULT_RETRY_DELAY_MS;
}

function codeForStatus(status: number): string {
  if (status === 429) return "rate_limit";
  if (status === 402) return "payment";
  if (status >= 500) return "provider";
  if (status >= 400) return "client";
  return "provider";
}

/**
 * Plain-text chat completion (no JSON mode).
 * Never logs keys, prompts, or message bodies.
 */
export async function chatText(args: {
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
  model?: string;
}): Promise<{ content: string; model: string }> {
  const apiKey = getGroqApiKey();
  if (!apiKey) {
    throw new LlmError("GROQ_API_KEY is not configured", {
      status: 503,
      code: "missing_key",
    });
  }

  const model = args.model ?? LLM_MODEL;
  const temperature = args.temperature ?? 0.2;
  const maxTokens = args.maxTokens ?? DEFAULT_MAX_TOKENS;
  const timeoutMs = getTimeoutMs(args.timeoutMs);

  const body = JSON.stringify({
    model,
    messages: args.messages,
    temperature,
    max_tokens: maxTokens,
  });

  let attempt = 0;
  let lastStatus: number | undefined;

  while (attempt < 2) {
    attempt += 1;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    let response: Response;
    try {
      response = await fetch(GROQ_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body,
        signal: controller.signal,
      });
    } catch (err) {
      clearTimeout(timer);
      if (err instanceof Error && err.name === "AbortError") {
        throw new LlmError("Groq request timed out", { code: "timeout" });
      }
      throw new LlmError("Groq request failed", { code: "network" });
    } finally {
      clearTimeout(timer);
    }

    lastStatus = response.status;

    if (response.ok) {
      let data: ChatCompletionResponse;
      try {
        data = (await response.json()) as ChatCompletionResponse;
      } catch {
        throw new LlmError("Groq returned non-JSON envelope", {
          code: "parse",
          status: lastStatus,
        });
      }
      const content = data.choices?.[0]?.message?.content?.trim();
      if (!content) {
        throw new LlmError("Groq returned an empty response", {
          code: "parse",
          status: lastStatus,
        });
      }
      return { content, model: data.model ?? model };
    }

    await response.text().catch(() => "");

    if (lastStatus === 402) {
      console.error("[llm]", "groq", lastStatus, "payment");
      throw new LlmError("Groq quota or payment required", {
        status: 402,
        code: "payment",
      });
    }

    if (shouldRetry(lastStatus) && attempt < 2) {
      console.error("[llm]", "groq", lastStatus, "retry");
      await sleep(retryDelayMs(response));
      continue;
    }

    const code = codeForStatus(lastStatus);
    console.error("[llm]", "groq", lastStatus, code);
    throw new LlmError(`Groq request failed (${lastStatus})`, {
      status: lastStatus,
      code,
    });
  }

  throw new LlmError(`Groq request failed (${lastStatus ?? "unknown"})`, {
    status: lastStatus,
    code: "provider",
  });
}
