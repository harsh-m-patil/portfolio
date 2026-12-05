import { IconBrandGithub } from "@tabler/icons-react";
import { ArrowUpRight, Terminal } from "lucide-react";
import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { projects, skillGroups, socials, workExperience } from "@/data/info";
import { getPostsByLastModified } from "@/lib/source";
import { HeroSection } from "./hero";
import styles from "./portfolio.module.css";

const geist = Geist({
  variable: "--font-portfolio-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Portfolio",
  alternates: { canonical: "/" },
};

export default function PortfolioPage() {
  return (
    <div className={`${styles.page} ${geist.variable}`}>
      <header className="border-b border-border">
        <nav
          className={`${styles.siteNav} ${styles.frame}`}
          aria-label="Main navigation"
        >
          <Link
            className={styles.brand}
            href="/portfolio"
            aria-label="Harshwardhan Patil, portfolio"
          >
            <b aria-hidden="true">hp</b>
            <span>harshmpatil</span>
          </Link>
          <div className={styles.navLinks}>
            <a href="#work">Experience</a>
            <a href="#projects">Projects</a>
            <a href="#writing">Writing</a>
          </div>
          <div className={styles.navTools}>
            <Link href="/" prefetch={false}>
              <Terminal size={15} aria-hidden="true" />
              Terminal view
            </Link>
          </div>
        </nav>
      </header>

      <main className={`${styles.frame} pb-10`}>
        <HeroSection />
        <WorkExperienceSection />
        <ProjectsSection />
        <BlogsSection />
        <SkillsSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={
        id === "projects"
          ? `${styles.folioSection} ${styles.projectsSection}`
          : styles.folioSection
      }
      aria-labelledby={`${id}-heading`}
    >
      <h2 id={`${id}-heading`}>{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function WorkExperienceSection() {
  return (
    <Section id="work" title="Work experience">
      <ol className="space-y-6">
        {workExperience.map(({ company, logo, location, roles }) => (
          <li
            key={company}
            className="border-b border-border pb-5 last:border-b-0 last:pb-0"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <Image
                src={logo}
                width={36}
                height={36}
                alt=""
                className="size-9 rounded-lg bg-white object-cover ring-1 ring-border"
              />
              <h3 className="text-lg font-semibold tracking-tight">
                {company}
              </h3>
              <p className="ml-auto text-xs text-muted-foreground">
                {location}
              </p>
            </div>

            <ol className="ml-[17px] mt-4">
              {roles.map(
                ({
                  title,
                  type,
                  period,
                  current,
                  highlight,
                  contributions,
                }) => (
                  <li
                    key={title}
                    className="relative border-l border-border pb-5 pl-5 last:pb-0 sm:pl-6"
                  >
                    <span
                      aria-hidden="true"
                      data-current={current || undefined}
                      className="absolute top-1.5 left-0 size-2 -translate-x-1/2 rounded-full border border-muted-foreground bg-background ring-4 ring-background sm:top-2 data-current:border-foreground data-current:bg-foreground"
                    />

                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <h4 className="text-sm font-semibold tracking-tight sm:text-base">
                        {title}
                      </h4>
                      <p className="text-sm tabular-nums text-muted-foreground">
                        {period}
                      </p>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{type}</p>

                    <p className="mt-3 text-base leading-relaxed font-medium">
                      {highlight}
                    </p>
                    <ul className="mt-2 max-w-prose list-disc space-y-1.5 pl-5 text-base leading-relaxed text-muted-foreground marker:text-muted-foreground/60">
                      {contributions.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </li>
                ),
              )}
            </ol>
          </li>
        ))}
      </ol>
    </Section>
  );
}

function ProjectsSection() {
  const [featured, ...collection] = projects;
  return (
    <Section id="projects" title="Selected projects">
      <article className={styles.projectFeature}>
        <div className={styles.featureCopy}>
          <p className="text-sm text-neutral-400">Developer tooling / Go</p>
          <h3>{featured.name}</h3>
          <p className="max-w-sm leading-relaxed text-neutral-300">
            {featured.description}
          </p>
          <a href={featured.github} className={styles.featureSource}>
            <IconBrandGithub size={17} aria-hidden="true" />
            View source
          </a>
        </div>
        <div className={styles.featureArt}>
          <Image
            src={featured.image}
            width={1200}
            height={630}
            alt={`${featured.name} project preview`}
            sizes="(min-width: 960px) 590px, (min-width: 721px) 50vw, 85vw"
          />
        </div>
      </article>
      <ul className={styles.projectIndex}>
        {collection.map(({ name, image, description, href, github }) => (
          <li key={name}>
            <a href={href} className={styles.indexProject}>
              <Image
                src={image}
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
              className={styles.indexSource}
              aria-label={`${name} source on GitHub`}
            >
              <IconBrandGithub size={18} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function BlogsSection() {
  const posts = getPostsByLastModified().slice(0, 3);

  if (posts.length === 0) return null;

  return (
    <Section id="writing" title="Writing">
      <ul className="divide-y divide-border">
        {posts.map(({ post }) => (
          <li key={post.url} className="py-4 first:pt-0 last:pb-0">
            <BlogCard blog={post.data} url={post.url} />
          </li>
        ))}
      </ul>
      <Link
        href="/blogs"
        className="mt-4 inline-block text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        All posts →
      </Link>
    </Section>
  );
}

function BlogCard({
  blog,
  url,
}: {
  blog: { title: string; description?: string; imageUrl?: string };
  url: string;
}) {
  return (
    <article>
      <Link
        href={url}
        className="group flex items-start gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 sm:gap-4"
      >
        {blog.imageUrl ? (
          <Image
            src={blog.imageUrl}
            height={100}
            width={160}
            alt=""
            className="aspect-[8/5] w-14 shrink-0 rounded-md border border-border object-cover sm:w-20"
          />
        ) : null}
        <div className="min-w-0">
          <h3 className="font-semibold tracking-tight underline-offset-4 group-hover:underline">
            {blog.title}{" "}
            <ArrowUpRight
              aria-hidden="true"
              className="inline size-3.5 text-muted-foreground"
            />
          </h3>
          {blog.description ? (
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {blog.description}
            </p>
          ) : null}
        </div>
      </Link>
    </article>
  );
}

function SkillsSection() {
  return (
    <Section id="skills" title="Skills">
      <dl className="divide-y divide-border">
        {skillGroups.map(({ label, skills }) => (
          <div
            key={label}
            className="grid gap-3 py-5 first:pt-0 last:pb-0 sm:grid-cols-[8rem_1fr]"
          >
            <dt className="text-sm leading-9 text-muted-foreground">{label}</dt>
            <dd>
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
                {skills.map(({ name, icon }) => (
                  <li key={name}>
                    <span className="flex min-h-9 items-center gap-2 text-sm leading-tight">
                      <span
                        aria-hidden="true"
                        className="grid size-8 shrink-0 place-items-center rounded-lg border border-border bg-muted/50 [&_svg]:size-4"
                      >
                        {icon}
                      </span>
                      {name}
                    </span>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

function ContactSection() {
  return (
    <Section id="contact" title="Contact">
      <ul className="flex flex-wrap gap-2.5">
        {socials.map(({ name, href, icon }) => (
          <li key={name}>
            <a
              href={href}
              target={href.startsWith("https:") ? "_blank" : undefined}
              rel="noreferrer"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <span aria-hidden="true">{icon}</span>
              {name}
              {href.startsWith("https:") ? (
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-3.5 text-muted-foreground"
                />
              ) : null}
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Footer() {
  return (
    <footer
      className={`${styles.frame} flex flex-wrap items-center justify-between gap-3 border-t border-border py-5 font-mono text-xs text-muted-foreground`}
    >
      <p>&copy; {new Date().getFullYear()} Harshwardhan Patil</p>
      <a
        href="https://github.com/harsh-m-patil/portfolio"
        target="_blank"
        rel="noreferrer"
        className="underline-offset-4 hover:text-foreground hover:underline"
      >
        Portfolio source
      </a>
    </footer>
  );
}
