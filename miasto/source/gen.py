"""Generate Carroburg 3D city data from the 2D map (map.png).

Outputs data.js with:
  houses     - oriented row houses laid along the skeleton of every city block, so the
               blocks read as continuous, touching masses (no gaps between fragments)
  terrain    - heightmap: river bed, quays, the slope of the east bank, the high-town
               plateau with its escarpment (the dragon cliff) and ramps with stairs
  surface    - mask texture: cobbles / grass / mud+gutters+puddles
  props      - lanterns, barrels, crates, carts, wells, benches
  landmarks  - the numbered places of the Carroburg legend
Rebuild with build.py."""
import numpy as np, json, base64, io, random, math
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage

random.seed(7); np.random.seed(7)
W, H = 758, 691
src = Image.open('map.png').convert('RGB').crop((0, 0, W, H))
blur = src.filter(ImageFilter.GaussianBlur(0.7))
hsv = np.array(blur.convert('HSV')).astype(float)
rgb = np.array(blur).astype(float)
Hh, S, V = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255
YY, XX = np.mgrid[0:H, 0:W]


def poly_mask(pts, w=W, h=H, scale=1):
    im = Image.new('L', (w * scale, h * scale), 0)
    ImageDraw.Draw(im).polygon([(x * scale, y * scale) for x, y in pts], fill=255)
    return np.array(im) > 0


def zhang_suen(img):
    img = img.astype(np.uint8).copy()
    while True:
        changed = False
        for step in range(2):
            P = np.pad(img, 1)
            p2, p3, p4, p5 = P[:-2, 1:-1], P[:-2, 2:], P[1:-1, 2:], P[2:, 2:]
            p6, p7, p8, p9 = P[2:, 1:-1], P[2:, :-2], P[1:-1, :-2], P[:-2, :-2]
            seq = [p2, p3, p4, p5, p6, p7, p8, p9, p2]
            B = p2.astype(int) + p3 + p4 + p5 + p6 + p7 + p8 + p9
            A = sum(((seq[i] == 0) & (seq[i + 1] == 1)).astype(int) for i in range(8))
            if step == 0:
                c1, c2 = p2 * p4 * p6, p4 * p6 * p8
            else:
                c1, c2 = p2 * p4 * p8, p2 * p6 * p8
            m = (img == 1) & (B >= 2) & (B <= 6) & (A == 1) & (c1 == 0) & (c2 == 0)
            if m.any():
                img[m] = 0; changed = True
        if not changed:
            return img.astype(bool)


# ---------------- classify the map ----------------
roof = ((Hh < 32) | (Hh > 330)) & (S > 0.17) & (V > 0.25) & (V < 0.86)
water = (rgb[..., 2] > rgb[..., 0] + 4) & (V > 0.6) & (S < 0.25) & (S > 0.03)
green = (Hh > 60) & (Hh < 170) & (S > 0.18)

water = ndimage.binary_opening(water, iterations=1)
water = ndimage.binary_closing(water, iterations=2)
lab, n = ndimage.label(water)
sizes = ndimage.sum(water, lab, range(1, n + 1))
water = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > 400])
filled = ndimage.binary_fill_holes(water)
water = water | (filled & ~ndimage.binary_dilation(roof, iterations=1) & (filled ^ water) & (ndimage.uniform_filter(water.astype(float), 9) > 0.6))

# The Reik is painted as a blue wash that fades to almost white along the banks, with piers and boats drawn over it.
# Take that pale wash as water too (grown from the blue core), so the river gets its full width and the docks stand on the bank.
pale = (rgb[..., 0] - rgb[..., 2] < 17) & (V > 0.7) & (S < 0.17) & (YY > 395)
cand = ndimage.binary_closing(pale | water, structure=np.ones((3, 3)), iterations=2)
cand &= ~ndimage.binary_dilation(roof, iterations=2)
cand = ndimage.binary_opening(cand, structure=np.ones((3, 3)))
lab, n = ndimage.label(cand | water)
core = np.unique(lab[water]); core = core[core > 0]
water = np.isin(lab, core)
# regulated banks: no ragged inlets or spits narrower than a quay
_disk = lambda r: (np.hypot(*np.mgrid[-r:r + 1, -r:r + 1]) <= r + .3)
water = ndimage.binary_closing(water, structure=_disk(2))
water = ndimage.binary_opening(water, structure=_disk(3))
lab, n = ndimage.label(water)
sizes = ndimage.sum(water, lab, range(1, n + 1))
water = np.isin(lab, [i + 1 for i, s_ in enumerate(sizes) if s_ > 400])

# ---------------- hand-traced structures (map px) ----------------
city_wall = [(95, 425), (105, 400), (125, 375), (135, 325), (150, 252), (165, 185), (190, 117),
             (232, 90), (275, 72), (330, 88), (390, 90), (442, 82), (510, 70), (542, 105), (560, 112),
             (610, 160), (670, 210), (670, 250), (660, 300), (650, 350), (647, 375), (635, 425), (615, 465)]
fort_wall = [(450, 525), (500, 520), (560, 527), (575, 565), (570, 615), (545, 625), (480, 625),
             (465, 600), (450, 550), (450, 525)]
