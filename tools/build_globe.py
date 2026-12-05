#!/usr/bin/env python3
"""Build assets/data/globe-land.json, the land dots of the travel globe.

    python3 tools/build_globe.py         (or: make globe)

Run once; re-run only to change the dot density. It downloads the Natural
Earth 1:110m land polygons (public domain, "Made with Natural Earth") into
.cache/, lays a grid of evenly spaced dots over the sphere (rows of latitude,
fewer dots towards the poles) and keeps the dots that fall on land.

Output, read by assets/js/globe.js:
    {"step": 1.5, "eq": 240, "rows": [[start, length, start, length, …], …]}
Row r sits at latitude -90 + step·(r + ½) and holds n = max(1, round(eq·cos lat))
dots; dot c sits at longitude -180 + 360·(c + ½)/n. Each row lists its runs of
land dots as (first column, run length) pairs. Standard library only.
"""
from __future__ import annotations

import json
import math
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/"
          "master/geojson/ne_110m_land.geojson")
CACHE = ROOT / ".cache" / "ne_110m_land.geojson"
OUT = ROOT / "assets" / "data" / "globe-land.json"
STEP = 1.5            # degrees between rows
EQ = 240              # dots around the equator


def load_rings() -> list[tuple[tuple[float, float, float, float], list[tuple[float, float]]]]:
    if not CACHE.exists():
        CACHE.parent.mkdir(parents=True, exist_ok=True)
        print(f"   downloading {SOURCE}")
        with urllib.request.urlopen(SOURCE, timeout=60) as response:
            CACHE.write_bytes(response.read())
    data = json.loads(CACHE.read_text(encoding="utf-8"))
    rings = []
    for feature in data["features"]:
        geometry = feature["geometry"]
        polygons = geometry["coordinates"] if geometry["type"] == "MultiPolygon" else [geometry["coordinates"]]
        for polygon in polygons:
            for ring in polygon:                       # outer ring and holes: even-odd rule
                points = [(float(x), float(y)) for x, y in ring]
                xs, ys = [p[0] for p in points], [p[1] for p in points]
                rings.append(((min(xs), min(ys), max(xs), max(ys)), points))
    return rings


def on_land(lon: float, lat: float, rings) -> bool:
    inside = False
    for (x0, y0, x1, y1), points in rings:
        if not (x0 <= lon <= x1 and y0 <= lat <= y1):
            continue
        j = len(points) - 1
        for i in range(len(points)):
            xi, yi = points[i]
            xj, yj = points[j]
            if (yi > lat) != (yj > lat) and lon < (xj - xi) * (lat - yi) / (yj - yi) + xi:
                inside = not inside
            j = i
    return inside


def main() -> None:
    rings = load_rings()
    rows, total = [], 0
    for r in range(round(180 / STEP)):
        lat = -90 + STEP * (r + 0.5)
        n = max(1, round(EQ * math.cos(math.radians(lat))))
        runs, start = [], None
        for c in range(n):
            land = on_land(-180 + 360 * (c + 0.5) / n, lat, rings)
            if land and start is None:
                start = c
            if not land and start is not None:
                runs += [start, c - start]
                start = None
        if start is not None:
            runs += [start, n - start]
        total += sum(runs[1::2])
        rows.append(runs)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps({"step": STEP, "eq": EQ, "rows": rows}, separators=(",", ":")) + "\n",
                   encoding="utf-8")
    print(f"✓ {OUT.relative_to(ROOT)}: {total} land dots, {OUT.stat().st_size / 1024:.1f} KB")


if __name__ == "__main__":
    main()
