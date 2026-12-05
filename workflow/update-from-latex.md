# Updating the site after a LaTeX change

The CV sections (01 Profile, 03–11, 13 Contact, the hero) mirror the LaTeX CV in
`../LI-Hao-Resume`. This checklist carries a LaTeX change onto both pages and
the PDFs. It applies to people and AI agents alike. The showcase sections
(02 Research, 12 Hobbies) have their own workflows; see [README.md](README.md).

## When to use

The owner says "I updated my CV / the LaTeX", gives a LaTeX commit, or asks to
add a paper, talk, grant, award, position or new citation numbers. New facts go
into the LaTeX first: if the owner asks for a fact the LaTeX lacks, ask them to
add it there (or to confirm that you may edit the LaTeX).

## What the owner provides

- [ ] Confirmation that the LaTeX repository is committed and pulled
      (optionally the commit to sync to).

## Checkpoints

- ⏸ **After step 2:** show the owner the list of LaTeX changes and how each
  maps onto the pages (including what is left out for privacy), before editing.
- ⏸ **New pictures:** the owner approves every new portrait, logo, cover or
  news photo before it is published (step 2).
- ⏸ **After step 8:** report what changed, the result of `make check`, and the
  LaTeX typos and EN/CN conflicts found (step 10).

## 0. Prerequisites

- Both repositories are checked out side by side:
  `…/Hao-Li-public-resume` and `…/LI-Hao-Resume`. If the private repository
  lives elsewhere, pass `PRIVATE=/path/to/LI-Hao-Resume` to the `make` targets.
- Python 3 is needed for `make serve` and `make check`, a TeX distribution with
  `latexmk`, `pdflatex` and `xelatex` for the PDFs, and Google Chrome for
  `make print`.
- The Chinese LaTeX uses the macOS fonts *Kaiti SC* and *Times New Roman*.

## 1. Find out what changed in the LaTeX

```bash
git -C ../LI-Hao-Resume pull
git -C ../LI-Hao-Resume log --oneline -10
git -C ../LI-Hao-Resume diff <last-synced-commit> -- CV_EN/CV_HaoLi_EN.tex CV_CN/CV_HaoLi_CN.tex
```

The last synced LaTeX commit is recorded in the commit message of the previous
site update (see step 9).

Make a short list of every changed fact. Ignore changes in commented-out
lines (`%`) and inside `\begin{comment}` blocks; they are never published.

## 2. Map each change to the page

