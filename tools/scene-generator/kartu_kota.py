"""Kartu kota Hiroshima dan Okayama yang dibuat mendekati foto: dipanggil dari walk.py.

Hiroshima: Kuil Itsukushima saat air surut, torii jauh di tengah laut, lorong kuil di kedua sisi, rusa yang
menyeberang air dangkal, dan pantulan yang beriak. Okayama: kanal Bikan Kurashiki di musim semi, gudang
berdinding putih dan namako, sakura dari ribuan kelopak kecil, dan perahu kayu dengan pendayung bertopi caping.
"""
import math
import random

import scenes as sc

f = sc.f
W, H = sc.W, sc.H


# ---------- alat bantu umum ----------

def ripple_filter(s, strength=5, seed=3):
    """Filter riak untuk pantulan: bentuk digeser sedikit oleh derau yang memanjang horizontal."""
    fid = s.uid('rp')
    s.defs.append(
        f'<filter id="{fid}" filterUnits="userSpaceOnUse" x="-40" y="-40" width="{W + 80}" height="{H + 80}">'
        f'<feTurbulence type="fractalNoise" baseFrequency="0.006 0.16" numOctaves="2" seed="{seed}" result="n"/>'
        f'<feDisplacementMap in="SourceGraphic" in2="n" scale="{strength}" xChannelSelector="R" yChannelSelector="G"/>'
        f'<feGaussianBlur stdDeviation="0.5"/></filter>')
    return f'url(#{fid})'


def reflect(s, markup, axis, opacity, strength=5, seed=3):
    """Cermin `markup` terhadap garis air y = axis, diberi riak dan sedikit kabur."""
    s.add(f'<g filter="{ripple_filter(s, strength, seed)}" opacity="{opacity}">'
          f'<g transform="translate(0 {f(2 * axis)}) scale(1 -1)">{markup}</g></g>')


def take(s, draw):
    """Jalankan `draw()` dan ambil hasilnya sebagai markup tanpa menggambarnya, supaya pantulannya bisa
    digambar lebih dulu."""
    start = len(s.body)
    draw()
    markup = ''.join(s.body[start:])
    del s.body[start:]
    return markup


def soft_cloud(s, x, y, w, h, opacity=0.8):
    s.add(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(w)}" ry="{f(h)}" fill="#FFFFFF" opacity="{opacity}" filter="{s.blur(h * 0.5)}"/>')


def taper(x0, y0, x1, y1, w0, w1, bend=0.0):
    """Ranting meruncing dari (x0, y0) ke (x1, y1) dengan sedikit lengkung."""
    dx, dy = x1 - x0, y1 - y0
    length = math.hypot(dx, dy) or 1
    nx, ny = -dy / length, dx / length
    mx, my = (x0 + x1) / 2 + nx * bend, (y0 + y1) / 2 + ny * bend
    wm = (w0 + w1) / 4
    return (f'M{f(x0 + nx * w0 / 2)} {f(y0 + ny * w0 / 2)} Q{f(mx + nx * wm)} {f(my + ny * wm)} {f(x1 + nx * w1 / 2)} {f(y1 + ny * w1 / 2)} '
            f'L{f(x1 - nx * w1 / 2)} {f(y1 - ny * w1 / 2)} Q{f(mx - nx * wm)} {f(my - ny * wm)} {f(x0 - nx * w0 / 2)} {f(y0 - ny * w0 / 2)}Z')


def sakura_tree(s, x, y, angle, length, width, seed, depth=6, spread=0.55, droop=0.0, bloom=1.0, size=3.2):
    """Pohon sakura: ranting tumbuh bercabang, lalu gerombolan bunga lima kelopak di ujung ranting.
    Tiap gerombolan diberi alas lembut supaya tajuknya terlihat padat, dan bunga di sisi kiri atas (arah cahaya)
    lebih terang daripada yang di bawah."""
    rnd = random.Random(seed)
    wood, spots = [], []

    def grow(x0, y0, ang, ln, wd, d):
        bend = rnd.uniform(-0.2, 0.2) * ln
        x1, y1 = x0 + math.cos(ang) * ln, y0 + math.sin(ang) * ln
        wood.append(taper(x0, y0, x1, y1, wd, wd * 0.7, bend))
        if d <= 2:
            spots.append((x1, y1, max(6.0, ln * 0.9)))
        if d == 0 or ln < 4:
            return
        kids = 2 if rnd.random() < 0.55 else 3
        for k in range(kids):
            off = (k - (kids - 1) / 2) * spread + rnd.uniform(-0.18, 0.18)
            # `droop` menarik ranting ke bawah sedikit demi sedikit, seperti dahan sakura yang menjuntai.
            na = ang + off + droop * 0.18 * (1 if math.cos(ang) < 0 else -1)
            grow(x1, y1, na, ln * rnd.uniform(0.68, 0.82), wd * 0.68, d - 1)

    grow(x, y, angle, length, width, depth)
    bark = s.lin([(0, '#5E4C45'), (1, '#2C2320')], 0, 0, 1, 0)
    # Kaki batang: menutup potongan miring di pangkal dan duduk rata di tanah, dengan akar kecil ke kiri dan kanan.
    nx, ny = -math.sin(angle), math.cos(angle)
    ax, ay = x + nx * width / 2, y + ny * width / 2
    bx, by = x - nx * width / 2, y - ny * width / 2
    left, right = sorted(((ax, ay), (bx, by)))
    g = y + 3
    foot = (f'M{f(left[0])} {f(left[1])} L{f(right[0])} {f(right[1])} '
            f'Q{f(right[0] + width * 0.15)} {f(g - width * 0.35)} {f(x + width * 1.15)} {f(g)} '
            f'H{f(x - width * 1.15)} Q{f(left[0] - width * 0.15)} {f(g - width * 0.35)} {f(left[0])} {f(left[1])}Z')
    s.shadow(x, g, width * 1.9, width * 0.3, 0.35, 1.2)
    s.add(f'<path d="{"".join(wood)}{foot}" fill="{bark}"/>')
    # Alas tajuk: awan bunga lembut, teduh di bawah dan terang di atas.
    s.add(f'<g filter="{s.blur(1.6)}">' + ''.join(
        f'<ellipse cx="{f(px + 1.5)}" cy="{f(py + r * 0.3)}" rx="{f(r * 0.95)}" ry="{f(r * 0.7)}" fill="#C9A0AE" opacity="0.35"/>'
        f'<ellipse cx="{f(px - r * 0.15)}" cy="{f(py - r * 0.15)}" rx="{f(r * 0.8)}" ry="{f(r * 0.6)}" fill="#FBEFF3" opacity="0.8"/>'
        for px, py, r in spots) + '</g>')
    # Bunga sebagai ribuan titik kelopak kecil: putih di sisi kiri atas (arah cahaya), merah muda keabuan di bawah.
    shades = ['#C99AAA', '#DDB0BF', '#EBC3D0', '#F4D3DD', '#FAE3EA', '#FFF2F6', '#FFFFFF']
    by_shade = {}
    for px, py, r in spots:
        for _ in range(int(24 * bloom)):
            a = rnd.uniform(0, math.tau)
            d = abs(rnd.gauss(0, 0.5))
            qx, qy = px + math.cos(a) * r * d, py + math.sin(a) * r * d * 0.8
            lit = (-(qx - px) / r * 0.35 - (qy - py) / r * 0.75 + 1) / 2
            i = max(0, min(len(shades) - 1, int(lit * len(shades) + rnd.uniform(-1.2, 1.2))))
            pr = rnd.uniform(0.85, 1.75)
            by_shade.setdefault(i, []).append(f'M{f(qx - pr)} {f(qy)}a{f(pr)} {f(pr)} 0 1 0 {f(pr * 2)} 0a{f(pr)} {f(pr)} 0 1 0 {f(-pr * 2)} 0')
    for i in sorted(by_shade):
        s.add(f'<path d="{"".join(by_shade[i])}" fill="{shades[i]}"/>')
    return spots


