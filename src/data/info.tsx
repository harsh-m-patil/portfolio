import {
  IconBrandGithub,
  IconBrandLinkedin,
  IconBrandNextjs,
  IconBrandNodejs,
  IconBrandX,
  IconMail,
} from "@tabler/icons-react";
import type { ReactNode } from "react";
import { Claude } from "@/components/ui/svgs/claude";
import { Cursor } from "@/components/ui/svgs/cursor";
import { Docker } from "@/components/ui/svgs/docker";
import { Java } from "@/components/ui/svgs/java";
import { Javascript } from "@/components/ui/svgs/javascript";
import { OpencodeIcon } from "@/components/ui/svgs/opencode";
import { PiLogo } from "@/components/ui/svgs/piLogo";
import { Postgresql } from "@/components/ui/svgs/postgresql";
import { ReactDark } from "@/components/ui/svgs/reactDark";
import { Redis } from "@/components/ui/svgs/redis";
import { Typescript } from "@/components/ui/svgs/typescript";

type Social = {
  name: string;
  icon: ReactNode;
  href: string;
};

export const windows = [
  { id: "home", label: "home", command: "nvim", badge: "nv", hue: "green" },
] as const;

export type WindowId = (typeof windows)[number]["id"];

export type ReadmeLine = [
  kind: "h1" | "h2" | "li" | "p" | "dim" | "",
  text: string,
];

export const readme: ReadmeLine[] = [
  ["h1", "# Harshwardhan Patil"],
  ["", ""],
  ["p", "Software engineer on the ML Platform team at Swiggy,"],
  ["p", "building the runtime that deploys and serves models."],
  ["", ""],
  ["h2", "## now"],
  ["li", "- control plane for model deployments"],
  ["li", "- an MCP server so AI assistants can drive it"],
  ["li", "- migrating infrastructure between regions"],
];

export const readmeOutro: ReadmeLine[] = [
  ["dim", "<!-- i to ask claude, ? for keybindings -->"],
];

export const fetchInfo: [key: string, value: string][] = [
  ["role", "Associate SDE · ML Platform"],
  ["company", "Swiggy"],
  ["location", "Bengaluru, India"],
  ["os", "NixOS"],
  ["shell", "zsh"],
  ["editor", "neovim"],
  ["langs", "TypeScript, Java"],
];

export const socials: Social[] = [
  {
    name: "Email",
    icon: <IconMail className="size-4" />,
    href: "mailto:humpatil1@gmail.com",
  },
  {
    name: "GitHub",
    icon: <IconBrandGithub className="size-4" />,
    href: "https://github.com/harsh-m-patil",
  },
  {
    name: "LinkedIn",
    icon: <IconBrandLinkedin className="size-4" />,
    href: "https://www.linkedin.com/in/harshmpatil",
  },
  {
    name: "X",
    icon: <IconBrandX className="size-4" />,
    href: "https://x.com/patilharshm",
  },
];

export const skillGroups = [
  {
    label: "Languages",
    skills: [
      { name: "TypeScript", icon: <Typescript /> },
      { name: "JavaScript", icon: <Javascript /> },
      { name: "Java", icon: <Java /> },
    ],
  },
  {
    label: "Application stack",
    skills: [
      { name: "React", icon: <ReactDark /> },
      { name: "Next.js", icon: <IconBrandNextjs /> },
      { name: "Node.js", icon: <IconBrandNodejs /> },
    ],
  },
  {
    label: "Data stores",
    skills: [
      { name: "PostgreSQL", icon: <Postgresql /> },
      { name: "Redis", icon: <Redis /> },
    ],
  },
  { label: "Developer tools", skills: [{ name: "Docker", icon: <Docker /> }] },
  {
    label: "Coding agents",
    skills: [
      { name: "Claude Code", icon: <Claude /> },
      { name: "Cursor", icon: <Cursor /> },
      { name: "OpenCode", icon: <OpencodeIcon /> },
      { name: "Pi", icon: <PiLogo /> },
    ],
  },
];

export const workExperience = [
  {
    company: "Swiggy",
    logo: "/swiggy.jpeg",
    location: "Bangalore · Onsite",
    roles: [
      {
        title: "Associate Software Development Engineer",
        type: "Full-time",
        period: "Oct 2026 – Present",
        current: true,
        highlight:
          "Build and operate Swiggy’s model runtime for deployment and inference.",
        contributions: [
          "Develop the control plane for model deployments and features on the ML Platform team.",
          "Built an MCP server that gives AI assistants access to the internal model control plane.",
          "Contribute to infrastructure migration between regions.",
        ],
      },
      {
        title: "Gen AI Intern",
        type: "Internship",
        period: "Oct 2025 – Sep 2026",
        highlight: "Cut task time by ~95% with n8n automation.",
        contributions: [
          "Shipped custom MCP integrations for AI-assisted workflows in n8n.",
          "Set up CI/CD on AWS and wrote end-to-end tests.",
          "Partnered with AI Infra & Governance on enterprise AI initiatives.",
        ],
      },
    ],
  },
  {
    company: "Talnex",
    logo: "/talnex.png",
    location: "Remote",
    roles: [
      {
        title: "Full Stack Developer Intern",
        type: "Internship",
        period: "Aug 2025 – Sep 2025",
        highlight: "Reduced downtime by ~40% by fixing a production bug.",
        contributions: [
          "Built backend features and maintained REST APIs for a production Next.js app using Supabase Postgres.",
          "Worked on a 10-developer team using Git and GitHub, with code reviews and agile practices.",
        ],
      },
    ],
  },
];

export const projects = [
  {
    name: "Resume LSP",
    repo: "resume-lsp",
    image: "/projects/resume-lsp.png",
    description:
      "A language server written in Go that analyzes résumé text inside a code editor.",
    href: "https://github.com/harsh-m-patil/lsp-for-resumes/tree/resume-optimus",
    github:
      "https://github.com/harsh-m-patil/lsp-for-resumes/tree/resume-optimus",
  },
  {
    name: "Interview Archive",
    repo: "interview-archive",
    image: "/projects/interview.png",
    description: "Find interview questions and share ones you’ve been asked.",
    href: "https://interview-archive.vercel.app/",
    github: "https://github.com/harsh-m-patil/interview-archive",
  },
  {
    name: "WorkSphere",
    repo: "worksphere",
    image: "/projects/worksphere.png",
    description: "A job board connecting candidates with hiring teams.",
    href: "https://worksphere35.vercel.app/",
    github: "https://github.com/harsh-m-patil/worksphere",
  },
  {
    name: "Betternews",
    repo: "betternews",
    image: "/projects/betternews.png",
    description: "A full-stack take on Hacker News.",
    href: "https://betternews.onrender.com",
    github: "https://github.com/harsh-m-patil/betternews",
  },
  {
    name: "CodeCraft",
    repo: "codecraft",
    image: "/projects/codecraft.png",
    description: "An online code editor and snippet sharing platform.",
    href: "https://coditer.vercel.app/",
    github: "https://github.com/harsh-m-patil/code-crafters",
  },
];
