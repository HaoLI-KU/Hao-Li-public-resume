# Adding a piano video

Section 01 of the life page, *Between Black and White* / 黑白之间, shows a row of
composer drawings. A click opens that composer's pieces underneath. Everything
comes from one file, `content/piano/pieces.json`; `make travel` writes the
block on both life pages. Nothing is loaded from YouTube until a visitor
presses play: a tile shows a self-hosted thumbnail and swaps in a
`youtube-nocookie.com` player on click.

## When to use

The owner sends a YouTube link, or says "new piano video / performance".

## What the owner provides

Ask for anything missing before starting.

- [ ] **YouTube link(s)**, public or unlisted (not private).
- [ ] Optional: **composer, piece and movement** if the video title does not
      make them clear.

## What the agent does

1. **Read the video title** with oEmbed (no API key, no cookies):
   `curl -s "https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<ID>&format=json"`.
   Use the plain curl user agent.
2. **Name the piece** in standard form: work, key, catalogue number, and the
   movement if it has its own video (e.g. "Piano Sonata in C major,
   Hob. XVI:50", movement 2). Chinese: C 大调钢琴奏鸣曲，Hob. XVI:50.
   Never guess a Chinese title; ask the owner.
3. ⏸ **Checkpoint 1: titles and place.** Show the EN and ZH titles and under
   which composer they go. A composer marked "Coming soon" opens by itself with
   its first piece.
4. **Thumbnail:** [web-media](../skills/web-media/SKILL.md) (the
   `hqdefault` image, cropped to 480 × 270 and stripped, saved as
   `docs/assets/media/life/yt-<ID>.jpg`).
5. **Add the entry** to `content/piano/pieces.json`
   ([schema](editing-recipes.md#piano-piecesjson)). Composers stand in order of
   birth, the Chinese pieces last. **A new composer** also needs a drawing in
   the same marker style, `docs/assets/img/composers/<key>.svg`, drawn over a
   public-domain portrait: show it to the owner first and log it in
   [content/images/sources.md](../content/images/sources.md). The row is laid
   out for six (three per line on a phone).
6. **Build and check:** [build-and-preview](../skills/build-and-preview/SKILL.md):
   `make travel`, `make check`, then the composer opens, the tile plays in
   place on click, and nothing is requested from YouTube before the click
   (browser network tab).
7. ⏸ **Checkpoint 2: rendered tile.** Send the URL (`life/#piano-<key>`) or a
   screenshot.
8. **Publish** only when the owner asks:
   [commit-and-publish](../skills/commit-and-publish/SKILL.md).

## Done when

- [ ] the owner approved the titles and the rendered tile
- [ ] `make check` passes
- [ ] report sent; commit and push only if the owner asks
