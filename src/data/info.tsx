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
import { Git } from "@/components/ui/svgs/git";
import { GitHubCopilot } from "@/components/ui/svgs/githubCopilot";
import { GithubDark } from "@/components/ui/svgs/githubDark";
import { Hono } from "@/components/ui/svgs/hono";
import { Java } from "@/components/ui/svgs/java";
import { Javascript } from "@/components/ui/svgs/javascript";
import { MongodbIconDark } from "@/components/ui/svgs/mongodbIconDark";
import { OpencodeIcon } from "@/components/ui/svgs/opencode";
import { PiLogo } from "@/components/ui/svgs/piLogo";
import { Postgresql } from "@/components/ui/svgs/postgresql";
import { Postman } from "@/components/ui/svgs/postman";
import { ReactDark } from "@/components/ui/svgs/reactDark";
import { Reactquery } from "@/components/ui/svgs/reactquery";
import { Redis } from "@/components/ui/svgs/redis";
import { Tailwindcss } from "@/components/ui/svgs/tailwindcss";
import { Trpc } from "@/components/ui/svgs/trpc";
import { Typescript } from "@/components/ui/svgs/typescript";
import { Vercel } from "@/components/ui/svgs/vercelDark";

type Social = {
  name: string;
  icon: ReactNode;
  href: string;
};

export const socials: Social[] = [
  {
    name: "Email Me",
    icon: <IconMail className="size-4" />,
    href: "mailto:humpatil1@gmail.com",
  },
  {
    name: "Github",
    icon: <IconBrandGithub className="size-4" />,
    href: "https://github.com/harsh-m-patil",
  },
  {
    name: "LinkedIn",
    icon: <IconBrandLinkedin className="size-4" />,
    href: "https://www.linkedin.com/in/harshmpatil",
  },
  {
    name: "X / Twitter",
    icon: <IconBrandX className="size-4" />,
    href: "https://x.com/patilharshm",
  },
];

export const languages = [
  {
    name: "Java",
    icon: <Java />,
  },
  {
    name: "JavaScript",
    icon: <Javascript />,
  },
  {
    name: "TypeScript",
    icon: <Typescript />,
  },
];

export const technologies = [
  {
    name: "React",
    icon: <ReactDark />,
  },
  {
    name: "Next.js",
    icon: <IconBrandNextjs />,
  },
  {
    name: "Hono",
    icon: <Hono />,
  },
  {
    name: "TailwindCSS",
    icon: <Tailwindcss />,
  },
  {
    name: "tRPC",
    icon: <Trpc />,
  },
  {
    name: "Tanstack Query",
    icon: <Reactquery />,
  },
  {
    name: "Node.js",
    icon: <IconBrandNodejs />,
  },
];

export const databases = [
  {
    name: "MongoDB",
    icon: <MongodbIconDark />,
  },
  {
    name: "PostgreSQL",
    icon: <Postgresql />,
  },
  {
    name: "Redis",
    icon: <Redis />,
  },
];

export const tools = [
  {
    name: "Git",
    icon: <Git />,
  },
  {
    name: "GitHub",
    icon: <GithubDark />,
  },
  {
    name: "Docker",
    icon: <Docker />,
  },
  {
    name: "Vercel",
    icon: <Vercel />,
  },
  {
    name: "Postman",
    icon: <Postman />,
  },
];

export const aiTools = [
  {
    name: "Pi",
    icon: <PiLogo />,
  },
  {
    name: "Opencode",
    icon: <OpencodeIcon />,
  },
  {
    name: "Claude Code",
    icon: <Claude />,
  },
  {
    name: "Cursor",
    icon: <Cursor />,
  },
  {
    name: "GitHub Copilot",
    icon: <GitHubCopilot />,
  },
];

export const workExperience = [
  {
    company: "Swiggy",
    iconUrl: "/swiggy.jpeg",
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
    iconUrl: "/talnex.png",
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
    name: "Interview Archive",
    imageUrl: "/projects/interview.png",
    description: "Discover & Share Interview Questions",
    href: "https://interview-archive.vercel.app/",
    github: "https://github.com/harsh-m-patil/interview-archive",
  },
  {
    name: "Resume LSP",
    imageUrl: "/projects/resume-lsp.png",
    description:
      "A minimal LSP implementation in Go tailored for resume text analysis.",
    href: "https://github.com/harsh-m-patil/lsp-for-resumes/tree/resume-optimus",
    github:
      "https://github.com/harsh-m-patil/lsp-for-resumes/tree/resume-optimus",
  },
  {
    name: "WorkSphere",
    imageUrl: "/projects/worksphere.png",
    description:
      "A Modern Job Board Platform Connecting Talent with Opportunity",
    href: "https://worksphere35.vercel.app/",
    github: "https://github.com/harsh-m-patil/worksphere",
  },
  {
    name: "Betternews",
    imageUrl: "/projects/betternews.png",
    description: "Full Stack Hackernews Clone",
    href: "https://betternews.onrender.com",
    github: "https://github.com/harsh-m-patil/betternews",
  },
  {
    name: "CodeCraft",
    imageUrl: "/projects/codecraft.png",
    description: "An online code editor and snippet sharing platform.",
    href: "https://coditer.vercel.app/",
    github: "https://github.com/harsh-m-patil/code-crafters",
  },
];
