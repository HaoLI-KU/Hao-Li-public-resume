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

Each step names the skill that does it; follow that skill's steps.

1. **Photos in:** [photo-intake](../skills/photo-intake/SKILL.md) for every
   folder: secure the originals into `<folder>/inbox/photos/` (they carry GPS
   data), use lower-case folder names, read the dates and places from EXIF
   (GPS only to identify), view every photo, screen it, and name and caption it.
   People rule: photos the owner placed count as approved. Take every approved
   photo, ordered by time and grouped by day.
2. **Write the files:** [trip-and-home-data](../skills/trip-and-home-data/SKILL.md):
   - **a trip:** `trip.json` (dates from EXIF, city-centre coordinates, a
     cover, the factual teaser, and the `event` line from the CV for a work
     trip), then `story.en.md` and `story.zh.md` with photo lines only (day
     headings for a multi-day trip);
   - **a moment:** a `## yyyy-mm-dd · Title` entry with a placeholder title
     and photo lines only, in both `moments.*.md` files.
3. **Update "Where we are"** in `content/BACKLOG.md`
   ([trip-and-home-data](../skills/trip-and-home-data/SKILL.md#steps-the-backlog)).
4. ⏸ **Checkpoint 1: contact sheets.** For each folder show:
   - the photos with names and captions
   - the trip table (slug, dates, coordinates, cover)
   - what was left out, cropped or blurred
5. **Build:** [build-and-preview](../skills/build-and-preview/SKILL.md):
   `make travel` (it rewrites the backlog table), run it again (no changes),
   then `make check`.
6. ⏸ **Checkpoint 2: rendered pages.** Screenshots of a pending trip page and
   the globe and timeline.
7. **Publish** only when the owner asks:
   [commit-and-publish](../skills/commit-and-publish/SKILL.md).

## Writing the story later

When the owner sends the text (`content/travel/<slug>/inbox/draft.zh.md`, or
the moments draft), continue with [add-trip.md](add-trip.md) from step 3
([bilingual-story](../skills/bilingual-story/SKILL.md): polish, translate,
references, facts) or with [add-moments.md](add-moments.md).
The owner may tell several stories in one dictation: save each part unchanged
in its own draft, and show all texts, links and corrections together at one
checkpoint.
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
