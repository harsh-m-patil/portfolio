export const name = "Harshwardhan Patil";
export const site = "https://harshmpatil.xyz";
export const location = "Kolhapur district, India";
export const socials = [
  {
    name: "Email",
    href: "mailto:humpatil1@gmail.com",
  },
  {
    name: "GitHub",
    href: "https://github.com/harsh-m-patil",
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/harshmpatil",
  },
  {
    name: "X",
    href: "https://x.com/patilharshm",
  },
];

export const skillGroups = [
  {
    label: "Languages",
    skills: ["TypeScript", "JavaScript", "Java", "Scala", "Python"],
  },
  { label: "Web", skills: ["React", "Next.js", "Node.js"] },
  {
    label: "Data",
    skills: ["PostgreSQL", "Redis", "DynamoDB", "Apache Spark"],
  },
  { label: "Infrastructure", skills: ["AWS", "Docker"] },
  { label: "Local setup", skills: ["Neovim", "zsh", "NixOS"] },
  { label: "AI tools", skills: ["Claude Code", "Cursor", "OpenCode", "Pi"] },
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
        highlight: "I build tools for deploying and running ML models.",
      },
      {
        title: "Gen AI Intern",
        type: "Internship",
        period: "Oct 2025 – Sep 2026",
        highlight:
          "I used AI to automate repetitive tasks and wrote end-to-end tests.",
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
        highlight: "I developed backend features and maintained web APIs.",
      },
    ],
  },
];

export const projects = [
  {
    name: "Resume LSP",
    repo: "resume-lsp",
    description:
      "A Go language server that reviews your Typst résumé as you type.",
    href: "https://github.com/harsh-m-patil/lsp-for-resumes/tree/resume-optimus",
    github:
      "https://github.com/harsh-m-patil/lsp-for-resumes/tree/resume-optimus",
  },
  {
    name: "Interview Archive",
    repo: "interview-archive",
    description:
      "Explore questions from real interviews and add the ones you were asked.",
    href: "https://interview-archive.vercel.app/",
    github: "https://github.com/harsh-m-patil/interview-archive",
  },
  {
    name: "WorkSphere",
    repo: "worksphere",
    description: "A job board where candidates can find teams that are hiring.",
    href: "https://worksphere35.vercel.app/",
    github: "https://github.com/harsh-m-patil/worksphere",
  },
  {
    name: "Betternews",
    repo: "betternews",
    description: "A Hacker News clone for reading and discussing tech stories.",
    href: "https://betternews.onrender.com",
    github: "https://github.com/harsh-m-patil/betternews",
  },
  {
    name: "CodeCraft",
    repo: "codecraft",
    description: "Write code in the browser and share snippets with others.",
    href: "https://coditer.vercel.app/",
    github: "https://github.com/harsh-m-patil/code-crafters",
  },
] as const;
