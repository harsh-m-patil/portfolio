"use client";

import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@ui-sdk/react/command";
import {
  Resizable,
  ResizableHandle,
  ResizablePanel,
} from "@ui-sdk/react/resizable";
import {
  BookOpen,
  Command as CommandIcon,
  Laptop,
  Plus,
  Server,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  type CSSProperties,
  Fragment,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { socials } from "@/data/info";
import { type LayoutNode, leaves, splitKey } from "./layout";
import { useMux } from "./mux-context";
import { PaneContent } from "./panes";
import {
  COMMANDS,
  keyLabel,
  type MuxState,
  PREFIX_BINDINGS,
  type Prompt,
  paneTitle,
} from "./tmux";

const SWIPE_MIN_PX = 60;
const SWIPE_MAX_MS = 600;
const STACKED_PANES_QUERY = "(max-width: 800px)";

function subscribeToStackedPanes(onChange: () => void) {
  const query = window.matchMedia(STACKED_PANES_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getStackedPanes() {
  return window.matchMedia(STACKED_PANES_QUERY).matches;
}

function getServerStackedPanes() {
  return false;
}

/** Horizontal swipes on touch screens switch windows. */
function useSwipeWindows() {
  const { state, actions } = useMux();
  const latest = useRef({ state, actions });
  latest.current = { state, actions };

  return useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    let start: { x: number; y: number; t: number } | null = null;

    function onStart(event: TouchEvent) {
      const touch = event.touches[0];
      start =
        event.touches.length === 1 &&
        touch &&
        !(
          event.target instanceof Element &&
          event.target.closest(".split-handle")
        )
          ? { x: touch.clientX, y: touch.clientY, t: event.timeStamp }
          : null;
    }

    function onEnd(event: TouchEvent) {
      const touch = event.changedTouches[0];
      const from = start;
      start = null;
      if (!from || !touch) return;
      const dx = touch.clientX - from.x;
      const dy = touch.clientY - from.y;
      const { state: s, actions: a } = latest.current;
      if (
        event.timeStamp - from.t > SWIPE_MAX_MS ||
        Math.abs(dx) < SWIPE_MIN_PX ||
        Math.abs(dx) < Math.abs(dy) * 1.5 ||
        s.windows.length < 2 ||
        s.prompt ||
        s.overlay ||
        window.getSelection()?.toString()
      ) {
        return;
      }
      a.run(dx < 0 ? "next-window" : "previous-window");
    }

    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchend", onEnd, { passive: true });
    el.addEventListener("touchcancel", onStart, { passive: true });
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onStart);
    };
  }, []);
}

export function Mux() {
  const { state } = useMux();
  const swipeRef = useSwipeWindows();
  if (state.detached) {
    return <MuxDetached exited={state.detached === "exited"} />;
  }
  return (
    <div className="mux" ref={swipeRef}>
      <MuxSidebar />
      <MuxWindow key={state.windows[state.current]?.id} />
      <MuxStatus />
      {state.overlay === "help" && <MuxHelp />}
      {state.overlay === "tree" && <MuxTree />}
    </div>
  );
}

function windowFlags(state: MuxState, index: number) {
  return (
    (index === state.current ? "*" : index === state.last ? "-" : "") +
    (state.windows[index]?.zoomed ? "Z" : "")
  );
}

/* ── window + layout ──────────────────────────────────────────────────── */

function MuxWindow() {
  const { state } = useMux();
  const stacked = useSyncExternalStore(
    subscribeToStackedPanes,
    getStackedPanes,
    getServerStackedPanes,
  );
  const [fresh, setFresh] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setFresh(false), 400);
    return () => clearTimeout(timer);
  }, []);
  const win = state.windows[state.current];
  if (!win) return null;
  const zoomed = win.zoomed
    ? leaves(win.layout).find((leaf) => leaf.id === win.focus)
    : undefined;
  return (
    <main
      className="win"
      data-fresh={fresh || undefined}
      style={{ "--dir": state.direction } as CSSProperties}
    >
      <h1 className="sr-only">Harshwardhan Patil — {win.name}</h1>
      {zoomed ? (
        <PaneContent leaf={zoomed} />
      ) : (
        <LayoutView node={win.layout} stacked={stacked} />
      )}
    </main>
  );
}

