import { after, NextRequest, NextResponse } from "next/server";
import { chatText, getGroqApiKey } from "@/lib/llm";
import { MIMIR_SYSTEM_PROMPT } from "@/lib/mimir/prompt";
import { formatRetrievalContext, retrievalReply, retrieveChunks } from "@/lib/mimir/retrieve";
import { logMimirMessage } from "@/lib/mimir/log";
import { checkMimirRateLimit } from "@/lib/mimir/rate-limit";

type ChatMessage = { role: "user" | "assistant"; content: string };

const REFUSAL = "That's not in my materials — see the Methodology page or contact the GRYPS team.";

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

function trimHistory(history: ChatMessage[], currentMessage: string): ChatMessage[] {
  return history
    .filter(
      (m): m is ChatMessage =>
        !!m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.length < 4000
    )
    .filter((m, index, list) => {
      const last = index === list.length - 1;
      return !(last && m.role === "user" && m.content.trim() === currentMessage);
    })
    .slice(-4);
}

function scheduleLog(entry: Parameters<typeof logMimirMessage>[0]) {
  after(() => {
    void logMimirMessage(entry);
  });
}

export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req);
  const limit = checkMimirRateLimit(clientIp);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many requests. Try again shortly." },
      {
        status: 429,
        headers: limit.retryAfterSec ? { "Retry-After": String(limit.retryAfterSec) } : undefined,
      }
    );
  }

  let body: {
    message?: string;
    sessionId?: string;
    history?: ChatMessage[];
    signatureContext?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const message = (body.message ?? "").trim();
  if (!message || message.length > 2000) {
    return NextResponse.json({ error: "Message required (max 2000 chars)" }, { status: 400 });
  }

  const sessionId =
    typeof body.sessionId === "string" && body.sessionId.length > 0
      ? body.sessionId.slice(0, 64)
      : `anon-${clientIp}-${Date.now()}`;

  const history = Array.isArray(body.history) ? trimHistory(body.history, message) : [];

  const signatureContext =
    typeof body.signatureContext === "string" ? body.signatureContext.slice(0, 4000) : "";
  const hasSignature = signatureContext.length > 0;
  const hasFollowUp = history.some((m) => m.role === "user");

  const { chunks, confidence } = retrieveChunks(message);
  const retrievalBlock = formatRetrievalContext(chunks, confidence);

  scheduleLog({
    sessionId,
    role: "user",
    content: message,
    retrievalConfidence: confidence,
  });

  const groqReady = Boolean(getGroqApiKey());
  const canGround = hasSignature || confidence !== "low";
  const useFastRetrieval =
    (confidence === "high" || confidence === "medium") &&
    !hasSignature &&
    !hasFollowUp &&
    chunks.length > 0;
  const useLlm = groqReady && canGround && !useFastRetrieval;

  let reply = REFUSAL;

  if (!canGround) {
    reply = REFUSAL;
  } else if (useFastRetrieval || !useLlm) {
    reply = retrievalReply(chunks);
  } else {
    try {
      const userPayload = [
        retrievalBlock,
        hasSignature ? `\nCURRENT SIGNATURE CONTEXT:\n${signatureContext}` : "",
        `\nUSER QUESTION:\n${message}`,
        "\nReply in 2–5 sentences. Plain text only.",
      ]
        .filter(Boolean)
        .join("\n");

      const { content } = await chatText({
        temperature: 0.2,
        maxTokens: 280,
        timeoutMs: 12_000,
        messages: [
          { role: "system", content: MIMIR_SYSTEM_PROMPT },
          ...history.map((m) => ({ role: m.role, content: m.content })),
          { role: "user", content: userPayload },
        ],
      });
      if (content.trim().length > 0) {
        reply = content.trim();
      } else if (chunks[0]) {
        reply = retrievalReply(chunks);
      }
    } catch (err) {
      const code = err && typeof err === "object" && "code" in err ? String(err.code) : "error";
      console.error("[mimir] chat failed:", code);
      reply = chunks[0]
        ? retrievalReply(chunks)
        : "I could not reach the assistant service just now. Try again, or see the Methodology page.";
    }
  }

  scheduleLog({
    sessionId,
    role: "assistant",
    content: reply,
    retrievalConfidence: confidence,
  });

  return NextResponse.json({
    reply,
    sessionId,
    retrievalConfidence: confidence,
    sources: chunks.map((c) => ({ title: c.title, source: c.source })),
  });
}
