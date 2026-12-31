---
name: web-media
description: Encode research animations, stills and YouTube thumbnails into small, metadata-free web files within the media budgets. Use in add-research and add-piano-video, and for any GIF, video or still that is not a trip or home photo.
---

# Web media

Trip and home photos and clips (`![caption](clip.mov)` in a story or moment;
[editing-recipes.md, story Markdown](../../workflow/editing-recipes.md#trip-tripjson-and-story-markdown))
are encoded by `make travel`; everything else goes
through this skill. Every output is stripped of metadata.

## Inputs

- Originals in a git-ignored inbox (`content/research/inbox/<slug>/1.gif`, …)
  or a YouTube video id.

## Steps

1. **Research animation or still:**
   `tools/encode_media.sh content/research/inbox/<slug>/1.gif docs/assets/media/research/<slug>-1`.
   - A GIF or video becomes an H.264 `.mp4` (≤ 960 px, silent, faststart) plus
     a `.jpg` poster of the last frame; a still becomes a `.jpg` (≤ 1200 px,
     q82).
   - Number the files in the order the owner gave (`<slug>-1`, `<slug>-2`, …).
   - A card's first animation should stay under about 600 KB; if it does not,
     re-encode with a higher CRF.
2. **YouTube thumbnail** (no API key, no cookies; plain curl user agent):
   ```bash
   curl -sfL -o /tmp/yt.jpg "https://i.ytimg.com/vi/<ID>/hqdefault.jpg"
   magick /tmp/yt.jpg -gravity center -crop 480x270+0+0 +repage -strip -quality 80 \
     docs/assets/media/life/yt-<ID>.jpg
   ```
   `hqdefault` is 480 × 360 with black bars; the crop removes them. The
   thumbnail is self-hosted, so nothing loads from YouTube before a click.
3. **Budgets:** check the folder with `du -sh docs/assets/media/<folder>`
   against [design.md, Media budgets](../../guideline/design.md#media-budgets);
   `make check` warns above them and fails on any JPEG that still has
   EXIF/XMP.
4. Logos, journal covers, award photos and portraits are third-party
   pictures: use [third-party-images](../third-party-images/SKILL.md).

## Done when

- [ ] every output is in `docs/assets/media/…` and stripped
- [ ] the folder is within its budget; the originals stay in `inbox/`

## Rules applied

- [design.md, Media budgets](../../guideline/design.md#media-budgets) ·
  [§6, Motion](../../guideline/design.md#6-motion)
- [privacy.md, Photos, videos and embeds](../../guideline/privacy.md#photos-videos-and-embeds)
  (no metadata, originals stay local, YouTube only after a click)
- [content.md, Research page](../../guideline/content.md#research-page) ·
  [Piano](../../guideline/content.md#piano-life-page-01)
