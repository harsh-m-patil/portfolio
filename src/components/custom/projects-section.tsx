import {
  Archive,
  Braces,
  BriefcaseBusiness,
  ChevronsUpDown,
  FileCode2,
  Link2,
  Newspaper,
} from "lucide-react";
import { projects } from "@/data/info";
import { Section } from "./section";

const marks: Record<string, typeof Braces> = {
  "Interview Archive": Archive,
  WorkSphere: BriefcaseBusiness,
  Betternews: Newspaper,
  CodeCraft: Braces,
  "Resume LSP": FileCode2,
};
export function ProjectsSection() {
  return (
    <Section id="projects" title="Projects" count={projects.length}>
      <ul className="project-list">
        {projects.map(({ name, href, description, github }, index) => {
          const Icon = marks[name] ?? Braces;
          return (
            <li key={name}>
              <details open={index === 0}>
                <summary>
                  <span className="project-symbol">
                    <Icon />
                  </span>
                  <strong>{name}</strong>
                  <ChevronsUpDown size={14} />
                </summary>
                <div className="project-info">
                  <p>{description}</p>
                  <a href={github}>Source code</a>
                </div>
              </details>
              <a
                className="project-url"
                href={href}
                aria-label={`Open ${name}`}
              >
                <Link2 size={16} />
              </a>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
