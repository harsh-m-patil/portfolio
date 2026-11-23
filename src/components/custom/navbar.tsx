import { IconBrandGithub } from "@tabler/icons-react";
import Link from "next/link";
import { projects } from "@/data/info";
import { source } from "@/lib/source";
import { ModeToggle } from "./mode-toggle";
import { SiteSearch } from "./site-search";

const sections = [
  { label: "Overview", href: "/#overview" },
  { label: "Projects", href: "/#projects" },
  { label: "Writing", href: "/blogs" },
  { label: "Experience", href: "/#work" },
  { label: "Stack", href: "/#skills" },
  { label: "GitHub activity", href: "/#github" },
];

export function Navbar() {
  const entries = [
    ...sections.map(({ label, href }) => ({ label, href, kind: "Page" })),
    ...projects.map(({ name: label, href }) => ({
      label,
      href,
      kind: "Project",
    })),
    ...source.getPages().map((post) => ({
      label: post.data.title,
      href: post.url,
      kind: "Article",
    })),
  ];
  return (
    <header className="navigation">
      <Link href="/" className="brand" aria-label="Harshwardhan Patil, home">
        <svg
          viewBox="0 0 35 18"
          width="42"
          height="24"
          aria-hidden="true"
          fill="currentColor"
        >
          <path d="M0 0h4v7h7V0h4v18h-4v-7H4v7H0zM20 0h12v3h3v7h-3v2h-8v6h-4zm4 4v4h7V4z" />
        </svg>
      </Link>
      <nav className="site-index" aria-label="Main navigation">
        {sections.slice(1, 5).map(({ label, href }) => (
          <Link href={href} key={href}>
            {label}
          </Link>
        ))}
      </nav>
      <div className="nav-tools">
        <SiteSearch entries={entries} />
        <a
          className="nav-github"
          href="https://github.com/harsh-m-patil"
          aria-label="GitHub profile"
        >
          <IconBrandGithub size={18} />
        </a>
        <ModeToggle />
      </div>
    </header>
  );
}
