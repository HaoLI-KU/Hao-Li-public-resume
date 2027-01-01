---
name: bilingual-story
description: Turn the owner's own words (a trip story, a home intro or a dated moment, in Chinese, English or mixed) into a polished Chinese text and a natural British English translation, with official reference links and checked facts. Use for add-trip, add-home, add-moments and photos-first stories.
---

# Bilingual story

The owner writes impressions quickly, usually in Chinese. This skill keeps
their voice, feelings and insights, fixes the language, links the places they
name to official pages, corrects facts against those pages, and produces the
two texts the build reads.

## Inputs

- The owner's words, from chat or from a draft file.
- Where the texts go:

| Kind | Draft (git-ignored) | Output |
| --- | --- | --- |
| Trip | `content/travel/<slug>/inbox/draft.zh.md` | `story.zh.md`, `story.en.md` |
| Home intro | `content/places/<key>/inbox/draft.zh.md` | `story.zh.md`, `story.en.md` |
| Topic intro | `content/living/<key>/inbox/draft.zh.md` | `story.zh.md`, `story.en.md` |
| Note | `content/living/<key>/inbox/notes-draft.zh.md` | an entry in `notes.zh.md` and `notes.en.md` |
| Moment | `content/places/<key>/inbox/moments-draft.zh.md`, one `## yyyy-mm-dd · title` per moment | an entry in `moments.zh.md` and `moments.en.md` |

## Steps

1. **Save the owner's words unchanged** in the draft file (append for
   moments). Words sent in chat are copied there verbatim before any editing.
   Dictated drafts contain homophone slips (生源 for 申园, 4行 for 四行, a
   word that makes no sense in context) and sometimes a spliced paragraph.
   Restore the order silently, but list every guessed word or name for the
   owner at the checkpoint; never fix a proper name without saying so.
2. **Facts against the CV.** A home's years, a work trip's event and any
   contribution must agree with `../LI-Hao-Resume/CV_EN/CV_HaoLi_EN.tex`. Use
   the CV's wording; report a mismatch instead of guessing. A contribution not
   in the LaTeX is not mentioned.
3. **Polish the Chinese**
   ([chinese.md §6](../../guideline/chinese.md#6-polishing-and-translating-travel-stories),
   writing conventions [§2](../../guideline/chinese.md#2-writing-conventions)):
   keep the owner's voice, facts, first person, feelings, opinions and humour;
   fix grammar, flow and punctuation; write in the
   [voice of the Life pages](../../guideline/chinese.md#voice-of-the-life-pages);
   add no history, prices, opening hours or anecdotes.
   - **Trip and home intro:** short sections with `##` headings.
   - **Home intro:** life in the city over the whole period; a dated episode
     (the arrival, a festival, a visit) belongs in a moment instead.
   - **Moment:** a short title after the date (a few words); the first
     paragraph stands alone, because the card shows its first two lines; a
     long moment may have `###` chapters.
4. **Translate** into natural British English, paragraph for paragraph, same
   headings, same photos in the same order
   ([§6, Translating and captions](../../guideline/chinese.md#translating-and-captions)).
5. **References and facts**
   ([content.md, References in stories](../../guideline/content.md#references-in-stories)):
   - link each named museum, sight, venue, exhibition, conference or
     institution at its first mention, in both texts, with the same places in
     both;
   - open every link before proposing it: `curl -sIL -o /dev/null -w '%{http_code}' <url>`
     must give 200, the page must belong to the place itself, https only, no
     tracking parameters;
   - a place the owner only describes ("the modern art museum"): propose the
     official name and link and let the owner confirm;
   - a place with no official website (a shop, a restaurant) is named, with its
     own English name if it has one, but not linked; the link counts of both
     languages still match;
   - check every factual statement in the draft against the linked page and
     write it as the page gives it (the official version replaces the owner's
     memory); list each correction with its source;
   - compare the draft with the photos' date, place and content: a "Christmas
     Eve" turned out to be the tree lighting on 15 November, and "ducks" were
     gulls. Write what the photos show and list the change;
   - write guesses and hearsay as such, and leave out what no source supports
     ([content.md, References in stories](../../guideline/content.md#references-in-stories)).
6. **People and places in the text**
   ([privacy.md](../../guideline/privacy.md#photos-videos-and-embeds)):
   - companions and family members are "my wife", "my cousin", "friends", as
     the owner writes, never a name;
   - other people's family matters and what their belongings cost are told in
     general terms;
   - friends, neighbours and children are never named, and colleagues only
     when the owner says so;
   - name no accommodation, address, host or neighbourhood that pins down a
     home, and never link to one.

   Flag anything borderline.
7. **Place the photos** from [photo-intake](../photo-intake/SKILL.md) as
   `![caption](name.jpg)` lines, on their own paragraph; consecutive lines
   form one grid. Both languages list the same photos in the same order
   ([editing-recipes.md, story Markdown](../../workflow/editing-recipes.md#trip-tripjson-and-story-markdown)).
8. ⏸ **Texts checkpoint.** Show the owner:
   - both texts in full;
   - a table of every link: name · URL · why it is the official page (a
     Wikipedia fallback is flagged);
   - every corrected or added fact, with its source;
   - what was imagined (thoughts of objects, comparisons), so that the owner can
     strike it;
   - anything flagged in step 6.

   Apply the owner's corrections, then continue in the calling workflow.

The moments draft may be emptied once the moments are published.

## Done when

- [ ] the owner's words are saved unchanged in the draft
- [ ] both texts exist, with the same sections, links and photos
- [ ] every link was opened; every fact correction was listed with its source
- [ ] the owner approved both texts

## Rules applied

- [chinese.md §6, Polishing and translating travel stories](../../guideline/chinese.md#6-polishing-and-translating-travel-stories) ·
  [§2, Writing conventions](../../guideline/chinese.md#2-writing-conventions) ·
  [§5, Glossary](../../guideline/chinese.md#5-glossary-see-also-6-for-travel-stories)
- [content.md, References in stories](../../guideline/content.md#references-in-stories) ·
  [§4, Editorial conventions](../../guideline/content.md#4-editorial-conventions-both-languages) ·
  [§7, Showcase pages](../../guideline/content.md#7-showcase-pages-research-and-life) ·
  [Introductions](../../guideline/content.md#introductions-life-page) ·
  [Homes](../../guideline/content.md#homes-life-page)
- [privacy.md, Photos, videos and embeds](../../guideline/privacy.md#photos-videos-and-embeds)
- [AGENTS.md hard rule 1, Each section has one source](../../AGENTS.md#hard-rules)
