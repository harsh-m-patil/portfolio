"use client";
import { Tiktoken } from "js-tiktoken/lite";
import { useEffect, useState } from "react";
import styles from "./tokenizer.module.css";

const ranks = {
  o200k: () => import("js-tiktoken/ranks/o200k_base"),
  cl100k: () => import("js-tiktoken/ranks/cl100k_base"),
  gpt2: () => import("js-tiktoken/ranks/gpt2"),
};
const models: Record<string, keyof typeof ranks> = {
  "gpt-4o": "o200k",
  "gpt-4o-mini": "o200k",
  "gpt-4": "cl100k",
  "gpt-3.5-turbo": "cl100k",
  "text-embedding-3-small": "cl100k",
  "gpt-2": "gpt2",
};

// A visible character can span several tokens. Group those IDs for display
// so the text view doesn't split a combining mark or show partial UTF-8.
const segmenter = new Intl.Segmenter();

function tokenText(encoder: Tiktoken, tokens: number[], text: string) {
  const boundaries = new Set<number>();
  for (const { index } of segmenter.segment(text)) boundaries.add(index);

  const parts = [];
  let start = 0;
  let offset = 0;
  for (const [i, id] of tokens.entries()) {
    const ids = tokens.slice(start, i + 1);
    const value = encoder.decode(ids);
    const end = offset + value.length;
    if (
      i < tokens.length - 1 &&
      (!boundaries.has(end) || !text.startsWith(value, offset))
    )
      continue;
    offset = end;
    parts.push(
      <mark key={`${start}-${id}`} title={ids.join(", ")}>
        {value}
      </mark>,
    );
    start = i + 1;
  }
  return parts;
}

export function Tokenizer() {
  const [showIds, setShowIds] = useState(false);
  const [model, setModel] = useState("gpt-4o");
  const [text, setText] = useState("Hello, world!");
  const [encoder, setEncoder] = useState<Tiktoken>();
  const [failed, setFailed] = useState(false);
  const key = models[model];
  useEffect(() => {
    let active = true;
    setEncoder(undefined);
    setFailed(false);
    ranks[key]()
      .then((mod) => {
        if (active) setEncoder(new Tiktoken(mod.default));
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [key]);
  const tokens = encoder?.encode(text, [], []);
  return (
    <div className={styles.demo}>
      <div className={styles.bar}>
        <label htmlFor="sample">Text to tokenize</label>
        <select
          aria-label="Model"
          value={model}
          onChange={(e) => setModel(e.target.value)}
        >
          {Object.keys(models).map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </div>
      <textarea
        id="sample"
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div className={styles.bar}>
        <output htmlFor="sample">
          {tokens
            ? `${tokens.length} ${tokens.length === 1 ? "token" : "tokens"}`
            : failed
              ? "Unable to load tokenizer"
              : "Loading…"}
        </output>
        <button
          type="button"
          disabled={!tokens}
          aria-pressed={showIds}
          onClick={() => setShowIds(!showIds)}
        >
          Token IDs
        </button>
      </div>
      <div className={styles.result}>
        {tokens &&
          encoder &&
          (showIds
            ? tokens.map((token, i) => (
                <mark key={`${i}-${token}`}>{token}</mark>
              ))
            : tokenText(encoder, tokens, text))}
      </div>
    </div>
  );
}
