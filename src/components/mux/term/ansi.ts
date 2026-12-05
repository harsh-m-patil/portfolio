/** Colors are the 16 ANSI slots so the terminal palette (our theme) applies. */
export const fg = {
  black: 30,
  red: 31,
  green: 32,
  yellow: 33,
  blue: 34,
  magenta: 35,
  cyan: 36,
  white: 37,
  gray: 90,
  orange: 93,
  brightWhite: 97,
} as const;

export const bg = {
  highlight: 40,
  blue: 44,
  green: 42,
  magenta: 45,
  orange: 103,
} as const;

export const BOLD = 1;
export const DIM = 2;
export const ITALIC = 3;
export const UNDERLINE = 4;
export const REVERSE = 7;

export const RESET = "\x1b[0m";
export const sgr = (...codes: number[]) => `\x1b[${codes.join(";")}m`;
export const paint = (text: string, ...codes: number[]) =>
  codes.length ? `${sgr(...codes)}${text}${RESET}` : text;

export const link = (url: string, text = url) =>
  `\x1b]8;;${url}\x1b\\${text}\x1b]8;;\x1b\\`;

export const ALT_ON = "\x1b[?1049h\x1b[?25l\x1b[H\x1b[2J";
export const ALT_OFF = "\x1b[?1000l\x1b[?1006l\x1b[?25h\x1b[?1049l";
export const MOUSE_ON = "\x1b[?1000h\x1b[?1006h";
export const CURSOR_SHOW = "\x1b[?25h";
export const CURSOR_HIDE = "\x1b[?25l";
export const CURSOR_BAR = "\x1b[6 q";
export const CURSOR_BLOCK = "\x1b[2 q";
export const moveTo = (row: number, col: number) => `\x1b[${row};${col}H`;

const SEQUENCE =
  "\\u001b\\[[0-9;?<>]*[ -/]*[@-~]|\\u001b\\][^\\u0007\\u001b]*(?:\\u0007|\\u001b\\\\)|\\u001b_[^\\u001b]*\\u001b\\\\";
const ESCAPE = new RegExp(SEQUENCE, "y");
const ESCAPES = new RegExp(SEQUENCE, "g");
const WIDE =
  /\p{Extended_Pictographic}|[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60\uffe0-\uffe6]/u;

const charWidth = (char: string) => (WIDE.test(char) ? 2 : 1);

export const strip = (text: string) => text.replace(ESCAPES, "");

export function width(text: string) {
  let total = 0;
  for (const char of strip(text)) total += charWidth(char);
  return total;
}

/** Truncate styled text to `cols` visible cells and pad the rest with spaces. */
export function fit(text: string, cols: number, pad = true) {
  let out = "";
  let used = 0;
  let index = 0;
  while (index < text.length) {
    ESCAPE.lastIndex = index;
    const sequence = ESCAPE.exec(text);
    if (sequence) {
      out += sequence[0];
      index += sequence[0].length;
      continue;
    }
    const char = String.fromCodePoint(text.codePointAt(index) ?? 32);
    const w = charWidth(char);
    if (used + w > cols) break;
    out += char;
    used += w;
    index += char.length;
  }
  if (index < text.length) {
    if (out.includes("\x1b]8;")) out += "\x1b]8;;\x1b\\";
    out += RESET;
  }
  return pad && used < cols ? out + " ".repeat(cols - used) : out;
}

/** Word-wrap plain text; long words are hard-broken. */
export function wrap(text: string, cols: number): string[] {
  if (cols < 1) return [text];
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.split(/(\s+)/)) {
      if (!word) continue;
      if (width(line + word) <= cols) {
        line += word;
        continue;
      }
      if (line.trim()) lines.push(line.trimEnd());
      line = /^\s+$/.test(word) ? "" : word;
      while (width(line) > cols) {
        lines.push(line.slice(0, cols));
        line = line.slice(cols);
      }
    }
    lines.push(line.trimEnd());
  }
  return lines;
}

/** One synchronized full-screen paint; each row is clipped and padded. */
export function frame(rows: string[], height: number, cols: number) {
  const body = Array.from({ length: height }, (_, i) =>
    fit(rows[i] ?? "", cols),
  ).join("\r\n");
  return `\x1b[?2026h\x1b[H${body}${RESET}\x1b[?2026l`;
}

export function box(lines: string[], cols: number, color: number) {
  const inner = Math.max(cols - 4, 1);
  const edge = (l: string, r: string) =>
    paint(`${l}${"─".repeat(inner + 2)}${r}`, color);
  return [
    edge("╭", "╮"),
    ...lines.map(
      (line) => `${paint("│", color)} ${fit(line, inner)} ${paint("│", color)}`,
    ),
    edge("╰", "╯"),
  ];
}
