# CLAUDE.md

@AGENTS.md

## Notes for Claude Code

- Read the relevant file in `guideline/` before editing a page, and follow
  `workflow/update-site.md` for any content sync. The private LaTeX repository
  is at `../LI-Hao-Resume`; read it, but do not modify it unless asked.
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
- When you finish a sync, end with a short list of LaTeX typos or EN/CN
  conflicts you noticed, with file and line.
