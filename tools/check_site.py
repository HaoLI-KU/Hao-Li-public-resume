#!/usr/bin/env python3
"""Sanity checks for the static web CV (English and Chinese pages).

Run from anywhere:  python3 tools/check_site.py
or via the Makefile: make check

Page and asset paths are relative to docs/, the published website.

Checks, per page (the eight main pages, i.e. home, research, publications and
life in both languages, and every trip and home page): tag balance, duplicate ids, local links and assets (href, src,
srcset, poster, data-video, data-full, data-cover), anchors on this and other
pages, scroll-spy targets, image alt text, <video> attributes, head metadata,
and the privacy rules in guideline/privacy.md (no phone number on any page).

Site-wide: EN/ZH parity per page pair (sections, publication tabs, trip pages
and their photos), the same four-page header navigation on every page with the
right current page, language switches that land on the counterpart page,
featured publications on the home page identical to the full list,
first/corresponding flags against the LaTeX `% role:` tags (when
../LI-Hao-Resume is present), no metadata (EXIF/GPS) in any JPEG or MP4 under assets/media/, no inbox
originals tracked by git, no photo or video under content/ outside an inbox/
folder, a search button on every page and a site search index
(assets/data/search.*.json) that matches the pages (else: make search), media
size budgets (warnings), no website file left at the repository root, the
globe's detail land matching the pins, and a reminder of the photo-only pages listed in
content/BACKLOG.md.

Documentation: every relative link in AGENTS.md, README.md, CLAUDE.md, guideline/,
workflow/ and skills/ resolves (Markdown #anchors included); every skill has a
SKILL.md with its name and a description and is in skills/README.md; every ## / ###
section of guideline/ has a row in the coverage table of skills/README.md, and each
skill a row names links that section; the workflow → skills matrix matches the
workflows' links; and every workflow uses a skill and every skill a workflow.
"""

from __future__ import annotations

import json
import re
import shutil
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
SITE = REPO / "docs"       # the published website; page paths below are relative to it
VOID = {
    "area", "base", "br", "col", "embed", "hr", "img", "input",
    "link", "meta", "param", "source", "track", "wbr",
}

# The site's pages, as folders below the root ("" is the home page); each exists in
# English and, under zh/, in Chinese. The header navigation links exactly these.
SITE_PAGES = ["", "research/", "publications/", "life/"]
EN_MAIN = [f"{p}index.html" for p in SITE_PAGES]
ZH_MAIN = [f"zh/{p}index.html" for p in SITE_PAGES]
MAIN_PAGES = EN_MAIN + ZH_MAIN


def _pages(pattern: str) -> list[str]:
    return sorted(str(p.relative_to(SITE)) for p in SITE.glob(pattern))


# Generated pages: trips (travel/), homes (places/) and topics (living/). There are no redirect
# pages: a renamed or removed trip leaves nothing behind (AGENTS.md, "No legacy files").
TRIP_PAGES = _pages("travel/*/index.html")
ZH_TRIP_PAGES = _pages("zh/travel/*/index.html")
HOME_PAGES = _pages("places/*/index.html")
ZH_HOME_PAGES = _pages("zh/places/*/index.html")
TOPIC_PAGES = _pages("living/*/index.html")
ZH_TOPIC_PAGES = _pages("zh/living/*/index.html")
PAGES = MAIN_PAGES + TRIP_PAGES + ZH_TRIP_PAGES + HOME_PAGES + ZH_HOME_PAGES + TOPIC_PAGES + ZH_TOPIC_PAGES
STRAY_SITE_DIRS = {"site", "assets", "zh", "travel", "places", "living", "research", "publications", "life"}
SLUG_RE = re.compile(r"^\d{4}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$")

# Media budgets in MB (guideline/design.md); exceeding one is a warning.
BUDGETS = {"assets/media/research": 15, "assets/media/life": 1, "assets/media/collaborators": 0.4,
           "assets/media/logos": 0.6, "assets/media/journals": 1.5, "assets/media/awards": 0.6}
IMAGE_SOURCES = REPO / "content" / "images" / "sources.md"   # logos, covers, award photos
TRIP_BUDGET = 10
HOME_BUDGET = 40          # per home or living topic: intro plus its moments or notes
RAW_MEDIA = {".jpg", ".jpeg", ".png", ".heic", ".heif", ".gif", ".webp", ".tif", ".tiff",
             ".dng", ".raf", ".mp4", ".mov", ".m4v"}
LAND_BUDGET_KB = 250      # all assets/data/globe-land*.json together (detail layers load only on deep zoom)
SEARCH_BUDGET_KB = 300    # each assets/data/search.<lang>.json

