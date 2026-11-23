import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type BlogCardProps = {
  blog: {
    title: string;
    description?: string | undefined;
    imageUrl?: string | undefined;
  };
  url: string;
  heading?: "h2" | "h3";
};

export function BlogCard({
  blog,
  url,
  heading: Heading = "h2",
}: BlogCardProps) {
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
          <Heading className="font-semibold tracking-tight underline-offset-4 group-hover:underline">
            {blog.title}{" "}
            <ArrowUpRight
              aria-hidden="true"
              className="inline size-3.5 text-muted-foreground"
            />
          </Heading>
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
