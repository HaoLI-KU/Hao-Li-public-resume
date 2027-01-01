---
name: trip-and-home-data
description: Write the data files make travel reads, trip.json, place.json and the moments entries, plus the backlog's "Where we are" line, with the right slug, coordinates, dates, cover, teaser and work-event line. Use in add-trip, add-home, add-moments and photos-first after the photos are named.
---

# Trip and home data

The exact schemas are in
[editing-recipes.md, Trip](../../workflow/editing-recipes.md#trip-tripjson-and-story-markdown),
[Home](../../workflow/editing-recipes.md#home-placejson) and
[Home moments](../../workflow/editing-recipes.md#home-moments); this skill says
how to fill them in.

## Inputs

- The named photos and captions from [photo-intake](../photo-intake/SKILL.md).
- The texts from [bilingual-story](../bilingual-story/SKILL.md), or none yet
  (photos-first).
- For a work trip or a home: the CV, `../LI-Hao-Resume/CV_EN/CV_HaoLi_EN.tex`.

## Steps: a trip

The file is `content/travel/<slug>/trip.json`.

1. **Slug and place.** `yyyy-mm-place` in lower-case ASCII, with the **start**
   month (`make travel` refuses a mismatch); a second visit in the same month
   gets `-2`. The slug becomes the URL.
   - Repeat visits use the same place: by default it is the slug without the
     date and `-N`; set `"place"` only when the slugs differ (`2024-05-kyoto-osaka`
     with `"place": "kyoto"`). Visits to one place share one pin and one
     list item, and copy the **same coordinates** from the earlier trip.
   - A trip from a city the owner lived in uses that home's key as `place`, so
     it is attached to the house pin.
2. **Coordinates:** the city centre (for a landscape place, the place itself),
   4 decimals, never a hotel, host or home.
3. **Dates:** ISO `start` / `end`, from the photos' EXIF, or from the CV for a
   work event.
4. **Cover and alt:** any photo of the trip; `cover_alt_en` / `_zh` describe it.
5. **Teaser:** one sentence; at most 140 characters in English and 60 in
   Chinese.
   - Photo-only page: the factual formula "Photos from Copenhagen, June 2026." /
     "2026 年 6 月，哥本哈根的照片。"
   - Work trip: add the event, as in "… around FreeFEM Days 2025." /
     "……参加 FreeFEM Days 2025 前后的照片。"
6. **Work trips** (conference, workshop, summer school, research stay,
   visit): add `event`, filled in from the CV and checked against the
   event's official page:
   - `kind` and `name_en` / `name_zh` (the official name);
   - `url`, the official page over https. Leave it out only when that page
     has no https, as with the DCAMM symposia; the name then shows without a
     link;
   - if the owner presented, `contribution_en` / `contribution_zh` exactly as
     the CV lists it ("Oral presentation [46]" / "口头报告 [46]"; a co-authored
     talk is "Co-authored presentation [47]");
   - `contribution_url`, the DOI or video the LaTeX gives; without it the
     contribution links the publications page.
7. **Photo-only stories** (photos-first): `story.en.md` and `story.zh.md` hold
   photo lines only, and such a page is *pending*. For a multi-day trip, group
   the lines under day headings `## Saturday 20 December` /
   `## 12 月 20 日（周六）`.

## Steps: a home

The file is `content/places/<key>/place.json`.

1. **Key:** the city name in lower-case ASCII (`odense`), the folder name.
2. **Years:** `from` / `to` as `yyyy` or `yyyy-mm`; they must agree with the CV
   (positions, education). An empty `to` means "now". The hometown has
   `"hometown": true` and no years; the owner's wife's hometown has
   `"hometown": "wife"` and no years.
3. **Tagline:** a short, well-known nickname of the city, never a job title
   ([content.md, Homes](../../guideline/content.md#homes-life-page)).
   If the owner has none, propose two or three.
4. **Coordinates:** the city centre, 4 decimals, never an address.
5. **Cover, alt and teasers,** as for a trip. The cover is the photo at the top
   of the home's page; an optional `card` names a different photo for the
   life-page card and the globe preview.
6. **Attach trips** the owner names: set `"place": "<key>"` in their
   `trip.json`.

## Steps: a moment

The files are `content/places/<key>/moments.zh.md` and `moments.en.md`.

1. Decide what is one moment and what is a chapter
   ([rule](../../guideline/content.md#what-is-one-moment)). Write the heading
   `## yyyy-mm-dd · Title`, or `## yyyy-mm · Title` for a collection of small
   things or when the day does not matter (a middle dot with a space on each side), in **both**
   files.
2. For a home with `from` / `to`, the date must fall inside them; the build
   fails otherwise.
3. The two files need the same dates in the same order and the same photos per
   moment; the build sorts them newest first. Two moments on one date get the
   ids `m-<date>` and `m-<date>-2`.
4. Give the moment one or two themes with a `Themes:` / `主题：` line, the same
   keys in both files
   ([keys](../../workflow/editing-recipes.md#home-moments)); show the choice to
   the owner with the texts.
5. Photo-only moment (photos-first): a short placeholder title and photo lines
   only.

## Steps: a topic or note

The files are `content/living/<key>/topic.json`, `notes.zh.md` and `notes.en.md`.

1. Check that it belongs here and not in a home
   ([rule](../../guideline/content.md#the-art-of-everyday-life-life-page)).
2. A new topic: fill in `topic.json`
   ([schema](../../workflow/editing-recipes.md#living-topic-topicjson-and-notes)).
3. A note is written like a moment (above), without a `Themes:` line.

## Steps: the backlog

- After placing photos-first pages, update **Where we are** in
  `content/BACKLOG.md` by hand: the month reached, the date of the update and
  the next month to place. `make travel` rewrites the pending table itself.

## Done when

- [ ] `slug` / `key` equal the folder names; the dates agree with EXIF or the CV
- [ ] city-centre coordinates with 4 decimals, the same for every visit to one place
- [ ] the teasers fit the length limits; any `event` matches the CV
- [ ] both moments files list the same dates and photos

## Rules applied

- [content.md §1, Source of truth](../../guideline/content.md#1-source-of-truth) ·
  [§7, Showcase pages](../../guideline/content.md#7-showcase-pages-research-and-life) ·
  [References in stories (work trips)](../../guideline/content.md#references-in-stories) ·
  [The art of everyday life](../../guideline/content.md#the-art-of-everyday-life-life-page) ·
  [Homes](../../guideline/content.md#homes-life-page) ·
  [Travel](../../guideline/content.md#travel-life-page)
- [privacy.md, Photos, videos and embeds (no precise private locations)](../../guideline/privacy.md#photos-videos-and-embeds)
- [design.md, Homes, moments and repeat visits](../../guideline/design.md#homes-moments-and-repeat-visits)
