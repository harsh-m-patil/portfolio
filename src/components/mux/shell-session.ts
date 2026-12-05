import { BashShell } from "@wterm/just-bash";
import { type Bash, defineCommand } from "just-bash";
import {
  projects,
  readme,
  readmeOutro,
  skillGroups,
  socials,
  workExperience,
} from "@/data/info";
import { slug } from "@/lib/utils";
import type { Post } from "./mux-context";
import {
  type CommandResult,
  getShellHost,
  onShellDispose,
  setPaneInfo,
} from "./shell-host";
import { wrap } from "./term/ansi";
import { glow, picker, tig } from "./term/browse";
import { claude } from "./term/claude";
import { fastfetch } from "./term/fastfetch";
import { parseKeys } from "./term/keys";
import { nvim } from "./term/nvim";
import type { Program, ProgramFactory } from "./term/program";

const HOME = "/home/harsh";
const MAX_REPLAY = 512 * 1024;

const c = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  green: "\x1b[32m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  cyan: "\x1b[36m",
  gray: "\x1b[90m",
};

const ok = (stdout: string): CommandResult => ({
  stdout,
  stderr: "",
  exitCode: 0,
});
const fail = (stderr: string, exitCode = 1): CommandResult => ({
  stdout: "",
  stderr,
  exitCode,
});

const postSlug = (post: Post) => post.url.split("/").pop() ?? slug(post.title);

const README_WIDTH = 64;

/** README.md: the whole portfolio as one document. */
function buildReadme() {
  const item = (head: string, ...body: string[]) => [
    `- ${head}`,
    ...body.flatMap((text) =>
      wrap(text, README_WIDTH - 2).map((line) => `  ${line}`),
    ),
  ];
  const section = (title: string, body: string[]) => [
    "",
    `## ${title}`,
    ...body,
  ];
  return [
    ...readme.map(([, text]) => text),
    ...section(
      "work",
      workExperience.flatMap(({ company, roles }) =>
        roles.flatMap((role) =>
          item(`${role.title} @ ${company}`, role.period, role.highlight),
        ),
      ),
    ),
    ...section(
      "stack",
      skillGroups.map(
        ({ label, skills }) =>
          `- ${label.toLowerCase()}: ${skills.map((s) => s.name).join(", ")}`,
      ),
    ),
    "",
    ...readmeOutro.map(([, text]) => text),
  ].join("\n");
}

const TMUX_CONF = `# ~/.tmux.conf
set -g prefix C-b
set -g base-index 1
setw -g pane-base-index 1
set -g mouse on
set -g status-position bottom
set -g renumber-windows on

bind % split-window -h
bind '"' split-window -v
bind -r M-Up resize-pane -U 5
bind -r M-Down resize-pane -D 5
bind -r M-Left resize-pane -L 5
bind -r M-Right resize-pane -R 5
`;

const BASHRC = `# ~/.bashrc
export EDITOR=nvim
alias ll='ls -la'
alias vim=nvim
# try: nvim README.md · claude · fastfetch · repos · tig · glow stack.md
`;

function buildFiles(posts: Post[]): Record<string, string> {
  const files: Record<string, string> = {
    [`${HOME}/README.md`]: `${buildReadme()}\n`,
    [`${HOME}/.tmux.conf`]: TMUX_CONF,
    [`${HOME}/.bashrc`]: BASHRC,
    [`${HOME}/contact.txt`]: `${socials
      .map(({ name, href }) => `${name.toLowerCase().padEnd(10)}${href}`)
      .join("\n")}\n`,
    "/tmp/.keep": "",
  };
  files[`${HOME}/stack.md`] = [
    "# stack",
    ...skillGroups.flatMap(({ label, skills }) => [
      "",
      `## ${label.toLowerCase()}`,
      skills.map(({ name }) => name).join(" · "),
    ]),
    "",
  ].join("\n");
  for (const project of projects) {
    files[`${HOME}/projects/${project.repo}/README.md`] = [
      `# ${project.name}`,
      "",
      project.description,
      "",
      `- live    ${project.href}`,
      `- source  ${project.github}`,
      "",
      `<!-- run \`open projects/${project.repo}\` to visit it -->`,
      "",
    ].join("\n");
  }
  for (const { company, location, roles } of workExperience) {
    for (const role of roles) {
      files[`${HOME}/work/${slug(company)}/${slug(role.title)}.md`] = [
        `# ${role.title} @ ${company}`,
        "",
        `${role.period} · ${role.type} · ${location}`,
        "",
        role.highlight,
        "",
        ...role.contributions.map((point) => `- ${point}`),
        "",
      ].join("\n");
    }
  }
  for (const post of posts) {
    files[`${HOME}/writing/${postSlug(post)}.md`] = [
      `# ${post.title}`,
      "",
      post.date ?? "",
      "",
      post.description ?? "",
      "",
      `<!-- run \`open writing/${postSlug(post)}.md\` to read it -->`,
      "",
    ].join("\n");
  }
  return files;
}