def straw_hat(s, x, y, r, tilt=0):
    """Caping jerami (sugegasa): kerucut rendah dengan pinggiran lebar."""
    s.add(f'<g transform="rotate({tilt} {f(x)} {f(y)})">'
          f'<path d="M{f(x - r)} {f(y)} Q{f(x)} {f(y + r * 0.18)} {f(x + r)} {f(y)} L{f(x)} {f(y - r * 0.42)}Z" fill="{s.lin([(0, "#F1DDA9"), (1, "#B9955A")])}"/>'
          f'<path d="M{f(x - r)} {f(y)} Q{f(x)} {f(y + r * 0.18)} {f(x + r)} {f(y)}" stroke="#8E6E3A" stroke-width="0.5" fill="none"/>'
          f'<path d="M{f(x)} {f(y - r * 0.42)} L{f(x - r * 0.45)} {f(y + 0.02 * r)} M{f(x)} {f(y - r * 0.42)} L{f(x + r * 0.5)} {f(y + 0.02 * r)}" stroke="#A8844A" stroke-width="0.35" opacity="0.6"/></g>')


# ---------- Okayama: kanal Kurashiki ----------

def kura(s, x, ground, w, h, roof, seed, namako=True, lattice=False):
    """Gudang kura atau rumah dagang: dinding plester putih, bagian bawah namako (ubin hitam bergaris putih
    menyilang) atau kisi kayu, dan atap genteng hitam dengan bubungan."""
    rnd = random.Random(seed)
    wall = s.lin([(0, '#F7F4EC'), (1, '#DCD6C9')], 0, 0, 1, 0)
    s.add(f'<rect x="{f(x)}" y="{f(ground - h)}" width="{f(w)}" height="{f(h)}" fill="{wall}"/>')
    lower = h * 0.42
    if namako:
        s.add(f'<rect x="{f(x)}" y="{f(ground - lower)}" width="{f(w)}" height="{f(lower)}" fill="#3B3E44"/>')
        step = 5.0
        lines = []
        k = -lower
        while k < w + lower:
            lines.append(f'M{f(x + k)} {f(ground)}l{f(lower)} {f(-lower)}M{f(x + k)} {f(ground - lower)}l{f(lower)} {f(lower)}')
            k += step
        clip = s.uid('nk')
        s.defs.append(f'<clipPath id="{clip}"><rect x="{f(x)}" y="{f(ground - lower)}" width="{f(w)}" height="{f(lower)}"/></clipPath>')
        s.add(f'<path d="{"".join(lines)}" stroke="#E9E6DE" stroke-width="0.75" clip-path="url(#{clip})"/>')
    elif lattice:
        s.add(f'<rect x="{f(x)}" y="{f(ground - lower)}" width="{f(w)}" height="{f(lower)}" fill="#5B3E2B"/>')
        s.add(f'<path d="{"".join(f"M{f(x + i * 1.8)} {f(ground - lower)}V{f(ground)}" for i in range(1, int(w / 1.8)))}" stroke="#3A271B" stroke-width="0.7"/>')
    # Jendela loteng berkisi kecil.
    for i in range(rnd.choice((1, 2, 2, 3))):
        wx = x + w * (i + 1) / 4 + rnd.uniform(-3, 3) - 4
        wy = ground - h + h * 0.18
        s.add(f'<rect x="{f(wx)}" y="{f(wy)}" width="8" height="7" fill="#4A3426"/>'
              f'<path d="M{f(wx + 2)} {f(wy)}v7M{f(wx + 4)} {f(wy)}v7M{f(wx + 6)} {f(wy)}v7" stroke="#2A1C14" stroke-width="0.6"/>'
              f'<rect x="{f(wx - 1)}" y="{f(wy - 1.5)}" width="10" height="1.5" fill="#2F3238"/>')
    # Atap genteng: pinggiran sedikit menjorok, garis genteng, dan bubungan.
    top = ground - h - roof
    tile = s.lin([(0, '#5D6268'), (0.6, '#3A3E44'), (1, '#2A2D32')])
    s.add(f'<path d="M{f(x - 5)} {f(ground - h + 2)} L{f(x + 3)} {f(top)} H{f(x + w - 3)} L{f(x + w + 5)} {f(ground - h + 2)}Z" fill="{tile}"/>')
    s.add(f'<path d="{"".join(f"M{f(x - 4 + i * 2.2)} {f(ground - h + 2)}L{f(x + 3 + i * 2.2 * (w - 6) / (w + 10))} {f(top)}" for i in range(int((w + 10) / 2.2)))}" stroke="#6E7378" stroke-width="0.35" opacity="0.7"/>')
    s.add(f'<rect x="{f(x + 1)}" y="{f(top - 2.4)}" width="{f(w - 2)}" height="2.6" rx="1" fill="#2A2D32"/>')
    s.add(f'<rect x="{f(x - 5)}" y="{f(ground - h + 1)}" width="{f(w + 10)}" height="1.6" fill="#24272B"/>')
    s.add(f'<rect x="{f(x)}" y="{f(ground - h + 2.6)}" width="{f(w)}" height="3" fill="#000" opacity="0.14"/>')


def willow(s, x, ground, h, seed):
    """Pohon yanagi: batang ramping dan ratusan helai daun hijau muda yang menjuntai."""
    rnd = random.Random(seed)
    s.add(f'<path d="{taper(x, ground, x + rnd.uniform(-4, 4), ground - h, 3.4, 1.4, 3)}" fill="#4A3B30"/>')
    strands = []
    for _ in range(140):
        sx = x + rnd.gauss(0, h * 0.28)
        sy = ground - h + rnd.uniform(-4, h * 0.25)
        ln = rnd.uniform(h * 0.35, h * 0.85)
        strands.append(f'M{f(sx)} {f(sy)} q{f(rnd.uniform(-3, 3))} {f(ln * 0.5)} {f(rnd.uniform(-2, 2))} {f(ln)}')
    for color, op in (('#6F9A44', 0.9), ('#A9CF6C', 0.7), ('#D4EA9A', 0.5)):
        pick = strands[: len(strands)] if color == '#6F9A44' else rnd.sample(strands, 60)
        s.add(f'<path d="{"".join(pick)}" stroke="{color}" stroke-width="0.8" fill="none" opacity="{op}" stroke-linecap="round"/>')


