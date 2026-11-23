"use client";

import { Search, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

type Entry = { label: string; href: string; kind: string };

export function SiteSearch({ entries }: { entries: Entry[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const open = useCallback(() => {
    dialog.current?.showModal();
    input.current?.focus();
  }, []);
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else open();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [open]);
  const matches = entries.filter(({ label, kind }) =>
    `${label} ${kind}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <button
        type="button"
        className="search-button"
        aria-label="Search portfolio"
        onClick={open}
      >
        <Search size={16} />
        <span>Search</span>
        <kbd>⌘/Ctrl K</kbd>
      </button>
      <dialog
        ref={dialog}
        aria-label="Search portfolio"
        className="search-dialog"
        onClose={() => setQuery("")}
      >
        <div className="search-field">
          <Search aria-hidden="true" size={18} />
          <input
            ref={input}
            aria-label="Search pages, projects and writing"
            placeholder="Search pages, projects, writing…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter")
                dialog.current
                  ?.querySelector<HTMLAnchorElement>(".search-results a")
                  ?.click();
            }}
          />
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="Close search"
          >
            <X size={18} />
          </button>
        </div>
        <ul className="search-results">
          {matches.map(({ href, kind, label }) => (
            <li key={href}>
              <Link href={href} onClick={() => dialog.current?.close()}>
                <span>{label}</span>
                <small>{kind}</small>
              </Link>
            </li>
          ))}
        </ul>
        {matches.length === 0 && (
          <p className="empty-results">No matches for “{query}”.</p>
        )}
      </dialog>
    </>
  );
}
