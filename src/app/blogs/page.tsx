import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import { absoluteUrl, siteConfig, toJsonLd } from "@/lib/seo";
import { source as blog } from "@/lib/source";

export const metadata: Metadata = {
  title: "Blogs",
  description:
    "Technical blog posts by Harshwardhan Patil on backend engineering, web performance, and AI development.",
  alternates: {
    canonical: "/blogs",
  },
  openGraph: {
    title: `Blogs | ${siteConfig.shortName}`,
    description:
      "Technical blog posts on backend engineering, web performance, and AI development.",
    url: absoluteUrl("/blogs"),
    type: "website",
    images: [siteConfig.defaultOgImage],
  },
  twitter: {
    card: "summary_large_image",
    title: `Blogs | ${siteConfig.shortName}`,
    description:
      "Technical blog posts on backend engineering, web performance, and AI development.",
    images: [siteConfig.defaultOgImage],
  },
};

export default function BlogsPage() {
  const posts = blog.getPages();
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Blog posts",
    url: absoluteUrl("/blogs"),
    description:
      "Technical blog posts by Harshwardhan Patil on backend engineering, web performance, and AI development.",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: posts.map((post, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absoluteUrl(post.url),
        name: post.data.title,
      })),
    },
  };

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <Script id="blogs-collection-json-ld" type="application/ld+json">
        {toJsonLd(collectionJsonLd)}
      </Script>
      <Link
        href="/portfolio"
        className="mb-5 inline-block text-sm text-fd-muted-foreground hover:underline"
      >
        ← Portfolio
      </Link>
      <h1 className="text-4xl font-semibold tracking-tight">Writing</h1>
      <p className="mt-2 text-fd-muted-foreground">
        Notes on backend engineering, web performance and building with AI.
      </p>
      <ul className="mt-10 divide-y divide-fd-border border-y border-fd-border">
        {posts.map((post) => (
          <li key={post.url}>
            <Link
              href={post.url}
              className="block py-5 transition-colors hover:text-fd-primary"
            >
              <h2 className="text-lg font-medium">{post.data.title}</h2>
              <p className="mt-1 text-sm text-fd-muted-foreground">
                {post.data.description}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
