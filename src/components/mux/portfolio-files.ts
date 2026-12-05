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
import { wrap } from "./term/ansi";

export const PORTFOLIO_HOME = "/home/harsh";

export const postSlug = (post: Post) =>
  post.url.split("/").pop() ?? slug(post.title);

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
# try: nvim README.md · claude · codex · pi · fastfetch · repos · tig · glow stack.md
`;

export function buildPortfolioFiles(posts: Post[]): Record<string, string> {
  const files: Record<string, string> = {
    [`${PORTFOLIO_HOME}/README.md`]: `${buildReadme()}\n`,
    [`${PORTFOLIO_HOME}/.tmux.conf`]: TMUX_CONF,
    [`${PORTFOLIO_HOME}/.bashrc`]: BASHRC,
    [`${PORTFOLIO_HOME}/contact.txt`]: `${socials
      .map(({ name, href }) => `${name.toLowerCase().padEnd(10)}${href}`)
      .join("\n")}\n`,
    "/tmp/.keep": "",
  };
  files[`${PORTFOLIO_HOME}/stack.md`] = [
    "# stack",
    ...skillGroups.flatMap(({ label, skills }) => [
      "",
      `## ${label.toLowerCase()}`,
      skills.map(({ name }) => name).join(" · "),
    ]),
    "",
  ].join("\n");
  for (const project of projects) {
    files[`${PORTFOLIO_HOME}/projects/${project.repo}/README.md`] = [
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
      files[`${PORTFOLIO_HOME}/work/${slug(company)}/${slug(role.title)}.md`] =
        [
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
    files[`${PORTFOLIO_HOME}/writing/${postSlug(post)}.md`] = [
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
