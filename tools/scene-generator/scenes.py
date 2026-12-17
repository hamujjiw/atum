"""Latar obrolan kucing (src/assets/scene): python3 tools/scene-generator/scenes.py src/assets/scene

Versi realistis: gradasi cahaya, bayangan jatuh, lantai berperspektif, pantulan.

SVG 400 x 260, cahaya utama dari kanan atas sehingga bayangan jatuh ke kiri bawah. Dinding bertemu lantai
di sekitar y 176; kucing berdiri di lantai. Benda penting dijaga di antara x 30 dan 370 karena sisi kiri
dan kanan bisa terpotong di layar sempit.
"""
import math
import random
import sys
from pathlib import Path

OUT = Path(sys.argv[1])
W, H = 400, 260
HORIZON = 176
VP = (200, 70)


def f(v):
    return f'{v:.1f}'.rstrip('0').rstrip('.')


class Scene:
    def __init__(self, name):
        self.name = name
        self.defs = []
        self.body = []
        self.n = 0
        self.filters = {}

    def uid(self, prefix):
        self.n += 1
        return f'{prefix}{self.n}'

    def lin(self, stops, x1=0, y1=0, x2=0, y2=1, units=None):
        gid = self.uid('g')
        su = f' gradientUnits="{units}"' if units else ''
        st = ''.join(
            f'<stop offset="{o}" stop-color="{c}"' + (f' stop-opacity="{a}"' if a is not None else '') + '/>'
            for o, c, *rest in stops for a in [rest[0] if rest else None])
        self.defs.append(f'<linearGradient id="{gid}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"{su}>{st}</linearGradient>')
        return f'url(#{gid})'

    def rad(self, stops, cx=0.5, cy=0.5, r=0.5, fx=None, fy=None, units=None):
        gid = self.uid('r')
        su = f' gradientUnits="{units}"' if units else ''
        fo = f' fx="{fx}" fy="{fy}"' if fx is not None else ''
        st = ''.join(
            f'<stop offset="{o}" stop-color="{c}"' + (f' stop-opacity="{a}"' if a is not None else '') + '/>'
            for o, c, *rest in stops for a in [rest[0] if rest else None])
        self.defs.append(f'<radialGradient id="{gid}" cx="{cx}" cy="{cy}" r="{r}"{fo}{su}>{st}</radialGradient>')
        return f'url(#{gid})'

    def blur(self, sd):
        if sd not in self.filters:
            fid = self.uid('b')
            self.defs.append(
                f'<filter id="{fid}" x="-50%" y="-50%" width="200%" height="200%">'
                f'<feGaussianBlur stdDeviation="{sd}"/></filter>')
            self.filters[sd] = f'url(#{fid})'
        return self.filters[sd]

    def add(self, *parts):
        self.body.extend(parts)

    def shadow(self, cx, cy, rx, ry, opacity=0.28, sd=3, color='#1d2433'):
        self.add(f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(rx)}" ry="{f(ry)}" fill="{color}" '
                 f'opacity="{opacity}" filter="{self.blur(sd)}"/>')

    def svg(self):
        if self.name == 'koper':
            return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 98">'
                    f'<defs>{"".join(self.defs)}</defs>{"".join(self.body)}</svg>\n')
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMax slice">'
                f'<defs>{"".join(self.defs)}</defs>{"".join(self.body)}</svg>\n')


# ---------- bantuan umum ----------

def floor_x(x_top, y, y0=HORIZON):
    """Titik di lantai: garis dari horizon dinding menuju pengamat, menyebar menjauhi titik hilang."""
    vx, vy = VP
    return vx + (x_top - vx) * (y - vy) / (y0 - vy)


def floor(s, top, bottom, seams=None, step=34, rows=0, seam_color='#000', seam_opacity=0.08):
    s.add(f'<rect x="0" y="{HORIZON}" width="{W}" height="{H - HORIZON}" fill="{s.lin([(0, top), (1, bottom)])}"/>')
    lines = []
    if seams in ('planks', 'tiles'):
        for x in range(-600, 1000, step):
            lines.append(f'M{f(x)} {HORIZON}L{f(floor_x(x, H))} {H}')
    if rows:
        for k in range(1, rows + 1):
            y = HORIZON + (H - HORIZON) * (k / rows) ** 1.7
            lines.append(f'M0 {f(y)}H{W}')
    if lines:
        s.add(f'<path d="{"".join(lines)}" stroke="{seam_color}" stroke-opacity="{seam_opacity}" stroke-width="1.2" fill="none"/>')
    if seams == 'planks':
        # Sambungan papan yang berselang di tiap baris.
        rnd = random.Random(7)
        joints = []
        for k in range(1, 7):
            y = HORIZON + (H - HORIZON) * (k / 7) ** 1.6
            for x in range(-600, 1000, step):
                if rnd.random() < 0.45:
                    a = floor_x(x, y)
                    b = floor_x(x + step, y)
                    joints.append(f'M{f(a)} {f(y)}L{f(b)} {f(y)}')
        s.add(f'<path d="{"".join(joints)}" stroke="{seam_color}" stroke-opacity="{seam_opacity * 0.9}" stroke-width="1" fill="none"/>')


def ambient(s, y=HORIZON, depth=14, opacity=0.22):
    """Bayangan lembut di pertemuan dinding dan lantai."""
    s.add(f'<rect x="0" y="{y - 3}" width="{W}" height="{depth}" fill="{s.lin([(0, "#1d2433", opacity), (1, "#1d2433", 0)])}"/>')


def vignette(s, opacity=0.18):
    s.add(f'<rect width="{W}" height="{H}" fill="{s.rad([(0.55, "#000", 0), (1, "#0b1020", opacity)], r=0.75)}"/>')


def patch(s, points, color='#FFF3CF', opacity=0.45):
    d = 'M' + 'L'.join(f'{f(x)} {f(y)}' for x, y in points) + 'Z'
    s.add(f'<path d="{d}" fill="{color}" opacity="{opacity}" filter="{s.blur(2.5)}"/>')


def window_frame(s, x, y, w, h, outside, frame='#FFFFFF', depth=7, cols=2, rows=1):
    """Jendela dengan kusen bervolume: bagian dalam kusen gelap di kiri-atas, terang di kanan-bawah."""
    s.add(f'<rect x="{x - depth}" y="{y - depth}" width="{w + depth * 2}" height="{h + depth * 2}" rx="4" fill="{frame}"/>')
    s.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#000" opacity="0.08"/>')
    s.add(f'<svg x="{x}" y="{y}" width="{w}" height="{h}" viewBox="0 0 {w} {h}" preserveAspectRatio="none">{outside}</svg>')
    s.add(f'<path d="M{x} {y}h{w}l-4 4H{x + 4}v{h - 4}l-4 4Z" fill="#000" opacity="0.12"/>')
    bars = []
    for i in range(1, cols):
        bx = x + w * i / cols
        bars.append(f'<rect x="{f(bx - 2.5)}" y="{y}" width="5" height="{h}" fill="{frame}"/>')
    for j in range(1, rows):
        by = y + h * j / rows
        bars.append(f'<rect x="{x}" y="{f(by - 2.5)}" width="{w}" height="5" fill="{frame}"/>')
    s.add(*bars)
    # Pantulan kaca.
    s.add(f'<path d="M{x + w * 0.15} {y + h}L{x + w * 0.55} {y}H{x + w * 0.68}L{x + w * 0.28} {y + h}Z" fill="#FFFFFF" opacity="0.16"/>')
    s.add(f'<rect x="{x - depth}" y="{y + h + depth - 3}" width="{w + depth * 2}" height="5" rx="2" fill="#000" opacity="0.10"/>')


def plant(s, x, base, scale=1.0, pot='#D98E5F', pot_dark='#B86F45'):
    k = scale
    s.shadow(x - 6 * k, base, 22 * k, 5 * k, 0.25, 2.5)
    leaf_l = s.lin([(0, '#7CC57A'), (1, '#3E8B4F')], 0, 0, 1, 1)
    leaves = ''.join(
        f'<path d="M{f(x)} {f(base - 32 * k)}q{f(dx * k)} {f(-dy * k)} {f(dx * 1.6 * k)} {f(-dy * 1.5 * k)}'
        f'q{f(-dx * 0.2 * k)} {f(dy * 0.9 * k)} {f(-dx * 1.6 * k)} {f(dy * 1.5 * k)}Z" fill="{leaf_l}"/>'
        for dx, dy in [(-14, 30), (12, 34), (-4, 40), (18, 18), (-20, 14), (6, 24)])
    s.add(leaves)
    s.add(f'<path d="M{f(x - 15 * k)} {f(base - 34 * k)}h{f(30 * k)}l{f(-4 * k)} {f(34 * k)}h{f(-22 * k)}Z" '
          f'fill="{s.lin([(0, pot), (0.65, pot), (1, pot_dark)], 0, 0, 1, 0)}"/>')
    s.add(f'<rect x="{f(x - 17 * k)}" y="{f(base - 37 * k)}" width="{f(34 * k)}" height="{f(6 * k)}" rx="2" fill="{pot}"/>')
    s.add(f'<rect x="{f(x - 17 * k)}" y="{f(base - 32 * k)}" width="{f(34 * k)}" height="2" fill="#000" opacity="0.12"/>')


def sky(s, top='#7FBFEA', bottom='#DDF0FA', y2=1):
    return s.lin([(0, top), (1, bottom)], 0, 0, 0, y2)


def cloud(s, x, y, w):
    g = s.lin([(0, '#FFFFFF'), (0.7, '#FFFFFF'), (1, '#DCE8F2')])
    r = w / 4
    s.add(f'<g fill="{g}" opacity="0.95"><ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(w / 2)}" ry="{f(r * 0.8)}"/>'
          f'<circle cx="{f(x - w * 0.15)}" cy="{f(y - r * 0.5)}" r="{f(r)}"/>'
          f'<circle cx="{f(x + w * 0.12)}" cy="{f(y - r * 0.7)}" r="{f(r * 1.2)}"/></g>')



