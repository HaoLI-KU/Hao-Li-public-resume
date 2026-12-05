#!/usr/bin/env python3
"""Build the travel pages from content/travel/<slug>/.

    python3 tools/build_travel.py        (or: make travel)

For every folder content/travel/<slug>/ that holds trip.json, story.en.md and
story.zh.md, this script:

  1. makes web copies of every photo the stories (and the cover) use, from
     inbox/photos/<name> (git-ignored originals):
         assets/media/travel/<slug>/<stem>.jpg        1600 px, quality 82
         assets/media/travel/<slug>/<stem>-thumb.jpg   640 px, quality 80
     Both are auto-oriented and stripped of all metadata (EXIF, GPS). When the
     original is not on this machine, the committed web copies are reused.
  2. writes travel/<slug>/index.html and zh/travel/<slug>/index.html;
  3. rewrites the trip list between <!-- trips:start --> and <!-- trips:end -->
     in index.html and zh/index.html. The globe (assets/js/globe.js) reads its
     pins from the data-* attributes of that list.

Running it twice gives the same files. Standard library only; photos need
ImageMagick 7 (`magick`). Markdown subset and trip.json schema:
workflow/add-trip.md and workflow/editing-recipes.md.
"""
from __future__ import annotations

import datetime as dt
import html
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content" / "travel"
MEDIA = ROOT / "assets" / "media" / "travel"
SITE_URL = "https://haoli-ku.github.io/Hao-Li-public-resume/"
FULL_PX, THUMB_PX = 1600, 640

REQUIRED = ["slug", "place_en", "place_zh", "country_en", "country_zh", "lat", "lon",
            "start", "end", "cover", "teaser_en", "teaser_zh"]
IMAGE_LINE = re.compile(r"^!\[([^\]]*)\]\(([^)\s]+)\)$")

UI = {
    "en": {
        "html_lang": "en", "og_locale": "en_GB", "kicker": "Travel",
        "back": "All trips", "home": "Hao Li — back to the CV", "role": "Curriculum Vitæ",
        "name": "Hao Li", "skip": "Skip to content", "close": "Close",
        "to_top": "Back to top", "enlarge": "Enlarge photo",
        "theme": "Switch to dark theme", "theme_title": "Toggle light / dark theme",
        "footer": "Content © {year} Hao Li, all rights reserved · Code under MIT licence",
        "footer_cv": "Curriculum Vitæ", "footer_nav": "Footer",
        "title": "{place}, {country} — Travel | Hao Li",
    },
    "zh": {
        "html_lang": "zh-CN", "og_locale": "zh_CN", "kicker": "旅行",
        "back": "全部旅行", "home": "李昊 — 返回简历", "role": "个人简历",
        "name": "李昊", "skip": "跳到正文", "close": "关闭",
        "to_top": "返回顶部", "enlarge": "放大照片",
        "theme": "切换到深色主题", "theme_title": "切换浅色 / 深色主题",
        "footer": "内容 © {year} 李昊，保留所有权利 · 代码采用 MIT 许可",
        "footer_cv": "个人简历", "footer_nav": "页脚",
        "title": "{place}，{country} — 旅行 | 李昊",
    },
}

MONTHS = ["January", "February", "March", "April", "May", "June", "July",
          "August", "September", "October", "November", "December"]


def die(message: str) -> None:
    sys.exit(f"!! {message}")


def esc(text: str) -> str:
    return html.escape(text, quote=True)


# ------------------------------------------------------------------ dates

def when(start: dt.date, end: dt.date, lang: str) -> str:
    """Date range: '27–29 March 2026' / '2026 年 3 月 27–29 日'."""
    if lang == "en":
        if start == end:
            return f"{start.day} {MONTHS[start.month - 1]} {start.year}"
        if (start.year, start.month) == (end.year, end.month):
            return f"{start.day}–{end.day} {MONTHS[end.month - 1]} {end.year}"
        if start.year == end.year:
            return f"{start.day} {MONTHS[start.month - 1]} – {end.day} {MONTHS[end.month - 1]} {end.year}"
        return (f"{start.day} {MONTHS[start.month - 1]} {start.year} – "
                f"{end.day} {MONTHS[end.month - 1]} {end.year}")
    if start == end:
        return f"{start.year} 年 {start.month} 月 {start.day} 日"
    if (start.year, start.month) == (end.year, end.month):
        return f"{start.year} 年 {start.month} 月 {start.day}–{end.day} 日"
    if start.year == end.year:
        return f"{start.year} 年 {start.month} 月 {start.day} 日 – {end.month} 月 {end.day} 日"
    return f"{start.year} 年 {start.month} 月 {start.day} 日 – {end.year} 年 {end.month} 月 {end.day} 日"