gates = [(150, 252), (390, 90), (542, 105), (670, 250), (505, 521), (512, 625), (95, 425)]
inside_city = poly_mask(city_wall + [(600, 492), (560, 500), (470, 526), (420, 530), (360, 528), (300, 512), (200, 486), (120, 462), (95, 445)]) & (~water | (YY < 470))
inside_fort = poly_mask(fort_wall)
# the high town: plateau ringed by an escarpment (brown double line on the map)
ring = [(294, 300), (304, 272), (345, 263), (378, 286), (420, 296), (470, 291), (512, 300),
        (508, 335), (497, 372), (486, 405), (468, 437), (400, 440), (322, 437), (298, 420), (291, 360)]
ramps = [(300, 287), (470, 292), (505, 345), (478, 422), (292, 352)]  # where streets climb the escarpment
plateau = poly_mask(ring)

# ---------------- terrain ----------------
dist_w = ndimage.distance_transform_edt(~water)
base = 1.8 + 17 * (1 - np.exp(-np.maximum(0, dist_w - 10) / 65)) + 0.035 * np.maximum(0, 330 - YY)
base = np.where(water, -2.6, base)
sd = ndimage.distance_transform_edt(plateau) - ndimage.distance_transform_edt(~plateau)  # + inside
PLAT = 34.0
plat_h = PLAT + 1.5 * np.exp(-((XX - 380) ** 2 + (YY - 350) ** 2) / 4000)
dramp = np.full((H, W), 1e9)
for rx, ry in ramps:
    dramp = np.minimum(dramp, np.hypot(XX - rx, YY - ry))
wid = 1.6 + 13.0 * np.clip(1 - dramp / 15, 0, 1) ** 1.3
t = np.clip((sd + wid) / (2 * wid), 0, 1); t = t * t * (3 - 2 * t)
terrain = base * (1 - t) + plat_h * t
noise = ndimage.gaussian_filter(np.random.randn(H, W), 4) * 2.2
terrain += np.where(water, 0, noise * (1 - t) * 0.6)
terrain = ndimage.gaussian_filter(terrain, 0.6)
# the town's bank is a built quay: level ground right up to a stone edge
QUAY = 1.9
terrain = np.where(~water & (inside_city | inside_fort), np.maximum(terrain, QUAY), terrain)
terrain = np.where(water, np.minimum(terrain, -1.2), terrain)
gy, gx = np.gradient(terrain)
slope = np.hypot(gx, gy) / 3.0  # metres per metre (3 m per px)
steep = (slope > 0.85) & ~water

# stair flights: from the foot of each ramp up its fall line
stairs = []
for rx, ry in ramps:
    # direction = gradient of the signed distance (outward -> inward)
    sgy, sgx = np.gradient(ndimage.gaussian_filter(sd, 2))
    dx, dy = sgx[ry, rx], sgy[ry, rx]; l = math.hypot(dx, dy) or 1; dx /= l; dy /= l
    L = 19
    stairs.append([round(rx - dx * L, 1), round(ry - dy * L, 1), round(rx + dx * L, 1), round(ry + dy * L, 1), 6.0])
# quay: stone kerb along the whole town bank, and flights of steps down to the water
_sdw = ndimage.gaussian_filter(dist_w - ndimage.distance_transform_edt(water), 1.6)   # smooth signed distance: + on land
_gy, _gx = np.gradient(ndimage.gaussian_filter(_sdw, 1.5))  # points away from the water
bank = ~water & ndimage.binary_dilation(water, structure=np.ones((3, 3))) & (inside_city | inside_fort)
quay_kerb = []
for y, x in zip(*np.nonzero(bank)):
    l = math.hypot(_gx[y, x], _gy[y, x]) or 1
    dx, dy = _gx[y, x] / l, _gy[y, x] / l
    f = float(_sdw[y, x]) - 0.5          # the kerb follows the smooth line where land meets water
    quay_kerb.append([round(x + .5 - dx * f, 2), round(y + .5 - dy * f, 2), round(math.atan2(dy, dx), 2)])
quay_steps = []
_ys, _xs = np.nonzero(bank & inside_city)
_ord = np.argsort(_xs)
for i in _ord:
    x, y = int(_xs[i]), int(_ys[i])
    if any((x - q[0]) ** 2 + (y - q[1]) ** 2 < 34 ** 2 for q in quay_steps): continue
    l = math.hypot(_gx[y, x], _gy[y, x])
    if l < 1e-3: continue
    dx, dy = _gx[y, x] / l, _gy[y, x] / l
    # needs open water in front and solid quay behind
    if not all(0 <= int(y - dy * k) < H and 0 <= int(x - dx * k) < W and water[int(y - dy * k), int(x - dx * k)] for k in (2, 4, 6)): continue
    if any(water[int(y + dy * k), int(x + dx * k)] for k in (1, 2, 3, 4)): continue
    quay_steps.append([x, y, dx, dy])
for x, y, dx, dy in quay_steps:
    stairs.append([round(x + dx * 2.6, 1), round(y + dy * 2.6, 1), round(x - dx * 1.5, 1), round(y - dy * 1.5, 1), 5.0])
