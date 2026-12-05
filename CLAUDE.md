# CLAUDE.md

@AGENTS.md

## Notes for Claude Code

- For any content update, read `workflow/README.md` first, pick the workflow
  it routes to, ask the owner for the inputs that workflow lists, and stop at
  each ⏸ checkpoint for approval. Read the relevant file in `guideline/`
  before editing a page. The private LaTeX repository is at
  `../LI-Hao-Resume`; read it, but do not modify it unless asked.
- New trip (`workflow/add-trip.md`): read `content/travel/<slug>/inbox/draft.zh.md`,
  polish the Chinese (keep the owner's voice and facts, fix grammar and flow;
  `guideline/chinese.md` §6), translate it into natural British English, and
  show both texts and the chosen photos to the owner before running
  `make travel`. View every photo yourself; leave out other identifiable
  people unless the owner approves.
- Trip and home pages and the `<!-- trips:start -->` /
  `<!-- homes:start -->` blocks are generated: edit `content/travel/` or
  `content/places/`, then run `make travel`. Never hand-edit the output.
  Trip slugs are `yyyy-mm-place`; a new home city follows `workflow/add-home.md`.
- No legacy files: whatever a change renames, replaces or stops using is
  deleted, with no redirects or stubs (AGENTS.md hard rule 11).
- `index.html` and `zh/index.html` are about 2,500 lines each. Jump to a block
  with Grep (`id="publications"`, `<!-- ========== 06 TEACHING`) and read only
  that range instead of the whole file.
- After editing, run `make check`. To see the result:
  - **Browser:** run `make serve` in the background and open
    `http://127.0.0.1:8000/` and `/zh/`.
  - **Headless Chrome:** take screenshots with
    `--headless=new --screenshot --window-size=…`. Headless Chrome enforces a
    minimum 500px viewport (narrower window sizes are cropped, not reflowed),
    and screenshots of a `#section` URL can come out blank. Use `make print`
    to check the full layout of both pages.
- `zh/index.html` was first generated from `index.html` by a one-off script.
  From now on it is maintained by hand; edit it directly, do not regenerate it.
- Never commit, push or run `make deploy` unless the user asks.
- Notion pages render client-side; read them through the public API with
  plain `curl` (default user agent): `POST https://<site>.notion.site/api/v3/loadPageChunk`.
- When you finish a sync, end with a short list of LaTeX typos or EN/CN
  conflicts you noticed, with file and line.