def kawabune(s, x0, y0, x1, y1, seed):
    """Perahu kayu kanal: lambung panjang serong, penumpang bertopi caping, dan pendayung berdiri di buritan
    dengan galah yang menancap ke air."""
    rnd = random.Random(seed)
    s.shadow((x0 + x1) / 2, (y0 + y1) / 2 + 5, (x1 - x0) * 0.55, 4, 0.3, 3)
    side = s.lin([(0, '#B5824F'), (1, '#6E4526')])
    inner = s.lin([(0, '#D9AE78'), (1, '#A97A47')])
    s.add(f'<path d="M{f(x0)} {f(y0 - 3)} L{f(x1)} {f(y1 - 7)} L{f(x1 - 2)} {f(y1 + 4)} L{f(x0 + 12)} {f(y0 + 6)}Z" fill="{side}"/>')
    s.add(f'<path d="M{f(x0)} {f(y0 - 3)} L{f(x1)} {f(y1 - 7)} L{f(x1 - 6)} {f(y1 - 11)} L{f(x0 + 10)} {f(y0 - 6)}Z" fill="{inner}"/>')
    s.add(f'<path d="M{f(x0)} {f(y0 - 3)} L{f(x1)} {f(y1 - 7)}" stroke="#E8C48D" stroke-width="1"/>')
    s.add(f'<path d="M{f(x0 + 8)} {f(y0 + 1.5)} L{f(x1 - 1)} {f(y1 - 1.5)}" stroke="#5A391F" stroke-width="0.5" opacity="0.6"/>')
    clothes = ['#3F5C82', '#D9D6CF', '#6B4E3A', '#8FA6BF', '#2F3440', '#B65A4A']
    n = 6
    for i in range(n):
        t = (i + 0.7) / (n + 1.4)
        px = x0 + 10 + (x1 - x0 - 26) * t
        py = y0 - 6 + (y1 - y0 - 4) * t
        c = clothes[i % len(clothes)]
        s.add(f'<path d="M{f(px - 3.4)} {f(py)} Q{f(px - 3.6)} {f(py - 7)} {f(px)} {f(py - 7.5)} Q{f(px + 3.6)} {f(py - 7)} {f(px + 3.4)} {f(py)}Z" fill="{c}"/>')
        s.add(f'<circle cx="{f(px)}" cy="{f(py - 8.6)}" r="1.7" fill="#E7C7A8"/>')
        straw_hat(s, px, py - 9.4, 5.4, rnd.uniform(-6, 6))
    # Pendayung di buritan.
    bx, by = x1 - 10, y1 - 9
    s.add(f'<path d="M{f(bx + 4)} {f(by - 14)} L{f(bx + 30)} {f(by + 30)}" stroke="#C7A06A" stroke-width="1.2" stroke-linecap="round"/>')
    s.add(f'<path d="M{f(bx - 2)} {f(by)} L{f(bx - 1.4)} {f(by - 9)} M{f(bx + 2)} {f(by)} L{f(bx + 1.4)} {f(by - 9)}" stroke="#2B2B30" stroke-width="2.2" stroke-linecap="round"/>')
    s.add(f'<path d="M{f(bx - 3.6)} {f(by - 8)} Q{f(bx - 4)} {f(by - 18)} {f(bx)} {f(by - 19)} Q{f(bx + 4)} {f(by - 18)} {f(bx + 3.6)} {f(by - 8)}Z" fill="{s.lin([(0, "#E2683F"), (1, "#B8452A")])}"/>')
    s.add(f'<path d="M{f(bx - 1)} {f(by - 17)} V{f(by - 9)}" stroke="#F3E3C8" stroke-width="0.8"/>')
    s.add(f'<path d="M{f(bx + 2.5)} {f(by - 15)} L{f(bx + 6)} {f(by - 12)}" stroke="#E2683F" stroke-width="2" stroke-linecap="round"/>')
    s.add(f'<circle cx="{f(bx)}" cy="{f(by - 21)}" r="1.9" fill="#E7C7A8"/>')
    straw_hat(s, bx, by - 22, 7, -4)


def kartu_okayama():
    """Kanal Bikan Kurashiki saat sakura mekar, mengikuti foto acuan dari pengguna."""
    s = sc.Scene('okayama')
    s.add(f'<rect width="{W}" height="{H}" fill="{s.lin([(0, "#8FB3D9"), (0.45, "#C7D9EA"), (1, "#E9EEF1")])}"/>')
    for x, y, w, h in ((80, 30, 90, 14), (250, 22, 120, 16), (360, 60, 70, 10), (160, 66, 80, 9)):
        soft_cloud(s, x, y, w, h, 0.75)
    # Pepohonan jauh, sedikit berkabut.
    rnd = random.Random(5)
    hills = ''.join(f'<ellipse cx="{f(x)}" cy="{f(112 + rnd.uniform(-4, 4))}" rx="{f(rnd.uniform(14, 24))}" ry="{f(rnd.uniform(10, 16))}"/>' for x in range(0, 410, 18))
    s.add(f'<g fill="#7E9A78" opacity="0.7" filter="{s.blur(1.2)}">{hills}</g>')
    ground = 194

    def town():
        # Deret belakang, lebih pucat.
        for x, w, h, roof in ((6, 58, 34, 12), (110, 70, 36, 13), (196, 52, 30, 11)):
            kura(s, x, ground - 14, w, h, roof, int(x) + 1, namako=False)
        s.add(f'<rect x="0" y="{ground - 52}" width="{W}" height="40" fill="#D9E3EA" opacity="0.35"/>')
        # Deret depan di tepi kanal.
        for x, w, h, roof, nm, lat in ((-8, 66, 40, 13, True, False), (56, 54, 32, 12, False, True),
                                       (108, 76, 44, 14, True, False), (182, 58, 36, 12, False, True),
                                       (238, 70, 42, 14, True, False), (306, 60, 34, 12, False, True),
                                       (364, 50, 40, 13, True, False)):
            kura(s, x, ground, w, h, roof, int(x) + 7, nm, lat)

    # Deret rumah digambar di ukuran dasar lalu diperbesar dari tepi kanal, supaya kanalnya terlihat sempit.
    town_markup = f'<g transform="translate(200 {ground}) scale(1.4) translate(-200 {-ground})">{take(s, town)}</g>'
    s.add(town_markup)
    # Pohon kecil dan yanagi di tepi kanal.
    willow(s, 150, ground + 1, 84, 3)
    willow(s, 30, ground + 1, 70, 8)
    left_tree = take(s, lambda: sakura_tree(s, 92, ground + 2, -1.72, 34, 5.4, 21, depth=5, spread=0.62, bloom=0.9))
    s.add(left_tree)
    # Jalan batu dan tembok kanal.
    s.add(f'<rect x="0" y="{ground}" width="{W}" height="6" fill="#B9B3A6"/>')
    wall = s.lin([(0, '#9A9486'), (1, '#6F6A5F')])
    s.add(f'<rect x="0" y="{ground + 6}" width="{W}" height="12" fill="{wall}"/>')
    rnd = random.Random(31)
    blocks = []
    for row, y in enumerate((ground + 6, ground + 12)):
        x = -rnd.uniform(0, 10)
        while x < W:
            bw = rnd.uniform(9, 17)
            blocks.append(f'M{f(x)} {y}h{f(bw)}M{f(x + bw)} {y}v6')
            x += bw
    s.add(f'<path d="{"".join(blocks)}" stroke="#5C574D" stroke-width="0.6" opacity="0.65"/>')
    water_y = ground + 18
    # Air kanal: hijau gelap, memantulkan rumah putih, sakura, dan langit.
    s.add(f'<rect x="0" y="{water_y}" width="{W}" height="{H - water_y}" fill="{s.lin([(0, "#56706A"), (0.5, "#34504B"), (1, "#22362F")])}"/>')
    reflect(s, town_markup + left_tree, water_y - 6, 0.3, 6, 4)

    BIG_SPOTS = []

    def tree():
        BIG_SPOTS.extend(sakura_tree(s, 352, ground + 4, -2.2, 60, 12, 12, depth=7, spread=0.6, droop=0.5, bloom=1.2, size=3.6))
        BIG_SPOTS.extend(sakura_tree(s, 384, ground + 4, -1.85, 50, 9, 33, depth=6, spread=0.55, bloom=1.1, size=3.6))

    s.add(f'<rect x="0" y="{water_y}" width="{W}" height="{H - water_y}" fill="{s.lin([(0, "#2C433E", 0), (1, "#1C2D28", 0.45)])}"/>')
    rnd = random.Random(9)
    s.add(''.join(f'<path d="M{f(rnd.uniform(-10, W))} {f(water_y + 3 + (H - water_y) * (k / 40) ** 1.3)}h{f(rnd.uniform(8, 30))}" stroke="#E6EEF0" stroke-opacity="{rnd.uniform(.08, .22):.2f}" stroke-width="0.7"/>' for k in range(40)))
    # Perahu dan pantulannya.
    boat = take(s, lambda: kawabune(s, 56, 230, 184, 246, 4))
    reflect(s, boat, 248, 0.35, 5, 7)
    s.body.append(boat)
    tree_markup = take(s, tree)
    # Pantulan sakura besar cukup berupa warna merah muda yang kabur dan beriak, bukan salinan bunganya.
    s.add(f'<g filter="{ripple_filter(s, 8, 11)}"><g filter="{s.blur(3)}" opacity="0.4">'
          + ''.join(f'<ellipse cx="{f(px)}" cy="{f(2 * water_y - py)}" rx="{f(r * 1.1)}" ry="{f(r * 0.7)}" fill="#F3CBD8"/>'
                    for px, py, r in BIG_SPOTS if 2 * water_y - py < H + 20) + '</g></g>')
    s.body.append(tree_markup)
    # Kelopak yang gugur di permukaan air.
    s.add(''.join(f'<ellipse cx="{f(rnd.uniform(160, 400))}" cy="{f(rnd.uniform(water_y + 6, H))}" rx="1.2" ry="0.7" fill="#F9DCE5" opacity="0.8"/>' for _ in range(50)))
    sc.vignette(s, 0.12)
    return s


