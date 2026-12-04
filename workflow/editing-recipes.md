# Editing recipes

Copy-paste markup for the common edits. Every recipe applies to both pages:
add the entry to `index.html`, then add the same entry to `zh/index.html` with
Chinese wording (see [guideline/chinese.md](../guideline/chinese.md)).

## How a page is organised

Both pages have the same skeleton, top to bottom:

1. `<head>`: title, description, canonical and `hreflang` links, Open Graph and
   Twitter tags, fonts, CSS, the theme bootstrap script and JSON-LD.
2. **Icon sprite**: a hidden `<svg>` of `<symbol id="i-…">` icons. Use one with
   `<svg aria-hidden="true"><use href="#i-mail"></use></svg>`.
3. **Header**: brand, main nav (`.site-nav`), language switch, theme toggle,
   print button, mobile menu button.
4. **Hero** (`.hero`): name, role, bio, meta line, call-to-action buttons,
   portrait, four `.stat` counters.
5. **Body** (`.body-grid`):
   - `aside.toc`: the "On this page" list and the PDF card
   - `div.content`: **11 `<section>` blocks**, each preceded by a comment such
     as `<!-- ========== 05 PUBLICATIONS ========== -->`
6. Footer, back-to-top button, toast and `app.js`.

| # | id | Title (EN / 中文) |
| --- | --- | --- |
| 01 | `profile` | Profile / 个人简介 |
| 02 | `experience` | Professional Experience / 学术经历 |
| 03 | `education` | Education / 教育背景 |
| 04 | `funding` | Funding & Grants / 基金项目 |
| 05 | `publications` | Publications / 发表情况 |
| 06 | `teaching` | Teaching & Supervision / 教学与指导 |
| 07 | `awards` | Awards & Honours / 获奖情况 |
| 08 | `skills` | Scientific Skills / 科研能力 |
| 09 | `service` | Academic Service / 学术兼职 |
| 10 | `collaborations` | International Collaborations / 国际合作 |
| 11 | `contact` | Contact / 联系方式 |

Jump to a block by searching for `id="publications"` and similar.

## Text basics

- The files are UTF-8: dashes, quotes and Chinese characters can be typed
  directly.
- Escape `&` as `&amp;` and `<` as `&lt;`, including inside URLs
  (`?a=1&amp;b=2`).
- External links always get `target="_blank" rel="noopener"`.
- Images go in `assets/img/`. Reference them as `assets/img/x.jpg` from
  `index.html` and `../assets/img/x.jpg` from `zh/index.html`, always with an
  `alt`.

## Position, stay, education or contributor grant (`.entry`)

Inside the right `.entry-list`, newest first:

```html
<article class="entry">
  <div class="entry__when">2026/10 – now</div>
  <div class="entry__body">
    <h4 class="entry__title">Position title</h4>
    <p class="entry__org">
      Department, University, Country —
      Host: <a href="https://example.org" target="_blank" rel="noopener">Name</a>
    </p>
    <p class="entry__desc">Optional one-line description.</p>
  </div>
</article>
```

The Chinese page uses `2026/10 – 至今` and `合作导师：`.

## Journal article (`.pub`)

Put it at the **top** of `<ul class="pub-list">` inside `#panel-journal`:

```html
<li class="pub" data-year="2026" data-first="1" data-role="first">
  <span class="pub__num" aria-hidden="true">[44]</span>
  <div class="pub__body">
    <h4 class="pub__title">
      Article title
      <span class="pub__badge">First author</span>
    </h4>
    <p class="pub__authors"><span class="me">Li, H.</span>, Zhang, H., Nishiwaki, S.</p>
    <p class="pub__venue"><em>Journal Name</em>, 12(3), 123–145 (2026).</p>
    <div class="pub__links">
      <a href="https://doi.org/10.xxxx/xxxxx" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-external"></use></svg>doi:10.xxxx/xxxxx</a>
    </div>
  </div>
</li>
```

- `data-year` feeds the year filter automatically.
- `data-first="1"` for first **or** corresponding authorship (with a matching
  badge `First author` or `Corresponding`); otherwise `data-first="0"`, no
  `data-role` and no badge.
- On `zh/index.html` the entry is identical except for the badge text
  (`第一作者`, `通讯作者`).

