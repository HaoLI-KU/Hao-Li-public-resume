# Updating the site after a LaTeX change

Use this checklist whenever the LaTeX CV in `../LI-Hao-Resume` changes, and
for any other content edit. It applies to people and AI agents alike.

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

This checks both pages for:

- unbalanced tags, duplicate ids
- missing local files, broken anchors and broken scroll-spy targets
- missing `alt` text and missing head metadata
- section ids or tabs that differ between the two pages
- privacy violations (phone number, `tel:`, `telephone`, salary wording)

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
- [ ] the A4 print previews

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