function resolvePath(cwd: string, target: string) {
  const parts = (target.startsWith("/") ? target : `${cwd}/${target}`)
    .replace(/^~(?=\/|$)/, HOME)
    .split("/");
  const out: string[] = [];
  for (const part of parts) {
    if (!part || part === ".") continue;
    if (part === "..") out.pop();
    else out.push(part);
  }
  return `/${out.join("/")}`;
}

function openTarget(target: string, cwd: string, posts: Post[]) {
  if (/^(https?:|mailto:)/.test(target)) return target;
  const path = resolvePath(cwd, target);
  const project = projects.find(({ repo }) =>
    path.startsWith(`${HOME}/projects/${repo}`),
  );
  if (project) return project.href;
  const post = posts.find((p) =>
    path.startsWith(`${HOME}/writing/${postSlug(p)}`),
  );
  if (post) return new URL(post.url, window.location.origin).href;
  if (path === `${HOME}/contact.txt`) return socials[0]?.href;
  return undefined;
}

const PROGRAMS: Record<string, ProgramFactory> = {
  nvim,
  vim: nvim,
  vi: nvim,
  claude,
  fastfetch,
  neofetch: fastfetch,
  glow,
  tig,
  repos: picker("projects"),
  posts: picker("writing"),
};

type Session = {
  input: (data: string) => void;
  subscribe: (write: (data: string) => void) => () => void;
  resize: (cols: number, rows: number) => void;
};

const sessions = new Map<string, Session>();

function greeting() {
  const when = new Date().toString().slice(0, 24);
  return [
    `${c.dim}Last login: ${when} on pts/0${c.reset}`,
    `Welcome to ${c.bold}harsh's portfolio${c.reset} — a real (sandboxed) bash, running in your browser.`,
    `Try ${c.cyan}ls${c.reset}, ${c.cyan}nvim README.md${c.reset}, ${c.cyan}claude${c.reset}, ${c.cyan}fastfetch${c.reset}, ${c.cyan}repos${c.reset}, ${c.cyan}tig${c.reset}, ${c.cyan}open projects/betternews${c.reset},`,
    `or drive the multiplexer: ${c.cyan}tmux split-window -h${c.reset}, ${c.cyan}tmux select-layout tiled${c.reset}. ${c.gray}exit or ctrl-d closes the pane.${c.reset}`,
    "",
  ];
}

const prompt = (cwd: string) =>
  `${c.green}${c.bold}harsh@portfolio${c.reset}:${c.blue}${c.bold}${cwd.replace(HOME, "~")}${c.reset}$ `;

