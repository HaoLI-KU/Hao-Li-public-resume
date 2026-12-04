# Hao Li — Web CV

The public, static web version of my curriculum vitae, in English and Chinese.
Plain HTML, CSS and a small vanilla-JavaScript file: no framework, no bundler,
no build step.

- English: <https://haoli-ku.github.io/Hao-Li-public-resume/>
- 中文: <https://haoli-ku.github.io/Hao-Li-public-resume/zh/>

The content mirrors my LaTeX CV, which lives in a separate private repository.
The compiled PDFs (English and Chinese) can be downloaded from the pages.

## Features

- Responsive academic layout with a sticky table of contents and scroll-spy
  navigation.
- English and Chinese pages with a one-click language switch and `hreflang`
  metadata.
- Light and dark theme: follows the system on first visit, then remembers the
  choice.
- Searchable publication browser with tabs for journal articles, preprints,
  books, invited talks, conference papers and oral presentations, plus year and
  first/corresponding-author filters.
- Print stylesheet that turns either page into a clean A4 CV.
- Accessible: keyboard-navigable tabs, skip link, semantic headings,
  reduced-motion support.
- SEO and social-sharing metadata, including a 1200 × 630 card.

## Repository layout

```
index.html          English page
zh/index.html       Chinese page
assets/             CSS, JavaScript, images and the downloadable PDFs
guideline/          design, content, privacy and Chinese-page rules
workflow/           how to update and publish the site
tools/              check_site.py (validator for `make check`), og-card.html (social card source)
Makefile            serve · check · tex · tex-cn · pdf · print · og-card · package · deploy
AGENTS.md           instructions for AI agents and contributors (full folder tree)
CLAUDE.md           Claude Code entry point
```

## Quick start

```bash
make            # list all targets
make serve      # preview at http://localhost:8000 (Chinese: /zh/)
make check      # validate both pages
make tex tex-cn # rebuild both PDFs from the private LaTeX repository
make deploy     # check, commit and push; GitHub Pages republishes from main
```

## Updating

The LaTeX CV is the single source of truth; the pages follow it, never the
reverse. The step-by-step procedure is in
[workflow/update-site.md](workflow/update-site.md), with copy-paste markup in
[workflow/editing-recipes.md](workflow/editing-recipes.md).

Rules about how the site looks and what it may contain are in
[guideline/](guideline/). In particular, [guideline/privacy.md](guideline/privacy.md)
lists what is deliberately left out of the public pages.

## Publishing

The site is served by GitHub Pages from the `main` branch root (Settings →
Pages → *Deploy from a branch*). Every push to `main` republishes it. The empty
`.nojekyll` file tells Pages to serve the files as-is.

## Licence

- **Code** (HTML structure, CSS, JavaScript, tools, documentation): MIT.
- **CV content** (text, portrait, social card, PDFs): © Hao Li, all rights
  reserved.

See [LICENSE](LICENSE). If you reuse the template, replace all personal content
with your own.
