# CLAUDE.md

@AGENTS.md

## Notes for Claude Code

- For any content update, read `workflow/README.md` first, pick the workflow
  it routes to, ask the owner for the inputs that workflow lists, and stop at
  each ⏸ checkpoint for approval. A workflow calls skills
  (`skills/<name>/SKILL.md`): follow each skill's steps and the guideline
  sections it links. Read the relevant file in
  `guideline/` before editing a page. The private LaTeX repository is at
  `../LI-Hao-Resume`; read it, but do not modify it unless asked.
- New trip (`workflow/add-trip.md`): read `content/travel/<slug>/inbox/draft.zh.md`,
  polish the Chinese (keep the owner's voice and facts, fix grammar and flow;
  `guideline/chinese.md` §6), translate it into natural British English, and
  show both texts and the chosen photos to the owner before running
  `make travel`. View every photo yourself; leave out other identifiable
  people unless the owner approves.
- At the start of a content session, read `content/BACKLOG.md` and remind the
  owner which pages still wait for their story and which month the photos
  have reached (`workflow/photos-first.md`). Photos dropped at the top of a
  `content/` folder go into its `inbox/photos/` first: they carry GPS data.
- Trip, home and topic pages and the `<!-- piano:start -->`, `<!-- topics:start -->`, `<!-- trips:start -->` /
  `<!-- homes:start -->` blocks are generated: edit `content/travel/` or
  `content/places/`, `content/living/` or `content/piano/`, then run `make travel`. Never hand-edit the output.
  Trip slugs are `yyyy-mm-place`; a new home city follows `workflow/add-home.md`.
- No legacy files: whatever a change renames, replaces or stops using is
  deleted, with no redirects or stubs (AGENTS.md hard rule 11).
- The website is in `docs/` (the only folder GitHub Pages publishes, from
  `main`; despite the name it is not documentation); page and asset paths in
  the documents are relative to it. Each language has four pages: home (`docs/index.html`, about 1,400
  lines: CV sections and the selected publications), `research/`,
  `publications/` (about 1,500 lines) and `life/`; Chinese under `docs/zh/`. Jump to a block
  with Grep (`id="browse"`, `<!-- ========== 06 TEACHING`) and read only
  that range instead of the whole file. A new page needs the header navigation
  on every page and an entry in `SITE_PAGES` in `tools/check_site.py`.
- After editing page text, run `make search` (the site search index;
  `make check` fails when it is stale; `make travel` runs it too). Then run
  `make check`. To see the result:
  - **Browser:** run `make serve` (it serves `docs/`) in the background and open
    `http://127.0.0.1:8000/` and `/zh/` (plus `research/`, `publications/`,
    `life/`).
  - **Headless Chrome:** take screenshots with
    `--headless=new --screenshot --window-size=…`. Headless Chrome enforces a
    minimum 500px viewport (narrower window sizes are cropped, not reflowed),
    and screenshots of a `#section` URL can come out blank. Use `make print`
    to check the full layout of the home and publications pages.
- The Chinese pages were first generated from the English ones by a one-off
  script. They are maintained by hand; edit them directly, do not regenerate them.
- Never commit, push or run `make deploy` unless the user asks.
- Notion pages render client-side; read them through the public API with
  plain `curl` (default user agent): `POST https://<site>.notion.site/api/v3/loadPageChunk`.
- When you finish a sync, end with a short list of LaTeX typos or EN/CN
  conflicts you noticed, with file and line.
