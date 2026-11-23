"use client";

import { useRef } from "react";

export function Blueprint() {
  const plate = useRef<HTMLDivElement>(null);
  return (
    <div
      className="blueprint"
      aria-hidden="true"
      onPointerMove={(event) => {
        if (
          event.pointerType !== "mouse" ||
          !window.matchMedia(
            "(hover: hover) and (prefers-reduced-motion: no-preference)",
          ).matches
        )
          return;
        const bounds = event.currentTarget.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        if (plate.current)
          plate.current.style.transform = `translate(${x * 12}px, ${y * 9}px)`;
      }}
      onPointerLeave={() => {
        if (plate.current) plate.current.style.transform = "";
      }}
    >
      <div ref={plate} className="blueprint-ink" />
    </div>
  );
}
