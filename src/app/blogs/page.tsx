import type { Metadata } from "next";
import Script from "next/script";
import { BlogCard } from "@/components/custom/blog-card";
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
    <main className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
      <Script id="blogs-collection-json-ld" type="application/ld+json">
        {toJsonLd(collectionJsonLd)}
      </Script>
      <h1 className="mb-12 text-5xl sm:text-7xl font-semibold tracking-tight">
        Writing
      </h1>
      <div className="grid gap-6 border-t border-border pt-6">
        {posts.map((post) => (
          <BlogCard key={post.url} blog={post.data} url={post.url} />
        ))}
      </div>
    </main>
  );
}
