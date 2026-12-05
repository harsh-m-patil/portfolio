import { type WindowId, windows } from "@/data/info";
import {
  applyLayout,
  type Direction,
  LAYOUTS,
  type LayoutName,
  type LayoutNode,
  type Leaf,
  leaves,
  type PaneKind,
  pane,
  removePane,
  resizePane,
  rotatePanes,
  split,
  splitPane,
  swapPanes,
  uid,
} from "./layout";
import { type CommandResult, getPaneInfo } from "./shell-host";

export type ListId = "projects" | "work" | "writing";

export type MuxWindow = {
  id: string;
  name: string;
  badge: string;
  hue: string;
  layout: LayoutNode;
  focus: string;
  lastPane: string | null;
  zoomed: boolean;
  layoutIndex: number;
};

export type Prompt =
  | { kind: "command"; value: string }
  | { kind: "rename"; value: string }
  | { kind: "confirm"; message: string; command: string[] };

export type MuxState = {
  windows: MuxWindow[];
  current: number;
  last: number | null;
  direction: 1 | -1;
  selection: Record<ListId, number>;
  overlay: "help" | "tree" | "panes" | null;
  prompt: Prompt | null;
  message: string | null;
  detached: "detached" | "exited" | null;
};

export type Origin = "key" | "prompt" | "shell" | "casual";

export type Effect =
  | { type: "dispose"; ids: string[] }
  | { type: "focus-input" }
  | { type: "transition" };

export type ExecContext = {
  origin: Origin;
  paneId?: string;
  rects?: () => Map<string, DOMRect>;
};

type Execution = { state: MuxState; output: CommandResult; effects: Effect[] };

const STARTUP: Record<PaneKind, string | null> = {
  readme: "nvim README.md",
  claude: "claude",
  shell: null,
};

/** The command a pane's shell types at its first prompt. */
export function startupCommand(kind: PaneKind) {
  return STARTUP[kind];
}

/** What the pane is running right now (tmux's pane_current_command). */
export function paneTitle(leaf: Leaf) {
  return (
    getPaneInfo(leaf.id)?.command ??
    startupCommand(leaf.kind)?.split(" ")[0] ??
    "bash"
  );
}

/* ── default session ──────────────────────────────────────────────────── */

const DEFAULT_LAYOUTS: Record<WindowId, () => LayoutNode> = {
  home: () =>
    split(
      "home-s0",
      "row",
      [pane("home-readme", "readme"), pane("home-claude", "claude")],
      [58, 42],
    ),
};

export function initialState(): MuxState {
  return {
    windows: windows.map(({ id, label, badge, hue }) => {
      const layout = DEFAULT_LAYOUTS[id]();
      return {
        id,
        name: label,
        badge,
        hue,
        layout,
        focus: leaves(layout)[0].id,
        lastPane: null,
        zoomed: false,
        layoutIndex: -1,
      };
    }),
    current: 0,
    last: null,
    direction: 1,
    selection: { projects: 0, work: 0, writing: 0 },
    overlay: null,
    prompt: null,
    message: null,
    detached: null,
  };
}

/* ── key bindings ─────────────────────────────────────────────────────── */

export type Binding = {
  key: string;
  command: string;
  note: string;
  repeat?: boolean;
};

const arrows: [key: string, flag: Direction, word: string][] = [
  ["ArrowUp", "U", "up"],
  ["ArrowDown", "D", "down"],
  ["ArrowLeft", "L", "left"],
  ["ArrowRight", "R", "right"],
];

