# Content guideline

## 1. Source of truth

The site has four pages per language (home, research, publications, life;
Chinese under `zh/`) and three content sources. Each section has exactly one:

| Content | Source | Workflow |
| --- | --- | --- |
| Home page (hero, 01–11, including 05 Selected publications), publications page, both PDFs | The LaTeX CV (this chapter) | [update-from-latex.md](../workflow/update-from-latex.md) |
| Research page (animations, project texts) | The owner's public Notion page, or media and text the owner supplies | [add-research.md](../workflow/add-research.md) |
| Life page: piano videos | The owner's YouTube links | [add-piano-video.md](../workflow/add-piano-video.md) |
| Life page: travel globe and trip pages | `content/travel/<slug>/`, written from the owner's drafts and photos | [add-trip.md](../workflow/add-trip.md) |
| Life page: the art of everyday life (topics and their notes) | `content/living/<key>/`, from the owner's drafts and photos | [add-note.md](../workflow/add-note.md) |
| Life page: homes (cities lived in, the hometown) and their moments | `content/places/<key>/`, from the owner's drafts and photos; years checked against the CV | [add-home.md](../workflow/add-home.md), [add-moments.md](../workflow/add-moments.md) |

The showcase pages (research, life) follow [§7](#7-showcase-pages-research-and-life).
The rest of this chapter is about the LaTeX.

The CV sections mirror the LaTeX CV in the private repository
`LI-Hao-Resume`, normally checked out next to this one as `../LI-Hao-Resume`:

| Pages | Facts come from | Wording comes from |
| --- | --- | --- |
| `index.html`, `publications/index.html` (English) | `CV_EN/CV_HaoLi_EN.tex` | `CV_EN/CV_HaoLi_EN.tex` |
| `zh/index.html`, `zh/publications/index.html` (Chinese) | `CV_EN/CV_HaoLi_EN.tex` | `CV_CN/CV_HaoLi_CN.tex` |

Rules:

1. **LaTeX → web, never the reverse.** Every fact on a page (date, title,
   amount, count, name, link) must exist in the LaTeX source. If something
   needs to change, it changes in LaTeX first and the web follows.
2. **The English LaTeX decides facts for both languages.** The Chinese LaTeX
   sometimes lags or disagrees, for example on amounts, dates or missing
   talks. In that case the Chinese page uses the English fact with Chinese
   wording.
3. **Report, don't propagate, LaTeX errors.** If the LaTeX has an obvious typo
   (a misspelled author name, a duplicated word, an inconsistent conference
   acronym) or the two LaTeX files conflict, use the correct form on the web
   and tell the owner, so the LaTeX can be fixed. Never invent a correction you
   cannot verify; ask instead.
4. **Privacy filter last.** After mapping content, apply
   [privacy.md](privacy.md). Some LaTeX content is deliberately not published.
5. **Commented-out LaTeX is never published.** This covers anything after `%`
   and anything inside `\begin{comment} … \end{comment}`.
6. **No legacy files.** When something is renamed, replaced or no longer
   used, delete the old version: no redirect pages, no stubs, no unused
   images. Old links may break (owner decision; [AGENTS.md](../AGENTS.md)).

## 2. Section mapping

The home page groups the LaTeX sections into 11 numbered blocks; the full
publication record has its own page, and the home page shows a selection of
it. The research and life pages are not in the LaTeX. On every page the
section ids, order and publication tabs must be identical in both languages
(`make check` enforces this).

| Page | # | Web section id | English LaTeX source | Chinese LaTeX source |
| --- | --- | --- | --- | --- |
| home | hero | `.hero` | Header (`\title`, `\address`, `\email`), Publication Overview metrics | Header, 发表情况 |
| home | 01 | `#profile` | Profile | 个人简介 |
| home | 02 | `#experience` | Current Position; Professional Experience → Research Positions, Research Stays | 当前职位; 学术经历 → 研究, 访问学者 |
| home | 03 | `#education` | Education | 教育背景 |
| home | 04 | `#funding` | Funding → Principal Investigator, Contributor, Travel Grants | 基金项目 → 项目主持人, 项目参与人, 差旅资助 (the 2026 Industrial Project has no partner name or link; see privacy.md) |
| home | 05 | `#publications` | Selected publications: 5–8 journal articles chosen by the owner, copied from the publications page | (same) |
| home | 06 | `#teaching` | Professional Experience → Teaching Activities; Pedagogical Skills; Student Supervision | 学术经历 → 教学; 教学能力; 学生指导 |
| home | 07 | `#awards` | Prizes & Awards; Granted Patents | 获奖情况; 专利; 其他证书 (zh page only) |
| home | 08 | `#skills` | Scientific & Pedagogical Skills → Scientific Skills | 科研与教学能力 → 科研能力 |
| home | 09 | `#service` | Academic Services → Peer Review, Memberships, Conference Organisation | 学术兼职 |
| home | 10 | `#collaborations` | International Collaborations | 国际合作 |
| home | 11 | `#contact` | Header (email, address) + scholarly IDs; the globe row links the SDU researcher profile (owner-approved, see privacy.md), because the LaTeX homepage is this site | Header |
| publications | 01 | `#overview` | Publication Overview | 发表情况 |
| publications | 02 | `#browse` | Peer-Reviewed Journal Publications (Under Review, Published); Contributions to Books; Invited Talks; Conference Engagement (Proceedings, Oral Presentations) | 期刊论文; 专著章节; 受邀报告; 学术会议 |
| research | 01–05 | `#multiscale`, `#time-dependent`, `#density`, `#level-set`, `#cooling-channels` | *(not in the LaTeX: see §7)* | |
| life | 01–04 | `#piano`, `#homes`, `#living`, `#travel` | *(not in the LaTeX: see §7)* | |

**Selected publications.** The owner chooses the papers (by their LaTeX
number). Each is an exact copy of its `li.pub` on the publications page, with
`data-featured` added; `make check` compares them, so when a featured paper
changes in the LaTeX, copy it again after updating the publications page.

### 2a. Facts from the LaTeX, extras for the web

The LaTeX CV stays plain text, as a professional CV should. The web page shows
the **same facts** and adds **web extras**: pictures and interactive parts
that the LaTeX never contains. Every sync from the LaTeX carries the facts
*and* checks whether an extra must follow
([update-from-latex.md, step 2](../workflow/update-from-latex.md#2-map-each-change-to-the-page)).

| Section | Facts from | Web extras (web only) | Extras come from |
| --- | --- | --- | --- |
| Hero | LaTeX | portrait, MSOE link, counters | owner (portrait); LaTeX link |
| 01 Profile | LaTeX | keyword chips, highlight cards (§5) | restated from the LaTeX |
| 02 Experience | LaTeX | institution logos; `data-org` for the logo cloud | [update-images.md](../workflow/update-images.md), `orgs.json` |
| 03 Education | LaTeX | institution logos; `data-org` | [update-images.md](../workflow/update-images.md), `orgs.json` |
| 04 Funding | LaTeX | `data-org` on industrial grants (never the confidential partner) | `orgs.json` |
| 05 Selected publications | LaTeX (via the publications page) | the owner's choice of papers | owner |
| 06 Teaching | LaTeX | none: plain text, students named as in the LaTeX | — |
| 07 Awards | LaTeX | news photo on awards that have a news page | [update-images.md](../workflow/update-images.md) |
| 08 Skills | LaTeX | toolbox chips (§5) | restated from the LaTeX |
| 09 Service | LaTeX | journal cover wall (covers, or the venue's logo) | [update-images.md](../workflow/update-images.md) |
| 10 Collaborations | LaTeX | portraits; the floating logo cloud | [update-from-latex.md](../workflow/update-from-latex.md) (portraits), [update-images.md](../workflow/update-images.md), `orgs.json` |
| 11 Contact | LaTeX | profile links (§5) | owner-approved (privacy.md) |
| Publications page | LaTeX | tabs, search, year filter (no pictures) | — |
| Research page | Notion / owner | animations, stills, project dialogs | [add-research.md](../workflow/add-research.md) |
| Life page | owner | everything: piano videos, trips, homes, globe, timeline | [add-piano-video.md](../workflow/add-piano-video.md), [add-trip.md](../workflow/add-trip.md), [add-home.md](../workflow/add-home.md) |

Rules for extras:

- An extra never adds a fact. A logo, cover or photo only illustrates
  something the LaTeX already says.
- Pictures come only from official sources (the organisation's, publisher's
  or person's own pages, or Wikimedia Commons), are approved by the owner and
  are logged (`content/images/sources.md`, `content/collaborators/sources.md`).
- An extra that loses its fact goes too: a removed position takes its logo
  and `data-org` with it, unless another entry still uses them.

Publication tabs, in this order: `journal`, `review`, `books`, `invited`,
`conference`, `talks`.

Sections that exist in only one LaTeX file appear only on that language's
page. At present the only case is 其他证书 (TOEFL, Huawei Cup), shown in
`#awards` on the Chinese page.

## 3. Numbers that must be kept in sync by hand

Nothing on the pages is computed from data files, so update every one of these
when the LaTeX changes, in **both** languages:

| What | Page | Where |
| --- | --- | --- |
| Google Scholar publications, citations, h-index, i10-index | home, publications | Hero `.stat` (`data-count` attribute **and** text); `#overview .metric__value` and the lead paragraph under the metrics |
| Web of Science / Scopus counts and h-index | publications | `.profile-links` in `#overview` |
| "As of" month | publications, every page | Lead paragraph in `#overview`; footer "Last updated" on all eight pages |
| First/corresponding totals (articles, average citations, conference papers, presentations) | publications | Lead paragraph in `#overview` |
| Items per publication type | publications | `.tab__count`, `.pub-panel__title (n)`, the initial `#pubCount` text for the journal tab |
| Talks per year | publications | `.talk-year__label` |
| Grants as PI / contributor | home | `#funding .section__note` |
| Awards and patents | home | `#awards .section__note` |
| Manuscripts reviewed per venue, total and venue count | home | `.journal-grid .count`, `#service .section__note` (the total is the sum of the venue counts) |
| Research projects | research | page eyebrow ("18 projects" / "18 个项目"), `.project__count` per card |

The trip list, the home cards and their counts ("3 visits", "7 moments") on
the life page and the home pages are generated by `make travel`; they need no hand counting.

## 4. Editorial conventions (both languages)

- **Numbering.** Publications and talks keep the LaTeX numbers `[n]`, descending
  within each category, exactly as in the LaTeX. Never renumber.
- **Own name.** Wrap the author's name in author lists with
  `<span class="me">Li, H.</span>` (Chinese patent line: `<span class="me">李昊</span>`).
- **Publication attributes.**
  - `data-year="YYYY"` on every dated `li.pub` and `li.talk`. The year filter is
    built from these automatically.
  - `data-first="1"` when Hao Li is first **or** corresponding author, otherwise
    `data-first="0"`. Add `data-role="first"` or `data-role="corresponding"` for
    clarity.
  - Badges: `First author`, `Corresponding` or `Under review` (zh: `第一作者`,
    `通讯作者`, `在审`). A badge must agree with `data-first`.
- **Bibliographic text stays as in the LaTeX.** Keep titles, author lists,
  journals, volumes and DOIs verbatim. Formatting may be adapted: an en dash
  for page ranges, `doi:` link labels, journal names in italics, and tracking
  parameters (`srsltid`, `feature=youtu.be`) stripped from URLs.
- **Dates.** `YYYY/MM – YYYY/MM` with a spaced en dash and four-digit years
  (the LaTeX's `2023/10--25/09` becomes `2023/10 – 2025/09`). Use "now" for an
  open end (zh: `至今`).
- **Links.** External links use `target="_blank" rel="noopener"`. Prefer the DOI
  link for papers. Use the LaTeX link text where it exists (News, Link,
  YouTube; zh: 资讯, 链接).
- **Currency.** The English page uses symbols as the English LaTeX does
  (`€214,934`, `¥21,460,000 (€133,900)`). The Chinese page uses ISO codes with a
  CNY conversion, as the Chinese LaTeX does (`EUR 214,934 (CNY 1,690,200)`).
- **People.** Collaborators are listed alphabetically by family name. Card
  text comes from the LaTeX; a portrait is an owner-approved addition (see
  privacy.md), otherwise the card shows initials. People
  keep their Latin-script names in both languages; the exception is Chinese and
  Japanese advisors in `#education` on the Chinese page, written as in the
  Chinese LaTeX.

## 5. Web-only content that is allowed

The pages contain some presentational text that is not in the LaTeX. It is
allowed only while it **restates facts that are in the LaTeX** and adds no new
claims:

- the hero bio sentence, eyebrow and meta line
- research keyword chips and the three profile highlight cards in `#profile`
- the one-line description under the current position
- the "Toolbox" chips in `#skills` (software names taken from the skills text)
- section notes (`.section__note`) and the page eyebrows of the research,
  publications and life pages
- the lead of 05 Selected publications and its link to the publications page
- the contact-card invitation text
- the portrait photo, even though `\photo` is commented out in the LaTeX
- links to Google Scholar, ORCID, Web of Science, Scopus and the GitHub source

When the LaTeX changes, re-check this text too. For example, if the job title
changes, the hero, `jobTitle` in JSON-LD, `og:title` and the brand line must
follow.

## 6. Metadata to keep in step with content

Each page's `<head>` repeats some facts: `<title>`, `meta description`,
canonical and `hreflang` links (to the same page in the other language), Open
Graph and Twitter tags, and, on the home pages only, the JSON-LD `Person`.
Update them when the job title, affiliation or research focus changes. JSON-LD
must never contain a telephone number.

## 7. Showcase pages (Research and Life)

The LaTeX CV is a paper document; the web can also show media. The research
and life pages hold that media. They are **web-only**: not part of the A4
print (`make print` renders home and publications only), absent from the PDFs.

Rules for both showcase pages:

1. **Never contradict the CV.** A paper, award, talk or project cited in a
   research card must be in the LaTeX and on the publications page, with the same
   title and the LaTeX number (`Journal article [38]`, `Conference paper [10]`,
   `Oral presentation [49]`). Unpublished work is labelled `In progress` /
   `进行中` and carries no venue.
2. **Owner-supplied facts only.** Research summaries condense the owner's
   Notion text or the abstract of the cited paper. Trip stories and moments
   keep the owner's experiences, feelings and insights; the agent polishes and
   translates them and does not embellish (no added history, prices or
   anecdotes). Facts the draft states are checked against the official pages
   the agent links, and the official version wins; see
   [References in stories](#references-in-stories) below.
3. **Both languages.** Every card, tile, trip and moment exists in both languages, with
   identical media. Media paths, `id`s and order match.
4. **Privacy first:** [privacy.md](privacy.md#photos-videos-and-embeds).

### References in stories

The owner writes impressions, not guidebook facts. To keep the stories
professional, the agent links the places and events they mention to an
authoritative page, for trips, home intros and moments alike.

- **What is linked:** named or clearly identified museums, galleries,
  exhibitions, sights and landmarks, parks, venues, conferences, workshops and
  the institutions visited. Link the name **inline at its first mention** in
  each story (`the [Acropolis Museum](https://…)`), once per place; later
  mentions stay plain. Both languages link the same places.
- **Never linked:** accommodation (hotels, Airbnb) and hosts, restaurants,
  cafés and shops, private people, anything that locates where the owner lives
  or lived, and the confidential industrial partner.
- **Which page, in this order:**
  1. the official site of the place or the organiser (its own domain, https),
     at its stable entry page or the page for that exhibition or event;
  2. otherwise the official city or tourism-board page about it;
  3. otherwise Wikipedia (English for EN, Chinese for ZH), flagged to the
     owner at the checkpoint.

  The English story links the English version of the page and the Chinese story
  the Chinese version when the site has one; otherwise both use the same URL.
- **Clean, live URLs:** https only, no tracking parameters (`utm_…`,
  `fbclid`), no shorteners, no search-result or social-media links. The agent
  opens every link before proposing it and checks that it loads (HTTP 200) and
  belongs to the place itself. `make travel` refuses `http://`, tracking
  parameters and a different number of links in the two languages.
- **Feelings from the owner, facts from the official page** (owner decision,
  2026-12-05). The owner's draft supplies what they saw, felt and thought:
  impressions, opinions, insights, anecdotes. Factual statements in the draft
  (what a place is, its official name, who built or bought something, when,
  where) are often from memory; the agent checks each one against the
  official page it links and writes the **ground truth** from that page,
  replacing the owner's guess. It adds only the facts needed to make the
  owner's sentence correct and complete (a year, a builder, the official
  name), not extra history, prices or opening hours, and it never changes the
  owner's feelings. Places the owner only describes ("the modern art museum")
  are named once the owner confirms the identification. Every corrected or
  added fact is listed at the texts checkpoint with its source.
- **Guesses and hearsay are written as such.** An identification nobody can
  confirm is a guess in the text too ("our best guess is …"); what the owner
  was told is written as told ("our landlord says …"). A claim that no source
  supports is left out and reported to the owner. A scene from a novel or a
  legend is presented as a story, not as history.
- **Conference and other work trips** carry an `event` in `trip.json`
  ([editing-recipes.md](../workflow/editing-recipes.md#trip-tripjson-and-story-markdown)):
  the kind (conference, workshop, summer school, research stay, visit), the
  event's official name and website, and, if the owner presented there, the
  contribution exactly as the CV lists it (`Oral presentation [49]` /
  `口头报告 [49]`), linked to its DOI when the LaTeX gives one, otherwise to
  the publications page. A contribution not in the LaTeX is not mentioned
  until it is added there. The trip page shows this as one line under the
  teaser.
- **Checkpoint:** at the texts checkpoint the agent lists every link in a
  table (name · URL · why it is the authoritative page) next to the two stories.

### Research page

- Five themes, in the Notion order, each a numbered `section` (its own entry
  in the sidebar, with a short label), a 1–2 sentence lead and a grid of
  project cards. Newest project first within a theme.
- A card: poster + looping animation, year, optional chip (status or award),
  title (≤ 10 words), one sentence (≤ 25 words), paper link. The dialog adds all
  media with captions, a summary (≤ 60 words) and the citation line.
- Theme names and project titles in Chinese follow the owner's Notion
  研究方向 page; technical terms follow the glossary.
- Projects with only stock images are left out.
- The lead has no outside link. Notion remains a source for new media, not a link target.

### Introductions (life page)

The four section introductions are the owner's own words (dictated 2027-01-01)
and say how music, people and places changed them. They mention no training,
career, conference or work trip: the other pages already show the researcher
(owner decision). China is described in the homes introduction, not under
Travel. Su Dongpo, the owner's guiding spirit, stands in the art of everyday
life; facts about him are checked (governor of Hangzhou 1089–1091, which was
not an exile; exiled to Danzhou on Hainan). All texts of the Life pages follow
one [voice](chinese.md#voice-of-the-life-pages).

### Piano (life page)

- The intro is about what the piano changed in the owner, its highs and lows
  ([introductions](#introductions-life-page)).
- The section is called *Between Black and White* / 黑白之间 (owner decision,
  2027-01-01); "Piano" / 钢琴 stays in the sidebar and under the title.
- Visitors choose a composer first: drawings in order of birth, the Chinese
  pieces last. One panel is open at a time, Chopin at first. A piece is one
  video, or a title with one video per movement, in order. Composers the owner
  plays but has no video of yet are shown paler with "Coming soon" / 即将上传.
- All of it lives in `content/piano/pieces.json`; the link goes to the owner's
  YouTube channel.
- Drawings follow the loose marker style of the drawing the owner's wife made
  of them, over public-domain portraits only. Modern Chinese composers get no
  portrait (copyright): clouds and the moon stand for the Chinese pieces.
- Labels use standard repertoire names: composer, work, key, catalogue number
  (`Hob. XVI:50`, `Op. 15, D 760`), movement as a Roman numeral.

### The art of everyday life (life page)

Section 03, added 2027-01-01 (owner decision): what the owner does themselves to
make life more enjoyable and peaceful. One topic per interest, one card and one
page (`living/<key>/`) each; the first two are *Scenes in a Corner* / 一隅成景
(arranging existing things into small scenes) and *Time in a Cup* / 一盏光阴.
The latter gives coffee and tea equal weight; its notes are "lab reports" on
brewing and a search into both cultures. Names are poetic, not categories. A new interest is a new folder in `content/living/`.

- **Where a story belongs.** Something that happened in a city is a moment of
  that city. Something the owner makes, arranges or tries out is a note here,
  wherever it took place. Each story stands in one place only; the topic's
  `home` links it from the home page.
- The introduction is the owner's philosophy of the topic, in their own words;
  dated episodes are notes. Notes are called "Notes" / "笔记", never "Moments".
- What is one note: the [one-moment rule](#what-is-one-moment), with a method, a
  room or a project in place of the outing. Notes carry no themes.
- Recipes and results (beans, grind, ratio, time, taste) are the owner's own;
  never fill a gap from elsewhere.
- No prices of other people's belongings, and nothing that locates the home.

### Homes (life page)

- One card per home, current home first, then the hometown (Shanghai), then
  the owner's wife's hometown (Yichang) last. Each
  links to the home's hub page: the intro story, the moments grid, then the
  trips to that city ("Visits to …" / "去…的旅行").
- A home's years must agree with the CV. The card shows a tagline, a short
  well-known nickname of the city ("The fairy-tale city" / "童话之城"), never a
  job title: the life page is about life beyond work (owner decision,
  2026-12-06), and the roles are on the home, research and publications pages.
- The intro is about life in the city over the whole period. Dated
  episodes, the first arrival included, are moments.
  The hometown has no years; it reads "Hometown" / "故乡". The wife's
  hometown reads "My wife's hometown" / "妻子的故乡"; the wife and her family
  are never named there either.
- Moments are small dated notes from the owner's own drafts, polished and
  translated, never researched or embellished. Their dates fall within the
  home's years. They appear only on the hub page (not on the globe or the
  timeline).

#### What is one moment

One standard for every home (owner decision, 2027-01-01):

1. **One outing or occasion is one moment:** a day trip, a museum, a walk, a
   workshop, a wedding, a festival. Test: one place or event can name it in the
   title. Its ordinary stops are its chapters (`###`), and a stay of several
   days in one place is still one moment.
2. **Two separate destinations are two moments**, even on the same day.
3. **A place with a story of its own is a moment of its own**, even when it was
   a stop on a trip or has only one photo. Test: it is one particular place, and
   the text is about more than the visit: its history, or what it means to the
   owner. Examples: the old school near Yichang (the Third Front, the owner's
   grandmother), the Nordic furniture shop in Shanghai (the owner's home in
   Denmark). A place with only a sentence or two stays a chapter.
4. **Small things share one collection per visit:** things eaten, bought, tried
   or watched, and the flight home. Each gets a short chapter, in order of time.
   The collection is dated by month (`yyyy-mm`), so it stands last under its
   month, and is titled "Everyday <city> in <month>" / "八月的上海日常". In a city the
   owner lives in, there is at most one collection per month.
5. **Fewer than three photos or clips: normally a chapter**, not a card of its
   own. The exceptions are a real occasion, such as a wedding, and a place
   under rule 3.
6. **The cover shows the place or its mood at a glance:** a wide view or a
   lively scene rather than an object or an entrance. Name it with a cover line
   when it is not the first photo.
7. **The owner's wish wins.** A split or a cover they ask for is kept as it is.

### Travel (life page)

- The globe shows one pin per place (repeat visits grouped) and one house pin
  per home; the trip list next to it and the home cards in section 02 are the
  accessible, no-JavaScript and print fallback and link to each page. The
  timeline under it is built from the same lists: a band per home (none for
  the hometown) and a tile per trip.
- The intro is about how meeting people changed the owner's view of the world
  ([introductions](#introductions-life-page)).
- Trip pages: kicker (Travel · country · dates), place as the title, a teaser,
  a cover photo, the story with photo grids. Dates come from `trip.json`; the
  build formats them (`27–29 March 2026` / `2026 年 3 月 27–29 日`).
