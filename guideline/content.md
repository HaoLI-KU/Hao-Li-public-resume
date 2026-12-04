# Content guideline

## 1. Source of truth

The web CV mirrors the LaTeX CV in the private repository
`LI-Hao-Resume`, normally checked out next to this one as `../LI-Hao-Resume`:

| Page | Facts come from | Wording comes from |
| --- | --- | --- |
| `index.html` (English) | `CV_EN/CV_HaoLi_EN.tex` | `CV_EN/CV_HaoLi_EN.tex` |
| `zh/index.html` (Chinese) | `CV_EN/CV_HaoLi_EN.tex` | `CV_CN/CV_HaoLi_CN.tex` |

Rules:

1. **LaTeX → web, never the reverse.** Every fact on a page (date, title,
   amount, count, name, link) must exist in the LaTeX source. If something
   needs to change, it changes in LaTeX first and the web follows.
2. **The English LaTeX decides facts for both pages.** The Chinese LaTeX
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

## 2. Section mapping

The web groups the LaTeX sections into 11 numbered blocks. The section ids,
order and publication tabs must be identical on both pages (`make check`
enforces this).

| # | Web section id | English LaTeX source | Chinese LaTeX source |
| --- | --- | --- | --- |
| hero | `.hero` | Header (`\title`, `\address`, `\email`), Publication Overview metrics | Header, 发表情况 |
| 01 | `#profile` | Profile | 个人简介 |
| 02 | `#experience` | Current Position; Professional Experience → Research Positions, Research Stays | 当前职位; 学术经历 → 研究, 访问学者 |
| 03 | `#education` | Education | 教育背景 |
| 04 | `#funding` | Funding → Principal Investigator, Contributor, Travel Grants | 基金项目 → 项目主持人, 项目参与人, 差旅资助 |
| 05 | `#publications` | Publication Overview; Peer-Reviewed Journal Publications (Under Review, Published); Contributions to Books; Invited Talks; Conference Engagement (Proceedings, Oral Presentations) | 发表情况; 期刊论文; 专著章节; 受邀报告; 学术会议 |
| 06 | `#teaching` | Professional Experience → Teaching Activities; Pedagogical Skills; Student Supervision | 学术经历 → 教学; 教学能力; 学生指导 |
| 07 | `#awards` | Prizes & Awards; Granted Patents | 获奖情况; 专利; 其他证书 (zh page only) |
| 08 | `#skills` | Scientific & Pedagogical Skills → Scientific Skills | 科研与教学能力 → 科研能力 |
| 09 | `#service` | Academic Services → Peer Review, Memberships, Conference Organisation | 学术兼职 |
| 10 | `#collaborations` | International Collaborations | 国际合作 |
| 11 | `#contact` | Header (email, address, homepage) + scholarly IDs | Header |

Publication tabs, in this order: `journal`, `review`, `books`, `invited`,
`conference`, `talks`.

Sections that exist in only one LaTeX file appear only on that language's
page. At present the only case is 其他证书 (TOEFL, Huawei Cup), shown in
`#awards` on the Chinese page.

## 3. Numbers that must be kept in sync by hand

Nothing on the page is computed from data files, so update every one of these
when the LaTeX changes, on **both** pages:

| What | Where |
| --- | --- |
| Google Scholar publications, citations, h-index, i10-index | Hero `.stat` (`data-count` attribute **and** text), `#publications .metric__value`, the lead paragraph under the metrics |
| Web of Science / Scopus counts and h-index | `.profile-links` in `#publications` |
| "As of" month | Lead paragraph in `#publications`, footer "Last updated" |
| First/corresponding totals (articles, average citations, conference papers, presentations) | Lead paragraph in `#publications` |
| Items per publication type | `.tab__count`, `.pub-panel__title (n)`, the initial `#pubCount` text for the journal tab |
| Talks per year | `.talk-year__label` |
| Grants as PI / contributor | `#funding .section__note` |
| Awards and patents | `#awards .section__note` |
| Manuscripts reviewed per venue, total and venue count | `.journal-grid .count`, `#service .section__note` (the total is the sum of the venue counts) |

## 4. Editorial conventions (both pages)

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
- **People.** Collaborators are listed alphabetically by family name. People
  keep their Latin-script names on both pages; the exception is Chinese and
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
- section notes (`.section__note`)
- the contact-card invitation text
- the portrait photo, even though `\photo` is commented out in the LaTeX
- links to Google Scholar, ORCID, Web of Science, Scopus and the GitHub source

When the LaTeX changes, re-check this text too. For example, if the job title
changes, the hero, `jobTitle` in JSON-LD, `og:title` and the brand line must
follow.

## 6. Metadata to keep in step with content

Each page's `<head>` repeats some facts: `<title>`, `meta description`,
Open Graph and Twitter tags, and the JSON-LD `Person`. Update them when the job
title, affiliation or research focus changes. JSON-LD must never contain a
telephone number.
