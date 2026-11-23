import Link from "next/link";
import { BlogCard } from "@/components/custom/blog-card";
import { toValidDate } from "@/lib/seo";
import { source as blog } from "@/lib/source";
import { Section } from "./section";

export function BlogsSection() {
  const posts = blog
    .getPages()
    .map((post) => ({
      post,
      timestamp: toValidDate(post.data.lastModified)?.getTime() ?? 0,
    }))
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 3);

  if (posts.length === 0) return null;

  return (
    <Section id="writing" title="Writing">
      <ul className="divide-y divide-border">
        {posts.map(({ post }) => (
          <li key={post.url} className="py-4 first:pt-0 last:pb-0">
            <BlogCard blog={post.data} url={post.url} heading="h3" />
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
