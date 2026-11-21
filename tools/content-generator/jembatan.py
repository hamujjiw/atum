"""Pemeriksa jembatan: apakah beban naik bertahap dari akhir satu kota ke awal kota berikutnya, dan dari unit ke unit
di dalam kota (permintaan pemilik; Pedoman G3, G10, G19, G32).

    python3 tools/content-generator/jembatan.py                       # f-u15 sampai h-u4, lalu antar-unit Hiroshima
    python3 tools/content-generator/jembatan.py --dari h-u17 --sampai k2-u2 --catat   # hanya dicatat, tanpa gagal
    python3 tools/content-generator/jembatan.py --md                  # tabel Markdown untuk dokumen

Ukuran tiap sesi pelajaran dan tiap unit (ulangan unit tidak dihitung):
- kata, pola, kanji baru. Per unit: butir yang dikenalkan unit itu (kata koleksi tidak dihitung) dan kanji tab Huruf
  unit itu. Per sesi: butir dan kanji yang pertama kali tampil di soal sesi itu.
- panjang kalimat: jumlah huruf kalimat Jepang di soal (tanpa tanda baca), rata-rata dan terpanjang.
- proporsi pengenalan, pemahaman, produksi, dan tugas (pengelompokan G19, tanpa soal huruf).
- bentuk kata kerja baru: bentuk (ます, て, ない, kamus, ...) yang pertama kali tampil di kalimat soal.
- porsi butir lama: dari jenis kata (bukan kemunculan, supaya pengulangan kata target tidak dihitung) di kalimat soal,
  berapa yang dikenalkan sebelum unit itu (G3), dan berapa yang berasal dari kota sebelumnya.

Aturan: ukuran beban (kata, pola, kanji, panjang kalimat, porsi produksi, bentuk kata kerja baru) tidak boleh naik
lebih dari BATAS (30 persen) dari pembandingnya, ditambah kelonggaran mutlak LONGGAR untuk angka kecil (2 pola ke 3
pola sudah 50 persen). Porsi butir lama tidak boleh turun lebih dari BATAS. Sesi dibandingkan dengan sesi sebelumnya
yang perannya sama (sesi 1, sesi 2, atau paw 4) di unit sebelumnya: beban terberat dan porsi butir lama terendah yang
sudah dilalui pengguna. Unit dibandingkan dengan unit sebelumnya. Kanji hanya dinilai per unit (kanji tab Huruf, G32);
kanji di kalimat soal selalu berfurigana dan jumlahnya per sesi hanya dicatat.
"""
import argparse
import os
import sys
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
for sub in ('mnn1', 'kota1', 'kota2', 'kota2h', 'kota4', 'tegami'):
    sys.path.insert(0, os.path.join(HERE, sub))

import build  # noqa: E402
import core  # noqa: E402
import pedoman  # noqa: E402

BATAS = 0.30
# Kelonggaran mutlak = satu langkah belajar: satu sesi kata baru (3, INTRO_MAX), satu paw pola (2), satu sesi
# Pelajari kanji (3, G32), satu pasang bentuk kata kerja (2).
LONGGAR = {'kata': 3, 'pola': 2, 'kanji': 3, 'pjg_rata': 1.5, 'pjg_maks': 3, 'produksi': 0.05, 'bentuk': 2,
           'lama': 0.05}
NAIK = ('kata', 'pola', 'kanji', 'pjg_rata', 'pjg_maks', 'produksi', 'bentuk')
TURUN = ('lama',)
JUDUL = {'kata': 'kata', 'pola': 'pola', 'kanji': 'kanji', 'pjg_rata': 'pjg rata', 'pjg_maks': 'pjg maks',
         'pengenalan': 'kenal', 'pemahaman': 'paham', 'produksi': 'produksi', 'tugas': 'tugas', 'bentuk': 'bentuk',
         'lama': 'lama', 'kota_lalu': 'kota lalu'}
PUNCT = set(core.PUNCT + '?!、。　 …')


def sentence_text(q):
    """Kalimat Jepang yang ditanyakan soal ini, atau None kalau soalnya tentang satu kata atau huruf."""
    t, p = q['type'], q.get('prompt', {})
    if t == 'L03':
        jp = p.get('jp')
    elif t == 'L02':
        jp = q.get('answer')
    elif t == 'L04':
        jp = q.get('answer') if 'id' in p and p.get('layout') != 'picture' and q.get('layout') != 'picture' else None
    elif t == 'L06':
        jp = p['jp'] if 'jp' in p else ''.join(q.get('tokens', []))
    elif t == 'L09':
        jp = p.get('before', '') + q.get('answer', '') + p.get('after', '')
    else:
        jp = None
    if not jp or not core.JP_RE.search(jp):
        return None
    return jp if t in ('L06', 'L09') or jp[-1] in '。？！?' else None


