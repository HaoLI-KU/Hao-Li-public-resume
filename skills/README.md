# Skills

Reusable procedures: *how* to do one job, the same way in every workflow that
needs it. The repository has three layers:

| Layer | Folder | Holds |
| --- | --- | --- |
| Rules | [../guideline/](../guideline/) | What must be true: the look, the sources, privacy, the Chinese conventions. A rule is written there and only there. |
| Skills | `skills/` (this folder) | How to do one job: numbered steps, commands, checkpoints. A skill **links** to the rules it applies and never restates them. |
| Workflows | [../workflow/](../workflow/) | One file per kind of request: what the owner provides, which skills run in which order, where to stop for approval, what "done" means. |

**Precedence.** A guideline wins over a skill, and a skill over a workflow.
Among the guidelines, [the guideline precedence](../guideline/README.md#precedence)
applies (privacy first). If a skill and a guideline disagree, follow the
guideline and fix the skill.

Each skill is a folder with a `SKILL.md` whose frontmatter gives its `name`
(the folder name) and a `description` that says when to use it. Skills are
self-contained documents, reached through the links in the workflows; they are
not meant to be called on their own. `make check` verifies every link in these
files, the frontmatter, this index, the matrix and the coverage table below.

## Index

| Skill | Does |
| --- | --- |
| [photo-intake](photo-intake/SKILL.md) | Originals secured in `inbox/`, contact sheets and EXIF, every photo viewed and screened, chosen photos named and captioned in both languages |
| [bilingual-story](bilingual-story/SKILL.md) | The owner's words saved, polished Chinese, British English translation, official reference links, facts checked, people flagged |
| [trip-and-home-data](trip-and-home-data/SKILL.md) | `trip.json`, `place.json`, `topic.json`, moment and note entries: slug, place, coordinates, dates, cover, teaser, event; the backlog line |
| [bilingual-page-edit](bilingual-page-edit/SKILL.md) | One change to a hand-written page in English and Chinese, with ids, tabs, counts and the search index in step |
| [web-media](web-media/SKILL.md) | Research animations, stills and YouTube thumbnails encoded, stripped and within budget |
| [third-party-images](third-party-images/SKILL.md) | Logos, journal covers, award photos and collaborator portraits: official source, prepared file, owner approval, log |
| [build-and-preview](build-and-preview/SKILL.md) | `make travel` / `make search`, `make check`, `make serve`, headless screenshots, the rendered-pages checkpoint |
| [commit-and-publish](commit-and-publish/SKILL.md) | Only when asked: staged files inspected, commit, push, the live pages confirmed, the report |

## Which workflow uses which skill

| Workflow | photo-intake | bilingual-story | trip-and-home-data | bilingual-page-edit | web-media | third-party-images | build-and-preview | commit-and-publish |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [update-from-latex](../workflow/update-from-latex.md) | | | | ✓ | | ✓ | ✓ | ✓ |
| [add-trip](../workflow/add-trip.md) | ✓ | ✓ | ✓ | | | | ✓ | ✓ |
| [add-home](../workflow/add-home.md) | ✓ | ✓ | ✓ | | | | ✓ | ✓ |
| [add-moments](../workflow/add-moments.md) | ✓ | ✓ | ✓ | | | | ✓ | ✓ |
| [add-note](../workflow/add-note.md) | ✓ | ✓ | ✓ | | | | ✓ | ✓ |
| [photos-first](../workflow/photos-first.md) | ✓ | ✓ | ✓ | | | | ✓ | ✓ |
| [add-research](../workflow/add-research.md) | | | | ✓ | ✓ | | ✓ | ✓ |
| [add-piano-video](../workflow/add-piano-video.md) | | | | | ✓ | | ✓ | ✓ |
| [update-images](../workflow/update-images.md) | | | | ✓ | | ✓ | ✓ | ✓ |

(photos-first uses bilingual-story when the story comes later.)

## Coverage: every guideline section, and who applies it

Every `##` and `###` section of `guideline/` has a row. A skill named in a row
links that section in its *Rules applied* or steps (`make check` verifies
both: no section is missing, and no row names a skill that does not link it).
"Reference only" sections constrain code and CSS changes, which have no
workflow (see [workflow/README.md](../workflow/README.md#which-workflow)).

| Guideline section | Skills | Also in workflows / notes |
| --- | --- | --- |
| [README: Precedence](../guideline/README.md#precedence) | — | Applies to every skill and workflow; restated as the layer order above |
| [chinese §1 What is translated](../guideline/chinese.md#1-what-is-translated-and-what-is-not) | [bilingual-page-edit](bilingual-page-edit/SKILL.md) | update-from-latex 4 |
| [chinese §2 Writing conventions](../guideline/chinese.md#2-writing-conventions) | [bilingual-page-edit](bilingual-page-edit/SKILL.md), [bilingual-story](bilingual-story/SKILL.md) | |
| [chinese §3 Fonts](../guideline/chinese.md#3-fonts) | [bilingual-page-edit](bilingual-page-edit/SKILL.md) | Also binding for CSS changes |
| [chinese §4 Script strings](../guideline/chinese.md#4-script-strings) | [bilingual-page-edit](bilingual-page-edit/SKILL.md) | Also binding for changes to `app.js`, `globe.js`, `build_travel.py` |
| [chinese §5 Glossary](../guideline/chinese.md#5-glossary-see-also-6-for-travel-stories) | [bilingual-page-edit](bilingual-page-edit/SKILL.md), [bilingual-story](bilingual-story/SKILL.md) | add-research 3 |
| [chinese §5 Section headings and labels](../guideline/chinese.md#section-headings-and-labels) | — | Reference: part of the §5 glossary used by bilingual-page-edit |
| [chinese §5 Positions and roles](../guideline/chinese.md#positions-and-roles) | — | Reference: part of the §5 glossary |
| [chinese §5 Degrees and education](../guideline/chinese.md#degrees-and-education) | — | Reference: part of the §5 glossary |
| [chinese §5 Institutions](../guideline/chinese.md#institutions) | — | Reference: part of the §5 glossary |
| [chinese §5 Funding and awards](../guideline/chinese.md#funding-and-awards) | — | Reference: part of the §5 glossary |
| [chinese §5 Courses](../guideline/chinese.md#courses) | — | Reference: part of the §5 glossary |
| [chinese §5 Publications and technical terms](../guideline/chinese.md#publications-and-technical-terms) | — | Reference: part of the §5 glossary (research themes too) |
| [chinese §5 Pages and showcase sections](../guideline/chinese.md#pages-and-showcase-sections) | — | Reference: part of the §5 glossary |
| [chinese §6 Polishing and translating stories](../guideline/chinese.md#6-polishing-and-translating-travel-stories) | [bilingual-story](bilingual-story/SKILL.md), [photo-intake](photo-intake/SKILL.md) | Captions in photo-intake |
| [chinese §6 Voice of the Life pages](../guideline/chinese.md#voice-of-the-life-pages) | [bilingual-story](bilingual-story/SKILL.md) | |
| [chinese §6 Translating and captions](../guideline/chinese.md#translating-and-captions) | [bilingual-story](bilingual-story/SKILL.md), [photo-intake](photo-intake/SKILL.md) | |
| [content §1 Source of truth](../guideline/content.md#1-source-of-truth) | [bilingual-page-edit](bilingual-page-edit/SKILL.md), [trip-and-home-data](trip-and-home-data/SKILL.md) | update-from-latex 1–2, add-research 1 |
| [content §2 Section mapping](../guideline/content.md#2-section-mapping) | [bilingual-page-edit](bilingual-page-edit/SKILL.md) | update-from-latex 2 |
| [content §2a Extras for the web](../guideline/content.md#2a-facts-from-the-latex-extras-for-the-web) | [bilingual-page-edit](bilingual-page-edit/SKILL.md), [third-party-images](third-party-images/SKILL.md) | update-from-latex 2 (the table) |
| [content §3 Numbers kept in sync](../guideline/content.md#3-numbers-that-must-be-kept-in-sync-by-hand) | [bilingual-page-edit](bilingual-page-edit/SKILL.md), [build-and-preview](build-and-preview/SKILL.md) | update-from-latex 5, add-research 6 |
| [content §4 Editorial conventions](../guideline/content.md#4-editorial-conventions-both-languages) | [bilingual-page-edit](bilingual-page-edit/SKILL.md), [bilingual-story](bilingual-story/SKILL.md) | |
| [content §5 Web-only content](../guideline/content.md#5-web-only-content-that-is-allowed) | [bilingual-page-edit](bilingual-page-edit/SKILL.md) | |
| [content §6 Metadata](../guideline/content.md#6-metadata-to-keep-in-step-with-content) | [bilingual-page-edit](bilingual-page-edit/SKILL.md) | |
| [content §7 Showcase pages](../guideline/content.md#7-showcase-pages-research-and-life) | [photo-intake](photo-intake/SKILL.md), [bilingual-story](bilingual-story/SKILL.md), [trip-and-home-data](trip-and-home-data/SKILL.md) | |
| [content §7 References in stories](../guideline/content.md#references-in-stories) | [bilingual-story](bilingual-story/SKILL.md), [trip-and-home-data](trip-and-home-data/SKILL.md) | |
| [content §7 Research page](../guideline/content.md#research-page) | [web-media](web-media/SKILL.md) | add-research |
| [content §7 Introductions](../guideline/content.md#introductions-life-page) | [bilingual-story](bilingual-story/SKILL.md) | |
| [content §7 Piano](../guideline/content.md#piano-life-page) | [web-media](web-media/SKILL.md) | add-piano-video |
| [content §7 The art of everyday life](../guideline/content.md#the-art-of-everyday-life-life-page) | [trip-and-home-data](trip-and-home-data/SKILL.md) | add-note |
| [content §7 Homes](../guideline/content.md#homes-life-page) | [bilingual-story](bilingual-story/SKILL.md), [trip-and-home-data](trip-and-home-data/SKILL.md) | add-home, add-moments |
| [content §7 Travel](../guideline/content.md#travel-life-page) | [trip-and-home-data](trip-and-home-data/SKILL.md) | add-trip, photos-first |
| [design §1 Principles](../guideline/design.md#1-principles) | [bilingual-page-edit](bilingual-page-edit/SKILL.md) | |
| [design §2 Colour tokens](../guideline/design.md#2-colour-tokens) | — | Reference only: CSS changes (no workflow) |
| [design §3 Typography](../guideline/design.md#3-typography) | — | Reference only: CSS changes |
| [design §3 Type scale](../guideline/design.md#type-scale) | — | Reference only: CSS changes |
| [design §4 Layout and spacing](../guideline/design.md#4-layout-and-spacing) | — | Reference only: CSS changes |
| [design §4 Breakpoints](../guideline/design.md#breakpoints) | [build-and-preview](build-and-preview/SKILL.md) | Phone and desktop checks |
| [design §4 Shadows](../guideline/design.md#shadows) | — | Reference only: CSS changes |
| [design §5 Components](../guideline/design.md#5-components) | [bilingual-page-edit](bilingual-page-edit/SKILL.md), [build-and-preview](build-and-preview/SKILL.md) | Markup in editing-recipes |
| [design §5 Pages and navigation](../guideline/design.md#pages-and-navigation) | [bilingual-page-edit](bilingual-page-edit/SKILL.md) | A new page or section |
| [design §5 Component classes](../guideline/design.md#component-classes) | [bilingual-page-edit](bilingual-page-edit/SKILL.md) | |
| [design §5 Travel globe](../guideline/design.md#travel-globe) | [build-and-preview](build-and-preview/SKILL.md) | add-trip 8, add-home 9 |
| [design §5 Homes, moments, repeat visits](../guideline/design.md#homes-moments-and-repeat-visits) | [trip-and-home-data](trip-and-home-data/SKILL.md) | add-home, add-moments |
| [design §5 Travel timeline](../guideline/design.md#travel-timeline) | [build-and-preview](build-and-preview/SKILL.md) | add-trip 8 |
| [design §5 Collaboration logo cloud](../guideline/design.md#collaboration-logo-cloud) | [third-party-images](third-party-images/SKILL.md) | |
| [design §5 Logos, award photos, covers](../guideline/design.md#logos-award-photos-and-journal-covers) | [third-party-images](third-party-images/SKILL.md) | update-images |
| [design §5 Media budgets](../guideline/design.md#media-budgets) | [web-media](web-media/SKILL.md), [third-party-images](third-party-images/SKILL.md), [build-and-preview](build-and-preview/SKILL.md) | Done-when lists of add-trip, add-home, add-moments, add-research |
| [design §6 Motion](../guideline/design.md#6-motion) | [web-media](web-media/SKILL.md), [build-and-preview](build-and-preview/SKILL.md) | |
| [design §7 Print](../guideline/design.md#7-print-a4) | [build-and-preview](build-and-preview/SKILL.md) | update-from-latex 8 |
| [design §8 Accessibility](../guideline/design.md#8-accessibility) | [bilingual-page-edit](bilingual-page-edit/SKILL.md), [build-and-preview](build-and-preview/SKILL.md) | |
| [privacy: Never publish](../guideline/privacy.md#never-publish) | [photo-intake](photo-intake/SKILL.md), [bilingual-page-edit](bilingual-page-edit/SKILL.md), [third-party-images](third-party-images/SKILL.md), [commit-and-publish](commit-and-publish/SKILL.md) | update-from-latex 1–2 |
| [privacy: May publish](../guideline/privacy.md#may-publish) | [bilingual-page-edit](bilingual-page-edit/SKILL.md), [third-party-images](third-party-images/SKILL.md) | |
| [privacy: Photos, videos and embeds](../guideline/privacy.md#photos-videos-and-embeds) | [photo-intake](photo-intake/SKILL.md), [bilingual-story](bilingual-story/SKILL.md), [trip-and-home-data](trip-and-home-data/SKILL.md), [web-media](web-media/SKILL.md), [third-party-images](third-party-images/SKILL.md), [build-and-preview](build-and-preview/SKILL.md), [commit-and-publish](commit-and-publish/SKILL.md) | |
| [privacy: The PDFs](../guideline/privacy.md#the-pdfs) | [commit-and-publish](commit-and-publish/SKILL.md) | update-from-latex 6 |
| [privacy: When unsure](../guideline/privacy.md#when-unsure) | [photo-intake](photo-intake/SKILL.md) | workflow/README rule 5 |

## Where the old workflow text went

The workflows used to spell out these procedures themselves. Each block now
lives in one place; the workflows link to it.

| Was written out in | Now in |
| --- | --- |
| add-trip 5, add-home 5, add-moments 3, photos-first 1–4 (originals, EXIF, contact sheet, screening, names, captions) | [photo-intake](photo-intake/SKILL.md) |
| add-trip 2–4, add-home 3, add-moments 2 (polish, translate, references, facts, texts checkpoint) | [bilingual-story](bilingual-story/SKILL.md) |
| add-trip slug and "Been there before?" rules, add-trip 6, add-home 6–7, photos-first 5–6 | [trip-and-home-data](trip-and-home-data/SKILL.md) |
| update-from-latex 3–5 (English page, Chinese page, numbers) | [bilingual-page-edit](bilingual-page-edit/SKILL.md) |
| add-research 2, add-piano-video 4 (encoding, thumbnail) | [web-media](web-media/SKILL.md) |
| update-images rules, specifications and steps 1–6; update-from-latex 2 (collaborator portraits) | [third-party-images](third-party-images/SKILL.md) |
| add-trip 8–9, update-from-latex 7–8 (what `make check` checks), every workflow's check and look step | [build-and-preview](build-and-preview/SKILL.md) |
| update-from-latex 9, every "commit and push only if the owner asks" | [commit-and-publish](commit-and-publish/SKILL.md) |

What stays in a workflow is what only that request needs: its inputs, the
order of the skills, its checkpoints, its "Done when" list and how to change
or remove what it made.
