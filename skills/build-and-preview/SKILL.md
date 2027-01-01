---
name: build-and-preview
description: Rebuild what changed (make travel or make search), validate with make check, then look at the result in a browser or in headless-Chrome screenshots (light and dark, desktop and phone) for the owner's rendered-pages checkpoint. Use at the end of every workflow.
---

# Build and preview

## Inputs

- What changed: `content/travel/`, `content/places/` or `content/living/` (generated pages), or
  hand-written page text, CSS or JS.
- The pages and components to look at, as the calling workflow lists them.

## Steps

1. **Build.**
   - Trip and home content: `make travel`. It writes the web photos (1600 px
     and 640 px thumbnails, metadata stripped), the trip and home pages in both
     languages, the trip list and home cards, the backlog table, the globe's
     detail land when a pin changed (the first time on a machine it downloads
     Natural Earth into `.cache/`), and the search index. Run it **again**: the
     second run must write nothing. Never edit its output by hand; change
     `content/` and rebuild.
   - Page text only: `make search` (`make check` fails when the index is stale).
2. **Validate:** `make check` must pass. On the eight main pages and every
   trip and home page it checks:
   - unbalanced tags and duplicate ids;
   - missing local files (posters, videos and photos included), broken anchors
     (also on other pages) and broken scroll-spy targets;
   - missing `alt` text, a `<video>` without `muted playsinline`, missing head
     metadata;
   - section ids, tabs or trip pages that differ between the two languages;
   - the header navigation (the same four links everywhere, the right current
     page) and language switches that do not open the counterpart page;
   - selected publications on the home page that differ from the publications
     page, and author roles against the LaTeX;
   - privacy: the phone number, `tel:`, `telephone`, salary wording, EXIF/GPS
     in published JPEGs, tracked `inbox/` files, photos under `content/`
     outside an `inbox/`;
   - a stale search index, leftover generated folders, website files outside
     `docs/`, the image logs and `mono` classes, globe detail land against the
     pins, and the documentation links and skill coverage;
   - media budgets (warnings) and the backlog reminder.

   It does **not** check that hand-maintained counts are right
   ([content.md §3](../../guideline/content.md#3-numbers-that-must-be-kept-in-sync-by-hand)).
   CV and publications pages also get `make print`: A4 previews of the home
   and publications pages in both languages, git-ignored; delete them after
   viewing.
3. **Serve:** `make serve` as a background task (`http://127.0.0.1:8000/` and
   `/zh/`, plus `research/`, `publications/`, `life/`, `travel/<slug>/`,
   `places/<key>/`). Stop that task when done, and only that one.
4. **Look** at what the workflow names, in light **and** dark theme, at
   desktop **and** phone width (< 760 px: menu button; < 620 px: stacked
   entries), in both languages, plus the EN ⇄ 中文 switch. Typical things to look at:
   - a trip: the page, the globe (pin, hover preview, visits card, list item)
     and the timeline (photo tile, magnification, tooltip, year chip);
   - a home: the hub page (intro, moments grid, year and theme chips, viewer with ← / →),
     the card in `life/#homes`, the house pin, the legend and the timeline
     band (none for the hometown);
   - CV changes: tabs, search, year filter, "First / corresponding" toggle, print previews;
   - a research card: it animates when scrolled into view; the dialog, Esc and close;
   - a piano tile: thumbnail; plays on click; nothing loads from YouTube
     before the click (network tab).
5. **Headless screenshots** when no browser is at hand (Google Chrome,
   `--headless=new --screenshot=out.png --window-size=W,H`):
   - The minimum viewport is 500 px: narrower windows are cropped, not
     reflowed. Use 500–520 for "phone".
   - Lazy images and `#section` URLs come out blank. Make a temporary copy
     of the page **next to it** (`docs/life/_shot.html`, so relative paths
     work) with `loading="lazy"` changed to `loading="eager"`, take a
     full-height window (for example `1440,6000`) and cut the region out with
     `magick in.png -crop WxH+X+Y +repage out.png`.
   - Dark mode: `--force-dark-mode --blink-settings=preferredColorScheme=0`.
   - Animations: `--force-prefers-reduced-motion` so the globe zoom jumps
     instantly; `--virtual-time-budget=5000` lets scripts settle.
   - Driving the globe: in the temporary copy, add a script that runs on
     `DOMContentLoaded` plus a `setTimeout`, presses `+` once (at 1× the view
     is squeezed and clamped) and **then** dispatches the `travel:focus`
     event for the place. To show a hover preview, dispatch synthetic
     `PointerEvent('pointermove', {pointerType: 'mouse', clientX, clientY})`
     over a grid of points until the tip shows the wanted text.
   - Look at every screenshot yourself before sending it.
   - **Delete every `_shot*` file afterwards**; none may be committed.
6. ⏸ **Rendered-pages checkpoint.** Send the owner the local URLs or the
   screenshots (light/dark, desktop/phone, EN/ZH as relevant), with anything
   that looked wrong.

## Optional: a private preview before approval

For long stories the owner can read the rendered pages while the site's own
files stay as they are:

1. Write the texts in `content/`, then copy the repository into the session's
   scratch folder (`cp -cR` on macOS), with a symlink to `LI-Hao-Resume` beside
   the copy, because `make check` reads the LaTeX there.
2. Run `make travel` and `make check` in the copy. Serve its `docs/` on a free
   port and send the owner the local URLs of both languages.
3. After approval, build in the real repository (step 1). Delete the copy and
   stop that server by its process id, never by name.

The copy holds the originals in `inbox/`: never put it in a shared or synced
folder, and always delete it.

## Done when

- [ ] `make travel` run twice writes nothing (when content changed)
- [ ] `make check` passes; any budget warnings are reported
- [ ] the rendered pages were looked at and shown to the owner
- [ ] no `_shot*` file or print preview is left; the server task is stopped

## Rules applied

- [design.md §4, Breakpoints](../../guideline/design.md#breakpoints) ·
  [§5, Components](../../guideline/design.md#5-components) ·
  [Travel globe](../../guideline/design.md#travel-globe) ·
  [Travel timeline](../../guideline/design.md#travel-timeline) ·
  [§6, Motion](../../guideline/design.md#6-motion) ·
  [§7, Print](../../guideline/design.md#7-print-a4) ·
  [§8, Accessibility](../../guideline/design.md#8-accessibility) ·
  [Media budgets](../../guideline/design.md#media-budgets)
- [privacy.md, Photos, videos and embeds](../../guideline/privacy.md#photos-videos-and-embeds) (YouTube only after a click)
- [AGENTS.md hard rules 4 and 8](../../AGENTS.md#hard-rules)
