"use client";
import { Tiktoken } from "js-tiktoken/lite";
import { useEffect, useState } from "react";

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
export function Tokenizer() {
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
    <aside>
      <select
        aria-label="Model"
        value={model}
        onChange={(e) => setModel(e.target.value)}
      >
        {Object.keys(models).map((m) => (
          <option key={m}>{m}</option>
        ))}
      </select>
      <textarea
        aria-label="Text to tokenize"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {tokens
        ? `${tokens.length} tokens`
        : failed
          ? "Unable to load tokenizer"
          : "Loading…"}
      <pre>
        {tokens?.map((token, i) => (
          <mark key={`${i}-${token}`} title={String(token)}>
            {encoder?.decode([token])}
          </mark>
        ))}
      </pre>
    </aside>
  );
}
