---
name: bilingual-page-edit
description: Make one change to a hand-maintained page (home, research, publications or life) in English and Chinese together, from the editing recipes, keeping ids, tabs, counts and the search index in step. Use in update-from-latex, add-research, add-piano-video and update-images.
---

# Bilingual page edit

The four pages per language are written by hand (the Chinese pages are no
longer generated: edit them directly). The trip and home pages and the
`<!-- trips:… -->` / `<!-- homes:… -->` blocks are generated: change those
through `content/` and `make travel`, never here.

## Inputs

- What changes, and the source that allows it: the LaTeX for CV facts, the
  owner or Notion for showcase content
  ([content.md §1](../../guideline/content.md#1-source-of-truth)).
- The recipe for the component in
  [editing-recipes.md](../../workflow/editing-recipes.md).

## Steps

1. **Find the block, read only that range.** The home page is about 1,400
   lines and the publications page about 1,500. Grep for the anchor
   (`id="browse"`, `<!-- ========== 06 TEACHING`, the entry's title) and read
   just those lines.
2. **Edit the English page** (`docs/…/index.html`) with the recipe's markup.
   Keep the existing classes and attributes; never restyle in-line, and add no
   new colours or fonts ([design.md](../../guideline/design.md#1-principles)).
3. **Make the same change on the Chinese page**, at the same place:
   - CV wording from `CV_CN/CV_HaoLi_CN.tex`, or a translation that follows
     the [glossary](../../guideline/chinese.md#5-glossary-see-also-6-for-travel-stories)
     when the Chinese LaTeX lacks the item;
   - publications, talks and proceedings copied **verbatim in English**, with
     only the badge text translated;
   - the Chinese writing conventions
     ([chinese.md §1–§2](../../guideline/chinese.md#1-what-is-translated-and-what-is-not));
   - asset paths one level deeper: `../` on `zh/index.html` and the English
     subpages, `../../` on the Chinese subpages.
4. **Keep both pages parallel:** identical section ids, publication tabs and
   media order. The home page's selected publications are exact copies of
   items on the publications page, with `data-featured` (`make check`
   compares them).
5. **Update the hand-maintained numbers** in both languages
   ([content.md §3](../../guideline/content.md#3-numbers-that-must-be-kept-in-sync-by-hand)):
   - hero stats (`data-count` **and** the visible text) and section notes;
   - metrics and their "as of" month, tab counts, panel titles, the initial
     `#pubCount` text and talk-year labels;
   - research "N projects" and piano movement counts;
   - the footer's "Last updated" month on all eight pages.

   Also keep the head metadata in step
   ([§6](../../guideline/content.md#6-metadata-to-keep-in-step-with-content)).
6. **A new page or section** needs the header navigation on every page, a
   sidebar entry in both languages and, for a page, an entry in `SITE_PAGES`
   in `tools/check_site.py`
   ([editing-recipes.md, sections](../../workflow/editing-recipes.md#adding-or-reordering-a-section)).
7. **Leave nothing behind.** Delete whatever the change replaces or stops
   using, such as images, `orgs.json` entries and markup, in the same change
   ([AGENTS.md hard rule 11](../../AGENTS.md#hard-rules)).
8. **Search index:** run `make search`, then continue with
   [build-and-preview](../build-and-preview/SKILL.md).

## Done when

- [ ] the change is on both pages, in the right language, at the same place
- [ ] every affected count is updated in both languages
- [ ] `make search` was run; nothing replaced is left behind

## Rules applied

- [content.md §1–§6](../../guideline/content.md#1-source-of-truth): source,
  [section mapping](../../guideline/content.md#2-section-mapping),
  [extras for the web](../../guideline/content.md#2a-facts-from-the-latex-extras-for-the-web),
  [numbers](../../guideline/content.md#3-numbers-that-must-be-kept-in-sync-by-hand),
  [editorial conventions](../../guideline/content.md#4-editorial-conventions-both-languages),
  [web-only content](../../guideline/content.md#5-web-only-content-that-is-allowed),
  [metadata](../../guideline/content.md#6-metadata-to-keep-in-step-with-content)
- [chinese.md §1–§5](../../guideline/chinese.md#1-what-is-translated-and-what-is-not),
  including [writing conventions](../../guideline/chinese.md#2-writing-conventions),
  [fonts](../../guideline/chinese.md#3-fonts) and
  [script strings](../../guideline/chinese.md#4-script-strings)
- [design.md §1, Principles](../../guideline/design.md#1-principles) ·
  [§5, Components](../../guideline/design.md#5-components):
  [pages and navigation](../../guideline/design.md#pages-and-navigation),
  [component classes](../../guideline/design.md#component-classes) ·
  [§8, Accessibility](../../guideline/design.md#8-accessibility)
- [privacy.md, Never publish](../../guideline/privacy.md#never-publish) ·
  [May publish](../../guideline/privacy.md#may-publish)
- [AGENTS.md hard rules 1, 2, 4, 5, 6 and 11](../../AGENTS.md#hard-rules)
