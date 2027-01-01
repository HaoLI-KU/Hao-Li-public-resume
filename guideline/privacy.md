# Privacy guideline

The LaTeX CV is written for job applications and contains information that
should not be on a public, search-indexed web page. This file decides what
crosses over. It applies to every page (home, research, publications and life in both
languages), the trip and home pages,
their `<head>` metadata (JSON-LD, Open Graph), the print-only contact line and
every file under `assets/media/`.

`make check` fails if a page contains the phone number, a `tel:` link, a
`telephone` field or salary wording, if a JPEG under `assets/media/` still has
EXIF/XMP metadata, or if a file under an `inbox/` folder is tracked by git.
The other rules are checked by review.

## Never publish

| Item | In LaTeX | On the web |
| --- | --- | --- |
| Mobile phone number | `\mobile` / `\phone` in the header | Omitted everywhere: contact list, JSON-LD, print line |
| Personal salary | JSPS fellowship "as salary" / 个人补助 | Omitted. Only the research-fund amount and the grant ID are shown |
| Teaching evaluation scores | `(3.67/4.0)`, `(3.75/4.0)` and the note about evaluations | Omitted |
| Anything commented out | Lines starting with `%` | Never published, e.g. the "Research Projects" Notion links, "Under Preparation" manuscripts, prospective or future positions, extra collaborators |
| Anything inside `\begin{comment}` | Cover letters (EN and CN), Piano Playing | Never published, including their content: target positions, funding plans, proposal titles, application text. (The Piano block on the web comes from the public Notion homepage and YouTube, not from this LaTeX block) |
| Confidential industrial partners | The 2026 multi-scale topology optimisation project (Industrial Project) | No company name and no link: list it as *Industrial Project* / 工业合作项目 only, on the pages and in the PDFs. Never write the partner's name in this repository, not even in docs or checks |
| Unannounced plans | e.g. planned grant applications, planned positions | Never published, even if they appear in uncommented LaTeX prose. Ask the owner first |

## May publish

| Item | Notes |
| --- | --- |
| Name, job title, affiliation, research focus | |
| University email `hli@sdu.dk` | The main contact channel |
| Campus address and office (`Campusvej 55, 5230 Odense, Denmark` / `Tekniske Fakultet, Ø32-602-3`) | Approved by the owner |
| Portrait `assets/img/hao-li.jpg` | Approved by the owner; web only |
| Scholarly identifiers | Google Scholar, ORCID, Web of Science, Scopus |
| Homepage links | The LaTeX homepage is this site itself (EN root, zh `/zh/`), so Contact links the SDU researcher profile instead, in both languages (approved by the owner; not in the LaTeX since commit 1cbaa37). No Notion link |
| Published and under-review work, talks, patents, awards | Under-review papers only once the LaTeX lists them as submitted |
| Grant titles, amounts (excluding salary) and grant IDs | |
| Collaborator names and public profile links | As listed in the LaTeX. Portraits only as in the photo rules below |
| Teaching: course names, levels, links | Without scores |
| Supervised students' names | As listed in the LaTeX's Student Supervision / 学生指导, with level, project title and years (owner decision, 2026-12-05: the names were already public in the PDF CV). Commented-out lines stay unpublished |
| TOEFL score and the Huawei Cup prize (Chinese page) | In the Chinese LaTeX's 其他证书; approved by the owner |
| Research animations and figures | From the public Notion homepage or supplied by the owner |
| Piano performance videos | Public YouTube videos on the owner's channel |
| Travel stories and photos | As approved by the owner at the add-trip checkpoints; photos showing the owner are fine |
| Home intros and moments | As approved by the owner at the add-home and add-moments checkpoints; same photo rules as trips |

## Photos, videos and embeds

