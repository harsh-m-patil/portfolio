"use client";

import { useState } from "react";

export function Fort({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <button
      type="button"
      className="skyline"
      aria-label={open ? "Close Panhala fort gate" : "Open Panhala fort gate"}
      onClick={() => setOpen(!open)}
      data-open={open}
    >
      {children}
    </button>
  );
}
