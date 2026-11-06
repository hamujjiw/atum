"""Latar jalan-jalan di Fukuoka untuk layar tiba: python3 tools/scene-generator/walk.py <keluaran>

Tiga latar berukuran 400 x 616 (plaza, yatai, momochi), masing-masing dengan lapisan depan (-fg) berisi
bagian perabot yang harus menutupi kaki kucing penghuni: meja kafe, konter yatai, dan tembok pantai.
Memakai alat bantu scenes.py: cahaya dari kanan atas, bayangan jatuh ke kiri bawah.
"""
import math
import random
import sys
import tempfile
from pathlib import Path

OUT = Path(sys.argv[1])
OUT.mkdir(parents=True, exist_ok=True)

_argv = sys.argv
sys.argv = ['scenes', tempfile.mkdtemp()]
sys.path.insert(0, str(Path(__file__).parent))
import scenes as sc  # noqa: E402

sys.argv = _argv
Scene, f = sc.Scene, sc.f
PW, PH = 400, 616


def finish(scene):
    return scene.svg().replace(f'viewBox="0 0 {sc.W} {sc.H}" preserveAspectRatio="xMidYMax slice"', f'viewBox="0 0 {PW} {PH}"')


def window_grid(s, x, y, w, h, cols, rows, lit=0.25, seed=1, glass=('#DDEBF7', '#9DB9D6'), warm='#FFE9A8'):
    rnd = random.Random(seed)
    cw, ch = w / cols, h / rows
    out = []
    for r in range(rows):
        for c in range(cols):
            on = rnd.random() < lit
            fill = warm if on else glass[0] if (r + c) % 3 else glass[1]
            out.append(f'<rect x="{f(x + c * cw + cw * 0.16)}" y="{f(y + r * ch + ch * 0.18)}" width="{f(cw * 0.68)}" height="{f(ch * 0.58)}" rx="1" fill="{fill}" opacity="{0.95 if on else 0.82}"/>')
    s.add(''.join(out))


def skyline(s, y_base, seed, color, hmin, hmax, wmin=10, wmax=24, lit=None):
    rnd = random.Random(seed)
    x = -6
    parts = []
    while x < PW + 6:
        w = rnd.uniform(wmin, wmax)
        h = rnd.uniform(hmin, hmax)
        parts.append(f'<rect x="{f(x)}" y="{f(y_base - h)}" width="{f(w)}" height="{f(h + 2)}" fill="{color}"/>')
        if lit:
            for wy in range(int(y_base - h + 6), int(y_base - 4), 9):
                for wx in range(int(x + 3), int(x + w - 4), 7):
                    if rnd.random() < 0.34:
                        parts.append(f'<rect x="{wx}" y="{wy}" width="3" height="4" fill="{lit}" opacity="{rnd.uniform(.5, .95):.2f}"/>')
        x += w + rnd.uniform(0, 3)
    s.add(''.join(parts))


def ground(s, y0, top, bottom, step=62, vp=(200, 250), seam='#2B3443', opacity=0.10, rows=7):
    """Lantai berubin dengan perspektif, mulai y0 sampai dasar gambar."""
    s.add(f'<rect x="0" y="{y0}" width="{PW}" height="{PH - y0}" fill="{s.lin([(0, top), (1, bottom)])}"/>')
    vx, vy = vp
    t = (PH - vy) / (y0 - vy)
    lines = [f'M{f(vx + (x - vx))} {y0}L{f(vx + (x - vx) * t)} {PH}' for x in range(-900, 1300, step)]
    for k in range(1, rows + 1):
        y = y0 + (PH - y0) * (k / rows) ** 1.8
        lines.append(f'M0 {f(y)}H{PW}')
    s.add(f'<path d="{"".join(lines)}" stroke="{seam}" stroke-opacity="{opacity}" stroke-width="1.3" fill="none"/>')


GREEN = (('#6FB463', '#3F8A4E', '#24603A'), ['#24603A', '#2F7344', '#3F8A4E', '#55A35A', '#72BC68', '#9BD486'])
SAKURA = (('#FFE3EC', '#F7B9CC', '#DE8FA9'), ['#D98AA4', '#E9A2B9', '#F4B8CB', '#F9CAD8', '#FCDCE6', '#FFF0F5'])
MOMIJI = (('#F08A4B', '#D9472F', '#9E2A24'), ['#9E2A24', '#B8352A', '#D9472F', '#E8653A', '#F28B48', '#F9B262'])


