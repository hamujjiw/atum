"""Gambar kota untuk sistem kota atum (kartu pilih kota, layar pembuka kota): python3 tools/scene-generator/kota.py <keluaran>

Memakai gaya dan alat bantu yang sama dengan scenes.py (cahaya dari kanan atas, bayangan jatuh ke kiri bawah).
Keluaran: peron.svg, peron-fg.svg, dan peron-tiang.svg (peron Hakata). Kartu kota dibuat walk.py dan kartu_kota.py,
kereta dari render 3D di shinkansen3d/.
"""
import math
import random
import sys
import tempfile
from pathlib import Path

OUT = Path(sys.argv[1])
OUT.mkdir(parents=True, exist_ok=True)

# scenes.py membuat berkas saat diimpor, jadi arahkan ke folder sementara.
_argv = sys.argv
sys.argv = ['scenes', tempfile.mkdtemp()]
sys.path.insert(0, str(Path(__file__).parent))
import scenes as sc  # noqa: E402

sys.argv = _argv
Scene, f, W, H = sc.Scene, sc.f, sc.W, sc.H


def haze_city(s, y_base, seed, color, count, hmin, hmax, wmin=10, wmax=22):
    """Deretan gedung jauh yang memudar."""
    rnd = random.Random(seed)
    x = -6
    parts = []
    while x < W + 6:
        w = rnd.uniform(wmin, wmax)
        h = rnd.uniform(hmin, hmax)
        parts.append(f'<rect x="{f(x)}" y="{f(y_base - h)}" width="{f(w)}" height="{f(h + 2)}" fill="{color}"/>')
        if rnd.random() < 0.35:
            parts.append(f'<rect x="{f(x + w * 0.3)}" y="{f(y_base - h - 6)}" width="{f(w * 0.4)}" height="7" fill="{color}"/>')
        x += w + rnd.uniform(0, 3)
    s.add(''.join(parts))


def sun_glow(s, cx=332, cy=38):
    s.add(f'<circle cx="{cx}" cy="{cy}" r="96" fill="{s.rad([(0, "#FFF7D6", 0.9), (0.25, "#FFF1C2", 0.45), (1, "#FFF1C2", 0)])}"/>')
    s.add(f'<circle cx="{cx}" cy="{cy}" r="15" fill="#FFF9E3"/>')


def sea(s, y0, y1, top, bottom, glitter_x=300, seed=3):
    s.add(f'<rect x="0" y="{y0}" width="{W}" height="{y1 - y0}" fill="{s.lin([(0, top), (1, bottom)])}"/>')
    rnd = random.Random(seed)
    lines = []
    for k in range(26):
        y = y0 + (y1 - y0) * (k / 26) ** 1.3 + 2
        wid = 14 + (y - y0) * 0.5
        x = rnd.uniform(0, W)
        lines.append(f'<path d="M{f(x)} {f(y)}q{f(wid / 4)} -2 {f(wid / 2)} 0t{f(wid / 2)} 0" stroke="#FFFFFF" stroke-opacity="{rnd.uniform(.18, .4):.2f}" stroke-width="1.2" fill="none"/>')
    s.add(''.join(lines))
    # Kilau matahari di air, memanjang menuju pengamat.
    glit = []
    for k in range(18):
        y = y0 + 4 + k * (y1 - y0 - 6) / 18
        w = 6 + k * 3.2
        glit.append(f'<rect x="{f(glitter_x - w / 2 + rnd.uniform(-6, 6))}" y="{f(y)}" width="{f(w)}" height="1.6" rx="0.8" fill="#FFF7D6" opacity="{0.75 - k * 0.025:.2f}"/>')
    s.add(''.join(glit))


# ---------- Layar pembuka Fukuoka: peron Shinkansen (potret 400 x 616) ----------
PW, PH = 400, 616


def window_grid(s, x, y, w, h, cols, rows, lit=0.25, seed=1, glass=('#DDEBF7', '#9DB9D6')):
    """Jendela gedung berjajar; sebagian menyala hangat."""
    rnd = random.Random(seed)
    cw, ch = w / cols, h / rows
    out = []
    for r in range(rows):
        for c in range(cols):
            on = rnd.random() < lit
            fill = '#FFE9A8' if on else glass[0] if (r + c) % 3 else glass[1]
            out.append(f'<rect x="{f(x + c * cw + cw * 0.16)}" y="{f(y + r * ch + ch * 0.18)}" width="{f(cw * 0.68)}" height="{f(ch * 0.58)}" rx="1" fill="{fill}" opacity="{0.95 if on else 0.8}"/>')
    s.add(''.join(out))


