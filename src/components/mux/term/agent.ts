import { socials, windows } from "@/data/info";
import {
  AGENT_NAMES,
  type AgentTurn,
  MAX_TURN_LENGTH,
  MAX_TURNS,
  type PortfolioAgent,
} from "@/lib/portfolio-chat";
import { AgentError, streamAgent } from "../agent-transport";
import { PORTFOLIO_HOME } from "../portfolio-files";
import { getShellHost } from "../shell-host";
import {
  BOLD,
  bg,
  box,
  CURSOR_BAR,
  CURSOR_SHOW,
  fg,
  fit,
  link,
  moveTo,
  paint,
  sgr,
  width,
  wrap,
} from "./ansi";
import type { Key } from "./keys";
import { renderMarkdown, terminalText } from "./markdown";
import { fullscreen, type Program, type ProgramIO } from "./program";

type AssistantEntry = {
  kind: "assistant";
  text: string;
  interrupted?: boolean;
};

type Entry =
  | { kind: "user"; text: string }
  | AssistantEntry
  | { kind: "contact" }
  | { kind: "system"; text: string };

const APPEARANCE = {
  claude: { mark: "✻", color: fg.orange },
  codex: { mark: ">_", color: fg.gray },
  pi: { mark: "π", color: fg.magenta },
} satisfies Record<PortfolioAgent, { mark: string; color: number }>;

const SPINNER = ["✢", "✳", "✶", "✻", "✽", "✻", "✶", "✳"];

const bare = (href: string) =>
  href.replace(/^(mailto:|https:\/\/(www\.)?)/, "");

const contactLines = () =>
  socials.map(
    ({ name, href }) =>
      `${name.toLowerCase().padEnd(10)}${link(href, bare(href))}`,
  );

const COMMANDS: { name: string; description: string }[] = [
  { name: "help", description: "Show help and available commands" },
  { name: "clear", description: "Clear conversation history" },
  { name: "contact", description: "How to reach Harsh" },
  ...windows.map(({ label, command }) => ({
    name: label,
    description: `Switch to the ${label} window (${command})`,
  })),
  { name: "exit", description: "Exit the REPL" },
];

