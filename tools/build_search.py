#!/usr/bin/env python3
"""Site search index: assets/data/search.en.json and assets/data/search.zh.json.

Reads only the published HTML (the four main pages of each language, every trip
page and every home page), so the index can hold nothing the site does not
already show. assets/js/search.js fetches the index of the page's language the
first time a reader opens the search (header button, "/" or Ctrl/Cmd+K).

One entry per findable thing, in page order:
    {"g": group, "t": title, "c": context, "u": URL from the site root, "x": text}
groups: home (CV sections and their items; the selected publications are left
out, they copy the publications page), research (sections and projects),
publications (every paper and talk; the URL opens the page filtered to it),
life (sections, piano videos, trip pages, home pages and their moments, living pages and their notes).

Hidden elements, aria-hidden decoration, scripts, styles, SVG and HTML comments
never reach the index. Run with `make search` (also run by `make travel`);
`make check` fails when the committed index is out of date.
"""
from __future__ import annotations

import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "docs"                  # the published website
OUT = SITE / "assets" / "data"
LANGS = (("en", ""), ("zh", "zh/"))
CAP = 12000                      # characters of text kept per entry: whole stories and moments
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta",
        "source", "track", "wbr"}
SKIP = {"script", "style", "svg", "noscript", "head"}
BLOCK = {"p", "div", "li", "ul", "ol", "h1", "h2", "h3", "h4", "h5", "h6", "figure",
         "figcaption", "section", "article", "header", "footer", "blockquote", "br",
         "td", "th", "tr", "dt", "dd", "template", "nav", "aside", "button"}


# ------------------------------------------------------------------ mini DOM

class Node:
    __slots__ = ("tag", "attrs", "children")

    def __init__(self, tag: str, attrs: dict):
        self.tag, self.attrs, self.children = tag, attrs, []

    def has(self, cls: str) -> bool:
        return cls in (self.attrs.get("class") or "").split()

    def iter(self):
        yield self
        for child in self.children:
            if isinstance(child, Node):
                yield from child.iter()

    def find_all(self, pred) -> list["Node"]:
        return [n for n in self.iter() if n is not self and pred(n)]

    def find(self, pred) -> "Node | None":
        return next((n for n in self.iter() if n is not self and pred(n)), None)

    def text(self, exclude=(), raw: bool = False) -> str:
        """Visible text, whitespace collapsed. `exclude`: nodes (or predicates) to skip.
        raw: read this node even if it is aria-hidden (publication numbers)."""
        parts: list[str] = []

        def skipped(node: Node) -> bool:
            if node.tag in SKIP or "hidden" in node.attrs or node.has("sr-only"):
                return True
            if node.attrs.get("aria-hidden") == "true" and not (raw and node is self):
                return True
            return any(node is e if isinstance(e, Node) else e(node) for e in exclude)

        def walk(node: Node) -> None:
            if skipped(node):
                return
            block = node.tag in BLOCK
            if block:
                parts.append(" ")
            for child in node.children:
                if isinstance(child, Node):
                    walk(child)
                else:
                    parts.append(child)
            if block:
                parts.append(" ")

        walk(self)
        return re.sub(r"\s+", " ", "".join(parts)).strip()


class TreeBuilder(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node("#root", {})
        self.stack = [self.root]

    def handle_starttag(self, tag, attrs):
        node = Node(tag, {k: (v if v is not None else "") for k, v in attrs})
        self.stack[-1].children.append(node)
        if tag not in VOID:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        self.stack[-1].children.append(Node(tag, {k: (v or "") for k, v in attrs}))

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i].tag == tag:
                del self.stack[i:]
                return

    def handle_data(self, data):
        self.stack[-1].children.append(data)


def parse(path: Path) -> Node:
    builder = TreeBuilder()
    builder.feed(path.read_text(encoding="utf-8"))
    return builder.root


# ------------------------------------------------------------------ helpers

def cls(name: str):
    return lambda n: n.has(name)


def first_text(node: Node, *names: str) -> str:
    for name in names:
        found = node.find(cls(name))
        if found:
            return found.text()
    return ""


def title_of(article: Node) -> str:
    """The first heading-like element of an item: class ending in __title, __role or __name."""
    found = article.find(lambda n: n.tag in ("h3", "h4", "h5", "p", "span") and any(
        c.endswith(("__title", "__role", "__name")) for c in (n.attrs.get("class") or "").split()))
    return found.text() if found else ""


def sections(page: Node) -> list[Node]:
    return [n for n in page.find_all(lambda n: n.tag == "section" and n.has("section"))
            if n.attrs.get("id") and "hidden" not in n.attrs]


def entry(group: str, title: str, context: str, url: str, text: str) -> dict:
    return {"g": group, "t": title, "c": context, "u": url, "x": text[:CAP].rstrip()}


def short_query(title: str, limit: int = 60) -> str:
    """A prefix of a title, cut at a word, for the publications filter (?q=)."""
    if len(title) <= limit:
        return title
    cut = title[:limit]
    return cut[:cut.rfind(" ")] if " " in cut else cut


# ------------------------------------------------------------------ pages

