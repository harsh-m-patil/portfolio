"use client";

import { useShortcut } from "@ui-sdk/react/shortcuts";
import {
  createContext,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { leaves, setSizes as resizeSplit } from "./layout";
import { disposeShell, setShellHost } from "./shell-host";
import {
  execute,
  initialState,
  keyName,
  type ListId,
  lookupBinding,
  type MuxState,
  type Origin,
  tokenize,
} from "./tmux";

export type Post = {
  title: string;
  description?: string;
  url: string;
  date?: string;
};

export type ListCounts = Record<ListId, number>;

type MuxActions = {
  run: (command: string | string[], origin?: Origin, paneId?: string) => void;
  focusPane: (id: string) => void;
  select: (list: ListId, index: number) => void;
  setSizes: (splitId: string, sizes: number[]) => void;
  submitPrompt: (value: string) => void;
  closeOverlay: () => void;
  refocus: () => void;
};

type MuxContextValue = {
  state: MuxState;
  actions: MuxActions;
  meta: { posts: Post[]; counts: ListCounts; prefix: boolean };
};

const MuxContext = createContext<MuxContextValue | null>(null);

export function useMux() {
  const value = use(MuxContext);
  if (!value) throw new Error("useMux must be used inside <MuxProvider>");
  return value;
}

const MODIFIERS = new Set(["Shift", "Control", "Alt", "Meta", "AltGraph"]);
const REPEAT_TIME = 500;

function withTransition(update: () => void) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduce) return update();
  document.startViewTransition(() => flushSync(update));
}

function paneRects() {
  const rects = new Map<string, DOMRect>();
  for (const el of document.querySelectorAll<HTMLElement>(
    ".win .pane[data-pane-id]",
  )) {
    rects.set(el.dataset.paneId ?? "", el.getBoundingClientRect());
  }
  return rects;
}

