# Workflow

How to change and publish the web CV.

| File | Use it when |
| --- | --- |
| [update-site.md](update-site.md) | The LaTeX CV changed, or you are making any content update. It is the end-to-end checklist from LaTeX diff to deploy |
| [editing-recipes.md](editing-recipes.md) | You need the markup for a specific kind of entry (publication, talk, position, award, collaborator, course, section, tab) |

The rules these steps enforce are in [../guideline/](../guideline/).

## Quick reference

```bash
make serve           # preview: http://localhost:8000 and /zh/
make check           # validate both pages (links, anchors, privacy, EN/zh parity)
make tex tex-cn      # rebuild both PDFs from ../LI-Hao-Resume into assets/files/
make print           # A4 print previews of both pages
make og-card         # re-render the social card (rarely needed)
make deploy MSG="…"  # check, commit, push; GitHub Pages republishes
```
