import { IconBrandGithub } from "@tabler/icons-react";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CodeXml,
  Newspaper,
} from "lucide-react";
import { projects } from "@/data/profile";

function Editor() {
  return (
    <div className="preview" aria-hidden="true">
      <div className="window">
        <div className="windowBar">resume.typ</div>
        <div className="snippet">
          <span>12</span>
          <b>== Experience</b>
          <span>13</span>
          <div>
            -{" "}
            <span className="revision">
              <u>Worked on</u>
              <strong>Developed</strong>
            </span>{" "}
            a chess engine
          </div>
          <span>14</span>
          <div />
          <span>15</span>
          <div>- Built a puzzle solver</div>
        </div>
        <div className="suggestion">Try a more specific verb</div>
      </div>
    </div>
  );
}

function Archive() {
  return (
    <div className="preview archive" aria-hidden="true">
      <div className="window">
        <div className="windowBar">Interview questions</div>
        <div className="questions">
          <div>How does a browser render a page?</div>
          <div>What makes a good cache key?</div>
          <div>How would you design a URL shortener?</div>
        </div>
      </div>
    </div>
  );
}

const artwork = {
  "resume-lsp": Editor,
  "interview-archive": Archive,
  worksphere: BriefcaseBusiness,
  betternews: Newspaper,
  codecraft: CodeXml,
};

export function Projects() {
  return (
    <section id="projects">
      <h2>Projects</h2>
      <div className="gallery">
        {projects.map((project) => {
          const Artwork = artwork[project.repo];
          return (
            <article key={project.repo} className="project">
              <Artwork aria-hidden="true" />
              <h3>
                <a href={project.href}>
                  {project.name}
                  {project.github === project.href ? (
                    <IconBrandGithub size={19} />
                  ) : (
                    <ArrowUpRight size={19} />
                  )}
                </a>
              </h3>
              {project.github !== project.href && (
                <a
                  className="source"
                  href={project.github}
                  aria-label={`${project.name} source on GitHub`}
                >
                  <IconBrandGithub size={19} />
                </a>
              )}
              <p>{project.description}</p>
              {"stack" in project && (
                <ul className="stackTags" aria-label="Tech stack">
                  {project.stack.map((tool) => (
                    <li key={tool}>{tool}</li>
                  ))}
                </ul>
              )}
              {"note" in project && <small>{project.note}</small>}
            </article>
          );
        })}
      </div>
    </section>
  );
}