def leaf_ball(s, cx, cy, rx, ry, seed, palette=GREEN):
    """Tajuk bulat yang rapi: siluet tetap, bintik daun tersebar merata, terang di kanan atas, gelap di kiri bawah."""
    rnd = random.Random(seed)
    (light, mid, dark), shades = palette
    s.add(f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(rx)}" ry="{f(ry)}" '
          f'fill="{s.rad([(0, light), (0.55, mid), (1, dark)], 0.66, 0.3, 0.85)}"/>')
    r_leaf = (rx + ry) / 2 * 0.13
    # Kisi berselang supaya sebarannya rata, digeser acak sedikit agar tidak terlihat seperti pola.
    step = r_leaf * 1.15
    dots = []
    row = 0
    y = cy - ry
    while y <= cy + ry:
        x = cx - rx + (step / 2 if row % 2 else 0)
        while x <= cx + rx:
            px, py = x + rnd.uniform(-0.3, 0.3) * step, y + rnd.uniform(-0.3, 0.3) * step
            d = ((px - cx) / rx) ** 2 + ((py - cy) / ry) ** 2
            if d <= 0.8:
                lit = ((px - cx) / rx * 0.6 - (py - cy) / ry * 0.8 + 1) / 2 - d * 0.18
                i = max(0, min(len(shades) - 1, int(lit * len(shades) + rnd.uniform(-0.7, 0.7))))
                dots.append((i, px, py, r_leaf * rnd.uniform(0.85, 1.1)))
            x += step
        y += step * 0.87
        row += 1
    s.add(''.join(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="{shades[i]}"/>' for i, x, y, r in sorted(dots)))
    # Bayangan lembut di sisi kiri bawah supaya tajuk terasa bulat.
    s.add(f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(rx)}" ry="{f(ry)}" '
          f'fill="{s.rad([(0.55, "#0f2a1a", 0), (1, "#0f2a1a", 0.28)], 0.62, 0.32, 0.8)}"/>')


def tree(s, x, base, scale=1.0, seed=1):
    k = scale
    s.shadow(x - 10 * k, base, 26 * k, 5 * k, 0.28, 3)
    s.add(f'<path d="M{f(x - 4 * k)} {f(base)} L{f(x - 3 * k)} {f(base - 46 * k)} H{f(x + 3 * k)} L{f(x + 4 * k)} {f(base)}Z" fill="{s.lin([(0, "#8A6240"), (1, "#5C3F28")], 0, 0, 1, 0)}"/>')
    leaf_ball(s, x, base - 64 * k, 30 * k, 28 * k, seed)


def stall(s, x, y, w, h, scale_noren=1.0, tone=('#E2584B', '#B63A30')):
    """Warung yatai: badan kayu, tiang, atap, tirai noren, dan cahaya dari dalam."""
    s.shadow(x + w * 0.46, y + h + 3, w * 0.62, 7, 0.34, 4)
    wood = s.lin([(0, '#B7834F'), (1, '#7A4F2B')], 0, 0, 1, 0)
    s.add(f'<rect x="{x}" y="{y + h * 0.42}" width="{w}" height="{h * 0.58}" fill="{wood}"/>')
    s.add(f'<path d="M{x} {y + h * 0.66}H{x + w}" stroke="#4A2D17" stroke-width="1.2" opacity="0.5"/>')
    s.add(''.join(f'<path d="M{f(x + w * i / 4)} {f(y + h * 0.42)}V{f(y + h)}" stroke="#4A2D17" stroke-width="1" opacity="0.35"/>' for i in range(1, 4)))
    s.add(f'<rect x="{x - 3}" y="{y}" width="5" height="{h}" fill="#4A2D17"/><rect x="{x + w - 2}" y="{y}" width="5" height="{h}" fill="#4A2D17"/>')
    roof = s.lin([(0, '#5F7396'), (1, '#33425F')])
    s.add(f'<path d="M{x - 12} {y + 6} L{x + 4} {y - 12} H{x + w - 4} L{x + w + 12} {y + 6}Z" fill="{roof}"/>')
    s.add(f'<path d="M{x - 12} {y + 6} H{x + w + 12}" stroke="#1F2A44" stroke-width="2.4"/>')
    n = max(3, int(w // 26))
    nw = w / n
    red = s.lin([(0, tone[0]), (1, tone[1])])
    for i in range(n):
        nx = x + i * nw
        s.add(f'<path d="M{f(nx + 1)} {y + 6} h{f(nw - 2)} v{f(20 * scale_noren)} l{f(-nw * 0.18)} {f(-4 * scale_noren)} l{f(-nw * 0.17)} {f(4 * scale_noren)} l{f(-nw * 0.17)} {f(-4 * scale_noren)} l{f(-nw * 0.17)} {f(4 * scale_noren)} l{f(-nw * 0.17)} {f(-4 * scale_noren)} l{f(-nw * 0.14)} {f(4 * scale_noren)}Z" fill="{red}"/>')
        s.add(f'<circle cx="{f(nx + nw / 2)}" cy="{f(y + 15)}" r="{f(4.4 * scale_noren)}" fill="#FFFFFF" opacity="0.92"/>')
    # Cahaya dari dalam warung.
    s.add(f'<rect x="{x + 2}" y="{y + 28}" width="{w - 4}" height="{h * 0.14}" fill="#FFD98A" opacity="0.5" filter="{s.blur(3)}"/>')



def lantern(s, lx, ly):
    """Lampion merah dengan cahaya hangat, tergantung dari pengait di atasnya."""
    s.add(f'<circle cx="{lx}" cy="{ly}" r="30" fill="{s.rad([(0, "#FFB868", 0.7), (1, "#FFB868", 0)])}"/>')
    s.add(f'<path d="M{lx} {ly - 20}V{ly - 14}" stroke="#2B2036" stroke-width="1.6"/>')
    s.add(f'<ellipse cx="{lx}" cy="{ly}" rx="11" ry="15" fill="{s.lin([(0, "#F7715A"), (1, "#C9362A")], 0, 0, 1, 0)}"/>')
    s.add(f'<path d="M{lx - 10} {ly - 7}h20 M{lx - 11} {ly + 1}h22 M{lx - 10} {ly + 9}h20" stroke="#7E1E15" stroke-width="1" opacity="0.7"/>')
    s.add(f'<rect x="{lx - 5}" y="{ly + 14}" width="10" height="4" fill="#2B2036"/>')


def fukuoka_tower(s, tx, base, top, k=1.0):
    """Menara Fukuoka: prisma segitiga bercermin yang meruncing, pita kaca, geladak pengamat, antena merah."""
    h = base - top
    apex = top + h * 0.2
    s.shadow(tx - 40 * k, base + 2, 70 * k, 7 * k, 0.28, 4)
    left = s.lin([(0, '#6F9BC4'), (1, '#A8C8E2')])
    right = s.lin([(0, '#E9F2FA'), (1, '#C6DEEE')])
    s.add(f'<path d="M{f(tx - 44 * k)} {f(base)} L{f(tx - 9 * k)} {f(apex)} L{f(tx)} {f(apex - 6 * k)} L{f(tx)} {f(base)}Z" fill="{left}"/>')
    s.add(f'<path d="M{f(tx + 44 * k)} {f(base)} L{f(tx + 9 * k)} {f(apex)} L{f(tx)} {f(apex - 6 * k)} L{f(tx)} {f(base)}Z" fill="{right}"/>')
    for i in range(1, 22):
        y = apex + i * (base - apex) / 22
        wl = 9 * k + (y - apex) * 0.1 * k
        s.add(f'<path d="M{f(tx - wl)} {f(y)}H{f(tx + wl)}" stroke="#FFFFFF" stroke-opacity="0.34" stroke-width="{f(1.2 * k)}"/>')
    s.add(f'<path d="M{f(tx - 7 * k)} {f(apex + 10 * k)} L{f(tx - 24 * k)} {f(apex + h * 0.5)}" stroke="#FFFFFF" stroke-opacity="0.5" stroke-width="{f(3 * k)}" fill="none"/>')
    s.add(f'<path d="M{f(tx + 12 * k)} {f(apex + 16 * k)} L{f(tx + 34 * k)} {f(base - 14 * k)}" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="{f(2 * k)}" fill="none"/>')
    s.add(f'<path d="M{f(tx)} {f(apex - 6 * k)} L{f(tx)} {f(top + 14 * k)}" stroke="#8D98A6" stroke-width="{f(4.4 * k)}"/>')
    s.add(f'<path d="M{f(tx)} {f(top + 14 * k)} L{f(tx)} {f(top)}" stroke="#C0463A" stroke-width="{f(3 * k)}"/><circle cx="{f(tx)}" cy="{f(top - 1)}" r="{f(3.2 * k)}" fill="#E8564A"/>')
    gy = apex - 26 * k
    s.add(f'<path d="M{f(tx - 17 * k)} {f(gy + 20 * k)} L{f(tx - 11 * k)} {f(gy)} H{f(tx + 11 * k)} L{f(tx + 17 * k)} {f(gy + 20 * k)} L{f(tx + 11 * k)} {f(gy + 30 * k)} H{f(tx - 11 * k)}Z" fill="{s.lin([(0, "#F1F5F9"), (1, "#9FB2C6")])}"/>')
    s.add(f'<path d="M{f(tx - 13 * k)} {f(gy + 14 * k)} H{f(tx + 13 * k)}" stroke="#4A5B70" stroke-width="{f(6 * k)}"/>')


# ---------- Plaza depan stasiun: gedung kaca, jam besar, kafe terbuka ----------
def plaza():
    s = Scene('plaza')
    fgs = Scene('plaza-fg')
    s.add(f'<rect width="{PW}" height="{PH}" fill="{sc.sky(s, "#72B5E6", "#EAF5FB")}"/>')
    s.add(f'<circle cx="330" cy="70" r="120" fill="{s.rad([(0, "#FFF7D6", 0.85), (1, "#FFF7D6", 0)])}"/>')
    sc.cloud(s, 90, 56, 84)
    sc.cloud(s, 300, 30, 56)
    sc.cloud(s, 372, 104, 40)
    skyline(s, 214, 5, '#C5D6E8', 40, 90, 14, 28)
    skyline(s, 224, 9, '#AFC5DE', 24, 60, 12, 24)
    # Gedung stasiun: badan putih-krem dengan dinding kaca biru, balok atas, dan menara jam.
    bx0, bx1, by0, by1 = -8, 410, 118, 296
    stone = s.lin([(0, '#F4EFE4'), (1, '#D8D0C0')])
    s.add(f'<rect x="{bx0}" y="{by0}" width="{bx1 - bx0}" height="{by1 - by0}" fill="{stone}"/>')
    s.add(f'<rect x="{bx0}" y="{by0}" width="{bx1 - bx0}" height="9" fill="#BFB8A8"/>')
    s.add(f'<rect x="{bx0}" y="{by0 + 9}" width="{bx1 - bx0}" height="5" fill="#000" opacity="0.08"/>')
    # Dinding kaca utama dengan kisi dan pantulan langit.
    gx0, gx1, gy0, gy1 = 14, 386, 142, 270
    s.add(f'<rect x="{gx0}" y="{gy0}" width="{gx1 - gx0}" height="{gy1 - gy0}" fill="{s.lin([(0, "#9CCBEF"), (0.55, "#5E97C9"), (1, "#3E6E9E")])}"/>')
    s.add(f'<path d="M{gx0} {gy1}L{gx0 + 120} {gy0}H{gx0 + 160}L{gx0 + 40} {gy1}Z" fill="#FFFFFF" opacity="0.22"/>')
    s.add(f'<path d="M{gx0 + 150} {gy1}L{gx0 + 270} {gy0}H{gx0 + 290}L{gx0 + 170} {gy1}Z" fill="#FFFFFF" opacity="0.14"/>')
    mull = []
    for i in range(0, 13):
        x = gx0 + i * (gx1 - gx0) / 12
        mull.append(f'<rect x="{f(x - 1.4)}" y="{gy0}" width="2.8" height="{gy1 - gy0}" fill="#F2F5F8"/>')
    for j in range(0, 5):
        y = gy0 + j * (gy1 - gy0) / 4
        mull.append(f'<rect x="{gx0}" y="{f(y - 1.4)}" width="{gx1 - gx0}" height="2.8" fill="#F2F5F8"/>')
    s.add(''.join(mull))
    # Lantai di balik kaca: lampu hangat dan siluet orang.
    rnd = random.Random(12)
    s.add(''.join(f'<rect x="{f(rnd.uniform(gx0 + 10, gx1 - 22))}" y="{f(rnd.uniform(gy0 + 96, gy1 - 10))}" width="4" height="{f(rnd.uniform(9, 14))}" rx="2" fill="#243347" opacity="0.55"/>' for _ in range(16)))
    s.add(f'<rect x="{gx0}" y="{gy1 - 12}" width="{gx1 - gx0}" height="12" fill="#FFE8B0" opacity="0.28"/>')
    # Papan nama di atap: panel putih dengan huruf Jepang dan Romaji.
    s.add(f'<rect x="118" y="{by0 - 34}" width="164" height="34" rx="3" fill="#FFFFFF"/><rect x="118" y="{by0 - 34}" width="164" height="34" rx="3" fill="none" stroke="#2F4C8A" stroke-width="2"/>')
    s.add(f'<text x="200" y="{by0 - 12}" text-anchor="middle" font-family="\'Noto Sans JP\',\'Hiragino Sans\',\'Yu Gothic\',\'Meiryo\',sans-serif" font-weight="900" font-size="22" fill="#1F2D52" letter-spacing="4">博多駅</text>')
    s.add(f'<rect x="130" y="{by0 - 4}" width="140" height="4" fill="#2F4C8A"/>')
    # Menara jam di kiri.
    s.add(f'<rect x="34" y="62" width="64" height="{by1 - 62}" fill="{s.lin([(0, "#F7F2E8"), (1, "#D5CDBD")], 0, 0, 1, 0)}"/>')
    s.add(f'<rect x="28" y="56" width="76" height="10" fill="#BFB8A8"/>')
    s.add(f'<circle cx="66" cy="102" r="25" fill="#FFFFFF" stroke="#4A4F5C" stroke-width="3"/>')
    s.add(''.join(f'<rect x="65" y="79" width="2" height="5" fill="#4A4F5C" transform="rotate({a} 66 102)"/>' for a in range(0, 360, 30)))
    s.add('<path d="M66 102V88M66 102L77 108" stroke="#2A2E38" stroke-width="2.6" stroke-linecap="round"/><circle cx="66" cy="102" r="2.4" fill="#C0463A"/>')
    # Kanopi pintu masuk dan tiang.
    s.add(f'<rect x="-6" y="270" width="{PW + 12}" height="14" fill="{s.lin([(0, "#4F5766"), (1, "#323946")])}"/>')
    s.add(f'<rect x="-6" y="284" width="{PW + 12}" height="30" fill="{s.lin([(0, "#1d2433", 0.32), (1, "#1d2433", 0)])}"/>')
    for x in (24, 130, 270, 376):
        s.add(f'<rect x="{x - 4}" y="284" width="8" height="26" fill="#6B7585"/>')
    # Lantai plaza berubin batu dengan jalur pejalan kaki.
    ground(s, 310, '#E3DCCB', '#BDB4A0', 64, (200, 240), '#4A4030', 0.14, 8)
    s.add(f'<rect x="0" y="310" width="{PW}" height="6" fill="#000" opacity="0.1"/>')
    sc.ambient(s, 310, 16, 0.2)
    # Pohon bonsai di pot besar, kiri dan jauh di kanan.
    for x, base, k, seed in ((52, 350, 0.86, 3), (348, 350, 0.86, 8)):
        s.shadow(x - 8, base + 2, 30 * k, 6 * k, 0.28, 3)
        s.add(f'<path d="M{f(x - 22 * k)} {f(base - 26 * k)}h{f(44 * k)}l{f(-5 * k)} {f(28 * k)}h{f(-34 * k)}Z" fill="{s.lin([(0, "#C9B79A"), (1, "#9C8A6E")], 0, 0, 1, 0)}"/>')
        tree(s, x, base - 26 * k, k * 0.9, seed)
    # Payung kafe dan kursi di kanan: tempat Miko duduk.
    px, py = 300, 400
    s.shadow(px - 6, 470, 64, 10, 0.28, 4)
    s.add(f'<rect x="{px - 2}" y="{py}" width="4" height="72" fill="#7A6A58"/>')
    apex = (px, py - 40)
    dome = f'M{px - 62} {py + 4} Q{px - 54} {py - 28} {px} {py - 40} Q{px + 54} {py - 28} {px + 62} {py + 4} Q{px + 31} {py - 4} {px} {py + 4} Q{px - 31} {py - 4} {px - 62} {py + 4}Z'
    s.defs.append(f'<clipPath id="payung"><path d="{dome}"/></clipPath>')
    panels = []
    for i in range(8):
        x0 = px - 66 + i * 16.5
        panels.append(f'<path d="M{apex[0]} {apex[1]}L{f(x0)} {py + 8}L{f(x0 + 16.5)} {py + 8}Z" fill="{"#E4503F" if i % 2 == 0 else "#FFFFFF"}"/>')
    s.add(f'<g clip-path="url(#payung)">{"".join(panels)}<rect x="{px - 70}" y="{py - 44}" width="140" height="52" fill="{s.lin([(0, "#1d2433", 0.0), (1, "#1d2433", 0.1)], 1, 0, 0, 0.4)}"/><ellipse cx="{px + 22}" cy="{py - 22}" rx="22" ry="8" fill="#FFFFFF" opacity="0.2" filter="{s.blur(2)}"/></g>')
    s.add(f'<path d="{dome}" fill="none" stroke="#8E2A1D" stroke-width="1.3" stroke-linejoin="round" opacity="0.65"/>')
    s.add(f'<rect x="{px - 1.6}" y="{py - 47}" width="3.2" height="8" rx="1.6" fill="#7A6A58"/><circle cx="{px}" cy="{py - 48}" r="2.6" fill="#B8A98F"/>')
    # Sandaran kursi di belakang Miko.
    s.add(f'<rect x="{px - 86}" y="438" width="88" height="38" rx="10" fill="{s.lin([(0, "#6C7889"), (1, "#4C586A")])}"/>')
    s.add(f'<rect x="{px - 80}" y="444" width="76" height="6" rx="3" fill="#FFFFFF" opacity="0.18"/>')
    # Lapisan depan: meja bundar kafe dan kursi.
    t = fgs
    t.shadow(px - 12, 506, 62, 9, 0.3, 4)
    t.add(f'<rect x="{px - 3}" y="486" width="6" height="22" fill="#4C586A"/>')
    t.add(f'<ellipse cx="{px}" cy="486" rx="64" ry="12" fill="{t.lin([(0, "#F2E6D0"), (1, "#D5C3A2")])}"/>')
    t.add(f'<ellipse cx="{px}" cy="484" rx="64" ry="11" fill="#FBF4E6"/>')
    t.add(f'<ellipse cx="{px - 18}" cy="483" rx="14" ry="3.4" fill="#FFFFFF"/><path d="M{px - 18} 479 q-3 -7 0 -11 M{px - 13} 479 q3 -7 0 -11" stroke="#FFFFFF" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.85"/>')
    t.add(f'<rect x="{px - 34}" y="478" width="16" height="9" rx="4" fill="#B5683B"/><ellipse cx="{px - 26}" cy="478.5" rx="7.6" ry="2" fill="#6B3E22"/>')
    t.add(f'<ellipse cx="{px + 30}" cy="484" rx="9" ry="2.6" fill="#D9C9A8"/>')
    sc.vignette(s, 0.1)
    return s, fgs


# ---------- Jalan yatai di senja: deretan warung, lampion merah, sungai ----------
def yatai():
    s = Scene('yatai')
    fgs = Scene('yatai-fg')
    s.add(f'<rect width="{PW}" height="{PH}" fill="{sc.sky(s, "#33407A", "#F2A66B", 0.5)}"/>')
    s.add(f'<rect y="0" width="{PW}" height="{PH}" fill="{s.lin([(0, "#2B356E"), (0.28, "#59487F"), (0.46, "#D98468"), (0.56, "#F6B67A"), (1, "#F6B67A")])}"/>')
    s.add(f'<circle cx="86" cy="262" r="140" fill="{s.rad([(0, "#FFD9A0", 0.7), (1, "#FFD9A0", 0)])}"/>')
    rnd = random.Random(4)
    s.add(''.join(f'<circle cx="{f(rnd.uniform(0, PW))}" cy="{f(rnd.uniform(6, 120))}" r="{f(rnd.uniform(0.6, 1.4))}" fill="#FFFFFF" opacity="{rnd.uniform(.3, .8):.2f}"/>' for _ in range(34)))
    s.add(f'<rect x="0" y="130" width="{PW}" height="110" fill="#F9C58E" opacity="0.12"/>')
    skyline(s, 262, 11, '#4A4577', 34, 90, 16, 30, lit='#FFD98A')
    skyline(s, 270, 17, '#363060', 18, 50, 12, 24, lit='#FFD98A')
    # Sungai dengan pantulan lampu.
    s.add(f'<rect x="0" y="262" width="{PW}" height="74" fill="{s.lin([(0, "#6B6A9E"), (1, "#2D3A6B")])}"/>')
    glints = []
    for i in range(46):
        x = rnd.uniform(0, PW)
        y = 266 + rnd.uniform(0, 66)
        w = rnd.uniform(6, 24)
        c = rnd.choice(['#FFD98A', '#F6A96E', '#FFFFFF', '#E96A55'])
        glints.append(f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="1.6" rx="0.8" fill="{c}" opacity="{rnd.uniform(.25, .7):.2f}"/>')
    s.add(''.join(glints))
    # Tepi sungai: pagar dan jembatan kecil di kiri.
    s.add(f'<rect x="0" y="334" width="{PW}" height="12" fill="{s.lin([(0, "#77708F"), (1, "#4B4772")])}"/>')
    s.add(f'<rect x="0" y="326" width="{PW}" height="3" fill="#2B2850"/>')
    s.add(''.join(f'<rect x="{x}" y="326" width="3" height="10" fill="#2B2850"/>' for x in range(2, PW, 16)))
    for lx in (40, 140, 252, 352):
        s.add(f'<rect x="{lx - 2}" y="268" width="4" height="62" fill="#2B2850"/><circle cx="{lx}" cy="266" r="26" fill="{s.rad([(0, "#FFD98A", 0.65), (1, "#FFD98A", 0)])}"/><circle cx="{lx}" cy="266" r="4.5" fill="#FFF3C6"/>')
    # Jalan batu hangat memantulkan cahaya lampion.
    ground(s, 346, '#9A7F74', '#5E4C52', 66, (200, 280), '#2A1D26', 0.22, 8)
    s.add(f'<rect x="0" y="346" width="{PW}" height="{PH - 346}" fill="{s.lin([(0, "#F39B5F", 0.28), (0.4, "#F39B5F", 0.1), (1, "#F39B5F", 0)])}"/>')
    # Warung yatai kiri (kecil, jauh) dan warung utama kanan.
    stall(s, 18, 288, 96, 58, 0.8)
    # Lampion gantung bertali menyeberangi jalan.
    s.add('<path d="M-6 236 Q100 258 200 244 T406 238" stroke="#2B2036" stroke-width="1.4" fill="none"/>')
    for i in range(9):
        x = 14 + i * 46
        t = (x + 6) / (PW + 12)
        y = 236 + 22 * math.sin(math.pi * t) * 0.75 + (6 if i % 2 else 0) * 0
        s.add(f'<circle cx="{x}" cy="{f(y + 8)}" r="22" fill="{s.rad([(0, "#FFB868", 0.62), (1, "#FFB868", 0)])}"/>')
        s.add(f'<path d="M{x} {f(y)}V{f(y + 3)}" stroke="#2B2036" stroke-width="1.2"/>')
        s.add(f'<ellipse cx="{x}" cy="{f(y + 10)}" rx="6.4" ry="8.6" fill="{s.lin([(0, "#F7715A"), (1, "#C9362A")], 0, 0, 1, 0)}"/>')
        s.add(f'<path d="M{x - 5.6} {f(y + 6)}h11.2 M{x - 6} {f(y + 11)}h12 M{x - 5.6} {f(y + 16)}h11.2" stroke="#7E1E15" stroke-width="0.8" opacity="0.7"/>')
        s.add(f'<rect x="{x - 3}" y="{f(y + 18)}" width="6" height="2.4" fill="#2B2036"/>')
    # Warung utama kanan: besar, dengan panci kuah dan uap.
    sx, sy, sw, sh = 168, 308, 226, 122
    stall(s, sx, sy, sw, sh, 1.0)
    for lx, ly in ((sx - 18, sy + 26), (sx + sw + 20, sy + 26)):
        lantern(s, lx, ly)
    # Panci kuah di belakang konter, uap mengepul.
    s.add(f'<ellipse cx="{sx + 46}" cy="{sy + 86}" rx="30" ry="8" fill="#6C7686"/><rect x="{sx + 16}" y="{sy + 86}" width="60" height="26" fill="{s.lin([(0, "#9AA5B3"), (1, "#5C6675")], 0, 0, 1, 0)}"/><ellipse cx="{sx + 46}" cy="{sy + 86}" rx="27" ry="6.4" fill="#F1D8A2"/>')
    s.add(f'<path d="M{sx + 38} {sy + 78} q-8 -14 0 -26 q8 -12 0 -24 M{sx + 54} {sy + 78} q8 -14 0 -26 q-8 -12 0 -24" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.4" filter="{s.blur(2)}"/>')
    # Lapisan depan: konter kayu, mangkuk ramen, dan bangku bulat.
    t = fgs
    cy = sy + sh - 10
    t.shadow(sx + sw * 0.46, cy + 38, sw * 0.62, 9, 0.34, 4)
    t.add(f'<rect x="{sx - 10}" y="{cy - 6}" width="{sw + 20}" height="9" rx="3" fill="{t.lin([(0, "#E5B67A"), (1, "#C28D52")])}"/>')
    t.add(f'<rect x="{sx - 6}" y="{cy + 3}" width="{sw + 12}" height="30" fill="{t.lin([(0, "#A8743F"), (1, "#6E4724")])}"/>')
    t.add(''.join(f'<path d="M{f(sx - 6 + (sw + 12) * i / 5)} {cy + 3}V{cy + 33}" stroke="#3E2511" stroke-width="1" opacity="0.4"/>' for i in range(1, 5)))
    t.add(f'<rect x="{sx - 6}" y="{cy + 3}" width="{sw + 12}" height="6" fill="#000" opacity="0.18"/>')
    for bx, c in ((sx + 40, '#FFFFFF'), (sx + 186, '#FFFFFF')):
        t.add(f'<ellipse cx="{bx}" cy="{cy - 1}" rx="16" ry="2.6" fill="#3E2511" opacity="0.38"/><g transform="translate(0 -7)">')
        t.add(f'<ellipse cx="{bx}" cy="{cy - 6}" rx="17" ry="4" fill="#F3E3C3"/><path d="M{bx - 17} {cy - 8} h34 q-3 14 -17 14 q-14 0 -17 -14Z" fill="{c}" stroke="#C9362A" stroke-width="1.8"/><ellipse cx="{bx}" cy="{cy - 8}" rx="15.4" ry="3.2" fill="#F1C979"/><path d="M{bx - 12} {cy - 8} q6 -6 12 0 q6 -6 12 0" stroke="#FFFFFF" stroke-width="1.4" fill="none"/>')
        t.add(f'<path d="M{bx - 6} {cy - 12} q-3 -7 0 -12 M{bx + 4} {cy - 12} q3 -7 0 -12" stroke="#FFFFFF" stroke-width="1.8" fill="none" stroke-linecap="round" opacity="0.7"/>')
        t.add('</g>')

    # Bangku bulat merah di depan konter (di belakang jalur jalan kucing).
    for bx in (sx + 24, sx + 118, sx + 204):
        t.add(f'<ellipse cx="{bx - 4}" cy="{cy + 62}" rx="16" ry="4" fill="#000" opacity="0.28"/>')
        t.add(f'<rect x="{bx - 2.4}" y="{cy + 44}" width="4.8" height="18" fill="#4A2D17"/>')
        t.add(f'<ellipse cx="{bx}" cy="{cy + 44}" rx="15" ry="5" fill="{t.lin([(0, "#E9675A"), (1, "#B83A2E")])}"/><ellipse cx="{bx}" cy="{cy + 42}" rx="14" ry="4.4" fill="#F0867A"/>')
    return s, fgs


# ---------- Teluk Momochi: Menara Fukuoka di tepi pantai, senja keemasan ----------
def momochi():
    s = Scene('momochi')
    fgs = Scene('momochi-fg')
    s.add(f'<rect width="{PW}" height="{PH}" fill="{s.lin([(0, "#6FA9E0"), (0.3, "#B9CFEA"), (0.44, "#FBD9B2"), (0.5, "#FDE7C4"), (1, "#FDE7C4")])}"/>')
    s.add(f'<circle cx="318" cy="238" r="170" fill="{s.rad([(0, "#FFF3C9", 0.95), (0.3, "#FFE3A8", 0.5), (1, "#FFE3A8", 0)])}"/>')
    s.add('<circle cx="318" cy="238" r="20" fill="#FFFBEA"/>')
    sc.cloud(s, 86, 70, 96)
    sc.cloud(s, 250, 42, 60)
    sc.cloud(s, 360, 130, 70)
    s.add(f'<ellipse cx="190" cy="196" rx="150" ry="9" fill="#FFFFFF" opacity="0.5" filter="{s.blur(4)}"/>')
    # Laut dengan kilau matahari dan perahu layar.
    horizon = 262
    s.add(f'<rect x="0" y="{horizon}" width="{PW}" height="74" fill="{s.lin([(0, "#A9D0E8"), (0.5, "#5FA2CE"), (1, "#3A7DB6")])}"/>')
    rnd = random.Random(8)
    s.add(''.join(f'<path d="M{f(rnd.uniform(0, PW))} {f(horizon + 4 + rnd.uniform(0, 66))}q5 -2.4 10 0t10 0" stroke="#FFFFFF" stroke-opacity="{rnd.uniform(.25, .55):.2f}" stroke-width="1.2" fill="none"/>' for _ in range(34)))
    s.add(''.join(f'<rect x="{f(318 - (4 + k * 3.4) + rnd.uniform(-8, 8))}" y="{f(horizon + 3 + k * 4)}" width="{f(8 + k * 6.8)}" height="1.8" rx="0.9" fill="#FFF7D6" opacity="{0.9 - k * 0.04:.2f}"/>' for k in range(16)))
    skyline(s, horizon + 2, 3, '#B8C9DD', 10, 30, 12, 22)
    for sx, sy, k in ((72, 288, 1.0), (178, 300, 0.7), (350, 282, 0.8)):
        s.add(f'<path d="M{sx} {f(sy - 26 * k)} L{f(sx + 16 * k)} {f(sy - 2 * k)} H{sx}Z" fill="#FFFFFF"/><path d="M{f(sx - 2)} {f(sy - 20 * k)} L{f(sx - 13 * k)} {f(sy - 2 * k)} H{f(sx - 2)}Z" fill="#F3F6FA"/><path d="M{f(sx - 15 * k)} {sy} H{f(sx + 17 * k)} L{f(sx + 12 * k)} {f(sy + 5 * k)} H{f(sx - 10 * k)}Z" fill="#C0463A"/>')
    # Pantai berpasir dan buih ombak.
    s.add(f'<path d="M0 334 Q100 326 200 332 T400 330 V372 H0Z" fill="{s.lin([(0, "#F6EBD2"), (1, "#DCCCA6")])}"/>')
    s.add('<path d="M0 334 Q100 326 200 332 T400 330" stroke="#FFFFFF" stroke-width="3" fill="none" opacity="0.8"/>')
    # Menara Fukuoka besar di kiri-tengah.
    fukuoka_tower(s, 128, 372, 36)
    # Pinus pantai dan semak di kedua sisi.
    for x, b, k, seed in ((26, 370, 0.76, 2), (68, 370, 0.7, 11), (334, 370, 0.76, 5), (376, 370, 0.7, 9)):
        tree(s, x, b, k, seed)
    # Promenade berubin dengan jalur kayu, pagar rendah di kanan.
    ground(s, 372, '#E5DCC6', '#BFB296', 62, (200, 262), '#4A3F2A', 0.13, 8)
    s.add(f'<rect x="0" y="372" width="{PW}" height="5" fill="#000" opacity="0.09"/>')
    sc.ambient(s, 372, 14, 0.16)
    # Tembok pantai rendah tempat Mochi duduk (belakang) dan lampu taman.
    wx, wy = 252, 462
    s.shadow(wx + 54, wy + 6, 110, 9, 0.3, 4)
    s.add(f'<rect x="{wx - 6}" y="{wy - 26}" width="156" height="24" rx="4" fill="{s.lin([(0, "#D9D2C3"), (1, "#A9A090")])}"/>')
    s.add(f'<rect x="{wx - 8}" y="{wy - 32}" width="160" height="8" rx="3" fill="{s.lin([(0, "#F1EBDD"), (1, "#CFC6B2")])}"/>')
    s.add(f'<rect x="170" y="268" width="4" height="108" fill="#4A5361"/>')
    s.add(f'<circle cx="172" cy="266" r="22" fill="{s.rad([(0, "#FFF0B8", 0.6), (1, "#FFF0B8", 0)])}"/><circle cx="172" cy="266" r="5" fill="#FFF8DC"/>')
    # Lapisan depan: bagian depan tembok pantai menutupi kaki Mochi.
    t = fgs
    t.add(f'<rect x="{wx - 8}" y="{wy - 24}" width="160" height="40" rx="3" fill="{t.lin([(0, "#CFC7B6"), (1, "#9C9382")])}"/>')
    t.add(''.join(f'<path d="M{f(wx - 8 + 160 * i / 4)} {wy - 24}V{wy + 16}" stroke="#7E7664" stroke-width="1" opacity="0.5"/>' for i in range(1, 4)))
    t.add(f'<rect x="{wx - 8}" y="{wy - 24}" width="160" height="5" fill="#FFFFFF" opacity="0.22"/>')
    t.add(f'<rect x="{wx - 8}" y="{wy + 10}" width="160" height="6" fill="#000" opacity="0.16"/>')
    sc.vignette(s, 0.1)
    return s, fgs


# ---------- Kartu kota (400 x 260): kartu pilih kota dan layar tiba kota berikutnya ----------
CW, CH = sc.W, sc.H


def card_ground(s, y0, top, bottom, seam='#4A3F2A', opacity=0.12):
    """Lantai promenade berubin untuk kartu kota, berperspektif ke tengah."""
    s.add(f'<rect x="0" y="{y0}" width="{CW}" height="{CH - y0}" fill="{s.lin([(0, top), (1, bottom)])}"/>')
    vx, vy = 200, y0 - 60
    t = (CH - vy) / (y0 - vy)
    lines = [f'M{f(x)} {y0}L{f(vx + (x - vx) * t)} {CH}' for x in range(-300, 701, 40)]
    lines += [f'M0 {f(y0 + (CH - y0) * (k / 5) ** 1.6)}H{CW}' for k in range(1, 5)]
    s.add(f'<path d="{"".join(lines)}" stroke="{seam}" stroke-opacity="{opacity}" stroke-width="1" fill="none"/>')


def kartu_fukuoka():
    """Teluk Momochi saat senja: Menara Fukuoka, laut, dan warung yatai yang mulai menyala."""
    s = Scene('fukuoka')
    s.add(f'<rect width="{CW}" height="{CH}" fill="{s.lin([(0, "#6FA9E0"), (0.36, "#B9CFEA"), (0.54, "#FBD9B2"), (1, "#FDE7C4")])}"/>')
    s.add(f'<circle cx="300" cy="132" r="118" fill="{s.rad([(0, "#FFF3C9", 0.95), (0.3, "#FFE3A8", 0.5), (1, "#FFE3A8", 0)])}"/>')
    s.add('<circle cx="300" cy="132" r="13" fill="#FFFBEA"/>')
    sc.cloud(s, 56, 30, 70)
    sc.cloud(s, 226, 20, 46)
    horizon = 146
    s.add(f'<rect x="0" y="{horizon}" width="{CW}" height="46" fill="{s.lin([(0, "#A9D0E8"), (0.5, "#5FA2CE"), (1, "#3A7DB6")])}"/>')
    rnd = random.Random(8)
    s.add(''.join(f'<path d="M{f(rnd.uniform(0, CW))} {f(horizon + 4 + rnd.uniform(0, 38))}q4 -2 8 0t8 0" stroke="#FFFFFF" stroke-opacity="{rnd.uniform(.25, .5):.2f}" stroke-width="1.1" fill="none"/>' for _ in range(26)))
    s.add(''.join(f'<rect x="{f(300 - (3 + k * 2.6) + rnd.uniform(-5, 5))}" y="{f(horizon + 2 + k * 3.2)}" width="{f(6 + k * 5.2)}" height="1.5" rx="0.75" fill="#FFF7D6" opacity="{0.9 - k * 0.06:.2f}"/>' for k in range(12)))
    skyline(s, horizon + 2, 3, '#B8C9DD', 6, 20, 10, 18)
    for bx, by, k in ((40, 170, 0.62), (196, 164, 0.46)):
        s.add(f'<path d="M{bx} {f(by - 26 * k)} L{f(bx + 16 * k)} {f(by - 2 * k)} H{bx}Z" fill="#FFFFFF"/><path d="M{f(bx - 2)} {f(by - 20 * k)} L{f(bx - 13 * k)} {f(by - 2 * k)} H{f(bx - 2)}Z" fill="#F3F6FA"/><path d="M{f(bx - 15 * k)} {by} H{f(bx + 17 * k)} L{f(bx + 12 * k)} {f(by + 5 * k)} H{f(bx - 10 * k)}Z" fill="#C0463A"/>')
    s.add(f'<path d="M0 190 Q100 185 200 189 T400 187 V206 H0Z" fill="{s.lin([(0, "#F6EBD2"), (1, "#DCCCA6")])}"/>')
    s.add('<path d="M0 190 Q100 185 200 189 T400 187" stroke="#FFFFFF" stroke-width="2.2" fill="none" opacity="0.8"/>')
    fukuoka_tower(s, 104, 206, 12, 0.56)
    for x, k, seed in ((22, 0.5, 2), (176, 0.44, 5)):
        tree(s, x, 206, k, seed)
    card_ground(s, 206, '#E5DCC6', '#BFB296')
    s.add(f'<rect x="0" y="206" width="{CW}" height="4" fill="#000" opacity="0.08"/>')
    # Warung yatai di kanan depan, dengan lampion di ujung atap dan konter berisi mangkuk ramen.
    sx, sy, sw, sh = 252, 150, 132, 70
    stall(s, sx, sy, sw, sh, 0.82)
    lantern(s, sx - 14, sy + 26)
    s.add(f'<ellipse cx="{sx + 34}" cy="{sy + 52}" rx="17" ry="4.6" fill="#6C7686"/><rect x="{sx + 17}" y="{sy + 52}" width="34" height="13" fill="{s.lin([(0, "#9AA5B3"), (1, "#5C6675")], 0, 0, 1, 0)}"/><ellipse cx="{sx + 34}" cy="{sy + 52}" rx="15.4" ry="3.6" fill="#F1D8A2"/>')
    s.add(f'<path d="M{sx + 29} {sy + 47} q-5 -8 0 -15 q5 -7 0 -14 M{sx + 39} {sy + 47} q5 -8 0 -15 q-5 -7 0 -14" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.45" filter="{s.blur(1.4)}"/>')
    cy = sy + sh - 4
    s.shadow(sx + sw * 0.46, cy + 22, sw * 0.6, 6, 0.32, 3)
    s.add(f'<rect x="{sx - 8}" y="{cy - 5}" width="{sw + 16}" height="7" rx="2.4" fill="{s.lin([(0, "#E5B67A"), (1, "#C28D52")])}"/>')
    s.add(f'<rect x="{sx - 5}" y="{cy + 2}" width="{sw + 10}" height="20" fill="{s.lin([(0, "#A8743F"), (1, "#6E4724")])}"/>')
    s.add(''.join(f'<path d="M{f(sx - 5 + (sw + 10) * i / 4)} {cy + 2}V{cy + 22}" stroke="#3E2511" stroke-width="1" opacity="0.4"/>' for i in range(1, 4)))
    s.add(f'<rect x="{sx - 5}" y="{cy + 2}" width="{sw + 10}" height="4" fill="#000" opacity="0.18"/>')
    for bx in (sx + 74, sx + 108):
        s.add(f'<ellipse cx="{bx}" cy="{cy - 3}" rx="10" ry="2.4" fill="#F3E3C3"/><path d="M{bx - 10} {cy - 4} h20 q-2 9 -10 9 q-8 0 -10 -9Z" fill="#FFFFFF" stroke="#C9362A" stroke-width="1.3"/><ellipse cx="{bx}" cy="{cy - 4}" rx="9" ry="2" fill="#F1C979"/>')
    for bx in (sx + 16, sx + 66, sx + 116):
        s.add(f'<ellipse cx="{bx - 3}" cy="{cy + 40}" rx="11" ry="3" fill="#000" opacity="0.26"/>')
        s.add(f'<rect x="{bx - 1.8}" y="{cy + 28}" width="3.6" height="12" fill="#4A2D17"/>')
        s.add(f'<ellipse cx="{bx}" cy="{cy + 28}" rx="10" ry="3.4" fill="{s.lin([(0, "#E9675A"), (1, "#B83A2E")])}"/><ellipse cx="{bx}" cy="{cy + 26.6}" rx="9.2" ry="2.8" fill="#F0867A"/>')
    sc.vignette(s, 0.1)
    return s


def torii(s, cx, wy):
    """Torii laut bergaya Itsukushima sebagai markup: dua tiang utama, empat tiang pembantu, nuki, papan nama,
    shimaki merah, dan kasagi hitam yang ujungnya melengkung naik. `wy` adalah garis air."""
    red = s.lin([(0, '#E2593F'), (0.55, '#C8432C'), (1, '#A53322')], 0, 0, 1, 0)
    dark = '#7C2417'
    out = []
    # Tiang pembantu dengan atap kecil dan palang rendah, di depan dan belakang tiang utama.
    for side in (-1, 1):
        px = cx + side * 33
        for off in (-13, 13):
            x = px + off
            out.append(f'<rect x="{f(x - 3.4)}" y="{f(wy - 62)}" width="6.8" height="62" fill="{red}"/>')
            out.append(f'<path d="M{f(x - 5.6)} {f(wy - 62)} H{f(x + 5.6)} L{f(x + 4.4)} {f(wy - 66)} H{f(x - 4.4)}Z" fill="#2E3542"/>')
            out.append(f'<rect x="{f(x - 4.2)}" y="{f(wy - 7)}" width="8.4" height="7" fill="{dark}"/>')
        out.append(f'<rect x="{f(px - 18)}" y="{f(wy - 44)}" width="36" height="4" fill="{red}"/>')
    # Tiang utama sedikit melebar ke bawah.
    for side in (-1, 1):
        x = cx + side * 33
        out.append(f'<path d="M{f(x - 5.4)} 110 H{f(x + 5.4)} L{f(x + 6.6)} {f(wy)} H{f(x - 6.6)}Z" fill="{red}"/>')
        out.append(f'<path d="M{f(x - 3.6)} 116 L{f(x - 4.6)} {f(wy - 10)}" stroke="#F08A6E" stroke-width="1.4" opacity="0.6"/>')
        out.append(f'<rect x="{f(x - 7.4)}" y="{f(wy - 9)}" width="14.8" height="9" fill="{dark}"/>')
    # Nuki: palang tengah yang menembus tiang.
    out.append(f'<rect x="{f(cx - 58)}" y="128" width="116" height="7.6" fill="{red}"/>')
    out.append(f'<path d="M{f(cx - 58)} 135.6 H{f(cx + 58)}" stroke="{dark}" stroke-width="1.4" opacity="0.6"/>')
    # Papan nama di antara nuki dan shimaki.
    out.append(f'<rect x="{f(cx - 3)}" y="112" width="6" height="16" fill="{red}"/>')
    out.append(f'<rect x="{f(cx - 9)}" y="113" width="18" height="13" rx="1" fill="#2E3542"/><rect x="{f(cx - 6.6)}" y="115.4" width="13.2" height="8.2" fill="#E8B84E"/>')
    # Shimaki merah dan kasagi hitam melengkung.
    out.append(f'<path d="M{f(cx - 66)} 104 Q{f(cx)} 112 {f(cx + 66)} 104 L{f(cx + 67)} 111 Q{f(cx)} 119 {f(cx - 67)} 111Z" fill="{red}"/>')
    out.append(f'<path d="M{f(cx - 80)} 92 Q{f(cx - 72)} 100 {f(cx - 60)} 101 Q{f(cx)} 107 {f(cx + 60)} 101 Q{f(cx + 72)} 100 {f(cx + 80)} 92 L{f(cx + 76)} 102 Q{f(cx + 70)} 108 {f(cx + 58)} 108 Q{f(cx)} 114 {f(cx - 58)} 108 Q{f(cx - 70)} 108 {f(cx - 76)} 102Z" fill="{s.lin([(0, "#3A4252"), (1, "#20252F")])}"/>')
    out.append(f'<path d="M{f(cx - 60)} 101.6 Q{f(cx)} 107.6 {f(cx + 60)} 101.6" stroke="#8C95A6" stroke-width="1" fill="none" opacity="0.7"/>')
    return ''.join(out)


def shrine(s, x0, deck):
    """Lorong kuil di atas air: atap kulit kayu, dinding putih, tiang merah, pagar, dan tiang penyangga."""
    w = 150
    red = '#C8432C'
    out = [f'<rect x="{x0}" y="{deck}" width="{w}" height="4" fill="#8A3A2B"/>']
    out += [f'<rect x="{x}" y="{deck + 4}" width="3" height="16" fill="#A8402E"/>' for x in range(x0 + 4, x0 + w, 12)]
    out.append(f'<rect x="{x0}" y="{deck - 6}" width="{w}" height="2" fill="{red}"/>')
    out += [f'<rect x="{x}" y="{deck - 6}" width="1.6" height="6" fill="{red}"/>' for x in range(x0 + 2, x0 + w, 7)]
    out.append(f'<rect x="{x0 + 8}" y="{deck - 30}" width="{w - 16}" height="24" fill="{s.lin([(0, "#F7F0E4"), (1, "#E4D6C0")])}"/>')
    out += [f'<rect x="{x}" y="{deck - 30}" width="3.4" height="24" fill="{red}"/>' for x in range(x0 + 8, x0 + w - 8, 16)]
    out.append(f'<rect x="{x0 + 8}" y="{deck - 30}" width="{w - 16}" height="3" fill="{red}"/>')
    out.append(f'<path d="M{x0 - 8} {deck - 28} Q{x0 + 20} {deck - 33} {x0 + 26} {deck - 46} H{x0 + w - 26} Q{x0 + w - 20} {deck - 33} {x0 + w + 8} {deck - 28}Z" fill="{s.lin([(0, "#7A665B"), (1, "#4E4039")])}"/>')
    out.append(f'<path d="M{x0 - 8} {deck - 28} Q{x0 + 20} {deck - 33} {x0 + 26} {deck - 46} H{x0 + w - 26}" stroke="#A89385" stroke-width="1" fill="none" opacity="0.7"/>')
    return ''.join(out)


def ishidoro(s, x, base, k=1.0):
    """Lentera batu (ishidoro) dengan cahaya hangat di kotak apinya."""
    s.shadow(x, base, 16 * k, 3.5 * k, 0.3, 2)
    stone = s.lin([(0, '#C9C3B4'), (1, '#8F897B')], 0, 0, 1, 0)
    s.add(f'<rect x="{f(x - 9 * k)}" y="{f(base - 6 * k)}" width="{f(18 * k)}" height="{f(6 * k)}" fill="{stone}"/>')
    s.add(f'<rect x="{f(x - 3.5 * k)}" y="{f(base - 30 * k)}" width="{f(7 * k)}" height="{f(24 * k)}" fill="{stone}"/>')
    s.add(f'<rect x="{f(x - 10 * k)}" y="{f(base - 34 * k)}" width="{f(20 * k)}" height="{f(5 * k)}" fill="{stone}"/>')
    s.add(f'<circle cx="{f(x)}" cy="{f(base - 41 * k)}" r="{f(18 * k)}" fill="{s.rad([(0, "#FFC978", 0.6), (1, "#FFC978", 0)])}"/>')
    s.add(f'<rect x="{f(x - 8 * k)}" y="{f(base - 47 * k)}" width="{f(16 * k)}" height="{f(13 * k)}" fill="{stone}"/>')
    s.add(f'<rect x="{f(x - 4.5 * k)}" y="{f(base - 45 * k)}" width="{f(9 * k)}" height="{f(8 * k)}" fill="#FFD98A"/>')
    s.add(f'<path d="M{f(x - 16 * k)} {f(base - 47 * k)} Q{f(x)} {f(base - 60 * k)} {f(x + 16 * k)} {f(base - 47 * k)}Z" fill="{stone}"/>')
    s.add(f'<circle cx="{f(x)}" cy="{f(base - 56 * k)}" r="{f(2.6 * k)}" fill="#A9A293"/>')


def manju_tray(s, x, y, k=1.0):
    """Nampan berisi momiji manju: kue panggang berbentuk daun maple, cokelat keemasan."""
    s.add(f'<rect x="{f(x - 2)}" y="{f(y + 3 * k)}" width="{f(34 * k)}" height="{f(4 * k)}" rx="1.5" fill="#E9E1D0"/>')
    for i in range(3):
        cx, cy = x + 5 * k + i * 11 * k, y
        pts = []
        for j in range(14):
            a = math.pi * (-0.5 + j / 7)
            r = (5.4 if j % 2 == 0 else 3.4) * k
            pts.append((cx + r * math.cos(a), cy + 0.6 * k + r * math.sin(a) * 0.82))
        d = 'M' + ' L'.join(f'{f(px)} {f(py)}' for px, py in pts) + 'Z'
        s.add(f'<path d="{d}" fill="{s.lin([(0, "#F3C673"), (1, "#C98A3C")])}" stroke="#B57A33" stroke-width="1.1" stroke-linejoin="round"/>')
        s.add(f'<path d="M{f(cx)} {f(cy + 5 * k)} l{f(1.2 * k)} {f(2.4 * k)}" stroke="#8C5A24" stroke-width="1" stroke-linecap="round"/>')
        s.add(f'<ellipse cx="{f(cx - 1.4 * k)}" cy="{f(cy - 1 * k)}" rx="{f(1.8 * k)}" ry="{f(1 * k)}" fill="#FFF1C9" opacity="0.5"/>')


def momiji_tree(s, x, base, k, seed):
    """Pohon momiji di musim gugur, bertajuk rapi seperti pohon di kartu Fukuoka tapi berwarna merah jingga."""
    s.shadow(x - 10 * k, base, 30 * k, 5 * k, 0.28, 3)
    s.add(f'<path d="M{f(x - 4 * k)} {f(base)} L{f(x - 3 * k)} {f(base - 50 * k)} H{f(x + 3 * k)} L{f(x + 4 * k)} {f(base)}Z" fill="{s.lin([(0, "#8A6240"), (1, "#5C3F28")], 0, 0, 1, 0)}"/>')
    leaf_ball(s, x, base - 72 * k, 36 * k, 32 * k, seed, MOMIJI)


def kartu_hiroshima():
    """Pagi di pulau kuil: torii merah di atas laut, lorong kuil bertiang, dan gunung berhutan."""
    s = Scene('hiroshima')
    s.add(f'<rect width="{CW}" height="{CH}" fill="{s.lin([(0, "#86BFE8"), (0.5, "#CFE6F2"), (1, "#F6EEDC")])}"/>')
    s.add(f'<circle cx="330" cy="54" r="104" fill="{s.rad([(0, "#FFF6D2", 0.9), (0.3, "#FFF0C2", 0.4), (1, "#FFF0C2", 0)])}"/>')
    s.add('<circle cx="330" cy="54" r="13" fill="#FFFBEA"/>')
    sc.cloud(s, 70, 46, 64)
    sc.cloud(s, 214, 38, 42)
    # Punggung gunung jauh, lalu Gunung Misen berhutan dengan sisi kanan yang terkena cahaya.
    s.add('<path d="M0 132 C40 118 70 116 104 124 C140 110 170 104 206 116 C240 106 280 112 312 120 C350 108 380 112 400 118 V160 H0Z" fill="#B9CDE2"/>')
    misen = s.lin([(0, '#3E7653'), (0.6, '#5E9A68'), (1, '#8CC384')], 0, 0, 1, 0)
    s.add(f'<path d="M96 168 C130 150 156 122 186 104 C204 94 214 90 226 94 C244 84 256 82 270 92 C300 110 336 140 400 150 V170 H96Z" fill="{misen}"/>')
    ridge = '#2F6447'
    s.add(f'<path d="M226 94 C222 116 214 136 204 160 M270 92 C276 118 290 138 304 158 M186 104 C178 126 168 146 152 162" stroke="{ridge}" stroke-width="5" fill="none" opacity="0.22" stroke-linecap="round" filter="{s.blur(1.6)}"/>')
    s.add(f'<path d="M0 150 C40 144 70 146 104 150 V172 H0Z" fill="#9DBBAA"/>')
    # Hutan di kaki gunung: deretan tajuk rapi bergaya leaf_ball.
    rnd = random.Random(21)
    for row, (y, size) in enumerate(((152, 15), (163, 12))):
        x = 118 + row * 9
        while x < 412:
            r = size * rnd.uniform(0.8, 1.2)
            leaf_ball(s, x, y + rnd.uniform(-3, 3), r, r * 0.86, 40 + row * 50 + int(x))
            x += r * rnd.uniform(1.25, 1.7)
    s.add(f'<rect x="0" y="160" width="{CW}" height="16" fill="{s.lin([(0, "#F4F8F6", 0), (1, "#F4F8F6", 0.55)])}"/>')
    # Laut tenang.
    wy = 214
    s.add(f'<rect x="0" y="172" width="{CW}" height="{CH - 172}" fill="{s.lin([(0, "#A6D3E6"), (0.5, "#6AAAD0"), (1, "#3E86B8")])}"/>')
    shrine_mark = shrine(s, 6, 190)
    torii_mark = torii(s, 228, wy)
    # Pantulan di air: gambar dicerminkan di garis airnya masing-masing, dipudarkan, lalu ditimpa riak.
    s.add(f'<g transform="translate(0 {2 * 210}) scale(1 -1)" opacity="0.26" filter="{s.blur(1.2)}">{shrine_mark}</g>')
    s.add(f'<g transform="translate(0 {2 * wy}) scale(1 -1)" opacity="0.3" filter="{s.blur(1.2)}">{torii_mark}</g>')
    rnd = random.Random(5)
    s.add(''.join(f'<path d="M{f(rnd.uniform(0, CW))} {f(176 + (CH - 176) * (k / 40) ** 1.2)}q{f(5 + k * 0.4)} -2 {f(10 + k * 0.8)} 0t{f(10 + k * 0.8)} 0" stroke="#FFFFFF" stroke-opacity="{rnd.uniform(.22, .45):.2f}" stroke-width="1.2" fill="none"/>' for k in range(40)))
    s.add(''.join(f'<rect x="{f(330 - (3 + k * 2.4) + rnd.uniform(-6, 6))}" y="{f(176 + k * 4.4)}" width="{f(6 + k * 4.8)}" height="1.5" rx="0.75" fill="#FFF7D6" opacity="{0.8 - k * 0.04:.2f}"/>' for k in range(16)))
    s.add(shrine_mark)
    s.shadow(228, wy + 1, 70, 4, 0.22, 2)
    s.add(torii_mark)
    for gx, gy in ((156, 62), (176, 74)):
        s.add(f'<path d="M{gx} {gy}q4 -5 8 0q4 -5 8 0" stroke="#FFFFFF" stroke-width="1.6" fill="none" stroke-linecap="round"/>')
    # Pemandangan laut digeser ke kiri atas supaya ada promenade Miyajima di depan, seperti kartu Fukuoka.
    s.body[:] = [f'<g transform="translate(-104 -64) scale(1.26)">{"".join(s.body)}</g>']
    s.add(f'<path d="M0 214 Q100 209 200 213 T400 211 V218 H0Z" fill="#EFE6D0"/>')
    card_ground(s, 216, '#E8DEC6', '#C2B392')
    s.add(f'<rect x="0" y="216" width="{CW}" height="4" fill="#000" opacity="0.08"/>')
    momiji_tree(s, 34, 230, 0.86, 7)
    ishidoro(s, 104, 236, 0.86)
    # Warung momiji manju di kanan depan, khas jalan belanja Miyajima.
    sx, sy, sw, sh = 296, 152, 96, 66
    stall(s, sx, sy, sw, sh, 0.8, tone=('#F2884B', '#D2582E'))
    cy = sy + sh - 2
    s.shadow(sx + sw * 0.46, cy + 22, sw * 0.6, 6, 0.32, 3)
    s.add(f'<rect x="{sx - 8}" y="{cy - 5}" width="{sw + 16}" height="7" rx="2.4" fill="{s.lin([(0, "#E5B67A"), (1, "#C28D52")])}"/>')
    s.add(f'<rect x="{sx - 5}" y="{cy + 2}" width="{sw + 10}" height="20" fill="{s.lin([(0, "#A8743F"), (1, "#6E4724")])}"/>')
    s.add(''.join(f'<path d="M{f(sx - 5 + (sw + 10) * i / 4)} {cy + 2}V{cy + 22}" stroke="#3E2511" stroke-width="1" opacity="0.4"/>' for i in range(1, 4)))
    s.add(f'<rect x="{sx - 5}" y="{cy + 2}" width="{sw + 10}" height="4" fill="#000" opacity="0.18"/>')
    for px in (sx + 4, sx + 34, sx + 64):
        manju_tray(s, px, cy - 10, 0.85)
    s.add(f'<path d="M{sx + 42} {cy - 16} q-5 -8 0 -15 q5 -7 0 -14 M{sx + 52} {cy - 16} q5 -8 0 -15 q-5 -7 0 -14" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.4" filter="{s.blur(1.4)}"/>')
    # Daun momiji yang gugur di promenade.
    rnd = random.Random(17)
    for _ in range(7):
        lx, ly = rnd.uniform(130, 250), rnd.uniform(224, 256)
        s.add(f'<path d="M{f(lx)} {f(ly)} l2 -4 l1.4 3 l3 -1.4 l-1.6 3 l3 1.4 l-3.4 .6 l.4 3 l-2.4 -2 l-2.4 2 l.4 -3 l-3.4 -.6 l3 -1.4 l-1.6 -3 l3 1.4Z" fill="{rnd.choice(["#E2563A", "#F59A4A", "#C9362A"])}" opacity="0.9"/>')
    sc.vignette(s, 0.1)
    return s


def castle_roof(s, cx, y, half, h):
    """Atap genteng hitam dengan ujung melengkung ke atas, lis emas, dan sisi bawah kayu yang terkena cahaya."""
    top = half * 0.72
    d = (f'M{f(cx - top)} {f(y)} H{f(cx + top)} Q{f(cx + half * 0.86)} {f(y + h * 0.55)} {f(cx + half + 7)} {f(y + h - 4)} '
         f'L{f(cx + half + 3)} {f(y + h + 1)} H{f(cx - half - 3)} L{f(cx - half - 7)} {f(y + h - 4)} '
         f'Q{f(cx - half * 0.86)} {f(y + h * 0.55)} {f(cx - top)} {f(y)}Z')
    s.add(f'<path d="{d}" fill="{s.lin([(0, "#454B5A"), (0.5, "#2A2E38"), (1, "#1A1C23")])}"/>')
    s.add(''.join(f'<path d="M{f(cx + k)} {f(y + 1)} L{f(cx + k * 1.28)} {f(y + h)}" stroke="#5A6172" stroke-width="0.7" opacity="0.55"/>'
                  for k in range(-int(top) + 3, int(top), 4)))
    s.add(f'<path d="M{f(cx - half - 3)} {f(y + h + 1)} H{f(cx + half + 3)}" stroke="#C99A3E" stroke-width="1.4"/>')
    s.add(f'<rect x="{f(cx - half + 4)}" y="{f(y + h + 1.5)}" width="{f(half * 2 - 8)}" height="2.2" fill="#8C6A44" opacity="0.8"/>')
    for sx in (-1, 1):
        s.add(f'<circle cx="{f(cx + sx * (half + 6))}" cy="{f(y + h - 4)}" r="1.6" fill="#E3B957"/>')


def castle_gable(s, cx, base, w, h):
    """Atap segitiga kecil (chidori-hafu) di depan tingkat kastil, dengan bidang putih dan lis emas."""
    s.add(f'<path d="M{f(cx - w)} {f(base)} Q{f(cx - w * 0.45)} {f(base - h * 0.55)} {f(cx)} {f(base - h)} Q{f(cx + w * 0.45)} {f(base - h * 0.55)} {f(cx + w)} {f(base)}Z" fill="#23262E"/>')
    s.add(f'<path d="M{f(cx - w * 0.62)} {f(base - 1)} L{f(cx)} {f(base - h * 0.72)} L{f(cx + w * 0.62)} {f(base - 1)}Z" fill="#EDE5D3"/>')
    s.add(f'<path d="M{f(cx - w)} {f(base)} Q{f(cx - w * 0.45)} {f(base - h * 0.55)} {f(cx)} {f(base - h)} Q{f(cx + w * 0.45)} {f(base - h * 0.55)} {f(cx + w)} {f(base)}" stroke="#C99A3E" stroke-width="1.1" fill="none"/>')
    s.add(f'<circle cx="{f(cx)}" cy="{f(base - h * 0.42)}" r="1.8" fill="#C99A3E"/>')


def castle_wall(s, cx, bottom, half, h, windows, seed):
    """Dinding papan hitam dengan pita plester putih di atasnya dan jendela berkisi yang menyala."""
    board = s.lin([(0, '#3A3F4B'), (0.55, '#24272F'), (1, '#30343E')], 0, 0, 1, 0)
    s.add(f'<rect x="{f(cx - half)}" y="{f(bottom - h)}" width="{f(half * 2)}" height="{f(h)}" fill="{board}"/>')
    s.add(''.join(f'<path d="M{f(cx - half + i * 3.2)} {f(bottom - h + 4)}V{f(bottom)}" stroke="#4A505E" stroke-width="0.5" opacity="0.6"/>'
                  for i in range(1, int(half * 2 / 3.2))))
    s.add(f'<rect x="{f(cx - half)}" y="{f(bottom - h)}" width="{f(half * 2)}" height="4" fill="#EAE2CF"/>')
    rnd = random.Random(seed)
    gap = half * 2 / (windows + 1)
    for i in range(1, windows + 1):
        wx = cx - half + gap * i - 3.5
        lit = rnd.random() < 0.55
        s.add(f'<rect x="{f(wx)}" y="{f(bottom - h + 7)}" width="7" height="{f(h - 12)}" fill="{"#FFD27A" if lit else "#565C69"}" opacity="{0.9 if lit else 1}"/>')
        s.add(''.join(f'<path d="M{f(wx + 1.75 * j)} {f(bottom - h + 7)}V{f(bottom - 5)}" stroke="#1A1C23" stroke-width="0.7"/>' for j in range(1, 4)))
    s.add(f'<rect x="{f(cx - half)}" y="{f(bottom - h)}" width="{f(half * 0.35)}" height="{f(h)}" fill="#000" opacity="0.12"/>')


def okayama_castle(s, cx, base):
    """Kastil Okayama (kastil gagak): tembok batu miring, empat tingkat dinding hitam, atap bergenteng dengan
    atap segitiga, dan ikan shachi emas di puncaknya. Sisi kanan terkena cahaya sore."""
    # Tembok batu.
    sw = s.lin([(0, '#C3B9A2'), (1, '#8E8571')])
    wall = f'M{cx - 74} {base} Q{cx - 66} {base - 14} {cx - 58} {base - 30} H{cx + 58} Q{cx + 66} {base - 14} {cx + 74} {base}Z'
    s.add(f'<path d="{wall}" fill="{sw}"/>')
    clip = s.uid('c')
    s.defs.append(f'<clipPath id="{clip}"><path d="{wall}"/></clipPath>')
    rnd = random.Random(44)
    rows = []
    for r in range(5):
        y = base - 4 - r * 6
        x = cx - 72 + r * 3 + rnd.uniform(0, 6)
        while x < cx + 70 - r * 3:
            ww = rnd.uniform(8, 15)
            rows.append(f'M{f(x)} {f(y)}h{f(ww - 1.5)}M{f(x + ww)} {f(y)}v-6')
            x += ww
    s.add(f'<path d="{"".join(rows)}" stroke="#6F6857" stroke-width="0.7" opacity="0.55" fill="none" clip-path="url(#{clip})"/>')
    s.add(f'<path d="M{cx + 58} {base - 30} Q{cx + 66} {base - 14} {cx + 74} {base}" stroke="#FFF1C9" stroke-width="2" opacity="0.5" fill="none"/>')
    # Tingkat: (bawah dinding, setengah lebar, tinggi, jumlah jendela)
    tiers = [(base - 30, 52, 26, 6), (base - 66, 42, 20, 5), (base - 96, 32, 18, 3), (base - 124, 22, 16, 2)]
    for i, (bottom, half, h, win) in enumerate(tiers):
        castle_wall(s, cx, bottom, half, h, win, 7 + i)
        castle_roof(s, cx, bottom - h - 10, half + 8, 11)
    # Atap segitiga di depan tingkat kedua dan ketiga.
    castle_gable(s, cx, base - 85, 20, 13)
    castle_gable(s, cx - 22, base - 113, 12, 9)
    castle_gable(s, cx + 22, base - 113, 12, 9)
    # Atap puncak bergaya irimoya dan shachi emas.
    top = tiers[-1][0] - tiers[-1][2] - 10
    castle_gable(s, cx, top + 1, 18, 14)
    ridge = top - 13
    s.add(f'<path d="M{cx - 12} {ridge} H{cx + 12}" stroke="#1A1C23" stroke-width="3" stroke-linecap="round"/>')
    for sx in (-1, 1):
        x0 = cx + sx * 12
        s.add(f'<path d="M{x0} {ridge} q{f(sx * 1)} -6 {f(sx * 5)} -9 q{f(-sx * 1)} 4 {f(sx * 1)} 6 q{f(-sx * 3)} 1 {f(-sx * 6)} 3Z" fill="#F0C75A" stroke="#B88A2C" stroke-width="0.6"/>')


def peach_crate(s, x, y, k=1.0):
    s.add(f'<rect x="{f(x)}" y="{f(y)}" width="{f(30 * k)}" height="{f(12 * k)}" fill="{s.lin([(0, "#D9A86A"), (1, "#A8763E")])}"/>')
    s.add(f'<path d="M{f(x)} {f(y + 6 * k)}h{f(30 * k)}" stroke="#7A5328" stroke-width="0.8" opacity="0.6"/>')
    for i in range(4):
        px = x + 4.5 * k + i * 7 * k
        s.add(f'<circle cx="{f(px)}" cy="{f(y - 2 * k)}" r="{f(4.4 * k)}" fill="{s.rad([(0, "#FFE2E6"), (0.55, "#FFA3B3"), (1, "#E9768C")], 0.35, 0.35, 0.7)}"/>')
        s.add(f'<path d="M{f(px)} {f(y - 6 * k)} q{f(-1 * k)} {f(3 * k)} 0 {f(6 * k)}" stroke="#E07A90" stroke-width="0.6" fill="none"/>')
        if i % 2 == 0:
            s.add(f'<ellipse cx="{f(px + 2.5 * k)}" cy="{f(y - 6.4 * k)}" rx="{f(2.4 * k)}" ry="{f(1.1 * k)}" fill="#6BB35A" transform="rotate(-25 {f(px + 2.5 * k)} {f(y - 6.4 * k)})"/>')


def sakura_branch(s, d, width, clusters, seed):
    """Dahan sakura gelap dengan gerombolan bunga di sepanjangnya, untuk bingkai depan."""
    s.add(f'<path d="{d}" stroke="#3E2A22" stroke-width="{width}" fill="none" stroke-linecap="round"/>')
    rnd = random.Random(seed)
    for cx, cy, r in clusters:
        leaf_ball(s, cx, cy, r * rnd.uniform(1.0, 1.3), r, seed + int(cx), SAKURA)
        s.add(''.join(f'<circle cx="{f(cx + rnd.uniform(-r, r))}" cy="{f(cy + rnd.uniform(-r * 0.8, r * 0.8))}" r="{f(rnd.uniform(0.9, 1.5))}" fill="#FFFFFF" opacity="0.7"/>' for _ in range(5)))


def red_bridge(s, x0, x1, y):
    """Jembatan kayu merah melengkung di atas parit, dengan tiang batu dan pagar berkisi."""
    mid = (x0 + x1) / 2
    for px in (x0 + 26, mid, x1 - 26):
        s.add(f'<rect x="{f(px - 4)}" y="{f(y + 3)}" width="8" height="12" fill="{s.lin([(0, "#B9B4A8"), (1, "#8C877B")], 0, 0, 1, 0)}"/>')
    s.add(f'<path d="M{x0} {y + 4} Q{f(mid)} {y - 4} {x1} {y + 4} V{y + 8} Q{f(mid)} {y} {x0} {y + 8}Z" fill="#6B5A4C"/>')
    s.add(f'<path d="M{x0} {y - 6} Q{f(mid)} {y - 14} {x1} {y - 6}" stroke="#D9362E" stroke-width="2.2" fill="none"/>')
    s.add(f'<path d="M{x0} {y + 2} Q{f(mid)} {y - 6} {x1} {y + 2}" stroke="#C42E28" stroke-width="2" fill="none"/>')
    posts = []
    for k in range(0, 41):
        t = k / 40
        px = x0 + (x1 - x0) * t
        top = y - 6 - 8 * (1 - (2 * t - 1) ** 2)
        posts.append(f'M{f(px)} {f(top)} V{f(top + 8)}')
    s.add(f'<path d="{"".join(posts)}" stroke="#D9362E" stroke-width="1.1"/>')


def wasen(s, x, y, k=1.0):
    """Perahu kayu wisata (wasen): lambung papan jingga, pendayung bertopi caping, penumpang, dan dayung panjang."""
    s.shadow(x, y + 6 * k, 46 * k, 4 * k, 0.25, 3)
    wood = s.lin([(0, '#E8A25C'), (1, '#B66A2E')])
    # Dayung panjang menjulur ke kiri bawah.
    s.add(f'<path d="M{f(x - 6 * k)} {f(y - 18 * k)} L{f(x - 74 * k)} {f(y + 22 * k)}" stroke="#D9B07A" stroke-width="{f(2.4 * k)}" stroke-linecap="round"/>')
    s.add(f'<path d="M{f(x - 62 * k)} {f(y + 15 * k)} L{f(x - 80 * k)} {f(y + 26 * k)}" stroke="#E5532F" stroke-width="{f(4.4 * k)}" stroke-linecap="round"/>')
    # Lambung.
    s.add(f'<path d="M{f(x - 34 * k)} {f(y - 10 * k)} H{f(x + 40 * k)} L{f(x + 52 * k)} {f(y - 18 * k)} L{f(x + 44 * k)} {f(y + 4 * k)} H{f(x - 28 * k)}Z" fill="{wood}" stroke="#8A4E22" stroke-width="{f(0.8 * k)}"/>')
    s.add(f'<path d="M{f(x - 32 * k)} {f(y - 3 * k)} H{f(x + 46 * k)}" stroke="#9C5A28" stroke-width="{f(0.8 * k)}" opacity="0.6"/>')
    s.add(f'<path d="M{f(x - 34 * k)} {f(y - 10 * k)} H{f(x + 40 * k)} L{f(x + 52 * k)} {f(y - 18 * k)}" stroke="#F6C78C" stroke-width="{f(1.6 * k)}" fill="none"/>')

    def hat(hx, hy, r):
        s.add(f'<path d="M{f(hx - r)} {f(hy)} L{f(hx)} {f(hy - r * 0.62)} L{f(hx + r)} {f(hy)}Z" fill="{s.lin([(0, "#F4D48A"), (1, "#D7A94E")])}" stroke="#B98A38" stroke-width="{f(0.5 * k)}"/>')

    # Penumpang duduk.
    for i, (dx, shirt) in enumerate(((6, '#F28B8B'), (17, '#FFFFFF'), (28, '#2E3A55'), (38, '#7FB4E0'))):
        px = x + dx * k
        s.add(f'<rect x="{f(px - 4 * k)}" y="{f(y - 18 * k)}" width="{f(8 * k)}" height="{f(9 * k)}" rx="{f(2.5 * k)}" fill="{shirt}"/>')
        s.add(f'<circle cx="{f(px)}" cy="{f(y - 20 * k)}" r="{f(2.6 * k)}" fill="#F2D2B4"/>')
        hat(px, y - 21 * k, 6 * k)
    # Pendayung berdiri di buritan.
    bx = x - 12 * k
    s.add(f'<rect x="{f(bx - 2.6 * k)}" y="{f(y - 18 * k)}" width="{f(2.4 * k)}" height="{f(8 * k)}" fill="#2B2B33"/><rect x="{f(bx + 0.4 * k)}" y="{f(y - 18 * k)}" width="{f(2.4 * k)}" height="{f(8 * k)}" fill="#2B2B33"/>')
    s.add(f'<rect x="{f(bx - 5 * k)}" y="{f(y - 33 * k)}" width="{f(10 * k)}" height="{f(16 * k)}" rx="{f(3 * k)}" fill="#2F6FC9"/>')
    s.add(f'<path d="M{f(bx - 5 * k)} {f(y - 29 * k)} H{f(bx + 5 * k)}" stroke="#FFFFFF" stroke-width="{f(1.2 * k)}"/>')
    s.add(f'<circle cx="{f(bx)}" cy="{f(y - 35 * k)}" r="{f(3 * k)}" fill="#F2D2B4"/>')
    hat(bx, y - 36 * k, 9 * k)


def kartu_okayama():
    """Musim semi di parit Kastil Okayama: dahan sakura membingkai langit, kastil gagak di balik pepohonan,
    jembatan merah, dan perahu kayu wisata dengan pendayung bertopi caping."""
    s = Scene('okayama')
    s.add(f'<rect width="{CW}" height="{CH}" fill="{s.lin([(0, "#3F8EE6"), (0.5, "#8EC2F2"), (1, "#D7EBFA")])}"/>')
    sc.cloud(s, 214, 96, 30)
    # Pepohonan di seberang: hijau muda dan sakura bercampur.
    rnd = random.Random(12)
    x = -6
    while x < 410:
        r = rnd.uniform(11, 16)
        palette = SAKURA if rnd.random() < 0.45 else GREEN
        leaf_ball(s, x, 150 + rnd.uniform(-6, 4), r * 1.1, r, int(x) + 11, palette)
        x += r * rnd.uniform(1.1, 1.5)
    start = len(s.body)
    okayama_castle(s, 176, 150)
    s.body[start:] = [f'<g transform="translate(176 150) scale(0.62) translate(-176 -150)">{"".join(s.body[start:])}</g>']
    x = 60
    while x < 330:
        r = rnd.uniform(10, 14)
        leaf_ball(s, x, 160 + rnd.uniform(-3, 3), r * 1.15, r, int(x) + 51, SAKURA if rnd.random() < 0.6 else GREEN)
        x += r * rnd.uniform(1.4, 1.9)
    # Tembok batu tepi parit.
    s.add(f'<rect x="0" y="164" width="{CW}" height="12" fill="{s.lin([(0, "#A9A291"), (1, "#7E7766")])}"/>')
    rows = ''.join(f'M{f(x0)} {y}h10' for y in (168, 172) for x0 in range(-4, 404, 12))
    s.add(f'<path d="{rows}" stroke="#6A6455" stroke-width="0.6" opacity="0.5"/>')
    start = len(s.body)
    red_bridge(s, 40, 360, 166)
    bridge = ''.join(s.body[start:])
    # Air parit dengan pantulan pepohonan, jembatan, dan sakura.
    wy = 178
    s.add(f'<rect x="0" y="{wy}" width="{CW}" height="{CH - wy}" fill="{s.lin([(0, "#7FA7A4"), (0.45, "#5D8C8E"), (1, "#3F6E74")])}"/>')
    s.add(f'<g transform="translate(0 {2 * wy}) scale(1 -1)" opacity="0.35" filter="{s.blur(1.5)}">{bridge}</g>')
    s.add(f'<rect x="0" y="{wy}" width="{CW}" height="26" fill="{s.lin([(0, "#F3B9C9", 0.35), (1, "#F3B9C9", 0)])}"/>')
    s.add(''.join(f'<path d="M{f(rnd.uniform(0, CW))} {f(wy + 6 + (CH - wy) * (k / 30) ** 1.2)}q{f(5 + k * 0.4)} -2 {f(10 + k * 0.8)} 0t{f(10 + k * 0.8)} 0" stroke="#FFFFFF" stroke-opacity="{rnd.uniform(.2, .4):.2f}" stroke-width="1.1" fill="none"/>' for k in range(30)))
    s.add(''.join(f'<ellipse cx="{f(rnd.uniform(0, CW))}" cy="{f(rnd.uniform(wy + 4, CH))}" rx="1.6" ry="1" fill="#FFD9E4" opacity="0.85"/>' for _ in range(40)))
    # Tembok batu di kiri depan.
    s.add(f'<path d="M0 196 L40 200 L52 260 H0Z" fill="{s.lin([(0, "#9C9585"), (1, "#6E6758")], 0, 0, 1, 0)}"/>')
    s.add(f'<path d="M0 210 L44 214 M0 226 L47 229 M0 242 L50 245 M18 198 L20 212 M30 214 L32 228 M14 228 L16 243 M34 245 L36 260" stroke="#5A5447" stroke-width="0.8" opacity="0.6"/>')
    wasen(s, 238, 236, 1.15)
    # Dahan sakura yang membingkai bagian atas.
    sakura_branch(s, 'M-10 34 C60 46 120 30 190 12 C230 2 280 -2 320 6', 7,
                  [(10, 40, 16), (44, 48, 18), (84, 44, 15), (120, 36, 17), (158, 24, 15), (196, 12, 16), (236, 6, 14), (280, 4, 15), (318, 10, 14)], 3)
    sakura_branch(s, 'M410 20 C380 40 368 70 372 104 M380 56 C360 70 344 82 330 100', 5,
                  [(392, 26, 16), (370, 54, 15), (360, 84, 14), (338, 98, 13), (384, 110, 14), (400, 70, 13)], 9)
    sakura_branch(s, 'M-10 80 C10 96 26 118 30 140', 4, [(4, 86, 14), (20, 112, 12), (28, 136, 11)], 15)
    sc.vignette(s, 0.1)
    return s


for build in (plaza, yatai, momochi):
    scene, fg = build()
    (OUT / f'{scene.name}.svg').write_text(finish(scene))
    (OUT / f'{fg.name}.svg').write_text(finish(fg))
import kartu_kota  # noqa: E402

for build in (kartu_fukuoka, kartu_kota.kartu_hiroshima, kartu_kota.kartu_okayama):
    (OUT / f'{build().name}.svg').write_text(build().svg())
