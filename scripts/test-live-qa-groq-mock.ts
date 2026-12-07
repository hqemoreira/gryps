/**
 * Mocked Groq live-QA provider checks — no network, no secrets logged.
 *
 *   npm run test:qa-live-mock
 */
import { estimateGroqQaCost } from "../lib/qa/live/cost-controls";
import { parseLiveAgentJson } from "../lib/qa/live/findings-parse";
import { GroqLiveProvider, GROQ_DEFAULT_QA_MODEL } from "../lib/qa/live/providers/groq";
import { resolveLiveProvider } from "../lib/qa/live/providers";
import { getGroqApiKey, isLlmConfigured } from "../lib/llm";

let passed = 0;
let failed = 0;

function record(name: string, ok: boolean, detail = "") {
  if (ok) {
    passed += 1;
    console.log("PASS:", name);
  } else {
    failed += 1;
    console.error("FAIL:", name, detail);
  }
}

async function withMockFetch(impl: typeof fetch, fn: () => Promise<void>) {
  const original = globalThis.fetch;
  globalThis.fetch = impl as typeof fetch;
  try {
    await fn();
  } finally {
    globalThis.fetch = original;
  }
}

async function main() {
  const prevKey = process.env.GROQ_API_KEY;
  delete process.env.GROQ_API_KEY;

  record("isLlmConfigured false without key", isLlmConfigured() === false);
  record("getGroqApiKey null without key", getGroqApiKey() === null);

  const unresolved = resolveLiveProvider();
  record("resolveLiveProvider null without key", unresolved.provider === null);
  record(
    "availability reports groq unavailable",
    unresolved.availability.length === 1 &&
      unresolved.availability[0].provider === "groq" &&
      unresolved.availability[0].available === false
  );

  const bare = new GroqLiveProvider();
  record("GroqLiveProvider unavailable without key", bare.checkAvailability().available === false);

  process.env.GROQ_API_KEY = "test-key-not-real";
  const ready = new GroqLiveProvider();
  record("GroqLiveProvider available with key", ready.checkAvailability().available === true);
  record(
    "default model is gpt-oss-20b family",
    (ready.checkAvailability().modelDefault ?? "").includes("gpt-oss-20b") ||
      GROQ_DEFAULT_QA_MODEL.includes("gpt-oss-20b")
  );

  const resolved = resolveLiveProvider();
  record("resolveLiveProvider returns groq only", resolved.provider?.id === "groq");

  let sawJsonMode = false;
  await withMockFetch(async (_url, init) => {
    const body = JSON.parse(String(init?.body ?? "{}")) as {
      response_format?: { type?: string };
      model?: string;
    };
    sawJsonMode = body.response_format?.type === "json_object";
    return new Response(
      JSON.stringify({
        id: "mock-1",
        model: body.model ?? GROQ_DEFAULT_QA_MODEL,
        choices: [
          {
            finish_reason: "stop",
            message: {
              content: JSON.stringify({
                summary: "ok",
                findings: [
                  {
                    findingId: "LIVE-MOCK-1",
                    severity: "HIGH",
                    kind: "verified_defect",
                    affected: "evidence.json",
                    description: "Provenance field missing in fixture evidence object",
                    evidence: ['"provenance": null'],
                    recommendedCorrection: "Restore provenance",
                    confidence: "high",
                    blocking: true,
                  },
                ],
              }),
            },
          },
        ],
        usage: { prompt_tokens: 100, completion_tokens: 50, total_tokens: 150 },
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  }, async () => {
    const result = await ready.complete({
      model: GROQ_DEFAULT_QA_MODEL,
      messages: [
        { role: "system", content: "review" },
        { role: "user", content: "fixture" },
      ],
      jsonObject: true,
      temperature: 0.2,
      maxTokens: 512,
      timeoutMs: 5_000,
    });
    record("mocked complete returns groq provider", result.provider === "groq");
    record("mocked complete requests json_object", sawJsonMode);
    record("mocked complete returns usage", (result.usage?.totalTokens ?? 0) === 150);
    record("mocked complete has latency", result.latencyMs >= 0);

    const parsed = parseLiveAgentJson("domain_model", result.content, {
      provider: result.provider,
      model: result.model,
    });
    record("mocked JSON parses to finding", parsed.ok && parsed.findings.length === 1);
  });

  const cost = estimateGroqQaCost({ promptTokens: 1_000_000, completionTokens: 1_000_000 });
  record("cost estimate uses both token sides", cost.estimatedUsd > 0 && cost.currency === "USD");

  if (prevKey === undefined) delete process.env.GROQ_API_KEY;
  else process.env.GROQ_API_KEY = prevKey;

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
