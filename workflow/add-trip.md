# Adding a trip

A trip is a visit to a place: a page in each language (`travel/<slug>/` and
`zh/travel/<slug>/`), a photo tile on the travel timeline, and a pin on the
travel globe (Travel on the life page, `life/#travel`). A place visited more than once keeps **one** pin
and one list item, with every visit listed under it. Everything is generated
by `make travel` from one folder per visit, `content/travel/<slug>/`.

## When to use

The owner sends travel photos, a travel story (usually in Chinese), or says
"I went to …", "add a trip", "put a pin on the globe".

## What the owner provides

Ask for anything missing before starting.

- [ ] **Place and dates**: city or region, country, first and last day.
- [ ] **Why**: holiday, or a conference / workshop / research stay? For a work
      trip: the event's name and, if the owner presented, which contribution
      in the CV (it must already be in the LaTeX).
- [ ] **A draft story** in `content/travel/<yyyy-mm-place>/inbox/draft.zh.md`
      (any roughness is fine; Chinese or English). Headings with `##` are
      welcome but optional.
- [ ] **Photos** in `content/travel/<yyyy-mm-place>/inbox/photos/`, straight from
      the phone (JPEG or HEIC; EXIF is fine here, it is stripped on export).
- [ ] Optional: which photos to feature and which one is the cover.
- [ ] **People in photos**: may photos showing other people (companions,
      passers-by) be used? Default: no.

`inbox/` folders are git-ignored: drafts and originals never leave this
machine. The slug is `<yyyy>-<mm>-<place>` with the **start** month, in
lower-case ASCII, e.g. `2026-03-graz`, `2025-06-paris`; it becomes the URL.
A second visit to the same place in the same month gets `-2`
(`2025-06-paris-2`). `make travel` refuses a slug whose month does not match
the start date.

**Been there before?** Use the same place for every visit: `make travel`
takes it from the slug (`2025-06-paris` → `paris`; the `-2` is dropped), or
from `"place"` in `trip.json` when the slugs differ (`2024-05-kyoto-osaka`
with `"place": "kyoto"`). Visits to one place share the pin, the list item
(newest visit first, every visit as a date chip) and an "Other visits" block
on each trip page. Use the **same coordinates** for every visit. A trip from
a city the owner lived in uses that home's key as `place`: it is attached to
the house pin ([add-home.md](add-home.md)).

## What the agent does

1. **Create the folder** `content/travel/<slug>/` if the owner has not.
2. **Polish the Chinese.** Read `inbox/draft.zh.md` and write
   `story.zh.md`: keep the owner's voice, facts and first person; fix grammar,
   flow and punctuation; split into short sections with `##` headings. Keep
   the owner's feelings and insights; do not add history, prices or
   anecdotes. Factual statements are checked in step 3a.
   Style: [guideline/chinese.md §6](../guideline/chinese.md#6-polishing-and-translating-travel-stories).
3. **Translate** into natural British English as `story.en.md`, paragraph for
   paragraph, same headings, same photos in the same order.
3a. **Add references** ([guideline/content.md, References in stories](../guideline/content.md#references-in-stories)):
   link each museum, exhibition, sight, venue or conference the story names, at
   its first mention, in both stories, to its official page (open each link and
   check it loads). Where the owner only describes a place ("the modern art
   museum"), propose its official name and link and let the owner confirm.
   Check every fact the draft states against the linked official page and
   write it as the page gives it (the official version replaces the owner's
   memory); list each correction for the checkpoint.
   For a work trip, prepare the `event` object (step 6).
4. ⏸ **Checkpoint 1: texts.** Show the owner both stories in full and a table
   of every link (name · URL · why it is the official page). Apply their
   corrections.
5. **Choose photos.** View every photo (make a contact sheet with
   `magick montage`). Pick 6–15 that follow the story; skip near-duplicates,
   blurred shots and anything with other identifiable people unless the owner
   approved. Give them descriptive names (`clock-tower.jpg`, not `IMG_4021.jpg`)
   by copying them inside `inbox/photos/` (dated subfolders such as
   `inbox/photos/2026-11-naval-museum/` are optional; names stay unique). If a good photo has a person at the
   edge, crop a copy instead of dropping it. Place them in the stories as
   `![caption](name.jpg)` lines; consecutive lines form one grid.
6. **Write `trip.json`** (schema in
   [editing-recipes.md](editing-recipes.md#trip-trip-json-and-story-markdown)):
   place and country in both languages, coordinates of the city centre (4
   decimals; for a repeat visit copy them from the earlier trip), ISO dates,
   cover file, cover alt text, and a one-sentence teaser per language
   (≤ 140 characters EN, ≤ 60 characters ZH). Add `"place"` only when the
   slug does not give it, and `"event"` for a conference or other work trip.
7. ⏸ **Checkpoint 2: photos and pin.** Show the contact sheet of the chosen
   photos with captions, the cover, the coordinates and the teaser. Mention
   every photo that shows a person, even small.
8. **Build:** `make travel`. It writes the web photos (1600 px and 640 px,
   metadata stripped) to `assets/media/travel/<slug>/`, both trip pages and the
   trip list in both main pages. A new place also rebuilds the globe's detail
   land around the pins (`site/assets/data/globe-land-local.json` and
   `-street.json`; the first time on a machine it downloads Natural Earth into
   `.cache/`). Never edit those outputs by hand; change the folder and run
   `make travel` again.
9. **Check:** `make check` (also fails on leftover EXIF/GPS and on tracked
   inbox files), then `make serve` and look at `/travel/<slug>/`,
   `/zh/travel/<slug>/`, the globe (pin, preview or visits card, list item)
   and the timeline under it (photo tile, magnification, tooltip, year chip), in light and dark,
   desktop and phone width.
10. ⏸ **Checkpoint 3: rendered pages.** Send the owner the local URLs or
    screenshots.

## Done when

- [ ] the owner approved the texts, the photos and the rendered pages
- [ ] `make travel` run twice changes nothing; `make check` passes
- [ ] `git status` shows no file under any `inbox/`
- [ ] `site/assets/media/travel/<slug>/` stays under 4 MB (`du -sh`)
- [ ] report sent; commit and push only if the owner asks

## Changing or removing a trip

- Edit `story.*.md` or `trip.json`, then `make travel`.
- To replace a photo, put the new original in `inbox/photos/` under the same
  name and run `make travel` (a newer original is re-encoded). A photo the
  stories no longer use is deleted from `assets/media/travel/<slug>/` by
  `make travel`.
- **To remove a trip:** delete `content/travel/<slug>/` and run
  `make travel`. It deletes `travel/<slug>/`, `zh/travel/<slug>/` and
  `assets/media/travel/<slug>/`, and drops the trip from the list.
- **To rename a trip** (wrong month, a typo): `git mv` the folder in
  `content/travel/` and in `assets/media/travel/` (the photos are kept, not
  re-encoded), set the new `slug` in `trip.json`, and run `make travel`. It
  writes the new pages and deletes the old ones. There are no redirects: the
  old URL simply stops working (owner decision; AGENTS.md, "No legacy files").
  `make check` fails on any leftover folder without a content folder.
