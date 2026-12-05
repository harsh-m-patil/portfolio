"use client";

import { GhosttyCore } from "@wterm/ghostty";
import { Terminal, useTerminal } from "@wterm/react";
import "@wterm/react/css";
import { useEffect, useState } from "react";
import { useMux } from "./mux-context";
import { getSession } from "./shell-session";

export function ShellTerminal({
  id,
  startup,
}: {
  id: string;
  startup: string | null;
}) {
  const { ref, write } = useTerminal();
  const {
    actions: { refocus },
  } = useMux();
  const [core, setCore] = useState<GhosttyCore | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let owned: GhosttyCore | null = null;
    GhosttyCore.load({
      scrollbackLines: 2000,
      imageStorageLimit: 8 * 1024 * 1024,
    }).then((loaded) => {
      if (cancelled) return loaded.dispose();
      owned = loaded;
      setCore(loaded);
    });
    return () => {
      cancelled = true;
      owned?.dispose();
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    return getSession(id, startup).subscribe(write);
  }, [ready, id, startup, write]);

  if (!core) {
    return (
      <p className="dim shell-loading" data-pane-pending>
        {startup ?? "bash"}…
      </p>
    );
  }

  return (
    <Terminal
      ref={ref}
      core={core}
      className="shell-term"
      autoResize
      aria-label={startup ?? "bash"}
      onReady={(wt) => {
        getSession(id, startup).resize(wt.cols, wt.rows);
        setReady(true);
        if (matchMedia("(pointer: fine)").matches) return refocus();
        // wterm focuses its textarea on init, which pops the soft keyboard
        const active = document.activeElement;
        if (active instanceof HTMLElement && wt.element.contains(active)) {
          active.blur();
        }
      }}
      onResize={(cols, rows) => getSession(id, startup).resize(cols, rows)}
      onData={(data) => getSession(id, startup).input(data)}
    />
  );
}
