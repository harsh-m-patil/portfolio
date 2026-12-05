import { loader } from "fumadocs-core/source";
import { lucideIconsPlugin } from "fumadocs-core/source/lucide-icons";
import { docs } from "@/.source";
import { toValidDate } from "./seo";

export const source = loader({
  baseUrl: "/blogs",
  source: docs.toFumadocsSource(),
  plugins: [lucideIconsPlugin()],
});

export function getPostsByLastModified() {
  return source
    .getPages()
    .map((post) => ({ post, date: toValidDate(post.data.lastModified) }))
    .sort((a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0));
}