export function runAgent(io: ProgramIO, agent: PortfolioAgent): Program {
  const { mark, color } = APPEARANCE[agent];
  const codex = agent === "codex";
  const directory = io.cwd.replace(
    new RegExp(`^${PORTFOLIO_HOME}(?=/|$)`),
    "~",
  );
  const entries: Entry[] = [];
  const conversation: AgentTurn[] = [];
  const rendered = new WeakMap<
    AssistantEntry,
    { text: string; width: number; lines: string[] }
  >();
  let draft = "";
  let caret = 0;
  let busy: AbortController | null = null;
  let frameIndex = 0;
  let scrollBack = 0;
  let highlighted = 0;
  let notice = "";
  let lastCtrlC = 0;
  let codexCursor = "";
  const history: string[] = [];
  let historyIndex = -1;

  const timer = setInterval(() => {
    if (!busy) return;
    frameIndex++;
    screen.paint();
  }, 120);

  const suggestions = () =>
    draft.startsWith("/") && !/\s/.test(draft)
      ? COMMANDS.filter(({ name }) => name.startsWith(draft.slice(1)))
      : [];

  function entryLines(entry: Entry, cols: number): string[] {
    const w = Math.max(cols - 4, 10);
    switch (entry.kind) {
      case "user":
        return wrap(entry.text, w).map((line, i) =>
          codex
            ? ` ${paint(fit(`${i ? "  " : "› "}${line}`, Math.max(1, cols - 2)), bg.highlight)}`
            : paint(`${i ? "  " : "> "}${line}`, fg.gray),
        );
      case "contact":
        return [paint("  Contact Harsh", fg.green), ...contactLines()];
      case "assistant": {
        let cached = rendered.get(entry);
        if (cached?.text !== entry.text || cached.width !== w) {
          let lines: string[];
          try {
            lines = renderMarkdown(entry.text, w, window.location.href);
          } catch {
            lines = wrap(terminalText(entry.text), w);
          }
          cached = { text: entry.text, width: w, lines };
          rendered.set(entry, cached);
        }
        const out = cached.lines.map(
          (line, i) => `${i ? "  " : codex ? "• " : "⏺ "}${line}`,
        );
        if (entry.interrupted)
          out.push(paint("  ⎿  Interrupted by user", fg.red));
        return out;
      }
      case "system":
        return wrap(terminalText(entry.text), w).map((l) =>
          paint(`  ⎿  ${l}`, fg.gray),
        );
    }
  }

  function render(cols: number, rows: number) {
    const menu = suggestions();
    const welcome = box(
      codex
        ? [
            paint(`${mark} Codex`, BOLD),
            "",
            `${paint("directory", fg.gray)}  ${directory}`,
          ]
        : [
            `${paint(mark, color)} ${paint(AGENT_NAMES[agent], BOLD)}`,
            "",
            paint("  Ask about Harsh · /help for commands", fg.gray),
          ],
      Math.min(cols, codex ? Math.max(32, width(directory) + 15) : 60),
      color,
    );
    const log = [...welcome, ""];
    for (const entry of entries) {
      const lines = entryLines(entry, cols);
      if (lines.length) log.push(...lines, "");
    }
    if (busy) {
      const last = entries.at(-1);
      const status =
        last?.kind === "assistant" && last.text ? "Replying…" : "Thinking…";
      log.push(
        paint(
          codex
            ? "• Working"
            : `${SPINNER[frameIndex % SPINNER.length]} ${status}`,
          color,
        ),
        "",
      );
    }

    const below = menu.length
      ? menu
          .slice(0, 6)
          .map(({ name, description }, i) =>
            i === highlighted % menu.length
              ? paint(`  /${name.padEnd(12)}${description}`, fg.blue)
              : `  ${paint(`/${name}`.padEnd(13), fg.gray)}${paint(description, fg.gray)}`,
          )
      : [
          notice
            ? paint(`  ${notice}`, fg.gray)
            : paint(
                busy
                  ? "  esc to interrupt"
                  : codex
                    ? `  ${directory} · ? for shortcuts`
                    : "  ? for shortcuts · /exit to quit",
                fg.gray,
              ),
        ];
    if (codex) return renderCodex(log, below, cols, rows);

    const input = wrap(draft, Math.max(cols - 6, 1));
    const placeholder = paint(
      'Try "what is harsh building at swiggy?"',
      fg.gray,
    );
    const promptBox = box(
      input.map(
        (line, i) =>
          `${i ? "  " : paint("> ", BOLD)}${draft ? line : placeholder}`,
      ),
      cols,
      fg.gray,
    );
    const room = Math.max(rows - promptBox.length - below.length, 1);
    const visible = visibleLog(log, room);
    while (visible.length < room) visible.push("");
    return [...visible, ...promptBox, ...below];
  }

  function visibleLog(log: string[], room: number) {
    scrollBack = Math.min(scrollBack, Math.max(0, log.length - room));
    const end = log.length - scrollBack;
    return log.slice(Math.max(0, end - room), end);
  }

  function renderCodex(
    log: string[],
    below: string[],
    cols: number,
    rows: number,
  ) {
    const textWidth = Math.max(2, cols - 5);
    const lines = [""];
    let cells = 0;
    let offset = 0;
    let cursorLine = 0;
    let cursorCell = 0;

    for (const char of draft) {
      if (char !== "\n" && cells + width(char) > textWidth) {
        lines.push("");
        cells = 0;
      }
      if (offset === caret) {
        cursorLine = lines.length - 1;
        cursorCell = cells;
      }
      if (char === "\n") {
        lines.push("");
        cells = 0;
      } else {
        lines[lines.length - 1] += char;
        cells += width(char);
      }
      offset += char.length;
    }
    if (caret >= draft.length) {
      if (cells === textWidth) {
        lines.push("");
        cells = 0;
      }
      cursorLine = lines.length - 1;
      cursorCell = cells;
    }

    const footer = below.slice(0, Math.max(0, rows - 2));
    const availableInputRows = Math.max(1, rows - footer.length - 1);
    const padding = availableInputRows >= 5 ? 1 : 0;
    const maxInputRows = availableInputRows - 2 * padding;
    const inputTop = Math.max(0, cursorLine - maxInputRows + 1);
    const composer = lines
      .slice(inputTop, inputTop + maxInputRows)
      .map((line, i) => {
        const prefix = i + inputTop === 0 ? `${sgr(BOLD)}›${sgr(22)} ` : "  ";
        const input = draft
          ? fit(line, textWidth)
          : `${sgr(fg.gray)}${fit("Ask about Harsh’s work", textWidth)}`;
        return ` ${paint(`${prefix}${input} `, bg.highlight)}`;
      });
    if (padding) {
      const blank = ` ${paint(" ".repeat(textWidth + 3), bg.highlight)}`;
      composer.unshift(blank);
      composer.push(blank);
    }
    const visible = visibleLog(
      log,
      Math.max(0, rows - composer.length - footer.length),
    );
    codexCursor = moveTo(
      visible.length + cursorLine - inputTop + padding + 1,
      Math.min(cols, cursorCell + 4),
    );
    return [...visible, ...composer, ...footer];
  }

  function cursor(cols: number, rows: number) {
    if (codex) return `${codexCursor}${CURSOR_SHOW}${CURSOR_BAR}`;
    const menuRows = suggestions().length
      ? Math.min(suggestions().length, 6)
      : 1;
    const w = Math.max(cols - 6, 1);
    const lines = Math.max(1, wrap(draft, w).length);
    const boxTop = rows - menuRows - lines - 1;
    const line = Math.floor(caret / w);
    return `${moveTo(boxTop + line + 1, 5 + (caret % w))}${CURSOR_SHOW}${CURSOR_BAR}`;
  }

  const screen = fullscreen(io, render, { mouse: true, after: cursor });

  function stop() {
    clearInterval(timer);
    busy?.abort();
    screen.leave();
  }

  async function reply(prompt: string, controller: AbortController) {
    const user: AgentTurn = { role: "user", text: prompt };
    const turns = conversation.slice(-(MAX_TURNS - 1)).concat(user);
    const message: AssistantEntry = {
      kind: "assistant",
      text: "",
    };
    entries.push(message);
    try {
      for await (const chunk of streamAgent(turns, controller.signal, agent)) {
        message.text += chunk;
      }
      controller.signal.throwIfAborted();
      const text = message.text.trim().slice(0, MAX_TURN_LENGTH);
      if (!text) throw new AgentError("No reply received. Try again.");
      conversation.splice(0, conversation.length, ...turns, {
        role: "assistant",
        text,
      });
    } catch (error) {
      if (controller.signal.aborted) {
        message.interrupted = true;
      } else {
        entries.push({
          kind: "system",
          text:
            error instanceof AgentError
              ? error.message
              : "Could not finish the reply. Try again.",
        });
      }
    } finally {
      busy = null;
      screen.paint();
    }
  }

  function slash(text: string) {
    const name = text.slice(1).split(/\s/)[0];
    const tmux = (argv: string[]) => getShellHost()?.tmux(argv, "");
    if (name === "exit" || name === "quit") return stop();
    if (name === "clear") {
      entries.length = 0;
      conversation.length = 0;
      return;
    }
    entries.push({ kind: "user", text });
    if (name === "help") {
      entries.push({
        kind: "system",
        text: [
          ...COMMANDS.map(
            ({ name: n, description }) => `/${n.padEnd(10)} ${description}`,
          ),
          "",
          "esc interrupts · ctrl-c twice or ctrl-d exits · scroll with the wheel",
          "Run claude, codex, or pi from the shell.",
        ].join("\n"),
      });
    } else if (name === "contact") {
      entries.push({ kind: "contact" });
    } else if (windows.some(({ label }) => label === name)) {
      entries.push({
        kind: "system",
        text: `switched to ${name} · C-b l to come back`,
      });
      tmux(["select-window", "-t", name]);
    } else {
      entries.push({
        kind: "system",
        text: `Unknown command: /${name} · try /help`,
      });
    }
  }

  function submit() {
    const text = draft.trim();
    if (!text.startsWith("/") && text.length > MAX_TURN_LENGTH) {
      notice = `Keep prompts to ${MAX_TURN_LENGTH} characters.`;
      return;
    }
    draft = "";
    caret = 0;
    scrollBack = 0;
    if (!text) return;
    history.push(text);
    historyIndex = -1;
    if (text.startsWith("/")) return slash(text);
    entries.push({ kind: "user", text });
    const controller = new AbortController();
    busy = controller;
    void reply(text, controller);
  }

  function key(k: Key) {
    const menu = suggestions();
    notice = "";
    if (k.name === "wheelup" || k.name === "pageup") {
      scrollBack += k.name === "pageup" ? 10 : 3;
      return;
    }
    if (k.name === "wheeldown" || k.name === "pagedown") {
      scrollBack = Math.max(0, scrollBack - (k.name === "pagedown" ? 10 : 3));
      return;
    }
    if (k.mouse) return;
    if (k.ctrl && k.name === "c") {
      if (busy) return busy.abort();
      if (draft) {
        draft = "";
        caret = 0;
        return;
      }
      if (Date.now() - lastCtrlC < 1500) return stop();
      lastCtrlC = Date.now();
      notice = "Press Ctrl-C again to exit";
      return;
    }
    if (k.ctrl && k.name === "d" && !draft) return stop();
    if (k.name === "escape") {
      if (busy) busy.abort();
      else if (draft) {
        draft = "";
        caret = 0;
      }
      return;
    }
    if (
      menu.length &&
      (k.name === "up" || k.name === "down" || k.name === "tab")
    ) {
      if (k.name === "tab") {
        draft = `/${menu[highlighted % menu.length].name}`;
        caret = draft.length;
      } else
        highlighted =
          (highlighted + (k.name === "up" ? menu.length - 1 : 1)) % menu.length;
      return;
    }
    if (k.name === "enter") {
      if (busy) return;
      if (menu.length) draft = `/${menu[highlighted % menu.length].name}`;
      highlighted = 0;
      return submit();
    }
    if (k.name === "up" || k.name === "down") {
      if (!history.length) return;
      historyIndex =
        k.name === "up"
          ? historyIndex < 0
            ? history.length - 1
            : Math.max(0, historyIndex - 1)
          : historyIndex < 0
            ? -1
            : historyIndex + 1;
      if (historyIndex >= history.length) historyIndex = -1;
      draft = historyIndex < 0 ? "" : history[historyIndex];
      caret = draft.length;
      return;
    }
    if (k.name === "backspace") {
      if (caret === 0) return;
      draft = draft.slice(0, caret - 1) + draft.slice(caret);
      caret--;
    } else if (k.name === "left") caret = Math.max(0, caret - 1);
    else if (k.name === "right") caret = Math.min(draft.length, caret + 1);
    else if ((k.ctrl && k.name === "a") || k.name === "home") caret = 0;
    else if ((k.ctrl && k.name === "e") || k.name === "end")
      caret = draft.length;
    else if (k.ctrl && k.name === "u") {
      draft = draft.slice(caret);
      caret = 0;
    } else if (k.text && !k.ctrl && !k.alt) {
      if (k.text === "?" && !draft) {
        notice =
          "/ for commands · esc to interrupt · ctrl-c ×2 to exit · wheel scrolls";
        return;
      }
      const text = terminalText(k.text);
      draft = draft.slice(0, caret) + text + draft.slice(caret);
      caret += text.length;
      highlighted = 0;
    }
  }

  screen.enter();
  return {
    key(k) {
      key(k);
      screen.paint();
    },
    resize: screen.paint,
    dispose() {
      clearInterval(timer);
      busy?.abort();
    },
  };
}
