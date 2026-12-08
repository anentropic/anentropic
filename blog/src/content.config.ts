import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { POSTS_DIR, postSlug } from "./plugins/obsidian.ts";

const posts = defineCollection({
  loader: glob({
    base: POSTS_DIR,
    pattern: ["**/*.md", "!templates/**", "!attachments/**"],
    // URL slug from the file name (or a `slug` property), like Obsidian links by name.
    generateId: ({ entry, data }) => postSlug(entry, data.slug),
  }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    description: z.string().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    updated: z.coerce.date().optional(),
    slug: z.string().optional(),
  }),
});

// The repo's README.md: the GitHub profile, and the site's "Selected projects" page.
const profile = defineCollection({
  loader: glob({ base: "..", pattern: "README.md" }),
});

export const collections = { posts, profile };
