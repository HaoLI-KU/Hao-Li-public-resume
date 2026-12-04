# AGENTS.md

Instructions for AI coding agents and human contributors working in this
repository.

## What this repository is

The public web version of Hao Li's academic CV, served by GitHub Pages from
`main`:

- English: <https://haoli-ku.github.io/Hao-Li-public-resume/>
- Chinese: <https://haoli-ku.github.io/Hao-Li-public-resume/zh/>

It is a plain static site: hand-written HTML, one CSS file and one small
vanilla-JavaScript file. There is **no framework, bundler, package manager or
build step** for the pages, so keep it that way.

The content is **not** authored here. The source of truth is the private LaTeX
repository `LI-Hao-Resume`, expected at `../LI-Hao-Resume`:

- `CV_EN/CV_HaoLi_EN.tex`: English CV (pdfLaTeX, moderncv). Facts for both pages.
- `CV_CN/CV_HaoLi_CN.tex`: Chinese CV (XeLaTeX, ctex). Wording for the Chinese page.

## Folder tree

```
Hao-Li-public-resume/
├── index.html              English page: all content, 11 numbered <section> blocks
├── zh/
│   └── index.html          Chinese page: same structure, Chinese text, ../ asset paths
├── assets/
│   ├── css/style.css       design tokens, layout, components, zh font rules, print styles
│   ├── js/app.js           theme, nav, scroll-spy, publication tabs/filters, counters, EN/zh UI strings
│   ├── files/
│   │   ├── CV_HaoLi_EN.pdf compiled from the English LaTeX (make tex)
│   │   └── CV_HaoLi_CN.pdf compiled from the Chinese LaTeX (make tex-cn)
│   └── img/                portrait, favicon, apple-touch icon, 1200×630 social card
├── guideline/              rules: what the site must look like and say
│   ├── README.md           index + precedence of the rules
│   ├── design.md           colours, type scale, spacing, breakpoints, components, print
│   ├── content.md          LaTeX → web mapping, numbers to sync, editorial conventions
│   ├── privacy.md          never-publish / may-publish list
│   └── chinese.md          Chinese page conventions + glossary
├── workflow/               procedures: how to change the site
│   ├── README.md           index + command quick reference
│   ├── update-site.md      end-to-end checklist: LaTeX diff → both pages → PDFs → check → deploy
│   └── editing-recipes.md  copy-paste markup for every kind of entry
├── tools/
│   ├── check_site.py       validator behind `make check` (both pages, links, anchors, privacy, EN/zh parity)
│   └── og-card.html        source of assets/img/og-card.png (social card, no metrics; `make og-card`)
├── Makefile                serve · check · tex · tex-cn · pdf · print · og-card · package · deploy
├── AGENTS.md               this file
├── CLAUDE.md               Claude Code entry point (imports this file)
├── README.md               overview for visitors and maintainers
├── LICENSE                 MIT for code; CV content, photo and PDFs all rights reserved
├── .nojekyll               serve files as-is on GitHub Pages
└── .gitignore              build cache (.cache/), print previews, stray root PDFs, dist/
```

Keep this tree up to date when you add, move or delete files.

## Hard rules

1. **LaTeX is the source of truth.** Every fact on the pages must come from
   the LaTeX. Never add facts the LaTeX does not contain, and never edit the
   LaTeX repository unless explicitly asked. See
   [guideline/content.md](guideline/content.md).
2. **Privacy.** Never publish the phone number, the personal salary, student
   names, teaching evaluation scores, or anything commented out in the LaTeX
   (cover letters, plans, drafts). See [guideline/privacy.md](guideline/privacy.md).
3. **Two languages, one structure.** Every content change goes into
   `index.html` **and** `zh/index.html`. Section ids and publication tabs must
   match (`make check` enforces this). Publications stay in English on both
   pages.
4. **Keep counts in sync.** Tab counts, hero stats (`data-count` and text),
   metrics, year labels and section notes are maintained by hand. See
   [guideline/content.md §3](guideline/content.md#3-numbers-that-must-be-kept-in-sync-by-hand).
5. **Respect the design.** The current look is approved. Use the existing
   components and CSS tokens. Do not add frameworks, webfonts (CJK fonts
   especially), icon libraries or tracking scripts. See
   [guideline/design.md](guideline/design.md).
6. **Report LaTeX problems.** If the English and Chinese LaTeX conflict or
   contain typos, use the correct or English fact on the web and list the
   problem (file and line) in your report.
7. **Validate before finishing.** Run `make check`; it must pass.
8. **Do not commit or push unless asked.** `make deploy` publishes publicly.
9. **English for repository documents.** All Markdown, code comments and
   commit messages are in English. Chinese appears only on the Chinese page,
   in `assets/js/app.js` UI strings, and in documents as quoted terms
   (Chinese LaTeX section names, UI labels, the glossary in
   `guideline/chinese.md`).

## Commands

```bash
make serve          # http://localhost:8000 (English) and /zh/ (Chinese)
make check          # validate both pages; must pass
make tex            # compile English LaTeX → assets/files/CV_HaoLi_EN.pdf (via .cache/)
make tex-cn         # compile Chinese LaTeX → assets/files/CV_HaoLi_CN.pdf (via .cache/)
make pdf            # copy already-compiled PDFs instead
make print          # A4 print previews of both pages
make og-card        # re-render the social card (only if name/role/affiliation/photo changes)
make deploy MSG=…   # check + commit + push (only when asked)
```

`make tex` and `make tex-cn` write build output only to `.cache/` in this
repository, never into the private repository.

## Typical task: sync with the LaTeX

Follow [workflow/update-site.md](workflow/update-site.md):

1. diff the LaTeX
2. map each change via the content guideline
3. edit both pages
4. update the counts
5. rebuild the PDFs
6. run `make check`
7. review in a browser
8. report back

Markup templates are in [workflow/editing-recipes.md](workflow/editing-recipes.md).
