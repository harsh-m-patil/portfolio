export type Key = {
  name: string;
  text?: string;
  ctrl?: boolean;
  alt?: boolean;
  shift?: boolean;
  mouse?: { button: number; col: number; row: number; release: boolean };
};

const CSI_NAMES: Record<string, string> = {
  A: "up",
  B: "down",
  C: "right",
  D: "left",
  H: "home",
  F: "end",
  Z: "backtab",
};

const TILDE_NAMES: Record<string, string> = {
  "1": "home",
  "2": "insert",
  "3": "delete",
  "4": "end",
  "5": "pageup",
  "6": "pagedown",
  "7": "home",
  "8": "end",
};

function modifiers(param: string | undefined) {
  const n = Number(param ?? 1) - 1;
  return { shift: (n & 1) > 0, alt: (n & 2) > 0, ctrl: (n & 4) > 0 };
}

function control(code: number): Key {
  if (code === 13 || code === 10) return { name: "enter" };
  if (code === 9) return { name: "tab" };
  if (code === 127 || code === 8) return { name: "backspace" };
  if (code === 0) return { name: "space", ctrl: true };
  return { name: String.fromCharCode(code + 96), ctrl: true };
}

/** Split terminal input into keys (legacy xterm encoding + SGR mouse). */
export function parseKeys(data: string): Key[] {
  const keys: Key[] = [];
  let i = 0;
  while (i < data.length) {
    const char = data[i];
    if (char === "\x1b") {
      const next = data[i + 1];
      if (next === "[" || next === "O") {
        const match = /^[\d;<]*[@-~]/.exec(data.slice(i + 2));
        if (match) {
          const body = match[0];
          i += 2 + body.length;
          const final = body.at(-1) ?? "";
          const params = body.slice(0, -1);
          if (params.startsWith("<") && (final === "M" || final === "m")) {
            const [b, col, row] = params.slice(1).split(";").map(Number);
            const button = b & ~(4 | 8 | 16);
            keys.push({
              name:
                button === 64
                  ? "wheelup"
                  : button === 65
                    ? "wheeldown"
                    : "mouse",
              mouse: { button, col, row, release: final === "m" },
            });
          } else if (final === "~") {
            const [code, mod] = params.split(";");
            keys.push({
              name: TILDE_NAMES[code] ?? "unknown",
              ...modifiers(mod),
            });
          } else {
            const mod = params.split(";")[1];
            keys.push({
              name: CSI_NAMES[final] ?? "unknown",
              ...modifiers(mod),
            });
          }
          continue;
        }
      }
      if (next === undefined || next === "\x1b") {
        keys.push({ name: "escape" });
        i += 1;
        continue;
      }
      const code = next.charCodeAt(0);
      keys.push(
        code < 32 || code === 127
          ? { ...control(code), alt: true }
          : { name: next, text: next, alt: true },
      );
      i += 2;
      continue;
    }
    const code = char.charCodeAt(0);
    if (code < 32 || code === 127) {
      keys.push(control(code));
      i += 1;
      continue;
    }
    const point = String.fromCodePoint(data.codePointAt(i) ?? 32);
    keys.push({ name: point === " " ? "space" : point, text: point });
    i += point.length;
  }
  return keys;
}
