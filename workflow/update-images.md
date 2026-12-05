# Adding or replacing pictures (logos, covers, award photos, portraits)

The web extras that illustrate CV facts: institution logos (Experience,
Education and the logo cloud), journal covers (Peer review), award news
photos and collaborator portraits. The facts themselves come from the LaTeX
([guideline/content.md §2a](../guideline/content.md#2a-facts-from-the-latex-extras-for-the-web));
this workflow only finds, prepares and publishes the pictures.

## When to use

- [update-from-latex.md](update-from-latex.md) step 2 says a new picture is
  needed (new organisation, journal, award with a news page, collaborator).
- The owner asks to fix or refresh a picture without any LaTeX change: "the
  logo colour is wrong", "use the new LJMU logo", "this journal has no cover".

## What the owner provides

- [ ] Which picture, and what is wrong with the current one (if any).
- [ ] Optional: a file the owner downloaded (for example a cover from a paper
      PDF) in `content/images/inbox/originals/`.

## Rules

- **Official sources only:** the organisation's, publisher's or person's own
  website (logo files, brand or press pages, the journal page or its cover
  endpoint, `og:image`), or Wikimedia Commons. Never logo aggregators, social
  media or LinkedIn. A search engine may be used to *find* the official page.
- **Official colours:** use the logo as published. Do not recolour; if the
  only source is a white or inverted version, use the colour documented on
  the organisation's own site and note it in the log.
- **Current identity:** when an organisation has rebranded, use the current
  logo from its own website.
- **No legacy files:** a replaced picture's old file is deleted in the same
  change and its log row is updated ([AGENTS.md](../AGENTS.md)).
- The confidential industrial partner has no logo, node or name anywhere.

## Specifications

| Picture | File | Format | How |
| --- | --- | --- | --- |
| Institution logo | `assets/media/logos/<id>.png` (`id` as in `orgs.json`) | Transparent PNG, trimmed, longest side 256px, stripped | SVG: `rsvg-convert -h 512 in.svg -o big.png`, then `magick big.png -trim +repage -resize 256x256 -strip out.png`. Check that the corners are transparent |
| Journal cover | `assets/media/journals/<id>.jpg` | 240 × 320 JPEG, q82, stripped | `magick cover.jpg -resize 240x320^ -gravity center -extent 240x320 -strip -quality 82 out.jpg` |
| Venue logo (no printed cover: online journals, conferences) | `assets/media/journals/<id>.png` | Transparent PNG, trimmed, longest side 400px | Shown on a white 3:4 card (`li[data-journal][data-cover-kind="logo"]`) |
| Award news photo | `assets/media/awards/<id>.jpg` | 800 × 450 JPEG, q80, stripped | The article's lead image (`og:image`): `magick in.jpg -gravity center -crop 16:9 +repage -resize 800x450 -strip -quality 80 out.jpg` |
| Collaborator portrait | `assets/media/collaborators/<slug>.jpg` | 160 × 160 JPEG, stripped | See [update-from-latex.md](update-from-latex.md#2-map-each-change-to-the-page) (portraits) |

Budgets (`make check` warns above them): logos 0.6 MB, journals 1.5 MB,
awards 0.6 MB, collaborators 0.4 MB.

**One-colour logos.** If a logo is a single colour (all black, all navy, …),
set `"mono": true` for it in `assets/data/orgs.json` and add
`class="logo--mono"` to its `<img>` in every entry on both home pages
(`make check` compares the two). In the dark theme these logos are shown
white; multicolour logos keep their colours with a soft glow.

## What the agent does

1. Find the official source; save the original in
   `content/images/inbox/originals/` (git-ignored).
2. Prepare the file as specified above, into `content/images/inbox/ready/`.
3. Add or update the row in `content/images/sources.md` (portraits:
   `content/collaborators/sources.md`): what it shows, exact source URL,
   processing, date, status "awaiting owner approval".
4. Build a contact sheet in `content/images/inbox/` showing each picture on
   the light **and** the dark background (one-colour logos white on dark).
   View it yourself first.
5. ⏸ **Checkpoint 1: pictures.** Show the contact sheet with the sources.
   Anything that cannot be found officially is reported plainly, so the owner
   can supply it; until then the venue or organisation keeps its current
   picture (journals without any image fall back to a text tile).
6. After approval: copy the files to `assets/media/…`, delete replaced files,
   set the status to "approved YYYY-MM-DD", and update the markup on both
   pages ([editing-recipes.md](editing-recipes.md#logos-award-photos-journal-covers)).
7. `make check`; look at the entries, the logo cloud, the cover wall and the
   award cards in light and dark, desktop and phone width.
8. ⏸ **Checkpoint 2: rendered pages.** Screenshots or local URLs.

## Done when

- [ ] every new picture is approved and logged; replaced files are deleted
- [ ] `make check` passes (logs, `mono` classes, budgets, metadata)
- [ ] `git status` shows no file under any `inbox/`
- [ ] commit and push only if the owner asks