# ---------- Hiroshima: Kuil Itsukushima ----------

def misen(s, base):
    """Pegunungan di seberang: tiga lapis bergerigi, makin jauh makin pucat."""
    rnd = random.Random(2)
    for i, (color, amp, y0) in enumerate((('#A8BCC8', 22, base - 40), ('#8EA7B5', 28, base - 30), ('#7A95A4', 18, base - 14))):
        pts = [(0, y0)]
        x = 0
        while x < W:
            x += rnd.uniform(10, 26)
            pts.append((x, y0 - amp * (0.4 + 0.6 * math.sin(x / (60 + i * 20) + i)) + rnd.uniform(-5, 5)))
        d = 'M0 ' + f(base) + ''.join(f' L{f(px)} {f(py)}' for px, py in pts) + f' L{W} {f(base)}Z'
        s.add(f'<path d="{d}" fill="{color}"/>')
        s.add(f'<path d="{d}" fill="{s.lin([(0, "#FFFFFF", 0), (1, "#E3EEF2", 0.45)])}"/>')


def torii_far(s, cx, wy, k):
    """Torii besar Itsukushima dari kejauhan: tiang utama, empat kaki penyangga, kasagi melengkung, dan papan nama."""
    red = '#D9542B'
    dark = '#2A2624'
    for dx in (-17, 17):
        for ox in (-6, 6):
            s.add(f'<rect x="{f(cx + (dx + ox) * k - 1.2 * k)}" y="{f(wy - 18 * k)}" width="{f(2.4 * k)}" height="{f(18 * k)}" fill="{red}"/>')
            s.add(f'<rect x="{f(cx + (dx + ox) * k - 2 * k)}" y="{f(wy - 19.5 * k)}" width="{f(4 * k)}" height="{f(1.5 * k)}" fill="{dark}"/>')
        s.add(f'<rect x="{f(cx + (dx - 6) * k)}" y="{f(wy - 14 * k)}" width="{f(12 * k)}" height="{f(1.4 * k)}" fill="{red}"/>')
        s.add(f'<rect x="{f(cx + dx * k - 2.2 * k)}" y="{f(wy - 44 * k)}" width="{f(4.4 * k)}" height="{f(44 * k)}" fill="{s.lin([(0, "#E8693A"), (1, "#B8441F")], 0, 0, 1, 0)}"/>')
        s.add(f'<rect x="{f(cx + dx * k - 3 * k)}" y="{f(wy - 3 * k)}" width="{f(6 * k)}" height="{f(3 * k)}" fill="{dark}"/>')
    s.add(f'<rect x="{f(cx - 25 * k)}" y="{f(wy - 35 * k)}" width="{f(50 * k)}" height="{f(2.6 * k)}" fill="{red}"/>')
    s.add(f'<rect x="{f(cx - 3 * k)}" y="{f(wy - 42 * k)}" width="{f(6 * k)}" height="{f(6 * k)}" fill="{dark}"/>')
    s.add(f'<path d="M{f(cx - 27 * k)} {f(wy - 43 * k)} H{f(cx + 27 * k)} L{f(cx + 26 * k)} {f(wy - 41 * k)} H{f(cx - 26 * k)}Z" fill="{red}"/>')
    s.add(f'<path d="M{f(cx - 33 * k)} {f(wy - 49 * k)} Q{f(cx)} {f(wy - 44 * k)} {f(cx + 33 * k)} {f(wy - 49 * k)} L{f(cx + 31 * k)} {f(wy - 45 * k)} Q{f(cx)} {f(wy - 41 * k)} {f(cx - 31 * k)} {f(wy - 45 * k)}Z" fill="{dark}"/>')


