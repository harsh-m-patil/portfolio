import type { Metadata } from "next";
import Script from "next/script";
import { BlogsSection } from "@/components/custom/blogs-section";
import { GitHubContributionsSection } from "@/components/custom/github-contributions-section";
import { HeroSection } from "@/components/custom/hero-section";
import { ProjectsSection } from "@/components/custom/projects-section";
import { Section } from "@/components/custom/section";
import { SkillsSection } from "@/components/custom/skills-section";
import { WorkExperienceSection } from "@/components/custom/work-experience-section";
import { siteConfig, toJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Home",
  description: siteConfig.description,
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: siteConfig.creator,
    url: siteConfig.url,
    description: siteConfig.description,
    sameAs: siteConfig.sameAs,
    jobTitle: "Full Stack Developer and AI Engineer",
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.shortName,
    url: siteConfig.url,
    description: siteConfig.description,
  };

  return (
    <main className="frame folio">
      <Script id="person-json-ld" type="application/ld+json">
        {toJsonLd(personJsonLd)}
      </Script>
      <Script id="website-json-ld" type="application/ld+json">
        {toJsonLd(websiteJsonLd)}
      </Script>
      <HeroSection />
      <GitHubContributionsSection />
      <Section id="about" title="About">
        <ul className="about-copy">
          <li>
            I build model deployment and inference systems on the ML Platform
            team at Swiggy.
          </li>
          <li>
            On the side, I build full-stack apps and AI tools, including{" "}
            <a href="#projects">Resume LSP</a>, a language server for résumés
            written in Go.
          </li>
        </ul>
      </Section>
      <BlogsSection />
      <SkillsSection />
      <WorkExperienceSection />
      <ProjectsSection />
    </main>
  );
}