# --------------------------------------------------------------- markdown

def inline(text: str) -> str:
    """Escape, then **bold**, *italic* and [text](https://…)."""
    out = esc(text)
    out = re.sub(r"\[([^\]]+)\]\((https?://[^)\s]+)\)",
                 lambda m: f'<a href="{m.group(2)}" target="_blank" rel="noopener">{m.group(1)}</a>', out)
    out = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", out)
    out = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", out)
    return out


def parse_story(path: Path) -> list[tuple]:
    """Split a story into blocks: ('h2', text) · ('p', text) · ('quote', text) · ('photos', [(caption, file)])."""
    blocks = []
    for chunk in re.split(r"\n\s*\n", path.read_text(encoding="utf-8").strip()):
        lines = [line.strip() for line in chunk.splitlines() if line.strip()]
        if not lines:
            continue
        if all(IMAGE_LINE.match(line) for line in lines):
            blocks.append(("photos", [IMAGE_LINE.match(line).groups() for line in lines]))
        elif len(lines) == 1 and lines[0].startswith("## "):
            blocks.append(("h2", lines[0][3:].strip()))
        elif all(line.startswith(">") for line in lines):
            blocks.append(("quote", " ".join(line.lstrip("> ").strip() for line in lines)))
        elif any(line.startswith(("#", "![")) for line in lines):
            die(f"{path.relative_to(ROOT)}: put headings and photo lines in their own paragraph:\n   {lines[0]}")
        else:
            blocks.append(("p", " ".join(lines)))
    return blocks


# ----------------------------------------------------------------- photos

def image_size(path: Path) -> tuple[int, int]:
    out = subprocess.run(["magick", "identify", "-format", "%w %h", str(path)],
                         check=True, capture_output=True, text=True).stdout.split()
    return int(out[0]), int(out[1])


def make_photos(slug: str, names: list[str], trip_dir: Path) -> dict[str, dict]:
    """Return {name: {full, thumb, w, h, tw, th}} with paths relative to the site root."""
    if not shutil.which("magick"):
        print("   (ImageMagick not found: reusing committed web copies only)")
    out_dir = MEDIA / slug
    out_dir.mkdir(parents=True, exist_ok=True)
    info = {}
    for name in names:
        stem = Path(name).stem
        full, thumb = out_dir / f"{stem}.jpg", out_dir / f"{stem}-thumb.jpg"
        src = trip_dir / "inbox" / "photos" / name
        if src.exists() and shutil.which("magick"):
            stale = not full.exists() or src.stat().st_mtime > full.stat().st_mtime
            if stale:
                for target, px, quality in ((full, FULL_PX, 82), (thumb, THUMB_PX, 80)):
                    subprocess.run(["magick", str(src), "-auto-orient", "-resize", f"{px}x{px}>",
                                    "-strip", "-interlace", "Plane", "-quality", str(quality),
                                    str(target)], check=True)
                print(f"   photo  {name} -> {full.relative_to(ROOT)}")
        if not (full.exists() and thumb.exists()):
            die(f"{slug}: photo '{name}' is missing. Put the original in "
                f"content/travel/{slug}/inbox/photos/{name}")
        w, h = image_size(full)
        tw, th = image_size(thumb)
        info[name] = {"full": f"assets/media/travel/{slug}/{full.name}",
                      "thumb": f"assets/media/travel/{slug}/{thumb.name}",
                      "w": w, "h": h, "tw": tw, "th": th}
    return info


# ------------------------------------------------------------------ pages

