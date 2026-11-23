import type { Metadata } from "next";
import Script from "next/script";
import { BlogsSection } from "@/components/custom/blogs-section";
import { ContactSection } from "@/components/custom/contact-section";
import { Footer } from "@/components/custom/footer";
import { GitHubContributionsSection } from "@/components/custom/github-contributions-section";
import { HeroSection } from "@/components/custom/hero-section";
import { ProjectsSection } from "@/components/custom/projects-section";
import { SkillsSection } from "@/components/custom/skills-section";
import { WorkExperienceSection } from "@/components/custom/work-experience-section";
import { absoluteUrl, siteConfig, toJsonLd } from "@/lib/seo";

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
    image: absoluteUrl("/photo.jpg"),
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
    <main className="mx-auto max-w-3xl px-5 pb-8 font-sans sm:px-8">
      <Script id="person-json-ld" type="application/ld+json">
        {toJsonLd(personJsonLd)}
      </Script>
      <Script id="website-json-ld" type="application/ld+json">
        {toJsonLd(websiteJsonLd)}
      </Script>
      <HeroSection />
      <WorkExperienceSection />
      <ProjectsSection />
      <BlogsSection />
      <SkillsSection />
      <GitHubContributionsSection />
      <ContactSection />
      <Footer />
    </main>
  );
}
