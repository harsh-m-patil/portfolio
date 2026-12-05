import {
  projects,
  skillGroups,
  socials,
  windows,
  workExperience,
} from "@/data/info";
import { offlineTransport } from "../agent-transport";
import { getShellHost } from "../shell-host";
import {
  BOLD,
  box,
  CURSOR_BAR,
  CURSOR_SHOW,
  fg,
  link,
  moveTo,
  paint,
  wrap,
} from "./ansi";
import type { Key } from "./keys";
import { fullscreen, type ProgramFactory } from "./program";

type Entry =
  | { kind: "user"; text: string }
  | { kind: "assistant"; text: string; interrupted?: boolean }
  | { kind: "tool"; call: string; output: string[] }
  | { kind: "system"; text: string };

type Reply = { tool?: { call: string; output: string[] }; text: string };

const SPINNER = ["✢", "✳", "✶", "✻", "✽", "✻", "✶", "✳"];

const bare = (href: string) =>
  href.replace(/^(mailto:|https:\/\/(www\.)?)/, "");

const contactLines = () =>
  socials.map(
    ({ name, href }) =>
      `${name.toLowerCase().padEnd(10)}${link(href, bare(href))}`,
  );

function answer(question: string): Reply | null {
  const q = question.toLowerCase();
  if (/contact|email|reach|hire|online|github|linkedin|twitter|\bx\b/.test(q)) {
    return {
      tool: { call: "Bash(cat contact.txt)", output: contactLines() },
      text: "Email is the fastest way to reach Harsh. He's also on GitHub, LinkedIn and X — links above (ctrl-click to open).",
    };
  }
  if (/project|built|build|repo|side|made/.test(q)) {
    return {
      tool: {
        call: "Bash(ls projects)",
        output: projects.map(({ repo }) => repo),
      },
      text: `${projects
        .map(({ name, description }) => `• ${name} — ${description}`)
        .join("\n")}\n\nREADME.md has links, or run "repos" in a shell.`,
    };
  }
  if (/work|job|swiggy|experience|intern|career|talnex|role/.test(q)) {
    const roles = workExperience.flatMap(({ company, roles }) =>
      roles.map(
        (r) => `• ${r.title} @ ${company} (${r.period}) — ${r.highlight}`,
      ),
    );
    return {
      tool: { call: "Read(work/)", output: [`Read ${roles.length} files`] },
      text: `${roles.join("\n")}\n\nREADME.md has the details.`,
    };
  }
  if (/stack|skill|tech|language|tool|use/.test(q)) {
    return {
      tool: {
        call: "Read(stack.md)",
        output: [`Read ${skillGroups.length} sections`],
      },
      text: skillGroups
        .map(
          ({ label, skills }) =>
            `• ${label}: ${skills.map((s) => s.name).join(", ")}`,
        )
        .join("\n"),
    };
  }
  if (/writ|blog|post|article/.test(q)) {
    const posts = getShellHost()?.posts ?? [];
    return {
      tool: {
        call: "Bash(ls -t writing)",
        output: posts.map((p) => p.title).slice(0, 6),
      },
      text: posts.length
        ? `Latest: "${posts[0].title}". README.md lists everything, or run \`open writing/<post>.md\` in a shell.`
        : "Nothing published yet.",
    };
  }
  return null;
}

const COMMANDS: { name: string; description: string }[] = [
  { name: "help", description: "Show help and available commands" },
  { name: "clear", description: "Clear conversation history" },
  { name: "contact", description: "How to reach Harsh" },
  { name: "model", description: "Show the current model" },
  ...windows.map(({ label, command }) => ({
    name: label,
    description: `Switch to the ${label} window (${command})`,
  })),
  { name: "exit", description: "Exit the REPL" },
];

