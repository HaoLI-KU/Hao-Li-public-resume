# Privacy guideline

The LaTeX CV is written for job applications and contains information that
should not be on a public, search-indexed web page. This file decides what
crosses over. It applies to `index.html`, `zh/index.html`, their `<head>`
metadata (JSON-LD, Open Graph) and the print-only contact line.

`make check` fails if a page contains the phone number, a `tel:` link, a
`telephone` field or salary wording. The other rules are checked by review.

## Never publish

| Item | In LaTeX | On the web |
| --- | --- | --- |
| Mobile phone number | `\mobile` / `\phone` in the header | Omitted everywhere: contact list, JSON-LD, print line |
| Personal salary | JSPS fellowship "as salary" / 个人补助 | Omitted. Only the research-fund amount and the grant ID are shown |
| Student full names | Student Supervision / 学生指导 | Replaced by the level and team size, e.g. "M.Sc. project (2 students)", "IEEE ITherm 2026 — student team (2 students)". Project titles and years stay |
| Teaching evaluation scores | `(3.67/4.0)`, `(3.75/4.0)` and the note about evaluations | Omitted |
| Anything commented out | Lines starting with `%` | Never published, e.g. the "Research Projects" Notion links, "Under Preparation" manuscripts, prospective or future positions, extra collaborators |
| Anything inside `\begin{comment}` | Cover letters (EN and CN), Piano Playing | Never published, including their content: target positions, funding plans, proposal titles, application text |
| Unannounced plans | e.g. planned grant applications, planned positions | Never published, even if they appear in uncommented LaTeX prose. Ask the owner first |

Student names may still appear where they are public anyway: as co-authors in
publication and talk author lists.

## May publish

| Item | Notes |
| --- | --- |
| Name, job title, affiliation, research focus | |
| University email `hli@sdu.dk` | The main contact channel |
| Campus address and office (`Campusvej 55, 5230 Odense, Denmark` / `Tekniske Fakultet, Ø32-602-3`) | Approved by the owner |
| Portrait `assets/img/hao-li.jpg` | Approved by the owner; web only |
| Scholarly identifiers | Google Scholar, ORCID, Web of Science, Scopus |
| Homepage links | Notion homepage (EN), SDU researcher portal (zh), as in each LaTeX |
| Published and under-review work, talks, patents, awards | Under-review papers only once the LaTeX lists them as submitted |
| Grant titles, amounts (excluding salary) and grant IDs | |
| Collaborator names and public profile links | As listed in the LaTeX |
| Teaching: course names, levels, links | Without scores |
| TOEFL score and the Huawei Cup prize (Chinese page) | In the Chinese LaTeX's 其他证书; approved by the owner |

## The PDFs are not redacted

`assets/files/CV_HaoLi_EN.pdf` and `CV_HaoLi_CN.pdf` are compiled unchanged from
the LaTeX. They therefore contain the phone number, the salary and the student
names. The owner has accepted this. If that changes, the fix belongs in the
LaTeX header, followed by `make tex tex-cn`. Do not post-process the PDFs.

## When unsure

Leave it out and ask the owner. Removing something from the web later does not
remove it from search-engine caches or the git history.