def photo_grid(items, photos, prefix, lang) -> str:
    cls = "photo-grid photo-grid--single" if len(items) == 1 else "photo-grid"
    sizes = "(max-width: 800px) 100vw, 760px" if len(items) == 1 else "(max-width: 560px) 100vw, 380px"
    figures = []
    for caption, name in items:
        p = photos[name]
        cap = esc(caption)
        figures.append(
            f'      <figure>\n'
            f'        <a href="{prefix}{p["full"]}" data-full="{prefix}{p["full"]}" data-caption="{cap}" '
            f'aria-label="{UI[lang]["enlarge"]}: {cap}">'
            f'<img src="{prefix}{p["thumb"]}" srcset="{prefix}{p["thumb"]} {p["tw"]}w, {prefix}{p["full"]} {p["w"]}w" '
            f'sizes="{sizes}" alt="{cap}" width="{p["tw"]}" height="{p["th"]}" loading="lazy" decoding="async"></a>\n'
            f'        <figcaption>{cap}</figcaption>\n'
            f'      </figure>')
    return f'    <div class="{cls}">\n' + "\n".join(figures) + "\n    </div>"


def story_html(blocks, photos, prefix, lang) -> str:
    parts = []
    for kind, value in blocks:
        if kind == "h2":
            parts.append(f"    <h2>{inline(value)}</h2>")
        elif kind == "p":
            parts.append(f"    <p>{inline(value)}</p>")
        elif kind == "quote":
            parts.append(f"    <blockquote><p>{inline(value)}</p></blockquote>")
        else:
            parts.append(photo_grid(value, photos, prefix, lang))
    return "\n".join(parts)


SPRITE = """<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true" focusable="false">
  <defs>
    <symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></symbol>
    <symbol id="i-moon" viewBox="0 0 24 24"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></symbol>
    <symbol id="i-close" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></symbol>
    <symbol id="i-arrow-up" viewBox="0 0 24 24"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></symbol>
    <symbol id="i-arrow-left" viewBox="0 0 24 24"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></symbol>
    <symbol id="i-pin" viewBox="0 0 24 24"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></symbol>
  </defs>
</svg>"""

THEME_SCRIPT = """  <script>
    /* Apply the saved theme before first paint to avoid a flash. */
    (function () {
      try {
        var saved = localStorage.getItem('cv-theme');
        var theme = saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        document.documentElement.setAttribute('data-theme', theme);
      } catch (e) {
        document.documentElement.setAttribute('data-theme', 'light');
      }
    })();
  </script>"""

FONTS = ('<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;'
         'family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;0,8..60,700;1,8..60,400&amp;'
         'display=swap" rel="stylesheet">')