/** The bash session behind a pane; `startup` is typed at the first prompt. */
export function getSession(id: string, startup: string | null): Session {
  const existing = sessions.get(id);
  if (existing) return existing;

  const posts = getShellHost()?.posts ?? [];
  const shell = new BashShell({
    files: buildFiles(posts),
    env: { HOME, USER: "harsh", SHELL: "/bin/bash", TERM: "xterm-256color" },
    cwd: HOME,
    greeting: startup ? [] : greeting(),
    prompt,
  });

  let replay = "";
  let size = { cols: 80, rows: 24 };
  let foreground: Program | null = null;
  let disposed = false;
  const writers = new Set<(data: string) => void>();
  let markSized: () => void = () => {};
  const sized = new Promise<void>((resolve) => {
    markSized = resolve;
  });

  const emit = (data: string) => {
    if (disposed) return;
    replay += data;
    if (replay.length > MAX_REPLAY) {
      const cut = replay.indexOf("\n", replay.length - MAX_REPLAY);
      replay = cut < 0 ? "" : replay.slice(cut + 1);
    }
    for (const write of writers) write(data);
    setPaneInfo(id, { cwd: shell.cwd.replace(HOME, "~") });
  };

  const tmux = (argv: string[]) =>
    getShellHost()?.tmux(argv, id) ??
    fail("no server running on /tmp/tmux-1000/default\n");

  function run(
    name: string,
    factory: ProgramFactory,
    args: string[],
    cwd: string,
  ) {
    return new Promise<CommandResult>((resolve) => {
      let done = false;
      setPaneInfo(id, { command: name });
      const finish = (exitCode = 0) => {
        if (done) return;
        done = true;
        foreground = null;
        setPaneInfo(id, { command: "bash" });
        resolve({ stdout: "", stderr: "", exitCode });
      };
      Promise.resolve(
        factory({
          name,
          args,
          cwd,
          write: emit,
          size: () => size,
          exit: finish,
          resolve: (path) => resolvePath(cwd, path),
          readFile: (path) =>
            bash()
              ?.readFile(path)
              .catch(() => null) ?? Promise.resolve(null),
          writeFile: async (path, content) => {
            await bash()?.writeFile(path, content);
          },
          open: (url) => {
            window.open(url, "_blank", "noopener");
          },
        }),
      )
        .then((program) => {
          if (!done) foreground = program;
        })
        .catch((error: unknown) => {
          emit(
            `\x1b[?1049l\x1b[31m${name}: ${error instanceof Error ? error.message : "crashed"}\x1b[0m\r\n`,
          );
          finish(1);
        });
    });
  }

  const bash = () => shell.bash;

  function register(b: Bash) {
    for (const [name, factory] of Object.entries(PROGRAMS)) {
      b.registerCommand(
        defineCommand(name, (args, ctx) => run(name, factory, args, ctx.cwd)),
      );
    }

    b.registerCommand(defineCommand("tmux", async (args) => tmux(args)));

    b.registerCommand(
      defineCommand("open", async (args, ctx) => {
        if (args.length === 0) return fail("usage: open <path|url>\n");
        const url = openTarget(args[0], ctx.cwd, posts);
        if (!url) return fail(`open: ${args[0]}: nothing to open there\n`);
        window.open(url, "_blank", "noopener");
        return ok(`opening ${url}\n`);
      }),
    );

    b.registerCommand(
      defineCommand("uname", async (args) =>
        ok(
          args.includes("-a")
            ? "Linux portfolio 6.18.0-harsh #1 SMP NixOS x86_64 GNU/Linux\n"
            : "Linux\n",
        ),
      ),
    );

    b.registerCommand(
      defineCommand("sudo", async () =>
        fail(
          "harsh is not in the sudoers file. This incident will be reported.\n",
        ),
      ),
    );

    b.registerCommand(
      defineCommand("man", async (args) =>
        args[0] === "tmux"
          ? ok(
              "TMUX(1)\n\nPrefix is C-b. Press C-b ? for every key binding,\nor run `tmux list-keys` and `tmux list-commands`.\n",
            )
          : fail(`No manual entry for ${args[0] ?? "nothing"}\n`, 16),
      ),
    );

    const exec = b.exec.bind(b);
    b.exec = (command, options) => {
      const line = command.trim();
      if (/^(exit|logout)(\s|$)/.test(line)) {
        setTimeout(() => tmux(["kill-pane"]), 0);
      } else if (line === "clear") {
        emit("\x1b[H\x1b[2J\x1b[3J");
        return exec(":", options);
      }
      return exec(command, options);
    };
  }

  const ready = shell.attach(emit).then(async () => {
    const b = shell.bash;
    if (b) register(b);
    setPaneInfo(id, { command: "bash", cwd: "~" });
    if (!startup) return;
    await sized;
    await shell.handleInput(startup);
    void shell.handleInput("\r");
  });

  const lineIsEmpty = () =>
    // BashShell keeps its line buffer private and has no ctrl-d handling.
    (shell as unknown as { _line?: string; _busy?: boolean })._line === "" &&
    !(shell as unknown as { _busy?: boolean })._busy;

  const session: Session = {
    input: (data) => {
      if (foreground) {
        for (const key of parseKeys(data)) foreground?.key(key);
        return;
      }
      if (data === "\x04" && lineIsEmpty()) {
        emit("exit\r\n");
        tmux(["kill-pane"]);
        return;
      }
      void ready.then(() => shell.handleInput(data));
    },
    subscribe: (write) => {
      if (replay) write(replay);
      writers.add(write);
      foreground?.resize();
      return () => writers.delete(write);
    },
    resize: (cols, rows) => {
      const changed = cols !== size.cols || rows !== size.rows;
      size = { cols, rows };
      markSized();
      if (changed) foreground?.resize();
    },
  };
  sessions.set(id, session);
  onShellDispose(id, () => {
    disposed = true;
    foreground?.dispose?.();
    foreground = null;
    sessions.delete(id);
    writers.clear();
  });
  return session;
}
