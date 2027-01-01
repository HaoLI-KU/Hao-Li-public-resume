# Workflow

How to change and publish the site. Every kind of update has its own
**human-in-the-loop** workflow: the owner says what changed and supplies the
material, the agent does the work and stops at fixed checkpoints so the owner
can approve before anything is published.

A workflow says *what* to do and *where to stop*; the *how* is in the reusable
[skills](../skills/README.md) it calls (photo intake, bilingual story, page
edit, build and preview, commit and publish, …), which apply the rules in
[../guideline/](../guideline/). Follow each linked skill's steps. Precedence:
guideline, then skill, then workflow.

Paths to pages and assets in these workflows (`index.html`, `zh/…`,
`assets/…`, `travel/<slug>/`) are relative to `docs/`, the published website;
`content/`, `tools/` and the other top-level folders are named as they are.
Shell commands run from the repository root and spell out `docs/`.

## Which workflow?

Pick the file from what the owner says or sends:

| The owner says or sends… | Workflow |
| --- | --- |
| "I updated my CV / the LaTeX", a LaTeX commit hash, a new paper, talk, grant, award, position or citation count | [update-from-latex.md](update-from-latex.md) |
| Travel photos, a Chinese travel story (游记), "I went to …", "add a trip / a pin on the globe" | [add-trip.md](add-trip.md) |
| A city the owner lived in, "add Odense / Kyoto / Shanghai as a home", "places I've called home" | [add-home.md](add-home.md) |
| A dated note or photos about daily life in a home city, "add a moment to Odense", "something nice happened today" | [add-moments.md](add-moments.md) |
| Coffee, decorating or another thing the owner makes or tries out, "add a new interest" | [add-note.md](add-note.md) |
| Photo folders without a story, "place these photos, I'll write later", "what's left to describe?" | [photos-first.md](photos-first.md) |
| A GIF, MP4 or still from a simulation, "a new research result / animation", a Notion research page | [add-research.md](add-research.md) |
| A YouTube link, "a new piano video / performance" | [add-piano-video.md](add-piano-video.md) |
| "This logo / cover / photo is wrong or missing", a new or rebranded logo, a cover the owner downloaded | [update-images.md](update-images.md) |
| A change to look and feel, a bug, a tool | No workflow: follow [../guideline/design.md](../guideline/design.md), run `make check` |

Rules for the agent:

1. **Ask before starting.** Each workflow begins with a checklist, *What the
   owner provides*. If anything on it is missing, ask for the missing items in
   one message, then wait.
2. **One request, several jobs:** run the workflows one after another, LaTeX
   first, because the research and piano workflows may cite publications.
3. **Stop at every checkpoint** (marked **⏸**). Show the owner what the
   checkpoint names and continue only after approval. Silence is not approval.
4. **Never publish without being asked.** Every workflow ends with
   `make check` and a report. Commit, push or `make deploy` only when the owner
   says so.
5. **If unsure, ask.** Privacy questions especially: see
   [../guideline/privacy.md](../guideline/privacy.md).
6. **Leave nothing behind.** Whatever a change renames, replaces or stops
   using is deleted in the same change: no redirect pages, stubs or unused
   files (see [../AGENTS.md](../AGENTS.md), "No legacy files").

## Files

| File | Job |
| --- | --- |
| [update-from-latex.md](update-from-latex.md) | The LaTeX CV changed: diff → home and publications pages (EN + ZH) → counts → PDFs |
| [add-trip.md](add-trip.md) | A new trip: photos + Chinese draft → polished story in Chinese and English → trip pages + globe pin |
| [add-home.md](add-home.md) | A place the owner lived in (or the hometown): photos + intro → hub page, home card, house pin and timeline band |
| [add-moments.md](add-moments.md) | Everyday moments in a home: dated drafts + photos → polished ZH + EN moments → cards and viewer on the hub page |
| [add-note.md](add-note.md) | A note or a new topic in "The art of everyday life": draft + photos → topic page, card on the life page |
| [photos-first.md](photos-first.md) | Photos now, story later: photo-only trip pages and moments with a "Story to follow" note, tracked in `content/BACKLOG.md` |
| [add-research.md](add-research.md) | A new research outcome: animations → research card + details dialog on both research pages |
| [add-piano-video.md](add-piano-video.md) | A new YouTube performance → `content/piano/pieces.json` → composer panel on both life pages |
| [update-images.md](update-images.md) | Logos, journal covers, award photos, portraits: official source → prepared file → owner approval → published, log updated |
| [editing-recipes.md](editing-recipes.md) | Copy-paste markup for every component, the `trip.json`, `place.json` and `topic.json` schemas, the moments format and the story Markdown subset |

The rules these workflows enforce are in [../guideline/](../guideline/); the skills they call are listed in [../skills/README.md](../skills/README.md).

## Quick reference

```bash
make serve           # preview: http://localhost:8000 and /zh/
make check           # validate every page (links, anchors, EN/zh parity, privacy, photo metadata)
make tex tex-cn      # rebuild both PDFs from ../LI-Hao-Resume into docs/assets/files/
make travel          # rebuild trip and home pages, web photos, the trip list and home cards from content/travel/, content/places/ and content/living/, then the search index
make search          # rebuild the site search index after changing page text (make check fails when it is stale)
make globe           # rebuild the globe's land dots (rarely needed)
make print           # A4 print previews of both main pages
make og-card         # re-render the social card (rarely needed)
make deploy MSG="…"  # check, commit, push; GitHub Pages then publishes docs/
tools/encode_media.sh <in> <out-base>   # GIF/MP4 → web MP4 + poster; photo → stripped JPEG
python3 tools/contact_sheet.py <folder> # numbered contact sheet + EXIF times/GPS → .cache/sheets/
```