def trip_page(trip, lang, blocks, photos, start, end, year) -> str:
    ui = UI[lang]
    slug = trip["slug"]
    # travel/<slug>/ is two levels below the root; zh/travel/<slug>/ is three.
    prefix = "../../" if lang == "en" else "../../../"
    home = "../../"                                   # the main page in the same language
    other = f"../../zh/travel/{slug}/" if lang == "en" else f"../../../travel/{slug}/"
    url_en = f"{SITE_URL}travel/{slug}/"
    url_zh = f"{SITE_URL}zh/travel/{slug}/"
    place, country = trip[f"place_{lang}"], trip[f"country_{lang}"]
    teaser = trip[f"teaser_{lang}"]
    cover = photos[trip["cover"]]
    cover_alt = trip.get(f"cover_alt_{lang}", place)
    title = ui["title"].format(place=place, country=country)
    sep = " · "
    kicker = f'{ui["kicker"]}{sep}{country}{sep}{when(start, end, lang)}'
    switch = ('<a class="icon-btn lang-switch" href="{href}" hreflang="zh-CN" lang="zh-CN" title="中文版" '
              'aria-label="切换到中文版 / Chinese version">中文</a>' if lang == "en" else
              '<a class="icon-btn lang-switch" href="{href}" hreflang="en" lang="en" title="English version" '
              'aria-label="Switch to English / 切换到英文版">EN</a>').format(href=other)
    pdf = (f'<a href="{prefix}assets/files/CV_HaoLi_EN.pdf" download>PDF CV</a>' if lang == "en" else
           f'<a href="{prefix}assets/files/CV_HaoLi_CN.pdf" download>中文 PDF</a>')

    return f"""<!DOCTYPE html>
<!-- Generated by tools/build_travel.py from content/travel/{slug}/. Do not edit by hand. -->
<html lang="{ui["html_lang"]}" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">

  <title>{esc(title)}</title>
  <meta name="description" content="{esc(teaser)}">
  <meta name="author" content="Hao Li">

  <link rel="canonical" href="{url_en if lang == "en" else url_zh}">
  <link rel="alternate" hreflang="en" href="{url_en}">
  <link rel="alternate" hreflang="zh-CN" href="{url_zh}">
  <link rel="alternate" hreflang="x-default" href="{url_en}">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="{ui["og_locale"]}">
  <meta property="og:title" content="{esc(title)}">
  <meta property="og:description" content="{esc(teaser)}">
  <meta property="og:url" content="{url_en if lang == "en" else url_zh}">
  <meta property="og:image" content="{SITE_URL}{cover["full"]}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#f7f6f2">

  <link rel="icon" href="{prefix}assets/img/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="{prefix}assets/img/apple-touch-icon.png">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  {FONTS}

  <link rel="stylesheet" href="{prefix}assets/css/style.css">

{THEME_SCRIPT}
</head>
<body class="trip-page">

<a class="skip-link" href="#main">{ui["skip"]}</a>

{SPRITE}

<header class="site-header" id="siteHeader">
  <div class="wrap site-header__inner">
    <a class="brand" href="{home}" aria-label="{ui["home"]}">
      <span class="brand__mark" aria-hidden="true">HL</span>
      <span class="brand__text">
        <span class="brand__name">{ui["name"]}</span>
        <span class="brand__role">{ui["role"]}</span>
      </span>
    </a>

    <div class="header-actions">
      {switch}
      <button class="icon-btn" id="themeToggle" type="button" aria-label="{ui["theme"]}" aria-pressed="false" title="{ui["theme_title"]}">
        <svg class="icon-moon" aria-hidden="true"><use href="#i-moon"></use></svg>
        <svg class="icon-sun" aria-hidden="true"><use href="#i-sun"></use></svg>
      </button>
    </div>
  </div>
</header>

<a id="top"></a>
<main id="main" class="trip-main">
  <div class="wrap">
    <a class="trip-back" href="{home}#travel"><svg aria-hidden="true"><use href="#i-arrow-left"></use></svg>{ui["back"]}</a>

    <header class="trip-head">
      <p class="trip-kicker">{esc(kicker)}</p>
      <h1 class="trip-title">{esc(place)}</h1>
      <p class="trip-teaser">{esc(teaser)}</p>
    </header>

    <figure class="trip-cover">
      <img src="{prefix}{cover["full"]}" alt="{esc(cover_alt)}" width="{cover["w"]}" height="{cover["h"]}" fetchpriority="high" decoding="async">
    </figure>

    <article class="story">
{story_html(blocks, photos, prefix, lang)}
    </article>
  </div>
</main>

<footer class="site-footer">
  <div class="wrap site-footer__inner">
    <p>{ui["footer"].format(year=year)}</p>
    <nav class="site-footer__links" aria-label="{ui["footer_nav"]}">
      <a href="{home}">{ui["footer_cv"]}</a>
      {pdf}
      <a href="#top">{ui["to_top"]}</a>
    </nav>
  </div>
</footer>

<button class="to-top" id="toTop" type="button" aria-label="{ui["to_top"]}">
  <svg aria-hidden="true"><use href="#i-arrow-up"></use></svg>
</button>

<dialog class="media-dialog" id="mediaDialog" aria-labelledby="mediaDialogTitle">
  <div class="media-dialog__inner">
    <div class="media-dialog__head">
      <h2 class="media-dialog__title" id="mediaDialogTitle"></h2>
      <button class="icon-btn media-dialog__close" type="button" data-dialog-close aria-label="{ui["close"]}"><svg aria-hidden="true"><use href="#i-close"></use></svg></button>
    </div>
    <div class="media-dialog__body"></div>
  </div>
</dialog>

<script src="{prefix}assets/js/app.js" defer></script>
</body>
</html>
"""


