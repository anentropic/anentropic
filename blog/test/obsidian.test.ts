import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";
import { postIndex } from "../src/plugins/obsidian.ts";

describe("postIndex", () => {
  const vault = mkdtempSync(join(tmpdir(), "vault-"));
  after(() => rmSync(vault, { recursive: true, force: true }));

  function post(name: string, frontmatter: string): void {
    writeFileSync(join(vault, `${name}.md`), `---\n${frontmatter}\n---\n\nBody.\n`);
  }

  post("Plain", "title: Plain");
  post("Bare", "title: Bare\nslug: bare-slug");
  post("Quoted", `title: Quoted\nslug: "rock'n'roll"`);
  post("Commented", "title: Commented\nslug: kept # not part of the slug");
  post("Folded", "title: Folded\nslug: >-\n  folded-slug");
  post("Nested", "title: Nested\nextra:\n  slug: not-this-one");
  mkdirSync(join(vault, "templates"));
  writeFileSync(join(vault, "templates", "Post.md"), "---\ntitle: Template\n---\n");

  for (const [name, slug] of [
    ["bare", "bare-slug"],
    ["quoted", "rock'n'roll"],
    ["commented", "kept"],
    ["folded", "folded-slug"],
  ]) {
    it(`reads the ${name} slug property as Astro does`, () => {
      assert.equal(postIndex(vault).get(name), slug);
    });
  }

  it("falls back to the file name, ignoring nested slug keys", () => {
    const index = postIndex(vault);
    assert.equal(index.get("plain"), "plain");
    assert.equal(index.get("nested"), "nested");
  });

  it("skips the templates folder", () => {
    assert.equal(postIndex(vault).has("post"), false);
  });
});
