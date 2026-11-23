"use client";

import { type RefObject, useEffect, useRef } from "react";

/**
 * Applies the reveal-on-scroll effect via `data-reveal` (styles in
 * globals.css). The hidden state is only set after hydration and only for
 * elements below the viewport, so server-rendered content is never blank.
 */
function useRevealRef<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;

    el.dataset.reveal = "hidden";
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          el.dataset.reveal = "shown";
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return ref;
}

type SectionProps = {
  id: string;
  title: string;
  children: React.ReactNode;
};

export function Section({ id, title, children }: SectionProps) {
  const ref = useRevealRef<HTMLElement>();

  return (
    <section
      id={id}
      ref={ref}
      aria-labelledby={`${id}-heading`}
      className="grid scroll-mt-6 gap-4 border-t border-border py-7 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-6 sm:py-9"
    >
      <h2
        id={`${id}-heading`}
        className="pt-0.5 font-mono text-xs font-medium tracking-wider text-muted-foreground uppercase"
      >
        {title}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
