# anentropic.com

The whole of [anentropic.com](https://anentropic.com/), built with [Astro](https://astro.build)
and deployed by `.github/workflows/pages.yml`:

- `/` lists the posts, which live at `/blog/<slug>/` (`/blog/` redirects to `/`).
- `/projects/` ("Selected projects") renders the repo's `README.md`, which is also the
  GitHub profile page, so editing the README updates both.
- `/rss.xml` is the feed.

## Writing

Open `blog/posts/` as a vault in Obsidian. Every note in it, in any subfolder except
`attachments/` and `templates/`, is a post. New notes from the **Post** template
(Templates: Insert template) get the properties a post needs:

| Property      | Required | Notes                                              |
| ------------- | -------- | -------------------------------------------------- |
| `title`       | yes      |                                                    |
| `date`        | yes      | `YYYY-MM-DD`; the index is sorted by it            |
| `description` | no       | Shown on the index, in the RSS feed and meta tags  |
| `tags`        | no       | Stored, not shown yet                              |
| `draft`       | no       | `true` keeps the post off the live site            |
| `updated`     | no       | Date of a later revision                           |
| `slug`        | no       | Overrides the URL, which is otherwise the file name slugified (`My Post.md` becomes `/blog/my-post/`) |

Obsidian syntax that works:

- `[[Other post]]`, `[[Other post|label]]` and `[[Other post#Heading]]` link to that post.
  A link to a post that doesn't exist yet renders as plain text.
- `![[image.png]]` embeds an image from anywhere in the vault (pasted images go to
  `attachments/`). `![[image.png|300]]` is accepted, but the width is ignored.
- Ordinary markdown links and images, with relative paths.

Not supported yet: embedding a whole note (`![[Other post]]`), callouts (`> [!note]`)
and Obsidian comments (`%% ... %%`).

Post names must be unique across the vault, since links and URLs use the name, not the folder.

## Preview and build

```sh
cd blog
npm install
npm run dev      # http://localhost:4321/, drafts included
npm run build    # type check, then build to dist/
npm test         # tests of the Obsidian link plugin (node --test)
```

Pushing to `master` deploys. Pull requests run the same tests and build without deploying.

## Look

Dark theme in `src/styles/global.css`, with self-hosted fonts from Fontsource: Space Grotesk
for headings, Inter for text, JetBrains Mono for labels. The page background is the E8 root
system in its Petrie projection, computed by `scripts/e8.py` (needs numpy), which also draws
the favicon:

```sh
python3 scripts/e8.py > public/e8.svg
python3 scripts/e8.py --mark > public/favicon.svg
```