def tower(s, tx, base, top, k=1.0):
    """Menara Fukuoka: prisma segitiga bercermin yang meruncing, geladak pengamat, tiang antena merah."""
    h = base - top
    left = s.lin([(0, '#6F9BC4'), (1, '#9CC0DE')])
    right = s.lin([(0, '#E3EFF9'), (1, '#BFD9EC')])
    apex = top + h * 0.2
    s.add(f'<path d="M{tx - 17 * k} {base} L{tx - 4 * k} {apex} L{tx} {apex - 3 * k} L{tx} {base}Z" fill="{left}"/>')
    s.add(f'<path d="M{tx + 17 * k} {base} L{tx + 4 * k} {apex} L{tx} {apex - 3 * k} L{tx} {base}Z" fill="{right}"/>')
    for i in range(1, 12):
        y = apex + i * (base - apex) / 12
        wl = 4 * k + (y - apex) * 0.095 * k
        s.add(f'<path d="M{f(tx - wl)} {f(y)}H{f(tx + wl)}" stroke="#FFFFFF" stroke-opacity="0.38" stroke-width="1"/>')
    s.add(f'<path d="M{tx - 3 * k} {apex + 6} L{tx - 7 * k} {apex + h * 0.5}" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="1.8" fill="none"/>')
    s.add(f'<path d="M{tx} {apex - 3 * k} L{tx} {top + 8}" stroke="#8D98A6" stroke-width="{2.6 * k}"/>')
    s.add(f'<path d="M{tx} {top + 8} L{tx} {top}" stroke="#C0463A" stroke-width="{1.8 * k}"/><circle cx="{tx}" cy="{top - 1}" r="{2 * k}" fill="#E8564A"/>')
    gy = apex - 14 * k
    s.add(f'<path d="M{tx - 9 * k} {gy + 10 * k} L{tx - 6 * k} {gy} H{tx + 6 * k} L{tx + 9 * k} {gy + 10 * k} L{tx + 6 * k} {gy + 15 * k} H{tx - 6 * k}Z" fill="{s.lin([(0, "#EEF3F8"), (1, "#9FB2C6")])}"/>')
    s.add(f'<path d="M{tx - 7 * k} {gy + 7 * k} H{tx + 7 * k}" stroke="#4A5B70" stroke-width="{3.4 * k}"/>')


def dome(s, cx, base):
    """Fukuoka Dome: kubah putih besar dengan rusuk dan cincin tribun."""
    shell = s.lin([(0, '#BAC6D4'), (0.55, '#FFFFFF'), (1, '#D3DCE7')], 0, 0, 1, 0)
    s.add(f'<path d="M{cx - 66} {base} Q{cx - 66} {base - 78} {cx} {base - 82} Q{cx + 66} {base - 78} {cx + 66} {base}Z" fill="{shell}"/>')
    ribs = ''.join(f'<path d="M{cx + k * 15} {base} Q{cx + k * 11} {base - 64} {cx + k * 3} {base - 80}" stroke="#9AA8B8" stroke-width="0.9" fill="none"/>' for k in range(-4, 5))
    s.add(ribs)
    s.add(f'<path d="M{cx - 66} {base} Q{cx - 66} {base - 78} {cx} {base - 82} Q{cx - 20} {base - 60} {cx - 22} {base}Z" fill="#8FA2B8" opacity="0.18"/>')
    s.add(f'<rect x="{cx - 74}" y="{base - 11}" width="148" height="11" fill="{s.lin([(0, "#C7D0DB"), (1, "#8D99A8")])}"/>')
    s.add(''.join(f'<rect x="{cx - 70 + i * 10}" y="{base - 8}" width="6" height="4" fill="#6B7A8D" opacity="0.6"/>' for i in range(14)))


