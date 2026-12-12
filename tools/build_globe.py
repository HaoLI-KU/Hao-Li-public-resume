#!/usr/bin/env python3
"""Build the land dots of the travel globe:

    assets/data/globe-land.json         coarse layer, Natural Earth 1:110m, 1.5°
    assets/data/globe-land-mid.json     mid layer, Natural Earth 1:50m, 0.5°
    assets/data/globe-land-fine.json    fine layer, Natural Earth 1:50m, 0.2°
    assets/data/globe-land-local.json   detail layer, Natural Earth 1:10m, 0.04°
    assets/data/globe-land-street.json  detail layer, Natural Earth 1:10m, 0.015°
                                        (all but the coarse layer load only when zoomed in)

    python3 tools/build_globe.py           (or: make globe) all five layers
    python3 tools/build_globe.py --detail  only the two detail layers, if the pins changed
                                           (run by make travel)

It downloads the Natural Earth land polygons (public domain, "Made with
Natural Earth") into .cache/, lays a grid of evenly spaced dots over the
sphere (rows of latitude, fewer dots towards the poles) and keeps the dots
that fall on land.

The three global layers cover the whole Earth; re-run them only to change
the dot density. The two detail layers cover only boxes around the places
with a pin (every trip.json and place.json under content/), so they stay
small; they are rebuilt when a pin is added, moved or removed.

Output, read by assets/js/globe.js:
    {"step": 1.5, "eq": 240, "rows": [[start, length, start, length, …], …]}
Row r sits at latitude -90 + step·(r + ½) and holds n = max(1, round(eq·cos lat))
dots; dot c sits at longitude -180 + 360·(c + ½)/n. Each row lists its runs of
land dots as (first column, run length) pairs. A detail layer adds
    "row0": index of its first row (rows before it are empty and left out),
    "boxes": [[lat_min, lat_max, lon_min, lon_max], …] (the areas it covers),
    "pins": [[lat, lon], …] (the places it was built for).
Standard library only.
"""
from __future__ import annotations

import bisect
import json
import math
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/"
DATA = ROOT / "docs" / "assets" / "data"
LAYERS = [
    # (source file, output, degrees between rows, dots around the equator)
    ("ne_110m_land.geojson", DATA / "globe-land.json", 1.5, 240),
    ("ne_50m_land.geojson", DATA / "globe-land-mid.json", 0.5, 720),
    ("ne_50m_land.geojson", DATA / "globe-land-fine.json", 0.2, 1800),
]
DETAIL = [
    # (source file, output, degrees between rows, dots around the equator,
    #  half-height of the box around each pin, in degrees of latitude)
    ("ne_10m_land.geojson", DATA / "globe-land-local.json", 0.04, 9000, 8.0),
    ("ne_10m_land.geojson", DATA / "globe-land-street.json", 0.015, 24000, 2.5),
]
BAND = 0.25          # degrees of latitude per edge bucket (detail layers)


def load_rings(name: str) -> list[list[tuple[float, float]]]:
    cache = ROOT / ".cache" / name
    if not cache.exists():
        cache.parent.mkdir(parents=True, exist_ok=True)
        print(f"   downloading {BASE + name}")
        with urllib.request.urlopen(BASE + name, timeout=300) as response:
            cache.write_bytes(response.read())
    data = json.loads(cache.read_text(encoding="utf-8"))
    rings = []
    for feature in data["features"]:
        geometry = feature["geometry"]
        polygons = geometry["coordinates"] if geometry["type"] == "MultiPolygon" else [geometry["coordinates"]]
        for polygon in polygons:
            for ring in polygon:                       # outer ring and holes: even-odd rule
                rings.append([(float(p[0]), float(p[1])) for p in ring])
    return rings


def crossings(lat: float, edges) -> list[float]:
    """Longitudes where the parallel `lat` crosses a ring edge, sorted."""
    xs = []
    for (xi, yi), (xj, yj) in edges:
        if (yi > lat) != (yj > lat):
            xs.append((xj - xi) * (lat - yi) / (yj - yi) + xi)
    xs.sort()
    return xs


def is_land(lon: float, xs: list[float]) -> bool:
    return (len(xs) - bisect.bisect_right(xs, lon)) % 2 == 1   # even-odd: edges to the east


def columns(lat: float, eq: int) -> int:
    # floor(x + ½) rounds like JavaScript's Math.round in globe.js
    return max(1, math.floor(eq * math.cos(math.radians(lat)) + 0.5))


def runs_of(flags) -> list[int]:
    """(first column, length) pairs of the consecutive land columns in `flags`,
    an iterable of (column, is_land) in increasing column order."""
    runs, start, last = [], None, None
    for c, land in flags:
        if start is not None and (not land or c != last + 1):
            runs += [start, last + 1 - start]
            start = None
        if land and start is None:
            start = c
        last = c
    if start is not None:
        runs += [start, last + 1 - start]
    return runs


