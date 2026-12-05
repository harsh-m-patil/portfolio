"use client";

import type { CSSProperties, ReactNode } from "react";
import { leaves } from "./layout";
import { useMux } from "./mux-context";

type PaneProps = {
  id: string;
  title: string;
  meta?: ReactNode;
  children: ReactNode;
};

export function Pane({ id, title, meta, children }: PaneProps) {
  const { state, actions } = useMux();
  const win = state.windows[state.current];
  const focused = win?.focus === id;
  const number = win ? leaves(win.layout).findIndex((l) => l.id === id) + 1 : 0;
  return (
    <section
      className="pane"
      aria-label={title}
      data-pane-id={id}
      data-focused={focused || undefined}
      style={
        { viewTransitionName: `pane-${id}`, "--i": number - 1 } as CSSProperties
      }
      onPointerDown={() => actions.focusPane(id)}
    >
      <header className="pane-bar">
        <span className="pane-prompt" aria-hidden="true">
          ❯_
        </span>
        <span className="pane-title">{title}</span>
        {meta && <span className="pane-meta">{meta}</span>}
        <button
          type="button"
          className="pane-close"
          aria-label={`Close ${title} pane`}
          title="kill-pane"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={() => actions.run(["kill-pane"], "key", id)}
        >
          ×
        </button>
      </header>
      <div className="pane-body">{children}</div>
      {state.overlay === "panes" && (
        <span className="pane-number" aria-hidden="true">
          {number}
        </span>
      )}
    </section>
  );
}
