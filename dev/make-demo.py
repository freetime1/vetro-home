#!/usr/bin/env python3
"""Makes the made-up data of the local preview in dev/demo/: app icons, Vetro's launcher lists and a wallpaper for each
time of day, all drawn here (no real apps, brands or photos). Needs Pillow and NumPy."""
import math, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'demo')
ICONS = os.path.join(OUT, 'icons')
WALLS = os.path.join(OUT, 'share', 'vetro-home', 'walls')
for d in (ICONS, WALLS):
    os.makedirs(d, exist_ok=True)

# --- app icons: a colour and a plain glyph --------------------------------------------------------------------------
APPS = [
    ('streamly', 'Streamly', (214, 48, 49), 'play'),
    ('flicks', 'Flicks', (108, 92, 231), 'film'),
    ('tunes', 'Tunes', (0, 168, 120), 'note'),
    ('newsroom', 'Newsroom', (9, 132, 227), 'lines'),
    ('arena', 'Arena Sports', (230, 126, 34), 'ball'),
    ('kids', 'Kids Club', (241, 196, 15), 'star'),
    ('photos', 'Photos', (0, 151, 167), 'peak'),
    ('podcasts', 'Podcasts', (142, 68, 173), 'mic'),
    ('browser', 'Browser', (70, 80, 96), 'globe'),
    ('fitness', 'Fitness', (232, 67, 147), 'heart'),
    ('radio', 'Radio', (45, 52, 54), 'waves'),
    ('games', 'Arcade', (39, 60, 117), 'pad'),
]


