"use client";

import { useEffect, useRef, useState } from "react";
import type { workstation } from "./machine";

const modes = ["Pixel pal", "Terminal", "Neural network"];

export function Workstation({
  model = "computer",
}: {
  model?: "computer" | "stack";
}) {
  const isStack = model === "stack";
  const canvas = useRef<HTMLCanvasElement>(null);
  const machine = useRef<ReturnType<typeof workstation> | null>(null);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState(0);
  const current = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const surface = canvas.current;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (!surface || motion.matches || !window.WebGL2RenderingContext) return;
    let closed = false;
    let frame = 0;
    let visible = true;
    function redraw() {
      frame = 0;
      const { x, y } = pointer.current;
      machine.current?.draw(current.current, x, y);
    }
    function look(e: PointerEvent) {
      if (!visible || motion.matches || e.pointerType === "touch") return;
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (!frame) frame = requestAnimationFrame(redraw);
    }
    let started = false;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !started) start();
    });
    observer.observe(surface);
    const fallback = () => setReady(false);
    surface.addEventListener("webglcontextlost", fallback);
    async function start() {
      started = true;
      try {
        const create = isStack
          ? (await import("./stack")).stack
          : (await import("./machine")).workstation;
        if (closed || !surface) return;
        machine.current = create(surface);
        redraw();
        setReady(true);
        window.addEventListener("pointermove", look);
      } catch {
        fallback();
      }
    }
    if (!isStack) start();
    return () => {
      closed = true;
      observer.disconnect();
      surface.removeEventListener("webglcontextlost", fallback);
      window.removeEventListener("pointermove", look);
      cancelAnimationFrame(frame);
      machine.current?.dispose();
      machine.current = null;
    };
  }, [isStack]);
  const next = (mode + 1) % (isStack ? 2 : modes.length);
  const action = isStack
    ? mode
      ? "Collapse stack"
      : "Expand stack"
    : "Switch display";
  const poster = isStack ? "stack" : "hp";
  function cycle() {
    current.current = next;
    setMode(next);
    const { x, y } = pointer.current;
    if (ready) machine.current?.draw(next, x, y);
  }
  return (
    <button
      type="button"
      className="machine"
      onClick={cycle}
      aria-label={
        isStack
          ? action
          : `HP-01 computer showing ${modes[mode]}. Show ${modes[next]}`
      }
      style={{
        backgroundImage: ready ? "none" : `url(/${poster}-${mode}.webp)`,
      }}
    >
      <canvas ref={canvas} className={ready ? "loaded" : ""} />
      <span>
        {isStack ? "HP–02" : "HP–01"} <b>/</b> {action}
      </span>
    </button>
  );
}