export const PREFIX_BINDINGS: Binding[] = [
  { key: "%", command: "split-window -h", note: "split pane left / right" },
  { key: '"', command: "split-window -v", note: "split pane top / bottom" },
  ...arrows.map(([key, flag, word]) => ({
    key,
    command: `select-pane -${flag}`,
    note: `focus pane ${word}`,
    repeat: true,
  })),
  { key: "o", command: "select-pane -t :.+", note: "focus next pane" },
  { key: ";", command: "last-pane", note: "focus last pane" },
  { key: "q", command: "display-panes", note: "show pane numbers" },
  { key: "z", command: "resize-pane -Z", note: "zoom pane" },
  ...arrows.map(([key, flag, word]) => ({
    key: `C-${key}`,
    command: `resize-pane -${flag}`,
    note: `resize pane ${word}`,
    repeat: true,
  })),
  ...arrows.map(([key, flag, word]) => ({
    key: `M-${key}`,
    command: `resize-pane -${flag} 5`,
    note: `resize pane ${word} ×5`,
    repeat: true,
  })),
  { key: "{", command: "swap-pane -U", note: "swap with previous pane" },
  { key: "}", command: "swap-pane -D", note: "swap with next pane" },
  { key: "C-o", command: "rotate-window", note: "rotate panes" },
  { key: "!", command: "break-pane", note: "break pane into a window" },
  {
    key: "x",
    command: 'confirm-before -p "kill-pane #P? (y/n)" kill-pane',
    note: "kill pane",
  },
  { key: " ", command: "next-layout", note: "cycle layouts" },
  ...LAYOUTS.map((name, i) => ({
    key: `M-${i + 1}`,
    command: `select-layout ${name}`,
    note: name,
  })),
  { key: "c", command: "new-window", note: "new window" },
  { key: ",", command: "rename-window", note: "rename window" },
  {
    key: "&",
    command: 'confirm-before -p "kill-window #W? (y/n)" kill-window',
    note: "kill window",
  },
  { key: "n", command: "next-window", note: "next window" },
  { key: "p", command: "previous-window", note: "previous window" },
  { key: "l", command: "last-window", note: "last window" },
  { key: "w", command: "choose-tree -Zw", note: "choose window / pane" },
  { key: "s", command: "choose-tree -Zs", note: "choose session" },
  { key: ":", command: "command-prompt", note: "command prompt" },
  { key: "i", command: "display-message", note: "show window info" },
  { key: "?", command: "list-keys", note: "list key bindings" },
  { key: "d", command: "detach-client", note: "detach" },
];

const BY_KEY = new Map(PREFIX_BINDINGS.map((b) => [b.key, b]));

export function lookupBinding(key: string): Binding | undefined {
  if (/^\d$/.test(key)) {
    const index = key === "0" ? 10 : Number(key);
    return {
      key,
      command: `select-window -t :=${index}`,
      note: "select window",
    };
  }
  return BY_KEY.get(key);
}

export function keyLabel(key: string) {
  return key.replace(/Arrow(\w+)/, "$1").replace(/^ $/, "Space");
}

/** Normalises a key event to tmux's key names: `C-b`, `M-Up`, `%`. */
export function keyName(event: KeyboardEvent) {
  let key = event.key;
  if (event.altKey && /^Digit\d$/.test(event.code)) key = event.code.slice(5);
  if (event.ctrlKey && key.length === 1) key = key.toLowerCase();
  return `${event.ctrlKey ? "C-" : ""}${event.altKey ? "M-" : ""}${key}`;
}

/* ── command parsing ──────────────────────────────────────────────────── */

export function tokenize(input: string) {
  const tokens: string[] = [];
  const pattern = /"((?:\\.|[^"\\])*)"|'([^']*)'|(\S+)/g;
  for (const match of input.matchAll(pattern)) {
    tokens.push(match[1]?.replace(/\\(.)/g, "$1") ?? match[2] ?? match[3]);
  }
  return tokens;
}

function parseArgs(args: string[], valueFlags = "") {
  const flags = new Set<string>();
  const values: Record<string, string> = {};
  const rest: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (rest.length === 0 && /^-[A-Za-z]+$/.test(arg)) {
      for (const flag of arg.slice(1)) {
        if (valueFlags.includes(flag) && i + 1 < args.length) {
          values[flag] = args[++i];
        } else {
          flags.add(flag);
        }
      }
    } else {
      rest.push(arg);
    }
  }
  return { flags, values, rest };
}

const ALIASES: Record<string, string> = {
  splitw: "split-window",
  neww: "new-window",
  killp: "kill-pane",
  killw: "kill-window",
  "kill-session": "kill-server",
  selectw: "select-window",
  selectp: "select-pane",
  next: "next-window",
  prev: "previous-window",
  last: "last-window",
  lastp: "last-pane",
  resizep: "resize-pane",
  swapp: "swap-pane",
  breakp: "break-pane",
  rotatew: "rotate-window",
  selectl: "select-layout",
  nextl: "next-layout",
  prevl: "previous-layout",
  renamew: "rename-window",
  rename: "rename-session",
  displayp: "display-panes",
  display: "display-message",
  lsw: "list-windows",
  lsp: "list-panes",
  ls: "list-sessions",
  lsk: "list-keys",
  lscm: "list-commands",
  detach: "detach-client",
  attach: "attach-session",
  a: "attach-session",
  at: "attach-session",
  new: "new-session",
  confirm: "confirm-before",
  source: "source-file",
  set: "set-option",
  setw: "set-window-option",
  bind: "bind-key",
  unbind: "unbind-key",
};

