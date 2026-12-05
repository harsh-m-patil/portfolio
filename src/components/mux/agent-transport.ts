import { EventSourceParserStream } from "eventsource-parser/stream";
import type { AgentTurn, PortfolioAgent } from "@/lib/portfolio-chat";

export class AgentError extends Error {}

const ENDPOINT = "/api/portfolio-chat";

export async function* streamAgent(
  turns: AgentTurn[],
  signal: AbortSignal,
  agent: PortfolioAgent = "claude",
): AsyncIterable<string> {
  const response = await fetch(`${ENDPOINT}?agent=${agent}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(turns),
    signal,
  });

  if (!response.ok || !response.body) {
    const data: { error?: unknown } | null = await response
      .json()
      .catch(() => null);
    throw new AgentError(
      typeof data?.error === "string"
        ? data.error
        : "Chat is unavailable. Try again.",
    );
  }

  const events = response.body
    .pipeThrough(new TextDecoderStream())
    .pipeThrough(new EventSourceParserStream({ maxBufferSize: 64_000 }));
  const reader = events.getReader();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) throw new AgentError("The reply ended early. Try again.");
      if (value.data === "[DONE]") return;
      const event: { type?: unknown; errorText?: unknown; delta?: unknown } =
        JSON.parse(value.data);
      if (event.type === "error" || event.type === "abort") {
        throw new AgentError(
          typeof event.errorText === "string"
            ? event.errorText
            : "The reply ended early. Try again.",
        );
      }
      if (event.type === "text-delta" && typeof event.delta === "string") {
        yield event.delta;
      }
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
