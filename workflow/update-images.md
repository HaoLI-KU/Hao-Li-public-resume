# Adding or replacing pictures (logos, covers, award photos, portraits)

The web extras that illustrate CV facts: institution logos (Experience,
Education and the logo cloud), journal covers (Peer review), award news
photos and collaborator portraits. The facts themselves come from the LaTeX
([guideline/content.md §2a](../guideline/content.md#2a-facts-from-the-latex-extras-for-the-web));
this workflow only finds, prepares and publishes the pictures.

## When to use

- [update-from-latex.md](update-from-latex.md) step 2 says a new picture is
  needed (new organisation, journal, award with a news page, collaborator).
- The owner asks to fix or refresh a picture without any LaTeX change: "the
  logo colour is wrong", "use the new LJMU logo", "this journal has no cover".
- The owner sends a PDF about an award (a newsletter page, a certificate): no
  picture to prepare; follow *A PDF about the award* in
  [editing-recipes.md](editing-recipes.md#award-or-pi-grant-card), then steps
  5 to 7 below.

## What the owner provides

- [ ] Which picture, and what is wrong with the current one (if any).
- [ ] Optional: a file the owner downloaded (for example a cover from a paper
      PDF) in `content/images/inbox/originals/`.

## What the agent does

Each step names the skill that does it; follow that skill's steps.

1. **Find, prepare and log the picture:**
   [third-party-images](../skills/third-party-images/SKILL.md) (official
   sources and colours only; the specification for each kind of picture; the
   row in `content/images/sources.md` or `content/collaborators/sources.md`
   marked "awaiting owner approval"; one-colour logos).
2. **Review sheet:** each picture on the light **and** the dark background,
   viewed by the agent first (the skill's step 4).
3. ⏸ **Checkpoint 1: pictures.** Show the sheet with the sources. Report
   plainly anything that cannot be found officially; until the owner supplies
   it, the current picture stays.
4. **After approval:** publish the files, delete the files they replace, set
   the log status to "approved YYYY-MM-DD", and update the markup on both pages
   ([third-party-images](../skills/third-party-images/SKILL.md) step 6, with
   [bilingual-page-edit](../skills/bilingual-page-edit/SKILL.md)).
5. **Check and look:** [build-and-preview](../skills/build-and-preview/SKILL.md):
   `make search` if text changed, `make check`, then the entries, the logo
   cloud, the cover wall and the award cards, in light and dark, desktop and
   phone width.
6. ⏸ **Checkpoint 2: rendered pages.** Screenshots or local URLs.
7. **Publish** only when the owner asks:
   [commit-and-publish](../skills/commit-and-publish/SKILL.md).

## Done when

- [ ] every new picture is approved and logged; replaced files are deleted
- [ ] `make check` passes (logs, `mono` classes, budgets, metadata)
- [ ] `git status` shows no file under any `inbox/`
- [ ] commit and push only if the owner asks
