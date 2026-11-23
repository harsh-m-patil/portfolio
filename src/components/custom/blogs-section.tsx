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
    <Section id="writing" title="Blog" count={posts.length}>
      <ul className="writing-list">
        {posts.map(({ post }) => (
          <li key={post.url}>
            <BlogCard blog={post.data} url={post.url} heading="h3" />
          </li>
        ))}
      </ul>
      <Link href="/blogs" className="all-writing">
        All writing
      </Link>
    </Section>
  );
}