stair_m = Image.new('L', (W, H), 0); dr = ImageDraw.Draw(stair_m)
for sx0, sy0, sx1, sy1, sw in stairs:
    dr.line([(sx0, sy0), (sx1, sy1)], fill=255, width=int(sw / 3 + 2))
stair_m = np.array(stair_m) > 0

# ---------------- districts ----------------
districts = [["Czwarta", 360, 157], ["Handlowa", 425, 215], ["Trzecia", 315, 225], ["Druga", 185, 190],
             ["Pierwsza", 200, 325], ["Piąta", 432, 272], ["Pałacowa", 405, 370], ["Portowa", 575, 385],
             ["Rzemieślnicza", 575, 150], ["Doki", 370, 460], ["Twierdza", 512, 575]]
dkind = {"Czwarta": "trade", "Handlowa": "trade", "Trzecia": "trade", "Piąta": "trade", "Druga": "craft",
         "Pierwsza": "craft", "Rzemieślnicza": "craft", "Pałacowa": "palace", "Portowa": "port", "Doki": "port",
         "Twierdza": "fort"}


def kind_at(x, y):
    xi, yi = int(min(W - 1, max(0, x))), int(min(H - 1, max(0, y)))
    if plateau[yi, xi]: return "palace"
    if inside_fort[yi, xi]: return "fort"
    if not inside_city[yi, xi]: return "rural"
    best = min(districts, key=lambda d: (d[1] - x) ** 2 + (d[2] - y) ** 2)
    k = dkind[best[0]]
    if k == "port" and dist_w[yi, xi] > 40: k = "craft"
    if dist_w[yi, xi] < 25 and y > 400: k = "port"
    return k


# ---------------- blocks -> oriented row houses ----------------
# grey-brown sheds and warehouses of the waterfront are drawn darker and less saturated than the town roofs
ware = (V < 0.6) & (V > 0.25) & (S < 0.34) & (Hh > 10) & (Hh < 55) & ~water & ~green
ware = ndimage.binary_opening(ware, structure=np.ones((2, 2)))
ware &= (YY > 380) & ~plateau & (np.abs(sd) > 3) & (dist_w < 45)
lab, n = ndimage.label(ware)
ws = ndimage.sum(ware, lab, range(1, n + 1))
ware = np.isin(lab, [i + 1 for i, s_ in enumerate(ws) if 5 <= s_ <= 400])
roof = (roof | ware) & ~water
roof = ndimage.binary_opening(roof, structure=np.ones((2, 2)))
roof = ndimage.binary_closing(roof, structure=np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]]))  # weld 1px cracks
lab, n = ndimage.label(~roof)  # fill tiny holes (cracks inside a block), keep courtyards
hs = ndimage.sum(~roof, lab, range(1, n + 1))
roof |= np.isin(lab, [i + 1 for i, s in enumerate(hs) if s < 10])
lab, n = ndimage.label(roof)
sizes = ndimage.sum(roof, lab, range(1, n + 1))
roof = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= 6])
roof &= ~(np.abs(sd) < 3.0) | (dramp < 13)  # nothing perched on the escarpment face
roof &= ~ndimage.binary_dilation(stair_m, iterations=2)
Dr = ndimage.distance_transform_edt(roof)
skel = zhang_suen(roof)


def trace_paths(sk):
    pts = set(zip(*np.nonzero(sk)))
    nb = lambda p: [(p[0] + a, p[1] + b) for a in (-1, 0, 1) for b in (-1, 0, 1) if (a or b) and (p[0] + a, p[1] + b) in pts]
    deg = {p: len(nb(p)) for p in pts}
    visited = set(); paths = []
    order = sorted(pts, key=lambda p: deg[p])
    for s in order:
        if s in visited: continue
        path = [s]; visited.add(s); cur = s; d = None
        while True:
            cand = [q for q in nb(cur) if q not in visited]
            if not cand: break
            if d is None:
                q = cand[0]
            else:
                q = max(cand, key=lambda q: (q[0] - cur[0]) * d[0] + (q[1] - cur[1]) * d[1] - 0.01 * (abs(q[0] - cur[0]) + abs(q[1] - cur[1])))
            nd = (q[0] - cur[0], q[1] - cur[1])
            if d is not None and nd[0] * d[0] + nd[1] * d[1] < -0.1: break
            d = nd if d is None else ((d[0] * 0.5 + nd[0]), (d[1] * 0.5 + nd[1]))
            visited.add(q); path.append(q); cur = q
        paths.append((path, deg[s] <= 1, deg.get(cur, 2) <= 1))
    return paths


paths = trace_paths(skel)
houses = []  # [cx, cy, len, dep, ang, storeys, roofType, style, colour, base, flags]
STY = {"timber": 0, "plaster": 1, "stone": 2, "warehouse": 3, "rural": 4}


def storeys_for(kind, x, y):
    r = random.random()
    if kind == "rural": return 1 if r < 0.7 else 2
    if kind == "port":
        if dist_w[int(y), int(x)] < 22: return 1 if r < 0.45 else 2
        return 2 if r < 0.6 else 3
    if kind == "craft": return 1 if r < 0.3 else (2 if r < 0.85 else 3)
    if kind == "trade": return 2 if r < 0.2 else (3 if r < 0.68 else (4 if r < 0.93 else 5))
    if kind == "palace": return 3 if r < 0.55 else 4
    if kind == "fort": return 2
    return 2


