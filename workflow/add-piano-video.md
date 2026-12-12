# Adding a piano video

The Piano section of the life page (`life/index.html`,
`zh/life/index.html`) shows YouTube performances as tiles.
Nothing is loaded from YouTube until a visitor presses play: the tile shows a
self-hosted thumbnail and swaps in a `youtube-nocookie.com` player on click.

## When to use

The owner sends a YouTube link, or says "new piano video / performance".

## What the owner provides

Ask for anything missing before starting.

- [ ] **YouTube link(s)**, public or unlisted (not private).
- [ ] Optional: **piece and movement** if the video title does not make them
      clear, and whether the video is the **featured** one (one at a time).

## What the agent does

1. **Read the video title** with oEmbed (no API key, no cookies):
   `curl -s "https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<ID>&format=json"`.
   Use the plain curl user agent.
2. **Name the piece** in standard form: composer, then work, key, catalogue
   number, movement (e.g. "Haydn · Piano Sonata in C major, Hob. XVI:50",
   "Movement II"). Chinese: 海顿 · C 大调钢琴奏鸣曲，Hob. XVI:50 / 第二乐章.
   Put movements of one work in one `.piano-group`, in movement order.
3. ⏸ **Checkpoint 1: titles and grouping.** Show the EN and ZH labels and where
   each tile goes (new group, existing group, or featured).
4. **Thumbnail:** [web-media](../skills/web-media/SKILL.md) (the
   `hqdefault` image, cropped to 480 × 270 and stripped, saved as
   `docs/assets/media/life/yt-<ID>.jpg`).
5. **Add the tile** on **both** pages:
   [bilingual-page-edit](../skills/bilingual-page-edit/SKILL.md) with the
   [piano tile recipe](editing-recipes.md#piano-tile-yt). Update the group's
   movement count (`3 movements` / `3 个乐章`). A new featured video replaces
   the old one, which moves into its work's group.
6. **Check:** [build-and-preview](../skills/build-and-preview/SKILL.md):
   `make search`, `make check`, then the tile shows the thumbnail, plays in
   place on click, and nothing is requested from YouTube before the click
   (browser network tab).
7. ⏸ **Checkpoint 2: rendered tile.** Send the URL or a screenshot.
8. **Publish** only when the owner asks:
   [commit-and-publish](../skills/commit-and-publish/SKILL.md).

## Done when

- [ ] the owner approved the labels and the rendered tile
- [ ] `make check` passes
- [ ] report sent; commit and push only if the owner asks