def build(name: str, out: Path, step: float, eq: int) -> None:
    rings = load_rings(name)
    edges = [(ring[i - 1], ring[i]) for ring in rings for i in range(len(ring))]
    rows, total = [], 0
    for r in range(round(180 / step)):
        lat = -90 + step * (r + 0.5)
        n = max(1, round(eq * math.cos(math.radians(lat))))
        xs = crossings(lat, edges)
        runs = runs_of((c, is_land(-180 + 360 * (c + 0.5) / n, xs)) for c in range(n))
        total += sum(runs[1::2])
        rows.append(runs)
    write(out, {"step": step, "eq": eq, "rows": rows}, total)


def write(out: Path, data: dict, total: int) -> None:
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(data, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"✓ {out.relative_to(ROOT)}: {total} land dots, {out.stat().st_size / 1024:.1f} KB")


# ------------------------------------------------------------ detail layers
def pins() -> list[list[float]]:
    """Every trip and home coordinate, rounded and sorted (duplicates once)."""
    found = set()
    for pattern in ("content/travel/*/trip.json", "content/places/*/place.json"):
        for path in ROOT.glob(pattern):
            data = json.loads(path.read_text(encoding="utf-8"))
            if isinstance(data.get("lat"), (int, float)) and isinstance(data.get("lon"), (int, float)):
                found.add((round(data["lat"], 2), round(data["lon"], 2)))
    return [list(p) for p in sorted(found)]


def boxes_for(points: list[list[float]], half: float) -> list[list[float]]:
    """A box half·2 degrees tall around each pin, as wide on the ground as it is tall."""
    out = []
    for lat, lon in points:
        wide = min(180.0, half / max(0.05, math.cos(math.radians(lat))))
        out.append([round(max(-89.9, lat - half), 3), round(min(89.9, lat + half), 3),
                    round(lon - wide, 3), round(lon + wide, 3)])
    return out


def build_detail(rings, out: Path, step: float, eq: int, half: float, points) -> None:
    boxes = boxes_for(points, half)
    # Bucket the edges by latitude band so each row tests only the edges near it.
    buckets: dict[int, list] = {}
    for ring in rings:
        for i in range(len(ring)):
            a, b = ring[i - 1], ring[i]
            for k in range(math.floor(min(a[1], b[1]) / BAND), math.floor(max(a[1], b[1]) / BAND) + 1):
                buckets.setdefault(k, []).append((a, b))
    first = min(math.floor((b[0] + 90) / step) for b in boxes)
    last = max(math.floor((b[1] + 90) / step) for b in boxes)
    rows, total = [], 0
    for r in range(first, last + 1):
        lat = -90 + step * (r + 0.5)
        n = columns(lat, eq)
        cols = set()
        for lat0, lat1, lon0, lon1 in boxes:
            if not lat0 <= lat <= lat1:
                continue
            c0 = math.ceil((lon0 + 180) * n / 360 - 0.5)
            c1 = math.floor((lon1 + 180) * n / 360 - 0.5)
            for c in range(c0, c1 + 1):
                cols.add(c % n)
        if not cols:
            rows.append([])
            continue
        xs = crossings(lat, buckets.get(math.floor(lat / BAND), []))
        runs = runs_of((c, is_land(-180 + 360 * (c + 0.5) / n, xs)) for c in sorted(cols))
        total += sum(runs[1::2])
        rows.append(runs)
    while rows and not rows[-1]:
        rows.pop()
    while rows and not rows[0]:
        rows.pop(0)
        first += 1
    write(out, {"step": step, "eq": eq, "row0": first, "boxes": boxes, "pins": points, "rows": rows}, total)


def detail_current(out: Path, points) -> bool:
    if not out.exists():
        return False
    try:
        return json.loads(out.read_text(encoding="utf-8")).get("pins") == points
    except ValueError:
        return False


def build_details(only_if_changed: bool) -> None:
    points = pins()
    todo = [layer for layer in DETAIL if not (only_if_changed and detail_current(layer[1], points))]
    if not todo:
        return
    if not points:
        sys.exit("no trip or home coordinates under content/")
    rings_by_source: dict[str, list] = {}
    for name, out, step, eq, half in todo:
        if name not in rings_by_source:
            rings_by_source[name] = load_rings(name)
        build_detail(rings_by_source[name], out, step, eq, half, points)


def main() -> None:
    if "--detail" in sys.argv[1:]:
        build_details(only_if_changed=True)
        return
    for layer in LAYERS:
        build(*layer)
    build_details(only_if_changed=False)


if __name__ == "__main__":
    main()