def style_for(kind, x, y):
    r = random.random()
    if kind == "rural": return STY["rural"]
    if kind == "port": return STY["warehouse"] if dist_w[int(y), int(x)] < 22 and r < 0.6 else (STY["timber"] if r < 0.85 else STY["plaster"])
    if kind == "craft": return STY["timber"] if r < 0.72 else STY["plaster"]
    if kind == "trade": return STY["timber"] if r < 0.55 else (STY["plaster"] if r < 0.9 else STY["stone"])
    if kind == "palace": return STY["plaster"] if r < 0.5 else STY["stone"]
    if kind == "fort": return STY["stone"]
    return 0


def add_house(cx, cy, L, Dp, ang, kind, sty=None, st=None, gable=None):
    if sty is None: sty = style_for(kind, cx, cy)
    if st is None: st = storeys_for(kind, cx, cy)
    if sty == STY["warehouse"]: st = min(st, 2)
    if gable is None:
        # gable to the street for narrow tall town houses; eaves to the street otherwise
        gable = 1 if (L <= 3.6 and Dp >= L * 1.1 and sty in (0, 1, 2) and random.random() < 0.6) else 0
    houses.append([round(cx, 2), round(cy, 2), round(L, 2), round(Dp, 2), round(ang, 3), st, gable, sty,
                   random.randint(0, 7), 0.0, 0])


for path, start_end, stop_end in paths:
    P = np.array(path, float)  # (row, col)
    if len(P) < 3: continue
    # smooth the polyline
    if len(P) >= 5:
        k = np.ones(5) / 5
        Ps = np.stack([np.convolve(np.pad(P[:, i], 2, mode='edge'), k, 'valid') for i in range(2)], 1)
    else:
        Ps = P
    seg = np.hypot(*np.diff(Ps, axis=0).T); s = np.concatenate([[0], np.cumsum(seg)]); total = s[-1]
    pos = lambda u: np.array([np.interp(u, s, Ps[:, 0]), np.interp(u, s, Ps[:, 1])])
    d0 = Dr[path[0]]; d1 = Dr[path[-1]]
    u = -min(d0, 3.0) + 0.3 if start_end else max(0.0, d0 - 0.6)
    uend = total + (min(d1, 3.0) - 0.3 if stop_end else -max(0.0, d1 - 0.6))
    kind = kind_at(Ps[0, 1], Ps[0, 0])
    st_prev = None
    while u < uend - 0.8:
        Lh = random.choice([2.2, 2.6, 3.0, 3.0, 3.4, 4.0]) if kind != "port" else random.choice([3.0, 4.0, 5.0])
        if kind == "rural": Lh = random.choice([2.5, 3.0, 3.5])
        u1 = min(uend, u + Lh)
        if uend - u1 < 1.4: u1 = uend
        a, b = pos(max(0, min(total, u))), pos(max(0, min(total, u1)))
        mid = pos(max(0, min(total, (u + u1) / 2)))
        # extrapolate past the ends
        if u < 0 or u1 > total:
            tdir = pos(min(total, 1.0)) - pos(0) if u < 0 else pos(total) - pos(max(0, total - 1.0))
            tl = np.hypot(*tdir) or 1; tdir /= tl
            if u < 0: a = pos(0) + tdir * u
            if u1 > total: b = pos(total) + tdir * (u1 - total)
            mid = (a + b) / 2
        dv = b - a; L = max(1.2, np.hypot(*dv) + 0.35)
        ang = math.atan2(dv[0], dv[1])  # angle of the row direction in map (x right, y down)
        ri, ci = int(round(mid[0])), int(round(mid[1]))
        ri = min(H - 1, max(0, ri)); ci = min(W - 1, max(0, ci))
        dmean = max(Dr[ri, ci], 1.0)
        depth = 2 * dmean - 0.2
        kind = kind_at(mid[1], mid[0])
        st = storeys_for(kind, mid[1], mid[0])
        if st_prev is not None and random.random() < 0.45: st = st_prev  # rows keep some rhythm
        st_prev = st
        if depth > 8.5:  # deep block: two houses back to back
            nx, ny = -math.sin(ang), math.cos(ang)  # unit normal in (x, y)
            half = depth / 2
            for sgn in (-1, 1):
                add_house(mid[1] + sgn * nx * half / 2, mid[0] + sgn * ny * half / 2, L, half + 0.15, ang, kind,
                          st=max(1, st - (sgn > 0 and random.random() < 0.4)))
        else:
            add_house(mid[1], mid[0], L, depth, ang, kind, st=st)
        u = u1


def raster_houses(hl, scale=1):
    im = Image.new('L', (W * scale, H * scale), 0); dr = ImageDraw.Draw(im)
    for h in hl:
        cx, cy, L, Dp, ang = h[:5]
        ca, sa = math.cos(ang), math.sin(ang)
        pts = []
        for ex, ey in ((L / 2, Dp / 2), (-L / 2, Dp / 2), (-L / 2, -Dp / 2), (L / 2, -Dp / 2)):
            pts.append(((cx + ex * ca - ey * sa) * scale, (cy + ex * sa + ey * ca) * scale))
        dr.polygon(pts, fill=255)
    return np.array(im) > 0


