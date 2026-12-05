"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import type { Leaf } from "./layout";
import { Pane } from "./pane";
import { getPaneInfo, subscribePaneInfo } from "./shell-host";
import { paneTitle, startupCommand } from "./tmux";

const ShellTerminal = dynamic(
  () => import("./shell-terminal").then((m) => m.ShellTerminal),
  {
    ssr: false,
    loading: () => (
      <p className="dim shell-loading" data-pane-pending>
        starting…
      </p>
    ),
  },
);

export function PaneContent({ leaf }: { leaf: Leaf }) {
  const title = useSyncExternalStore(
    subscribePaneInfo,
    () => paneTitle(leaf),
    () => paneTitle(leaf),
  );
  const cwd = useSyncExternalStore(
    subscribePaneInfo,
    () => getPaneInfo(leaf.id)?.cwd ?? "~",
    () => "~",
  );
  return (
    <Pane id={leaf.id} title={title} meta={cwd}>
      <ShellTerminal id={leaf.id} startup={startupCommand(leaf.kind)} />
    </Pane>
  );
}
