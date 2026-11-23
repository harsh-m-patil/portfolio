import { IconBrandGithub } from "@tabler/icons-react";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { projects } from "@/data/info";
import { cn } from "@/lib/utils";
import { Section } from "./section";

export function ProjectsSection() {
  return (
    <Section id="projects" title="Selected projects">
      <ul className="divide-y divide-border">
        {projects.map(
          ({ name, imageUrl, description, href, github }, index) => (
            <li
              key={name}
              className="flex flex-wrap items-start gap-3 py-4 first:pt-0 last:pb-0 sm:gap-4"
            >
              <Image
                src={imageUrl}
                width={index === 0 ? 1200 : 160}
                height={index === 0 ? 630 : 100}
                sizes={
                  index === 0
                    ? "(min-width: 768px) 552px, (min-width: 640px) calc(100vw - 216px), calc(100vw - 40px)"
                    : "(min-width: 640px) 80px, 56px"
                }
                alt=""
                className={cn(
                  "shrink-0 rounded-lg border border-border bg-muted object-cover",
                  index === 0
                    ? "aspect-[40/21] w-full"
                    : "aspect-[8/5] w-14 sm:w-20",
                )}
              />
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold tracking-tight">
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline"
                  >
                    {name}
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-muted-foreground"
                    />
                  </a>
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {description}
                </p>
              </div>
              <a
                href={github}
                target="_blank"
                rel="noreferrer"
                aria-label={`${name} source code on GitHub`}
                className="-mt-1.5 inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <IconBrandGithub aria-hidden="true" className="size-4" />
              </a>
            </li>
          ),
        )}
      </ul>
    </Section>
  );
}