def group(q):
    if pedoman._is_letter(q):
        return 'huruf'
    t, ins = q['type'], q.get('instruction')
    if ins in pedoman.TASK_INSTR:
        return 'tugas'
    if t in ('L06', 'L07', 'L09') or ins in pedoman.FORM_INSTRS:
        return 'produksi'
    if t == 'L05':
        return 'pengenalan'
    return 'pemahaman' if sentence_text(q) else 'pengenalan'


def words(text):
    """Entri kamus untuk tiap kata di kalimat. Gabungan tanpa butir (三時, 十一時) dihitung lewat kata berbutir
    terpanjang di awalnya (三, 十), supaya angka lama di dalamnya ikut terhitung sebagai butir lama."""
    try:
        parts = core.segment(text)
    except SystemExit:
        return []
    out = []
    for tok, kind in parts:
        if kind != 'w':
            continue
        e = core.DICT.get(tok, {})
        if not e.get('item'):
            e = next((core.DICT[tok[:k]] for k in range(len(tok) - 1, 0, -1)
                      if core.DICT.get(tok[:k], {}).get('item')), e)
        out.append(e)
    return out


def role(li, si):
    return 'paw4' if li == 3 else 'sesi1' if si == 0 else 'sesi2'


def measure(units):
    """Ukuran per sesi dan per unit, berurutan sesuai kurikulum."""
    seen_items, seen_kanji, seen_forms = set(), set(), set()
    city_order = []
    sessions, per_unit = [], {}
    collect = {i for ids in core.COLLECT.values() for i in ids}
    for uid in core.UNITS:
        city = core.UNIT_CITY[uid]
        if city not in city_order:
            city_order.append(city)
        here = core.UNITS.index(uid)
        u = {'uid': uid, 'city': city, 'groups': Counter(), 'lens': [], 'types': set(), 'forms': 0}
        lessons = units[uid]['lessons']
        for li, les in enumerate(lessons):
            for si, sess in enumerate(les['sessions']):
                s = {'uid': uid, 'city': city, 'where': f'{uid} paw {li + 1} sesi {si + 1}',
                     'role': role(li, si), 'groups': Counter(), 'lens': [], 'types': set(), 'kata': 0, 'pola': 0,
                     'kanji': 0, 'bentuk': 0}
                for q in sess['questions']:
                    g = group(q)
                    if g == 'huruf':
                        continue
                    s['groups'][g] += 1
                    for item in q.get('items', []):
                        kind = item.split(':', 1)[0]
                        if kind in ('vocab', 'pattern') and item not in seen_items and item not in collect:
                            seen_items.add(item)
                            s['kata' if kind == 'vocab' else 'pola'] += 1
                    text = sentence_text(q)
                    if text:
                        s['lens'].append(sum(1 for ch in text if ch not in PUNCT))
                        entries = words(text)
                        s['types'] |= {e['item'] for e in entries if core.UNIT_OF.get(e.get('item')) in core.UNIT_CITY}
                        fresh = {e['form'] for e in entries if e.get('pos') == 'v' and e.get('form')} - seen_forms
                        s['bentuk'] += len(fresh)
                        seen_forms |= fresh
                    for text in build._strings(q):
                        for ch in core.KANJI_RE.findall(text):
                            if ch not in seen_kanji:
                                seen_kanji.add(ch)
                                s['kanji'] += 1
                u['groups'] += s['groups']
                u['lens'] += s['lens']
                u['types'] |= s['types']
                u['forms'] += s['bentuk']
                sessions.append(finish(s, here, city))
        items = [i for i in core.UNIT_ITEMS[uid] if i not in collect]
        u['kata'] = sum(1 for i in items if i.startswith('vocab:'))
        u['pola'] = sum(1 for i in items if i.startswith('pattern:'))
        u['kanji'] = len(core.UNIT_KANJI.get(uid, []))
        u['bentuk'] = u.pop('forms')
        per_unit[uid] = finish(u, here, city)
    return sessions, per_unit


def finish(m, here, city):
    total = sum(m['groups'].values()) or 1
    for g in pedoman.GROUPS:
        m[g] = m['groups'][g] / total
    m['pjg_rata'] = sum(m['lens']) / len(m['lens']) if m['lens'] else 0
    m['pjg_maks'] = max(m['lens'], default=0)
    srcs = [core.UNIT_OF[i] for i in m.pop('types')]
    m['lama'] = sum(core.UNITS.index(u) < here for u in srcs) / len(srcs) if srcs else 1
    m['kota_lalu'] = sum(core.UNIT_CITY[u] != city for u in srcs) / len(srcs) if srcs else 0
    return m


