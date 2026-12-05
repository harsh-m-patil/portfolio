import { projects, workExperience } from "@/data/info";
import { getShellHost } from "../shell-host";
import type { ListId } from "../tmux";
import {
  BOLD,
  bg,
  CURSOR_BAR,
  CURSOR_SHOW,
  fg,
  link,
  moveTo,
  paint,
  UNDERLINE,
  width,
  wrap,
} from "./ansi";
import type { Key } from "./keys";
import { KITTY_CLEAR, kittyImage, loadPng, type Png } from "./kitty";
import { fullscreen, type ProgramFactory, type ProgramIO } from "./program";

type Item = {
  label: string;
  meta: string;
  primary?: string;
  secondary?: string;
  image?: string;
  doc: string[];
};

const roles = workExperience.flatMap(({ company, location, roles }) =>
  roles.map((role) => ({ ...role, company, location })),
);

function shortSha(seed: string) {
  let hash = 2166136261;
  for (const char of seed)
    hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return (hash >>> 0).toString(16).padStart(8, "0").slice(0, 7);
}

function items(list: ListId): Item[] {
  if (list === "projects") {
    return projects.map((p) => ({
      label: p.repo,
      meta: p.name,
      primary: p.href,
      secondary: p.github,
      image: p.image,
      doc: [
        `# ${p.name}`,
        "",
        p.description,
        "",
        "## links",
        ...(p.href !== p.github ? [`- live    ${p.href}`] : []),
        `- source  ${p.github}`,
        "",
        p.href !== p.github
          ? "<!-- ↵ open live site · o open source · q quit -->"
          : "<!-- ↵ open source · q quit -->",
      ],
    }));
  }
  if (list === "work") {
    return roles.map((r) => ({
      label: r.title,
      meta: r.company,
      doc: [
        `# ${r.title}`,
        "",
        `${r.company} · ${r.location}`,
        `${r.period} · ${r.type}`,
        "",
        r.highlight,
        "",
        "## changes",
        ...r.contributions.map((c) => `- ${c}`),
      ],
    }));
  }
  return (getShellHost()?.posts ?? []).map((post) => {
    const url = new URL(post.url, window.location.origin).href;
    return {
      label: post.title,
      meta: post.date ?? "",
      primary: url,
      doc: [
        `# ${post.title}`,
        "",
        post.date ?? "",
        "",
        post.description ?? "",
        "",
        `- ${url}`,
        "",
        "<!-- ↵ read the post · q quit -->",
      ],
    };
  });
}

/** Markdown → styled lines, the way glow lays them out. */
export function renderMarkdown(source: string[], cols: number) {
  const w = Math.max(cols - 4, 10);
  const out: string[] = [];
  for (const line of source) {
    const linkify = (text: string) =>
      text.replace(/(https?:\/\/\S+|mailto:\S+)/g, (url) =>
        paint(link(url), UNDERLINE, fg.cyan),
      );
    if (/^# /.test(line)) {
      out.push(`  ${paint(` ${line.slice(2)} `, BOLD, fg.black, bg.magenta)}`);
    } else if (/^#{2,} /.test(line)) {
      out.push(`  ${paint(line, BOLD, fg.blue)}`);
    } else if (/^\s*<!--/.test(line)) {
      for (const l of wrap(line.replace(/<!--\s*|\s*-->/g, ""), w))
        out.push(`  ${paint(l, fg.gray)}`);
    } else if (/^\s*[-*] /.test(line)) {
      wrap(line.replace(/^\s*[-*] /, ""), w - 2).forEach((l, i) => {
        out.push(`  ${i ? "  " : paint("• ", fg.cyan)}${linkify(l)}`);
      });
    } else if (line.startsWith("```")) {
    } else {
      for (const l of wrap(line, w)) out.push(`  ${linkify(l)}`);
    }
  }
  return out;
}

function watchSelection(list: ListId, onChange: () => void) {
  const host = getShellHost();
  return {
    get: () => host?.selection(list) ?? 0,
    set: (index: number) => host?.select(list, index),
    unsubscribe: host?.onSelection(onChange) ?? (() => {}),
  };
}

