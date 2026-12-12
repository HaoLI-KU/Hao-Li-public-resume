---
name: third-party-images
description: Find, prepare, get approval for and log a picture someone else made, such as an institution logo, a journal cover or venue logo, an award news photo or a collaborator portrait. Use in update-images, and in update-from-latex when a new organisation, journal, award or collaborator needs a picture.
---

# Third-party images

These pictures illustrate CV facts. The facts come from the LaTeX
([content.md §2a](../../guideline/content.md#2a-facts-from-the-latex-extras-for-the-web));
this skill only finds, prepares and publishes the pictures. Nothing goes
online before the owner approves it.

## Inputs

- Which picture is needed, or what is wrong with the current one.
- Optional: a file the owner downloaded, in
  `content/images/inbox/originals/` (portraits:
  `content/collaborators/inbox/originals/`).

## Sources

- **Official only:** the organisation's, publisher's or person's own website
  (logo files, brand or press pages, the journal page or its cover endpoint,
  `og:image`), or Wikimedia Commons. Never logo aggregators, social media or
  LinkedIn. A search engine may be used to *find* the official page.
- **Official colours:** use the logo as published and never recolour it. If the
  only source is a white or inverted version, use the colour the
  organisation's own site documents and note it in the log.
- **Current identity:** after a rebrand, use the current logo from the
  organisation's own website.
- **Portraits:** only pages the person or their institution publishes: their
  homepage, a university or lab profile, or their own Google Scholar or GitHub
  picture. Check the identity: the name, affiliation and research topic must
  match the card. For a common name, use the profile the card links to. If
  unsure, keep the initials.
- The confidential industrial partner has no logo, node, link, `data-org` or
  name anywhere ([privacy.md](../../guideline/privacy.md#never-publish)).

## Specifications

| Picture | File (under `docs/`) | Format | How |
| --- | --- | --- | --- |
| Institution logo | `assets/media/logos/<id>.png` (`id` as in `orgs.json`) | Transparent PNG, trimmed, longest side 256px, stripped | SVG: `rsvg-convert -h 512 in.svg -o big.png`, then `magick big.png -trim +repage -resize 256x256 -strip out.png`. Check that the corners are transparent |
| Journal cover | `assets/media/journals/<id>.jpg` | 240 × 320 JPEG, q82, stripped | `magick cover.jpg -resize 240x320^ -gravity center -extent 240x320 -strip -quality 82 out.jpg` |
| Venue logo (no printed cover: online journals, conferences) | `assets/media/journals/<id>.png` | Transparent PNG, trimmed, longest side 400px | Shown on a white 3:4 card (`li[data-journal][data-cover-kind="logo"]`) |
| Award news photo | `assets/media/awards/<id>.jpg` | 800 × 450 JPEG, q80, stripped | The article's lead image (`og:image`): `magick in.jpg -gravity center -crop 16:9 +repage -resize 800x450 -strip -quality 80 out.jpg` |
| Collaborator portrait | `assets/media/collaborators/<slug>.jpg` | 160 × 160 JPEG, q82, stripped | The command in [editing-recipes.md, Collaborator](../../workflow/editing-recipes.md#collaborator-collab) (`-gravity north`; add `-crop WxH+X+Y +repage` when the face is small) |

Budgets: [design.md, Media budgets](../../guideline/design.md#media-budgets);
`make check` warns above them.

**One-colour logos.** If a logo is a single colour (all black, all navy, …),
set `"mono": true` for it in `docs/assets/data/orgs.json` and add
`class="logo--mono"` to its `<img>` in every entry on both home pages
(`make check` compares the two). In the dark theme these logos are shown in
white; multicolour logos keep their colours with a soft glow.

## Steps

1. **Find the official source** and save the original in
   `content/images/inbox/originals/` (portraits in
   `content/collaborators/inbox/originals/<slug>.jpg`). These folders are
   git-ignored.
2. **Prepare the file** as specified, into `content/images/inbox/ready/`
   (portraits: the crop next to the original).
3. **Log it.** Add or update the row in `content/images/sources.md`
   (portraits: `content/collaborators/sources.md`): what it shows, the exact
   source URL, the processing, the date and the status "awaiting owner approval".
4. **Review sheet.** Build a contact sheet in `content/images/inbox/` that
   shows each picture on the light **and** the dark background (one-colour
   logos in white on dark), and look at it yourself first.
5. ⏸ **Pictures checkpoint.** Show the sheet with the sources. Report plainly
   anything that cannot be found officially, so the owner can supply it. Until
   then the venue or organisation keeps its current picture (journals without
   any image fall back to a text tile, collaborators to their initials). A
   portrait that is not usable (a cartoon, a logo, a distant or tiny figure)
   keeps the initials, with the reason recorded in `sources.md`.
6. **After approval:**
   - copy the files to `docs/assets/media/…` and delete any files they replace;
   - set the status to "approved YYYY-MM-DD";
   - update the markup on both pages
     ([editing-recipes.md](../../workflow/editing-recipes.md#logos-award-photos-journal-covers);
     a portrait replaces the initials with the `<img>` on both home pages), using
     [bilingual-page-edit](../bilingual-page-edit/SKILL.md).

## Done when

- [ ] every new picture is approved and logged; replaced files and their old
      log rows are updated or deleted
- [ ] `mono` and `logo--mono` agree; budgets kept; no metadata
- [ ] `git status` shows no file under any `inbox/`

## Rules applied

- [content.md §2a, Facts from the LaTeX, extras for the web](../../guideline/content.md#2a-facts-from-the-latex-extras-for-the-web)
- [design.md, Logos, award photos and journal covers](../../guideline/design.md#logos-award-photos-and-journal-covers) ·
  [Collaboration logo cloud](../../guideline/design.md#collaboration-logo-cloud) ·
  [Media budgets](../../guideline/design.md#media-budgets)
- [privacy.md, Never publish](../../guideline/privacy.md#never-publish) ·
  [May publish](../../guideline/privacy.md#may-publish) ·
  [Photos, videos and embeds](../../guideline/privacy.md#photos-videos-and-embeds)
- [AGENTS.md hard rules 3 and 11](../../AGENTS.md#hard-rules)
