import {
  BOLD,
  bg,
  CURSOR_BAR,
  CURSOR_BLOCK,
  CURSOR_SHOW,
  fg,
  ITALIC,
  moveTo,
  paint,
  width,
} from "./ansi";
import type { Key } from "./keys";
import { fullscreen, type ProgramFactory } from "./program";

type Mode = "normal" | "insert" | "command";

const MODE_COLOR: Record<Mode, number> = {
  normal: bg.blue,
  insert: bg.green,
  command: bg.orange,
};

function highlight(
  line: string,
  chunk: string,
  first: boolean,
  markdown: boolean,
) {
  if (!markdown) return chunk;
  if (/^#\s/.test(line)) return paint(chunk, BOLD, fg.magenta);
  if (/^#{2,}\s/.test(line)) return paint(chunk, BOLD, fg.blue);
  if (/^\s*<!--/.test(line)) return paint(chunk, ITALIC, fg.gray);
  const code = chunk.replace(/`[^`]+`/g, (m) => paint(m, fg.green));
  if (first && /^\s*[-*]\s/.test(line)) {
    return code.replace(
      /^(\s*)([-*])/,
      (_, s, d) => `${s}${paint(d, fg.cyan)}`,
    );
  }
  return code;
}

export const nvim: ProgramFactory = async (io) => {
  const target = io.args.find((a) => !a.startsWith("-"));
  const path = target ? io.resolve(target) : null;
  const name = target ?? "[No Name]";
  const text = path ? await io.readFile(path) : "";
  const markdown = /\.(md|mdx)$/.test(name);
  const filetype = markdown
    ? "markdown"
    : /\.conf$|rc$/.test(name)
      ? "conf"
      : "text";

  let lines = (text ?? "").replace(/\n$/, "").split("\n");
  let cy = 0;
  let cx = 0;
  let want = 0;
  let top = 0;
  let mode: Mode = "normal";
  let command = "";
  let pending = "";
  let modified = false;
  let rowMap: { line: number; offset: number }[] = [];
  const undo: { lines: string[]; cy: number; cx: number }[] = [];
  let message =
    text === null
      ? `"${name}" [New]`
      : `"${name}" ${lines.length}L, ${(text ?? "").length}B`;

  const gutter = () => Math.max(String(lines.length).length, 3) + 2;
  const textWidth = (cols: number) => Math.max(cols - gutter(), 1);
  const height = (rows: number) => Math.max(rows - 2, 1);
  const chunks = (index: number, w: number) =>
    Math.max(1, Math.ceil(lines[index].length / w));
  const maxX = () =>
    Math.max(0, lines[cy].length - (mode === "insert" ? 0 : 1));

  function snapshot() {
    undo.push({ lines: [...lines], cy, cx });
    if (undo.length > 200) undo.shift();
    modified = true;
  }

  function clampX() {
    cx = Math.min(Math.max(0, cx), maxX());
  }

  function moveY(step: number) {
    cy = Math.min(Math.max(0, cy + step), lines.length - 1);
    cx = Math.min(want, maxX());
  }

  function scroll() {
    const { cols, rows } = io.size();
    const w = textWidth(cols);
    const h = height(rows);
    if (cy < top) top = cy;
    for (;;) {
      let used = Math.floor(cx / w) + 1;
      for (let l = top; l < cy; l++) used += chunks(l, w);
      if (used <= h || top >= cy) break;
      top++;
    }
  }

  function render(cols: number, rows: number) {
    scroll();
    const w = textWidth(cols);
    const g = gutter();
    const h = height(rows);
    const out: string[] = [];
    rowMap = [];
    for (let l = top; l < lines.length && out.length < h; l++) {
      const line = lines[l];
      const rel = Math.abs(l - cy);
      const number =
        l === cy
          ? paint(`${String(l + 1).padEnd(g - 2)}  `, BOLD, fg.orange)
          : paint(`${String(rel).padStart(g - 2)}  `, fg.gray);
      for (let c = 0; c < chunks(l, w) && out.length < h; c++) {
        const chunk = line.slice(c * w, (c + 1) * w);
        out.push(
          (c === 0 ? number : " ".repeat(g)) +
            highlight(line, chunk, c === 0, markdown),
        );
        rowMap.push({ line: l, offset: c * w });
      }
    }
    while (out.length < h) out.push(paint("~", fg.blue));

    const label = paint(
      ` ${mode.toUpperCase()} `,
      BOLD,
      fg.black,
      MODE_COLOR[mode],
    );
    const left = `${label}${paint("  main ", fg.magenta, bg.highlight)} ${name}${modified ? paint(" [+]", fg.orange) : ""}`;
    const percent =
      top === 0
        ? "Top"
        : out.length + top >= lines.length
          ? "Bot"
          : `${Math.round((cy / lines.length) * 100)}%`;
    const right = `${filetype}  utf-8 ${paint(` ${percent} `, fg.black, MODE_COLOR[mode])}${paint(` ${cy + 1}:${cx + 1} `, BOLD, fg.black, MODE_COLOR[mode])}`;
    const status = `${left}${paint("", bg.highlight)}`;
    const gap = Math.max(1, cols - width(status) - width(right));
    out.push(`${status}${paint(" ".repeat(gap), bg.highlight)}${right}`);
    out.push(
      mode === "command"
        ? `:${command}`
        : mode === "insert"
          ? paint("-- INSERT --", BOLD)
          : message,
    );
    return out;
  }

  function cursor(cols: number, rows: number) {
    if (mode === "command")
      return `${moveTo(rows, command.length + 2)}${CURSOR_SHOW}${CURSOR_BAR}`;
    const w = textWidth(cols);
    let row = 1;
    for (let l = top; l < cy; l++) row += chunks(l, w);
    row += Math.floor(cx / w);
    const col = gutter() + (cx % w) + 1;
    return `${moveTo(row, col)}${CURSOR_SHOW}${mode === "insert" ? CURSOR_BAR : CURSOR_BLOCK}`;
  }

  const screen = fullscreen(io, render, { mouse: true, after: cursor });

  async function write(file = path) {
    if (!file) {
      message = "E32: No file name";
      return false;
    }
    const content = `${lines.join("\n")}\n`;
    await io.writeFile(file, content);
    modified = false;
    message = `"${file.split("/").pop()}" ${lines.length}L, ${content.length}B written`;
    return true;
  }

  function quit(force: boolean) {
    if (modified && !force) {
      message = paint(
        "E37: No write since last change (add ! to override)",
        fg.red,
      );
      return;
    }
    io.write(CURSOR_BLOCK);
    screen.leave();
  }

  async function run(input: string) {
    const [cmd, ...rest] = input.trim().split(/\s+/);
    const arg = rest.join(" ");
    if (/^\d+$/.test(cmd)) {
      cy = Math.min(Math.max(Number(cmd) - 1, 0), lines.length - 1);
      cx = 0;
      return;
    }
    switch (cmd) {
      case "q":
      case "quit":
      case "qa":
      case "qall":
        return quit(false);
      case "q!":
      case "qa!":
      case "cq":
        return quit(true);
      case "w":
      case "write":
        await write(arg ? io.resolve(arg) : path);
        return;
      case "wq":
      case "x":
      case "wq!":
      case "xa":
      case "wqa":
        if (!modified && cmd.startsWith("x")) return quit(true);
        if (await write(arg ? io.resolve(arg) : path)) quit(true);
        return;
      case "help":
      case "h":
        message = "E149: Sorry, no help for this portfolio — try :q";
        return;
      case "":
        return;
      default:
        message = paint(`E492: Not an editor command: ${input.trim()}`, fg.red);
    }
  }

  function normal(key: Key) {
    const { rows } = io.size();
    const half = Math.max(1, Math.floor(height(rows) / 2));
    const seq = pending + (key.ctrl ? `C-${key.name}` : (key.text ?? key.name));
    pending = "";
    message = "";
    switch (seq) {
      case "h":
      case "left":
      case "backspace":
        cx = Math.max(0, cx - 1);
        want = cx;
        return;
      case "l":
      case "right":
      case "space":
        cx = Math.min(maxX(), cx + 1);
        want = cx;
        return;
      case "j":
      case "down":
      case "enter":
      case "+":
        return moveY(1);
      case "k":
      case "up":
      case "-":
        return moveY(-1);
      case "C-d":
        return moveY(half);
      case "C-u":
        return moveY(-half);
      case "C-f":
      case "pagedown":
        return moveY(half * 2);
      case "C-b":
      case "pageup":
        return moveY(-half * 2);
      case "0":
      case "home":
        cx = want = 0;
        return;
      case "^":
      case "_":
        cx = want = Math.max(0, lines[cy].search(/\S/));
        return;
      case "$":
      case "end":
        cx = maxX();
        want = Number.POSITIVE_INFINITY;
        return;
      case "w": {
        const rest = lines[cy].slice(cx).search(/(?<=\W)\w|(?<=\s)\S/);
        if (rest > 0) cx = cx + rest;
        else if (cy < lines.length - 1) {
          cy++;
          cx = Math.max(0, lines[cy].search(/\S/));
        }
        want = cx;
        return;
      }
      case "b": {
        const before = lines[cy].slice(0, cx);
        const match = /\w+\W*$|\S+\s*$/.exec(before);
        if (match) cx = match.index;
        else if (cy > 0) {
          cy--;
          cx = maxX();
        }
        want = cx;
        return;
      }
      case "gg":
        cy = 0;
        cx = 0;
        return;
      case "G":
        cy = lines.length - 1;
        cx = 0;
        return;
      case "g":
      case "d":
      case "Z":
      case "r":
        pending = seq;
        return;
      case "x":
      case "delete":
        if (!lines[cy]) return;
        snapshot();
        lines[cy] = lines[cy].slice(0, cx) + lines[cy].slice(cx + 1);
        clampX();
        return;
      case "dd":
        snapshot();
        lines.splice(cy, 1);
        if (lines.length === 0) lines = [""];
        cy = Math.min(cy, lines.length - 1);
        clampX();
        return;
      case "D":
        snapshot();
        lines[cy] = lines[cy].slice(0, cx);
        clampX();
        return;
      case "u": {
        const last = undo.pop();
        if (!last) {
          message = "Already at oldest change";
          return;
        }
        ({ lines, cy, cx } = last);
        modified = undo.length > 0;
        return;
      }
      case "i":
        mode = "insert";
        return;
      case "a":
        mode = "insert";
        cx = Math.min(cx + 1, lines[cy].length);
        return;
      case "A":
        mode = "insert";
        cx = lines[cy].length;
        return;
      case "I":
        mode = "insert";
        cx = Math.max(0, lines[cy].search(/\S/));
        return;
      case "o":
      case "O":
        snapshot();
        if (seq === "o") cy++;
        lines.splice(cy, 0, "");
        cx = 0;
        mode = "insert";
        return;
      case ":":
        mode = "command";
        command = "";
        return;
      case "ZZ":
        if (modified) void write().then((ok) => ok && quit(true));
        else quit(true);
        return;
      case "ZQ":
        return quit(true);
      case "C-c":
        message =
          "Type  :qa!  and press <Enter> to abandon all changes and exit Nvim";
        return;
      case "escape":
        return;
      default:
        if (seq.startsWith("r") && seq.length === 2 && lines[cy]) {
          snapshot();
          lines[cy] = lines[cy].slice(0, cx) + seq[1] + lines[cy].slice(cx + 1);
        }
    }
  }

  function insert(key: Key) {
    const line = lines[cy];
    if (key.name === "escape" || (key.ctrl && key.name === "c")) {
      mode = "normal";
      cx = Math.max(0, cx - 1);
      want = cx;
      return;
    }
    if (key.name === "enter") {
      snapshot();
      lines[cy] = line.slice(0, cx);
      lines.splice(cy + 1, 0, line.slice(cx));
      cy++;
      cx = 0;
    } else if (key.name === "backspace") {
      if (cx > 0) {
        snapshot();
        lines[cy] = line.slice(0, cx - 1) + line.slice(cx);
        cx--;
      } else if (cy > 0) {
        snapshot();
        cx = lines[cy - 1].length;
        lines[cy - 1] += line;
        lines.splice(cy, 1);
        cy--;
      }
    } else if (key.name === "delete") {
      snapshot();
      lines[cy] = line.slice(0, cx) + line.slice(cx + 1);
    } else if (key.name === "tab") {
      snapshot();
      lines[cy] = `${line.slice(0, cx)}  ${line.slice(cx)}`;
      cx += 2;
    } else if (key.name === "left") cx = Math.max(0, cx - 1);
    else if (key.name === "right") cx = Math.min(line.length, cx + 1);
    else if (key.name === "up" || key.name === "down")
      moveY(key.name === "up" ? -1 : 1);
    else if (key.text && !key.ctrl && !key.alt) {
      snapshot();
      lines[cy] = line.slice(0, cx) + key.text + line.slice(cx);
      cx += key.text.length;
    }
    want = cx;
  }

  function commandKey(key: Key) {
    if (key.name === "escape" || (key.ctrl && key.name === "c")) {
      mode = "normal";
    } else if (key.name === "enter") {
      mode = "normal";
      void run(command).then(screen.paint);
    } else if (key.name === "backspace") {
      if (!command) mode = "normal";
      command = command.slice(0, -1);
    } else if (key.text && !key.ctrl) {
      command += key.text;
    }
  }

  function mouse(key: Key) {
    if (key.name === "wheelup" || key.name === "wheeldown") {
      const step = key.name === "wheelup" ? -3 : 3;
      top = Math.min(Math.max(0, top + step), lines.length - 1);
      cy = Math.min(Math.max(cy, top), lines.length - 1);
      if (step < 0) {
        const { rows } = io.size();
        cy = Math.min(cy, top + height(rows) - 1);
      }
      cx = Math.min(want, maxX());
      return;
    }
    const m = key.mouse;
    if (!m || m.release || m.button !== 0) return;
    const hit = rowMap[m.row - 1];
    if (!hit) return;
    cy = hit.line;
    cx = want = Math.min(
      hit.offset + Math.max(0, m.col - gutter() - 1),
      maxX(),
    );
  }

  screen.enter();
  return {
    key(key) {
      if (key.mouse || key.name.startsWith("wheel")) mouse(key);
      else if (mode === "insert") insert(key);
      else if (mode === "command") commandKey(key);
      else normal(key);
      clampX();
      screen.paint();
    },
    resize: screen.paint,
  };
};
