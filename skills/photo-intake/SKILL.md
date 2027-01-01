---
name: photo-intake
description: Take the owner's photos from a trip or home folder to named, captioned, privacy-screened files ready for make travel. Use whenever photos arrive in content/travel/ or content/places/ (add-trip, add-home, add-moments, photos-first).
---

# Photo intake

Turns the owner's original photos into a reviewed set: originals secured in
the git-ignored `inbox/`, every photo viewed, people and private places
screened, chosen photos copied under descriptive names with literal captions
in both languages. The pages themselves are written later by
[trip-and-home-data](../trip-and-home-data/SKILL.md) and `make travel`.

## Inputs

- One or more folders: a trip `content/travel/<slug>/` or a home's
  `content/places/<key>/inbox/photos/<yyyy-mm[-dd]-keywords>/` (a topic:
  `content/living/<key>/inbox/photos/…`).
- The calling workflow says which people rule applies (step 4) and whether to
  pick a subset (step 5).

## Steps

1. **Secure the originals first.** A photo or video at the top of a
   `content/` folder sits outside the git-ignored `inbox/` and would be
   committed with its GPS data. Move it into `<folder>/inbox/photos/` before
   anything else (`make check` fails on any photo or video under `content/`
   outside an `inbox/`).
   - Folder names are lower-case ASCII. A trip folder is the slug
     `yyyy-mm-place` with the **start** month (a second visit in the same month
     gets `-2`); see [trip-and-home-data](../trip-and-home-data/SKILL.md).
   - macOS ignores case in file names: rename through a temporary name
     (`mv 2026-03-Graz tmp && mv tmp 2026-03-graz`); `mkdir` of the
     lower-case name silently reuses the old folder.
   - The shell is zsh: it does not split `$var` into words. Write the renames
     out one by one or use a small Python script.
   - Confirm: `git status --short -uall content/` lists no photo.
2. **Contact sheets and EXIF.** Run
   `python3 tools/contact_sheet.py <folder> [<folder> …]`. It writes
   `.cache/sheets/<name>.jpg` (time order, numbered, file name and time on each
   tile) and prints each photo's time and GPS (for a single photo:
   `magick identify -format '%[EXIF:DateTimeOriginal]' <file>`). Use the times for the dates and
   the day grouping; use GPS **only** to identify places (look the coordinates
   up), never in any published file. For a work trip the CV's dates win over
   the photos'.
3. **View every photo yourself**, on the sheet and, where a detail matters
   (a face at the edge, a sign, a screen), the original.
4. **Screen** ([privacy.md, Photos, videos and embeds](../../guideline/privacy.md#photos-videos-and-embeds)):
   - Leave out, and list for the owner: a photo whose main subject is a
     stranger's child; a screen or sign showing strangers' faces or private
     data; anything that locates where the owner lives or lived (the home, its
     door, street sign, house number, a view from its windows).
   - Crop a copy or blur name badges, screens and documents; blur a
     companion's handwritten name or signature. Read every legible word on a
     label, receipt, form or screen in a chosen photo: a companion's or a
     child's name there is blurred too (the perfume sheet and bottle, 2026-12).
   - A video is screened like a photo: look at frames from its start, middle
     and end (`ffmpeg -ss <t> -i clip.mov -frames:v 1 frame.jpg` into the
     scratchpad); it is published as a clip (at most 60 s) through a photo line.
   - People, as the calling workflow says:
     - **add-trip:** other identifiable people only in photos the owner
       approved (default: no). A good photo with a person at the edge is
       cropped, not dropped. Tiny, unrecognisable figures in the distance are
       fine.
     - **photos-first, add-home, add-moments:** a photo the owner placed or
       chose counts as approval of that photo, people included (owner decision,
       2026-12-06).
   - Never name anyone from a photo: companions are "my wife" / "friends" as
     the owner writes; colleagues only when the owner says so.
5. **Choose.** For a story (add-trip, add-home, add-moments): 6–15 photos that
   follow the text; skip near-duplicates and blurred shots. For photos-first:
   every approved photo. The first photo of a moment is its card thumbnail;
   any photo of a trip can be its cover.
6. **Name.** Copy (never move) each chosen photo next to its original under a
   descriptive, unique name: `clock-tower.jpg`, `little-mermaid.jpg`, not
   `IMG_4021.jpg`. Names must be unique within one `inbox/` (the build looks a
   photo up by name anywhere under `inbox/photos/` and stops on a duplicate);
   dated subfolders follow the
   [inbox photo folder convention](../../workflow/editing-recipes.md#inbox-photo-folders).
7. **Caption** each photo in both languages: a short literal noun phrase of
   what is visible, no final full stop
   ([chinese.md §6](../../guideline/chinese.md#6-polishing-and-translating-travel-stories)).
   Check every proper name (museum, church, square, event) against its official
   page **and** the photo's GPS position: the museum the trip was known for is
   not always the one in the picture. Order photos by time; group a multi-day trip by day.
8. **Report for the checkpoint** of the calling workflow: per folder, the sheet
   path, a table *original → name → EN caption → ZH caption*, and what was
   left out, cropped or blurred, and why. Mention **every** photo that shows a
   person, even small.

## Done when

- [ ] no photo or video under `content/` outside an `inbox/`
- [ ] every photo viewed; every person, crop and exclusion reported
- [ ] each chosen photo has a unique descriptive copy and an EN + ZH caption

## Rules applied

- [privacy.md, Photos, videos and embeds](../../guideline/privacy.md#photos-videos-and-embeds) ·
  [Never publish](../../guideline/privacy.md#never-publish) ·
  [When unsure](../../guideline/privacy.md#when-unsure)
- [content.md §7, Showcase pages](../../guideline/content.md#7-showcase-pages-research-and-life)
- [chinese.md §6, captions](../../guideline/chinese.md#6-polishing-and-translating-travel-stories)
- [AGENTS.md hard rule 3, Photos and media](../../AGENTS.md#hard-rules)
