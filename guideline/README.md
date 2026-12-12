# Guidelines

Rules for how the web CV looks and what it says. Read the relevant file before
changing a page.

Paths to pages and assets in these guidelines (`index.html`, `zh/…`,
`assets/…`) are relative to `docs/`, the published website.

| File | Covers |
| --- | --- |
| [design.md](design.md) | Colours, typography, spacing, breakpoints, components (including research cards, piano tiles, the globe and trip pages), motion, media budgets, print, accessibility |
| [content.md](content.md) | The three content sources (LaTeX, Notion/owner media, travel folders), section mapping, numbers to keep in sync, editorial conventions, showcase-section rules |
| [privacy.md](privacy.md) | What must never be published and what may be; photo, metadata and embed rules |
| [chinese.md](chinese.md) | The Chinese pages: what is translated, writing conventions, fonts, glossary, polishing and translating travel stories |

## Precedence

When rules conflict, apply them in this order:

1. **privacy.md.** A privacy rule always wins.
2. **content.md.** CV facts follow the English LaTeX, wording follows each
   language's LaTeX; showcase content never contradicts the CV.
3. **chinese.md.** Applies to the Chinese pages only.
4. **design.md.** The approved look; change it only on request.

These files are the only place a rule is written. The reusable procedures in
[../skills/](../skills/README.md) apply them, and the workflows in
[../workflow/](../workflow/) run those skills for each kind of request. A
guideline wins over a skill, and a skill over a workflow. A new `##` or `###`
section here needs a row in the coverage table of
[skills/README.md](../skills/README.md#coverage-every-guideline-section-and-who-applies-it)
(`make check` fails otherwise).
