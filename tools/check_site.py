#!/usr/bin/env python3
"""Sanity checks for the static web CV (English and Chinese pages).

Run from anywhere:  python3 tools/check_site.py
or via the Makefile: make check

Checks, per page: tag balance, duplicate ids, local links/assets, in-page
anchors, scroll-spy targets, image alt text, head metadata, and the privacy
rules in guideline/privacy.md (no phone number on any page).
"""

from __future__ import annotations

import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VOID = {
    "area", "base", "br", "col", "embed", "hr", "img", "input",
    "link", "meta", "param", "source", "track", "wbr",
}

PAGES = ["index.html", "zh/index.html"]

REQUIRED = [
    "index.html",
    "zh/index.html",
    "assets/css/style.css",
    "assets/js/app.js",
    "assets/files/CV_HaoLi_EN.pdf",
    "assets/files/CV_HaoLi_CN.pdf",
    "assets/img/hao-li.jpg",
    "assets/img/favicon.svg",
    "assets/img/apple-touch-icon.png",
    "assets/img/og-card.png",
    ".nojekyll",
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
        self.errors: list[str] = []

    def handle_starttag(self, tag: str, attrs) -> None:
        data = dict(attrs)
        if data.get("id"):
            self.ids.append(data["id"])
        for key in ("href", "src"):
            if data.get(key):
                self.refs.append(data[key])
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
    page = ROOT / rel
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
        elif ROOT.resolve() not in target.parents and target != ROOT.resolve():
            err(f"link leaves the site: {ref}")

    # Same-page anchors must resolve.
    for ref in sorted(set(parser.refs)):
        if ref.startswith("#") and len(ref) > 1 and ref[1:] not in seen:
            err(f"broken anchor: {ref}")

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
    return html


def main() -> int:
    errors: list[str] = []
    warnings: list[str] = []

    for rel in REQUIRED:
        path = ROOT / rel
        if not path.is_file():
            errors.append(f"missing file: {rel}")
        elif path.stat().st_size == 0 and rel != ".nojekyll":
            errors.append(f"empty file: {rel}")

    pages = {rel: check_page(rel, errors, warnings) for rel in PAGES}

    # Both languages must expose the same sections and navigation targets.
    ids = {rel: re.findall(r'<section[^>]*\bid="([^"]+)"', html) for rel, html in pages.items()}
    if len(set(map(tuple, ids.values()))) > 1:
        errors.append(f"section ids differ between pages: {ids}")
    tabs = {rel: re.findall(r'data-tab="([^"]+)"', html) for rel, html in pages.items()}
    if len(set(map(tuple, tabs.values()))) > 1:
        errors.append(f"publication tabs differ between pages: {tabs}")

    if errors:
        print(f"\n✗ {len(errors)} problem(s) found:\n")
        for item in errors:
            print(f"  - {item}")
        return 1

    print(f"✓ {len(PAGES)} pages — all local links and anchors resolve, privacy checks pass")
    if warnings:
        print(f"  {len(warnings)} warning(s):")
        for item in warnings:
            print(f"  - {item}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
