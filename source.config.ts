import {
  defineConfig,
  defineDocs,
  frontmatterSchema,
} from "fumadocs-mdx/config";
import { z } from "zod";
export const docs = defineDocs({
  docs: {
    schema: frontmatterSchema.extend({
      imageUrl: z.string(),
      published: z.iso.date(),
    }),
  },
});
export default defineConfig({
  lastModifiedTime: "git",
  mdxOptions: {
    rehypeCodeOptions: {
      themes: { light: "github-dark", dark: "github-dark" },
    },
  },
});