function fuzzy(text: string, query: string): number[] | null {
  if (!query) return [];
  const hay = text.toLowerCase();
  const positions: number[] = [];
  let from = 0;
  for (const char of query.toLowerCase()) {
    if (char === " ") continue;
    const at = hay.indexOf(char, from);
    if (at < 0) return null;
    positions.push(at);
    from = at + 1;
  }
  return positions;
}

/** fzf over a list, synced with the multiplexer's selection. */
export function picker(list: ListId): ProgramFactory {
  return (io) => {
    const all = items(list);
    let query = "";
    let top = 0;
    let shown: { index: number; hits: number[] }[] = [];

    const filter = () => {
      shown = all.flatMap((item, index) => {
        const hits = fuzzy(`${item.label} ${item.meta}`, query);
        return hits ? [{ index, hits }] : [];
      });
    };
    filter();

    const selection = watchSelection(list, () => screen.paint());
    const cursorRow = () =>
      Math.max(
        0,
        shown.findIndex((s) => s.index === selection.get()),
      );

    function render(cols: number, rows: number) {
      const out = [
        `${paint(">", BOLD, fg.magenta)} ${query}`,
        `  ${paint(`${shown.length}/${all.length}`, fg.orange)} ${paint("─".repeat(Math.max(0, cols - 10)), fg.gray)}`,
      ];
      const room = Math.max(rows - 3, 1);
      const current = cursorRow();
      if (current < top) top = current;
      if (current >= top + room) top = current - room + 1;
      shown.slice(top, top + room).forEach(({ index, hits }, i) => {
        const item = all[index];
        const selected = top + i === current && shown.length > 0;
        const label = [...item.label]
          .map((ch, at) =>
            hits.includes(at)
              ? paint(ch, BOLD, fg.green) + (selected ? `\x1b[${BOLD};40m` : "")
              : ch,
          )
          .join("");
        const meta =
          item.meta && item.meta !== item.label
            ? paint(`  ${item.meta}`, fg.gray)
            : "";
        const row = `${label}${meta}`;
        out.push(
          selected
            ? `${paint("▌", fg.magenta, bg.highlight)}${paint(` ${row}${" ".repeat(Math.max(0, cols - width(row) - 2))}`, BOLD, bg.highlight)}`
            : `  ${row}`,
        );
      });
      while (out.length < rows - 1) out.push("");
      const hint = all[selection.get()]?.secondary
        ? "↵ open · ctrl-o source · esc quit"
        : "↵ open · esc quit";
      out.push(paint(`  ${hint}`, fg.gray));
      return out;
    }

    const screen = fullscreen(io, render, {
      mouse: true,
      after: () => `${moveTo(1, 3 + query.length)}${CURSOR_SHOW}${CURSOR_BAR}`,
    });

    function move(step: number) {
      if (!shown.length) return;
      const next = Math.min(Math.max(cursorRow() + step, 0), shown.length - 1);
      selection.set(shown[next].index);
    }

    function quit() {
      selection.unsubscribe();
      screen.leave();
    }

    screen.enter();
    return {
      key(k: Key) {
        const item = all[selection.get()];
        if (
          k.name === "escape" ||
          (k.ctrl && (k.name === "c" || k.name === "q" || k.name === "g"))
        )
          return quit();
        if (
          k.name === "up" ||
          (k.ctrl && (k.name === "p" || k.name === "k")) ||
          k.name === "wheelup"
        )
          move(-1);
        else if (
          k.name === "down" ||
          (k.ctrl && (k.name === "n" || k.name === "j")) ||
          k.name === "wheeldown"
        )
          move(1);
        else if (k.name === "pageup") move(-10);
        else if (k.name === "pagedown") move(10);
        else if (k.name === "enter") {
          if (item?.primary ?? item?.secondary)
            io.open(item.primary ?? item.secondary ?? "");
        } else if (k.ctrl && k.name === "o") {
          if (item?.secondary) io.open(item.secondary);
        } else if (k.mouse) {
          const row = k.mouse.row - 3 + top;
          if (!k.mouse.release && k.mouse.button === 0 && shown[row])
            selection.set(shown[row].index);
        } else if (k.name === "backspace") {
          query = query.slice(0, -1);
          filter();
        } else if (k.ctrl && k.name === "u") {
          query = "";
          filter();
        } else if (k.text && !k.ctrl && !k.alt) {
          query += k.text;
          filter();
          if (shown.length && !shown.some((s) => s.index === selection.get()))
            selection.set(shown[0].index);
        }
        screen.paint();
      },
      resize: screen.paint,
      dispose: selection.unsubscribe,
    };
  };
}