def compare(prev, cur, keys=NAIK):
    """Daftar pelanggaran `cur` terhadap pembandingnya."""
    bad = []
    for k in keys:
        limit = prev[k] * (1 + BATAS) + LONGGAR[k]
        if cur[k] > limit:
            bad.append(f'{JUDUL[k]} {fmt(k, prev[k])} -> {fmt(k, cur[k])} (batas {fmt(k, limit)})')
    for k in TURUN:
        limit = prev[k] * (1 - BATAS) - LONGGAR[k]
        if cur[k] < limit:
            bad.append(f'{JUDUL[k]} {fmt(k, prev[k])} -> {fmt(k, cur[k])} (batas {fmt(k, limit)})')
    return bad


def fmt(k, v):
    if k in ('pengenalan', 'pemahaman', 'produksi', 'tugas', 'lama', 'kota_lalu'):
        return f'{round(v * 100)}%'
    if k == 'pjg_rata':
        return f'{v:.1f}'
    return f'{v:g}' if isinstance(v, float) else str(v)


COLS = ('kata', 'pola', 'kanji', 'pjg_rata', 'pjg_maks', 'pengenalan', 'pemahaman', 'produksi', 'tugas', 'bentuk',
        'lama', 'kota_lalu')


def row(label, m, md):
    cells = [label] + [fmt(k, m[k]) for k in COLS]
    return '| ' + ' | '.join(cells) + ' |' if md else '  '.join(f'{c:>9}' if i else f'{c:<22}' for i, c in enumerate(cells))


def header(md):
    cells = ['', *(JUDUL[k] for k in COLS)]
    if md:
        return '| ' + ' | '.join(cells) + ' |\n|' + ' --- |' * len(cells)
    return '  '.join(f'{c:>9}' if i else f'{c:<22}' for i, c in enumerate(cells))


def span(uids, start, end):
    i, j = uids.index(start), uids.index(end)
    return uids[i:j + 1]


def check(label, units_span, sessions, per_unit, md, only_note):
    """Cetak tabel unit dan sesi untuk rentang unit, kembalikan jumlah pelanggaran."""
    print(f'\n## {label}\n' if md else f'\n=== {label} ===')
    print(header(md))
    problems = []
    for n, uid in enumerate(units_span):
        print(row(uid, per_unit[uid], md))
        if n:
            problems += [f'unit {uid}: {b}' for b in compare(per_unit[units_span[n - 1]], per_unit[uid])]
    chosen = [s for s in sessions if s['uid'] in units_span]
    for n, uid in enumerate(units_span[1:], 1):
        before = [s for s in chosen if s['uid'] == units_span[n - 1]]
        for s in (s for s in chosen if s['uid'] == uid):
            same = [b for b in before if b['role'] == s['role']]
            if not same:
                continue
            base = {k: max(b[k] for b in same) for k in NAIK}
            base['lama'] = min(b['lama'] for b in same)
            keys = tuple(k for k in NAIK if k != 'kanji')
            problems += [f'{s["where"]} ({s["role"]}): {b}' for b in compare(base, s, keys)]
    if not md:
        print('\nper sesi:')
        for s in chosen:
            print(row(s['where'].replace(' paw ', ' p').replace(' sesi ', 's'), s, md))
    kind = 'catatan' if only_note else 'pelanggaran'
    print(f'\n{len(problems)} {kind}' + (':' if problems else ''))
    for p in problems:
        print(f'- {p}' if md else f'  {p}')
    return 0 if only_note else len(problems)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dari')
    ap.add_argument('--sampai')
    ap.add_argument('--catat', action='store_true', help='hanya catat, tidak gagal')
    ap.add_argument('--md', action='store_true')
    args = ap.parse_args()
    build.run_specs()
    units = build.rendered()[0]
    sessions, per_unit = measure(units)
    uids = list(core.UNITS)
    if args.dari:
        return 1 if check(f'{args.dari} sampai {args.sampai}', span(uids, args.dari, args.sampai), sessions,
                          per_unit, args.md, args.catat) else 0
    bad = check('Fukuoka ke Hiroshima (f-u15 sampai h-u4)', span(uids, 'f-u15', 'h-u4'), sessions, per_unit,
                args.md, False)
    bad += check('Antar-unit Hiroshima (h-u1 sampai h-u18)', span(uids, 'h-u1', 'h-u18'), sessions, per_unit,
                 args.md, False)
    check('Hiroshima ke Okayama lama (h-u17 sampai k2-u2), dicatat saja', span(uids, 'h-u17', 'k2-u2'), sessions,
          per_unit, args.md, True)
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