def icon(color, glyph, size=256):
    s = size * 4
    im = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    top = tuple(min(255, int(c * 1.18 + 12)) for c in color)
    for y in range(s):  # a soft vertical gradient
        t = y / s
        d.line([(0, y), (s, y)], fill=tuple(int(top[i] * (1 - t) + color[i] * t) for i in range(3)) + (255,))
    mask = Image.new('L', (s, s), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, s - 1, s - 1], radius=s // 5, fill=255)
    im.putalpha(mask)
    w, c, L = (255, 255, 255, 255), s / 2, s * 0.22
    lw = int(s * 0.055)
    if glyph == 'play':
        d.polygon([(c - L * .75, c - L), (c - L * .75, c + L), (c + L * 1.05, c)], fill=w)
    elif glyph == 'film':
        d.rounded_rectangle([c - L * 1.2, c - L, c + L * 1.2, c + L], radius=lw, outline=w, width=lw)
        for k in (-1, 1):
            for j in range(-2, 3):
                x = c + k * L * 0.95
                y = c + j * L * 0.38
                d.rectangle([x - lw * .55, y - lw * .45, x + lw * .55, y + lw * .45], fill=w)
    elif glyph == 'note':
        d.ellipse([c - L * .9, c + L * .35, c - L * .1, c + L * 1.0], fill=w)
        d.line([(c - L * .15, c + L * .65), (c - L * .15, c - L * 1.0)], fill=w, width=lw)
        d.line([(c - L * .15, c - L * 1.0), (c + L * .8, c - L * .65)], fill=w, width=lw)
    elif glyph == 'lines':
        for j, f in enumerate((1, .7, 1, .55)):
            y = c - L * .85 + j * L * .58
            d.line([(c - L, y), (c - L + 2 * L * f, y)], fill=w, width=lw)
    elif glyph == 'ball':
        d.ellipse([c - L, c - L, c + L, c + L], outline=w, width=lw)
        d.line([(c - L, c), (c + L, c)], fill=w, width=lw // 2)
        d.arc([c - L * .5, c - L, c + L * .5, c + L], 0, 360, fill=w, width=lw // 2)
    elif glyph == 'star':
        pts = []
        for k in range(10):
            r = L * (1.1 if k % 2 == 0 else .45)
            a = -math.pi / 2 + k * math.pi / 5
            pts.append((c + r * math.cos(a), c + r * math.sin(a)))
        d.polygon(pts, fill=w)
    elif glyph == 'peak':
        d.polygon([(c - L * 1.2, c + L * .8), (c - L * .2, c - L * .7), (c + L * .4, c + L * .1), (c + L * .7, c - L * .2), (c + L * 1.2, c + L * .8)], fill=w)
        d.ellipse([c + L * .35, c - L * 1.05, c + L * .85, c - L * .55], fill=w)
    elif glyph == 'mic':
        d.rounded_rectangle([c - L * .35, c - L * 1.05, c + L * .35, c + L * .25], radius=int(L * .35), fill=w)
        d.arc([c - L * .7, c - L * .6, c + L * .7, c + L * .6], 0, 180, fill=w, width=lw)
        d.line([(c, c + L * .6), (c, c + L * 1.05)], fill=w, width=lw)
    elif glyph == 'globe':
        d.ellipse([c - L, c - L, c + L, c + L], outline=w, width=lw)
        d.ellipse([c - L * .45, c - L, c + L * .45, c + L], outline=w, width=lw // 2)
        d.line([(c - L, c), (c + L, c)], fill=w, width=lw // 2)
    elif glyph == 'heart':
        d.ellipse([c - L, c - L * .7, c, c + L * .25], fill=w)
        d.ellipse([c, c - L * .7, c + L, c + L * .25], fill=w)
        d.polygon([(c - L * .96, c - L * .05), (c + L * .96, c - L * .05), (c, c + L * 1.05)], fill=w)
    elif glyph == 'waves':
        for k in range(3):
            r = L * (.45 + k * .38)
            d.arc([c - r, c - r, c + r, c + r], -50, 50, fill=w, width=lw)
        d.ellipse([c - L * .25, c - L * .2, c + L * .05, c + L * .2], fill=w)
    elif glyph == 'pad':
        d.rounded_rectangle([c - L * 1.2, c - L * .6, c + L * 1.2, c + L * .7], radius=int(L * .6), outline=w, width=lw)
        d.line([(c - L * .75, c), (c - L * .25, c)], fill=w, width=lw)
        d.line([(c - L * .5, c - L * .25), (c - L * .5, c + L * .25)], fill=w, width=lw)
        d.ellipse([c + L * .35, c - L * .2, c + L * .6, c + L * .05], fill=w)
        d.ellipse([c + L * .65, c + L * .05, c + L * .9, c + L * .3], fill=w)
    return im.resize((size, size), Image.LANCZOS)


for slug, label, color, glyph in APPS:
    icon(color, glyph).save(os.path.join(ICONS, slug + '.png'))
row = APPS[:10]
with open(os.path.join(OUT, 'share', 'vetro-dock-apps.tsv'), 'w') as f:
    f.write('\n'.join('%s\t%s\tdemo.%s\t\t\t\t\t' % (s, l, s) for s, l, _, _ in row) + '\n')
with open(os.path.join(OUT, 'share', 'vetro-dock-allapps.tsv'), 'w') as f:
    f.write('\n'.join('%s\t%s\tdemo.%s\t\t\t\t\t' % (s, l, s) for s, l, _, _ in sorted(APPS, key=lambda a: a[1])) + '\n')

# --- wallpapers: layered hills over a lake, one light for each time of day -------------------------------------------
W, H = 1920, 1080
SKIES = {   # sky top, sky at the horizon, far hills, near hills, sun (x, y, colour) or None
    'morning': ((96, 134, 176), (238, 200, 170), (112, 124, 150), (46, 58, 76), (1350, 500, (255, 236, 200))),
    'afternoon': ((70, 120, 178), (190, 214, 232), (98, 120, 146), (38, 56, 70), (1500, 220, (255, 252, 236))),
    'evening': ((44, 40, 86), (236, 140, 92), (88, 70, 102), (34, 28, 48), (1180, 560, (255, 190, 120))),
    'night': ((6, 10, 26), (28, 38, 70), (24, 30, 52), (10, 14, 26), None),
}
HORIZON = 640


def ridge(seed, base, amp, rough):
    rnd = random.Random(seed)
    xs = np.arange(W)
    y = np.full(W, float(base))
    for k in range(1, 7):
        y += amp / k ** rough * np.sin(xs / W * math.pi * (k * 1.7 + rnd.random()) + rnd.random() * 6.28)
    return y


def wall(name):
    top, hor, far, near, sun = SKIES[name]
    img = np.zeros((H, W, 3), float)
    t = np.clip(np.arange(H) / HORIZON, 0, 1)[:, None]
    sky = np.array(top)[None, :] * (1 - t ** 1.4) + np.array(hor)[None, :] * t ** 1.4
    img[:] = sky[:, None, :]
    yy, xx = np.mgrid[0:H, 0:W]
    if sun:
        sx, sy, sc = sun
        dist = np.hypot(xx - sx, yy - sy)
        glow = np.exp(-dist / 260.0)[..., None] * 0.55 + np.exp(-dist / 34.0)[..., None] * 0.9
        img = img * (1 - np.clip(glow, 0, 1)) + np.array(sc) * np.clip(glow, 0, 1)
    else:  # stars
        rnd = np.random.default_rng(7)
        n = 900
        px, py = rnd.integers(0, W, n), rnd.integers(0, HORIZON - 80, n)
        img[py, px] = np.maximum(img[py, px], rnd.uniform(120, 255, (n, 1)))
    for seed, base, amp, col, rough in ((3, 470, 120, far, 1.1), (11, 560, 90, near, 1.3)):
        r = ridge(seed, base, amp, rough)
        mask = yy >= r[None, :]
        img[mask & (yy < HORIZON)] = col
    water = yy >= HORIZON
    mirror = np.clip(2 * HORIZON - yy, 0, HORIZON - 1)
    refl = img[mirror, xx] * 0.72 + np.array(near) * 0.18
    img[water] = refl[water]
    out = Image.fromarray(np.clip(img, 0, 255).astype('uint8'))
    blur = out.filter(ImageFilter.GaussianBlur(5))
    lake = Image.new('L', (W, H), 0)
    ImageDraw.Draw(lake).rectangle([0, HORIZON + 2, W, H], fill=255)
    out.paste(blur, (0, 0), lake)
    noise = (np.random.default_rng(1).normal(0, 3, (H, W, 1))).repeat(3, 2)
    out = Image.fromarray(np.clip(np.asarray(out, float) + noise, 0, 255).astype('uint8'))
    out.save(os.path.join(WALLS, 'landscape-%s.jpg' % name), quality=88)


for slot in SKIES:
    wall(slot)
print('demo data in', OUT)