Then update the counts listed in
[guideline/content.md §3](../guideline/content.md#3-numbers-that-must-be-kept-in-sync-by-hand):
the tab count, the panel title, `#pubCount`, the hero `.stat` (attribute and
text), the metrics, and the first-author sentence if it changed.

## Preprint, book, invited talk, conference paper

Same structure as a journal article, in the matching panel:

| Type | Panel | Notes |
| --- | --- | --- |
| Under review / submitted | `#panel-review` | Badge `Under review` / `在审` |
| Book contribution | `#panel-books` | No `data-year` needed; contribution in `<p class="pub__note"><strong>Contribution:</strong> …</p>` (zh: `贡献：`) |
| Invited talk | `#panel-invited` | `data-year`, no `data-first` |
| Conference paper | `#panel-conference` | Supports `data-first` |

When a preprint is published, move it from `#panel-review` to the top of
`#panel-journal` with its new journal number, and fix both tab counts.

## Oral presentation (`.talk`)

Inside `#panel-talks`, find the `.talk-year` block for its year (or copy a
whole `<div class="talk-year" data-group="2027">…</div>` for a new year):

```html
<li class="talk" data-year="2026">
  <span class="talk__num" aria-hidden="true">[52]</span>
  <div>
    <p class="talk__title">Talk title</p>
    <p class="talk__meta"><span class="me">Li, H.</span>, Alexandersen, J. — <em>Conference</em>, City, Country, 1–4 September 2026.</p>
    <p class="talk__links"><a href="https://example.org" target="_blank" rel="noopener">YouTube</a></p>
  </div>
</li>
```

Update the year label (`2026 · 6 talks` / `2026 · 6 次`), the Talks tab
count and the panel title.

## Award or PI grant (`.card`)

```html
<article class="card">
  <span class="card__kicker">[5] · 2027</span>
  <h3 class="card__title">Award name</h3>
  <p class="card__text">Awarding body, for “Paper title.”</p>
  <div class="card__foot">
    <a class="link-btn" href="https://example.org" target="_blank" rel="noopener">News</a>
  </div>
</article>
```

Grant cards add `<p class="card__amount">€100,000</p>` before `.card__foot`;
the kicker is `YYYY/MM – YYYY/MM · Funder`. Never show salary amounts
([privacy](../guideline/privacy.md)).

## Collaborator (`.collab`)

Keep the list alphabetical by family name:

```html
<article class="collab">
  <span class="collab__avatar" aria-hidden="true">XY</span>
  <div>
    <h3 class="collab__name"><a href="https://example.org" target="_blank" rel="noopener">Given Family</a></h3>
    <p class="collab__role">Professor, University</p>
    <p class="collab__text">Topic. Nature of the collaboration — N joint publications.</p>
  </div>
</article>
```

## Course (`.teach-list`)

```html
<li>
  <a href="https://odin.sdu.dk/…" target="_blank" rel="noopener">Course name</a>
  <span class="level">Graduate</span>
</li>
```

Levels: `Undergraduate` / `Graduate` (zh: `本科` / `研究生`). No evaluation
scores.

## Supervision

Student names are not published. Use the level and team size:

```html
<article class="entry">
  <div class="entry__when">2026 – 2027</div>
  <div class="entry__body">
    <h4 class="entry__title">M.Sc. project (2 students)</h4>
    <p class="entry__org">University of Southern Denmark</p>
    <p class="entry__desc">“Project title from the LaTeX.”</p>
  </div>
</article>
```

## Bibliometrics

When the LaTeX "Publication Overview" changes, update on **both** pages:

- the hero `.stat` values (`data-count="1643"` **and** the text `1,643`; the
  citations stat also has `data-format="comma"`)
- the `#publications` `.metric__value` cells
- the lead paragraph (citations, mean, h-index, i10-index, "as of" month)
- the Web of Science and Scopus chips in `.profile-links`

## Adding or reordering a section

1. Copy a whole `<section class="section" id="…" aria-labelledby="…-title">`
   block and change the `id`, `aria-labelledby`, the `section__index` number
   and the title `id`.
2. Add `<a href="#new-id" data-spy="new-id">…</a>` to the TOC
   (`nav.toc__list`) and, if it is a main section, to `nav.site-nav`.
   `data-spy` must equal the section `id`.
3. Renumber the `section__index` and `toc__num` values that follow.
4. Do all of this on both pages, and update the mapping table in
   [guideline/content.md](../guideline/content.md#2-section-mapping).

Scroll-spy picks up any `.section[id]` automatically; `app.js` needs no change.

## Adding a publication tab

1. Add a `<button class="tab" id="tab-x" role="tab" aria-selected="false" aria-controls="panel-x" data-tab="x" tabindex="-1" type="button">Label <span class="tab__count">n</span></button>`.
2. Add a `<div class="pub-panel" id="panel-x" role="tabpanel" aria-labelledby="tab-x" data-panel="x" tabindex="0">` with a `.pub-panel__title`, a `.pub-list` and an empty state.
3. Add `x` to **both** `labels` tables in the `STRINGS` object at the top of
   `assets/js/app.js`.

## Styling

All styles are in `assets/css/style.css`; the tokens are at the top (`:root`
and `[data-theme="dark"]`). Read [guideline/design.md](../guideline/design.md)
before changing anything visual, and update light and dark values together.
Print styles are in the `@media print` block at the end.

If a change does not show up:

1. hard-reload (`Cmd + Shift + R`)
2. check selector specificity
3. check whether the rule sits inside the right `@media` block

## Common mistakes

1. Counts not updated after adding an item (tab count, panel title, hero stat,
   metrics, section notes).
2. A change made on one page only. Both pages must stay in step.
3. `data-spy` not matching the section `id`, which breaks nav highlighting.
4. A `data-count` attribute changed without its visible text, or the reverse.
5. A bare `&` in text or URLs.
6. Asset paths in `zh/index.html` missing the `../` prefix.
7. Publishing something [privacy.md](../guideline/privacy.md) excludes.
