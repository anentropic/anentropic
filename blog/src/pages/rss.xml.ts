import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getPosts, postUrl } from "../posts.ts";

export async function GET(context: APIContext) {
  const posts = await getPosts();
  return rss({
    title: "anentropic blog",
    description: "Notes and writing by anentropic.",
    site: context.site ?? "https://anentropic.com",
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.description,
      link: postUrl(post),
    })),
  });
}