function LayoutView({ node, stacked }: { node: LayoutNode; stacked: boolean }) {
  const { actions } = useMux();
  if (node.type === "pane") return <PaneContent leaf={node} />;
  return (
    <Resizable
      key={splitKey(node)}
      className="split"
      orientation={stacked || node.dir === "col" ? "vertical" : "horizontal"}
      layout={node.sizes}
      onLayoutChange={(layout) => actions.setSizes(node.id, layout)}
    >
      {node.children.map((child, index) => (
        <Fragment key={child.id}>
          {index > 0 && (
            <ResizableHandle
              className="split-handle"
              aria-label="Resize pane"
            />
          )}
          <ResizablePanel className="split-panel" minSize={6}>
            <LayoutView node={child} stacked={stacked} />
          </ResizablePanel>
        </Fragment>
      ))}
    </Resizable>
  );
}

/* ── sidebar ──────────────────────────────────────────────────────────── */

function MuxSidebar() {
  const { state, actions } = useMux();
  return (
    <aside className="side" aria-label="Sessions">
      <div className="side-top">
        <Image src="/profile.jpg" width={22} height={22} alt="" priority />
        <span className="side-name">harsh</span>
        <span className="side-icons">
          <button
            type="button"
            aria-label="Command prompt"
            title="command prompt (C-b :)"
            onClick={() => actions.run("command-prompt", "key")}
          >
            <CommandIcon size={13} />
          </button>
          <button
            type="button"
            aria-label="New window"
            title="new window (C-b c)"
            onClick={() => actions.run("new-window", "key")}
          >
            <Plus size={13} />
          </button>
        </span>
      </div>

      <p className="side-host">
        <Laptop size={14} aria-hidden="true" /> portfolio
      </p>
      <p className="side-group">windows</p>
      <nav aria-label="Windows">
        {state.windows.map(({ id, name, badge, hue, layout }, index) => {
          const count = leaves(layout).length;
          return (
            <div key={id} className="side-row">
              <button
                type="button"
                className="side-item"
                aria-current={state.current === index ? "page" : undefined}
                onClick={() =>
                  actions.run(["select-window", "-t", String(index + 1)])
                }
              >
                <span className="side-badge" data-hue={hue}>
                  {badge}
                </span>
                {name}
                {count > 1 && <span className="side-count">{count}</span>}
                <kbd>{index < 9 ? index + 1 : ""}</kbd>
              </button>
              <button
                type="button"
                className="side-close"
                aria-label={`Close ${name} window`}
                title="kill-window (C-b &)"
                onClick={() =>
                  actions.run(["kill-window", "-t", String(index + 1)], "key")
                }
              >
                ×
              </button>
            </div>
          );
        })}
      </nav>

      <p className="side-host">
        <Server size={14} aria-hidden="true" /> elsewhere
      </p>
      <p className="side-group">links</p>
      <nav aria-label="Links">
        <Link href="/blogs" className="side-item">
          <span className="side-badge side-badge-icon">
            <BookOpen size={11} aria-hidden="true" />
          </span>
          blog
        </Link>
        {socials.map(({ name, href, icon }) => (
          <a key={href} href={href} className="side-item">
            <span className="side-badge side-badge-icon" aria-hidden="true">
              {icon}
            </span>
            {name.toLowerCase()}
          </a>
        ))}
      </nav>

      <button
        type="button"
        className="side-help"
        onClick={() => actions.run("list-keys")}
      >
        <kbd>?</kbd> keybindings · <kbd>C-b</kbd> prefix
      </button>
    </aside>
  );
}

/* ── status line ──────────────────────────────────────────────────────── */

function Clock() {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const format = () =>
      new Date().toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Kolkata",
      });
    setNow(format());
    const timer = setInterval(() => setNow(format()), 10_000);
    return () => clearInterval(timer);
  }, []);
  return <span title="Bengaluru time">{now ?? "--:--"} IST</span>;
}

