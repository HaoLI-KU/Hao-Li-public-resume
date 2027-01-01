# Design guideline

These rules describe the current look of the site, which is the approved
baseline. Treat them as constraints: a change that breaks one of them needs
an explicit request from the owner.

All values live in [`docs/assets/css/style.css`](../docs/assets/css/style.css). Every
page (the four pages in each language and the generated trip and home pages)
shares that one stylesheet.

## 1. Principles

- **Quiet academic.** A warm off-white paper background, one teal accent and
  serif headings. No gradients on text, no stock illustrations, no emoji.
- **Content first.** Decoration is limited to the hero's soft radial glow and
  dot grid. Everything else is type, hairlines and cards.
- **Tokens, not one-off values.** Change a CSS custom property in `:root`
  rather than hard-coding a colour or size in a component. When you change a
  light-theme token, update its `[data-theme="dark"]` counterpart in the same
  commit.
- **No new dependencies.** There is no framework, no bundler, no icon font and
  no CSS preprocessor. Icons come from the inline SVG sprite at the top of each
  page.

## 2. Colour tokens

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--bg` | `#f7f6f2` | `#0d1211` | Page background |
| `--bg-soft` | `#f1efe9` | `#111716` | Hover backgrounds, nav hover |
| `--surface` | `#ffffff` | `#141b1a` | Cards, buttons, inputs |
| `--surface-2` | `#fbfaf7` | `#111817` | Secondary surfaces |
| `--ink` | `#16201e` | `#e9ece8` | Primary text, headings |
| `--ink-soft` | `#46514e` | `#b3bcb8` | Body copy, descriptions |
| `--muted` | `#6b7673` | `#8b9692` | Meta text, labels, dates |
| `--line` | `#e2e0d8` | `#25302d` | Hairlines, card borders |
| `--line-strong` | `#cfccc1` | `#35443f` | Button borders, hover borders |
| `--accent` | `#0a6b60` | `#63d2bf` | Links, active nav, own name, primary button |
| `--accent-strong` | `#07504a` | `#8ce3d3` | Hover state of accent |
| `--accent-soft` | `#e4f1ee` | `#122e29` | Accent chip background, hero glow |
| `--accent-ink` | `#06443e` | `#a9ebdf` | Text on `--accent-soft` |
| `--gold` | `#a97b2f` | `#d8ae6a` | Rare highlight only; do not use for text |
| `--series-1` … `--series-6` | teal, gold, indigo, rose, green, violet | lighter versions | Travel timeline only: one colour per place (tile frames and arcs) |
| `--region-europe` / `--region-asia` / `--region-americas` | `--accent` / `--gold` / `#4f63b0` | same / same / `#97a6ea` | Collaboration logo cloud only: region labels |

Rules:

- The accent is a deep teal, close to the LaTeX CV's `MiniGreen`
  (`#007373`). Do not introduce a second accent hue.
- Accent marks interaction (links, active state) and the author's own name
  (`.me`). Do not use it for long passages of text.
- Text on the primary button is `#fff` in light mode and `#06211d` in dark
  mode.
- `theme-color` meta values: `#f7f6f2` (light) and `#0d1211` (dark). `app.js`
  updates them when the theme toggles.

## 3. Typography

| Role | Family token | Stack (first choice) |
| --- | --- | --- |
| Headings, hero name, numbers | `--font-serif` | Source Serif 4 |
| Body and UI | `--font-sans` | Inter |
| Dates, indices, kickers, labels | `--font-mono` | system monospace (SF Mono, Menlo, Consolas) |

The English page loads Inter (400/500/600/700) and Source Serif 4 from Google
Fonts with `display=swap`, and falls back to local fonts offline.

