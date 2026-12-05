import type { Post } from "./mux-context";
import type { ListId } from "./tmux";

export type CommandResult = {
  stdout: string;
  stderr: string;
  exitCode: number;
};

/** What shells running inside the multiplexer can ask of it. */
export type ShellHost = {
  tmux: (argv: string[], paneId: string) => CommandResult;
  posts: Post[];
  selection: (list: ListId) => number;
  select: (list: ListId, index: number) => void;
  onSelection: (listener: () => void) => () => void;
};

let host: ShellHost | null = null;
const disposers = new Map<string, () => void>();

export function setShellHost(next: ShellHost | null) {
  host = next;
}

export function getShellHost() {
  return host;
}

export function onShellDispose(id: string, dispose: () => void) {
  disposers.set(id, dispose);
}

export function disposeShell(id: string) {
  disposers.get(id)?.();
  disposers.delete(id);
  paneInfo.delete(id);
  notify();
}

/* what each pane is running, for titles and `tmux list-panes` */

export type PaneInfo = { command: string; cwd: string };

const paneInfo = new Map<string, PaneInfo>();
const infoListeners = new Set<() => void>();

function notify() {
  for (const listener of infoListeners) listener();
}

export function setPaneInfo(id: string, patch: Partial<PaneInfo>) {
  const prev = paneInfo.get(id) ?? { command: "bash", cwd: "~" };
  const next = { ...prev, ...patch };
  if (
    next.command === prev.command &&
    next.cwd === prev.cwd &&
    paneInfo.has(id)
  )
    return;
  paneInfo.set(id, next);
  notify();
}

export function getPaneInfo(id: string) {
  return paneInfo.get(id);
}

export function subscribePaneInfo(listener: () => void) {
  infoListeners.add(listener);
  return () => {
    infoListeners.delete(listener);
  };
}