function MuxStatus() {
  const { state, actions, meta } = useMux();
  const win = state.windows[state.current];
  if (state.prompt) {
    return (
      <footer className="status">
        <StatusPrompt prompt={state.prompt} />
      </footer>
    );
  }
  const all = win ? leaves(win.layout) : [];
  const paneIndex = all.findIndex((leaf) => leaf.id === win?.focus) + 1;
  return (
    <footer className="status">
      <strong className="status-session">[harsh]</strong>
      {state.message ? (
        <output className="status-message">{state.message}</output>
      ) : (
        <nav className="status-windows" aria-label="Windows">
          {state.windows.map(({ id, name }, index) => (
            <button
              key={id}
              type="button"
              aria-current={state.current === index ? "page" : undefined}
              onClick={() =>
                actions.run(["select-window", "-t", String(index + 1)])
              }
            >
              {index + 1}:{name}
              {windowFlags(state, index)}
            </button>
          ))}
        </nav>
      )}
      <span className="status-right">
        {meta.prefix && <span className="status-prefix">^B</span>}
        <span>
          pane {paneIndex}/{all.length}
          {win?.zoomed ? " Z" : ""}
        </span>
        <button type="button" onClick={() => actions.run("list-keys")}>
          ? help
        </button>
        <Link href="/portfolio" className="status-simple">
          Simple view
        </Link>
        <Clock />
      </span>
    </footer>
  );
}

function StatusPrompt({ prompt }: { prompt: Prompt }) {
  const { actions } = useMux();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(
    prompt.kind === "confirm" ? "" : prompt.value,
  );
  const label =
    prompt.kind === "command"
      ? ":"
      : prompt.kind === "rename"
        ? "(rename-window) "
        : `${prompt.message} `;

  const restoringRef = useRef(false);

  useEffect(() => {
    const previous = document.activeElement;
    restoringRef.current = false;
    inputRef.current?.focus();
    inputRef.current?.select();
    return () => {
      restoringRef.current = true;
      if (previous instanceof HTMLElement && previous.isConnected) {
        previous.focus({ preventScroll: true });
      }
    };
  }, []);

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      actions.submitPrompt("");
    } else if (prompt.kind === "confirm" && event.key.length === 1) {
      event.preventDefault();
      actions.submitPrompt(event.key);
    } else if (prompt.kind === "command" && event.key === "Tab") {
      event.preventDefault();
      if (/\s/.test(value)) return;
      const matches = COMMANDS.filter((name) => name.startsWith(value));
      if (matches.length === 1) setValue(`${matches[0]} `);
    }
  }

  return (
    <form
      className="status-prompt"
      onSubmit={(event) => {
        event.preventDefault();
        actions.submitPrompt(value);
      }}
    >
      <label>
        <span>{label}</span>
        <input
          ref={inputRef}
          value={value}
          spellCheck={false}
          autoComplete="off"
          aria-label={
            prompt.kind === "confirm" ? prompt.message : "tmux command"
          }
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => {
            if (!restoringRef.current) actions.submitPrompt("");
          }}
        />
      </label>
    </form>
  );
}

/* ── overlays ─────────────────────────────────────────────────────────── */

const CASUAL_KEYS = [
  ["1 – 9", "switch window"],
  ["[  ]", "previous / next window"],
  ["h  l  ←  →", "previous / next pane"],
  ["z", "zoom pane"],
  ["i", "ask claude"],
  ["esc", "unzoom / close"],
];

