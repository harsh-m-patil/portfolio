import { format } from "date-fns";
import type { Metadata } from "next";
import Script from "next/script";
import { Mux } from "@/components/mux/mux";
import { type ListCounts, MuxProvider } from "@/components/mux/mux-context";
import { projects, readme, workExperience } from "@/data/info";
import { siteConfig, toJsonLd, toValidDate } from "@/lib/seo";
import { source } from "@/lib/source";

export const metadata: Metadata = {
  title: "Home",
  description: siteConfig.description,
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  const posts = source
    .getPages()
    .map((post) => ({ post, date: toValidDate(post.data.lastModified) }))
    .sort((a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0))
    .map(({ post, date }) => ({
      title: post.data.title,
      description: post.data.description,
      url: post.url,
      date: date ? format(date, "yyyy-MM-dd") : undefined,
    }));

  const counts: ListCounts = {
    projects: projects.length,
    work: workExperience.reduce((n, { roles }) => n + roles.length, 0),
    writing: posts.length,
  };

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
    <>
      <Script id="person-json-ld" type="application/ld+json">
        {toJsonLd(personJsonLd)}
      </Script>
      <Script id="website-json-ld" type="application/ld+json">
        {toJsonLd(websiteJsonLd)}
      </Script>
      <main className="sr-only">
        <h1>{siteConfig.creator}</h1>
        {readme
          .filter(([kind]) => kind === "p" || kind === "li")
          .map(([, text]) => (
            <p key={text}>{text.replace(/^- /, "")}</p>
          ))}
        <h2>Projects</h2>
        <ul>
          {projects.map(({ name, description, href }) => (
            <li key={name}>
              <a href={href}>{name}</a> — {description}
            </li>
          ))}
        </ul>
        <h2>Writing</h2>
        <ul>
          {posts.map(({ title, url }) => (
            <li key={url}>
              <a href={url}>{title}</a>
            </li>
          ))}
        </ul>
      </main>
      <MuxProvider posts={posts} counts={counts}>
        <Mux />
      </MuxProvider>
    </>
  );
}
