import { IconBrandGithub } from "@tabler/icons-react";
import Image from "next/image";
import { projects } from "@/data/info";
import { Section } from "./section";

export function ProjectsSection() {
  const [featured, ...collection] = projects;
  return (
    <Section id="projects" title="Selected projects">
      <article className="project-feature">
        <div className="feature-copy">
          <p className="text-sm text-neutral-400">Developer tooling / Go</p>
          <h3>{featured.name}</h3>
          <p className="max-w-sm leading-relaxed text-neutral-300">
            {featured.description}
          </p>
          <a href={featured.github} className="feature-source">
            <IconBrandGithub size={17} />
            View source
          </a>
        </div>
        <div className="feature-art">
          <Image
            src={featured.imageUrl}
            width={1200}
            height={630}
            alt="Resume LSP project preview"
            sizes="(min-width: 960px) 590px, (min-width: 721px) 50vw, 85vw"
          />
        </div>
      </article>
      <ul className="project-index">
        {collection.map(({ name, imageUrl, description, href, github }) => (
          <li key={name}>
            <a href={href} className="index-project">
              <Image
                src={imageUrl}
                width={160}
                height={84}
                alt=""
                sizes="(min-width: 721px) 96px, 64px"
              />
              <div>
                <h3>{name}</h3>
                <p>{description}</p>
              </div>
            </a>
            <a
              href={github}
              className="index-source"
              aria-label={`${name} source on GitHub`}
            >
              <IconBrandGithub size={18} />
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
