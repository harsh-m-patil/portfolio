import { createMDX } from "fumadocs-mdx/next";
export default createMDX()({
  devIndicators: false,
  turbopack: { root: process.cwd() },
  outputFileTracingRoot: process.cwd(),
  async redirects() {
    return [{ source: "/portfolio", destination: "/", permanent: true }];
  },
});