# fill what the rows missed (block corners, stubs, small sheds)
cov = raster_houses(houses)
miss = roof & ~ndimage.binary_dilation(cov, iterations=1)
lab, n = ndimage.label(miss)
for i, sl in enumerate(ndimage.find_objects(lab)):
    m = lab[sl] == i + 1
    if m.sum() < 3: continue
    ys, xs = np.nonzero(m); ys = ys + sl[0].start; xs = xs + sl[1].start
    cx, cy = xs.mean(), ys.mean()
    if len(xs) > 2:
        c = np.cov(np.stack([xs, ys])); ev, evec = np.linalg.eigh(c); v = evec[:, 1]
        ang = math.atan2(v[1], v[0])
    else:
        ang = 0
    ca, sa = math.cos(ang), math.sin(ang)
    pu = (xs - cx) * ca + (ys - cy) * sa; pv = -(xs - cx) * sa + (ys - cy) * ca
    L = pu.max() - pu.min() + 1.3; Dp = pv.max() - pv.min() + 1.3
    kind = kind_at(cx, cy)
    # match the neighbouring houses' height so the corner reads as part of the block
    near = min(houses, key=lambda h: (h[0] - cx) ** 2 + (h[1] - cy) ** 2) if houses else None
    st = near[5] if near and (near[0] - cx) ** 2 + (near[1] - cy) ** 2 < 40 else None
    add_house(cx + (pu.max() + pu.min()) / 2 * ca - (pv.max() + pv.min()) / 2 * sa,
              cy + (pu.max() + pu.min()) / 2 * sa + (pv.max() + pv.min()) / 2 * ca, L, Dp, ang, kind, st=st,
              sty=near[7] if st else None)

# terrain under each house: base = lowest ground, flag the slope
for h in houses:
    cx, cy, L, Dp = h[0], h[1], h[2], h[3]
    r = max(L, Dp) / 2
    x0, x1 = int(max(0, cx - r)), int(min(W - 1, cx + r + 1)); y0, y1 = int(max(0, cy - r)), int(min(H - 1, cy + r + 1))
    sub = terrain[y0:y1 + 1, x0:x1 + 1]
    h[9] = round(float(sub.min()) - 0.3, 2)
    h[10] = round(float(sub.max()) - float(sub.min()), 2)
houses = [h for h in houses if h[10] < 9 and dist_w[int(min(H - 1, h[1])), int(min(W - 1, h[0]))] > max(1.5, max(h[2], h[3]) * .42 + 1.0)]
cov = raster_houses(houses)
print('roof px', int(roof.sum()), 'covered', int((roof & cov).sum()), 'houses', len(houses), 'overflow', int((cov & ~roof).sum()))