def trip_list(trips, lang) -> str:
    """The static list that the globe turns into pins (relative to index.html or zh/index.html)."""
    prefix = "" if lang == "en" else "../"
    items = []
    for trip, photos, start, end in trips:
        cover = photos[trip["cover"]]
        place = f'{trip[f"place_{lang}"]}{", " if lang == "en" else "，"}{trip[f"country_{lang}"]}'
        items.append(
            f'                <li><a class="trip-list__item" href="travel/{trip["slug"]}/" '
            f'data-lat="{trip["lat"]}" data-lon="{trip["lon"]}" '
            f'data-teaser="{esc(trip[f"teaser_{lang}"])}" data-cover="{prefix}{cover["thumb"]}">'
            f'<img src="{prefix}{cover["thumb"]}" alt="" width="{cover["tw"]}" height="{cover["th"]}" loading="lazy" decoding="async">'
            f'<span><span class="trip-list__place">{esc(place)}</span>'
            f'<span class="trip-list__when">{when(start, end, lang)}</span></span></a></li>')
    return ('<!-- trips:start (generated by tools/build_travel.py; do not edit by hand) -->\n'
            '              <ul class="trip-list">\n' + "\n".join(items) + "\n              </ul>\n"
            "              <!-- trips:end -->")


def write_if_changed(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    if not path.exists() or path.read_text(encoding="utf-8") != text:
        path.write_text(text, encoding="utf-8")
        print(f"   wrote  {path.relative_to(ROOT)}")


def main() -> None:
    trips = []
    for trip_dir in sorted(p for p in CONTENT.glob("*") if (p / "trip.json").exists()):
        trip = json.loads((trip_dir / "trip.json").read_text(encoding="utf-8"))
        missing = [key for key in REQUIRED if not trip.get(key) and trip.get(key) != 0]
        if missing:
            die(f"{trip_dir.name}/trip.json is missing: {', '.join(missing)}")
        if trip["slug"] != trip_dir.name:
            die(f"{trip_dir.name}/trip.json: slug must equal the folder name")
        start, end = dt.date.fromisoformat(trip["start"]), dt.date.fromisoformat(trip["end"])
        stories = {}
        for lang in ("en", "zh"):
            path = trip_dir / f"story.{lang}.md"
            if not path.exists():
                die(f"{trip_dir.name}: story.{lang}.md is missing")
            stories[lang] = parse_story(path)
        names = [trip["cover"]]
        per_lang = {}
        for lang, blocks in stories.items():
            per_lang[lang] = [name for kind, value in blocks if kind == "photos" for _, name in value]
            names += [n for n in per_lang[lang] if n not in names]
        if per_lang["en"] != per_lang["zh"]:
            die(f"{trip_dir.name}: story.en.md and story.zh.md must use the same photos in the same order")
        print(f"-- {trip['slug']}")
        photos = make_photos(trip["slug"], names, trip_dir)
        year = max(end.year, 2026)
        write_if_changed(ROOT / "travel" / trip["slug"] / "index.html",
                         trip_page(trip, "en", stories["en"], photos, start, end, year))
        write_if_changed(ROOT / "zh" / "travel" / trip["slug"] / "index.html",
                         trip_page(trip, "zh", stories["zh"], photos, start, end, year))
        trips.append((trip, photos, start, end))

    trips.sort(key=lambda t: t[2], reverse=True)       # newest first
    marker = re.compile(r"<!-- trips:start.*?<!-- trips:end -->", re.S)
    for page, lang in ((ROOT / "index.html", "en"), (ROOT / "zh" / "index.html", "zh")):
        text = page.read_text(encoding="utf-8")
        if not marker.search(text):
            die(f"{page.relative_to(ROOT)} has no <!-- trips:start --> … <!-- trips:end --> block")
        write_if_changed(page, marker.sub(lambda _m: trip_list(trips, lang), text, count=1))
    print(f"✓ {len(trips)} trip(s) built")


if __name__ == "__main__":
    main()