The Chinese page uses the same Latin fonts. CJK glyphs fall through to system
fonts, and no CJK webfont is downloaded (see
[chinese.md](chinese.md#3-fonts)):

- Sans: PingFang SC → Hiragino Sans GB → Microsoft YaHei → Noto Sans CJK SC
- Serif: Songti SC → Noto Serif CJK SC → Source Han Serif SC

### Type scale

| Element | Size | Weight / other |
| --- | --- | --- |
| Body (`body`) | `1rem`, line-height `1.65` (zh `1.75`) | 400 |
| Hero name (`.hero__name`) | `clamp(3rem, 7.5vw, 5.2rem)` | serif 600, line-height .98, tracking −.025em |
| Hero role (`.hero__role`) | `clamp(1.05rem, 2vw, 1.28rem)` | line-height 1.45 |
| Section title (`.section__title`) | `clamp(1.65rem, 3.4vw, 2.2rem)` | serif 600, tracking −.015em |
| Stat value (`.stat__value`) | `clamp(1.7rem, 3.2vw, 2.35rem)` | serif 600 |
| Metric value (`.metric__value`) | `1.6rem` | serif 600 |
| Lead paragraph (`.lead`) | `1.02rem` | max-width 68ch |
| Entry title / card title | `1rem` / `.98rem` | 600 |
| Publication title (`.pub__title`) | `.95rem` | 600 |
| Entry org, card text | `.92rem` / `.87rem` | `--ink-soft` |
| Publication authors / venue | `.85rem` | `--muted` / `--ink-soft` |
| Talk title / meta | `.88rem` / `.79rem` | |
| Nav links | `.875rem` | 500 |
| Sub-head (`.subhead`) | `.74rem` (zh `.82rem`) | 600, uppercase, tracking .12em |
| Eyebrow, kickers, TOC title | `.68–.72rem` | mono, uppercase, tracking .1–.16em |

Rules:

- Keep headings in the serif and everything else in the sans. Use mono only
  for dates, numbering (`[43]`, `01`), kickers and small labels.
- Uppercase and wide letter-spacing apply to Latin labels only. The `:lang(zh)`
  rules switch them off on the Chinese page; keep it that way.
- Use `em` with `font-style: normal` plus the accent colour for the family
  name in the hero (`Hao <em>Li</em>`, `<em>李</em>昊`).

## 4. Layout and spacing

| Token / rule | Value |
| --- | --- |
| `--wrap` (max content width) | `1180px`; side gutter 3rem (2rem under 640px) |
| `--header-h` (sticky header) | `68px` |
| `--radius` / `--radius-lg` | `14px` / `22px`; buttons and icon buttons `10px`; chips are pills |
| Body grid | `210px` TOC column + content, gap `clamp(2rem, 5vw, 4.5rem)` |
| Section padding | `clamp(2.2rem, 4vw, 3.4rem) 0`, 1px `--line` top border |
| Card padding | `1.25rem` |
| Buttons | min-height `44px` (touch target), padding `.7rem 1.15rem` |
| Icon buttons | `38 × 38px` |
| Publication row | `46px` number column + body |

### Breakpoints

| Width | What changes |
| --- | --- |
| ≤ 1060px | Single content column; the table of contents becomes the section rail (ticks on the left edge; hover, focus or tap shows the titles) |
| ≤ 760px | The four page links collapse into the menu button |
| ≤ 900px | Hero becomes one column, portrait hidden, stats become 2 × 2 |
| ≤ 820px | Card, teaching, collaborator and contact grids become one column; research, piano and moment grids drop to 2 columns; the travel globe stacks above its text |
| ≤ 760px | Skill and peer-review grids become one column (and the menu button, above) |
| ≤ 700px | Metrics drop to 2 columns, section notes move under titles |
| ≤ 640px | Narrower page gutters |
| ≤ 620px | Entry date column stacks above the entry |
| ≤ 560px | Research grid becomes one column |
| ≤ 480px | Tighter stat padding; piano and moment grids become one column (composers: three per line from 820px down) |

### Shadows

Three levels only: `--shadow-sm` (resting), `--shadow-md` (hover, menus,
toasts) and `--shadow-lg` (portrait). Cards rise by `3px` on hover.

## 5. Components

### Pages and navigation

- **Header:** brand (links home), then `nav.site-nav` with the four pages:
  Home · Research · Publications · Life (首页 · 研究 · 成果 · 生活). The
  current page has `aria-current="page"` (accent colour and underline); trip
  and home pages mark Life. Then the search button (`#searchBtn`, opens
  the site search), the language switch (to the same page in the other
  language), the theme toggle and, on home and publications only, the
  print button. Same links in the same order on every page (`make check`).
- **Sidebar:** `aside.toc` lists the numbered sections of the current page
  only, with scroll-spy; below 1060px it becomes the section rail.
- **Home** opens with the full hero (portrait, stats). The research,
  publications and life pages open with a page head, `header.hero.hero--page`:
  the hero's backdrop with an eyebrow (the old section note), the page title
  as `h1.hero__name` (smaller) and an optional lead; no portrait or stats.
- **Short list → full page:** 05 Selected publications ends with
  `p.more-link > a.btn` to the publications page (hidden in print).

### Component classes

Use the existing component that fits; do not invent a new class for content
that one of these can hold. See
[workflow/editing-recipes.md](../workflow/editing-recipes.md) for copy-paste
markup.

| Component | Class | Used for |
| --- | --- | --- |
| Section | `section.section#id` + `.section__head`, `.section__index`, `.section__title`, `.section__note` | Each numbered block of a page (home 01–11, research 01–05, publications 01–02, life 01–03) |
| Sub-head | `h3.subhead` | Sub-sections inside a section |
| Entry | `.entry-list > article.entry` (`.entry__when`, `.entry__title`, `.entry__org`, `.entry__desc`, `ul.bullets`; optional `span.entry__logo > img` and `data-org`) | Positions, education, contributor grants, supervision, memberships |
| Card | `.card-grid--2/3 > article.card` (`.card__kicker`, `.card__title`, `.card__text`, `.card__amount`, `.card__foot`; `.card--media` + `a.card__media > img` for a 16:9 lead photo) | Profile highlights, PI grants, awards, philosophy notes |
| Publication | `ul.pub-list > li.pub` (`.pub__num`, `.pub__title`, `.pub__badge`, `.pub__authors`, `.pub__venue`, `.pub__note`, `.pub__links`) | Journal, under review, books, invited talks, conference papers |
| Talk | `.talk-year[data-group] > ul > li.talk` | Oral presentations, grouped by year |
| Teaching | `article.teach-card > ul.teach-list` | Courses |
| Skill | `.skill-grid > article.skill` | Scientific skills, with an icon from the sprite |
| Collaborator | `.collab-grid > article.collab[data-org]` (`.collab__avatar`: initials `<span>` or a 38px round `<img>` portrait) | International collaborations |
| Logo cloud | `div.network[data-orgs][data-logos]` (`.has-network` set by `network.js`; inside: `.network__cloud > button.nw-logo` (`.nw-logo__art` with the `img`, `.nw-logo__label`), `.network__region`, `.network__hint`, `.network__card`) | Collaboration logo cloud above the collaborator cards |
| Chip | `.tag-row > span.chip` (`.chip--accent` for the first or key item) | Keywords, toolbox |
| Stats / metrics | `.stats > .stat[data-count]`, `.metrics > .metric` | Hero counters, bibliometrics |
| Journal grid | `ul.journal-grid[data-covers] > li[data-journal or data-tile]` + `span.count`; `app.js` adds `.journal-grid--covers` and `span.journal__cover` on wide screens | Peer-review counts and cover wall |
| Contact | `.contact-card`, `.contact-list` | Contact section |
| Research theme | `section.section` (`h2` theme title, `.research-theme__lead`, `.project-grid`) | A research line on the research page |
| Project card | `article.project` (`button.project__media[data-video]`, `.project__count`, `.project__meta`, `.project__title`, `.project__text`, `.project__links`, `template.project__more`) | One research project; 16:10 media box, `object-fit: contain` on `--surface-2` |
| Site search | `#searchBtn` in the header; `dialog.search-dialog` built by `search.js` (`__bar`, `__input`, `__results`, `__group-title`, `a.search-hit` with `__title`, `__context`, `__snippet` and `<mark>`, `__hint`) | One box for every page: index `assets/data/search.<lang>.json`, fetched on first open; `/` or Ctrl/⌘ K; groups ordered by best hit; full width below 600px; hidden in print |
| Media dialog | `dialog.media-dialog#mediaDialog` (`.media-grid`, `.media-dialog__text`, `.media-dialog__sub` for `###` chapters in a moment, `.media-dialog__meta`; `--photo` modifier) | Project media and trip photos; one per page, filled by `app.js` |
| Piano | `.section__sub`, `.piano-channel`, `ul.composer-row > li > a.composer` (`.composer--soon`, `__name`, `__count`), `.piano-panel#piano-<key>`, `.piano-grid > figure.piano-item > a.yt[data-yt]` (`.yt__play`) | Six marker drawings (white in the dark theme) on a transparent card: solid `--ink` outline with videos, heavier when open, pale and dashed while "Coming soon". They open a panel of 16:9 YouTube tiles; generated |
| Travel | `.travel` (`.has-globe` set by `globe.js`), `.globe > .globe__stage > canvas`, `.globe__zoom`, `.globe__tip`, `.globe__legend` (added by `globe.js`), `.globe__card` (`--list`, `--visits`, `.globe__card-list`), `p.lead.travel__intro` (the intro, across the full width above the globe), `ul.trip-list > li.trip-place > a.trip-list__item` (+ `ul.trip-list__visits` for repeat visits; beside the globe the list fills a narrower column exactly as tall as the globe and scrolls; stacked on narrow screens it scrolls in a 24rem box; in full without JavaScript and in print), `.timeline` (added by `timeline.js`) | Globe, trip list and timeline in `#travel` on the life page |
| Homes | `ul.home-list > li > a.home-card` (`.home-card__cover`, `__place`, `__years`, `__tagline`, `__moments`; `data-hometown` on the hometown) | Home cards in `#homes` on the life page |
| Trip / home page | `.trip-main`, `.trip-back`, `.trip-head` (`.trip-kicker`, `.trip-title`, `.trip-teaser`, `.trip-event` with `.trip-event__kind`: the mono kind label, the linked event name ↗ and the contribution, only with a trip.json `event`; `.trip-pending`: the muted mono "Story to follow" / "文字待补" label of a photo-only page, also on a pending moment card), `.trip-cover`, `article.story`, `.photo-grid` (`--single`), `nav.trip-related` (`.trip-related__list` chips, `.trip-related__home`) | Generated `travel/<slug>/` and `places/<key>/` pages; 760px reading column, 1000px cover |
| Moments | `section.moments` (`.moments__head`, `.moments__title`, `.moments__count`, `.moments__chips > button.moments__chip[aria-pressed]` added by `app.js`), `.moment-group` (`h3.moment-group__title`, `.moment-group__count`, `button.moment-group__more`, `.is-folded`) `> ul.moment-grid > li.moment#m-<date>[data-year][data-themes] > button.moment__card` (`img` or `.moment__tile`, `.moment__body`, `.moment__date`, `.moment__title`, `.moment__text`) + `template.moment__more` | Moments grid on a home page, 1000px wide; the card opens `#mediaDialog` |

### Travel globe

`assets/js/globe.js` draws an orthographic globe on a `<canvas>`, without a
library:

- **Look:** a soft sphere (`--surface` → `--surface-2`) with an accent rim and
  halo, a faint 30° graticule in `--muted`, land as dots in `--accent` whose
  size and opacity grow towards the viewer, and teal teardrop pins with a white
  (dark theme: near-black) ring and a pulsing halo. Colours are read from the
  CSS tokens and re-read when the theme toggles; do not hard-code new colours.
- **Size:** the globe takes the wider column (about 1.65 : 1 with the trip
  list), up to 560px.
- **Land:** five dot layers built by `make globe` from Natural Earth (public
  domain). `globe-land.json` (1:110m, 1.5° apart, 5,288 dots, 3 KB) loads with
  the page; `globe-land-mid.json` (1:50m, 0.5°, 14 KB) and
  `globe-land-fine.json` (1:50m, 0.2°, 46 KB) load only when the visitor zooms
  in, and take over from 2× and 5×. Two detail layers cover only boxes around
  the pins (every trip and home): `globe-land-local.json` (1:10m, 0.04°,
  ±8° boxes, 53 KB) from 14× and `globe-land-street.json` (1:10m, 0.015°,
  ±2.5° boxes, 57 KB) from 40×. A detail layer is drawn only where its boxes
  cover the whole view; elsewhere the fine layer stays. `make travel`
  rebuilds them when a pin is added, moved or removed (`build_globe.py
  --detail`), and `make check` fails if they do not match the pins. Dot size follows the on-screen spacing so
  the dotted look holds at every zoom.
- **Zoom:** 1× to 100× (a view about 100–150 km across) with the + / − buttons (bottom-right of the stage; a
  globe button returns to the whole globe), a double-click or double-tap on
  the globe, a two-finger pinch, Ctrl/⌘ + wheel (trackpad pinch) and the
  + / − / 0 keys. A plain mouse wheel always scrolls the page. Zoomed in, the
  view is a round lens: the rim and halo fade out, a one-finger drag pans
  (`touch-action: none`), and the idle spin stops.
- **One pin per place:** visits to the same place share one teardrop pin with
  a small white bubble showing the number of visits; its card lists the visits
  (date, two-line teaser), newest first. A **home** is a round gold marker with
  a house, on a short stem; its card shows cover, years (or "Hometown" /
  "故乡"), teaser, "Read more →" and the trips to that city. With the first home a legend
  "● Home · ● Trip" appears under the hint. Hovering a pin with a mouse shows
  a photo preview (`.globe__tip`, a light card: the cover and the place name,
  no date; repeat visits add "2 visits", homes a gold "Home" / "Hometown"),
  above the pin or below it near the top edge; a cluster shows "3 places".
- **Clusters:** pins closer than 28px on screen merge into a round accent badge
  with the number of places. Clicking a badge zooms in just far enough for it to
  split (towns 15–20 km apart, such as Odense, Kerteminde and Fyns Hoved,
  split at about 60×). Pins that stay together even at 100× (the same city)
  fan out on a small ring around their centre, each with a thin `--muted`
  line and a dot at its true point, and open their own cards.
- **Behaviour:** slow idle spin (≈ 4°/s, whole globe only), drag with inertia,
  arrow keys when focused, and a pause while dragging, while a card is open,
  off-screen or in a background tab. Clicking a pin opens the preview card
  (cover, dates, place, teaser, "Read the story →"); Esc or a click outside
  closes it. Pointing at or focusing a trip-list item turns the globe to its
  pin (and highlights its cluster).
- **Fallback:** without JavaScript the globe is hidden (`.globe` shows only
  under `.has-globe`) and the trip list carries the section.

### Homes, moments and repeat visits

- **The art of everyday life** (life section 03): a short lead and the same
  cards as the homes, without years: cover, title, tagline, number of notes in
  gold. They carry no `data-*` attributes, which the globe and the timeline read
  from home cards. A topic page (`living/<key>/`) is a home page with "Notes" /
  "笔记" (`data-unit="note"`) grouped by year, and links to the other topics.
- **Places I've called home** (life section 02): a lead sentence and a grid
  of cards (`auto-fill, minmax(220px, 1fr)`, gap 1rem): 16:9 cover, place,
  years in mono (or "Hometown"), the city's tagline, and the number of moments in gold;
  gold top border, gold border on hover. Until the first home exists
  (`content/places/`), `make travel` hides the section and its sidebar link
  and numbers Travel 03; the section rail and scroll-spy skip hidden sections.
- **Moments grid** (home pages, after the intro): heading "Moments" /
  "生活点滴" with a mono count on the right, then up to two rows of filter chips
  (pill buttons like the timeline's, hidden in print): years ("All years"
  first; only with more than one year) and themes ("All themes" first; from six
  moments, `THEMES_FROM` in `build_travel.py`). Year and theme apply together; a
  chip that would leave nothing is disabled.
- **Period headings:** the cards stand in groups, newest first, each under a
  serif heading with a mono count and a hairline: a year for a home with
  `from` / `to`, a month (one visit) for a hometown; none when the page has a
  single moment. An older group with five or more moments starts folded
  to three ("Show all N"); a filter opens it. Time is the main order and themes only
  filter. Without JavaScript everything is shown.
- **Moment cards:** 3 columns (2 at ≤ 820px, 1 at ≤ 480px). A card is a
  button: 4:3 thumbnail (a plain tinted tile when the moment has no photo),
  mono date, title, first paragraph clamped to two lines; it lifts slightly on
  hover. Without JavaScript the cards still show all of that.
- **Moment viewer:** the media dialog with the title, the date in mono, every
  paragraph (quotes as `blockquote`), then the photos in a `.media-grid` with
  captions. ← / → step through the visible (filtered) moments; the URL hash
  follows (`#m-<date>`) and is cleared on close.
- **Repeat visits:** the list item shows the latest visit's cover, the place,
  "N visits · 2023–2025"; below it, one mono date chip per visit, aligned with
  the text column.
- **Story links** (references to official pages) are accent-coloured with a
  light underline (`.story a`) and open in a new tab.
- **Trip and home pages** end with a `nav.trip-related` block above the
  footer: "Other visits to …" (date chips), "More about …, where I lived →"
  for a trip to a home city ("More about …, my hometown" for Shanghai), or
  "Visits to …" on a home page.

### Travel timeline

`assets/js/timeline.js` adds a full-width strip under the globe and the trip
list, without a library:

- **Look:** a `--surface` card with `--radius`. Top row: year chips
  ("All years", then newest year first; the pressed chip in accent-soft) and
  the + / − zoom buttons. Below, the viewport (about 110px, 136px once a home
  exists; a little less on phones): home bands in a gold tint with the city
  name (kept in view while the band runs past the left edge), the trips as
  rounded photo tiles standing on the axis (the trip's cover thumbnail,
  26px, 22px ≤ 620px, radius 24%, a 1.5px frame in the place's `--series-*`
  colour; a plain tile in that colour when there is no cover), faint arcs
  joining the tops of tiles of the same place, and the axis with a tick per
  year (labels every year, every second year when narrow; month ticks and
  initials when zoomed in). Tiles closer than a tile's width (the same month,
  a far zoom) sit side by side, centred on their dates. A small hint sits
  bottom-right (hidden on touch screens and ≤ 620px).
- **Dock magnification:** as the pointer moves over the strip, each tile
  grows upward from the axis to `1 + (S − 1)·cos²(π/2 · d/R)` (S = 2.3,
  R = 120px, 90px ≤ 620px; d = distance to the pointer), and neighbours move
  aside only as far as needed to keep a 4px gap (order kept). Transforms only,
  one `requestAnimationFrame` per change; the strip eases back when the
  pointer leaves. Keyboard focus magnifies the focused tile; a pin hovered on
  the globe magnifies that place's latest tile. On touch screens the first
  tap magnifies a tile and shows its tooltip, the second opens it.
- **Interaction:** drag or swipe to scroll; Ctrl/⌘ + wheel, pinch or + / −
  zoom between the whole range and about 18 months; a sideways trackpad swipe
  scrolls; a plain wheel scrolls the page. Hover or focus a tile: tooltip
  (place, dates, teaser) and the globe turns to that pin. Hovering a globe pin
  highlights that place's tiles and arc and dims the rest. Arrow keys move
  between tiles; Enter or a click opens the trip page. A year chip zooms to
  that year and filters the trip list and the tiles to it; "All years" resets.
- **Fallback:** without JavaScript the strip is absent. Hidden in print.
  Reduced motion: the magnification follows the pointer without easing; no
  scrolling animation.

### Collaboration logo cloud

`assets/js/network.js` draws a cloud of organisation logos above the
collaborator cards in home section 10, as plain HTML buttons without a library:

- **Data:** the page is the source. Every element with `data-org="<id>"`
  (Professional experience and Education entries, collaborator cards,
  industrial project cards) adds a line to that organisation's card and one
  unit of weight, which sets the logo's size. Names, short labels, region,
  type, logo, website and the `mono` flag come from `assets/data/orgs.json`.
  An `id` must exist there (`make check`). The confidential industrial partner
  has no `data-org` and no entry.
- **Look:** each logo in its own shape and official colours, with no frame,
  disc or line, and its short name in small muted type below. A logo's area
  grows with its weight; wide wordmarks are capped at 1.75× the height of a
  square logo of the same weight. Organisations without a logo file show
  their name as a bold wordmark. Faint region labels in small capitals sit
  above each cluster, coloured with the `--region-*` tokens. The hint
  "Hover or tap a logo for details" sits bottom-left. Box: 460px tall (480px
  ≤ 620px), `--radius-lg`, soft accent glow on `--surface-2`.
- **Layout:** three loose clusters (Europe left, Asia right, the Americas
  bottom centre; on phones Europe and the Americas on top, Asia below), the
  heaviest logo in the middle of each, then a fixed-seed relaxation that keeps
  every logo and label clear. It starts large and shrinks until nothing
  overlaps, so the cloud fills the box. Rebuilt after a real width change.
- **Floating:** each logo drifts on a slow ellipse (2.5–6px, 7–14s, its own
  phase), only while the box is on screen. The drift pauses while the pointer
  is over the box, so a logo never moves away from the cursor. Reduced motion:
  no drift and no card fade.
- **Interaction:** hover or focus a logo: it grows to 1.12×, the others fade,
  and a card opens beside it (region · type, full name, the facts grouped by
  kind with dates, and "Visit website →"). Click or tap pins the card, so
  touch screens can reach the link; click again, Esc, the × button or a click
  outside closes it. Tab moves between logos.
- **Dark theme:** one-colour logos (`"mono": true`) are shown white; the
  others keep their colours with a soft light glow (the same rule as the entry
  logos, below).
- **Fallback:** built when the section comes within 400px of the viewport.
  Without JavaScript (or if `orgs.json` fails to load) the box stays hidden
  and the cards carry the section. Hidden in print.

### Logos, award photos and journal covers

- **Institution logos** (Professional experience and Education entries): the
  official logo itself, a transparent PNG in its own colours, with no tile,
  border or filter, floated right in `.entry__body` and fitted into a
  96 × 40px box (`object-fit: contain`, right-aligned). Always in colour. In
  the dark theme, one-colour logos (`class="logo--mono"`, matching
  `"mono": true` in `orgs.json`) turn white
  (`filter: brightness(0) invert(1)`); multicolour logos get a soft light glow
  (`drop-shadow`). `alt=""`: the organisation is named in the text.
- **Award photos:** only awards with a news page. The news article's own lead
  image, 16:9, bleeds to the card edges on top of `.card--media`. It links to
  the news (out of the tab order; the "SDU news" button is the accessible link)
  and zooms slightly on hover.
- **Journal cover wall** (Peer review, `screen` ≥ 821px): `app.js` turns the
  text list into a grid of 3:4 covers (`minmax(96px, 1fr)`), each with the
  abbreviation below and the review count as a "×N" pill. Venues without a
  printed cover (online journals, conferences) show their official logo on a
  white 3:4 card (`data-cover-kind="logo"`). Only while no official image
  exists at all, a designed tile: abbreviation in the serif face, publisher
  in small capitals, accent top border on an accent-soft gradient. Covers are
  inserted only once the wide layout applies, so narrow screens and print
  keep the plain two-column list and never download them.

### Media budgets

| Folder | Budget | Notes |
| --- | --- | --- |
| `assets/media/research/` | 15 MB | H.264 MP4, ≤ 960px, CRF 26; posters and stills ≤ 1200px, q82 |
| `assets/media/life/` | 1 MB | 480 × 270 thumbnails, q80 |
| `assets/media/collaborators/` | 400 KB | 160 × 160 portraits, q82 |
| `assets/media/logos/` | 600 KB | Transparent PNG, longest side 256px, metadata stripped |
| `assets/media/journals/` | 1.5 MB | 240 × 320 covers, q82; venue logos as transparent PNG, longest side 400px |
| `assets/media/awards/` | 600 KB | 800 × 450, q80 |
| `assets/media/travel/<slug>/` | 10 MB per trip | 1600px q82 + 640px q80 thumbnails |
| `assets/media/living/<key>/` | 40 MB per topic (`make check` warns) | same as homes |
| `assets/media/places/<key>/` | 40 MB per home, intro and moments together, clips included (`make check` warns) | same sizes as trips; clips ≤ 60 s, 960 px, about 1–3 MB each |
| `assets/data/globe-land*.json` | 250 KB in all (now 172 KB) | Coarse layer loads with the page; mid and fine on zoom; local and street (detail around the pins) only on deep zoom |

`make check` warns when a budget is exceeded.

The social-sharing card `assets/img/og-card.png` (1200 × 630) is rendered from
`tools/og-card.html` with `make og-card`. It mirrors the hero: same tokens,
fonts and portrait. It deliberately has no metrics or dates, so it only needs
re-rendering when the name, role, affiliation or portrait changes.

## 6. Motion

- Use the shared `--ease` curve (`cubic-bezier(.22, .61, .36, 1)`) and keep
  durations between .2s and .7s.
- The active publication panel fades in (`@keyframes fade-in`). Hero counters
  count up once on first view.
- Honour `prefers-reduced-motion`: animations and smooth scrolling are already
  switched off by the reduced-motion block. Any new animation must be covered
  by it.
- Media motion is opt-in by visibility: research animations load and loop
  only while their card is on screen, and stop when it leaves. Under reduced
  motion they never autoplay (posters only; dialog videos get controls), the
  globe neither spins nor pulses, and turning or zooming it jumps instead of
  easing.
- Nothing moves before the visitor scrolls to it; no autoplaying sound
  anywhere (all videos are `muted`, YouTube starts only on click).

## 7. Print (A4)

The `@media print` block turns the home and publications pages into a clean
paper CV:

- white background, black ink, accent kept for links
- `9.2pt` body text, `14mm × 15mm` margins
- header, TOC, toolbar, buttons and portrait hidden
- every publication panel expanded
- the hero counters show their final values

The research and life pages are web-only (`make print` skips them); the
media dialog and the "All publications" link are hidden in print. Trip pages
print as text plus photos (three per row).

Check `make print` after layout changes. The print-only contact line
(`.print-contact`) must follow the privacy rules (no phone number).

## 8. Accessibility

- Keep the skip link, one `h1` per page (the hero name or the page title), the
  semantic heading order (h1 → h2 per section → h3/h4)
  and `aria-labelledby` on every section.
- Publication tabs follow the ARIA tabs pattern: arrow keys, Home and End.
  Keep the `role`, `aria-selected` and `aria-controls` attributes in step when
  adding a tab.
- Every `<img>` has an `alt` (`make check` enforces this). Decorative SVGs get
  `aria-hidden="true"`. Posters inside a labelled button use `alt=""`.
- Media controls are real buttons or links: project cards are `<button
  aria-haspopup="dialog">`, piano tiles are links to YouTube, trip photos are
  links to the full image. The native `<dialog>` traps focus and returns it on
  close.
- The globe canvas has `role="img"` and a label pointing to the trip list,
  which is the accessible way to reach every trip.
- Visible focus uses a 2px accent outline. Do not remove `:focus-visible`
  styles.
- External links: `target="_blank" rel="noopener"`.
