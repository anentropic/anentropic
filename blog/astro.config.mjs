// @ts-check
import { satteri } from "@astrojs/markdown-satteri";
import { defineConfig } from "astro/config";
import { obsidianLinks } from "./src/plugins/obsidian.ts";

export default defineConfig({
  site: "https://anentropic.com",
  trailingSlash: "always",
  // The post list is the home page; /blog/ just points there.
  redirects: { "/blog": "/" },
  markdown: {
    processor: satteri({
      features: { wikilinks: true },
      // Posts live at /blog/<slug>/.
      mdastPlugins: [obsidianLinks({ base: "/blog" })],
    }),
    shikiConfig: { themes: { light: "github-light", dark: "github-dark" } },
  },
});