export function MuxProvider({
  posts,
  counts,
  children,
}: {
  posts: Post[];
  counts: ListCounts;
  children: ReactNode;
}) {
  const [state, setState] = useState(initialState);
  const stateRef = useRef(state);
  const [prefix, setPrefix] = useState(false);
  const prefixRef = useRef<"off" | "on" | "repeat">("off");
  const repeatTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [focusRequest, setFocusRequest] = useState(0);

  const selectionListeners = useRef(new Set<() => void>());

  const commit = useCallback((next: MuxState, transition = false) => {
    const prev = stateRef.current;
    if (next === prev) return;
    stateRef.current = next;
    if (transition) withTransition(() => setState(next));
    else setState(next);
    if (next.selection !== prev.selection) {
      for (const listener of selectionListeners.current) listener();
    }
    const shown = next.windows[next.current];
    if (shown && shown.id !== prev.windows[prev.current]?.id) {
      history.replaceState(null, "", `#${shown.id}`);
    }
  }, []);

  const apply = useCallback(
    (argv: string[], origin: Origin, paneId?: string) => {
      const result = execute(stateRef.current, argv, {
        origin,
        paneId,
        rects: paneRects,
      });
      let next = result.state;
      const { stdout, stderr } = result.output;
      if (origin !== "shell" && stderr) {
        next = { ...next, message: stderr.trim() };
      } else if (origin === "prompt" && stdout.trim()) {
        next = { ...next, message: stdout.trim().split("\n")[0] };
      }
      for (const effect of result.effects) {
        if (effect.type === "dispose") effect.ids.forEach(disposeShell);
        if (effect.type === "focus-input") setFocusRequest((n) => n + 1);
      }
      commit(
        next,
        result.effects.some((effect) => effect.type === "transition"),
      );
      return result.output;
    },
    [commit],
  );

  const run = useCallback(
    (
      command: string | string[],
      origin: Origin = "casual",
      paneId?: string,
    ) => {
      apply(
        typeof command === "string" ? tokenize(command) : command,
        origin,
        paneId,
      );
    },
    [apply],
  );

  const focusPane = useCallback(
    (id: string) => {
      const s = stateRef.current;
      const win = s.windows[s.current];
      if (!win || win.focus === id) return;
      commit({
        ...s,
        windows: s.windows.with(s.current, {
          ...win,
          focus: id,
          lastPane: win.focus,
        }),
      });
    },
    [commit],
  );

  const select = useCallback(
    (list: ListId, index: number) => {
      const count = counts[list];
      if (count === 0) return;
      const s = stateRef.current;
      commit({
        ...s,
        selection: { ...s.selection, [list]: (index + count) % count },
      });
    },
    [commit, counts],
  );

  const setSizes = useCallback(
    (splitId: string, sizes: number[]) => {
      const s = stateRef.current;
      const win = s.windows[s.current];
      if (!win) return;
      commit({
        ...s,
        windows: s.windows.with(s.current, {
          ...win,
          layout: resizeSplit(win.layout, splitId, sizes),
        }),
      });
    },
    [commit],
  );

  const submitPrompt = useCallback(
    (value: string) => {
      const prompt = stateRef.current.prompt;
      if (!prompt) return;
      commit({ ...stateRef.current, prompt: null });
      if (prompt.kind === "command" && value.trim()) {
        apply(tokenize(value), "prompt");
      } else if (prompt.kind === "rename" && value.trim()) {
        apply(["rename-window", value.trim()], "prompt");
      } else if (prompt.kind === "confirm" && /^y$/i.test(value)) {
        apply(prompt.command, "prompt");
      }
    },
    [apply, commit],
  );

  const closeOverlay = useCallback(
    () => commit({ ...stateRef.current, overlay: null }),
    [commit],
  );

  useEffect(() => {
    const s = stateRef.current;
    const index = s.windows.findIndex(
      ({ id }) => `#${id}` === window.location.hash,
    );
    if (index > 0) commit({ ...s, current: index });
  }, [commit]);

  useEffect(() => {
    const listeners = selectionListeners.current;
    setShellHost({
      posts,
      tmux: (argv, paneId) => apply(argv, "shell", paneId || undefined),
      selection: (list) => stateRef.current.selection[list],
      select,
      onSelection: (listener) => {
        listeners.add(listener);
        return () => {
          listeners.delete(listener);
        };
      },
    });
    return () => setShellHost(null);
  }, [posts, apply, select]);

  useEffect(() => {
    if (!state.message) return;
    const timer = setTimeout(
      () => commit({ ...stateRef.current, message: null }),
      2500,
    );
    return () => clearTimeout(timer);
  }, [state.message, commit]);

  useEffect(() => {
    if (state.overlay !== "panes") return;
    const timer = setTimeout(closeOverlay, 1500);
    return () => clearTimeout(timer);
  }, [state.overlay, closeOverlay]);

  const refocus = useCallback(() => setFocusRequest((n) => n + 1), []);

  useEffect(() => {
    if (focusRequest === 0) return;
    let frame = 0;
    let tries = 0;
    const attempt = () => {
      if (document.activeElement?.closest(".status-prompt, .tree")) return;
      const focused = document.querySelector<HTMLElement>(
        ".win .pane[data-focused]",
      );
      const input = focused?.querySelector<HTMLElement>(
        "textarea[data-pane-input], .wterm textarea",
      );
      if (input) {
        input.focus({ preventScroll: true });
        return;
      }
      const active = document.activeElement;
      if (
        active instanceof HTMLElement &&
        active.closest(".win") &&
        !focused?.contains(active)
      ) {
        active.blur();
      }
      if (focused?.querySelector("[data-pane-pending]") && tries++ < 120) {
        frame = requestAnimationFrame(attempt);
      }
    };
    frame = requestAnimationFrame(attempt);
    return () => cancelAnimationFrame(frame);
  }, [focusRequest]);

  /* the prefix key: captured before any pane (or terminal) sees it */
  useEffect(() => {
    function disarm() {
      prefixRef.current = "off";
      clearTimeout(repeatTimer.current);
      setPrefix(false);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.isComposing || event.metaKey) return;
      const s = stateRef.current;
      const consume = () => {
        event.preventDefault();
        event.stopPropagation();
      };

      if (s.detached) {
        if (MODIFIERS.has(event.key)) return;
        consume();
        apply(["attach-session"], "key");
        return;
      }

      if (s.overlay === "panes" && !MODIFIERS.has(event.key)) {
        consume();
        commit({ ...s, overlay: null });
        if (/^\d$/.test(event.key)) {
          apply(["select-pane", "-t", event.key], "key");
        }
        return;
      }

      const name = keyName(event);
      if (name === "C-b") {
        consume();
        if (prefixRef.current === "on") return disarm();
        clearTimeout(repeatTimer.current);
        prefixRef.current = "on";
        setPrefix(true);
        return;
      }
      if (prefixRef.current === "off" || MODIFIERS.has(event.key)) return;

      const binding = lookupBinding(name);
      if (prefixRef.current === "repeat" && !binding?.repeat) {
        disarm();
        return;
      }
      consume();
      if (!binding) return disarm();
      apply(tokenize(binding.command), "key");
      if (binding.repeat) {
        prefixRef.current = "repeat";
        clearTimeout(repeatTimer.current);
        repeatTimer.current = setTimeout(disarm, REPEAT_TIME);
      } else {
        disarm();
      }
    }

    window.addEventListener("keydown", onKeyDown, { capture: true });
    return () =>
      window.removeEventListener("keydown", onKeyDown, { capture: true });
  }, [apply, commit]);

  /* single-key shortcuts for visitors who don't know tmux */
  const idle = () => {
    const s = stateRef.current;
    return (
      !s.prompt && !s.overlay && !s.detached && prefixRef.current === "off"
    );
  };

  function move(step: number) {
    document
      .querySelector<HTMLElement>(".win .pane[data-focused] .pane-body")
      ?.scrollBy({ top: 60 * step });
  }

  function askClaude() {
    const s = stateRef.current;
    const index = s.windows.findIndex((w) =>
      leaves(w.layout).some((l) => l.kind === "claude"),
    );
    if (index < 0) return;
    const win = s.windows[index];
    const claude = leaves(win.layout).find((l) => l.kind === "claude");
    if (!claude) return;
    commit({
      ...s,
      current: index,
      last: index === s.current ? s.last : s.current,
      windows: s.windows.with(index, {
        ...win,
        focus: claude.id,
        lastPane: win.focus === claude.id ? win.lastPane : win.focus,
      }),
    });
    setFocusRequest((n) => n + 1);
  }

  useShortcut(
    "1 2 3 4 5 6 7 8 9",
    (event) => run(["select-window", "-t", event.key]),
    { when: idle, description: "Switch window" },
  );
  useShortcut("[", () => run("previous-window"), {
    when: idle,
    description: "Previous window",
  });
  useShortcut("]", () => run("next-window"), {
    when: idle,
    description: "Next window",
  });
  useShortcut("h ArrowLeft", () => run("select-pane -t :.-"), {
    when: idle,
    description: "Previous pane",
  });
  useShortcut("l ArrowRight", () => run("select-pane -t :.+"), {
    when: idle,
    description: "Next pane",
  });
  useShortcut("j ArrowDown", () => move(1), {
    when: idle,
    repeat: true,
    description: "Move selection / scroll down",
  });
  useShortcut("k ArrowUp", () => move(-1), {
    when: idle,
    repeat: true,
    description: "Move selection / scroll up",
  });
  useShortcut("z", () => run("resize-pane -Z"), {
    when: idle,
    description: "Zoom focused pane",
  });
  useShortcut("i", askClaude, { when: idle, description: "Ask claude" });
  useShortcut("?", () => run("list-keys"), {
    when: idle,
    description: "Key bindings",
  });
  useShortcut(
    "Escape",
    () => {
      const s = stateRef.current;
      if (s.overlay) closeOverlay();
      else if (s.windows[s.current]?.zoomed) run("resize-pane -Z");
    },
    { when: () => !stateRef.current.prompt && !stateRef.current.detached },
  );

  return (
    <MuxContext
      value={{
        state,
        actions: {
          run,
          focusPane,
          select,
          setSizes,
          submitPrompt,
          closeOverlay,
          refocus,
        },
        meta: { posts, counts, prefix },
      }}
    >
      {children}
    </MuxContext>
  );
}