def home_entries(base: str) -> list[dict]:
    page = parse(SITE / base / "index.html")
    out = []
    for sec in sections(page):
        sid = sec.attrs["id"]
        if sid == "publications":                     # copies of the publications page
            continue
        title = first_text(sec, "section__title")
        note = first_text(sec, "section__note")
        articles = sec.find_all(lambda n: n.tag == "article")
        loose = sec.text(exclude=articles)
        out.append(entry("home", title, note, f"{base}#{sid}", loose))
        for art in articles:
            name = title_of(art)
            if not name:
                continue
            when = first_text(art, "entry__when", "card__meta")
            context = f"{title} · {when}" if when else title
            out.append(entry("home", name, context, f"{base}#{sid}", art.text()))
    return out


def research_entries(base: str) -> list[dict]:
    page = parse(SITE / base / "research" / "index.html")
    out = []
    for sec in sections(page):
        sid = sec.attrs["id"]
        title = first_text(sec, "section__title")
        projects = sec.find_all(lambda n: n.tag == "article" and n.has("project"))
        out.append(entry("research", title, first_text(sec, "section__note"),
                         f"{base}research/#{sid}", sec.text(exclude=projects)))
        for proj in projects:
            year = first_text(proj, "project__year")
            out.append(entry("research", first_text(proj, "project__title"),
                             f"{title} · {year}" if year else title,
                             f"{base}research/#{proj.attrs['id']}", proj.text()))
    return out


def publication_entries(base: str) -> list[dict]:
    page = parse(SITE / base / "publications" / "index.html")
    labels = {tab.attrs["data-tab"]: tab.text(exclude=[cls("tab__count")])
              for tab in page.find_all(lambda n: n.tag == "button" and n.has("tab") and "data-tab" in n.attrs)}
    out = []
    for panel in page.find_all(lambda n: "data-panel" in n.attrs):
        name = panel.attrs["data-panel"]
        for item in panel.find_all(lambda n: n.tag == "li" and (n.has("pub") or n.has("talk"))):
            title = first_text(item, "pub__title", "talk__title")
            num_node = item.find(lambda n: n.has("pub__num") or n.has("talk__num"))
            num = num_node.text(raw=True) if num_node else ""
            context = " · ".join(x for x in (num, labels.get(name, name), item.attrs.get("data-year", "")) if x)
            url = f"{base}publications/?tab={name}&q={quote(short_query(title))}#browse"
            out.append(entry("publications", title, context, url, item.text()))
    return out


def life_entries(base: str) -> list[dict]:
    page = parse(SITE / base / "life" / "index.html")
    out = []
    for sec in sections(page):
        sid = sec.attrs["id"]
        title = first_text(sec, "section__title")
        skip = [cls("trip-list"), cls("home-list"), cls("composer-row"), cls("piano-panel"), cls("piano-channel")]
        out.append(entry("life", title, first_text(sec, "section__note"),
                         f"{base}life/#{sid}", sec.text(exclude=skip)))
        sub = first_text(sec, "section__sub")
        for panel in sec.find_all(cls("piano-panel")):       # the link opens that composer's panel
            for video in panel.find_all(lambda n: n.tag == "a" and n.has("yt") and n.attrs.get("data-title")):
                out.append(entry("life", video.attrs["data-title"], f"{title} · {sub}",
                                 f"{base}life/#{panel.attrs['id']}", video.attrs["data-title"]))
    for section in ("living", "travel", "places"):
        for path in sorted((SITE / base / section).glob("*/index.html"), reverse=True):
            slug = path.parent.name
            page = parse(path)
            head = page.find(cls("trip-head"))
            story = page.find(cls("story"))
            if not head:
                continue
            name = first_text(head, "trip-title")
            text = " ".join(t for t in (head.text(), story.text() if story else "") if t)
            out.append(entry("life", name, first_text(head, "trip-kicker"),
                             f"{base}{section}/{slug}/", text))
            for mo in page.find_all(lambda n: n.tag == "li" and n.has("moment") and n.attrs.get("id")):
                more = mo.find(lambda n: n.tag == "template")
                date = first_text(mo, "moment__date")
                out.append(entry("life", first_text(mo, "moment__title"), f"{name} · {date}",
                                 f"{base}{section}/{slug}/#{mo.attrs['id']}",
                                 more.text() if more else mo.text()))
    return out


def build(lang: str) -> str:
    base = dict(LANGS)[lang]
    entries = (home_entries(base) + research_entries(base) + publication_entries(base)
               + life_entries(base))
    entries = [e for e in entries if e["t"]]
    return "[\n" + ",\n".join(json.dumps(e, ensure_ascii=False, separators=(",", ":"))
                              for e in entries) + "\n]\n"


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for lang, _ in LANGS:
        text = build(lang)
        path = OUT / f"search.{lang}.json"
        changed = not path.exists() or path.read_text(encoding="utf-8") != text
        if changed:
            path.write_text(text, encoding="utf-8")
        size = len(text.encode("utf-8")) / 1024
        print(f"   {'wrote' if changed else 'same '}  {path.relative_to(ROOT)}  "
              f"({text.count(chr(10)) - 1} entries, {size:.0f} KB)")


if __name__ == "__main__":
    sys.exit(main())