/** tig: the work history as a commit log. */
export const tig: ProgramFactory = (io) => {
  const all = items("work");
  let top = 0;
  const selection = watchSelection("work", () => screen.paint());

  function render(cols: number, rows: number) {
    const room = Math.max(rows - 1, 1);
    const current = selection.get();
    if (current < top) top = current;
    if (current >= top + room) top = current - room + 1;
    const out = roles.slice(top, top + room).map((r, i) => {
      const index = top + i;
      const ref = r.current
        ? paint(`[HEAD → ${r.company.toLowerCase()}]`, BOLD, fg.cyan)
        : paint(`<${r.company.toLowerCase()}>`, fg.orange);
      const row = `${paint(r.period.split(" ").slice(-1)[0].padEnd(8), fg.blue)} ${paint("Harsh", fg.green)}  ${paint(r.current ? "●" : "○", fg.magenta)} ${ref} ${r.title}`;
      return index === current
        ? paint(
            ` ${row}${" ".repeat(Math.max(0, cols - width(row) - 1))}`,
            bg.highlight,
            BOLD,
          )
        : ` ${row}`;
    });
    while (out.length < room) out.push("");
    const sha = shortSha(roles[current]?.company + roles[current]?.title);
    const status = ` [main] ${sha} - commit ${current + 1} of ${all.length}`;
    out.push(
      paint(
        `${status}${" ".repeat(Math.max(0, cols - status.length - 6))}100% `,
        fg.black,
        bg.blue,
      ),
    );
    return out;
  }

  const screen = fullscreen(io, render, { mouse: true });
  const quit = () => {
    selection.unsubscribe();
    screen.leave();
  };
  const move = (step: number) =>
    selection.set(
      Math.min(Math.max(selection.get() + step, 0), all.length - 1),
    );

  screen.enter();
  return {
    key(k) {
      if (k.name === "q" || k.name === "Q" || (k.ctrl && k.name === "c"))
        return quit();
      if (k.name === "j" || k.name === "down" || k.name === "wheeldown")
        move(1);
      else if (k.name === "k" || k.name === "up" || k.name === "wheelup")
        move(-1);
      else if (k.name === "g" || k.name === "home") selection.set(0);
      else if (k.name === "G" || k.name === "end")
        selection.set(all.length - 1);
      else if (k.mouse && !k.mouse.release && k.mouse.button === 0) {
        const row = k.mouse.row - 1 + top;
        if (roles[row]) selection.set(row);
      }
      screen.paint();
    },
    resize: screen.paint,
    dispose: selection.unsubscribe,
  };
};