# ---------------- trees ----------------
gl = ndimage.binary_opening(green, iterations=1)
trees = []
ys, xs = np.nonzero(gl)
idx = np.random.permutation(len(xs))
occ = np.zeros((H // 3 + 1, W // 3 + 1), bool)
for i in idx:
    x, y = xs[i], ys[i]
    if occ[y // 3, x // 3] or cov[y, x] or water[y, x] or steep[y, x]: continue
    occ[y // 3, x // 3] = True
    trees.append([int(x), int(y)])
    if len(trees) > 3200: break

# ---------------- streets: gutters, props ----------------
walls_m = Image.new('L', (W, H), 0); dr = ImageDraw.Draw(walls_m)
dr.line(city_wall, fill=255, width=4); dr.line(fort_wall, fill=255, width=4)
walls_m = np.array(walls_m) > 0
open_ = ~cov & ~water & ~walls_m & ~steep
distB = ndimage.distance_transform_edt(~cov)
town = inside_city | inside_fort
street_sk = zhang_suen(open_ & town & (distB < 7)) & town
gyB, gxB = np.gradient(ndimage.gaussian_filter(distB, 1.0))


def sample(mask, spacing, limit, rnd=True):
    ys, xs = np.nonzero(mask)
    order = np.random.permutation(len(xs)) if rnd else range(len(xs))
    taken = []; occ = {}
    cs = spacing
    for i in order:
        x, y = int(xs[i]), int(ys[i]); k = (x // cs, y // cs); ok = True
        for a in (-1, 0, 1):
            for b in (-1, 0, 1):
                for (qx, qy) in occ.get((k[0] + a, k[1] + b), ()):
                    if (qx - x) ** 2 + (qy - y) ** 2 < spacing * spacing: ok = False; break
                if not ok: break
            if not ok: break
        if ok:
            taken.append((x, y)); occ.setdefault(k, []).append((x, y))
            if len(taken) >= limit: break
    return taken


def facing(x, y):
    return round(math.atan2(gxB[y, x], gyB[y, x]), 2)  # angle of the "away from wall" vector


wallside = open_ & town & (distB > 0.9) & (distB < 1.5) & ~stair_m
props = {"lantern": [], "well": []}
for x, y in sample(wallside, 9, 900):
    props["lantern"].append([x, y, facing(x, y)])
for x, y in sample(open_ & town & (distB >= 5) & ~stair_m, 30, 40):
    props["well"].append([x, y, 0])
props["statue"] = []
for x, y in sample(open_ & town & (distB >= 7) & ~stair_m, 45, 14):
    props["statue"].append([x, y, round(random.uniform(0, 6.28), 2)])

wgy0, wgx0 = np.gradient(ndimage.gaussian_filter(dist_w, 2))
# ---------------- decor zones: district character x kind of place ----------------
# R: 0 rural 1 port 2 craft 3 trade 4 residential-rich 5 residential-poor 6 palace 7 fort
# G: 0 built 1 alley 2 street 3 main street 4 square 5 park/garden 6 quay
DCH = {"Czwarta": 4, "Trzecia": 4, "Druga": 5, "Pierwsza": 5, "Handlowa": 3, "Piąta": 3, "Rzemieślnicza": 2,
       "Portowa": 1, "Doki": 1, "Pałacowa": 6, "Twierdza": 7}
dd = np.stack([np.hypot(XX - d[1], YY - d[2]) for d in districts])
dist_char = np.array([DCH[d[0]] for d in districts])[np.argmin(dd, 0)]
dist_char = np.where(town & (dist_w < 25) & (YY > 400), 1, dist_char)
dist_char = np.where(plateau, 6, dist_char)
dist_char = np.where(inside_fort, 7, dist_char)
dist_char = np.where(town | plateau, dist_char, 0)
openT = open_ & (town | plateau)
distO = ndimage.distance_transform_edt(open_)
skw = np.where(street_sk, distO * 2, 0)
_, (iy, ix) = ndimage.distance_transform_edt(~street_sk, return_indices=True)
width = skw[iy, ix]
cls = np.zeros((H, W), np.uint8)
cls[openT] = 2
cls[openT & (width <= 2.8)] = 1
cls[openT & (width > 5.0)] = 3
square = ndimage.binary_dilation(distO >= 6.5, iterations=5) & openT
cls[square] = 4
park = ndimage.binary_dilation(gl, iterations=2) & openT
cls[park] = 5
cls[openT & (dist_w < 5)] = 6
zimg = np.stack([dist_char.astype(np.uint8) * 30, cls * 30, np.zeros((H, W), np.uint8)], -1)
buf = io.BytesIO(); Image.fromarray(zimg.astype(np.uint8)).save(buf, 'PNG', optimize=True)
zone_b64 = base64.b64encode(buf.getvalue()).decode()
nb8 = ndimage.convolve(street_sk.astype(int), np.ones((3, 3)), mode='constant') - 1
junc = street_sk & (nb8 >= 3) & (width >= 3) & ~stair_m
anchors = {"junction": [list(p) for p in sample(junc, 38, 60)],
           "quay": [[x, y, round(math.atan2(-wgx0[y, x], -wgy0[y, x]), 2)] for x, y in sample(openT & (dist_w >= 1.5) & (dist_w < 3.5) & ~stair_m, 7, 260)],
           "park": [list(p) for p in sample(park & (distB > 1.5), 9, 260)],
           "square": [list(p) for p in sample(square & (distO >= 6) & ~stair_m, 16, 120)]}

# ---------------- piers along the docks ----------------
shore = water & ndimage.binary_dilation(~water & (inside_city | inside_fort | (YY > 440)), iterations=1)
wgy, wgx = np.gradient(ndimage.gaussian_filter(dist_w, 2))
piers = []
for x, y in sample(shore & (XX > 180) & (XX < 650), 7, 120):
    if not (inside_city[min(H - 1, y - 4), x] or inside_fort[y, x] or y > 500): continue
    dx, dy = -wgx[y, x], -wgy[y, x]; l = math.hypot(dx, dy)
    if l < 1e-3: continue
    dx /= l; dy /= l
    L = random.uniform(5, 10)
    ex, ey = x + dx * L, y + dy * L
    if not (0 <= ex < W and 0 <= ey < H) or not water[int(ey), int(ex)]: L *= 0.5; ex, ey = x + dx * L, y + dy * L
    if 0 <= ex < W and 0 <= ey < H and water[int(ey), int(ex)]:
        piers.append([x - dx * 0.6, y - dy * 0.6, round(ex, 1), round(ey, 1)])
ships = []
dist_in = ndimage.distance_transform_edt(water)
igy, igx = np.gradient(ndimage.gaussian_filter(dist_in, 2.5))
for x, y in sample(water & (dist_in > 10) & (XX > 120) & (XX < 700) & (YY < 540), 34, 8):   # cogs out in the stream
    ships.append([x, y, round(math.atan2(igx[y, x], igy[y, x]) + math.pi / 2 + random.uniform(-.25, .25), 2), 0])
near_town = ndimage.binary_dilation(inside_city | inside_fort, iterations=9)
for x, y in sample(water & (dist_in > 2.6) & (dist_in < 4.2) & near_town, 13, 26):               # boats moored along the quays
    ships.append([x, y, round(math.atan2(igx[y, x], igy[y, x]) + math.pi / 2 + random.uniform(-.2, .2), 2), 1])

# ---------------- surface mask (R cobbles, G grass, B mud/wet/gutter) at 2x ----------------
M = 2
roadish = (Hh > 25) & (Hh < 55) & (S > 0.18) & (S < 0.5) & (V > 0.55)  # tan dirt roads outside the walls
up = lambda a: np.array(Image.fromarray((a * 255).astype(np.uint8)).resize((W * M, H * M), Image.BILINEAR)).astype(float) / 255
paved = (town | plateau).astype(float)
grass = (green | (~town & ~roadish & (V > 0.72))).astype(float) * (1 - paved * 0.85)
grass *= 1 - ((town | plateau) & (dist_w < 16))   # the waterfront is paved to the quay edge
mud = ndimage.gaussian_filter(np.random.rand(H, W), 3)
mud = np.clip((mud - mud.mean()) / mud.std() * 0.35, 0, 1) * paved
mud = np.maximum(mud, (~town & roadish).astype(float) * 0.55)
R = up(ndimage.gaussian_filter(paved, 0.8)); G = up(ndimage.gaussian_filter(grass, 1.0)); B = up(mud)
gut = np.array(Image.fromarray((street_sk * 255).astype(np.uint8)).resize((W * M, H * M), Image.NEAREST)).astype(float) / 255
gut = np.clip(ndimage.gaussian_filter(gut, 0.9) * 2.4, 0, 1)
B = np.maximum(B, gut * 0.9)
puddles = ndimage.gaussian_filter((np.random.rand(H * M, W * M) > 0.9975).astype(float), 3)
puddles = np.clip(puddles * 260, 0, 1) * up(open_.astype(float) * paved)
B = np.maximum(B, puddles)
mask_img = np.stack([R, G, B], -1)
buf = io.BytesIO(); Image.fromarray(np.clip(mask_img * 255, 0, 255).astype(np.uint8)).save(buf, 'JPEG', quality=88)
mask_b64 = base64.b64encode(buf.getvalue()).decode()

# map colour, faded, for the far-off look of fields outside the town
far = np.array(src.resize((W, H))).astype(float)
buf = io.BytesIO(); Image.fromarray(far.astype(np.uint8)).save(buf, 'JPEG', quality=70)
tint_b64 = base64.b64encode(buf.getvalue()).decode()

# heightmap (16 bit in R,G) and a "blocked" mask (steep ground) in B
hq = np.clip((terrain + 10) * 900, 0, 65535).astype(np.uint32)
himg = np.stack([(hq >> 8).astype(np.uint8), (hq & 255).astype(np.uint8), (steep * 255).astype(np.uint8)], -1)
buf = io.BytesIO(); Image.fromarray(himg).save(buf, 'PNG', optimize=True)
height_b64 = base64.b64encode(buf.getvalue()).decode()

buf = io.BytesIO(); src.save(buf, 'JPEG', quality=80)
mini_b64 = base64.b64encode(buf.getvalue()).decode()

ferries = [[[400, 497], [372, 552]], [[578, 460], [512, 518]]]

# ---------------- legend of Carroburg (approximate positions read from the map) ----------------
# kind: model builder in the template; r: clear radius in px (0 = tag the nearest house)
L = [
    (1, "Pałac Elektorski", "elector", 322, 385, 13),
    (2, "Pałac Zarządczy Carroburga", "governor", 458, 325, 10),
    (3, "Kwatery Gwardii Wielkich Mieczy", "barracks", 366, 318, 7),
    (4, "Urząd ds. Gildii Miasta Carroburg", "hall", 420, 312, 0),
    (5, "Katedra Sigmara", "cathedral", 306, 322, 15),
    (6, "Świątynia Ulryka", "ulric", 344, 346, 8),
    (7, "Świątynia Vereny", "verena", 335, 295, 7),
    (8, "Zamek Drachenstein (Drakschloss)", "drakschloss", 382, 392, 15),
    (9, "Więzienie", "prison", 438, 418, 8),
    (10, "Kwatery Szkarłatnej Gwardii", "guardfort", 489, 198, 17),
    (11, "Karczma Tłusty Prosiak", "tavern", 417, 405, 0),
    (12, "Siedziba Admiralicji", "admiralty", 474, 372, 7),
    (13, "Rynek Złotników", "market", 446, 239, 0),
    (14, "Targ Rzemieślników", "market", 559, 175, 0),
    (15, "Plac Handlowy", "market", 418, 192, 0),
    (16, "Pracownia Szewcza", "shop", 544, 186, 0),
    (17, "Kompania Płatnerzy Carroburga", "guild", 526, 152, 0),
    (18, "Cech Piekarzy", "guild", 434, 147, 0),
    (19, "Gildia Architektów", "guild", 492, 132, 0),
    (20, "Cech Wypalaczy Cegieł", "guild", 577, 135, 0),
    (21, "Zakłady Farbiarskie Kistlera", "works", 607, 150, 0),
    (22, "Kompania Drwali z Frenich", "works", 469, 80, 0),
    (23, "Ratusz", "townhall", 344, 141, 9),
    (24, "Teatr Baillet", "theatre", 318, 112, 8),
    (25, "Szpital Miejski Białej Gołębicy", "hospital", 285, 160, 8),
    (26, "Carroburski Urząd Celny i Opłat Rzecznych", "customs", 266, 448, 6),
    (27, "Bank", "bank", 376, 210, 5),
    (28, "Sąd", "court", 382, 240, 5),
    (29, "Urząd Miar i Wag", "hall", 369, 264, 0),
    (30, "Gildia Murarzy", "guild", 245, 147, 0),
    (31, "Zakłady Garbarskie Gilberty Stier", "works", 152, 418, 0),
    (32, "Cech Bednarzy", "guild", 194, 215, 0),
    (33, "Zakłady Protetyki Weteranów Carroburga", "shop", 201, 174, 0),
    (34, "Cech Rzeźników", "guild", 222, 255, 0),
    (35, "Rodzinne Zakłady Stolarskie Gismondo", "works", 271, 190, 0),
    (36, "Gildia Złotników", "guild", 601, 212, 0),
    (37, "Targ Zbożowy", "market", 251, 267, 0),
    (38, "Zakłady Zbożowe Drakwaldzkiej Kompanii Rolniczej", "works", 391, 92, 0),
    (39, "Cech Włókniarzy", "guild", 574, 330, 0),
    (40, "Gildia Alchemików", "guild", 230, 80, 0),
    (41, "Łaźnie Braci Simo", "shop", 600, 300, 0),
    (42, "Tawerna Pod Pijanym Kocurem", "tavern", 560, 420, 0),
    (43, "Karczma Gruba Berta", "tavern", 330, 452, 0),
    (44, "Hotel Cronenberg", "shop", 522, 330, 0),
    (45, "Szkoła Szermierki Ivo Taubmanna", "shop", 470, 285, 0),
    (46, "Posiadłość Drakwaldzkiej Kompanii Rolniczej", "manor", 700, 120, 6),
    (47, "Pijalnia Pod Klęczącym Krukiem", "tavern", 440, 452, 0),
    (48, "Zakłady Szklarskie", "works", 620, 380, 0),
    (49, "Kawiarnia Drecksauer", "tavern", 700, 300, 0),
    (50, "Wieś Drecksauer", "village", 722, 262, 0),
    (51, "Wieś Zamoczek", "village", 250, 565, 0),
    (52, "Carroburski Kurier", "shop", 480, 250, 0),
    (53, "Tawerna Poparzony Skaven", "tavern", 600, 440, 0),
    (54, "Brama Gospodarcza", "gate", 150, 252, 0),
    (55, "Brama Wielkiej Floty Reiku", "gate", 95, 425, 0),
    (56, "Brama Chwały", "gate", 390, 90, 0),
    (57, "Brama Rzemieślników", "gate", 542, 105, 0),
    (58, "Brama Samborska", "gate", 670, 250, 0),
    (59, "Dom Uciech Zwinnej Elizy", "tavern", 548, 430, 0),
]
landmarks = [[n, name, kind, x, y, r, round(float(terrain[y, x]), 2)] for (n, name, kind, x, y, r) in L]

dragon = dict(x=392, y=439.5, ang=0.0)  # carved into the south face of the escarpment, looking at the Reik
parapet = ring + [ring[0]]

data = dict(W=W, H=H, G=2, houses=houses, cityWall=city_wall, fortWall=fort_wall, gates=gates,
            towers=city_wall[:] + fort_wall[:-1], trees=trees, districts=districts, ferries=ferries,
            props=props, piers=piers, ships=ships, stairs=stairs, ramps=ramps, parapet=parapet,
            landmarks=landmarks, dragon=dragon, plat=PLAT, anchors=anchors, quayKerb=quay_kerb, quay=QUAY)
with open('data.js', 'w') as f:
    f.write('window.CB=' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ';\n')
    f.write('window.CB_IMG={zone:"data:image/png;base64,%s",mask:"data:image/jpeg;base64,%s",tint:"data:image/jpeg;base64,%s",height:"data:image/png;base64,%s",mini:"data:image/jpeg;base64,%s"};\n'
            % (zone_b64, mask_b64, tint_b64, height_b64, mini_b64))
    f.write('window.CB_IMG.herb="data:image/webp;base64,%s";\n' % base64.b64encode(open('herb.webp', 'rb').read()).decode())
    f.write('window.CB_IMG.poster="data:image/webp;base64,%s";\n' % base64.b64encode(open('poster-poszukiwani.webp', 'rb').read()).decode())
print('houses', len(houses), 'trees', len(trees), 'props', {k: len(v) for k, v in props.items()}, 'piers', len(piers),
      'KB mask/height', len(mask_b64) // 1024, len(height_b64) // 1024)

# debug views
dbg = np.array(src).copy()
cv = raster_houses(houses, 1)
dbg[cv] = (dbg[cv] * 0.4 + np.array([40, 40, 200]) * 0.6).astype(np.uint8)
dbg[skel] = [255, 255, 0]
Image.fromarray(dbg).resize((W * 2, H * 2), Image.NEAREST).save('dbg_houses.png')
tv = ((terrain - terrain.min()) / (terrain.max() - terrain.min()) * 255).astype(np.uint8)
Image.fromarray(tv).save('dbg_terrain.png')
