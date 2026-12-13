// source.config.ts
import {
  defineConfig,
  defineDocs,
  frontmatterSchema
} from "fumadocs-mdx/config";
import { z } from "zod";
var docs = defineDocs({
  docs: {
    schema: frontmatterSchema.extend({
      imageUrl: z.string(),
      published: z.iso.date()
    })
  }
});
var source_config_default = defineConfig({
  lastModifiedTime: "git",
  mdxOptions: {
    rehypeCodeOptions: {
      themes: { light: "github-dark", dark: "github-dark" }
    }
  }
});
export {
  source_config_default as default,
  docs
};