def canopy(s, cx, cy, rx, ry, light, mid, dark, seed=1, count=34):
    """Tajuk pohon dari gumpalan daun: makin ke kanan atas (arah matahari) makin terang."""
    rnd = random.Random(seed)
    blobs = []
    for _ in range(count):
        a = rnd.uniform(0, math.tau)
        d = rnd.uniform(0, 1) ** 0.6
        x = cx + math.cos(a) * rx * d
        y = cy + math.sin(a) * ry * d
        r = rnd.uniform(0.13, 0.21) * (rx + ry) / 2
        lit = ((x - cx) / rx - (y - cy) / ry) / 2
        blobs.append((lit, x, y, r))
    s.add(f'<ellipse cx="{f(cx - rx * 0.1)}" cy="{f(cy + ry * 0.15)}" rx="{f(rx * 1.05)}" ry="{f(ry * 0.95)}" fill="{dark}"/>')
    for lit, x, y, r in sorted(blobs):
        color = light if lit > 0.25 else mid if lit > -0.25 else dark
        s.add(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="{color}"/>')
        if lit > 0.35:
            s.add(f'<circle cx="{f(x + r * 0.2)}" cy="{f(y - r * 0.25)}" r="{f(r * 0.4)}" fill="#FFFFFF" opacity="0.1"/>')


# ---------- 1. Taman: taman musim semi dengan sakura, bangku, dan jalan setapak ----------
def taman():
    s = Scene('taman')
    s.add(f'<rect width="{W}" height="{H}" fill="{sky(s, "#79BCEB", "#E4F3FB", 1)}"/>')
    s.add(f'<circle cx="332" cy="38" r="90" fill="{s.rad([(0, "#FFF7D6", 0.9), (0.25, "#FFF1C2", 0.45), (1, "#FFF1C2", 0)])}"/>')
    s.add('<circle cx="332" cy="38" r="15" fill="#FFF9E3"/>')
    cloud(s, 90, 44, 70)
    cloud(s, 230, 30, 46)
    # Gunung jauh dengan perspektif udara.
    s.add(f'<path d="M-10 150 L60 112 L96 124 L150 96 L196 120 L246 104 L300 126 L352 108 L410 132 V160 H-10Z" '
          f'fill="{s.lin([(0, "#AFC9DC"), (1, "#CFE0EA")])}"/>')
    s.add('<path d="M150 96 L140 104 L152 102 L160 108 L168 101Z M352 108 L344 114 L354 113Z" fill="#FFFFFF" opacity="0.85"/>')
    # Deretan pohon jauh.
    rnd = random.Random(3)
    blobs = ''.join(f'<circle cx="{x}" cy="{150 + rnd.uniform(-4, 4):.1f}" r="{rnd.uniform(12, 18):.1f}"/>' for x in range(-10, 420, 18))
    s.add(f'<g fill="{s.lin([(0, "#8FBF8C"), (1, "#7AAE7A")])}">{blobs}</g>')
    # Rumput dengan gradasi.
    s.add(f'<path d="M0 158 Q120 150 200 156 T400 154 V260 H0Z" fill="{s.lin([(0, "#A9D98A"), (0.5, "#8CC86E"), (1, "#6FB157")])}"/>')
    # Semak di belakang.
    for cx, cy, r in [(150, 162, 16), (170, 158, 20), (192, 163, 14), (246, 161, 15), (262, 158, 18)]:
        s.add(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{s.rad([(0, "#9AD27F"), (1, "#5E9F55")], 0.35, 0.3, 0.75)}"/>')
    # Jalan setapak berperspektif.
    s.shadow(214, 168, 30, 3, 0.12, 2)
    s.add(f'<path d="M184 164 H228 L320 260 H70Z" fill="{s.lin([(0, "#E6D6B4"), (1, "#D6BF93")])}"/>')
    s.add('<path d="M184 164 L70 260 M228 164 L320 260" stroke="#BFA676" stroke-width="3" fill="none" opacity="0.7"/>')
    stones = ''.join(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{rx * 0.35:.1f}"/>'
                     for x, y, rx in [(196, 178, 3), (214, 190, 4), (178, 205, 4), (230, 214, 5), (160, 236, 6), (250, 244, 6), (205, 230, 4)])
    s.add(f'<g fill="#C9B184" opacity="0.7">{stones}</g>')
    # Sakura kiri: batang bergradasi, tajuk berlapis.
    s.shadow(30, 214, 64, 12, 0.3, 4, '#2F5A2E')
    trunk = s.lin([(0, '#7A5A48'), (0.55, '#6A4A3A'), (1, '#4C3428')], 0, 0, 1, 0)
    s.add(f'<path d="M50 214 C54 180 46 150 58 118 L68 118 C62 150 70 182 70 214Z" fill="{trunk}"/>')
    s.add(f'<path d="M58 140 C44 126 30 120 18 112 L22 108 C36 116 50 120 62 132Z M64 128 C76 112 92 104 108 100 L108 106 C94 110 80 118 68 134Z" fill="{trunk}"/>')
    canopy(s, 62, 82, 58, 40, '#FBD3DF', '#F2AEC4', '#D9849F', seed=4, count=90)
    petals = ''.join(f'<ellipse cx="{x}" cy="{y}" rx="2.2" ry="1.3" transform="rotate({a} {x} {y})"/>'
                     for x, y, a in [(120, 130, 30), (140, 150, -20), (96, 168, 50), (168, 120, 10), (130, 196, -40), (80, 190, 70), (152, 176, 15)])
    s.add(f'<g fill="#F7B9CC" opacity="0.9">{petals}</g>')
    # Pohon hijau kanan.
    s.shadow(336, 206, 48, 9, 0.28, 4, '#2F5A2E')
    s.add(f'<path d="M352 206 C354 176 350 156 356 132 H366 C362 156 368 178 368 206Z" fill="{trunk}"/>')
    canopy(s, 360, 108, 38, 34, '#A9DB86', '#7DBE66', '#4F8F4A', seed=8, count=70)
    # Bangku kayu dengan bayangan.
    s.shadow(282, 199, 44, 6, 0.3, 3)
    wood = s.lin([(0, '#C98F5E'), (1, '#9C6A42')])
    s.add(f'<rect x="246" y="168" width="78" height="5" rx="2" fill="{wood}"/>'
          f'<rect x="246" y="160" width="78" height="5" rx="2" fill="{wood}"/>'
          f'<rect x="244" y="180" width="82" height="6" rx="2" fill="{wood}"/>'
          f'<rect x="242" y="185" width="86" height="3" rx="1.5" fill="#7A5236"/>'
          f'<path d="M252 186 v12 M318 186 v12 M254 173 v8 M316 173 v8" stroke="#4E5560" stroke-width="3.5" stroke-linecap="round"/>')
    # Tekstur rumput.
    rnd = random.Random(11)
    blades = ''.join(f'M{x:.0f} {y:.0f}l{rnd.uniform(-2, 2):.1f} -5'
                     for x, y in [(rnd.uniform(0, 400), rnd.uniform(176, 258)) for _ in range(70)]
                     if not (70 < x < 320 and y > 164 + (x - 200) ** 2 / 400))
    s.add(f'<path d="{blades}" stroke="#4F9447" stroke-width="1.2" stroke-linecap="round" opacity="0.55"/>')
    vignette(s, 0.12)
    return s


# ---------- 2. Sekolah: ruang kelas dengan papan tulis, jam, jendela bercahaya ----------
def sekolah():
    s = Scene('sekolah')
    s.add(f'<rect width="{W}" height="{H}" fill="{s.lin([(0, "#F5EEE1"), (1, "#E6D9C2")])}"/>')
    # Panel kayu bawah dinding.
    s.add(f'<rect x="0" y="134" width="{W}" height="{HORIZON - 134}" fill="{s.lin([(0, "#CFAE84"), (1, "#B8946A")])}"/>')
    s.add(f'<rect x="0" y="130" width="{W}" height="6" fill="#E3C79F"/><rect x="0" y="135" width="{W}" height="2" fill="#000" opacity="0.12"/>')
    s.add(''.join(f'<rect x="{x}" y="140" width="1.5" height="{HORIZON - 140}" fill="#000" opacity="0.08"/>' for x in range(20, 400, 40)))
    # Papan tulis dengan bingkai bervolume dan bekas hapusan.
    s.shadow(150, 86, 108, 50, 0.22, 5)
    s.add(f'<rect x="36" y="22" width="222" height="112" rx="5" fill="{s.lin([(0, "#C49A6C"), (1, "#8F6440")])}"/>')
    s.add(f'<rect x="44" y="30" width="206" height="96" rx="2" fill="{s.lin([(0, "#3E6E57"), (1, "#2C5543")], 0, 0, 1, 1)}"/>')
    s.add(f'<rect x="44" y="30" width="206" height="96" rx="2" fill="none" stroke="#000" stroke-opacity="0.25" stroke-width="2"/>')
    s.add(f'<g fill="#FFFFFF" opacity="0.07" filter="{s.blur(5)}"><ellipse cx="200" cy="80" rx="40" ry="18"/><ellipse cx="96" cy="100" rx="30" ry="12"/></g>')
    rnd = random.Random(2)
    words = []
    for row, (y, width) in enumerate([(52, 96), (74, 120), (92, 104), (110, 70)]):
        x = 62
        while x < 62 + width:
            w = rnd.uniform(8, 20) if row else rnd.uniform(12, 18)
            words.append(f'M{x:.0f} {y + rnd.uniform(-1, 1):.1f}h{w:.0f}')
            x += w + rnd.uniform(5, 8)
    s.add(f'<path d="{"".join(words)}" stroke="#F4F7F2" stroke-width="2.6" stroke-linecap="round" opacity="0.75"/>')
    s.add('<path d="M58 60 h48" stroke="#F4C46B" stroke-width="2" stroke-linecap="round" opacity="0.8"/>')
    cat_face = ('M196 58 l5 -12 l8 9 q6 -2 12 0 l8 -9 l5 12 q4 8 0 16 q-8 10 -19 10 q-11 0 -19 -10 q-4 -8 0 -16Z '
                'M207 66 v2 M225 66 v2 M212 74 q4 3 4 0 q0 3 4 0')
    s.add(f'<path d="{cat_face}" stroke="#F4F7F2" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>')
    s.add('<path d="M196 100 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6" stroke="#9FD8F0" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.7"/>')
    s.add(f'<rect x="60" y="132" width="120" height="6" rx="2" fill="{s.lin([(0, "#D7B286"), (1, "#9D7550")])}"/>')
    s.add('<rect x="72" y="129" width="12" height="4" rx="1.5" fill="#FFFFFF"/><rect x="90" y="129" width="9" height="4" rx="1.5" fill="#F5C9D6"/>'
          '<rect x="140" y="127" width="22" height="7" rx="1.5" fill="#4E5A70"/><rect x="140" y="132" width="22" height="2" fill="#E8E2D6"/>')
    # Jam dinding.
    s.add(f'<circle cx="324" cy="44" r="19" fill="#000" opacity="0.18" filter="{s.blur(2)}" transform="translate(-3 3)"/>')
    s.add(f'<circle cx="324" cy="42" r="19" fill="{s.lin([(0, "#E9E4DA"), (1, "#B9AE9C")])}"/>')
    s.add(f'<circle cx="324" cy="42" r="15" fill="{s.rad([(0, "#FFFFFF"), (1, "#EDEAE4")], 0.4, 0.35, 0.7)}"/>')
    ticks = ''.join(f'M{324 + 12 * math.sin(a):.1f} {42 - 12 * math.cos(a):.1f}L{324 + 14 * math.sin(a):.1f} {42 - 14 * math.cos(a):.1f}'
                    for a in [i * math.pi / 6 for i in range(12)])
    s.add(f'<path d="{ticks}" stroke="#5B5257" stroke-width="1.6"/>'
          '<path d="M324 42 L324 32 M324 42 L332 46" stroke="#3B3438" stroke-width="2.2" stroke-linecap="round"/><circle cx="324" cy="42" r="1.8" fill="#C0504D"/>')
    # Jendela kanan dengan pohon di luar.
    outside = (f'<rect width="96" height="84" fill="{sky(s, "#8CCBF0", "#E0F2FB")}"/>'
               f'<circle cx="74" cy="70" r="30" fill="{s.rad([(0, "#B4E28F"), (1, "#5E9F55")], 0.4, 0.3, 0.8)}"/>'
               f'<circle cx="30" cy="84" r="22" fill="#86C26C"/>')
    window_frame(s, 288, 68, 96, 84, outside, '#F8F5EF', 6, 2, 2)
    # Lantai kayu, cahaya jendela di lantai.
    floor(s, '#D9B582', '#BE915E', 'planks', 30, 0, '#5A3A1E', 0.16)
    ambient(s)
    patch(s, [(290, HORIZON + 2), (382, HORIZON + 2), (330, 236), (196, 236)], '#FFF4D6', 0.4)
    # Meja guru di kiri depan papan.
    s.shadow(70, 194, 52, 6, 0.3, 3)
    s.add(f'<path d="M24 160 H120 L116 190 H28Z" fill="{s.lin([(0, "#B7875A"), (1, "#8E6440")])}"/>')
    s.add(f'<path d="M20 154 H124 L120 162 H24Z" fill="{s.lin([(0, "#D9AF7F"), (1, "#C29563")])}"/>')
    s.add('<rect x="34" y="146" width="22" height="9" rx="1.5" fill="#6E8FB8"/><rect x="36" y="140" width="18" height="7" rx="1.5" fill="#E8706B"/>'
          '<rect x="96" y="144" width="8" height="11" rx="2" fill="#F2F2F2"/><rect x="96" y="144" width="8" height="3" rx="1" fill="#9CC3E6"/>')
    vignette(s, 0.14)
    return s


# ---------- 3. Kantor: jendela kota, tirai, meja dengan monitor menyala ----------
def kantor():
    s = Scene('kantor')
    s.add(f'<rect width="{W}" height="{H}" fill="{s.lin([(0, "#EEF2F6"), (1, "#DCE3EA")])}"/>')
    s.add(f'<rect x="0" y="0" width="{W}" height="10" fill="#D3DAE3"/>')
    # Lampu plafon.
    for x in (110, 290):
        s.add(f'<rect x="{x - 34}" y="8" width="68" height="5" rx="2" fill="#FFFFFF"/>')
        s.add(f'<ellipse cx="{x}" cy="14" rx="60" ry="14" fill="#FFFFFF" opacity="0.55" filter="{s.blur(6)}"/>')
    # Jendela besar dengan gedung kota (perspektif udara: makin jauh makin pucat).
    city = [f'<rect width="190" height="132" fill="{sky(s, "#93C8EC", "#E4F1F9")}"/>']
    rnd = random.Random(5)
    for layer, (col, y0) in enumerate([("#C3D6E6", 40), ("#A8C0D6", 58), ("#8DA9C3", 78)]):
        x = -10 + layer * 7
        while x < 200:
            w = rnd.uniform(18, 34)
            top = y0 + rnd.uniform(-18, 22)
            city.append(f'<rect x="{x:.1f}" y="{top:.1f}" width="{w:.1f}" height="{132 - top:.1f}" fill="{col}"/>')
            city.append(f'<rect x="{x + w - 5:.1f}" y="{top:.1f}" width="5" height="{132 - top:.1f}" fill="#000" opacity="0.08"/>')
            if layer == 2:
                for wy in range(int(top) + 6, 128, 9):
                    city.append(f'<rect x="{x + 4:.1f}" y="{wy}" width="{w - 12:.1f}" height="3" fill="#E6F1FA" opacity="0.6"/>')
            x += w + rnd.uniform(2, 6)
    window_frame(s, 16, 20, 190, 132, ''.join(city), '#F7F9FB', 6, 3, 1)
    # Kerai setengah turun.
    slats = ''.join(f'<rect x="16" y="{y}" width="190" height="4" fill="{s.lin([(0, "#FFFFFF"), (1, "#D7DEE6")])}"/>' for y in range(20, 52, 5))
    s.add(slats + '<rect x="16" y="50" width="190" height="4" rx="1" fill="#C2CBD6"/>')
    # Lantai karpet dan cahaya dari jendela.
    floor(s, '#B7C1CE', '#9AA6B6', 'tiles', 46, 6, '#2B3443', 0.1)
    ambient(s)
    patch(s, [(16, HORIZON + 2), (206, HORIZON + 2), (230, 230), (-30, 230)], '#FFFFFF', 0.28)
    # Meja kerja.
    s.shadow(304, 190, 86, 7, 0.32, 3)
    s.add(f'<path d="M226 126 H384 L392 136 H218Z" fill="{s.lin([(0, "#F1F3F6"), (1, "#D5DBE3")])}"/>')
    s.add(f'<rect x="218" y="136" width="174" height="6" fill="{s.lin([(0, "#B9C2CE"), (1, "#9AA5B4")])}"/>')
    s.add(f'<rect x="230" y="142" width="6" height="46" fill="{s.lin([(0, "#8C97A6"), (1, "#C3CAD4")], 0, 0, 1, 0)}"/>'
          f'<rect x="374" y="142" width="6" height="46" fill="{s.lin([(0, "#8C97A6"), (1, "#C3CAD4")], 0, 0, 1, 0)}"/>'
          f'<rect x="318" y="142" width="54" height="38" rx="2" fill="{s.lin([(0, "#CDD4DD"), (1, "#AEB8C5")])}"/>'
          '<rect x="340" y="152" width="12" height="2.5" rx="1" fill="#7E8999"/><rect x="340" y="166" width="12" height="2.5" rx="1" fill="#7E8999"/>')
    # Monitor menyala.
    s.add(f'<ellipse cx="290" cy="130" rx="40" ry="4" fill="#9FD6FF" opacity="0.35" filter="{s.blur(3)}"/>')
    s.add('<path d="M284 112 h12 l3 16 h-18Z" fill="#5D6878"/><rect x="274" y="126" width="32" height="3" rx="1.5" fill="#4A5361"/>')
    s.add(f'<rect x="250" y="70" width="80" height="48" rx="4" fill="#2E3542"/>')
    s.add(f'<rect x="254" y="74" width="72" height="40" rx="2" fill="{s.lin([(0, "#BFE6FF"), (1, "#7FB7E6")], 0, 0, 1, 1)}"/>')
    s.add('<rect x="258" y="80" width="30" height="4" rx="1" fill="#FFFFFF" opacity="0.8"/><rect x="258" y="88" width="50" height="3" rx="1" fill="#FFFFFF" opacity="0.6"/>'
          '<rect x="258" y="94" width="40" height="3" rx="1" fill="#FFFFFF" opacity="0.6"/><rect x="294" y="98" width="26" height="12" rx="2" fill="#FFFFFF" opacity="0.5"/>')
    s.add('<path d="M254 74 L280 74 L262 114 L254 114Z" fill="#FFFFFF" opacity="0.12"/>')
    s.add('<rect x="262" y="128" width="40" height="5" rx="1.5" fill="#E7EBF0"/><rect x="262" y="132" width="40" height="1.5" fill="#000" opacity="0.15"/>')
    # Cangkir dan tanaman meja.
    s.add(f'<rect x="234" y="114" width="10" height="13" rx="2" fill="{s.lin([(0, "#FFFFFF"), (1, "#D3D9E0")], 0, 0, 1, 0)}"/><path d="M244 117 a4 4 0 0 1 0 7" stroke="#D3D9E0" stroke-width="2" fill="none"/>')
    plant(s, 362, 128, 0.75)
    vignette(s, 0.12)
    return s


# ---------- 4. Rumah: ruang keluarga hangat ----------
def rumah():
    s = Scene('rumah')
    s.add(f'<rect width="{W}" height="{H}" fill="{s.lin([(0, "#F8E7D6"), (1, "#EFD5BD")])}"/>')
    # Cahaya lampu berdiri di dinding.
    s.add(f'<circle cx="352" cy="64" r="90" fill="{s.rad([(0, "#FFE6B0", 0.75), (1, "#FFE6B0", 0)])}"/>')
    # Jendela bertirai.
    outside = (f'<rect width="96" height="90" fill="{sky(s, "#8CCBF0", "#E7F4FB")}"/>'
               f'<circle cx="20" cy="86" r="30" fill="{s.rad([(0, "#B4E28F"), (1, "#5E9F55")], 0.4, 0.3, 0.8)}"/>'
               '<path d="M50 90 V60 L70 46 L90 60 V90Z" fill="#E7D0BE"/><path d="M46 62 L70 42 L94 62Z" fill="#B85C4E"/>')
    window_frame(s, 46, 30, 96, 90, outside, '#FFFFFF', 6, 2, 2)
    curtain = s.lin([(0, '#F3B2A6'), (0.2, '#E08F83'), (0.4, '#F3B2A6'), (0.6, '#E08F83'), (0.8, '#F3B2A6'), (1, '#D9877B')], 0, 0, 1, 0)
    s.add(f'<path d="M30 22 H66 Q60 80 70 132 H34 Q28 80 30 22Z" fill="{curtain}"/>'
          f'<path d="M158 22 H122 Q128 80 118 132 H154 Q160 80 158 22Z" fill="{curtain}"/>'
          '<rect x="24" y="18" width="140" height="5" rx="2.5" fill="#8C6A52"/>')
    # Lukisan berbingkai.
    s.add(f'<rect x="203" y="43" width="58" height="42" fill="#000" opacity="0.2" filter="{s.blur(2)}"/>')
    s.add(f'<rect x="200" y="40" width="58" height="42" rx="2" fill="{s.lin([(0, "#E7C9A0"), (1, "#B48C5E")], 0, 0, 1, 1)}"/>')
    s.add(f'<rect x="205" y="45" width="48" height="32" fill="{sky(s, "#A6D6F2", "#EAF6FC")}"/>'
          '<path d="M205 77 L222 58 L232 68 L240 61 L253 77Z" fill="#8CC07A"/><circle cx="244" cy="52" r="4" fill="#FFE29A"/>')
    # Lampu berdiri.
    s.add(f'<ellipse cx="352" cy="190" rx="16" ry="3" fill="#000" opacity="0.25" filter="{s.blur(2)}"/>')
    s.add('<rect x="350" y="66" width="4" height="122" fill="#6E5A4C"/><ellipse cx="352" cy="188" rx="12" ry="3" fill="#5B4A3E"/>')
    s.add(f'<path d="M334 66 H370 L362 40 H342Z" fill="{s.lin([(0, "#FFF0C8"), (1, "#F6CF83")])}"/>')
    s.add(f'<ellipse cx="352" cy="68" rx="22" ry="6" fill="#FFF6D9" opacity="0.8" filter="{s.blur(3)}"/>')
    # Lantai kayu dan karpet.
    floor(s, '#D8AE80', '#B88655', 'planks', 30, 0, '#5A3A1E', 0.15)
    ambient(s)
    patch(s, [(46, HORIZON + 2), (142, HORIZON + 2), (180, 222), (40, 222)], '#FFF4D6', 0.35)
    s.add(f'<ellipse cx="208" cy="226" rx="150" ry="26" fill="#000" opacity="0.12" filter="{s.blur(2)}"/>')
    s.add(f'<ellipse cx="206" cy="222" rx="148" ry="25" fill="{s.rad([(0, "#F6D0C2"), (0.75, "#EDB6A6"), (1, "#D99886")], 0.5, 0.4, 0.6)}"/>')
    s.add('<ellipse cx="206" cy="222" rx="132" ry="20" fill="none" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="2" stroke-dasharray="6 5"/>')
    # Sofa bervolume.
    s.shadow(258, 186, 78, 8, 0.32, 3)
    blue = s.lin([(0, '#A9C8EE'), (1, '#7EA3D4')])
    blue_dark = s.lin([(0, '#89AEDD'), (1, '#6187BC')])
    s.add(f'<rect x="194" y="104" width="128" height="46" rx="16" fill="{blue}"/>')
    s.add(f'<rect x="194" y="104" width="128" height="10" rx="5" fill="#FFFFFF" opacity="0.18"/>')
    s.add(f'<rect x="200" y="140" width="56" height="26" rx="10" fill="{s.lin([(0, "#B8D3F2"), (1, "#8DB0DE")])}"/>'
          f'<rect x="260" y="140" width="56" height="26" rx="10" fill="{s.lin([(0, "#B8D3F2"), (1, "#8DB0DE")])}"/>')
    s.add(f'<rect x="184" y="128" width="22" height="48" rx="10" fill="{blue_dark}"/><rect x="310" y="128" width="22" height="48" rx="10" fill="{blue_dark}"/>')
    s.add('<rect x="186" y="130" width="18" height="6" rx="3" fill="#FFFFFF" opacity="0.2"/><rect x="312" y="130" width="18" height="6" rx="3" fill="#FFFFFF" opacity="0.2"/>')
    s.add(f'<rect x="196" y="164" width="124" height="12" rx="4" fill="{blue_dark}"/>')
    s.add('<rect x="194" y="176" width="6" height="9" rx="1.5" fill="#6B4E3A"/><rect x="316" y="176" width="6" height="9" rx="1.5" fill="#6B4E3A"/>')
    s.add(f'<rect x="270" y="118" width="30" height="26" rx="8" fill="{s.lin([(0, "#FFE29A"), (1, "#F2C15E")])}" transform="rotate(-8 285 131)"/>')
    plant(s, 168, 180, 0.95)
    vignette(s, 0.14)
    return s


# ---------- 5. Toko: minimarket dengan rak dan lemari pendingin ----------
def toko():
    s = Scene('toko')
    s.add(f'<rect width="{W}" height="{H}" fill="{s.lin([(0, "#F6F4EE"), (1, "#E7E3D9")])}"/>')
    # Plafon dan lampu neon.
    s.add(f'<rect x="0" y="0" width="{W}" height="14" fill="#E2DED4"/>')
    for x in (70, 200, 330):
        s.add(f'<rect x="{x - 40}" y="12" width="80" height="4" rx="2" fill="#FFFFFF"/>'
              f'<ellipse cx="{x}" cy="18" rx="70" ry="12" fill="#FFFFFF" opacity="0.6" filter="{s.blur(6)}"/>')
    # Pita warna toko.
    s.add(f'<rect x="0" y="16" width="{W}" height="10" fill="{s.lin([(0, "#5DB37E"), (1, "#3F9663")])}"/>'
          f'<rect x="0" y="26" width="{W}" height="4" fill="{s.lin([(0, "#F28C3A"), (1, "#D9702A")])}"/>')
    # Rak kiri dengan barang.
    s.shadow(104, 178, 96, 6, 0.3, 3)
    s.add(f'<rect x="12" y="40" width="184" height="138" rx="3" fill="{s.lin([(0, "#E9E6DF"), (1, "#D5D0C5")])}"/>')
    rnd = random.Random(9)
    colors = [('#E8706B', '#C9524D'), ('#FFD45E', '#E0B23C'), ('#8CCB8A', '#62A862'), ('#7FAEE0', '#5A8BC4'),
              ('#C7A6E8', '#A07FCB'), ('#F7A35C', '#D9823C'), ('#FFFFFF', '#D9D9D9')]
    for shelf_y in (76, 116, 156):
        x = 18
        while x < 186:
            w = rnd.choice([10, 12, 14, 18])
            h = rnd.choice([18, 22, 26, 28])
            c, d = rnd.choice(colors)
            if x + w > 190:
                break
            g = s.lin([(0, c), (0.7, c), (1, d)], 0, 0, 1, 0)
            if rnd.random() < 0.35:
                s.add(f'<rect x="{x}" y="{shelf_y - h}" width="{w}" height="{h}" rx="{w / 2.2:.1f}" fill="{g}"/>'
                      f'<rect x="{x + w / 2 - 2}" y="{shelf_y - h - 4}" width="4" height="5" rx="1" fill="{d}"/>')
            else:
                s.add(f'<rect x="{x}" y="{shelf_y - h}" width="{w}" height="{h}" rx="1.5" fill="{g}"/>'
                      f'<rect x="{x + 2}" y="{shelf_y - h + 5}" width="{w - 4}" height="5" rx="1" fill="#FFFFFF" opacity="0.55"/>')
            x += w + 2
        s.add(f'<rect x="12" y="{shelf_y}" width="184" height="4" fill="#BDB5A6"/><rect x="12" y="{shelf_y + 4}" width="184" height="6" fill="{s.lin([(0, "#FFFFFF"), (1, "#E4DFD4")])}"/>'
              f'<rect x="12" y="{shelf_y + 10}" width="184" height="3" fill="#000" opacity="0.08"/>')
    s.add('<rect x="12" y="40" width="4" height="138" fill="#000" opacity="0.06"/><rect x="192" y="40" width="4" height="138" fill="#000" opacity="0.1"/>')
    # Lemari pendingin kanan dengan pintu kaca.
    s.shadow(318, 178, 74, 6, 0.3, 3)
    s.add(f'<rect x="246" y="36" width="144" height="142" rx="4" fill="{s.lin([(0, "#D7DDE4"), (1, "#AEB8C3")], 0, 0, 1, 0)}"/>')
    for door in range(2):
        dx = 252 + door * 68
        s.add(f'<rect x="{dx}" y="44" width="64" height="126" rx="2" fill="{s.lin([(0, "#F2FAFF"), (1, "#D3E8F5")])}"/>')
        for row, by in enumerate((74, 102, 130, 158)):
            for i in range(5):
                bx = dx + 5 + i * 12
                c, d = colors[(i + row + door) % 6]
                s.add(f'<rect x="{bx}" y="{by - 22}" width="9" height="22" rx="3.5" fill="{s.lin([(0, c), (0.6, c), (1, d)], 0, 0, 1, 0)}"/>'
                      f'<rect x="{bx + 2.5}" y="{by - 26}" width="4" height="5" rx="1" fill="#F2F2F2"/>')
            s.add(f'<rect x="{dx}" y="{by}" width="64" height="2.5" fill="#B7C3CF"/>')
        s.add(f'<path d="M{dx + 6} 170 L{dx + 40} 44 H{dx + 52} L{dx + 18} 170Z" fill="#FFFFFF" opacity="0.28"/>'
              f'<rect x="{dx + (54 if door == 0 else 6)}" y="92" width="4" height="34" rx="2" fill="#8E9AA8"/>')
    s.add(f'<rect x="246" y="30" width="144" height="10" rx="2" fill="#3F9663"/>')
    # Lantai keramik mengilap dengan pantulan cahaya.
    floor(s, '#F1EEE7', '#D9D4C8', 'tiles', 40, 5, '#5D5446', 0.12)
    ambient(s, opacity=0.18)
    s.add(f'<g filter="{s.blur(5)}" opacity="0.35"><rect x="262" y="182" width="40" height="40" fill="#D9F0FF"/>'
          f'<rect x="330" y="182" width="40" height="40" fill="#D9F0FF"/><rect x="40" y="182" width="120" height="26" fill="#F7E3B8"/></g>')
    vignette(s, 0.12)
    return s


# ---------- 6. Stasiun: peron dengan kereta modern ----------
def stasiun():
    s = Scene('stasiun')
    s.add(f'<rect width="{W}" height="{H}" fill="{sky(s, "#9CCDEE", "#E6F3FA")}"/>')
    # Gedung jauh di balik rel.
    s.add(f'<path d="M0 74 h40 v-20 h30 v12 h44 v-26 h36 v30 h50 v-16 h40 v22 h46 v-30 h34 v20 h80 V100 H0Z" fill="#C6D7E5"/>')
    # Kereta: badan silinder, pita biru, jendela berpantul, pintu.
    body = s.lin([(0, '#B9C2CC'), (0.08, '#FFFFFF'), (0.45, '#F4F7FA'), (0.85, '#D6DDE5'), (1, '#AEB8C3')])
    roof = s.lin([(0, '#9AA5B2'), (1, '#C7CFD8')])
    stripe = s.lin([(0, '#3D7DD1'), (1, '#1F5BAA')])
    glass = s.lin([(0, '#2A3B52'), (0.55, '#3E5878'), (1, '#24344A')])
    # Sambungan gerbong.
    s.add(f'<rect x="206" y="66" width="22" height="92" fill="{s.lin([(0, "#3E4652"), (0.5, "#6E7987"), (1, "#3E4652")], 0, 0, 1, 0)}"/>'
          + ''.join(f'<rect x="206" y="{y}" width="22" height="2" fill="#000" opacity="0.3"/>' for y in range(68, 158, 5)))
    for x0, x1, windows, door in [(-40, 210, [8, 62], 132), (224, 470, [316, 370], 250)]:
        w = x1 - x0
        s.add(f'<rect x="{x0}" y="56" width="{w}" height="108" rx="16" fill="{body}"/>')
        s.add(f'<rect x="{x0 + 6}" y="56" width="{w - 12}" height="11" rx="5" fill="{roof}"/>')
        s.add(f'<rect x="{x0}" y="122" width="{w}" height="12" fill="{stripe}"/><rect x="{x0}" y="135" width="{w}" height="3" fill="#7FB0E8"/>')
        for wx in windows:
            s.add(f'<rect x="{wx}" y="78" width="46" height="32" rx="5" fill="{glass}"/>'
                  f'<path d="M{wx + 6} 110 L{wx + 26} 78 H{wx + 34} L{wx + 14} 110Z" fill="#FFFFFF" opacity="0.18"/>'
                  f'<rect x="{wx}" y="78" width="46" height="4" rx="2" fill="#000" opacity="0.25"/>')
        s.add(f'<rect x="{door}" y="70" width="44" height="90" rx="3" fill="{s.lin([(0, "#E9EDF1"), (1, "#C9D1DA")])}"/>'
              f'<rect x="{door}" y="70" width="44" height="90" rx="3" fill="none" stroke="#8F9BA8" stroke-width="1.5"/>'
              f'<line x1="{door + 22}" y1="70" x2="{door + 22}" y2="160" stroke="#7E8999" stroke-width="1.5"/>'
              f'<rect x="{door + 6}" y="78" width="11" height="30" rx="3" fill="{glass}"/><rect x="{door + 27}" y="78" width="11" height="30" rx="3" fill="{glass}"/>'
              f'<rect x="{door}" y="122" width="44" height="12" fill="{stripe}" opacity="0.85"/>'
              f'<rect x="{door - 3}" y="66" width="50" height="4" rx="2" fill="#000" opacity="0.12"/>')
        s.add(f'<rect x="{x0 + 8}" y="150" width="{w - 16}" height="14" fill="{s.lin([(0, "#9AA5B2"), (1, "#6E7987")])}"/>')
    # Atap peron dengan bayangan di atas kereta.
    s.add(f'<rect x="0" y="0" width="{W}" height="24" fill="{s.lin([(0, "#5E6672"), (1, "#7B8490")])}"/>')
    s.add(f'<rect x="0" y="24" width="{W}" height="22" fill="{s.lin([(0, "#1d2433", 0.35), (1, "#1d2433", 0)])}"/>')
    s.add(''.join(f'<rect x="{x}" y="0" width="3" height="24" fill="#4A515C"/>' for x in range(16, 400, 48)))
    for x in (90, 310):
        s.add(f'<rect x="{x - 26}" y="22" width="52" height="3" rx="1.5" fill="#FFFFFF"/><ellipse cx="{x}" cy="27" rx="40" ry="6" fill="#FFFFFF" opacity="0.4" filter="{s.blur(4)}"/>')
    # Papan nama stasiun menggantung.
    s.add('<path d="M168 24 V34 M232 24 V34" stroke="#4A515C" stroke-width="2"/>')
    s.add(f'<rect x="156" y="32" width="88" height="20" rx="3" fill="#000" opacity="0.2" filter="{s.blur(1.5)}"/>')
    s.add(f'<rect x="154" y="30" width="92" height="20" rx="3" fill="{s.lin([(0, "#FFFFFF"), (1, "#E6EBF0")])}"/>'
          '<rect x="154" y="44" width="92" height="6" rx="0" fill="#3D7DD1"/><rect x="176" y="35" width="48" height="5" rx="2" fill="#2E3542"/>'
          '<path d="M162 40 l-4 0 M238 40 l4 0" stroke="#2E3542" stroke-width="2" stroke-linecap="round"/>')
    # Celah peron dan lantai peron.
    s.add(f'<rect x="0" y="164" width="{W}" height="8" fill="#1d2433" opacity="0.65"/>')
    s.add(f'<rect x="0" y="168" width="{W}" height="8" fill="{s.lin([(0, "#E9ECEF"), (1, "#BFC6CE")])}"/>')
    floor(s, '#C9CFD7', '#A7B0BB', 'tiles', 44, 5, '#2B3443', 0.12)
    s.add(f'<path d="M0 {HORIZON + 4} H{W} V{HORIZON + 16} H0Z" fill="{s.lin([(0, "#FFD34D"), (1, "#F2BC22")])}"/>')
    dots = ''.join(f'<circle cx="{x}" cy="{y}" r="1.2"/>' for x in range(4, 400, 8) for y in (HORIZON + 7, HORIZON + 13))
    s.add(f'<g fill="#C99A12" opacity="0.7">{dots}</g>')
    s.add(f'<rect x="0" y="{HORIZON + 16}" width="{W}" height="2" fill="#FFFFFF" opacity="0.7"/>')
    # Tiang depan dengan bayangan.
    for px in (24, 376):
        s.shadow(px - 10, 252, 26, 5, 0.3, 3)
        s.add(f'<rect x="{px - 7}" y="0" width="14" height="254" fill="{s.lin([(0, "#6E7987"), (0.4, "#B9C2CC"), (1, "#5D6878")], 0, 0, 1, 0)}"/>')
    vignette(s, 0.12)
    return s


# ---------- 7. Jalan: jalan kota Jepang dengan tiang listrik dan mesin minuman ----------
def jalan():
    s = Scene('jalan')
    s.add(f'<rect width="{W}" height="{H}" fill="{sky(s, "#78BBEA", "#E2F2FB")}"/>')
    cloud(s, 300, 30, 60)
    cloud(s, 120, 22, 40)
    # Gedung dengan sisi depan dan samping.
    rnd = random.Random(21)
    specs = [(-6, 58, 64, '#F0C9A6'), (62, 30, 58, '#C9D8EA'), (124, 70, 50, '#F3DCC6'), (178, 44, 64, '#D8CCE9'),
             (246, 62, 50, '#EDC6A3'), (300, 36, 56, '#CBDCEB'), (360, 66, 50, '#F1D6BF')]
    for x, y, w, c in specs:
        s.add(f'<rect x="{x}" y="{y}" width="{w}" height="{150 - y}" fill="{s.lin([(0, c), (1, c)])}"/>')
        s.add(f'<rect x="{x + w - 8}" y="{y}" width="8" height="{150 - y}" fill="#000" opacity="0.12"/>')
        s.add(f'<rect x="{x - 2}" y="{y - 4}" width="{w + 4}" height="5" fill="#000" opacity="0.15"/>')
        for wy in range(y + 10, 138, 18):
            for wx in range(x + 7, x + w - 14, 15):
                s.add(f'<rect x="{wx}" y="{wy}" width="9" height="11" rx="1" fill="{s.lin([(0, "#A9D2F0"), (1, "#E6F3FB")], 0, 0, 1, 1)}"/>'
                      f'<rect x="{wx}" y="{wy + 11}" width="9" height="2" fill="#000" opacity="0.1"/>')
        if rnd.random() < 0.6:
            sc = rnd.choice(['#E8706B', '#3D7DD1', '#F2B33D', '#5DB37E'])
            s.add(f'<rect x="{x + 3}" y="{y + 20}" width="9" height="40" rx="1.5" fill="{sc}"/>'
                  + ''.join(f'<rect x="{x + 5}" y="{y + 24 + k * 8}" width="5" height="5" fill="#FFFFFF" opacity="0.85"/>' for k in range(4)))
    # Bayangan gedung di jalan (cahaya dari kanan).
    s.add(f'<path d="M0 150 H140 L60 206 H0Z" fill="#1d2433" opacity="0.12"/>')
    # Trotoar, pembatas, jalan.
    s.add(f'<rect x="0" y="146" width="{W}" height="20" fill="{s.lin([(0, "#E5E1D8"), (1, "#CFC9BD")])}"/>')
    s.add(f'<rect x="0" y="166" width="{W}" height="6" fill="{s.lin([(0, "#BDB6A8"), (1, "#9E978A")])}"/>')
    s.add(f'<rect x="0" y="172" width="{W}" height="{H - 172}" fill="{s.lin([(0, "#8A93A1"), (1, "#6B7482")])}"/>')
    stripes = []
    for x0 in range(110, 300, 30):
        a, b = x0, x0 + 18
        stripes.append(f'M{f(floor_x(a, 182, 172))} 182 L{f(floor_x(b, 182, 172))} 182 L{f(floor_x(b, 258, 172))} 258 L{f(floor_x(a, 258, 172))} 258Z')
    s.add(f'<path d="{"".join(stripes)}" fill="#F4F6F8" opacity="0.92"/>')
    s.add(f'<rect x="0" y="172" width="{W}" height="6" fill="#000" opacity="0.15"/>')
    # Tiang listrik dan kabel.
    for px in (46, 330):
        s.add(f'<rect x="{px - 4}" y="14" width="8" height="160" fill="{s.lin([(0, "#7D7A74"), (0.5, "#B3AFA7"), (1, "#6E6B66")], 0, 0, 1, 0)}"/>'
              f'<rect x="{px - 14}" y="26" width="28" height="4" fill="#5E5B56"/><rect x="{px - 10}" y="40" width="20" height="3" fill="#5E5B56"/>')
        s.shadow(px - 14, 174, 18, 3, 0.3, 2)
    s.add('<path d="M-10 30 Q46 42 46 28 Q190 52 330 28 Q380 40 410 34 M-10 42 Q46 54 46 41 Q190 64 330 41 Q380 52 410 48" stroke="#3E3B37" stroke-width="1.3" fill="none"/>')
    # Mesin minuman.
    s.shadow(372, 168, 26, 4, 0.3, 2)
    s.add(f'<rect x="352" y="104" width="40" height="64" rx="3" fill="{s.lin([(0, "#E8706B"), (1, "#C24E49")], 0, 0, 1, 0)}"/>'
          f'<rect x="356" y="110" width="32" height="30" rx="1.5" fill="{s.lin([(0, "#FFFFFF"), (1, "#E3EEF6")])}"/>')
    for row, yy in enumerate((116, 128)):
        for i in range(4):
            c = ['#3D7DD1', '#F2B33D', '#5DB37E', '#E8706B'][(i + row) % 4]
            s.add(f'<rect x="{358 + i * 7.5}" y="{yy}" width="5" height="9" rx="1.5" fill="{c}"/>')
    s.add('<rect x="360" y="148" width="24" height="10" rx="1.5" fill="#2E3542"/><rect x="380" y="144" width="5" height="3" rx="1" fill="#9FE09A"/>')
    # Lampu jalan.
    s.add(f'<rect x="276" y="70" width="5" height="100" fill="{s.lin([(0, "#4A5361"), (1, "#7E8999")], 0, 0, 1, 0)}"/>'
          '<path d="M278 72 q0 -10 14 -10 h6" stroke="#4A5361" stroke-width="4" fill="none"/>'
          '<rect x="292" y="60" width="16" height="6" rx="3" fill="#4A5361"/><ellipse cx="300" cy="67" rx="6" ry="2" fill="#FFF3C6"/>')
    vignette(s, 0.12)
    return s


# ---------- 8. Restoran: kedai ramen dengan noren, lampion, dan meja konter ----------
def restoran():
    s = Scene('restoran')
    wall = s.lin([(0, '#C79A6B'), (1, '#A97C50')])
    s.add(f'<rect width="{W}" height="{H}" fill="{wall}"/>')
    s.add(''.join(f'<rect x="{x}" y="0" width="1.5" height="{HORIZON}" fill="#000" opacity="0.12"/>' for x in range(0, 400, 22)))
    s.add(f'<rect x="0" y="0" width="{W}" height="22" fill="{s.lin([(0, "#4E3324"), (1, "#6B4733")])}"/>')
    s.add(f'<rect x="0" y="22" width="{W}" height="10" fill="{s.lin([(0, "#1d2433", 0.35), (1, "#1d2433", 0)])}"/>')
    # Cahaya dapur di balik noren.
    s.add(f'<rect x="120" y="30" width="160" height="90" fill="{s.rad([(0, "#FFE7B5"), (1, "#E9B676")], 0.5, 0.6, 0.7)}"/>')
    s.add(f'<rect x="114" y="26" width="172" height="6" rx="2" fill="#4E3324"/>')
    # Noren berlipit.
    for i, x in enumerate(range(120, 280, 40)):
        s.add(f'<path d="M{x} 30 H{x + 38} V{82 + (i % 2) * 3} Q{x + 19} {86 + (i % 2) * 3} {x} {82 + (i % 2) * 3}Z" '
              f'fill="{s.lin([(0, "#2F4E78"), (0.5, "#3C6296"), (1, "#26406A")], 0, 0, 1, 0)}"/>')
    s.add('<circle cx="200" cy="56" r="13" fill="none" stroke="#F4EEDF" stroke-width="3.5"/><path d="M193 56 h14 M200 49 v14" stroke="#F4EEDF" stroke-width="3" stroke-linecap="round"/>')
    # Papan menu kayu.
    for x in (22, 46, 70, 310, 334, 358):
        s.add(f'<rect x="{x}" y="40" width="20" height="54" rx="1.5" fill="{s.lin([(0, "#F3E3C4"), (1, "#DDC59C")])}"/>'
              f'<rect x="{x}" y="40" width="20" height="54" fill="none" stroke="#7A5236" stroke-width="1.2"/>'
              f'<path d="M{x + 10} 48 v10 M{x + 6} 64 h8 M{x + 10} 70 v14" stroke="#3B2A20" stroke-width="2" stroke-linecap="round"/>'
              f'<rect x="{x + 2}" y="96" width="18" height="2" fill="#000" opacity="0.18"/>')
    # Lampion bercahaya.
    for x in (100, 300):
        s.add(f'<circle cx="{x}" cy="68" r="46" fill="{s.rad([(0, "#FFB98A", 0.6), (1, "#FFB98A", 0)])}"/>')
        s.add(f'<line x1="{x}" y1="22" x2="{x}" y2="44" stroke="#2C1E16" stroke-width="2"/>')
        s.add(f'<rect x="{x - 7}" y="42" width="14" height="5" rx="1" fill="#2C1E16"/><rect x="{x - 7}" y="91" width="14" height="5" rx="1" fill="#2C1E16"/>')
        s.add(f'<ellipse cx="{x}" cy="69" rx="18" ry="23" fill="{s.rad([(0, "#FFD8B0"), (0.55, "#F07A5C"), (1, "#C2463A")], 0.4, 0.4, 0.7)}"/>')
        s.add(f'<path d="M{x - 17} 62 h34 M{x - 18} 70 h36 M{x - 17} 78 h34" stroke="#A8382E" stroke-width="1" opacity="0.6"/>')
    # Konter dengan mangkuk beruap.
    s.add(f'<rect x="0" y="120" width="{W}" height="12" fill="{s.lin([(0, "#E3B985"), (1, "#C4945F")])}"/>')
    s.add(f'<rect x="0" y="120" width="{W}" height="2" fill="#FFFFFF" opacity="0.35"/>')
    s.add(f'<rect x="0" y="132" width="{W}" height="{HORIZON - 132}" fill="{s.lin([(0, "#6B4733"), (1, "#523424")])}"/>')
    s.add(''.join(f'<rect x="{x}" y="134" width="1.5" height="{HORIZON - 134}" fill="#000" opacity="0.2"/>' for x in range(10, 400, 26)))
    for x, bowl in ((110, '#F4F1EA'), (290, '#2E3542')):
        s.add(f'<ellipse cx="{x}" cy="122" rx="24" ry="3" fill="#000" opacity="0.25" filter="{s.blur(1.5)}"/>')
        s.add(f'<path d="M{x - 22} 106 H{x + 22} Q{x + 20} 122 {x} 122 Q{x - 20} 122 {x - 22} 106Z" fill="{s.lin([(0, bowl), (1, "#B9B1A4" if bowl != "#2E3542" else "#1A1F27")], 0, 0, 1, 0)}"/>')
        s.add(f'<ellipse cx="{x}" cy="106" rx="22" ry="4" fill="#E9A75A"/><ellipse cx="{x + 6}" cy="105" rx="6" ry="2" fill="#F5E2B8"/>'
              f'<path d="M{x - 10} 104 l26 -18 M{x - 6} 105 l26 -16" stroke="#C49A6C" stroke-width="2"/>')
        s.add(f'<path d="M{x - 8} 98 q-6 -10 0 -18 t0 -16 M{x + 4} 96 q-6 -10 0 -18 t0 -16" stroke="#FFFFFF" stroke-width="3" fill="none" opacity="0.45" filter="{s.blur(1.5)}"/>')
    # Lantai batu gelap.
    floor(s, '#8C7462', '#6A5444', 'tiles', 52, 5, '#000', 0.16)
    ambient(s, opacity=0.35)
    s.add(f'<ellipse cx="200" cy="200" rx="160" ry="20" fill="#FFCF94" opacity="0.18" filter="{s.blur(8)}"/>')
    vignette(s, 0.22)
    return s


# ---------- 8b. Kafe: kedai kopi & teh hangat dengan jendela pagi ----------
def kafe():
    s = Scene('kafe')
    # Dinding krem hangat dengan garis panel halus dan balok plafon kayu.
    s.add(f'<rect width="{W}" height="{H}" fill="{s.lin([(0, "#F6EBDC"), (1, "#E5D0B5")])}"/>')
    s.add(f'<rect x="0" y="0" width="{W}" height="15" fill="{s.lin([(0, "#5B3E2B"), (1, "#744F38")])}"/>')
    s.add(f'<rect x="0" y="15" width="{W}" height="8" fill="{s.lin([(0, "#1d2433", 0.22), (1, "#1d2433", 0)])}"/>')
    # Jendela pagi di sisi kiri.
    out_sky = sky(s, '#9FD0EE', '#EAF5FC')
    outside = (
        f'<rect width="76" height="80" fill="{out_sky}"/>'
        '<ellipse cx="22" cy="24" rx="16" ry="7" fill="#FFFFFF" opacity="0.92"/>'
        '<ellipse cx="52" cy="18" rx="14" ry="6" fill="#FFFFFF" opacity="0.88"/>'
        '<path d="M0 64 Q18 50 38 60 T76 58 V80 H0Z" fill="#B9D7B2"/>'
        '<path d="M0 70 Q24 62 48 68 T76 66 V80 H0Z" fill="#8FB989"/>'
    )
    window_frame(s, 30, 30, 76, 80, outside, frame='#8D6242', depth=5, cols=2, rows=2)
    # Papan menu kapur di tengah (ikon cangkir minimalis tanpa teks kecil).
    s.add('<rect x="132" y="30" width="136" height="62" rx="4" fill="#1d2433" opacity="0.16"/>')
    s.add(f'<rect x="130" y="28" width="136" height="62" rx="4" fill="{s.lin([(0, "#8E6342"), (1, "#6C492F")])}"/>')
    s.add(f'<rect x="136" y="34" width="124" height="50" rx="2" fill="{s.lin([(0, "#2F3A36"), (1, "#252E2B")])}"/>')
    # Ikon cangkir hangat di papan kapur.
    s.add('<path d="M150 56 h18 v10 q0 6 -9 6 t-9 -6Z" fill="none" stroke="#F6EBDC" stroke-width="2" opacity="0.9"/>'
          '<path d="M168 58 h4 q3 0 3 3.5 t-3 3.5 h-4" fill="none" stroke="#F6EBDC" stroke-width="1.8" opacity="0.9"/>'
          '<path d="M156 52 q-2 -3 0 -6 M162 52 q-2 -3 0 -6" fill="none" stroke="#F6EBDC" stroke-width="1.4" stroke-linecap="round" opacity="0.7"/>')
    # Garis daftar menu kapur rapi.
    for row_y, w1, w2 in ((46, 38, 12), (57, 46, 12), (68, 34, 12)):
        s.add(f'<rect x="186" y="{row_y}" width="{w1}" height="3" rx="1.5" fill="#F6EBDC" opacity="0.82"/>'
              f'<rect x="{248 - w2}" y="{row_y}" width="{w2}" height="3" rx="1.5" fill="#F2C88B" opacity="0.85"/>')
    # Rak kayu kanan dengan cangkir, toples kopi, dan tanaman mungil.
    for sy in (56, 88):
        s.add(f'<rect x="292" y="{sy + 4}" width="80" height="4" rx="1" fill="#1d2433" opacity="0.12"/>')
        s.add(f'<rect x="290" y="{sy}" width="80" height="6" rx="2" fill="{s.lin([(0, "#9E6F4B"), (1, "#7B5335")])}"/>')
    for mx, col in ((302, '#FFFFFF'), (319, '#F3D2A2'), (336, '#A8C9B5')):
        s.add(f'<rect x="{mx}" y="44" width="12" height="12" rx="2.5" fill="{col}" stroke="#C9B79E" stroke-width="0.8"/>'
              f'<path d="M{mx + 12} 47 h2.5 q2 0 2 2.5 t-2 2.5 h-2.5" fill="none" stroke="{col}" stroke-width="1.6"/>')
    s.add(f'<rect x="302" y="70" width="16" height="18" rx="3" fill="{s.lin([(0, "#8B5A3C"), (1, "#5F3A24")])}"/>'
          '<rect x="301" y="68" width="18" height="4" rx="1.5" fill="#D7B284"/>'
          '<rect x="305" y="75" width="10" height="7" rx="1" fill="#F6EBDC"/>')
    s.add(f'<rect x="326" y="74" width="13" height="14" rx="2.5" fill="{s.lin([(0, "#6E9A74"), (1, "#4D7453")])}"/>'
          '<rect x="325" y="72" width="15" height="3.5" rx="1.5" fill="#D7B284"/>')
    plant(s, 355, 88, scale=0.45, pot='#D98E5F', pot_dark='#B56B40')
    # Dua lampu gantung kuningan hangat.
    for lx in (152, 248):
        s.add(f'<circle cx="{lx}" cy="44" r="42" fill="{s.rad([(0, "#FFE0A3", 0.5), (1, "#FFE0A3", 0)])}"/>')
        s.add(f'<line x1="{lx}" y1="15" x2="{lx}" y2="30" stroke="#4A3222" stroke-width="1.8"/>')
        s.add(f'<path d="M{lx - 13} 42 Q{lx - 10} 29 {lx} 29 Q{lx + 10} 29 {lx + 13} 42Z" fill="{s.lin([(0, "#E7BA6D"), (1, "#B7833B")])}"/>')
        s.add(f'<ellipse cx="{lx}" cy="42" rx="13" ry="2.6" fill="#FFF3C8"/>')
    # Konter kafe kayu berbilah vertikal + meja marmer krem.
    s.add(f'<rect x="0" y="122" width="{W}" height="10" fill="{s.lin([(0, "#FFFBF5"), (1, "#EADFD0")])}"/>')
    s.add(f'<rect x="0" y="122" width="{W}" height="2" fill="#FFFFFF" opacity="0.7"/>')
    s.add(f'<rect x="0" y="132" width="{W}" height="{HORIZON - 132}" fill="{s.lin([(0, "#B7845A"), (1, "#8D603D")])}"/>')
    s.add(''.join(f'<rect x="{x}" y="132" width="2" height="{HORIZON - 132}" fill="#4A2F1C" opacity="0.18"/>' for x in range(6, 400, 12)))
    s.add(f'<rect x="0" y="132" width="{W}" height="4" fill="#1d2433" opacity="0.16"/>')
    # Mesin espresso ringkas (kiri-tengah).
    s.add(f'<rect x="128" y="92" width="44" height="30" rx="4" fill="{s.lin([(0, "#D9E0E6"), (0.5, "#F2F5F8"), (1, "#B0BAC4")], 0, 0, 1, 0)}"/>'
          '<rect x="132" y="96" width="36" height="8" rx="1.5" fill="#4E5966"/>'
          '<rect x="136" y="116" width="28" height="4" rx="1" fill="#6B7684"/>'
          '<rect x="145" y="104" width="10" height="5" rx="1" fill="#2E3542"/>'
          '<rect x="148" y="109" width="4" height="3" fill="#2E3542"/>'
          '<rect x="147" y="112" width="7" height="5" rx="1" fill="#FFFFFF"/>')
    # Tudung kaca kue & croissant di tengah.
    s.add('<ellipse cx="204" cy="122" rx="20" ry="3" fill="#1d2433" opacity="0.14"/>')
    s.add('<rect x="190" y="118" width="28" height="4" rx="2" fill="#E8E1D5"/>')
    s.add('<path d="M195 117 q9 -9 18 0 q-3 2 -9 2 t-9 -2Z" fill="#D99446"/>')
    s.add('<path d="M189 118 a15 15 0 0 1 30 0Z" fill="#FFFFFF" opacity="0.34" stroke="#FFFFFF" stroke-width="1"/>')
    s.add('<circle cx="204" cy="102" r="2.2" fill="#FFFFFF" opacity="0.75"/>')
    # Dua cangkir teh/kopi mengepul di konter kanan-tengah.
    for cx, col in ((244, '#FFFFFF'), (266, '#7FA982')):
        s.add(f'<ellipse cx="{cx}" cy="122" rx="9" ry="2" fill="#1d2433" opacity="0.18"/>')
        s.add(f'<rect x="{cx - 6}" y="111" width="12" height="11" rx="2.5" fill="{col}" stroke="#C9B79E" stroke-width="0.7"/>')
        s.add(f'<path d="M{cx + 6} 114 h2 q2 0 2 2 t-2 2 h-2" fill="none" stroke="{col}" stroke-width="1.5"/>')
        s.add(f'<path d="M{cx - 2} 108 q-2 -4 0 -8 M{cx + 2} 108 q-2 -4 0 -8" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>')
    # Tanaman pot di sudut kiri bawah konter.
    plant(s, 356, HORIZON + 2, scale=0.85, pot='#D98E5F', pot_dark='#B3683D')
    # Lantai papan kayu madu hangat.
    floor(s, '#CE9F72', '#A6784E', 'planks', 36, 0, '#4A2F1C', 0.12)
    patch(s, [(26, HORIZON + 4), (108, HORIZON + 4), (156, H), (54, H)], '#FFF3CF', 0.28)
    ambient(s, opacity=0.22)
    vignette(s, 0.14)
    return s


# ---------- 8c. Kios: kios minuman cerah di dalam stasiun ----------
def kios():
    s = Scene('kios')
    # Dinding & plafon terang area stasiun dengan jendela samping yang memperlihatkan kereta.
    s.add(f'<rect width="{W}" height="{H}" fill="{s.lin([(0, "#E4EAF0"), (1, "#CDD6DF")])}"/>')
    # Kaca stasiun di kiri dan kanan jauh (petunjuk konteks stasiun).
    win_sky = sky(s, '#9CCDEE', '#E6F3FA')
    for wx in (0, 344):
        s.add(f'<rect x="{wx}" y="22" width="56" height="122" fill="{win_sky}"/>')
        s.add(f'<rect x="{wx}" y="82" width="56" height="44" fill="{s.lin([(0, "#D6DDE5"), (0.3, "#FFFFFF"), (1, "#B9C2CC")])}"/>')
        s.add(f'<rect x="{wx}" y="106" width="56" height="8" fill="#2F67B2"/>')
        s.add(f'<rect x="{wx + 8}" y="90" width="18" height="12" rx="2" fill="#4C5D73" opacity="0.7"/>')
        s.add(f'<rect x="{wx + 32}" y="90" width="18" height="12" rx="2" fill="#4C5D73" opacity="0.7"/>')
        s.add(f'<rect x="{wx}" y="126" width="56" height="18" fill="#BAC5D0"/>')
    # Plafon stasiun + lampu LED memanjang.
    s.add(f'<rect x="0" y="0" width="{W}" height="22" fill="{s.lin([(0, "#C7D0DA"), (1, "#B5C0CC")])}"/>')
    for lx in (96, 200, 304):
        s.add(f'<rect x="{lx - 28}" y="17" width="56" height="3.5" rx="1.7" fill="#FFFFFF"/>')
    # Tiang baja stasiun di tepi luar.
    for px in (0, 384):
        s.add(f'<rect x="{px}" y="0" width="16" height="{HORIZON}" fill="{s.lin([(0, "#9AA5B2"), (0.5, "#DCE2E8"), (1, "#8D98A6")], 0, 0, 1, 0)}"/>')
    # Rangka utama booth kios di tengah (x 56..344).
    s.add(f'<rect x="54" y="28" width="292" height="{HORIZON - 28}" rx="4" fill="#1d2433" opacity="0.14"/>')
    s.add(f'<rect x="56" y="26" width="288" height="{HORIZON - 26}" rx="4" fill="{s.lin([(0, "#F7F9FB"), (1, "#E4E9EE")])}"/>')
    # Papan atas (fascia) biru laut dengan ikon botol minuman (netral tanpa teks).
    s.add(f'<rect x="56" y="26" width="288" height="22" rx="4" fill="{s.lin([(0, "#2F5480"), (1, "#213E60")])}"/>')
    s.add('<rect x="56" y="44" width="288" height="4" fill="#F2C94C"/>')
    s.add('<rect x="193" y="30" width="14" height="11" rx="2.5" fill="#FFFFFF" opacity="0.92"/>'
          '<rect x="197" y="28.5" width="6" height="2" rx="0.8" fill="#F2C94C"/>'
          '<rect x="195.5" y="34" width="9" height="4" rx="1" fill="#4BA3E3"/>')
    # Kanopi bergaris biru-krem.
    for i in range(12):
        ax = 56 + i * 24
        col = '#386496' if i % 2 == 0 else '#FFFDF8'
        s.add(f'<path d="M{ax} 48 h24 v10 q-12 6 -24 0Z" fill="{col}"/>')
    s.add('<rect x="56" y="59" width="288" height="5" fill="#1d2433" opacity="0.12"/>')
    # Kulkas minuman kaca di sisi kiri kios (x 66..146).
    s.add('<rect x="66" y="64" width="80" height="106" rx="3" fill="#3B4856"/>')
    s.add(f'<rect x="70" y="68" width="72" height="98" rx="2" fill="{s.lin([(0, "#E7F5FC"), (1, "#CDE7F5")])}"/>')
    bottle_colors = [
        ('#4BA3E3', '#7BC1F0'),
        ('#5FA865', '#87C48B'),
        ('#C68B53', '#E0AD78'),
        ('#F2A649', '#F7C27D'),
    ]
    for row_i, sy in enumerate((88, 110, 132, 154)):
        s.add(f'<rect x="70" y="{sy}" width="72" height="3" fill="#8EA1B3"/>')
        c1, c2 = bottle_colors[row_i]
        for bx in range(74, 138, 11):
            col = c1 if (bx // 11) % 2 == 0 else c2
            s.add(f'<rect x="{bx}" y="{sy - 13}" width="8" height="13" rx="2" fill="{col}"/>'
                  f'<rect x="{bx + 2}" y="{sy - 16}" width="4" height="3" rx="0.8" fill="#FFFFFF"/>')
    s.add('<path d="M74 166 L98 68 H110 L86 166Z" fill="#FFFFFF" opacity="0.22"/>')
    # Jendela layanan & konter tengah (x 154..274).
    s.add(f'<rect x="154" y="64" width="120" height="62" fill="{s.lin([(0, "#FFF6E5"), (1, "#F3E4C9")])}"/>')
    s.add('<rect x="166" y="76" width="96" height="4" rx="1.5" fill="#C9A882"/>')
    for bx, col in ((174, '#F4F7FA'), (192, '#4BA3E3'), (210, '#5FA865'), (228, '#F2C94C'), (246, '#E88B72')):
        s.add(f'<rect x="{bx}" y="68" width="10" height="8" rx="1.5" fill="{col}" opacity="0.9"/>')
    # Mesin kasir kecil & tumpukan gelas di konter.
    s.add('<rect x="166" y="106" width="24" height="18" rx="2" fill="#465260"/>'
          '<rect x="169" y="109" width="18" height="7" rx="1" fill="#8CD3F5"/>')
    for cy in (118, 114, 110):
        s.add(f'<rect x="244" y="{cy}" width="11" height="5" rx="1" fill="#FFFFFF" stroke="#CFD7DF" stroke-width="0.7"/>')
    # Papan konter & dinding bawah biru laut.
    s.add(f'<rect x="150" y="124" width="128" height="9" rx="2" fill="{s.lin([(0, "#FFFFFF"), (1, "#DFE5EC")])}"/>')
    s.add(f'<rect x="154" y="133" width="120" height="{HORIZON - 133}" fill="{s.lin([(0, "#2F5480"), (1, "#223F61")])}"/>')
    s.add('<rect x="164" y="142" width="100" height="24" rx="3" fill="#3B6494" opacity="0.55"/>')
    # Rak camilan & majalah di sisi kanan kios (x 282..334).
    s.add('<rect x="282" y="64" width="52" height="106" rx="3" fill="#D5DCE4"/>')
    for sy in (86, 112, 138, 162):
        s.add(f'<rect x="284" y="{sy}" width="48" height="3" fill="#96A3B2"/>')
    for row_y, cols in (
        (69, ('#F2A649', '#E87A64', '#5FA865', '#4BA3E3')),
        (95, ('#87C48B', '#F2C94C', '#7BC1F0', '#E88B72')),
        (121, ('#4BA3E3', '#F2A649', '#9B8AD4', '#5FA865')),
        (145, ('#E87A64', '#7BC1F0', '#F2C94C', '#87C48B')),
    ):
        for i, col in enumerate(cols):
            s.add(f'<rect x="{287 + i * 11}" y="{row_y}" width="9" height="16" rx="1.5" fill="{col}"/>')
    # Lantai ubin stasiun terang + jalur pemandu kuning lembut di tepi bawah.
    floor(s, '#E5E9EE', '#C8D0D9', 'tiles', 46, 5, '#2B3443', 0.08)
    s.add(f'<rect x="0" y="{HORIZON + 62}" width="{W}" height="10" fill="#F2C94C" opacity="0.72"/>')
    ambient(s, opacity=0.2)
    vignette(s, 0.12)
    return s


# ---------- 9. Klinik: ruang periksa bersih ----------
def klinik():
    s = Scene('klinik')
    s.add(f'<rect width="{W}" height="{H}" fill="{s.lin([(0, "#F1F8F6"), (1, "#E0EEEA")])}"/>')
    s.add(f'<rect x="0" y="128" width="{W}" height="{HORIZON - 128}" fill="{s.lin([(0, "#D4EAE3"), (1, "#C3E0D7")])}"/>'
          f'<rect x="0" y="126" width="{W}" height="4" fill="#B5D6CB"/>')
    # Jendela dengan kerai dan garis cahaya di dinding.
    outside = f'<rect width="80" height="70" fill="{sky(s, "#9ED3F2", "#EAF6FC")}"/><circle cx="60" cy="70" r="26" fill="#9ACF84"/>'
    window_frame(s, 30, 30, 80, 70, outside, '#FFFFFF', 6, 1, 1)
    s.add(''.join(f'<rect x="30" y="{y}" width="80" height="3" fill="#F2F6F8" opacity="0.9"/>' for y in range(32, 100, 6)))
    s.add(f'<g opacity="0.22" filter="{s.blur(1.5)}">' + ''.join(
        f'<path d="M114 {y} L170 {y + 34} L170 {y + 37} L114 {y + 3}Z" fill="#FFFFFF"/>' for y in range(34, 98, 8)) + '</g>')
    # Tanda palang hijau bercahaya.
    s.add(f'<circle cx="196" cy="52" r="34" fill="{s.rad([(0, "#9FE3C3", 0.6), (1, "#9FE3C3", 0)])}"/>')
    s.add(f'<rect x="176" y="32" width="40" height="40" rx="9" fill="{s.lin([(0, "#FFFFFF"), (1, "#E7F2EE")])}"/>'
          f'<path d="M190 38 h12 v10 h10 v12 h-10 v10 h-12 v-10 h-10 v-12 h10Z" fill="{s.lin([(0, "#5FCF9A"), (1, "#2FA370")])}"/>')
    # Lemari obat kaca.
    s.shadow(70, 178, 40, 4, 0.28, 2.5)
    s.add(f'<rect x="34" y="108" width="74" height="70" rx="3" fill="{s.lin([(0, "#FFFFFF"), (1, "#D9E4E1")], 0, 0, 1, 0)}"/>'
          f'<rect x="40" y="114" width="62" height="40" rx="2" fill="#E7F4F8"/>')
    for i, c in enumerate(['#E8706B', '#7FAEE0', '#FFD45E', '#8CCB8A', '#C7A6E8']):
        s.add(f'<rect x="{44 + i * 11}" y="124" width="8" height="12" rx="2" fill="{c}"/><rect x="{45 + i * 11}" y="121" width="6" height="3" rx="1" fill="#FFFFFF"/>')
    s.add('<rect x="40" y="136" width="62" height="2" fill="#B7C9C4"/><path d="M44 152 L64 114 H72 L52 152Z" fill="#FFFFFF" opacity="0.4"/>'
          '<rect x="40" y="158" width="62" height="16" rx="2" fill="#E6EFEC"/><rect x="66" y="164" width="10" height="3" rx="1.5" fill="#9FB2AD"/>')
    # Tirai periksa berlipit dan tempat tidur.
    s.add('<rect x="236" y="14" width="160" height="5" rx="2.5" fill="#9FB2AD"/>')
    folds = s.lin([(0, '#BFE4F0'), (0.12, '#9ACFE2'), (0.25, '#C8E8F3'), (0.37, '#9ACFE2'), (0.5, '#C8E8F3'), (0.62, '#9ACFE2'),
                   (0.75, '#C8E8F3'), (0.87, '#9ACFE2'), (1, '#BFE4F0')], 0, 0, 1, 0)
    s.add(f'<path d="M330 18 H396 V168 Q363 172 330 168Z" fill="{folds}"/>')
    s.shadow(282, 180, 56, 5, 0.3, 3)
    s.add(f'<rect x="232" y="124" width="104" height="18" rx="6" fill="{s.lin([(0, "#FFFFFF"), (1, "#DCE6EA")])}"/>'
          f'<rect x="238" y="114" width="30" height="12" rx="5" fill="#FFFFFF"/><rect x="232" y="142" width="104" height="8" fill="#7FA9B8"/>'
          '<path d="M240 150 v28 M328 150 v28" stroke="#8C9AA8" stroke-width="4"/>')
    plant(s, 146, 180, 0.85)
    floor(s, '#E4ECE9', '#C9D6D2', 'tiles', 40, 5, '#2B3D38', 0.08)
    ambient(s, opacity=0.16)
    s.add(f'<g filter="{s.blur(5)}" opacity="0.3"><rect x="40" y="182" width="60" height="30" fill="#FFFFFF"/><rect x="250" y="184" width="80" height="20" fill="#FFFFFF"/></g>')
    vignette(s, 0.1)
    return s


# ---------- 10. Museum: galeri dengan lampu sorot ----------
def museum():
    s = Scene('museum')
    s.add(f'<rect width="{W}" height="{H}" fill="{s.lin([(0, "#EFE9DF"), (1, "#E2D9CB")])}"/>')
    s.add(f'<rect x="0" y="0" width="{W}" height="12" fill="#3A3A40"/><rect x="0" y="12" width="{W}" height="3" fill="#D9CFBF"/>')
    frames = [(28, 44, 104, 74, 'fuji'), (162, 36, 76, 94, 'wave'), (268, 44, 104, 74, 'sun')]
    for x, y, w, h, _ in frames:
        cx = x + w / 2
        s.add(f'<rect x="{cx - 6}" y="12" width="12" height="7" rx="2" fill="#2A2A30"/>')
        s.add(f'<path d="M{cx - 6} 19 L{cx - w * 0.75} {y + h + 30} H{cx + w * 0.75} L{cx + 6} 19Z" fill="{s.lin([(0, "#FFF4D6", 0.55), (1, "#FFF4D6", 0)])}"/>')
        s.add(f'<ellipse cx="{cx}" cy="{y + h / 2}" rx="{w * 0.8}" ry="{h * 0.75}" fill="{s.rad([(0, "#FFFAEA", 0.7), (1, "#FFFAEA", 0)])}"/>')
    gold = s.lin([(0, '#F4D78A'), (0.45, '#D9A93E'), (1, '#9C7424')], 0, 0, 1, 1)
    for x, y, w, h, kind in frames:
        s.add(f'<rect x="{x + 3}" y="{y + 5}" width="{w}" height="{h}" fill="#000" opacity="0.25" filter="{s.blur(3)}"/>')
        s.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="2" fill="{gold}"/>')
        s.add(f'<rect x="{x + 4}" y="{y + 4}" width="{w - 8}" height="{h - 8}" fill="none" stroke="#7A5A1A" stroke-opacity="0.4" stroke-width="1.2"/>')
        ix, iy, iw, ih = x + 8, y + 8, w - 16, h - 16
        if kind == 'fuji':
            art = (f'<rect x="{ix}" y="{iy}" width="{iw}" height="{ih}" fill="{sky(s, "#F6C9A0", "#FBE7CF")}"/>'
                   f'<path d="M{ix} {iy + ih} L{ix + iw * 0.5} {iy + ih * 0.25} L{ix + iw} {iy + ih}Z" fill="{s.lin([(0, "#5E7FA8"), (1, "#3E5C86")])}"/>'
                   f'<path d="M{ix + iw * 0.38} {iy + ih * 0.45} L{ix + iw * 0.5} {iy + ih * 0.25} L{ix + iw * 0.62} {iy + ih * 0.45} L{ix + iw * 0.56} {iy + ih * 0.41} L{ix + iw * 0.5} {iy + ih * 0.47} L{ix + iw * 0.44} {iy + ih * 0.41}Z" fill="#FFFFFF"/>'
                   f'<circle cx="{ix + iw * 0.8}" cy="{iy + ih * 0.25}" r="6" fill="#E8706B"/>')
        elif kind == 'wave':
            art = (f'<rect x="{ix}" y="{iy}" width="{iw}" height="{ih}" fill="#F3E6CC"/>'
                   f'<path d="M{ix} {iy + ih} V{iy + ih * 0.55} Q{ix + iw * 0.3} {iy + ih * 0.15} {ix + iw * 0.75} {iy + ih * 0.3} Q{ix + iw * 0.5} {iy + ih * 0.35} {ix + iw * 0.55} {iy + ih * 0.55} Q{ix + iw * 0.8} {iy + ih * 0.7} {ix + iw} {iy + ih * 0.6} V{iy + ih}Z" fill="{s.lin([(0, "#2F5C96"), (1, "#1D3E6E")])}"/>'
                   f'<path d="M{ix + iw * 0.75} {iy + ih * 0.3} q-6 -4 -12 2 M{ix + iw * 0.55} {iy + ih * 0.55} q8 -6 14 0" stroke="#FFFFFF" stroke-width="2.5" fill="none"/>')
        else:
            art = (f'<rect x="{ix}" y="{iy}" width="{iw}" height="{ih}" fill="#EDE4F3"/>'
                   f'<circle cx="{ix + iw * 0.35}" cy="{iy + ih * 0.5}" r="{ih * 0.3:.1f}" fill="{s.rad([(0, "#F59A86"), (1, "#D9534A")], 0.4, 0.35, 0.7)}"/>'
                   f'<path d="M{ix + iw * 0.55} {iy + ih * 0.8} Q{ix + iw * 0.7} {iy + ih * 0.2} {ix + iw * 0.92} {iy + ih * 0.6}" stroke="#7E5CB8" stroke-width="4" fill="none" stroke-linecap="round"/>')
        s.add(art)
        s.add(f'<rect x="{ix + iw * 0.35}" y="{y + h + 8}" width="{iw * 0.3}" height="6" rx="1" fill="#F7F3EC"/>')
    # Lantai kayu mengilap dengan pantulan bingkai.
    floor(s, '#C9AE8A', '#A88A64', 'planks', 26, 0, '#4A3420', 0.14)
    ambient(s, opacity=0.2)
    s.add(f'<g filter="{s.blur(4)}" opacity="0.28">' + ''.join(
        f'<rect x="{x + 6}" y="{HORIZON + 4}" width="{w - 12}" height="22" fill="#F4D78A"/>' for x, _, w, _, _ in frames) + '</g>')
    # Tiang kuningan dan tali beludru.
    brass = s.lin([(0, '#8C6A22'), (0.45, '#F4D78A'), (1, '#9C7424')], 0, 0, 1, 0)
    for px in (60, 340):
        s.shadow(px - 8, 196, 16, 3, 0.35, 2)
        s.add(f'<rect x="{px - 3}" y="150" width="6" height="44" fill="{brass}"/><ellipse cx="{px}" cy="195" rx="11" ry="3.5" fill="{brass}"/>'
              f'<circle cx="{px}" cy="149" r="5" fill="{brass}"/>')
    s.add(f'<path d="M63 154 Q200 182 337 154" stroke="#000" stroke-opacity="0.18" stroke-width="7" fill="none" filter="{s.blur(2)}" transform="translate(-4 8)"/>')
    s.add(f'<path d="M63 154 Q200 180 337 154" stroke="{s.lin([(0, "#D9534A"), (1, "#8E2A26")])}" stroke-width="5.5" fill="none" stroke-linecap="round"/>')
    s.add('<path d="M66 155 Q200 178 334 155" stroke="#FFFFFF" stroke-opacity="0.3" stroke-width="1.5" fill="none"/>')
    vignette(s, 0.16)
    return s


# ---------- 11. Bandara: ruang tunggu dengan pesawat di balik kaca ----------
def bandara():
    s = Scene('bandara')
    s.add(f'<rect width="{W}" height="{H}" fill="{s.lin([(0, "#E9EEF3"), (1, "#D6DEE6")])}"/>')
    # Pemandangan luar: langit, landasan, menara kontrol.
    s.add(f'<rect x="0" y="22" width="{W}" height="128" fill="{sky(s, "#7CBCEB", "#E3F2FB")}"/>')
    cloud(s, 70, 46, 50)
    cloud(s, 330, 40, 40)
    s.add(f'<path d="M0 118 H400 V150 H0Z" fill="{s.lin([(0, "#AEB6BF"), (1, "#8E97A2")])}"/>')
    s.add('<path d="M0 132 H400" stroke="#F2F2F2" stroke-width="1.5" stroke-dasharray="14 10" opacity="0.8"/>')
    s.add('<rect x="352" y="64" width="8" height="54" fill="#B9C3CE"/><path d="M342 64 h28 l-4 -12 h-20Z" fill="#8FA9C3"/><rect x="346" y="54" width="20" height="6" fill="#3E5878"/>')
    s.add('<path d="M0 118 h60 v-10 h50 v10 h40 v-6 h30 v6 H0Z" fill="#C3CDD8"/>')
    # Pesawat yang baru lepas landas, menanjak ke kanan atas dengan jejak asap tipis.
    trail = s.lin([(0, '#FFFFFF', 0), (1, '#FFFFFF', 0.75)], 0, 0, 1, 0)
    s.add(f'<g filter="{s.blur(1.2)}"><path d="M40 128 Q110 112 172 92" stroke="{trail}" stroke-width="3" fill="none" stroke-linecap="round"/>'
          f'<path d="M52 136 Q120 118 178 98" stroke="{trail}" stroke-width="2" fill="none" stroke-linecap="round"/></g>')
    fuselage = s.lin([(0, '#FFFFFF'), (0.45, '#F3F6F9'), (0.8, '#D2D9E1'), (1, '#A9B4C0')])
    fin = s.lin([(0, '#4A8BE0'), (1, '#1F5BAA')], 0, 0, 1, 1)
    wing = s.lin([(0, '#E3E8EE'), (1, '#9AA6B4')], 0, 0, 0, 1)
    nacelle = s.lin([(0, '#FFFFFF'), (0.5, '#DCE2E9'), (1, '#9AA6B4')])
    parts = [
        # Sayap jauh, sedikit terlihat di atas badan.
        f'<path d="M92 -6 L70 -20 H64 L78 -5Z" fill="#B9C3CE"/>',
        # Stabilisator datar sisi jauh dan sirip tegak.
        f'<path d="M14 -4 L2 -12 H8 L26 -4Z" fill="#B9C3CE"/>',
        f'<path d="M6 -6 L-2 -34 Q-1 -37 3 -37 H9 L32 -8Z" fill="{fin}"/>',
        '<path d="M7 -26 l4 -5 h4 l-3 5Z" fill="#FFD34D"/>',
        # Badan pesawat dengan ekor yang menyempit ke atas.
        f'<path d="M2 -5 Q6 -9 20 -9 H140 Q156 -9 164 0 Q160 8 146 9 H34 Q18 9 2 -5Z" fill="{fuselage}"/>',
        '<path d="M34 9 H146 Q156 8 162 3" stroke="#8E9AA8" stroke-width="0.8" fill="none" opacity="0.6"/>',
        f'<path d="M22 3 H148 Q154 3 158 1" stroke="{s.lin([(0, "#7FB0E8"), (1, "#2D67B8")], 0, 0, 1, 0)}" stroke-width="2" fill="none"/>',
        ''.join(f'<rect x="{x}" y="-4.5" width="2.2" height="2.8" rx="1" fill="#2E3A4C"/>' for x in range(30, 138, 5)),
        '<path d="M150 -6 L157 -5 L160 -2 L152 -2Z" fill="#2E3A4C"/>',
        '<rect x="136" y="-6.5" width="4.5" height="10" rx="1.2" fill="none" stroke="#AEB8C3" stroke-width="0.8"/>',
        # Stabilisator datar sisi dekat.
        f'<path d="M12 0 L-4 10 H4 L26 1Z" fill="{wing}"/>',
        # Sayap dekat menyapu ke belakang, dengan mesin di bawahnya.
        f'<path d="M104 4 L60 30 Q55 33 51 30 L70 5Z" fill="{wing}"/>',
        '<path d="M104 4 L60 30" stroke="#FFFFFF" stroke-width="1" opacity="0.7"/>',
        '<path d="M84 13 l2 -6 h6 l-2 6Z" fill="#9AA6B4"/>',
        f'<path d="M72 13 H98 Q104 13 104 18 Q104 23 98 23 H76 Q70 21 72 13Z" fill="{nacelle}"/>',
        f'<ellipse cx="102" cy="18" rx="2.6" ry="5" fill="{s.rad([(0, "#5D6878"), (1, "#1D2433")])}"/>',
        '<ellipse cx="102" cy="18" rx="2.6" ry="5" fill="none" stroke="#FFFFFF" stroke-width="0.8" opacity="0.8"/>',
    ]
    s.add(f'<g transform="translate(160 84) rotate(-13) scale(0.82)">{"".join(parts)}</g>')
    # Kaca besar: kusen dan pantulan.
    s.add(f'<rect x="0" y="22" width="{W}" height="128" fill="{s.lin([(0, "#FFFFFF", 0.08), (1, "#FFFFFF", 0)])}"/>')
    s.add(''.join(f'<rect x="{x - 3}" y="22" width="6" height="128" fill="{s.lin([(0, "#9AA5B2"), (0.5, "#E9EDF1"), (1, "#9AA5B2")], 0, 0, 1, 0)}"/>' for x in (0, 130, 270, 400)))
    s.add(f'<rect x="0" y="112" width="{W}" height="3" fill="#C3CCD6"/>')
    s.add('<path d="M20 150 L70 22 H90 L40 150Z M230 150 L280 22 H292 L242 150Z" fill="#FFFFFF" opacity="0.14"/>')
    # Papan keberangkatan dan plafon.
    s.add(f'<rect x="0" y="0" width="{W}" height="22" fill="{s.lin([(0, "#C3CCD6"), (1, "#AEB8C3")])}"/>')
    s.add(f'<rect x="140" y="2" width="120" height="30" rx="3" fill="#000" opacity="0.25" filter="{s.blur(2)}"/>')
    s.add(f'<rect x="138" y="0" width="124" height="30" rx="3" fill="{s.lin([(0, "#2E3542"), (1, "#1A1F27")])}"/>')
    for i, y in enumerate((6, 13, 20)):
        s.add(f'<rect x="144" y="{y}" width="22" height="4" rx="1" fill="#FFD34D"/><rect x="170" y="{y}" width="48" height="4" rx="1" fill="#E9EDF1" opacity="0.85"/>'
              f'<rect x="224" y="{y}" width="30" height="4" rx="1" fill="{["#7BE08F", "#FFD34D", "#7BE08F"][i]}"/>')
    s.add(f'<rect x="0" y="150" width="{W}" height="{HORIZON - 150}" fill="{s.lin([(0, "#D9E0E7"), (1, "#C9D2DB")])}"/>')
    floor(s, '#E2E7EC', '#C3CBD4', 'tiles', 48, 5, '#2B3443', 0.08)
    ambient(s, opacity=0.18)
    # Pantulan kaca di lantai mengilap.
    s.add(f'<g filter="{s.blur(5)}" opacity="0.4">' + ''.join(
        f'<rect x="{x + 8}" y="{HORIZON + 2}" width="84" height="40" fill="#CFE8FA"/>' for x in (0, 100, 200, 300)) + '</g>')
    # Kursi tunggu.
    for x0 in (14, 292):
        s.shadow(x0 + 46, 196, 54, 5, 0.3, 3)
        s.add(f'<rect x="{x0}" y="172" width="98" height="4" rx="2" fill="#7E8999"/>'
              f'<path d="M{x0 + 10} 176 l-4 18 M{x0 + 88} 176 l4 18" stroke="{s.lin([(0, "#9AA5B2"), (1, "#5D6878")])}" stroke-width="3.5" stroke-linecap="round"/>')
        for k in range(3):
            sx = x0 + 2 + k * 32
            s.add(f'<rect x="{sx}" y="146" width="30" height="22" rx="7" fill="{s.lin([(0, "#7FB0E8"), (1, "#3D7DD1")])}"/>'
                  f'<rect x="{sx}" y="164" width="30" height="9" rx="4" fill="{s.lin([(0, "#5E95DA"), (1, "#2D67B8")])}"/>'
                  f'<rect x="{sx + 3}" y="148" width="24" height="4" rx="2" fill="#FFFFFF" opacity="0.25"/>')
    vignette(s, 0.12)
    return s


# ---------- Barang bawaan: koper beroda untuk obrolan di bandara dan stasiun ----------
def koper():
    s = Scene('koper')
    body = s.lin([(0, '#5FB3E8'), (0.55, '#3D8FD1'), (1, '#2A6FB0')], 0, 0, 1, 0)
    s.add('<ellipse cx="32" cy="93" rx="26" ry="4" fill="#1d2433" opacity="0.25"/>')
    s.add('<path d="M22 32 V6 H42 V32" fill="none" stroke="#5D6878" stroke-width="3.5" stroke-linejoin="round"/>'
          '<rect x="18" y="2" width="28" height="7" rx="3.5" fill="#3E4652"/>')
    s.add(f'<rect x="8" y="30" width="48" height="58" rx="9" fill="{body}" stroke="#2D3B4E" stroke-width="2.5"/>')
    s.add('<path d="M20 34 V84 M32 34 V84 M44 34 V84" stroke="#2A6FB0" stroke-width="2.4" stroke-linecap="round" opacity="0.6"/>'
          '<path d="M12 36 Q14 33 18 33" stroke="#FFFFFF" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.7"/>')
    s.add('<rect x="36" y="58" width="14" height="10" rx="2" fill="#FFD34D" transform="rotate(-8 43 63)"/>'
          '<circle cx="18" cy="70" r="5" fill="#F28C9C"/>')
    s.add('<circle cx="16" cy="90" r="4" fill="#2E3542"/><circle cx="48" cy="90" r="4" fill="#2E3542"/>')
    return s


SCENES = [taman, sekolah, kantor, rumah, toko, stasiun, jalan, restoran, kafe, kios, klinik, museum, bandara, koper]
for build in SCENES:
    scene = build()
    (OUT / f'{scene.name}.svg').write_text(scene.svg())
    print(scene.name, len(scene.svg()))
