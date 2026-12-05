export type AgentTurn = { role: "user" | "assistant"; text: string };

/** Streams the assistant's reply to the conversation as text chunks. */
export type AgentTransport = (
  turns: AgentTurn[],
  signal: AbortSignal,
) => AsyncIterable<string>;

const OFFLINE_REPLY =
  "I'm not connected to a model yet — Harsh is still wiring me up. " +
  "Until then: README.md on the left has his work, projects and writing, " +
  "or reach him at humpatil1@gmail.com.";

function wait(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(signal.reason);
      },
      { once: true },
    );
  });
}

export const offlineTransport: AgentTransport = async function* (_, signal) {
  await wait(700, signal);
  for (const word of OFFLINE_REPLY.split(/(?<= )/)) {
    await wait(28, signal);
    yield word;
  }
};
