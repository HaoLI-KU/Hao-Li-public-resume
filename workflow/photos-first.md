# Photos now, story later

The owner often has the photos of a trip or a moment long before the time to
write about it. This workflow puts the photos on the site straight away: a
trip page (or a moment card) with the place, the dates, a factual one-line
summary, short literal captions and a small "Story to follow" / "文字待补"
note. The owner's own words come later, through [add-trip.md](add-trip.md) or
[add-moments.md](add-moments.md).

[`content/BACKLOG.md`](../content/BACKLOG.md) keeps the state:

- **Where we are:** photos are placed newest first; the file records the
  month reached so far (by hand).
- **Waiting for the owner's story:** a table that `make travel` rewrites, of
  every page that has photos but no text yet.

`make travel` and `make check` end with a one-line reminder of that table.
**At the start of a content session, the agent reads `content/BACKLOG.md` and
reminds the owner** what still needs a story and which month comes next.

## When to use

The owner says "I've added photos but no description yet", "place these
photos, I'll write later", "what's left to describe?", or drops photo folders
into `content/travel/` or `content/places/<key>/inbox/photos/` without a
draft.

## What the owner provides

- [ ] **One folder per trip**, `content/travel/<yyyy-mm-place>/`, or one
      dated folder per moment,
      `content/places/<key>/inbox/photos/<yyyy-mm-dd-keywords>/`. Photos the
      owner places count as approved, including any with people in them
      (owner decision, 2026-12-06).
- [ ] Optional: the cover, whether the trip was for work, and the real dates
      if they differ from the photos.

## What the agent does

1. **Secure the originals.** Photos dropped at the top of a trip folder are
   outside the git-ignored `inbox/` and would be committed with their
   GPS data: move them into `<folder>/inbox/photos/` first. `make check` fails on
   any photo or video under `content/` outside an `inbox/` folder. Make the folder
   name lower case (`yyyy-mm-place`).
2. **Read the dates and places** from EXIF (`magick identify -format
   '%[EXIF:DateTimeOriginal]'`; GPS only to identify places, never published).
3. **View every photo** (a contact sheet per folder). Leave out, and list for
   the owner:
   - a photo whose main subject is a stranger's child
   - a screen or sign showing strangers' faces or private data
   - anything that locates where the owner lives

   Crop or blur name badges, screens and documents where needed.
4. **Name and caption.** Copy each photo next to its original under a
   descriptive name (`little-mermaid.jpg`). Write a short literal caption in
   English and Chinese: what is visible, with names checked against the
   official page (museum, church, event). Order the photos by time and group
   them by day.
5. **Write the files** (schemas in [editing-recipes.md](editing-recipes.md)):
   - **A trip:** `trip.json` with:
     - dates from EXIF
     - city-centre coordinates
     - a cover
     - a factual teaser ("Photos from Copenhagen, June 2026." /
       "2026 年 6 月，哥本哈根的照片。")
     - for a work trip, the `event` line from the CV

     Then `story.en.md` and `story.zh.md` with photo lines only.
   - **A moment:** a `## yyyy-mm-dd · Title` entry with a placeholder title
     and photo lines only, in both `moments.*.md` files.
6. **Update "Where we are"** in `content/BACKLOG.md`.
7. ⏸ **Checkpoint 1: contact sheets.** For each folder show:
   - the photos with names and captions
   - the trip table (slug, dates, coordinates, cover)
   - what was left out, cropped or blurred
8. **Build:** `make travel` (it rewrites the backlog table), run it again (no
   changes), then `make check`.
9. ⏸ **Checkpoint 2: rendered pages.** Screenshots of a pending trip page and
   the globe and timeline. Commit and push only when the owner asks.

## Writing the story later

When the owner sends the text (`content/travel/<slug>/inbox/draft.zh.md`, or
the moments draft), continue with [add-trip.md](add-trip.md) from step 3
(polish, translate, references, facts) or with [add-moments.md](add-moments.md).
Keep or rewrite the captions, recheck the dates and the cover, and add an
`event` line if it was a work trip. Once a story has a paragraph of text, the
page is no longer pending: the note disappears, and the next `make travel`
removes its row from the backlog.

## Done when

- [ ] `git status --short -uall content/` shows no photo, only `trip.json`,
      `story.*.md`, `moments.*.md` and `BACKLOG.md`
- [ ] `make travel` run twice changes nothing; `make check` passes and prints
      the reminder
- [ ] "Where we are" in `content/BACKLOG.md` names the month reached
- [ ] report sent; commit and push only if the owner asks
