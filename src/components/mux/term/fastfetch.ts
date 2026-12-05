import { fetchInfo } from "@/data/info";
import { BOLD, fg, paint } from "./ansi";
import { kittyImage, loadPng } from "./kitty";
import type { ProgramFactory } from "./program";

const LOGO = [
  "██╗  ██╗",
  "██║  ██║",
  "███████║",
  "██╔══██║",
  "██║  ██║",
  "╚═╝  ╚═╝",
];

function info() {
  const uptime = Math.max(1, Math.round(performance.now() / 60000));
  return [
    `${paint("harsh", BOLD, fg.orange)}@${paint("portfolio", BOLD, fg.orange)}`,
    paint("─".repeat(15), fg.gray),
    ...fetchInfo.map(
      ([key, value]) =>
        `${paint(key, BOLD, fg.blue)}${paint(":", fg.gray)} ${value}`,
    ),
    `${paint("uptime", BOLD, fg.blue)}${paint(":", fg.gray)} ${uptime} min${uptime > 1 ? "s" : ""}`,
    "",
    [fg.red, fg.yellow, fg.green, fg.cyan, fg.blue, fg.magenta]
      .map((c) => paint("███", c))
      .join(""),
  ];
}

export const fastfetch: ProgramFactory = async (io) => {
  const { cols } = io.size();
  const lines = info();
  const png = cols >= 46 ? await loadPng("/profile.jpg", 240) : null;
  if (png) {
    const imgCols = 18;
    const imgRows = Math.round(imgCols * 0.46 * png.ratio);
    const rows = Math.max(imgRows, lines.length);
    io.write(
      `${"\r\n".repeat(rows)}\x1b[${rows}A${kittyImage(png.data, imgCols, imgRows)}`,
    );
    for (let i = 0; i < rows; i++) {
      io.write(`\x1b[${imgCols + 3}C${lines[i] ?? ""}\r\n`);
    }
  } else {
    const art = cols >= 46 ? LOGO : [];
    const rows = Math.max(art.length, lines.length);
    for (let i = 0; i < rows; i++) {
      const logo = art.length
        ? `${paint((art[i] ?? "").padEnd(10), fg.orange)}  `
        : "";
      io.write(`${logo}${lines[i] ?? ""}\r\n`);
    }
  }
  io.exit(0);
  return { key() {}, resize() {} };
};
