/**
 * Obsidian compatibility for the blog's markdown.
 *
 * Obsidian links notes by name, not by path: `[[Some post]]`, `[[Some post|label]]`,
 * `[[Some post#Heading]]`, and embeds attachments from anywhere in the vault with
 * `![[image.png]]`. This module points those links at the posts' URLs and the images
 * at their files (so Astro can optimise them), and gives the content collection the
 * same name-based ids.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseFrontmatter } from "astro/markdown";
import { slug as githubSlug } from "github-slugger";
import { defineMdastPlugin } from "satteri";

export const POSTS_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "../../posts");

/** Folders in the vault that hold no posts. */
const SKIP_DIRS = new Set([".obsidian", ".trash", "attachments", "templates"]);

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      if (!SKIP_DIRS.has(name) && !name.startsWith(".")) walk(path, out);
    } else {
      out.push(path);
    }
  }
  return out;
}

function walkAll(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name.startsWith(".")) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walkAll(path, out);
    else out.push(path);
  }
  return out;
}

/** The URL slug of a post: its frontmatter `slug`, else its file name slugified. */
export function postSlug(fileName: string, frontmatterSlug?: unknown): string {
  if (typeof frontmatterSlug === "string" && frontmatterSlug.trim()) {
    return frontmatterSlug.trim();
  }
  return githubSlug(basename(fileName, extname(fileName)));
}

/** Post name (as Obsidian links it, case-insensitive) to URL slug. */
export function postIndex(vault: string = POSTS_DIR): Map<string, string> {
  const index = new Map<string, string>();
  for (const path of walk(vault)) {
    if (extname(path) !== ".md") continue;
    const name = basename(path, ".md");
    // Astro's own front matter parser, the one the content collection uses, so a link's
    // slug matches the post's URL (`generateId` in content.config.ts).
    const { frontmatter } = parseFrontmatter(readFileSync(path, "utf8"));
    index.set(name.toLowerCase(), postSlug(name, frontmatter.slug));
  }
  return index;
}

/** Attachment file name to absolute path, anywhere in the vault. */
function attachmentIndex(): Map<string, string> {
  const index = new Map<string, string>();
  for (const path of walkAll(POSTS_DIR)) {
    if (extname(path) === ".md") continue;
    index.set(basename(path).toLowerCase(), path);
  }
  return index;
}

function textOf(node: { value?: string; children?: unknown[] }): string {
  if (typeof node.value === "string") return node.value;
  return (node.children ?? []).map((c) => textOf(c as { value?: string; children?: unknown[] })).join("");
}

/** A link or image target that points off-site or at a page path, which we leave alone. */
const EXTERNAL = /^([a-z][a-z0-9+.-]*:|\/|#)/i;

/**
 * Sätteri mdast plugin (with the `wikilinks` feature on): resolve Obsidian-style
 * targets. Sätteri parses `[[Post name#Heading|label]]` into a link whose url is
 * `Post name#Heading`, and `![[image.png|300]]` into an image whose url is
 * `image.png`; this plugin points them at the post's URL and the attachment's
 * path. Relative markdown links to `other post.md` resolve the same way.
 */
export function obsidianLinks(options: { base: string }) {
  const base = options.base.replace(/\/$/, "");
  return ({ fileURL }: { fileURL: URL | undefined }) => {
    const posts = postIndex();
    const attachments = attachmentIndex();
    const fromDir = fileURL ? dirname(fileURLToPath(fileURL)) : POSTS_DIR;

    return defineMdastPlugin({
      name: "obsidian-links",
      link(node, ctx) {
        if (EXTERNAL.test(node.url)) return;
        const raw = decodeURIComponent(node.url);
        const hash = raw.indexOf("#");
        const target = (hash < 0 ? raw : raw.slice(0, hash)).trim();
        const heading = hash < 0 ? "" : raw.slice(hash + 1);
        const ext = extname(target);
        if (ext && ext !== ".md") return; // a link to a file, not a post
        const slug = posts.get(basename(target, ".md").toLowerCase());
        const label = textOf(node);
        if (slug === undefined) {
          // A note that isn't written yet: keep the words, drop the link.
          ctx.replaceNode(node, { type: "text", value: label });
          return;
        }
        const anchor = heading ? `#${githubSlug(heading)}` : "";
        // Obsidian shows `[[Post#Heading]]` as "Post > Heading".
        const text = label === raw ? raw.replace("#", " › ") : label;
        ctx.replaceNode(node, {
          type: "link",
          url: `${base}/${slug}/${anchor}`,
          title: node.title,
          children: text === label ? node.children : [{ type: "text", value: text }],
        });
      },
      image(node, ctx) {
        if (EXTERNAL.test(node.url)) return;
        const name = basename(decodeURIComponent(node.url));
        const found = attachments.get(name.toLowerCase());
        // A `|300` suffix is an Obsidian image width, not alt text.
        const altIsSize = /^\d+(x\d+)?$/.test(node.alt ?? "");
        if (!found && !altIsSize) return;
        let url = node.url;
        if (found) {
          url = relative(fromDir, found).split("\\").join("/");
          if (!url.startsWith(".")) url = `./${url}`;
          url = encodeURI(url);
        }
        const alt = altIsSize || node.alt === name ? basename(name, extname(name)) : node.alt;
        ctx.replaceNode(node, { type: "image", url, alt, title: node.title });
      },
    });
  };
}
