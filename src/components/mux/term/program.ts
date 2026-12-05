import { ALT_OFF, ALT_ON, frame, MOUSE_ON } from "./ansi";
import type { Key } from "./keys";

export type ProgramIO = {
  name: string;
  args: string[];
  cwd: string;
  write: (data: string) => void;
  size: () => { cols: number; rows: number };
  exit: (code?: number) => void;
  resolve: (path: string) => string;
  readFile: (path: string) => Promise<string | null>;
  writeFile: (path: string, content: string) => Promise<void>;
  open: (url: string) => void;
};

/** A foreground process: owns the terminal until it calls `io.exit`. */
export type Program = {
  key: (key: Key) => void;
  resize: () => void;
  dispose?: () => void;
};

export type ProgramFactory = (io: ProgramIO) => Program | Promise<Program>;

/** Alternate-screen app that repaints the whole grid from `render`. */
export function fullscreen(
  io: ProgramIO,
  render: (cols: number, rows: number) => string[],
  options: {
    mouse?: boolean;
    after?: (cols: number, rows: number) => string;
  } = {},
) {
  let active = false;
  const paint = () => {
    if (!active) return;
    const { cols, rows } = io.size();
    io.write(
      frame(render(cols, rows), rows, cols) +
        (options.after?.(cols, rows) ?? ""),
    );
  };
  return {
    enter() {
      active = true;
      io.write(ALT_ON + (options.mouse ? MOUSE_ON : ""));
      paint();
    },
    paint,
    leave(code = 0) {
      if (!active) return;
      active = false;
      io.write(ALT_OFF);
      io.exit(code);
    },
  };
}
