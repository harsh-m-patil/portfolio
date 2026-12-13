import type { Metadata } from "next";
import { name } from "./profile";

export function pageMetadata({
  title,
  description,
  path,
  image,
  published,
}: {
  title: string;
  description: string;
  path: string;
  image: string;
  published?: string;
}): Metadata {
  const images = [{ url: image, width: 1200, height: 630, alt: title }];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      siteName: name,
      url: path,
      images,
      ...(published
        ? { type: "article", publishedTime: published, authors: [name] }
        : { type: "website" }),
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
