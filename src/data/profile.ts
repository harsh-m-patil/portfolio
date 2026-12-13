export const name = "Harshwardhan Patil";
export const site = "https://harshmpatil.vercel.app";
export const location = "Kolhapur";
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
    skills: [
      "Go",
      "Python",
      "Scala",
      "Rust",
      "Java",
      "TypeScript",
      "JavaScript",
    ],
  },
  {
    label: "ML & automation",
    skills: ["TensorFlow", "Apache Spark", "MCP", "n8n"],
  },
  { label: "Backend", skills: ["Node.js", "Hono", "Bun", "REST", "JSON-RPC"] },
  {
    label: "Data stores",
    skills: ["PostgreSQL", "Redis", "DynamoDB", "ElastiCache"],
  },
  { label: "Infrastructure", skills: ["AWS", "S3", "Docker"] },
  { label: "Frontend", skills: ["React", "Next.js"] },
];

export const workExperience = [
  {
    company: "Swiggy",
    logo: "/swiggy.jpeg",
    location: "Bengaluru · Onsite",
    roles: [
      {
        title: "Associate Software Development Engineer",
        type: "Full-time",
        period: "Jul 2026 – Present",
        current: true,
        highlight:
          "I build tools for deploying and serving models on Swiggy’s ML platform.",
        contributions: [
          "Moved model serving and batch jobs to new infrastructure and verified that predictions stayed consistent.",
          "Built an MCP server so developers can manage models through AI assistants.",
          "Added pre-deployment configuration checks and built tools to spot idle compute and track cloud costs.",
        ],
      },
      {
        title: "Gen AI Intern",
        type: "Internship",
        period: "Oct 2025 – Jun 2026",
        highlight:
          "I automated repetitive developer tasks with n8n, cutting the time per task by about 95%.",
        contributions: [
          "Connected AI assistants to internal developer tools through custom MCP integrations.",
          "Automated access and setup for teams adopting AI coding assistants.",
          "Set up AWS deployment pipelines for staging and production and wrote end-to-end tests.",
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
        highlight:
          "I built backend features for a Next.js application backed by Supabase Postgres.",
        contributions: [
          "Developed and maintained REST APIs on a team of 10 developers.",
          "Cut downtime by about 40% by fixing a production bug.",
        ],
      },
    ],
  },
];

export const projects = [
  {
    name: "Resume LSP",
    repo: "resume-lsp",
    description:
      "A language server that flags repeated verbs and missing metrics in Typst résumés. It tracks edits over JSON-RPC and sends diagnostics straight to your editor.",
    stack: ["Go", "LSP", "JSON-RPC"],
    href: "https://github.com/harsh-m-patil/lsp-for-resumes/tree/resume-optimus",
    github:
      "https://github.com/harsh-m-patil/lsp-for-resumes/tree/resume-optimus",
  },
  {
    name: "Interview Archive",
    repo: "interview-archive",
    description:
      "Browse interview questions by company and role. The app stores community answers in PostgreSQL and uses the AI SDK to generate sample answers.",
    stack: ["Next.js", "Drizzle", "PostgreSQL", "AI SDK"],
    href: "https://interview-archive.vercel.app/",
    github: "https://github.com/harsh-m-patil/interview-archive",
  },
  {
    name: "WorkSphere",
    repo: "worksphere",
    description:
      "A marketplace where freelancers list services, find jobs and chat with clients in real time.",
    href: "https://worksphere35.vercel.app/",
    github: "https://github.com/harsh-m-patil/worksphere",
  },
  {
    name: "BetterNews",
    repo: "betternews",
    description:
      "A Hacker News clone with optimistic voting and nested discussions.",
    note: "The demo can take a minute to wake up.",
    href: "https://betternews.onrender.com",
    github: "https://github.com/harsh-m-patil/betternews",
  },
  {
    name: "Coditer",
    repo: "codecraft",
    description: "Write code in the browser and share snippets with others.",
    href: "https://coditer.vercel.app/",
    github: "https://github.com/harsh-m-patil/code-crafters",
  },
] as const;