def shrine_hall(s, x0, x1, floor, roof_y, roof_h, eave_up, posts, side, seed):
    """Bangunan kuil Itsukushima di atas panggung: atap kulit pohon hinoki yang tebal dan melengkung dengan
    papan lis terang, kasau di bawah atap, tiang merah jingga, dinding dalam yang teduh, pagar putih berbingkai
    merah, lantai papan, dan kaki panggung di pasir basah."""
    rnd = random.Random(seed)
    red = s.lin([(0, '#EE7440'), (0.5, '#D9542B'), (1, '#A63E1C')], 0, 0, 1, 0)
    beam = roof_y + roof_h
    # Kaki panggung dan lantai papan.
    legs = ''.join(f'<rect x="{f(x0 + 3 + (x1 - x0 - 6) * i / (posts * 2 - 1) - 1)}" y="{f(floor + 2)}" width="2" height="{f(14 + rnd.uniform(-2, 2))}"/>'
                   for i in range(posts * 2))
    s.add(f'<g fill="#3A2F29">{legs}</g>')
    s.add(f'<rect x="{f(x0 - 3)}" y="{f(floor - 1)}" width="{f(x1 - x0 + 6)}" height="3.4" fill="{s.lin([(0, "#7A6252"), (1, "#4E3D33")])}"/>')
    s.add(f'<path d="M{f(x0 - 3)} {f(floor + 2.4)} H{f(x1 + 3)}" stroke="#2A211C" stroke-width="0.8"/>')
    # Dinding dalam yang teduh, kisi-kisi samar.
    s.add(f'<rect x="{f(x0)}" y="{f(beam)}" width="{f(x1 - x0)}" height="{f(floor - beam)}" fill="{s.lin([(0, "#2E2420"), (1, "#4A3A31")])}"/>')
    s.add(f'<rect x="{f(x0)}" y="{f(beam + 3)}" width="{f(x1 - x0)}" height="{f((floor - beam) * 0.25)}" fill="#F3EEE4" opacity="0.18"/>')
    # Pagar putih berbingkai merah.
    s.add(f'<rect x="{f(x0)}" y="{f(floor - 11)}" width="{f(x1 - x0)}" height="10" fill="{s.lin([(0, "#FBF8F2"), (1, "#E2DCD0")])}"/>')
    s.add(f'<path d="M{f(x0)} {f(floor - 11)} H{f(x1)} M{f(x0)} {f(floor - 1.5)} H{f(x1)}" stroke="#D9542B" stroke-width="1.8"/>')
    # Tiang dan balok merah jingga.
    for i in range(posts):
        px = x0 + 1.6 + (x1 - x0 - 3.2) * i / (posts - 1)
        s.add(f'<rect x="{f(px - 1.7)}" y="{f(beam - 1)}" width="3.4" height="{f(floor - beam)}" fill="{red}"/>')
        s.add(f'<rect x="{f(px - 1.7)}" y="{f(beam - 1)}" width="1" height="{f(floor - beam)}" fill="#FFB27E" opacity="0.4"/>')
    s.add(f'<rect x="{f(x0 - 2)}" y="{f(beam - 2)}" width="{f(x1 - x0 + 4)}" height="3.4" fill="{red}"/>')
    s.add(f'<rect x="{f(x0 - 2)}" y="{f(beam + 4)}" width="{f(x1 - x0 + 4)}" height="2" fill="{red}"/>')
    # Kasau di bawah atap.
    over = 16
    lo, hi = (x0 - over, x1 + over)
    rafters = ''.join(f'M{f(lo + i * 3)} {f(beam - 2)}v-2.6' for i in range(int((hi - lo) / 3)))
    s.add(f'<rect x="{f(lo)}" y="{f(beam - 5)}" width="{f(hi - lo)}" height="3.4" fill="#2A211C"/>')
    s.add(f'<path d="{rafters}" stroke="#D9C9B4" stroke-width="0.9" opacity="0.55"/>')
    # Atap kulit hinoki: tebal, melengkung naik di ujung terbuka, dengan papan lis terang.
    if side == 'left':
        eave = f'M{f(lo)} {f(beam - 5)} L{f(hi)} {f(beam - 5 - eave_up * 0.3)} Q{f(hi + 4)} {f(beam - 7 - eave_up * 0.6)} {f(hi + 6)} {f(beam - 9 - eave_up)}'
        d = eave + f' Q{f(hi - 10)} {f(roof_y + 4)} {f(x1 - 8)} {f(roof_y)} H{f(lo - 4)} V{f(beam - 5)}Z'
        fascia = f'M{f(lo)} {f(beam - 5)} L{f(hi)} {f(beam - 5 - eave_up * 0.3)} Q{f(hi + 4)} {f(beam - 7 - eave_up * 0.6)} {f(hi + 6)} {f(beam - 9 - eave_up)}'
    else:
        eave = f'M{f(hi)} {f(beam - 5)} L{f(lo)} {f(beam - 5 - eave_up * 0.3)} Q{f(lo - 4)} {f(beam - 7 - eave_up * 0.6)} {f(lo - 6)} {f(beam - 9 - eave_up)}'
        d = eave + f' Q{f(lo + 10)} {f(roof_y + 4)} {f(x0 + 8)} {f(roof_y)} H{f(hi + 4)} V{f(beam - 5)}Z'
        fascia = eave
    s.add(f'<path d="{d}" fill="{s.lin([(0, "#7C6A5C"), (0.4, "#5B4A3F"), (1, "#3B2F28")])}"/>')
    texture = ''.join(f'M{f(lo + i * 2.4)} {f(roof_y + 1)} L{f(lo + i * 2.4 + (6 if side == "left" else -6))} {f(beam - 6)}' for i in range(int((hi - lo) / 2.4)))
    clip = s.uid('rf')
    s.defs.append(f'<clipPath id="{clip}"><path d="{d}"/></clipPath>')
    s.add(f'<path d="{texture}" stroke="#8E7A6A" stroke-width="0.35" opacity="0.5" clip-path="url(#{clip})"/>')
    s.add(f'<path d="{fascia}" stroke="#C9B9A6" stroke-width="1.4" fill="none" opacity="0.85"/>')
    s.add(f'<path d="M{f(lo - 4)} {f(roof_y + 0.6)} H{f(hi + 4)}" stroke="#2A221D" stroke-width="2" clip-path="url(#{clip})"/>')


def pine(s, x, y, seed):
    """Pohon pinus Jepang: batang meliuk dan tajuk berlapis datar."""
    rnd = random.Random(seed)
    s.add(f'<path d="{taper(x, y, x - 10, y - 46, 4, 2, 6)}" fill="#3E322B"/>')
    for cx, cy, rx in ((x - 12, y - 48, 20), (x + 4, y - 36, 16), (x - 22, y - 30, 14), (x - 4, y - 60, 12)):
        blob = ''.join(f'<ellipse cx="{f(cx + rnd.uniform(-rx, rx) * 0.6)}" cy="{f(cy + rnd.uniform(-3, 2))}" rx="{f(rx * rnd.uniform(0.35, 0.55))}" ry="{f(rx * 0.22)}"/>' for _ in range(7))
        s.add(f'<g fill="#2F4A35">{blob}</g><g fill="#4F6E4B" transform="translate(0 -1.4)" opacity="0.8">{blob}</g>')


def deer_silhouette(s, x, y, k=1.0):
    """Rusa sika dari samping, menghadap kanan dan berjalan di air dangkal, sebagai siluet gelap seperti di foto."""
    def p(px, py):
        return f'{f(x + px * k)} {f(y + py * k)}'
    body = (f'M{p(-18, -24)} C{p(-17, -28)} {p(-10, -29)} {p(-2, -28.5)} C{p(6, -28)} {p(12, -29)} {p(16, -31)} '
            f'C{p(20, -32)} {p(23, -34)} {p(26, -37)} C{p(28, -39)} {p(29, -41)} {p(28.5, -44)} '
            f'L{p(30.5, -41.5)} C{p(31.5, -42)} {p(32.5, -44.5)} {p(33.5, -45)} L{p(33, -41)} '
            f'C{p(35, -40)} {p(38, -37)} {p(40.5, -35.5)} C{p(41.5, -34.8)} {p(41.4, -33.6)} {p(40.2, -33.4)} '
            f'C{p(37.5, -33.2)} {p(34.5, -33.4)} {p(32.5, -32.6)} C{p(29, -30)} {p(25, -27)} {p(22, -24)} '
            f'C{p(20.5, -22)} {p(17, -20)} {p(12, -19.5)} C{p(4, -19)} {p(-6, -19.5)} {p(-12, -20.5)} '
            f'C{p(-16, -21)} {p(-18.5, -22)} {p(-18, -24)}Z')
    tail = f'M{p(-17.6, -26)} C{p(-20, -26)} {p(-21, -23.5)} {p(-20, -22)} C{p(-19, -23)} {p(-18, -24)} {p(-17.2, -24)}Z'

    def leg(pts, w0, w1):
        (x0, y0), (x1, y1), (x2, y2) = pts
        return (f'<path d="M{p(x0, y0)} Q{p((x0 + x1) / 2 + 0.6, (y0 + y1) / 2)} {p(x1, y1)}" stroke-width="{f(w0 * k)}"/>'
                f'<path d="M{p(x1, y1)} L{p(x2, y2)}" stroke-width="{f(w1 * k)}"/>')

    legs = ''.join((
        leg(((-14, -22), (-16.5, -10), (-15, 0)), 3.0, 1.5),   # kaki belakang, sendi lutut ke belakang
        leg(((-10, -22), (-9, -10.5), (-6.5, 0)), 3.0, 1.5),
        leg(((14, -22), (13.5, -10), (14.5, 0)), 2.4, 1.4),    # kaki depan lurus
        leg(((18, -23), (20, -11), (23, -1)), 2.4, 1.4),
    ))
    s.add(f'<g stroke="#352C27" stroke-linecap="round" fill="none">{legs}</g>')
    s.add(f'<path d="{body}{tail}" fill="#352C27"/>')


