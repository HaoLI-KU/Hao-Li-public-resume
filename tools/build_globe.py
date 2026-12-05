#!/usr/bin/env python3
"""Build the land dots of the travel globe:

    assets/data/globe-land.json        coarse layer, Natural Earth 1:110m, 1.5°
    assets/data/globe-land-mid.json    mid layer, Natural Earth 1:50m, 0.5°
    assets/data/globe-land-fine.json   fine layer, Natural Earth 1:50m, 0.2°
                                       (mid and fine load only when zoomed in)

    python3 tools/build_globe.py         (or: make globe)

Run once; re-run only to change the dot density. It downloads the Natural
Earth land polygons (public domain, "Made with Natural Earth") into .cache/,
lays a grid of evenly spaced dots over the sphere (rows of latitude, fewer dots
towards the poles) and keeps the dots that fall on land.

Output, read by assets/js/globe.js:
    {"step": 1.5, "eq": 240, "rows": [[start, length, start, length, …], …]}
Row r sits at latitude -90 + step·(r + ½) and holds n = max(1, round(eq·cos lat))
dots; dot c sits at longitude -180 + 360·(c + ½)/n. Each row lists its runs of
land dots as (first column, run length) pairs. Standard library only.
"""
from __future__ import annotations

import bisect
import json
import math
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/"
DATA = ROOT / "assets" / "data"
LAYERS = [
    # (source file, output, degrees between rows, dots around the equator)
    ("ne_110m_land.geojson", DATA / "globe-land.json", 1.5, 240),
    ("ne_50m_land.geojson", DATA / "globe-land-mid.json", 0.5, 720),
    ("ne_50m_land.geojson", DATA / "globe-land-fine.json", 0.2, 1800),
]


def load_rings(name: str) -> list[list[tuple[float, float]]]:
    cache = ROOT / ".cache" / name
    if not cache.exists():
        cache.parent.mkdir(parents=True, exist_ok=True)
        print(f"   downloading {BASE + name}")
        with urllib.request.urlopen(BASE + name, timeout=120) as response:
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


def build(name: str, out: Path, step: float, eq: int) -> None:
    rings = load_rings(name)
    edges = [(ring[i - 1], ring[i]) for ring in rings for i in range(len(ring))]
    rows, total = [], 0
    for r in range(round(180 / step)):
        lat = -90 + step * (r + 0.5)
        n = max(1, round(eq * math.cos(math.radians(lat))))
        xs = crossings(lat, edges)
        runs, start = [], None
        for c in range(n):
            lon = -180 + 360 * (c + 0.5) / n
            land = (len(xs) - bisect.bisect_right(xs, lon)) % 2 == 1   # even-odd: edges to the east
            if land and start is None:
                start = c
            if not land and start is not None:
                runs += [start, c - start]
                start = None
        if start is not None:
            runs += [start, n - start]
        total += sum(runs[1::2])
        rows.append(runs)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps({"step": step, "eq": eq, "rows": rows}, separators=(",", ":")) + "\n",
                   encoding="utf-8")
    print(f"✓ {out.relative_to(ROOT)}: {total} land dots, {out.stat().st_size / 1024:.1f} KB")


def main() -> None:
    for layer in LAYERS:
        build(*layer)


if __name__ == "__main__":
    main()