/* ── execution ────────────────────────────────────────────────────────── */

const ok = (stdout = ""): CommandResult => ({
  stdout,
  stderr: "",
  exitCode: 0,
});
const fail = (stderr: string): CommandResult => ({
  stdout: "",
  stderr: `${stderr}\n`,
  exitCode: 1,
});

const HUES = ["red", "amber", "green", "cyan", "blue", "violet"];
const NESTED = "sessions should be nested with care, unset $TMUX to force";

function patch(
  state: MuxState,
  index: number,
  update: (win: MuxWindow) => MuxWindow,
): MuxState {
  return {
    ...state,
    windows: state.windows.with(index, update(state.windows[index])),
  };
}

function selectWindow(state: MuxState, index: number): MuxState {
  if (index === state.current || !state.windows[index]) return state;
  return {
    ...state,
    current: index,
    last: state.current,
    direction: index > state.current ? 1 : -1,
  };
}

function focusPane(win: MuxWindow, id: string): MuxWindow {
  if (id === win.focus) return win;
  return { ...win, focus: id, lastPane: win.focus };
}

function shellWindow(state: MuxState, name: string, layout: LayoutNode) {
  const all = leaves(layout);
  return {
    id: uid("w"),
    name,
    badge: name.slice(0, 2),
    hue: HUES[state.windows.length % HUES.length],
    layout,
    focus: all[0].id,
    lastPane: null,
    zoomed: false,
    layoutIndex: -1,
  } satisfies MuxWindow;
}

function killWindow(state: MuxState, index: number): Execution {
  const ids = leaves(state.windows[index].layout).map((leaf) => leaf.id);
  const remaining = state.windows.toSpliced(index, 1);
  const effects: Effect[] = [{ type: "dispose", ids }];
  if (remaining.length === 0) {
    return {
      state: { ...state, windows: [], detached: "exited", prompt: null },
      output: ok(),
      effects,
    };
  }
  const shift = (i: number | null) =>
    i === null || i === index ? null : i > index ? i - 1 : i;
  const current =
    index === state.current
      ? (shift(state.last) ?? Math.min(index, remaining.length - 1))
      : (shift(state.current) ?? 0);
  return {
    state: {
      ...state,
      windows: remaining,
      current,
      last: index === state.current ? null : shift(state.last),
    },
    output: ok(),
    effects,
  };
}

function neighbour(
  rects: Map<string, DOMRect>,
  from: string,
  direction: Direction,
) {
  const a = rects.get(from);
  if (!a) return undefined;
  const horizontal = direction === "L" || direction === "R";
  const overlaps = (b: DOMRect) =>
    horizontal
      ? Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1
      : Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1;
  const distance = (b: DOMRect) =>
    direction === "L"
      ? a.left - b.right
      : direction === "R"
        ? b.left - a.right
        : direction === "U"
          ? a.top - b.bottom
          : b.top - a.bottom;
  let best: string | undefined;
  let nearest = Number.POSITIVE_INFINITY;
  let wrap: string | undefined;
  let farthest = Number.NEGATIVE_INFINITY;
  for (const [id, b] of rects) {
    if (id === from || !overlaps(b)) continue;
    const d = distance(b);
    if (d >= -1 && d < nearest) {
      best = id;
      nearest = d;
    }
    if (d < -1 && -d > farthest) {
      wrap = id;
      farthest = -d;
    }
  }
  return best ?? wrap;
}

function format(text: string, state: MuxState, win: MuxWindow, id: string) {
  const all = leaves(win.layout);
  const leaf = all.find((l) => l.id === id);
  return text
    .replaceAll("#S", "harsh")
    .replaceAll("#H", "portfolio")
    .replaceAll("#I", String(state.windows.indexOf(win) + 1))
    .replaceAll("#W", win.name)
    .replaceAll("#P", String(all.findIndex((l) => l.id === id) + 1))
    .replaceAll("#T", leaf ? paneTitle(leaf) : "");
}

function windowFlags(state: MuxState, index: number) {
  return (
    (index === state.current ? "*" : index === state.last ? "-" : "") +
    (state.windows[index].zoomed ? "Z" : "")
  );
}

