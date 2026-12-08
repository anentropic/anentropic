# Blog

The blog at [anentropic.com/blog](https://anentropic.com/blog/), built with
[Astro](https://astro.build). The root page of anentropic.com is still the repo's
`README.md`, rendered by GitHub Pages' Jekyll build; `.github/workflows/pages.yml`
builds both and deploys them together.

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
npm run dev      # http://localhost:4321/blog/, drafts included
npm run build    # type check, then build to dist/
```

Pushing to `master` deploys. Pull requests run the same build without deploying.