REQUIRED = MAIN_PAGES + [
    "assets/css/style.css",
    "assets/js/app.js",
    "assets/js/globe.js",
    "assets/js/network.js",
    "assets/js/timeline.js",
    "assets/data/orgs.json",
    "assets/data/globe-land.json",
    "assets/data/globe-land-mid.json",
    "assets/data/globe-land-fine.json",
    "assets/data/globe-land-local.json",
    "assets/data/globe-land-street.json",
    "assets/files/CV_HaoLi_EN.pdf",
    "assets/files/CV_HaoLi_CN.pdf",
    "assets/img/hao-li.jpg",
    "assets/img/favicon.svg",
    "assets/img/apple-touch-icon.png",
    "assets/img/og-card.png",
]


# Strings that must never appear on a public page (guideline/privacy.md).
FORBIDDEN = [
    (r"91859532", "mobile phone number"),
    (r"tel:", "telephone link"),
    (r'"telephone"', "telephone in JSON-LD"),
    (r"as salary|personal salary|个人补助", "personal salary"),
]


class Collector(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.stack: list[tuple[str, tuple[int, int]]] = []
        self.ids: list[str] = []
        self.refs: list[str] = []
        self.spy: list[str] = []
        self.alts: list[str | None] = []
        self.videos: list[dict] = []
        self.photos: list[str] = []
        self.errors: list[str] = []

    def handle_starttag(self, tag: str, attrs) -> None:
        data = dict(attrs)
        if data.get("id"):
            self.ids.append(data["id"])
        for key in ("href", "src", "poster", "data-video", "data-full", "data-cover"):
            if data.get(key):
                self.refs.append(data[key])
        if data.get("srcset"):
            self.refs += [part.split()[0] for part in data["srcset"].split(",") if part.strip()]
        if data.get("data-full"):
            self.photos.append(data["data-full"].rsplit("/", 1)[-1])
        if tag == "video":
            self.videos.append(data)
        if data.get("data-spy"):
            self.spy.append(data["data-spy"])
        if tag == "img":
            self.alts.append(data.get("alt"))
        if tag not in VOID:
            self.stack.append((tag, self.getpos()))

    def handle_endtag(self, tag: str) -> None:
        if tag in VOID:
            return
        if self.stack and self.stack[-1][0] == tag:
            self.stack.pop()
        else:
            self.errors.append(f"unexpected </{tag}> at {self.getpos()}")


def check_page(rel: str, errors: list[str], warnings: list[str]) -> str:
    """Check one HTML page; append problems prefixed with the page path."""
    page = SITE / rel
    if not page.is_file():
        errors.append(f"{rel}: page not found")
        return ""

    html = page.read_text(encoding="utf-8")
    parser = Collector()
    parser.feed(html)
    parser.close()

    def err(msg: str) -> None:
        errors.append(f"{rel}: {msg}")

    def warn(msg: str) -> None:
        warnings.append(f"{rel}: {msg}")

    seen: set[str] = set()
    duplicates: set[str] = set()
    for item in parser.ids:
        if item in seen:
            duplicates.add(item)
        seen.add(item)

    for item in parser.errors:
        err(item)
    for tag, pos in parser.stack:
        err(f"unclosed <{tag}> at {pos}")
    for item in sorted(duplicates):
        err(f"duplicate id: {item}")

    # Local files referenced by href/src must exist, relative to the page.
    base = page.parent
    for ref in sorted(set(parser.refs)):
        if ref.startswith(("http://", "https://", "mailto:", "tel:", "#", "data:")):
            continue
        target = (base / ref.split("#")[0]).resolve()
        if not target.exists():
            err(f"missing local asset: {ref}")
        elif SITE.resolve() not in target.parents and target != SITE.resolve():
            err(f"link leaves the site: {ref}")

    # Same-page anchors must resolve, and so must anchors on other local pages.
    for ref in sorted(set(parser.refs)):
        if ref.startswith("#") and len(ref) > 1 and ref[1:] not in seen:
            err(f"broken anchor: {ref}")
        elif "#" in ref and not ref.startswith(("#", "http://", "https://")):
            path, frag = ref.split("#", 1)
            target = (base / path).resolve()
            if target.is_dir():
                target = target / "index.html"
            if frag and target.suffix == ".html" and target.exists():
                if f'id="{frag}"' not in target.read_text(encoding="utf-8"):
                    err(f"broken anchor on another page: {ref}")

    # Videos never take over the screen on iOS: either a silent inline loop (muted), or a
    # clip with sound that loads nothing until the visitor presses play (controls, preload="none").
    for video in parser.videos:
        clip = "controls" in video and video.get("preload") == "none" and video.get("poster")
        if "playsinline" not in video or not ("muted" in video or clip):
            err(f"<video> needs playsinline and either muted, or controls + preload=\"none\" + a poster: "
                f"{video.get('src') or video.get('poster', '?')}")

    # Navigation data-spy targets must exist.
    section_ids = set(re.findall(r'<section[^>]*\bid="([^"]+)"', html))
    for spy in sorted(set(parser.spy)):
        if spy not in seen:
            err(f"data-spy target not found: {spy}")
        elif spy not in section_ids:
            warn(f"data-spy target is not a section: {spy}")

    for alt in parser.alts:
        if alt is None:
            err("image without alt attribute")

    # Head essentials.
    for pattern, label in [
        (r'<meta name="viewport"', "viewport meta"),
        (r'<meta name="description"', "description meta"),
        (r'<link rel="canonical"', "canonical link"),
        (r'hreflang="zh-CN"', "hreflang zh-CN alternate"),
        (r'property="og:image"', "og:image"),
        (r'<title>.+</title>', "page title"),
    ]:
        if not re.search(pattern, html):
            warn(f"missing {label}")

    # Privacy guard.
    for pattern, label in FORBIDDEN:
        if re.search(pattern, html):
            err(f"privacy: page contains {label} (/{pattern}/)")

    print(f"  {rel}: {len(parser.ids)} ids, {len(set(parser.refs))} unique links, "
          f"{len(section_ids)} sections")
    return html, parser.photos


LATEX_EN = REPO.parent / "LI-Hao-Resume" / "CV_EN" / "CV_HaoLi_EN.tex"
# LaTeX (sub)section title fragment -> publication panel on the web.
ROLE_SECTIONS = [("Under Review", "review"), ("Published \\& Accepted", "journal"),
                 ("Contributions to Books", "books"), ("Invited Talks", "invited"),
                 ("Conference Proceedings", "conference"), ("Oral Presentations", "talks")]
BADGES = {"first": ("First author", "第一作者"), "corresponding": ("Corresponding", "通讯作者")}


def latex_roles() -> dict[tuple[str, int], str | None]:
    """(panel, number) -> 'first' / 'corresponding' / None, from the `% role:` tags."""
    roles, panel = {}, None
    for line in LATEX_EN.read_text(encoding="utf-8").splitlines():
        text = line.strip()
        if text.startswith("%"):
            continue
        heading = re.match(r"\\(?:sub)?section\{(.*)\}", text)
        if heading:
            panel = next((p for key, p in ROLE_SECTIONS if key in heading.group(1)), None)
            continue
        entry = re.match(r"\\cvitem\{\\textbf\{\[(\d+)\]\}\}", text)
        if panel and entry:
            role = re.search(r"% role: (\w+)\s*$", line)
            roles[(panel, int(entry.group(1)))] = role.group(1) if role else None
    return roles


def check_roles(rel: str, html: str, roles, errors: list[str]) -> None:
    """Every publication with data-first must agree with the LaTeX role tag."""
    for panel in re.finditer(r'data-panel="(\w+)"(.*?)(?=data-panel="|<!-- =====)', html, re.S):
        for li in re.finditer(r'<li class="pub"([^>]*)>\s*<span class="pub__num"[^>]*>\[(\d+)\]</span>(.*?)</h4>',
                              panel.group(2), re.S):
            attrs, num, title = li.group(1), int(li.group(2)), li.group(3)
            first = re.search(r'data-first="(\d)"', attrs)
            if not first:
                continue
            want = roles.get((panel.group(1), num))
            where = f"{rel}: {panel.group(1)} [{num}]"
            if first.group(1) != ("1" if want else "0"):
                errors.append(f"{where}: data-first={first.group(1)} but LaTeX role is {want or 'none'}")
            role = re.search(r'data-role="(\w+)"', attrs)
            if (role.group(1) if role else None) != want:
                errors.append(f"{where}: data-role={role.group(1) if role else 'none'} but LaTeX role is {want or 'none'}")
            shown = [r for r, names in BADGES.items() if any(f'pub__badge">{n}<' in title for n in names)]
            under_review = 'pub__badge">Under review<' in title or 'pub__badge">在审<' in title
            if shown != ([want] if want else []) and not (under_review and not shown):
                errors.append(f"{where}: badge {shown or 'none'} but LaTeX role is {want or 'none'}")


def jpeg_has_metadata(path: Path) -> bool:
    """True if a JPEG still carries an EXIF (APP1 'Exif') segment, which can hold GPS."""
    data = path.read_bytes()[:131072]
    return b"Exif\x00\x00" in data or b"http://ns.adobe.com/xap/" in data


def backlog_items() -> list[str]:
    """The pending entries make travel lists in content/BACKLOG.md (first column of each table row)."""
    path = REPO / "content" / "BACKLOG.md"
    if not path.is_file():
        return []
    block = re.search(r"<!-- pending:start -->(.*?)<!-- pending:end -->", path.read_text(encoding="utf-8"), re.S)
    rows = [line for line in (block.group(1) if block else "").splitlines() if line.startswith("| `")]
    return [row.split("|")[1].strip().strip("`") for row in rows]


def folder_mb(rel: str) -> float:
    return sum(f.stat().st_size for f in (SITE / rel).rglob("*") if f.is_file()) / 1e6


# ---------------------------------------------------------------------------
# Documentation: rules (guideline/) → skills (skills/) → workflows (workflow/).

DOC_FILES = ["AGENTS.md", "README.md", "CLAUDE.md"]
DOC_DIRS = ["guideline", "workflow", "skills"]
NOT_WORKFLOWS = {"README.md", "editing-recipes.md"}


def _strip_code(text: str) -> list[str]:
    """Lines outside fenced code blocks, with inline code spans removed."""
    lines, fence = [], False
    for line in text.splitlines():
        if line.lstrip().startswith("```"):
            fence = not fence
            lines.append("")
            continue
        lines.append("" if fence else re.sub(r"`[^`]*`", "", line))
    return lines


def md_anchors(path: Path) -> set[str]:
    """GitHub heading anchors of a Markdown file (duplicates get -1, -2, …)."""
    anchors: set[str] = set()
    counts: dict[str, int] = {}
    fence = False
    for line in path.read_text(encoding="utf-8").splitlines():
        if line.lstrip().startswith("```"):
            fence = not fence
            continue
        heading = None if fence else re.match(r"#{1,6} (.+?)\s*#*\s*$", line)
        if not heading:
            continue
        text = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", heading.group(1)).strip().lower()
        slug = re.sub(r"[^\w\- ]", "", text).replace(" ", "-")
        n = counts.get(slug, 0)
        anchors.add(f"{slug}-{n}" if n else slug)
        counts[slug] = n + 1
    return anchors


def md_links(path: Path) -> list[str]:
    return [m for line in _strip_code(path.read_text(encoding="utf-8"))
            for m in re.findall(r"\]\(([^)\s]+)\)", line)]


def guideline_sections() -> list[tuple[str, str]]:
    """(file, anchor) of every ## and ### heading in guideline/."""
    out = []
    for path in sorted((REPO / "guideline").glob("*.md")):
        fence = False
        for line in path.read_text(encoding="utf-8").splitlines():
            if line.lstrip().startswith("```"):
                fence = not fence
            elif not fence and re.match(r"#{2,3} ", line):
                text = line.lstrip("#").strip().lower()
                out.append((path.name, re.sub(r"[^\w\- ]", "", text).replace(" ", "-")))
    return out


def check_docs(errors: list[str]) -> None:
    docs = [REPO / f for f in DOC_FILES] + [p for d in DOC_DIRS for p in sorted((REPO / d).rglob("*.md"))]
    anchors: dict[Path, set[str]] = {}
    for doc in docs:
        for link in md_links(doc):
            if re.match(r"[a-z]+:", link):
                continue
            target, _, anchor = link.partition("#")
            dest = (doc.parent / target).resolve() if target else doc.resolve()
            where = f"{doc.relative_to(REPO)}: link {link}"
            if not dest.exists():
                errors.append(f"{where}: no such file")
            elif anchor and dest.suffix == ".md":
                if dest not in anchors:
                    anchors[dest] = md_anchors(dest)
                if anchor not in anchors[dest]:
                    errors.append(f"{where}: no heading with that anchor")

    skills_dir = REPO / "skills"
    index = (skills_dir / "README.md").read_text(encoding="utf-8") if (skills_dir / "README.md").exists() else ""
    if not index:
        errors.append("skills/README.md is missing")
    skills = sorted(d.name for d in skills_dir.iterdir() if d.is_dir())
    texts = {}
    for name in skills:
        path = skills_dir / name / "SKILL.md"
        if not path.is_file():
            errors.append(f"skills/{name}/ has no SKILL.md")
            continue
        texts[name] = path.read_text(encoding="utf-8")
        front = re.match(r"---\n(.*?)\n---\n", texts[name], re.S)
        fields = dict(re.findall(r"^(\w+): *(.*)$", front.group(1), re.M)) if front else {}
        if fields.get("name") != name:
            errors.append(f"skills/{name}/SKILL.md: frontmatter name must be '{name}'")
        if not fields.get("description", "").strip():
            errors.append(f"skills/{name}/SKILL.md: frontmatter needs a description")
        if f"]({name}/SKILL.md)" not in index:
            errors.append(f"skills/README.md: skill '{name}' is not in the index")

    # Every guideline section has a coverage row; a skill named in a row links that section.
    rows = {}
    for line in index.splitlines():
        row = re.match(r"\| \[[^\]]*\]\(\.\./guideline/([\w.-]+)#([^)]+)\) \|([^|]*)\|", line)
        if row:
            rows[(row.group(1), row.group(2))] = re.findall(r"\]\(([\w-]+)/SKILL\.md\)", row.group(3))
    for file, anchor in guideline_sections():
        if (file, anchor) not in rows:
            errors.append(f"skills/README.md: guideline/{file}#{anchor} has no row in the coverage table")
    for (file, anchor), names in rows.items():
        for name in names:
            if name in texts and f"guideline/{file}#{anchor}" not in texts[name]:
                errors.append(f"skills/README.md: coverage row guideline/{file}#{anchor} names "
                              f"{name}, but skills/{name}/SKILL.md does not link it")

    # The workflow → skills matrix matches the skills each workflow links.
    header = re.search(r"^\| Workflow \|(.*)\|$", index, re.M)
    columns = [c.strip() for c in header.group(1).split("|")] if header else []
    used: set[str] = set()
    for wf in sorted((REPO / "workflow").glob("*.md")):
        if wf.name in NOT_WORKFLOWS:
            continue
        linked = set(re.findall(r"\.\./skills/([\w-]+)/SKILL\.md", wf.read_text(encoding="utf-8")))
        used |= linked
        if not linked:
            errors.append(f"workflow/{wf.name} links no skill")
        row = re.search(rf"^\| \[[^\]]*\]\(\.\./workflow/{re.escape(wf.name)}\) \|(.*)\|$", index, re.M)
        if not row:
            errors.append(f"skills/README.md: workflow {wf.name} has no row in the matrix")
            continue
        ticked = {c for c, cell in zip(columns, row.group(1).split("|")) if cell.strip()}
        if ticked != linked:
            errors.append(f"skills/README.md: matrix row {wf.name} ticks {sorted(ticked)}, "
                          f"but the workflow links {sorted(linked)}")
    for name in skills:
        if name not in used:
            errors.append(f"skills/{name} is used by no workflow")


def main() -> int:
    errors: list[str] = []
    warnings: list[str] = []

    for rel in REQUIRED:
        path = SITE / rel
        if not path.is_file():
            errors.append(f"missing file: {rel}")
        elif path.stat().st_size == 0:
            errors.append(f"empty file: {rel}")
    # GitHub Pages publishes docs/ from the branch; without .nojekyll it runs Jekyll first.
    if not (SITE / ".nojekyll").is_file():
        errors.append("docs/.nojekyll is missing: GitHub Pages would process the site with Jekyll")

    results = {rel: check_page(rel, errors, warnings) for rel in PAGES}
    pages = {rel: results[rel][0] for rel in MAIN_PAGES}

    # Each page and its Chinese counterpart expose the same sections and publication tabs.
    for en, zh in zip(EN_MAIN, ZH_MAIN):
        for pattern, label in ((r'<section[^>]*\bid="([^"]+)"', "section ids"),
                               (r'data-tab="([^"]+)"', "publication tabs"),
                               (r'data-org="([^"]+)"', "data-org tags")):
            a, b = re.findall(pattern, pages[en]), re.findall(pattern, pages[zh])
            if a != b:
                errors.append(f"{label} differ between {en} and {zh}: {a} vs {b}")

    # Piano: the same composers and videos in both languages, each with its drawing and thumbnail
    # (the drawings are logged in content/images/sources.md).
    piano = [(re.findall(r'assets/img/composers/([^"]+)\.svg"', pages[rel]),
              re.findall(r'data-yt="([^"]+)"', pages[rel])) for rel in ("life/index.html", "zh/life/index.html")]
    if piano[0] != piano[1]:
        errors.append("piano: composers or videos differ between life/ and zh/life/ (run make travel)")
    drawings = {f.stem for f in (SITE / "assets/img/composers").glob("*")}
    for key in sorted(drawings ^ set(piano[0][0])):
        errors.append(f"assets/img/composers/{key}.svg: missing, or no longer used by the piano section")
    for video in sorted({f.stem[3:] for f in (SITE / "assets/media/life").glob("yt-*.jpg")} ^ set(piano[0][1])):
        errors.append(f"assets/media/life/yt-{video}.jpg: missing, or no longer used by the piano section")

    # Header: every page links the four pages of its language in the same order, marks
    # the current one (trip and home pages belong to Life), and its language switch
    # opens the same page in the other language.
    for rel, result in results.items():
        html = result[0] if result else ""
        zh = rel.startswith("zh/")
        page_dir = (SITE / rel).parent
        nav = re.search(r'<nav class="site-nav"[^>]*>(.*?)</nav>', html, re.S)
        links = re.findall(r'<a href="([^"]+)"( aria-current="page")?>', nav.group(1)) if nav else []
        expected = [(SITE / "zh" / p if zh else SITE / p).resolve() for p in SITE_PAGES]
        targets = [(page_dir / href).resolve() for href, _ in links]
        if targets != expected:
            errors.append(f"{rel}: header navigation must link {['zh/' * zh + p or '/' for p in SITE_PAGES]}")
            continue
        own = rel[3:] if zh else rel
        current = own[:-len("index.html")] if own in EN_MAIN else "life/"
        marked = [SITE_PAGES[i] for i, (_, cur) in enumerate(links) if cur]
        if marked != [current]:
            errors.append(f"{rel}: header navigation must mark {current or 'home'} as aria-current")
        if not re.search(r'<button class="icon-btn" id="searchBtn"[^>]*data-root="[^"]*"', html) \
                or "assets/js/search.js" not in html:
            errors.append(f"{rel}: the header needs the site search button (#searchBtn) and search.js")
        switch = re.search(r'<a class="icon-btn lang-switch" href="([^"]+)"', html)
        other = (SITE / own) if zh else (SITE / "zh" / rel)
        if not switch or (page_dir / switch.group(1) / "index.html").resolve() != other.resolve():
            errors.append(f"{rel}: language switch must open {other.relative_to(SITE)}")
    labels = {}
    for rel in PAGES:
        nav = re.search(r'<nav class="site-nav"[^>]*>(.*?)</nav>', results[rel][0] if results[rel] else "", re.S)
        labels.setdefault(rel.startswith("zh/"), set()).add(tuple(re.findall(r">([^<]+)</a>", nav.group(1))) if nav else ())
    for zh, seen in labels.items():
        if len(seen) > 1:
            errors.append(f"header navigation labels differ between {'Chinese' if zh else 'English'} pages: {sorted(seen)}")

    # Featured publications on a home page are copies of items on its publications page.
    for home, pubs in (("index.html", "publications/index.html"), ("zh/index.html", "zh/publications/index.html")):
        def norm(item: str) -> str:
            return re.sub(r"\s+", " ", item.replace(" data-featured", "")).strip()
        full = {norm(m) for m in re.findall(r'<li class="pub".*?</li>', pages[pubs], re.S)}
        featured = re.findall(r'<li class="pub" data-featured.*?</li>', pages[home], re.S)
        for item in featured:
            if norm(item) not in full:
                num = re.search(r"\[(\d+)\]", item)
                errors.append(f"{home}: featured publication [{num.group(1) if num else '?'}] differs from "
                              f"{pubs} (copy it again)")
        if not 3 <= len(featured) <= 10:
            errors.append(f"{home}: {len(featured)} featured publications (expected 5-8)")

    # First/corresponding flags follow the LaTeX `% role:` tags.
    if LATEX_EN.is_file():
        roles = latex_roles()
        for rel, html in pages.items():
            check_roles(rel, html, roles, errors)
    else:
        warnings.append("../LI-Hao-Resume not found: first/corresponding flags not checked")

    # Every trip page exists in both languages and shows the same photos in the same order.
    en_slugs = {Path(rel).parent.name for rel in TRIP_PAGES}
    zh_slugs = {Path(rel).parent.name for rel in ZH_TRIP_PAGES}
    for slug in sorted(en_slugs ^ zh_slugs):
        errors.append(f"trip '{slug}' exists in only one language (run make travel)")
    for slug in sorted(en_slugs & zh_slugs):
        if results[f"travel/{slug}/index.html"][1] != results[f"zh/travel/{slug}/index.html"][1]:
            errors.append(f"trip '{slug}': EN and ZH pages show different photos")
        if not (REPO / "content" / "travel" / slug / "trip.json").is_file():
            errors.append(f"trip '{slug}': content/travel/{slug}/trip.json is missing")

    # Journal covers named by data-journal exist (<id>.jpg; a venue logo, data-cover-kind="logo",
    # is <id>.png); the cover wall builds their paths in app.js.
    for rel, html in pages.items():
        for item in re.findall(r"<li [^>]*data-journal=[^>]*>", html):
            cover = re.search(r'data-journal="([^"]+)"', item).group(1)
            ext = "png" if 'data-cover-kind="logo"' in item else "jpg"
            if not (SITE / "assets" / "media" / "journals" / f"{cover}.{ext}").is_file():
                errors.append(f"{rel}: data-journal=\"{cover}\" has no assets/media/journals/{cover}.{ext}")

    # Collaboration network: every data-org id is in orgs.json, every logo file exists,
    # and each page tags the same organisations as its Chinese counterpart.
    try:
        orgs = {o["id"]: o for o in json.loads((SITE / "assets/data/orgs.json").read_text(encoding="utf-8"))["orgs"]}
    except (OSError, ValueError, KeyError) as exc:
        errors.append(f"assets/data/orgs.json: cannot read ({exc})")
        orgs = {}
    for org in orgs.values():
        for key in ("name_en", "name_zh", "short_en", "short_zh", "type", "region", "url"):
            if not org.get(key):
                errors.append(f"assets/data/orgs.json: '{org.get('id')}' has no {key}")
        if org.get("logo") and not (SITE / "assets/media/logos" / org["logo"]).is_file():
            errors.append(f"assets/data/orgs.json: logo {org['logo']} not in assets/media/logos/")
    for rel, html in pages.items():
        for org_id in sorted(set(re.findall(r'data-org="([^"]+)"', html)) - set(orgs)):
            errors.append(f"{rel}: data-org=\"{org_id}\" is not in assets/data/orgs.json")
    # Entry logos: class logo--mono exactly when orgs.json says "mono": true (white in the dark theme).
    by_logo = {o["logo"]: o for o in orgs.values() if o.get("logo")}
    for rel, html in pages.items():
        for img in re.findall(r'<span class="entry__logo"><img [^>]*>', html):
            src = re.search(r'src="[^"]*logos/([^"]+)"', img)
            org = by_logo.get(src.group(1)) if src else None
            if not org:
                errors.append(f"{rel}: entry logo {src.group(1) if src else '?'} is not a logo in orgs.json")
            elif bool(org.get("mono")) != ("logo--mono" in img):
                errors.append(f"{rel}: entry logo {org['logo']}: class logo--mono must match \"mono\" in orgs.json")

    # Every third-party logo, cover and award photo is logged and owner-approved.
    approved = {}
    if IMAGE_SOURCES.is_file():
        for line in IMAGE_SOURCES.read_text(encoding="utf-8").splitlines():
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            if len(cells) > 2 and line.startswith("|"):
                approved[cells[0]] = cells[-1].startswith("approved")
    for folder in ("media/logos", "media/journals", "media/awards", "img/composers"):
        for image in sorted((SITE / "assets" / folder).glob("*.*")):
            if not approved.get(image.stem):
                errors.append(f"{image.relative_to(SITE)} is not logged as approved in "
                              f"content/images/sources.md")

    # Every home and topic page exists in both languages, from its content folder.
    for kind, section, source, en_pages, zh_pages in (
            ("home", "places", "place.json", HOME_PAGES, ZH_HOME_PAGES),
            ("topic", "living", "topic.json", TOPIC_PAGES, ZH_TOPIC_PAGES)):
        en_keys = {Path(rel).parent.name for rel in en_pages}
        zh_keys = {Path(rel).parent.name for rel in zh_pages}
        for key in sorted(en_keys ^ zh_keys):
            errors.append(f"{kind} '{key}' exists in only one language (run make travel)")
        for key in sorted(en_keys & zh_keys):
            pair = (f"{section}/{key}/index.html", f"zh/{section}/{key}/index.html")
            if results[pair[0]][1] != results[pair[1]][1]:
                errors.append(f"{kind} '{key}': EN and ZH pages show different photos")
            moment_ids = [re.findall(r'<li class="moment" id="([^"]+)"', results[rel][0]) for rel in pair]
            if moment_ids[0] != moment_ids[1]:
                errors.append(f"{kind} '{key}': EN and ZH pages have different moments or notes (run make travel)")
            if not (REPO / "content" / section / key / source).is_file():
                errors.append(f"{kind} '{key}': content/{section}/{key}/{source} is missing")

    # Trip folders follow yyyy-mm-<place>; no leftover folders of renamed or removed trips and homes.
    for folder in sorted((REPO / "content" / "travel").glob("*/trip.json")):
        if not SLUG_RE.match(folder.parent.name):
            errors.append(f"content/travel/{folder.parent.name}: folder name must be yyyy-mm-<place>")
    for section, source in (("travel", "trip.json"), ("places", "place.json"), ("living", "topic.json")):
        for base in (SITE / section, SITE / "zh" / section, SITE / "assets" / "media" / section):
            for folder in sorted(p for p in base.glob("*") if p.is_dir()):
                if not (REPO / "content" / section / folder.name / source).is_file():
                    errors.append(f"{folder.relative_to(SITE)}/: orphan with no content/{section}/"
                                  f"{folder.name}/ (run make travel)")

    # Published photos and posters must be stripped of metadata (GPS, camera, owner).
    for jpeg in sorted((SITE / "assets" / "media").rglob("*.jp*g")):
        if jpeg_has_metadata(jpeg):
            errors.append(f"privacy: {jpeg.relative_to(SITE)} still has EXIF/XMP metadata "
                          f"(re-encode with -strip)")
    # Published clips carry no capture date, place or device (phone videos store GPS there).
    clips = sorted((SITE / "assets" / "media").rglob("*.mp4"))
    if clips and not shutil.which("ffprobe"):
        warnings.append("ffprobe not found: video metadata not checked")
    elif clips:
        for clip in clips:
            tags = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format_tags:stream_tags",
                                   "-of", "default=nw=1", str(clip)], capture_output=True, text=True).stdout
            found = [t for t in ("location", "creation_time", "com.apple", "make=", "model=")
                     if t in tags.lower()]
            if found:
                errors.append(f"privacy: {clip.relative_to(SITE)} still has metadata ({', '.join(found)}); "
                              f"run make travel or re-encode with -map_metadata -1")

    # The website lives in docs/ only (the folder GitHub Pages publishes): a page or
    # asset folder at the repository root would never go online.
    for item in sorted(REPO.iterdir()):
        if (item.suffix == ".html" or (item.is_dir() and item.name in STRAY_SITE_DIRS)):
            errors.append(f"{item.name}{'/' if item.is_dir() else ''} is at the repository root: "
                          f"website files belong in docs/")

    # Raw originals stay local: nothing under an inbox/ folder may be tracked by git.
    try:
        tracked = subprocess.run(["git", "-C", str(REPO), "ls-files", "content"],
                                 capture_output=True, text=True, check=True).stdout.split()
        for item in tracked:
            if "/inbox/" in item:
                errors.append(f"privacy: inbox original is tracked by git: {item}")
    except (OSError, subprocess.CalledProcessError):
        warnings.append("git not available: inbox tracking not checked")

    # Originals dropped straight into a content folder would be committed with their EXIF/GPS:
    # every photo or video under content/ must sit inside a (git-ignored) inbox/ folder.
    for item in sorted((REPO / "content").rglob("*")):
        if item.is_file() and item.suffix.lower() in RAW_MEDIA and "inbox" not in item.relative_to(REPO).parts:
            errors.append(f"privacy: {item.relative_to(REPO)} is outside inbox/ and would be committed "
                          f"with its metadata; move it to that folder's inbox/photos/")

    for rel, limit in BUDGETS.items():
        if (SITE / rel).is_dir() and folder_mb(rel) > limit:
            warnings.append(f"{rel} is {folder_mb(rel):.1f} MB (budget {limit} MB)")
    for trip in sorted((SITE / "assets" / "media" / "travel").glob("*")):
        rel = str(trip.relative_to(SITE))
        if trip.is_dir() and folder_mb(rel) > TRIP_BUDGET:
            warnings.append(f"{rel} is {folder_mb(rel):.1f} MB (budget {TRIP_BUDGET} MB)")
    for home in sorted(f for s in ("places", "living") for f in (SITE / "assets" / "media" / s).glob("*")):
        rel = str(home.relative_to(SITE))
        if home.is_dir() and folder_mb(rel) > HOME_BUDGET:
            warnings.append(f"{rel} is {folder_mb(rel):.1f} MB (budget {HOME_BUDGET} MB)")
    land_kb = sum(f.stat().st_size for f in (SITE / "assets" / "data").glob("globe-land*.json")) / 1024
    if land_kb > LAND_BUDGET_KB:
        warnings.append(f"assets/data/globe-land*.json is {land_kb:.0f} KB (budget {LAND_BUDGET_KB} KB)")

    # The site search index must match the pages as they are now.
    sys.path.insert(0, str(REPO / "tools"))
    sys.dont_write_bytecode = True               # no tools/__pycache__
    import build_globe
    import build_search
    # The globe's detail land layers must be built for the current pins.
    for layer in build_globe.DETAIL:
        if not build_globe.detail_current(layer[1], build_globe.pins()):
            errors.append(f"{layer[1].relative_to(SITE)} does not match the trip and home pins: run make travel")
    for lang, _ in build_search.LANGS:
        path = SITE / "assets" / "data" / f"search.{lang}.json"
        if not path.exists() or path.read_text(encoding="utf-8") != build_search.build(lang):
            errors.append(f"{path.relative_to(SITE)} is out of date: run make search")
        elif path.stat().st_size / 1024 > SEARCH_BUDGET_KB:
            warnings.append(f"{path.relative_to(SITE)} is {path.stat().st_size / 1024:.0f} KB (budget {SEARCH_BUDGET_KB} KB)")

    check_docs(errors)

    if errors:
        print(f"\n✗ {len(errors)} problem(s) found:\n")
        for item in errors:
            print(f"  - {item}")
        return 1

    print(f"✓ {len(PAGES)} pages ({len(MAIN_PAGES)} main pages, {len(TRIP_PAGES)} trip(s), {len(HOME_PAGES)} home(s) and {len(TOPIC_PAGES)} topic(s) × 2 languages) "
          f"— all local links and anchors resolve, privacy checks pass")
    if warnings:
        print(f"  {len(warnings)} warning(s):")
        for item in warnings:
            print(f"  - {item}")
    pending = backlog_items()
    if pending:
        print(f"  Reminder: {len(pending)} photo-only page(s) await the owner's story "
              f"(content/BACKLOG.md): {', '.join(pending)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
