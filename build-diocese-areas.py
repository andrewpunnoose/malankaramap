#!/usr/bin/env python3
"""Builds diocese-areas.json: an APPROXIMATE footprint for every diocese, drawn from the
parish locations in malankara.json (not official boundaries).
Each diocese gets the union of discs around its own pins, then neighbouring dioceses are
separated with a Voronoi split so they never overlap.  Re-run after the data changes:
    python3 build-diocese-areas.py
Needs: pip install shapely numpy"""
import json, re, math
import numpy as np
from shapely.geometry import Point, MultiPoint, mapping
from shapely.ops import voronoi_diagram, unary_union
from shapely.strtree import STRtree
from shapely import box

data = json.load(open('malankara.json', encoding='utf8'))
src = open('site-map.js', encoding='utf8').read()
T = json.loads(re.search(r'var T = (\{.*?\});\s*//', src, re.S).group(1))
names = {}
for slug, col, en, ml, _ in T['dio']:
    names[re.sub(r'[^a-z0-9]+', '-', en.lower()).strip('-')] = slug
    names[re.sub(r'[^a-z0-9]+', '-', en.lower().replace('–', '-')).strip('-')] = slug
def slug_of(d):
    k = re.sub(r'[^a-z0-9]+', '-', d.lower()).strip('-')
    return names.get(k)

COSLAT = math.cos(math.radians(20))
def proj(lat, lon): return (lon * COSLAT, lat)
def km_to_deg(km): return km / 111.0

pts = []
for e in data:
    if e.get('status') == 'death':          # closed churches do not shape the area
        continue
    s = slug_of(e['d'])
    if not s: continue
    pts.append((s, e['lat'], e['lon']))
print(len(pts), 'pins')

by = {}
for s, la, lo in pts: by.setdefault(s, []).append(proj(la, lo))

# Voronoi over every pin (so neighbours split cleanly)
P = [Point(*proj(la, lo)) for s, la, lo in pts]
mp = MultiPoint(P)
cells = voronoi_diagram(mp, envelope=box(-400, -90, 400, 90))
tree = STRtree(P)
owner = {}
for c in cells.geoms:
    idx = tree.query(c.representative_point(), predicate=None)
    # the point inside this cell
    for i in tree.query(c):
        if c.contains(P[i]): owner[i] = c; break
cellsby = {}
for i, (s, la, lo) in enumerate(pts):
    if i in owner: cellsby.setdefault(s, []).append(owner[i])

# One shared mask: a soft disc around every pin of any diocese. Colour it by whichever
# diocese owns the nearest pin (the Voronoi split), so shapes stay compact and never overlap.
R_KM = 6.5
mask = unary_union([p.buffer(km_to_deg(R_KM), 12) for p in P])
mask = mask.buffer(km_to_deg(3)).buffer(-km_to_deg(3))          # close small gaps between neighbours
feats = []
for s in by:
    mine = unary_union(cellsby.get(s, []))
    area = mask.intersection(mine).buffer(0).simplify(km_to_deg(0.4))
    polys = [g for g in (area.geoms if hasattr(area, 'geoms') else [area]) if g.area > 2e-5]
    if not polys: continue
    out = []
    for g in polys:
        m = mapping(g)
        def conv(ring): return [[round(x / COSLAT, 3), round(y, 3)] for x, y in ring]
        out.append([conv(m['coordinates'][0])] + [conv(h) for h in m['coordinates'][1:]])
    feats.append({'type': 'Feature', 'properties': {'s': s, 'n': len(by[s])},
                  'geometry': {'type': 'MultiPolygon', 'coordinates': out}})
fc = {'type': 'FeatureCollection', 'note': 'Approximate footprints drawn from parish locations - not official diocesan boundaries.', 'features': feats}
json.dump(fc, open('diocese-areas.json', 'w'), separators=(',', ':'))
print(len(feats), 'dioceses')