export const claude: ProgramFactory = (io) => {
  const entries: Entry[] = [
    { kind: "user", text: "where can I find harsh online?" },
    { kind: "tool", call: "Bash(cat contact.txt)", output: contactLines() },
  ];
  let draft = "";
  let caret = 0;
  let busy: AbortController | null = null;
  let frameIndex = 0;
  let scrollBack = 0;
  let highlighted = 0;
  let notice = "";
  let lastCtrlC = 0;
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
        return wrap(entry.text, w).map((l, i) =>
          paint(`${i ? "  " : "> "}${l}`, fg.gray),
        );
      case "tool":
        return [
          `${paint("⏺", fg.green)} ${paint(entry.call.replace(/\(.*/, ""), BOLD)}${entry.call.slice(entry.call.indexOf("("))}`,
          ...entry.output.map(
            (l, i) => `${paint(i ? "     " : "  ⎿  ", fg.gray)}${l}`,
          ),
        ];
      case "assistant": {
        const out = entry.text
          ? wrap(entry.text, w).map((l, i) => `${i ? "  " : "⏺ "}${l}`)
          : [];
        if (entry.interrupted)
          out.push(paint("  ⎿  Interrupted by user", fg.red));
        return out;
      }
      case "system":
        return wrap(entry.text, w).map((l) => paint(`  ⎿  ${l}`, fg.gray));
    }
  }

  function render(cols: number, rows: number) {
    const menu = suggestions();
    const welcome = box(
      [
        `${paint("✻", fg.orange)} Welcome to ${paint("Claude Code", BOLD)} ${paint("· harsh's copy", fg.gray)}`,
        "",
        paint("  /help for help · ask anything about Harsh", fg.gray),
        paint("  cwd: ~/portfolio", fg.gray),
      ],
      Math.min(cols, 60),
      fg.orange,
    );
    const log = [...welcome, ""];
    for (const entry of entries) {
      const lines = entryLines(entry, cols);
      if (lines.length) log.push(...lines, "");
    }
    if (busy) {
      log.push(
        `${paint(`${SPINNER[frameIndex % SPINNER.length]} Thinking…`, fg.orange)} ${paint("(esc to interrupt)", fg.gray)}`,
        "",
      );
    }

    const input = wrap(draft || "", Math.max(cols - 6, 1));
    const placeholder = draft
      ? null
      : paint('Try "what is harsh building at swiggy?"', fg.gray);
    const promptBox = box(
      input.map(
        (l, i) =>
          `${i ? "  " : paint("> ", BOLD)}${i === 0 && placeholder ? placeholder : l}`,
      ),
      cols,
      fg.gray,
    );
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
            : `${paint(busy ? "  esc to interrupt" : "  ? for shortcuts · /exit to quit", fg.gray)}${" ".repeat(Math.max(1, cols - 38 - 20))}${paint("● offline preview", fg.orange)}`,
        ];
    const room = Math.max(rows - promptBox.length - below.length, 1);
    scrollBack = Math.min(scrollBack, Math.max(0, log.length - room));
    const end = log.length - scrollBack;
    const visible = log.slice(Math.max(0, end - room), end);
    while (visible.length < room) visible.push("");
    return [...visible, ...promptBox, ...below];
  }

  function cursor(cols: number, rows: number) {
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

  async function stream(reply: Reply | null, signal: AbortSignal) {
    const wait = (ms: number) =>
      new Promise<void>((resolve, reject) => {
        const t = setTimeout(resolve, ms);
        signal.addEventListener(
          "abort",
          () => {
            clearTimeout(t);
            reject(signal.reason);
          },
          { once: true },
        );
      });
    await wait(600);
    if (reply?.tool) {
      entries.push({ kind: "tool", ...reply.tool });
      await wait(350);
    }
    const message: Entry & { kind: "assistant" } = {
      kind: "assistant",
      text: "",
    };
    entries.push(message);
    try {
      if (reply) {
        for (const word of reply.text.split(/(?<=\s)/)) {
          await wait(22);
          message.text += word;
          screen.paint();
        }
      } else {
        for await (const chunk of offlineTransport([], signal)) {
          message.text += chunk;
          screen.paint();
        }
      }
    } catch {
      message.interrupted = true;
    }
  }

  function slash(text: string) {
    const name = text.slice(1).split(/\s/)[0];
    const tmux = (argv: string[]) => getShellHost()?.tmux(argv, "");
    if (name === "exit" || name === "quit") return stop();
    if (name === "clear") {
      entries.length = 0;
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
        ].join("\n"),
      });
    } else if (name === "contact") {
      entries.push({
        kind: "tool",
        call: "Bash(cat contact.txt)",
        output: contactLines(),
      });
    } else if (name === "model") {
      entries.push({
        kind: "system",
        text: "model: none · offline preview, credentials not configured yet",
      });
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
    void stream(answer(text), controller.signal)
      .catch(() => {
        const last = entries.at(-1);
        if (last?.kind === "assistant") last.interrupted = true;
        else entries.push({ kind: "assistant", text: "", interrupted: true });
      })
      .finally(() => {
        if (busy === controller) busy = null;
        screen.paint();
      });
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
      draft = draft.slice(0, caret) + k.text + draft.slice(caret);
      caret += k.text.length;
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
};
