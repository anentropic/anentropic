// @ts-check
import { satteri } from "@astrojs/markdown-satteri";
import { defineConfig } from "astro/config";
import { obsidianLinks } from "./src/plugins/obsidian.ts";

const base = "/blog";

export default defineConfig({
  site: "https://anentropic.com",
  base,
  trailingSlash: "always",
  markdown: {
    processor: satteri({
      features: { wikilinks: true },
      mdastPlugins: [obsidianLinks({ base })],
    }),
    shikiConfig: { themes: { light: "github-light", dark: "github-dark" } },
  },
});
