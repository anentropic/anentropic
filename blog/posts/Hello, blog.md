---
title: Hello, blog
date: 2026-12-08
description: A sample post that shows what the blog supports. Delete it, or set draft to false to publish it.
tags: [meta]
draft: true
---

This post is a draft, so it shows in `npm run dev` but not on the live site.

## Links

Obsidian-style links to other posts work: [[Writing posts in Obsidian]], or with a label,
[[Writing posts in Obsidian|the how-to]], or to a heading, [[Writing posts in Obsidian#Images]].
A link to a post that doesn't exist yet, like [[Some future post]], renders as plain text.

## Images

Pasted images land in `attachments/` and are embedded like this:

![[Pasted image 20261208160000.png]]

Plain markdown images work too:

![A gradient](attachments/Pasted%20image%2020261208160000.png)

## Code

```python
def hello() -> str:
    return "world"
```