For each item, use the section table in
[guideline/content.md](../guideline/content.md#2-section-mapping) to find
where it lives. Then:

- check it against [guideline/privacy.md](../guideline/privacy.md): drop it or
  redact it if needed
- if the English and Chinese LaTeX disagree, take the fact from the English
  file and note the conflict for the owner

Then check every change against this table. The LaTeX is plain text; the web
adds pictures and links that must follow the facts
([guideline/content.md §2a](../guideline/content.md#2a-facts-from-the-latex-extras-for-the-web)):

| LaTeX change | Also do on the web | Owner approval |
| --- | --- | --- |
| New position, stay or degree at an organisation already in `orgs.json` | Add the entry's `.entry__logo` (with `logo--mono` if the org is `"mono"`) and `data-org` | — |
| …at a **new** organisation | Add an `orgs.json` entry (names, short labels, region, type, url, `mono`), its logo ([update-images.md](update-images.md)), then the entry's logo and `data-org` | ⏸ the logo |
| New collaborator | Card on both pages, alphabetical by family name, with `data-org` ([recipe](editing-recipes.md#collaborator-collab)); look for a portrait (below); a new organisation as above | ⏸ the portrait, the logo |
| New industrial grant | `data-org` on the funding card (never for the confidential partner: no name, link, logo or `data-org`) | — |
| New award with a news page | The article's lead image ([update-images.md](update-images.md)) as `.card__media` | ⏸ the photo |
| New journal reviewed | `li[data-journal]` with its cover, or the venue's official logo ([update-images.md](update-images.md)); update the counts | ⏸ the cover |
| Changed supervision | Copy the lines as in the LaTeX, students named ([recipe](editing-recipes.md#supervision)) | — |
| Paper cited by a research card changed number | Fix the citation line in `#research` | — |
| Anything removed | Remove its web extras too (logo, `data-org`, photo, cover, `orgs.json` entry and file if nothing else uses them), and delete the files: no leftovers ([AGENTS.md](../AGENTS.md), "No legacy files") | — |

The logo cloud in section 11 needs no editing: it reads `data-org` from the
page and `orgs.json`.

**Collaborator portraits.**

1. Search only pages the person or their institution publishes: their
   homepage, their university or lab profile, or their own Google Scholar or
   GitHub picture. **Never LinkedIn or social media.**
2. Check the identity: name, affiliation and research topic must match the
   card. With a common name, use the profile the card links to. If unsure,
   leave the initials.
3. Save the original to `content/collaborators/inbox/originals/<slug>.jpg`
   (git-ignored), make the crop, and add a row to
   `content/collaborators/sources.md` with status "awaiting owner approval".
4. ⏸ **Show the owner the crop with its source.** Only after approval: copy
   the crop to `assets/media/collaborators/`, swap the initials for the
   `<img>` on both pages, and set the status to "approved".
   No usable photo (cartoon, logo, distant or tiny figure): keep the
   initials and list the reason in `sources.md`.

## 3. Edit the English page

Edit `index.html`. Copy-paste markup for every kind of entry is in
[editing-recipes.md](editing-recipes.md). Keep the existing classes and
attributes; never restyle in-line.

## 4. Make the same change on the Chinese page

Edit `zh/index.html` at the same place, with:

- Chinese wording from `CV_CN/CV_HaoLi_CN.tex`, or a translation that follows
  the [glossary](../guideline/chinese.md#5-glossary) if the Chinese LaTeX
  lacks the item
- publications, talks and proceedings copied **verbatim in English** from
  `index.html`, with only the badge text translated
- asset paths prefixed with `../`

The two pages must keep identical section ids and publication tabs.
`make check` fails otherwise.

## 5. Update the hand-maintained numbers

Go through the table in
[guideline/content.md §3](../guideline/content.md#3-numbers-that-must-be-kept-in-sync-by-hand)
on **both** pages. The usual suspects are:

- hero stats (`data-count` **and** the visible number)
- `.metric__value`, the metrics lead paragraph and its "as of" month
- `.tab__count`, `.pub-panel__title (n)` and the initial `#pubCount` text
- `.talk-year__label` counts
- section notes (grants, awards, manuscripts reviewed)
- footer "Last updated" month

## 6. Rebuild the PDFs

```bash
make tex       # English, pdfLaTeX  → assets/files/CV_HaoLi_EN.pdf
make tex-cn    # Chinese, XeLaTeX   → assets/files/CV_HaoLi_CN.pdf
```

Both targets compile into `.cache/` in this repository, which is git-ignored,
and copy the result into `assets/files/`. Nothing is written into the private
repository; confirm with `git -C ../LI-Hao-Resume status`.

If you only have compiled PDFs, put `CV_HaoLi_EN.pdf` / `CV_HaoLi_CN.pdf` in
this repository's root (git-ignored) and run `make pdf`.

## 7. Validate

```bash
make check
```

This checks both main pages and every trip page for:

- unbalanced tags, duplicate ids
- missing local files (including posters, videos and photos), broken anchors
  (also on other pages) and broken scroll-spy targets
- missing `alt` text, `<video>` without `muted playsinline`, missing head
  metadata
- section ids, tabs or trip pages that differ between the two languages
- privacy violations (phone number, `tel:`, `telephone`, salary wording,
  EXIF/GPS in published JPEGs, tracked `inbox/` originals)

It does **not** check that counts are correct; step 5 is manual.

## 8. Review in a browser

```bash
make serve     # http://localhost:8000 and http://localhost:8000/zh/
make print     # CV_HaoLi_web_print.pdf and CV_HaoLi_web_print_zh.pdf (git-ignored)
```

Check on both pages:

- [ ] the changed content, in light **and** dark theme (moon/sun button)
- [ ] a narrow window (< 860px: menu button; < 620px: stacked entries)
- [ ] the publication tabs, search, year filter and "First / corresponding" toggle
- [ ] the EN ⇄ 中文 switch in the header
- [ ] the A4 print previews (Research and Hobbies are web-only and must not
      appear in print)
- [ ] if a cited paper changed, the matching research card's citation line in
      `#research` (e.g. "Journal article [38]") still points to the right item

If CSS or JS changed, also follow [guideline/design.md](../guideline/design.md).

## 9. Publish

```bash
make deploy MSG="Sync with LaTeX <short-hash>: <what changed>"
```

`make deploy` runs `make check`, then commits everything and pushes to `main`.
GitHub Pages republishes in one or two minutes:

- English: <https://haoli-ku.github.io/Hao-Li-public-resume/>
- Chinese: <https://haoli-ku.github.io/Hao-Li-public-resume/zh/>

AI agents: do not commit or push unless the owner asks. Stop after step 8 and
report what changed, plus any LaTeX typos or conflicts found.

## 10. Report LaTeX problems back

If you found typos or English/Chinese conflicts in the LaTeX, list them with
file and line so the owner can fix the source. The web already shows the
correct form.

---

## One-time setup notes

- **GitHub Pages:** Settings → Pages → *Deploy from a branch*, branch `main`,
  folder `/ (root)`. The empty `.nojekyll` file makes Pages serve the files
  as-is.
- **Custom domain:** add a `CNAME` file, point DNS at GitHub Pages, then update
  every absolute URL in **both** pages: `canonical`, the `hreflang` alternates,
  `og:url`, `og:image`, `twitter:image` and the JSON-LD `url`.
- **Social card:** `assets/img/og-card.png` is rendered from
  `tools/og-card.html` by `make og-card`. It has no metrics, so it only needs
  re-rendering when the name, role, affiliation or portrait changes.
- **Offline sharing:** `make package` creates `dist/web-cv.zip` (both pages,
  assets, licence) for drag-and-drop hosting, e.g. Netlify Drop. Do not send
  `index.html` on its own: it needs `assets/`.

## Done when

- [ ] every LaTeX change since the last synced commit is on both pages, or
      deliberately left out under [guideline/privacy.md](../guideline/privacy.md)
- [ ] the hand-maintained numbers are updated on both pages
- [ ] both PDFs are rebuilt and `git -C ../LI-Hao-Resume status` is clean
- [ ] `make check` passes and the browser review is done
- [ ] report sent; commit and push only if the owner asks
