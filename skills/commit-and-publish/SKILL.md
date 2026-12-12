---
name: commit-and-publish
description: Commit and push a finished change, but only when the owner asks, after checking that no original, draft, raw photo, screenshot or cache file is staged, then confirm that GitHub Pages serves it and report. Use at the end of every workflow, once the owner says "commit and push" or "deploy".
---

# Commit and publish

Publishing is public and outward-facing: GitHub Pages republishes `docs/`
within a minute or two of every push to `main`. **Never commit,
push or run `make deploy` unless the owner asks**, and an earlier approval does
not carry over to the next change.

## Inputs

- The owner's request to commit and push (or `make deploy`).
- The finished change: `make check` passes, and the owner approved every
  checkpoint.

## Steps

1. **Report first** if not done yet: what changed, the `make check` result
   (and any budget warnings), and, after a CV sync, every LaTeX typo or EN/CN
   conflict with file and line ([update-from-latex.md step 10](../../workflow/update-from-latex.md#10-report-latex-problems-back)).
2. **Stage** the change (`git add -A`, or the paths of the change) and
   inspect `git status --short` and `git diff --cached --stat`. Nothing staged
   may be:
   - under any `inbox/` (originals, drafts, review sheets);
   - a photo or video under `content/` (only `trip.json`, `place.json`,
     `story.*.md`, `moments.*.md`, `sources.md` and `BACKLOG.md` belong there);
   - a `_shot*` screenshot page, a print preview, a `.cache/` file, a stray
     PDF at the root or anything in `dist/`;
   - a secret, the phone number or the confidential partner's name.

   Unstage and report anything unexpected.
3. **Leftovers:** whatever the change renamed, replaced or stopped using is
   deleted in the same commit (`make check` catches leftover generated
   folders, not unused hand-placed files).
4. **Commit** with a message in English that says what changed (a CV sync
   names the LaTeX commit it synced to: `Sync with LaTeX <short-hash>: …`),
   ending with the attribution line the session gives (for Claude Code:
   `Co-Authored-By: …`). `make deploy MSG="…"` runs `make check`, stages
   everything (`git add .`), commits and pushes in one go, so step 2 is done
   on `git status --short -uall` before it.
5. **Push** to `main`. Do not commit on, or force-push to, anything else unless
   asked.
6. **Confirm the deploy.** After a minute or so, `curl -s -o /dev/null -w '%{http_code}'`
   the changed URLs under <https://haoli-ku.github.io/Hao-Li-public-resume/>
   (English and `zh/`) until they return 200 with the new content. A file
   outside `docs/` (such as `content/BACKLOG.md`) must return 404.
7. **Report** the commit hash, the URLs checked and their status.

## Done when

- [ ] the owner asked for this commit and push
- [ ] nothing from `inbox/`, no raw photo, `_shot`, `.cache` or preview was committed
- [ ] the live pages return 200 with the change; the report is sent

## Rules applied

- [AGENTS.md hard rules 2, 3, 7, 9 and 11](../../AGENTS.md#hard-rules)
- [privacy.md, Never publish](../../guideline/privacy.md#never-publish) ·
  [Photos, videos and embeds](../../guideline/privacy.md#photos-videos-and-embeds) ·
  [The PDFs are not redacted](../../guideline/privacy.md#the-pdfs-are-not-redacted)