export const COMMANDS = [
  "attach-session",
  "break-pane",
  "choose-tree",
  "command-prompt",
  "confirm-before",
  "detach-client",
  "display-message",
  "display-panes",
  "kill-pane",
  "kill-server",
  "kill-window",
  "last-pane",
  "last-window",
  "list-commands",
  "list-keys",
  "list-panes",
  "list-sessions",
  "list-windows",
  "new-window",
  "next-layout",
  "next-window",
  "previous-layout",
  "previous-window",
  "rename-window",
  "resize-pane",
  "rotate-window",
  "select-layout",
  "select-pane",
  "select-window",
  "split-window",
  "swap-pane",
];

export function execute(
  state: MuxState,
  argv: string[],
  ctx: ExecContext,
): Execution {
  const done = (next: MuxState, output = ok(), effects: Effect[] = []) => ({
    state: next,
    output,
    effects,
  });

  if (argv.length === 0) {
    return ctx.origin === "shell" ? done(state, fail(NESTED)) : done(state);
  }
  if (argv[0] === "-V") return done(state, ok("tmux 3.5a\n"));

  const name = ALIASES[argv[0]] ?? argv[0];
  const args = argv.slice(1);

  if (state.detached) {
    if (name === "attach-session") {
      return done(
        state.detached === "exited"
          ? initialState()
          : { ...state, detached: null },
      );
    }
    return done(state, fail("no current client"));
  }

  const winIndex = ctx.paneId
    ? Math.max(
        0,
        state.windows.findIndex((w) =>
          leaves(w.layout).some((l) => l.id === ctx.paneId),
        ),
      )
    : state.current;
  const win = state.windows[winIndex];
  if (!win) return done(state, fail("no current window"));
  const all = leaves(win.layout);
  const target = ctx.paneId ?? win.focus;
  const focusInput: Effect[] =
    ctx.origin === "casual" ? [] : [{ type: "focus-input" }];

  switch (name) {
    case "split-window": {
      const { flags } = parseArgs(args, "tlc");
      const added = pane(uid("sh-"), "shell");
      const next = patch(state, winIndex, (w) => {
        const layout = splitPane(
          w.layout,
          target,
          flags.has("h") ? "row" : "col",
          added,
        );
        const updated = { ...w, layout, zoomed: false };
        return flags.has("d") ? updated : focusPane(updated, added.id);
      });
      return done(next, ok(), flags.has("d") ? [] : focusInput);
    }

    case "new-window": {
      const { flags, values } = parseArgs(args, "nct");
      const created = shellWindow(
        state,
        values.n ?? "bash",
        pane(uid("sh-"), "shell"),
      );
      const next = { ...state, windows: [...state.windows, created] };
      return flags.has("d")
        ? done(next)
        : done(selectWindow(next, next.windows.length - 1), ok(), focusInput);
    }

    case "kill-pane": {
      const { values } = parseArgs(args, "t");
      const id = values.t
        ? all[Number(values.t.replace(/^.*\./, "")) - 1]?.id
        : target;
      if (!id) return done(state, fail(`can't find pane: ${values.t}`));
      const layout = removePane(win.layout, id);
      if (!layout) return killWindow(state, winIndex);
      const remaining = leaves(layout).map((l) => l.id);
      const next = patch(state, winIndex, (w) => {
        const focus =
          w.focus !== id
            ? w.focus
            : w.lastPane && remaining.includes(w.lastPane)
              ? w.lastPane
              : remaining[0];
        return {
          ...w,
          layout,
          focus,
          lastPane: w.lastPane === id ? null : w.lastPane,
          zoomed: false,
        };
      });
      return done(next, ok(), [{ type: "dispose", ids: [id] }, ...focusInput]);
    }

    case "kill-window": {
      const { values } = parseArgs(args, "t");
      const index = values.t
        ? Number(values.t.replace(/^:=?/, "")) - 1
        : winIndex;
      if (!state.windows[index]) {
        return done(state, fail(`can't find window: ${values.t}`));
      }
      return killWindow(state, index);
    }

    case "kill-server": {
      const ids = state.windows
        .flatMap((w) => leaves(w.layout))
        .map((l) => l.id);
      return done(
        { ...state, windows: [], detached: "exited", prompt: null },
        ok(),
        [{ type: "dispose", ids }],
      );
    }

    case "select-window": {
      const { values, rest } = parseArgs(args, "t");
      const spec = (values.t ?? rest[0] ?? "").replace(/^:=?/, "");
      let index: number;
      if (spec === "+") index = (state.current + 1) % state.windows.length;
      else if (spec === "-") {
        index =
          (state.current - 1 + state.windows.length) % state.windows.length;
      } else if (spec === "!") index = state.last ?? state.current;
      else if (/^\d+$/.test(spec)) index = Number(spec) - 1;
      else index = state.windows.findIndex((w) => w.name === spec);
      if (!state.windows[index]) {
        return done(state, fail(`can't find window: ${spec}`));
      }
      return done(selectWindow(state, index), ok(), focusInput);
    }

    case "next-window":
    case "previous-window": {
      const step = name === "next-window" ? 1 : -1;
      const count = state.windows.length;
      return done(
        selectWindow(state, (state.current + step + count) % count),
        ok(),
        focusInput,
      );
    }

    case "last-window":
      return state.last === null
        ? done(state, fail("no last window"))
        : done(selectWindow(state, state.last), ok(), focusInput);

    case "select-pane":
    case "last-pane": {
      const { flags, values } = parseArgs(args, "t");
      let id: string | undefined;
      const index = all.findIndex((l) => l.id === target);
      const spec = values.t?.replace(/^:/, "");
      if (name === "last-pane" || flags.has("l") || spec === "!") {
        id = win.lastPane ?? undefined;
        if (!id) return done(state, fail("no last pane"));
      } else if (spec === ".+" || spec === "+") {
        id = all[(index + 1) % all.length].id;
      } else if (spec === ".-" || spec === "-") {
        id = all[(index - 1 + all.length) % all.length].id;
      } else if (spec) {
        id = all[Number(spec.replace(/^.*\./, "")) - 1]?.id;
        if (!id) return done(state, fail(`can't find pane: ${values.t}`));
      } else {
        const direction = (["L", "R", "U", "D"] as const).find((d) =>
          flags.has(d),
        );
        if (direction && ctx.rects) {
          id = neighbour(ctx.rects(), target, direction);
        }
      }
      if (!id) return done(state);
      const paneId = id;
      return done(
        patch(state, winIndex, (w) => focusPane(w, paneId)),
        ok(),
        focusInput,
      );
    }

    case "resize-pane": {
      const { flags, rest } = parseArgs(args, "txy");
      if (flags.has("Z")) {
        if (all.length < 2 && !win.zoomed) return done(state);
        return done(
          patch(state, winIndex, (w) => ({ ...w, zoomed: !w.zoomed })),
          ok(),
          [{ type: "transition" }],
        );
      }
      const direction = (["L", "R", "U", "D"] as const).find((d) =>
        flags.has(d),
      );
      if (!direction) return done(state);
      const amount = Math.min(40, Math.max(1, Number(rest[0]) || 1) * 2);
      return done(
        patch(state, winIndex, (w) => ({
          ...w,
          zoomed: false,
          layout: resizePane(w.layout, target, direction, amount),
        })),
      );
    }

    case "swap-pane": {
      const { flags } = parseArgs(args, "st");
      if (all.length < 2) return done(state);
      const index = all.findIndex((l) => l.id === target);
      const step = flags.has("U") ? -1 : 1;
      const other = all[(index + step + all.length) % all.length].id;
      return done(
        patch(state, winIndex, (w) => ({
          ...w,
          layout: swapPanes(w.layout, target, other),
        })),
      );
    }

    case "rotate-window": {
      const { flags } = parseArgs(args, "t");
      if (all.length < 2) return done(state);
      return done(
        patch(state, winIndex, (w) => ({
          ...w,
          layout: rotatePanes(w.layout, flags.has("D") ? -1 : 1),
        })),
      );
    }

    case "break-pane": {
      if (all.length < 2) {
        return done(state, fail("can't break with only one pane"));
      }
      const leaf = all.find((l) => l.id === target) as Leaf;
      const layout = removePane(win.layout, target) as LayoutNode;
      const rest = leaves(layout).map((l) => l.id);
      const shrunk = patch(state, winIndex, (w) => ({
        ...w,
        layout,
        focus: rest.includes(w.lastPane ?? "")
          ? (w.lastPane as string)
          : rest[0],
        lastPane: null,
        zoomed: false,
      }));
      const created = shellWindow(shrunk, paneTitle(leaf), leaf);
      const next = { ...shrunk, windows: [...shrunk.windows, created] };
      return done(
        selectWindow(next, next.windows.length - 1),
        ok(),
        focusInput,
      );
    }

    case "select-layout":
    case "next-layout":
    case "previous-layout": {
      let index = win.layoutIndex;
      if (name === "select-layout") {
        const { rest } = parseArgs(args, "t");
        index = LAYOUTS.indexOf(rest[0] as LayoutName);
        if (index < 0) return done(state, fail(`invalid layout: ${rest[0]}`));
      } else {
        const step = name === "next-layout" ? 1 : -1;
        index = (index + step + LAYOUTS.length) % LAYOUTS.length;
      }
      if (all.length < 2) return done(state);
      return done(
        patch(state, winIndex, (w) => ({
          ...w,
          layout: applyLayout(LAYOUTS[index], all),
          layoutIndex: index,
          zoomed: false,
        })),
        ok(),
        [{ type: "transition" }],
      );
    }

    case "rename-window": {
      const { rest } = parseArgs(args, "t");
      if (rest.length === 0) {
        if (ctx.origin === "shell")
          return done(state, fail("usage: rename-window new-name"));
        return done({ ...state, prompt: { kind: "rename", value: win.name } });
      }
      const newName = rest.join(" ");
      return done(
        patch(state, winIndex, (w) => ({
          ...w,
          name: newName,
          badge: newName.slice(0, 2),
        })),
      );
    }

    case "rename-session":
      return done(state, fail("harsh is the only session, and it stays harsh"));

    case "display-panes":
      return done({ ...state, overlay: "panes" });

    case "display-message": {
      const { flags, rest } = parseArgs(args, "ct");
      const time = new Date().toLocaleString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        day: "2-digit",
        month: "short",
      });
      const text = format(
        rest.length
          ? rest.join(" ")
          : `[#S] #I:#W, current pane #P - (${time})`,
        state,
        win,
        target,
      );
      return flags.has("p") || ctx.origin === "shell"
        ? done(state, ok(`${text}\n`))
        : done({ ...state, message: text });
    }

    case "list-windows":
      return done(
        state,
        ok(
          state.windows
            .map(
              (w, i) =>
                `${i + 1}: ${w.name}${windowFlags(state, i)} (${leaves(w.layout).length} panes)${i === state.current ? " (active)" : ""}`,
            )
            .join("\n")
            .concat("\n"),
        ),
      );

    case "list-panes":
      return done(
        state,
        ok(
          all
            .map(
              (l, i) =>
                `${i + 1}: [${paneTitle(l)}] %${l.id}${l.id === win.focus ? " (active)" : ""}`,
            )
            .join("\n")
            .concat("\n"),
        ),
      );

    case "list-sessions":
      return done(
        state,
        ok(`harsh: ${state.windows.length} windows (attached)\n`),
      );

    case "list-keys": {
      if (ctx.origin !== "shell") return done({ ...state, overlay: "help" });
      const lines = PREFIX_BINDINGS.map(
        ({ key, command, repeat }) =>
          `bind-key ${repeat ? "-r" : "  "} -T prefix ${keyLabel(key).padEnd(10)} ${command}`,
      );
      return done(state, ok(`${lines.join("\n")}\n`));
    }

    case "list-commands":
      return done(state, ok(`${COMMANDS.join("\n")}\n`));

    case "choose-tree":
      return done({ ...state, overlay: "tree" });

    case "command-prompt":
      return ctx.origin === "shell"
        ? done(state, fail("command-prompt needs a client — press C-b :"))
        : done({ ...state, prompt: { kind: "command", value: "" } });

    case "confirm-before": {
      const { values, rest } = parseArgs(args, "pt");
      const message = format(
        values.p ?? `${rest[0]}? (y/n)`,
        state,
        win,
        target,
      );
      return done({
        ...state,
        prompt: { kind: "confirm", message, command: rest },
      });
    }

    case "detach-client":
      return done({
        ...state,
        detached: "detached",
        prompt: null,
        overlay: null,
      });

    case "attach-session":
    case "new-session":
      return done(state, fail(NESTED));

    case "source-file":
      return done(state, ok("~/.tmux.conf is already loaded\n"));

    case "set-option":
    case "set-window-option":
    case "bind-key":
    case "unbind-key":
      return done(state, fail(`${name}: this config is read-only (nice try)`));

    default:
      return done(state, fail(`unknown command: ${argv[0]}`));
  }
}