def kartu_hiroshima():
    """Kuil Itsukushima saat air surut, mengikuti foto acuan dari pengguna."""
    s = sc.Scene('hiroshima')
    s.add(f'<rect width="{W}" height="{H}" fill="{s.lin([(0, "#9CC3D6"), (0.55, "#CFE2E8"), (1, "#E9F1F1")])}"/>')
    for x, y, w, h in ((70, 34, 110, 12), (230, 52, 130, 14), (330, 24, 90, 10), (150, 82, 90, 8)):
        soft_cloud(s, x, y, w, h, 0.7)
    horizon = 142
    misen(s, horizon)
    # Kota di seberang: deret gedung pucat di kaki gunung.
    rnd = random.Random(14)
    x = 230
    blocks = []
    while x < 340:
        bw, bh = rnd.uniform(6, 14), rnd.uniform(5, 13)
        blocks.append(f'<rect x="{f(x)}" y="{f(horizon - bh)}" width="{f(bw)}" height="{f(bh)}" fill="#E4E6E3"/><rect x="{f(x)}" y="{f(horizon - bh)}" width="{f(bw * 0.35)}" height="{f(bh)}" fill="#C9CDCC"/>')
        x += bw + rnd.uniform(0, 4)
    s.add(''.join(blocks))
    # Laut jauh.
    s.add(f'<rect x="0" y="{horizon}" width="{W}" height="{H - horizon}" fill="{s.lin([(0, "#A9C6CF"), (0.4, "#8FB2BE"), (1, "#6E95A6")])}"/>')
    far = take(s, lambda: torii_far(s, 196, 150, 1.0))
    reflect(s, far, 150, 0.45, 4, 2)
    s.add(far)

    # Pasir basah di kedua sisi.
    s.add(f'<path d="M0 176 Q40 170 92 178 Q70 196 0 204Z" fill="{s.lin([(0, "#9C907B"), (1, "#7A6F5E")])}" opacity="0.85"/>')
    s.add(f'<path d="M262 170 Q320 160 400 162 V214 Q350 206 300 190 Q276 182 262 170Z" fill="{s.lin([(0, "#B3A58A"), (1, "#8C806B")])}"/>')
    s.add(f'<path d="M262 170 Q320 160 400 162" stroke="#D9CFB8" stroke-width="1.2" fill="none" opacity="0.7"/>')

    def left_hall():
        shrine_hall(s, -12, 92, 168, 104, 14, 7, 6, 'left', 3)
        shrine_hall(s, -30, 34, 172, 92, 18, 9, 3, 'left', 5)

    def right_hall():
        pine(s, 300, 128, 6)
        shrine_hall(s, 290, 412, 178, 100, 22, 16, 5, 'right', 9)

    left = take(s, left_hall)
    right = take(s, right_hall)
    # Pantulan bangunan di air dangkal depan.
    reflect(s, left, 186, 0.55, 6, 5)
    reflect(s, right, 196, 0.5, 6, 6)
    s.add(f'<rect x="0" y="176" width="{W}" height="{H - 176}" fill="{s.lin([(0, "#DCE9EE", 0.15), (1, "#5D8597", 0.25)])}"/>')
    s.add(left, right)
    # Riak lingkaran di sekitar kaki rusa dan garis cahaya di air.
    s.add(''.join(f'<path d="M{f(rnd.uniform(-10, W))} {f(180 + (H - 180) * (k / 34) ** 1.2)}h{f(rnd.uniform(10, 40))}" stroke="#FFFFFF" stroke-opacity="{rnd.uniform(.12, .3):.2f}" stroke-width="0.7"/>' for k in range(34)))
    deer = take(s, lambda: deer_silhouette(s, 200, 222, 1.15))
    reflect(s, deer, 222, 0.7, 3, 8)
    s.add(''.join(f'<ellipse cx="200" cy="223" rx="{f(10 + i * 9)}" ry="{f(1.6 + i * 1.1)}" fill="none" stroke="#FFFFFF" stroke-opacity="{0.35 - i * 0.07:.2f}" stroke-width="0.6"/>' for i in range(4)))
    s.body.append(deer)
    sc.vignette(s, 0.1)
    return s


# ---------- Kobe: Pelabuhan Meriken Park saat senja ----------

