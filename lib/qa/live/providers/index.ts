import { GroqLiveProvider, GROQ_DEFAULT_QA_MODEL } from "@/lib/qa/live/providers/groq";
import type {
  LiveModelProvider,
  LiveProviderId,
  ProviderAvailability,
} from "@/lib/qa/live/providers/types";

export type { LiveModelProvider, LiveProviderId, ProviderAvailability };
export { GroqLiveProvider, GROQ_DEFAULT_QA_MODEL };

/**
 * Resolve the sole live inference provider (GroqCloud).
 * No Mistral / OpenAI-compatible fallback — missing key ⇒ unavailable.
 */
export function resolveLiveProvider(): {
  provider: LiveModelProvider | null;
  availability: ProviderAvailability[];
} {
  const groq = new GroqLiveProvider();
  const availability = [groq.checkAvailability()];
  if (groq.checkAvailability().available) {
    return { provider: groq, availability };
  }
  return { provider: null, availability };
}
