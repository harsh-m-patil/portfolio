import Image from "next/image";
import Link from "next/link";

type BlogCardProps = {
  blog: { title: string; description?: string; imageUrl?: string };
  url: string;
  heading?: "h2" | "h3";
};
export function BlogCard({
  blog,
  url,
  heading: Heading = "h2",
}: BlogCardProps) {
  return (
    <article className="post">
      <Link href={url}>
        {blog.imageUrl && (
          <Image
            src={blog.imageUrl}
            alt=""
            width={600}
            height={315}
            sizes="(max-width: 520px) 95vw, 370px"
          />
        )}
        <Heading>{blog.title}</Heading>
        <p>{blog.description}</p>
      </Link>
    </article>
  );
}