def port_tower(s, cx, base, height=118):
    """Kobe Port Tower merah: siluet hiperboloid yang ramping di pinggang dengan jaring baja miring dan dek kaca."""
    top = base - height
    waist_y = base - height * 0.56
    # Bayangan jatuh lembut di dermaga.
    s.shadow(cx - 4, base + 2, 16, 3.2, 0.25, 2.5)
    red = s.lin([(0, '#EC5A47'), (0.5, '#CF3B2E'), (1, '#9E241C')], 0, 0, 1, 0)
    # Dek bawah & podium.
    s.add(f'<rect x="{f(cx - 17)}" y="{f(base - 11)}" width="34" height="11" rx="1.5" fill="{s.lin([(0, "#D8D2C6"), (1, "#A8A094")])}"/>')
    s.add(f'<rect x="{f(cx - 14)}" y="{f(base - 7)}" width="28" height="4" fill="#FFE6A3" opacity="0.65"/>')
    # Siluet tubuh hiperboloid merah dengan rongga lembut di tengah.
    body = (f'M{f(cx - 13)} {f(base - 11)} '
            f'Q{f(cx - 5.5)} {f(waist_y)} {f(cx - 9.5)} {f(top + 24)} '
            f'H{f(cx + 9.5)} '
            f'Q{f(cx + 5.5)} {f(waist_y)} {f(cx + 13)} {f(base - 11)}Z')
    s.add(f'<path d="{body}" fill="{red}" opacity="0.92"/>')
    # Inti silinder merah gelap di dalam kisi.
    s.add(f'<rect x="{f(cx - 3.6)}" y="{f(top + 24)}" width="7.2" height="{f(height - 35)}" fill="#8A1E18" opacity="0.6"/>')
    # Kisi baja menyilang (khas struktur hiperboloid Port Tower).
    y0, y1 = top + 24, base - 11
    lattice = []
    for k in range(7):
        t0 = k / 6
        x_top = cx - 9.2 + 18.4 * t0
        x_bot = cx + 12.6 - 25.2 * t0
        lattice.append(f'M{f(x_top)} {f(y0)} Q{f(cx + (x_top + x_bot - 2 * cx) * 0.22)} {f(waist_y)} {f(x_bot)} {f(y1)}')
        x_top2 = cx + 9.2 - 18.4 * t0
        x_bot2 = cx - 12.6 + 25.2 * t0
        lattice.append(f'M{f(x_top2)} {f(y0)} Q{f(cx + (x_top2 + x_bot2 - 2 * cx) * 0.22)} {f(waist_y)} {f(x_bot2)} {f(y1)}')
    s.add(f'<path d="{"".join(lattice)}" stroke="#FF9C84" stroke-width="0.7" fill="none" opacity="0.72"/>')
    # Cincin observatorium atas tiga tingkat + jendela menyala hangat.
    s.add(f'<path d="M{f(cx - 12.5)} {f(top + 24)} H{f(cx + 12.5)} L{f(cx + 14.5)} {f(top + 17)} H{f(cx - 14.5)}Z" fill="{red}"/>')
    s.add(f'<rect x="{f(cx - 13.5)}" y="{f(top + 11)}" width="27" height="6.5" rx="1" fill="#FFF0BF" opacity="0.9"/>')
    s.add(f'<rect x="{f(cx - 13.5)}" y="{f(top + 11)}" width="27" height="6.5" rx="1" fill="none" stroke="#C9382C" stroke-width="1"/>')
    s.add(f'<path d="M{f(cx - 14)} {f(top + 11)} H{f(cx + 14)} L{f(cx + 9.5)} {f(top + 5.5)} H{f(cx - 9.5)}Z" fill="{red}"/>')
    # Antena dan lampu puncak.
    s.add(f'<rect x="{f(cx - 1)}" y="{f(top - 10)}" width="2" height="16" fill="#D93D30"/>')
    s.add(f'<circle cx="{f(cx)}" cy="{f(top - 10)}" r="2" fill="#FFF3B0"/>')


def maritime_museum(s, x, base, w=96, h=46):
    """Atap rangka jaring putih melengkung khas Museum Maritim Kobe (berbentuk layar/ombak)."""
    # Alas bangunan gelap di bawah layar putih.
    s.add(f'<rect x="{f(x + 8)}" y="{f(base - 14)}" width="{f(w - 16)}" height="14" fill="{s.lin([(0, "#3D4E66"), (1, "#253145")])}"/>')
    s.add(''.join(
        f'<rect x="{f(x + 14 + i * 11)}" y="{f(base - 10)}" width="6" height="5" rx="0.6" fill="#FFE7A8" opacity="0.72"/>'
        for i in range(6)
    ))
    # Dua puncak layar putih bersilangan.
    left_peak = (x + w * 0.34, base - h)
    right_peak = (x + w * 0.68, base - h * 0.92)
    sail = (f'M{f(x)} {f(base - 8)} '
            f'Q{f(x + w * 0.14)} {f(base - h * 0.72)} {f(left_peak[0])} {f(left_peak[1])} '
            f'Q{f(x + w * 0.5)} {f(base - h * 0.42)} {f(right_peak[0])} {f(right_peak[1])} '
            f'Q{f(x + w * 0.86)} {f(base - h * 0.66)} {f(x + w)} {f(base - 8)} '
            f'Q{f(x + w * 0.5)} {f(base - 16)} {f(x)} {f(base - 8)}Z')
    s.add(f'<path d="{sail}" fill="{s.lin([(0, "#FFFFFF"), (1, "#DCE7F2")])}" opacity="0.88"/>')
    # Garis rangka baja halus.
    ribs = []
    for k in range(1, 8):
        t = k / 8
        rx = x + w * t
        ry = base - 10 - (h - 14) * math.sin(t * math.pi) * (0.75 + 0.25 * math.cos((t - 0.34) * 5))
        ribs.append(f'M{f(rx)} {f(base - 11)} L{f(rx)} {f(ry)}')
    ribs.append(f'M{f(x + 6)} {f(base - 18)} Q{f(x + w * 0.5)} {f(base - 30)} {f(x + w - 6)} {f(base - 18)}')
    ribs.append(f'M{f(x + 14)} {f(base - 26)} Q{f(x + w * 0.5)} {f(base - 38)} {f(x + w - 14)} {f(base - 26)}')
    s.add(f'<path d="{"".join(ribs)}" stroke="#B6CBE0" stroke-width="0.9" fill="none" opacity="0.85"/>')
    s.add(f'<path d="{sail}" stroke="#FFFFFF" stroke-width="1.3" fill="none"/>')


def harbor_ship(s, cx, wy, scale=1.0):
    """Kapal pesiar pelabuhan Kobe: lambung putih-biru, dek bertingkat, cerobong merah, dan lampu hangat."""
    k = scale
    hull = (f'M{f(cx - 40 * k)} {f(wy - 9 * k)} H{f(cx + 36 * k)} L{f(cx + 46 * k)} {f(wy - 14 * k)} '
            f'L{f(cx + 39 * k)} {f(wy)} H{f(cx - 36 * k)}Z')
    s.add(f'<path d="{hull}" fill="{s.lin([(0, "#F8FAFC"), (0.65, "#DCE5EE"), (1, "#2A476E")])}"/>')
    s.add(f'<path d="M{f(cx - 38 * k)} {f(wy - 3.5 * k)} H{f(cx + 41 * k)}" stroke="#C84034" stroke-width="{f(1.4 * k)}"/>')
    # Dek kabin bertingkat.
    s.add(f'<rect x="{f(cx - 28 * k)}" y="{f(wy - 17 * k)}" width="{f(56 * k)}" height="{f(8 * k)}" rx="{f(1.5 * k)}" fill="#F4F7FA"/>')
    s.add(f'<rect x="{f(cx - 18 * k)}" y="{f(wy - 23 * k)}" width="{f(36 * k)}" height="{f(6 * k)}" rx="{f(1.2 * k)}" fill="#FFFFFF"/>')
    # Cerobong khas pelabuhan.
    s.add(f'<path d="M{f(cx - 8 * k)} {f(wy - 23 * k)} L{f(cx - 12 * k)} {f(wy - 32 * k)} H{f(cx - 3 * k)} L{f(cx + 1 * k)} {f(wy - 23 * k)}Z" fill="#D44335"/>')
    s.add(f'<rect x="{f(cx - 11.5 * k)}" y="{f(wy - 32 * k)}" width="{f(8.5 * k)}" height="{f(2.4 * k)}" fill="#263244"/>')
    # Jendela kabin menyala hangat.
    wins = ''.join(
        f'<rect x="{f(cx - 24 * k + i * 7 * k)}" y="{f(wy - 14.5 * k)}" width="{f(4 * k)}" height="{f(2.6 * k)}" rx="0.5" fill="#FFE699" opacity="0.9"/>'
        for i in range(7)
    )
    s.add(wins)


