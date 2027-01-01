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
lower-case ASCII (`2026-03-graz`); it becomes the URL.

**Been there before?** Every visit to one place shares one pin, one list item
(newest visit first, every visit as a date chip) and an "Other visits" block
on each trip page; a trip from a city the owner lived in is attached to the
house pin ([add-home.md](add-home.md)). The slug, `place` and coordinate rules
that make this work are in
[trip-and-home-data](../skills/trip-and-home-data/SKILL.md).

## What the agent does

Each step names the skill that does it; follow that skill's steps.

1. **Create the folder** `content/travel/<slug>/` if the owner has not.
2. **Photos in:** [photo-intake](../skills/photo-intake/SKILL.md) steps 1–4
   (secure the originals, contact sheets and EXIF, view every photo, screen).
   People rule: other identifiable people only in photos the owner approved.
3. **Texts:** [bilingual-story](../skills/bilingual-story/SKILL.md), from
   `inbox/draft.zh.md` to `story.zh.md` (polished, `##` sections) and
   `story.en.md` (British English), with official reference links and facts
   checked against those pages. For a work trip, check the event and any
   contribution against the CV.
4. ⏸ **Checkpoint 1: texts.** The skill's texts checkpoint: both stories in
   full, a table of every link (name · URL · why it is the official page) and
   every fact correction. Apply the owner's corrections.
5. **Choose, name and caption photos:** [photo-intake](../skills/photo-intake/SKILL.md)
   steps 5–7 (6–15 photos that follow the story; a person at the edge is
   cropped, not dropped), and place them in both stories as
   `![caption](name.jpg)` lines.
6. **Write `trip.json`:** [trip-and-home-data](../skills/trip-and-home-data/SKILL.md)
   (slug and place, city-centre coordinates, copied for a repeat visit, ISO
   dates, cover and alt, teasers, the `event` for a work trip).
7. ⏸ **Checkpoint 2: photos and pin.** The contact sheet of the chosen photos
   with captions ([photo-intake](../skills/photo-intake/SKILL.md) step 8), the
   cover, the coordinates and the teaser. Mention every photo that shows a
   person, even a small one.
8. **Build, check and look:** [build-and-preview](../skills/build-and-preview/SKILL.md):
   `make travel` (twice), `make check`, then `/travel/<slug>/`,
   `/zh/travel/<slug>/`, the globe (pin, preview or visits card, list item)
   and the timeline (photo tile, magnification, tooltip, year chip), in light
   and dark, desktop and phone width.
9. ⏸ **Checkpoint 3: rendered pages.** Send the owner the local URLs or
   screenshots.
10. **Publish** only when the owner asks:
    [commit-and-publish](../skills/commit-and-publish/SKILL.md).

## Done when

- [ ] the owner approved the texts, the photos and the rendered pages
- [ ] `make travel` run twice changes nothing; `make check` passes
- [ ] `git status` shows no file under any `inbox/`
- [ ] `docs/assets/media/travel/<slug>/` stays under 10 MB (`du -sh`)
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