function MuxHelp() {
  const { actions } = useMux();
  return (
    <div className="help-backdrop">
      <button
        type="button"
        className="help-scrim"
        aria-label="Close keybindings"
        onClick={actions.closeOverlay}
      />
      <div
        className="help help-wide"
        role="dialog"
        aria-modal="true"
        aria-label="Keybindings"
      >
        <p className="pane-bar">
          <span className="pane-prompt">❯_</span>
          <span className="pane-title">list-keys</span>
          <span className="pane-meta">esc to close</span>
        </p>
        <div className="help-body">
          <section>
            <h2>anywhere</h2>
            <dl>
              {CASUAL_KEYS.map(([key, action]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{action}</dd>
                </div>
              ))}
            </dl>
            <p className="dim help-note">
              drag the gaps between panes to resize. in a shell, run{" "}
              <code>tmux list-commands</code>.
            </p>
          </section>
          <section>
            <h2>
              prefix <kbd>C-b</kbd>, then
            </h2>
            <dl>
              <div>
                <dt>1 – 9</dt>
                <dd>select window</dd>
              </div>
              {PREFIX_BINDINGS.map(({ key, note, repeat }) => (
                <div key={key}>
                  <dt>
                    {keyLabel(key)}
                    {repeat && <small> ↻</small>}
                  </dt>
                  <dd>{note}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}

function MuxTree() {
  const { state, actions } = useMux();
  const choose = (value: string) => {
    actions.closeOverlay();
    const [win, pane] = value.split("/");
    actions.run(["select-window", "-t", String(Number(win) + 1)], "key");
    if (pane) actions.run(["select-pane", "-t", pane], "key");
  };
  return (
    <div
      className="help-backdrop"
      onKeyDownCapture={(event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        actions.closeOverlay();
      }}
    >
      <button
        type="button"
        className="help-scrim"
        aria-label="Close choose-tree"
        onClick={actions.closeOverlay}
      />
      <div
        className="help tree"
        role="dialog"
        aria-modal="true"
        aria-label="Choose a window or pane"
      >
        <p className="pane-bar">
          <span className="pane-prompt">❯_</span>
          <span className="pane-title">choose-tree</span>
          <span className="pane-meta">↑↓ move · enter select · esc close</span>
        </p>
        <Command loop defaultValue={String(state.current)} onAction={choose}>
          <TreeInput />
          <p className="tree-session">
            (0) - harsh: {state.windows.length} windows (attached)
          </p>
          <CommandEmpty className="tree-empty">no matches</CommandEmpty>
          <CommandList className="tree-list">
            {state.windows.map((win, wi) => {
              const all = leaves(win.layout);
              const lastWindow = wi === state.windows.length - 1;
              return (
                <Fragment key={win.id}>
                  <CommandItem
                    value={String(wi)}
                    label={`${wi + 1} ${win.name}`}
                    keywords={all.map((leaf) => paneTitle(leaf))}
                    className="tree-item"
                  >
                    <span className="tree-twig">
                      {lastWindow ? "└─" : "├─"}
                    </span>
                    ({wi + 1}) {win.name}
                    {windowFlags(state, wi)}
                    <span className="dim">
                      {" "}
                      {all.length} pane{all.length > 1 ? "s" : ""}
                    </span>
                  </CommandItem>
                  {all.length > 1 &&
                    all.map((leaf, pi) => (
                      <CommandItem
                        key={leaf.id}
                        value={`${wi}/${pi + 1}`}
                        label={`${wi + 1}.${pi + 1} ${paneTitle(leaf)} ${win.name}`}
                        className="tree-item"
                      >
                        <span className="tree-twig">
                          {lastWindow ? "   " : "│  "}
                          {pi === all.length - 1 ? "└─" : "├─"}
                        </span>
                        ({pi + 1}) {paneTitle(leaf)}
                        {leaf.id === win.focus && (
                          <span className="dim"> (active)</span>
                        )}
                      </CommandItem>
                    ))}
                </Fragment>
              );
            })}
          </CommandList>
        </Command>
      </div>
    </div>
  );
}

function TreeInput() {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div className="tree-filter">
      <span aria-hidden="true">/</span>
      <CommandInput
        ref={ref}
        aria-label="Filter windows and panes"
        placeholder="filter windows and panes"
      />
    </div>
  );
}

function MuxDetached({ exited }: { exited: boolean }) {
  const { actions } = useMux();
  return (
    <button
      type="button"
      className="detached"
      onClick={() => actions.run("attach-session", "key")}
    >
      <span className="sr-only">
        Harshwardhan Patil — tmux session detached.
      </span>
      <span className="detached-line">
        {exited ? "[exited]" : "[detached (from session harsh)]"}
      </span>
      <span className="detached-line">
        <span className="detached-user">harsh@portfolio</span>:
        <span className="detached-path">~</span>$ tmux attach
        <span className="cursor" />
      </span>
      <span className="detached-hint">press any key or click to reattach</span>
    </button>
  );
}
