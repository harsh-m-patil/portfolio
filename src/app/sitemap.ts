import type { MetadataRoute } from "next";
import { source } from "@/components/writing";
import { site } from "@/data/profile";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/blogs", ...source.getPages().map((post) => post.url)].map(
    (path) => ({ url: new URL(path, site).href }),
  );
}
