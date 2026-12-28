/**
 * GRYPS Groq migration checks — mocked provider + deterministic integrity.
 * Never prints API keys or prompts.
 *
 *   npm run test:llm
 */
const BANNED_LEGACY_LLM = {
  key: ["MIS", "TRAL_API_KEY"].join(""),
  host: ["api.", String.fromCharCode(109, 105, 115, 116, 114, 97, 108), ".ai"].join(""),
  pkg: [
    "@",
    String.fromCharCode(109, 105, 115, 116, 114, 97, 108),
    "ai/",
    String.fromCharCode(109, 105, 115, 116, 114, 97, 108),
    "ai",
  ].join(""),
};
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { chatText, getGroqApiKey, isLlmConfigured, LlmError } from "../lib/llm";
import { isAcceptableRecommendationProse } from "../lib/recommendation-prose";
import { scoreSite, scoreSiteSync } from "../lib/scoring";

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

const FIXTURE = {
  site_coordinates: { lat: 68.0, lng: 23.0 },
  vertical: "mining",
  autonomy_level: "remote",
  operation_criticality: "high",
  providers: ["starlink"],
  current_setup: "single_leo",
  priorities: ["uptime"],
};

function signatureCore(result: ReturnType<typeof scoreSiteSync>) {
  const sig = result.resilience_signature;
  return {
    score: sig.score,
    grade: sig.grade,
    summary: sig.summary,
    // Structured fields that must stay deterministic
    risks: result.risk_factors,
    options: result.connectivity_options,
    composition: result.score_composition,
  };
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

function legacyLlmStillPresent(): string | null {
  const files = ["package.json", "lib/llm.ts"];
  for (const file of files) {
    const text = readFileSync(join(process.cwd(), file), "utf8");
    if (
      text.includes(BANNED_LEGACY_LLM.key) ||
      text.includes(BANNED_LEGACY_LLM.host) ||
      text.includes(BANNED_LEGACY_LLM.pkg)
    ) {
      return file;
    }
  }
  return null;
}

async function main() {
  const prevKey = process.env.GROQ_API_KEY;
  delete process.env.GROQ_API_KEY;

  const bannedHit = legacyLlmStillPresent();
  record("legacy LLM provider removed from runtime files", bannedHit == null, bannedHit ?? "");

  // --- Deterministic integrity ---
  const syncA = scoreSiteSync(FIXTURE);
  const syncB = scoreSiteSync(FIXTURE);
  record(
    "scoreSiteSync is deterministic (same fixture)",
    JSON.stringify(signatureCore(syncA)) === JSON.stringify(signatureCore(syncB))
  );

  const asyncNoKey = await scoreSite({ ...FIXTURE, ai_interpretation: true });
  record(
    "numeric signature unchanged when AI opt-in but no GROQ key",
    JSON.stringify(signatureCore(asyncNoKey)) === JSON.stringify(signatureCore(syncA))
  );
  record(
    "recommendation falls back to deterministic without key",
    asyncNoKey.recommendation === syncA.recommendation
  );

  const asyncOff = await scoreSite({ ...FIXTURE, ai_interpretation: false });
  record(
    "ai_interpretation false keeps numeric signature",
    JSON.stringify(signatureCore(asyncOff)) === JSON.stringify(signatureCore(syncA))
  );

  // --- Prose guard ---
  record(
    "prose guard accepts plain commentary",
    isAcceptableRecommendationProse(
      "Prioritise diversity of paths and human-reviewed failover drills for this remote site profile."
    )
  );
  record(
    "prose guard rejects invented percentage",
    !isAcceptableRecommendationProse("Expect 99.9% availability with this setup.")
  );
  record(
    "prose guard rejects SLA language",
    !isAcceptableRecommendationProse("This meets a contractual SLA for uptime.")
  );

  // --- LLM helper ---
  record("isLlmConfigured false without key", isLlmConfigured() === false);
  record("getGroqApiKey null without key", getGroqApiKey() === null);

  try {
    await chatText({ messages: [{ role: "user", content: "hi" }] });
    record("missing key throws", false);
  } catch (e) {
    record(
      "missing key throws LlmError missing_key",
      e instanceof LlmError && e.code === "missing_key"
    );
  }

  process.env.GROQ_API_KEY = "test-key-not-real";
  let fetchCalls = 0;

  await withMockFetch(
    async () => {
      fetchCalls += 1;
      return new Response("rate", { status: 429 });
    },
    async () => {
      fetchCalls = 0;
      let threw: unknown;
      try {
        await chatText({ messages: [{ role: "user", content: "x" }], timeoutMs: 5000 });
      } catch (e) {
        threw = e;
      }
      record(
        "HTTP 429 retries at most once",
        threw instanceof LlmError && threw.code === "rate_limit" && fetchCalls === 2,
        `calls=${fetchCalls}`
      );
    }
  );

  await withMockFetch(
    async () => {
      fetchCalls += 1;
      return new Response("err", { status: 503 });
    },
    async () => {
      fetchCalls = 0;
      let threw: unknown;
      try {
        await chatText({ messages: [{ role: "user", content: "x" }], timeoutMs: 5000 });
      } catch (e) {
        threw = e;
      }
      record(
        "HTTP 5xx retries at most once",
        threw instanceof LlmError && fetchCalls === 2,
        `calls=${fetchCalls}`
      );
    }
  );

  await withMockFetch(
    async () => {
      fetchCalls += 1;
      return new Response("bad", { status: 400 });
    },
    async () => {
      fetchCalls = 0;
      let threw: unknown;
      try {
        await chatText({ messages: [{ role: "user", content: "x" }], timeoutMs: 5000 });
      } catch (e) {
        threw = e;
      }
      record(
        "HTTP 4xx not retried",
        threw instanceof LlmError && threw.code === "client" && fetchCalls === 1,
        `calls=${fetchCalls}`
      );
    }
  );

  await withMockFetch(
    async (_url, init) => {
      return new Promise((_resolve, reject) => {
        const signal = init?.signal;
        if (signal) {
          signal.addEventListener("abort", () => {
            const err = new Error("aborted");
            err.name = "AbortError";
            reject(err);
          });
        }
      });
    },
    async () => {
      let threw: unknown;
      try {
        await chatText({
          messages: [{ role: "user", content: "x" }],
          timeoutMs: 50,
        });
      } catch (e) {
        threw = e;
      }
      record(
        "timeout raises LlmError timeout",
        threw instanceof LlmError && threw.code === "timeout"
      );
    }
  );

  // Soft-fail: provider error must not change numbers
  await withMockFetch(
    async () => new Response("nope", { status: 500 }),
    async () => {
      const withFail = await scoreSite({ ...FIXTURE, ai_interpretation: true });
      record(
        "Advisor Groq failure keeps deterministic numbers",
        JSON.stringify(signatureCore(withFail)) === JSON.stringify(signatureCore(syncA))
      );
      record(
        "Advisor Groq failure keeps deterministic recommendation text",
        withFail.recommendation === syncA.recommendation
      );
    }
  );

  // Acceptable prose changes text only
  await withMockFetch(
    async () => {
      return new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content:
                  "Keep Layer-B mitigations and path diversity in focus for this remote high-criticality profile. Treat commentary as model interpretation of the deterministic Signature, not live network performance.",
              },
            },
          ],
          model: "openai/gpt-oss-20b",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    },
    async () => {
      const withProse = await scoreSite({ ...FIXTURE, ai_interpretation: true });
      record(
        "opt-in prose can change recommendation text only",
        withProse.recommendation !== syncA.recommendation &&
          JSON.stringify(signatureCore(withProse)) === JSON.stringify(signatureCore(syncA))
      );
    }
  );

  // Reject SLA-laden prose
  await withMockFetch(
    async () => {
      return new Response(
        JSON.stringify({
          choices: [
            { message: { content: "This site will achieve 99.95% availability under SLA." } },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    },
    async () => {
      const rejected = await scoreSite({ ...FIXTURE, ai_interpretation: true });
      record(
        "unsupported SLA/% prose excluded (soft-fail to deterministic)",
        rejected.recommendation === syncA.recommendation
      );
    }
  );

  let liveVerified = false;
  if (prevKey && prevKey.trim()) {
    process.env.GROQ_API_KEY = prevKey;
    try {
      const live = await scoreSite({ ...FIXTURE, ai_interpretation: true });
      liveVerified = JSON.stringify(signatureCore(live)) === JSON.stringify(signatureCore(syncA));
      record("LIVE Groq advise prose keeps numeric signature", liveVerified);
    } catch (e) {
      record(
        "LIVE Groq advise prose keeps numeric signature",
        false,
        e instanceof Error ? e.name : "err"
      );
    }
  } else {
    console.log(
      "SKIP: LIVE Groq — GROQ_API_KEY not set (simulated tests only; not a live verification)"
    );
  }

  if (prevKey === undefined) delete process.env.GROQ_API_KEY;
  else process.env.GROQ_API_KEY = prevKey;

  console.log("");
  console.log("Passed:", passed, "Failed:", failed);
  console.log("Live verified:", liveVerified);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error("Harness error:", err instanceof Error ? err.message : "unknown");
  process.exit(1);
});