def rokko_ridge(s, horizon):
    """Pegunungan Rokko di belakang kota Kobe saat senja, dengan taburan lampu lereng bukit yang hangat."""
    s.add(f'<path d="M0 {horizon} L0 118 Q48 92 104 102 Q164 80 226 96 Q290 74 352 94 Q380 100 400 92 V{horizon}Z" '
          f'fill="{s.lin([(0, "#6E7F9E"), (1, "#4E6282")])}"/>')
    s.add(f'<path d="M0 {horizon} L0 128 Q56 108 118 118 Q186 98 258 114 Q326 98 400 116 V{horizon}Z" '
          f'fill="{s.lin([(0, "#4F6B6B"), (1, "#354F54")])}"/>')
    # Taburan lampu lereng Rokko (pemandangan malam Kobe yang terkenal).
    rnd = random.Random(42)
    lights = []
    for _ in range(44):
        lx = rnd.uniform(12, 388)
        ly = rnd.uniform(118, horizon - 6)
        r = rnd.uniform(0.7, 1.35)
        color = '#FFE8A6' if rnd.random() < 0.72 else '#FFD08A'
        lights.append(f'<circle cx="{f(lx)}" cy="{f(ly)}" r="{f(r)}" fill="{color}" opacity="{rnd.uniform(0.45, 0.9):.2f}"/>')
    s.add(''.join(lights))


def kartu_kobe():
    """Pelabuhan Kobe saat senja: Pegunungan Rokko berlampu, Kobe Port Tower merah, atap layar Museum Maritim,
    jembatan pelabuhan di kejauhan, kapal pesiar, dan pantulan hangat di air tenang."""
    s = sc.Scene('kobe')
    # Langit senja hangat selaras palet Fukuoka & Hiroshima.
    s.add(f'<rect width="{W}" height="{H}" fill="{s.lin([(0, "#5B84B8"), (0.34, "#9BB3D4"), (0.58, "#F2C6A6"), (0.76, "#FBE1BC"), (1, "#FCE8C8")])}"/>')
    # Matahari senja lembut di kiri-tengah.
    s.add(f'<circle cx="94" cy="116" r="92" fill="{s.rad([(0, "#FFF4CE", 0.92), (0.35, "#FFE0A8", 0.45), (1, "#FFE0A8", 0)])}"/>')
    s.add('<circle cx="94" cy="116" r="11" fill="#FFFDF0"/>')
    for x, y, w, h in ((78, 34, 88, 10), (242, 26, 114, 12), (336, 56, 72, 9)):
        soft_cloud(s, x, y, w, h, 0.68)

    horizon = 158
    rokko_ridge(s, horizon)

    # Jembatan gantung pelabuhan tipis di kejauhan kiri.
    s.add(f'<path d="M-6 {horizon - 10} H112" stroke="#536884" stroke-width="1.6" opacity="0.65"/>')
    s.add(f'<path d="M22 {horizon} V{horizon - 28} M78 {horizon} V{horizon - 28}" stroke="#4A5E7A" stroke-width="2" opacity="0.7"/>')
    s.add(f'<path d="M-6 {horizon - 14} Q8 {horizon - 16} 22 {horizon - 27} Q50 {horizon - 12} 78 {horizon - 27} Q96 {horizon - 16} 112 {horizon - 14}" '
          f'stroke="#6A7E99" stroke-width="0.9" fill="none" opacity="0.72"/>')

    # Siluet kota Sannomiya & Harbourland di kaki Gunung Rokko.
    rnd = random.Random(27)
    x = 114
    city_blocks = []
    while x < 398:
        bw = rnd.uniform(9, 18)
        bh = rnd.uniform(12, 34)
        city_blocks.append(f'<rect x="{f(x)}" y="{f(horizon - bh)}" width="{f(bw)}" height="{f(bh)}" fill="#4A5D78" opacity="0.88"/>')
        for wy in range(int(horizon - bh + 4), horizon - 3, 6):
            for wx in range(int(x + 2), int(x + bw - 3), 5):
                if rnd.random() < 0.38:
                    city_blocks.append(f'<rect x="{wx}" y="{wy}" width="2" height="2.4" rx="0.3" fill="#FFE7A6" opacity="{rnd.uniform(0.5, 0.9):.2f}"/>')
        x += bw + rnd.uniform(1, 3)
    s.add(''.join(city_blocks))

    # Dermaga Meriken Park di garis air.
    s.add(f'<rect x="148" y="{horizon - 4}" width="252" height="7" fill="{s.lin([(0, "#B8B0A2"), (1, "#847D72")])}"/>')

    # Bangunan ikon: Kobe Port Tower + Museum Maritim, disimpan untuk pantulan air.
    def landmarks():
        maritime_museum(s, 272, horizon - 2, 98, 44)
        port_tower(s, 224, horizon - 1, 114)

    marks = take(s, landmarks)

    # Laut Teluk Osaka / Pelabuhan Kobe yang hangat memantulkan senja.
    s.add(f'<rect x="0" y="{horizon}" width="{W}" height="{H - horizon}" fill="{s.lin([(0, "#7FAAC6"), (0.35, "#5A8BB0"), (0.75, "#3E6D94"), (1, "#2A5175")])}"/>')
    # Pantulan cahaya matahari di air.
    s.add(''.join(
        f'<rect x="{f(94 - (4 + k * 2.5) + rnd.uniform(-5, 5))}" y="{f(horizon + 4 + k * 4.2)}" '
        f'width="{f(8 + k * 5)}" height="1.6" rx="0.8" fill="#FFF2C2" opacity="{max(0.12, 0.78 - k * 0.04):.2f}"/>'
        for k in range(16)
    ))
    # Pantulan Port Tower & Museum Maritim di air.
    reflect(s, marks, horizon, 0.42, 5, 4)
    s.add(marks)

    # Riak lembut di permukaan laut.
    s.add(''.join(
        f'<path d="M{f(rnd.uniform(-10, W))} {f(horizon + 8 + (H - horizon - 12) * (k / 28) ** 1.15)}h{f(rnd.uniform(12, 34))}" '
        f'stroke="#FFFFFF" stroke-opacity="{rnd.uniform(0.14, 0.34):.2f}" stroke-width="0.9"/>'
        for k in range(28)
    ))

    # Kapal pesiar di perairan depan kiri-tengah beserta pantulannya.
    ship = take(s, lambda: harbor_ship(s, 118, 212, 0.92))
    reflect(s, ship, 212, 0.36, 4, 7)
    s.add(ship)

    # Promenade tepi laut di sudut kanan bawah untuk kedalaman bingkai.
    s.add(f'<path d="M236 260 L264 234 H400 V260Z" fill="{s.lin([(0, "#DDD2BD"), (1, "#B8AA8F")])}"/>')
    s.add('<path d="M264 234 H400" stroke="#F7F0E2" stroke-width="1.6"/>')
    # Pagar dermaga tipis dan tiang tambat kapal.
    posts = ''.join(f'M{px} 234 V224' for px in range(274, 400, 18))
    s.add(f'<path d="{posts} M266 225 H400 M266 229.5 H400" stroke="#4D5A6E" stroke-width="1.1" fill="none" opacity="0.78"/>')
    # Lampu promenade hangat.
    s.add('<rect x="364" y="200" width="2.4" height="34" fill="#3C4859"/>')
    s.add(f'<circle cx="365.2" cy="198" r="14" fill="{s.rad([(0, "#FFE9A8", 0.75), (1, "#FFE9A8", 0)])}"/>')
    s.add('<circle cx="365.2" cy="198" r="3.4" fill="#FFF7D6"/>')

    sc.vignette(s, 0.1)
    return s

