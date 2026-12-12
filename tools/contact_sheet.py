#!/usr/bin/env python3
"""Contact sheets of photo folders, for the agent and the owner to review.

    python3 tools/contact_sheet.py <folder> [<folder> …]

For each folder (usually an inbox/photos/ folder or one of its dated
subfolders) it writes .cache/sheets/<trip-or-home[_subfolder]>.jpg: every photo in time
order (EXIF DateTimeOriginal, else file name), numbered, labelled with its file
name and time, four per row. It also prints one line per photo
(number, time, GPS if any, file name) so places can be identified; GPS is
never published. Originals are only read: nothing is moved, renamed or deleted.
Sheets go to .cache/ (git-ignored). Needs ImageMagick 7 (`magick`).
"""
from __future__ import annotations

import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / ".cache" / "sheets"
PHOTOS = {".jpg", ".jpeg", ".png", ".heic", ".heif"}


def exif(path: Path) -> tuple[str, str]:
    fmt = "%[EXIF:DateTimeOriginal]|%[EXIF:GPSLatitude] %[EXIF:GPSLatitudeRef] %[EXIF:GPSLongitude] %[EXIF:GPSLongitudeRef]"
    result = subprocess.run(["magick", "identify", "-format", fmt, f"{path}[0]"], capture_output=True, text=True)
    when, _, gps = result.stdout.partition("|")
    return when.strip(), gps.strip()


def sheet_name(folder: Path) -> str:
    """content/travel/2026-03-graz/inbox/photos -> 2026-03-graz;
    content/places/odense/inbox/photos/2026-02-snow -> odense_2026-02-snow."""
    try:
        parts = folder.relative_to(ROOT / "content").parts
    except ValueError:
        return folder.name
    return "_".join(p for p in parts if p not in ("travel", "places", "inbox", "photos")) or folder.name


def sheet(folder: Path) -> Path:
    photos = sorted(p for p in folder.iterdir() if p.is_file() and p.suffix.lower() in PHOTOS)
    if not photos:
        sys.exit(f"{folder}: no photos")
    items = sorted((exif(p) + (p,) for p in photos), key=lambda item: (item[0] or "9999", item[2].name))
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        tiles = []
        for n, (when, gps, path) in enumerate(items, 1):
            tile = Path(tmp) / f"{n:03d}.jpg"
            label = f"{n} {path.name[:22]} {when[5:16]}"
            subprocess.run(["magick", f"{path}[0]", "-auto-orient", "-resize", "420x420", "-background", "#222",
                            "-gravity", "center", "-extent", "420x420", "-fill", "white", "-undercolor", "#000a",
                            "-pointsize", "17", "-gravity", "south", "-annotate", "+0+4", label, str(tile)],
                           check=True)
            tiles.append(str(tile))
            print(f"{n:3d}  {when or '-':19}  {gps or '-':40}  {path.name}")
        out = OUT / f"{sheet_name(folder)}.jpg"
        subprocess.run(["magick", "montage", *tiles, "-tile", "4x", "-geometry", "+4+4", "-background", "#111",
                        str(out)], check=True)
    print(f"✓ {out.relative_to(ROOT)}")
    return out


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    for arg in sys.argv[1:]:
        sheet(Path(arg).resolve())


if __name__ == "__main__":
    main()