| Rule | How |
| --- | --- |
| **No metadata.** Published images and clips carry no EXIF, GPS, camera or owner data (phone videos keep GPS and the capture time in separate metadata tracks) | Every encoder strips it: `make travel` (photos `-strip`; clips keep only the video and sound streams, `-map_metadata -1`), `tools/encode_media.sh`; `make check` fails otherwise |
| **Names in the picture.** A name printed or written on a label, receipt, form, certificate, badge or screen is part of the photo: a companion's or a child's name is blurred, like a signature. One exception by owner decision (2027-01-01): the name plate in the "Five guys" office shelf photo stays readable | The agent reads every legible word in each chosen photo at the checkpoint (example: the perfume sheet and label, 2026-12) |
| **Originals stay local.** Drafts and original photos live in `content/**/inbox/` | Git-ignored; `make check` fails if one is tracked |
| **No other identifiable people** in travel photos, unless the owner approves that photo | The agent views every photo, crops or drops those with faces of companions, hosts or passers-by, and lists borderline cases at the checkpoint. Tiny, unrecognisable figures in the distance are fine |
| **Companions are never named.** Stories say "we", "my wife", "friends" as the owner writes them | No names, no tags, no faces without approval |
| **Family members are never named** (owner decision, December 2026). Stories say "my wife", "my cousin" | No names in texts, captions, file names or alt text |
| **Other people's private matters stay general.** The family affairs of landlords, friends or hosts, and what their belongings cost, are told in general terms (owner decision, 2027-01-01) | The agent softens such a sentence and lists it at the texts checkpoint |
| **Collaborator portraits** only from pages the person or their institution publishes (homepage, university or lab profile, their own Google Scholar or GitHub picture); never LinkedIn or social media | The owner confirms each photo is the right person before it is published; every source is logged in `content/collaborators/sources.md`; a photo is removed at once if the person asks; no photo → initials |
| **Logos, journal covers and news photos** only from the organisation's, publisher's or university's own pages, or from Wikimedia Commons; logos only for affiliations and partners named in the CV, never implying endorsement | The owner approves each image before it is published; every source is logged in `content/images/sources.md` (`make check` fails for an unlogged or unapproved file); the confidential industrial partner has no logo, node or name anywhere |
| **No precise private locations.** Pins sit on the city centre, not on a hotel or a home; stories name no accommodation, address or host, and never link to them (no booking, Airbnb or host pages) | Coordinates with 4 decimals of the city centre; reference links only to public places and events ([content.md](content.md#references-in-stories)) |
| **Home pages and moments** (cities the owner lived in) give the city and years only: no address, street, building, neighbourhood that pins down the flat, or photo of the home, its door, street sign, house number or a window view that identifies it. Moments name no friends, neighbours or children; colleagues are named only when the owner says so (owner decision, 2026-12-05); a companion is "my wife", never a name, and a companion's handwritten name or signature in a photo is blurred. A photo of other people that the owner chooses counts as the owner's approval of that photo | The agent checks every photo and sentence at the add-home and add-moments checkpoints; the house pin sits on the city centre |
| **No third-party requests before consent.** YouTube loads only after a click, from `youtube-nocookie.com`; thumbnails are self-hosted | The `.yt` facade in `app.js` |
| **Clips play only when asked.** A clip in a story or moment loads nothing and plays nothing, sound included, before the visitor presses play; footage of an exhibit or a screen says so in its caption | `<video controls preload="none" playsinline poster>` from `make travel`; `make check` fails otherwise |
| **No tracking** | No analytics, pixels or embeds that load on page view |

## The PDFs

**The two CV PDFs are not redacted.** `assets/files/CV_HaoLi_EN.pdf` and
`CV_HaoLi_CN.pdf` are compiled unchanged from the LaTeX. They therefore contain
the phone number and the salary. The owner has accepted this. If that changes,
the fix belongs in the LaTeX header, followed by `make tex tex-cn`. Do not
post-process the PDFs.

**Any other PDF** (for example the newsletter page on an award card) is
published only when the owner supplies it. The agent first reads every page,
the text layer and the document metadata against the tables above, and reports
anything doubtful to the owner.

## When unsure

Leave it out and ask the owner. Removing something from the web later does not
remove it from search-engine caches or the git history.
