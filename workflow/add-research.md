# Adding a research outcome

The research page (`research/index.html`, `zh/research/index.html`) shows
simulation animations as cards, grouped into themes. A card plays its animation while on screen; clicking it opens a dialog
with every animation of the project, a short summary and the paper.

## When to use

The owner sends a GIF, MP4 or figure from a simulation, says "new research
result / animation", or points to a new research page on the Notion homepage.

## What the owner provides

Ask for anything missing before starting.

- [ ] **Media files**, in `content/research/inbox/<slug>/` (git-ignored) or as
      a public Notion page link. GIF, MP4/MOV, PNG or JPG. Number them in the
      order to show: `1.gif`, `2.gif`, …
- [ ] **Project title** (English; Chinese if the owner has one).
- [ ] **Theme**: one of the existing five (the sections of `research/index.html`) or a new
      one with a 1–2 sentence description.
- [ ] **Year** (e.g. `2026`, or `2025–` if ongoing) and **status**: published,
      in progress, award, side project.
- [ ] **Paper**: DOI, preprint or HAL link, if any.
- [ ] **Description**: 1–3 sentences in Chinese or English, plus a caption per
      file if the files differ (e.g. "Velocity field", "Temperature").

## What the agent does

Each step names the skill that does it; follow that skill's steps.

1. **Check the facts.** If a paper is cited, it must already be in the LaTeX
   and on the publications page; reference it by its LaTeX number (`Journal article
   [38]`). If it is not there, ask: the LaTeX workflow comes first. Awards and
   talks in the chip or meta line must also be in the LaTeX.
2. **Encode** every file: [web-media](../skills/web-media/SKILL.md) (MP4 +
   poster or a still; numbered in the owner's order; first animation under
   about 600 KB).
3. **Write the texts** in both languages: card title, one-line card text
   (≤ 25 words), dialog summary (≤ 60 words), captions. Chinese wording uses
   the theme and technical glossary in
   [guideline/chinese.md](../guideline/chinese.md#5-glossary-see-also-6-for-travel-stories).
4. ⏸ **Checkpoint 1: card text.** Show the EN and ZH title, card text, chip,
   summary and the citation line.
5. **Add the card:** [bilingual-page-edit](../skills/bilingual-page-edit/SKILL.md)
   with the [research card recipe](editing-recipes.md#research-card-project),
   in the theme's `.project-grid` of `research/index.html` **and**
   `zh/research/index.html`; newest project first within a theme. A new theme
   gets a new numbered `section` and a sidebar entry (short label), in both
   languages.
6. **Update the count** in the research page eyebrow ("N projects" /
   "N 个项目") in both languages.
7. **Check:** [build-and-preview](../skills/build-and-preview/SKILL.md):
   `make search`, `make check`, then the card animates when scrolled into
   view, the dialog opens with all media, Esc and the close button work, in
   light and dark, at phone width.
8. ⏸ **Checkpoint 2: rendered card.** Send the URL or a screenshot of the card
   and the open dialog.
9. **Publish** only when the owner asks:
   [commit-and-publish](../skills/commit-and-publish/SKILL.md).

## Done when

- [ ] the owner approved the texts and the rendered card
- [ ] `make check` passes (it checks `poster`, `data-video`, `muted playsinline`
      and JPEG metadata)
- [ ] `du -sh docs/assets/media/research` stays under 15 MB
- [ ] `git status` shows no file under `content/research/inbox/`
- [ ] report sent; commit and push only if the owner asks