/** glow: a markdown pager — either a file, or `-f <list>` to follow a picker. */
export const glow: ProgramFactory = async (io: ProgramIO) => {
  const followFlag = io.args.indexOf("-f");
  const follow = followFlag >= 0 ? (io.args[followFlag + 1] as ListId) : null;
  const target = io.args.find(
    (a, i) => !a.startsWith("-") && (followFlag < 0 || i !== followFlag + 1),
  );
  if (!follow && !target) {
    io.write("Usage: glow [-f projects|work|writing] <file.md>\r\n");
    io.exit(1);
    return { key() {}, resize() {} };
  }
  const fileText = target ? await io.readFile(io.resolve(target)) : null;
  if (!follow && fileText === null) {
    io.write(
      `\x1b[31mError: open ${target}: no such file or directory\x1b[0m\r\n`,
    );
    io.exit(1);
    return { key() {}, resize() {} };
  }

  const all = follow ? items(follow) : [];
  let scroll = 0;
  let shownIndex = -1;
  let png: Png | null = null;
  let placed = "";

  const selection = follow
    ? watchSelection(follow, () => {
        if (selection?.get() !== shownIndex) screen.paint();
      })
    : null;

  const current = () => (follow ? all[selection?.get() ?? 0] : undefined);
  const imageBox = (cols: number) => {
    const imgCols = Math.min(cols - 4, 72);
    return {
      cols: imgCols,
      rows: png ? Math.max(1, Math.round(imgCols * 0.46 * png.ratio)) : 0,
    };
  };

  function sync() {
    const index = selection?.get() ?? 0;
    if (index === shownIndex) return;
    shownIndex = index;
    scroll = 0;
    png = null;
    const url = current()?.image;
    if (url) {
      void loadPng(url).then((loaded) => {
        if (shownIndex !== index) return;
        png = loaded;
        screen.paint();
      });
    }
  }

  function doc(cols: number) {
    const lines = renderMarkdown(
      current()?.doc ?? (fileText ?? "").split("\n"),
      cols,
    );
    const img = imageBox(cols);
    return png
      ? [...Array.from({ length: img.rows + 1 }, () => ""), ...lines]
      : lines;
  }

  function render(cols: number, rows: number) {
    sync();
    const lines = ["", ...doc(cols)];
    const room = Math.max(rows - 1, 1);
    scroll = Math.min(scroll, Math.max(0, lines.length - room));
    const out = lines.slice(scroll, scroll + room);
    while (out.length < room) out.push("");
    const title = current()?.label ?? target ?? "";
    const percent =
      lines.length <= room
        ? 100
        : Math.round(((scroll + room) / lines.length) * 100);
    const left = `${paint(" glow ", BOLD, fg.black, bg.magenta)} ${title}`;
    const right = `${percent}%  ? help `;
    out.push(
      `${left}${" ".repeat(Math.max(1, cols - width(left) - right.length))}${paint(right, fg.gray)}`,
    );
    return out;
  }

  function after(cols: number, rows: number) {
    const img = imageBox(cols);
    const key = png && scroll === 0 ? `${shownIndex}:${cols}x${rows}` : "none";
    if (key === placed) return "";
    placed = key;
    if (!png || scroll !== 0) return KITTY_CLEAR;
    return `${KITTY_CLEAR}${moveTo(2, 3)}${kittyImage(png.data, img.cols, img.rows)}`;
  }

  const screen = fullscreen(io, render, { mouse: true, after });
  let help = false;

  const quit = () => {
    selection?.unsubscribe();
    io.write(KITTY_CLEAR);
    screen.leave();
  };

  screen.enter();
  return {
    key(k) {
      const { rows } = io.size();
      const page = Math.max(1, rows - 2);
      const item = current();
      if (k.name === "q" || k.name === "escape" || (k.ctrl && k.name === "c"))
        return quit();
      if (k.name === "j" || k.name === "down" || (k.name === "enter" && !item))
        scroll++;
      else if (k.name === "wheeldown") scroll += 3;
      else if (k.name === "k" || k.name === "up")
        scroll = Math.max(0, scroll - 1);
      else if (k.name === "wheelup") scroll = Math.max(0, scroll - 3);
      else if (
        k.name === "space" ||
        k.name === "pagedown" ||
        (k.ctrl && k.name === "f") ||
        k.name === "f"
      )
        scroll += page;
      else if (
        k.name === "b" ||
        k.name === "pageup" ||
        (k.ctrl && k.name === "b")
      )
        scroll = Math.max(0, scroll - page);
      else if (k.ctrl && k.name === "d") scroll += Math.floor(page / 2);
      else if (k.ctrl && k.name === "u")
        scroll = Math.max(0, scroll - Math.floor(page / 2));
      else if (k.name === "g" || k.name === "home") scroll = 0;
      else if (k.name === "G" || k.name === "end")
        scroll = Number.MAX_SAFE_INTEGER;
      else if (k.name === "enter" && item) {
        const url = item.primary ?? item.secondary;
        if (url) io.open(url);
      } else if (k.name === "o" && item?.secondary) io.open(item.secondary);
      else if (k.name === "?") help = !help;
      screen.paint();
      if (help) {
        io.write(
          `${moveTo(rows, 1)}${paint(" j/k scroll · space/b page · g/G top/bottom · ↵ open · q quit ", fg.black, bg.blue)}`,
        );
      }
    },
    resize() {
      placed = "";
      screen.paint();
    },
    dispose() {
      selection?.unsubscribe();
    },
  };
};