def platform():
    s = Scene('peron')
    s.add(f'<rect width="{PW}" height="{PH}" fill="{sc.sky(s, "#79BCEB", "#E8F4FB")}"/>')
    sun_glow(s, 214, 66)
    sc.cloud(s, 80, 64, 80)
    sc.cloud(s, 230, 118, 56)
    sc.cloud(s, 360, 40, 44)
    # Teluk Fukuoka: menara di tengah, kubah stadion, gedung Momochi di tepi air, perahu layar.
    horizon = 206
    sea(s, horizon, 292, '#93CBE6', '#4A90C2', glitter_x=330, seed=6)
    haze_city(s, horizon + 2, 21, '#C2D5E8', 0, 12, 30, 10, 20)
    dome(s, 74, 262)
    for bx, bw, bh, col, cols in [(130, 44, 64, 'dcd5ca', 3), (292, 50, 78, 'd6dde8', 3), (338, 62, 112, 'c9d4e2', 4), (180, 36, 52, 'e0d8cc', 2)]:
        top = 262 - bh
        s.add(f'<rect x="{bx}" y="{top}" width="{bw}" height="{bh}" fill="#{col}"/><rect x="{bx + bw - 5}" y="{top}" width="5" height="{bh}" fill="#FFFFFF" opacity="0.3"/><rect x="{bx}" y="{top}" width="{bw}" height="4" fill="#8AA0BB" opacity="0.5"/>')
        window_grid(s, bx + 4, top + 9, bw - 10, bh - 18, cols, max(3, bh // 16), 0.2, bx)
    tower(s, 236, 262, 46, 1.6)
    s.add(f'<rect x="0" y="258" width="{PW}" height="34" fill="{s.lin([(0, "#E8E0CE"), (1, "#CFC3A8")])}"/>')
    for sx, sy, sk in ((150, 236, 1.0), (276, 228, 0.7)):
        s.add(f'<path d="M{sx} {sy - 22 * sk} L{sx + 14 * sk} {sy - 2 * sk} H{sx} Z" fill="#FFFFFF"/><path d="M{sx - 2} {sy - 18 * sk} L{sx - 12 * sk} {sy - 2 * sk} H{sx - 2} Z" fill="#F3F6FA"/><path d="M{sx - 14 * sk} {sy} H{sx + 16 * sk} L{sx + 11 * sk} {sy + 5 * sk} H{sx - 9 * sk} Z" fill="#C0463A"/>')
    # Jalur kereta di seberang: tanggul kerikil, rel kedua, pagar dan semak, tiang listrik dengan kabel.
    s.add(f'<rect y="286" width="{PW}" height="72" fill="{s.lin([(0, "#A9B1BB"), (1, "#767F8C")])}"/>')
    rnd = random.Random(31)
    s.add(''.join(f'<circle cx="{f(rnd.uniform(0, PW))}" cy="{f(rnd.uniform(300, 354))}" r="{f(rnd.uniform(0.8, 1.8))}" fill="#5F6874" opacity="0.35"/>' for _ in range(160)))
    s.add(''.join(f'<rect x="{x}" y="324" width="5" height="16" fill="#6B5846" opacity="0.85"/>' for x in range(-3, PW, 13)))
    s.add(f'<rect y="326" width="{PW}" height="3" fill="#C6CDD6"/><rect y="336" width="{PW}" height="3" fill="#C6CDD6"/>')
    s.add(f'<rect y="286" width="{PW}" height="26" fill="{s.lin([(0, "#E8E0CE"), (1, "#CFC3A8")])}"/>')
    for hx in range(-6, PW, 22):
        s.add(f'<ellipse cx="{hx + 11}" cy="302" rx="14" ry="10" fill="{s.lin([(0, "#6DB56F"), (1, "#3E8350")])}"/>')
    s.add(f'<rect y="304" width="{PW}" height="2.4" fill="#8E98A4"/><rect y="312" width="{PW}" height="2.4" fill="#8E98A4"/>')
    s.add(''.join(f'<rect x="{x}" y="300" width="2.4" height="20" fill="#7A8591"/>' for x in range(2, PW, 20)))
    for px in (44, 172, 300, 428):
        s.add(f'<rect x="{px}" y="190" width="5" height="168" fill="{s.lin([(0, "#7E8895"), (1, "#566170")], 0, 0, 1, 0)}"/>')
        s.add(f'<path d="M{px - 18} 204H{px + 23}" stroke="#566170" stroke-width="3"/>')
        s.add(''.join(f'<path d="M{px} {y}L{px + 5} {y + 14}M{px + 5} {y}L{px} {y + 14}" stroke="#7E8895" stroke-width="1"/>' for y in range(214, 340, 14)))
    wires = []
    for y0, k in ((208, 7), (222, 9)):
        pts = [44, 172, 300, 428]
        wires.append(f'M-40 {y0}' + ''.join(f'Q{(a + b) / 2} {y0 + k} {b} {y0}' for a, b in zip([-40] + pts[:-1], pts)))
    s.add(f'<path d="{" ".join(wires)}" stroke="#3A4452" stroke-width="1.1" fill="none" opacity="0.8"/>')
    # Atap peron di atas: baja, lampu, bayangan jatuh ke bawah.
    s.add(f'<rect x="0" y="0" width="{PW}" height="40" fill="{s.lin([(0, "#59616E"), (1, "#7D8794")])}"/>')
    s.add(f'<rect x="0" y="40" width="{PW}" height="46" fill="{s.lin([(0, "#1d2433", 0.42), (1, "#1d2433", 0)])}"/>')
    s.add(''.join(f'<rect x="{x}" y="0" width="3" height="40" fill="#434A55"/>' for x in range(20, PW, 60)))
    for x in (70, 200, 330):
        s.add(f'<rect x="{x - 28}" y="38" width="56" height="3" rx="1.5" fill="#FFFFFF"/><ellipse cx="{x}" cy="44" rx="44" ry="7" fill="#FFFFFF" opacity="0.38" filter="{s.blur(4)}"/>')
    # Rel dan celah peron.
    s.add(f'<rect x="0" y="356" width="{PW}" height="24" fill="{s.lin([(0, "#2A3140"), (1, "#454E5E")])}"/>')
    s.add(f'<rect x="0" y="362" width="{PW}" height="3" fill="#9AA5B2"/><rect x="0" y="372" width="{PW}" height="3" fill="#9AA5B2"/>')
    s.add(''.join(f'<rect x="{x}" y="364" width="6" height="9" fill="#6B5846"/>' for x in range(-4, PW, 14)))
    # Peron: lantai berubin dengan perspektif, jalur kuning bertitik di tepi, bayangan ke kiri bawah.
    vpx, vpy = 200, 250
    s.add(f'<rect x="0" y="380" width="{PW}" height="{PH - 380}" fill="{s.lin([(0, "#D9DEE5"), (1, "#A9B2BE")])}"/>')
    lines = []
    for x in range(-900, 1300, 74):
        t = (PH - vpy) / (380 - vpy)
        lines.append(f'M{f(vpx + (x - vpx) * 1.0)} 380L{f(vpx + (x - vpx) * t)} {PH}')
    for k in range(1, 9):
        y = 380 + (PH - 380) * (k / 8) ** 1.8
        lines.append(f'M0 {f(y)}H{PW}')
    s.add(f'<path d="{"".join(lines)}" stroke="#2B3443" stroke-opacity="0.11" stroke-width="1.3" fill="none"/>')
    s.add(f'<rect x="0" y="380" width="{PW}" height="16" fill="{s.lin([(0, "#FFD34D"), (1, "#F2BC22")])}"/>')
    s.add(f'<g fill="#C99A12" opacity="0.75">{"".join(f"<circle cx={chr(34)}{x}{chr(34)} cy={chr(34)}{y}{chr(34)} r={chr(34)}1.3{chr(34)}/>" for x in range(4, PW, 9) for y in (385, 391))}</g>')
    s.add(f'<rect x="0" y="396" width="{PW}" height="2" fill="#FFFFFF" opacity="0.75"/>')
    sc.ambient(s, 380, 14, 0.2)
    # Bangku kayu di kiri: sandaran dan dudukan di sini, sisi depan dudukan di peron-fg supaya menutupi kaki penghuninya.
    s.add('<g transform="translate(0 -52)">')
    s.add(f'<ellipse cx="100" cy="528" rx="82" ry="8" fill="#1d2433" opacity="0.26" filter="{s.blur(4)}"/>')
    s.add('<rect x="46" y="456" width="5" height="50" fill="#4A5361"/><rect x="161" y="456" width="5" height="50" fill="#4A5361"/>')
    for y0 in (462, 478):
        s.add(f'<rect x="42" y="{y0}" width="128" height="12" rx="2" fill="{s.lin([(0, "#D9A163"), (1, "#A9703B")])}"/><rect x="42" y="{y0}" width="128" height="1.6" fill="#F5D3A0"/><rect x="42" y="{y0 + 10}" width="128" height="2" fill="#000" opacity="0.18"/>')
    s.add('<path d="M38 500 H176 L171 506 H43 Z" fill="#E6B57C"/>')
    s.add('</g>')
    # Mesin minuman setinggi sekitar satu setengah kali kucing. Lantai peron sengaja lapang supaya kucing bisa berjalan lurus.
    mx, my, mw, mh = 300, 372, 86, 146
    s.add(f'<ellipse cx="{mx + mw / 2 - 8}" cy="{my + mh + 4}" rx="{mw * 0.7}" ry="9" fill="#1d2433" opacity="0.28" filter="{s.blur(4)}"/>')
    s.add(f'<rect x="{mx}" y="{my}" width="{mw}" height="{mh}" rx="9" fill="{s.lin([(0, "#EE7A70"), (1, "#C9433A")])}"/>')
    s.add(f'<rect x="{mx + 6}" y="{my + 10}" width="{mw - 12}" height="{mh * 0.5}" rx="4" fill="#FFFFFF"/>')
    cols = ['#3D7DD1', '#F2B83A', '#58B07A', '#E76F63', '#58B07A', '#3D7DD1', '#F2B83A', '#E76F63', '#3D7DD1']
    s.add(''.join(f'<rect x="{mx + 12 + (i % 3) * 22}" y="{my + 17 + (i // 3) * 27}" width="17" height="22" rx="4" fill="{c}"/>' for i, c in enumerate(cols)))
    s.add(f'<rect x="{mx + 6}" y="{my + mh * 0.62}" width="{mw - 12}" height="14" rx="3" fill="#2E3542"/><circle cx="{mx + 16}" cy="{my + mh * 0.62 + 7}" r="3" fill="#7CE3A0"/>')
    s.add(f'<rect x="{mx + 12}" y="{my + mh - 32}" width="{mw - 24}" height="20" rx="4" fill="#2E3542"/>')
    s.add(f'<rect x="{mx + mw - 7}" y="{my}" width="7" height="{mh}" rx="3" fill="#FFFFFF" opacity="0.22"/>')
    sc.vignette(s, 0.1)
    return s


def platform_fg():
    """Sisi depan bangku, menutupi kaki kucing tuan rumah yang duduk di sana."""
    s = Scene('peron-fg')
    s.add('<g transform="translate(0 -52)">')
    s.add(f'<rect x="38" y="506" width="138" height="12" rx="2" fill="{s.lin([(0, "#C98F55"), (1, "#9C6934")])}"/><rect x="38" y="506" width="138" height="1.8" fill="#F0C48C"/><rect x="38" y="516" width="138" height="2" fill="#000" opacity="0.22"/>')
    s.add('<rect x="52" y="518" width="6" height="16" fill="#4A5361"/><rect x="156" y="518" width="6" height="16" fill="#4A5361"/><rect x="48" y="532" width="14" height="3" rx="1.5" fill="#2E3542"/><rect x="152" y="532" width="14" height="3" rx="1.5" fill="#2E3542"/>')
    s.add('</g>')
    return s


def platform_pillars():
    """Tiang peron paling depan, digambar di atas kucing pengguna supaya kucing lewat di belakangnya."""
    s = Scene('peron-tiang')
    for px in (14, 386):
        s.add(f'<ellipse cx="{px - 14}" cy="{PH - 18}" rx="40" ry="9" fill="#1d2433" opacity="0.28" filter="{s.blur(4)}"/>')
        s.add(f'<rect x="{px - 8}" y="0" width="16" height="{PH - 10}" fill="{s.lin([(0, "#6E7987"), (0.4, "#BCC5CF"), (1, "#5D6878")], 0, 0, 1, 0)}"/>')
    return s


for build, name in ((platform, 'peron'), (platform_fg, 'peron-fg'), (platform_pillars, 'peron-tiang')):
    scene = build()
    (OUT / f'{name}.svg').write_text(scene.svg().replace(f'viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMax slice"', f'viewBox="0 0 {PW} {PH}"'))
