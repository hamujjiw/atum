"""Ambil garis tengah goresan hanzi (Make Me a Hanzi, izin Arphic) lalu ubah ke kotak 109 seperti goresan KanjiVG.

Pakai: python3 -I goresan.py <folder data hanzi-writer> <keluaran.json>"""
import json
import sys
from pathlib import Path

HANZI = '你好我叫您见再他她吗'
SKALA = 109 / 1024


def jalur(titik):
    p = [(round(x * SKALA, 1), round((900 - y) * SKALA, 1)) for x, y in titik]
    d = f'M{p[0][0]} {p[0][1]}'
    for i in range(len(p) - 1):
        a, b, c, e = p[max(i - 1, 0)], p[i], p[i + 1], p[min(i + 2, len(p) - 1)]
        k1 = (b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6)
        k2 = (c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6)
        d += f'C{k1[0]:.1f} {k1[1]:.1f} {k2[0]:.1f} {k2[1]:.1f} {c[0]} {c[1]}'
    return d


data = {h: [jalur(m) for m in json.loads((Path(sys.argv[1]) / f'{h}.json').read_text())['medians']] for h in HANZI}
Path(sys.argv[2]).write_text(json.dumps(data, ensure_ascii=False))
