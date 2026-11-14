"""Pemeriksa naskah surat Tegami (dipakai saat menulis naskah, sebelum generator surat ada).

Setiap token surat harus sudah muncul di konten pelajaran sampai unit batas surat itu. Token dipotong lewat
glosarium dan butir kata (bentuk kana, kanji, dan ubahan); huruf yang tidak dikenal digabung jadi potongan dan
dicari di teks pelajaran. Jalankan: python3 tools/content-generator/tegami/check_naskah.py
"""
import json, re, sys, os, glob
ROOT = '/home/user/atum/content'
stages = json.load(open(f'{ROOT}/stages.json'))
order = []          # (unit_id, city, stage_id, tahap_no)
for st in stages['stages']:
    for u in st['units']:
        order.append((u['id'], st.get('city'), st['id']))
pos = {u: i for i, (u, _, _) in enumerate(order)}
JP = re.compile(r'[぀-ヿ一-鿿]')
def strings(o):
    if isinstance(o, str):
        if JP.search(o): yield o
    elif isinstance(o, dict):
        for v in o.values(): yield from strings(v)
    elif isinstance(o, list):
        for v in o: yield from strings(v)
unit_text = {}
for u, _, _ in order:
    f = f'{ROOT}/units/{u}.json'
    unit_text[u] = '\n'.join(strings(json.load(open(f)))) if os.path.exists(f) else ''
gl = json.load(open(f'{ROOT}/glossary.json'))
gl = gl if isinstance(gl, list) else list(gl.values())
surf = {}
for e in gl:
    surf.setdefault(e['jp'], e)
items = json.load(open(f'{ROOT}/items.json'))
items = items if isinstance(items, list) else list(items.values())
for e in items:
    if e.get('type') not in ('vocab',): continue
    for k in ('jp', 'kanji', 'kana'):
        v = e.get(k)
        if v and JP.search(v) and len(v) < 12: surf.setdefault(v, e)
first = {}
for s in surf:
    for u, _, _ in order:
        if s in unit_text[u]:
            first[s] = u; break
KANA_OK = set('、。？！「」ー・ 　')
def tokenize(text):
    toks, i = [], 0
    keys = sorted(surf, key=len, reverse=True)
    while i < len(text):
        c = text[i]
        if c in KANA_OK: toks.append((c, 'punct')); i += 1; continue
        for k in keys:
            if text.startswith(k, i):
                toks.append((k, 'word')); i += len(k); break
        else:
            toks.append((c, 'unknown')); i += 1
    return toks
def check(name, limit_unit, paras, allow=(), names=()):
    lim = pos[limit_unit]; bad = []; chars = 0; ntok = 0; known = 0
    seen_text = '\n'.join(unit_text[u] for u, _, _ in order[:lim + 1])
    for p in paras:
        t = p
        for n in names: t = t.replace(n, '＊')
        toks = tokenize(t)
        # Gabungkan huruf yang tidak dikenal jadi satu potongan, lalu cari potongan itu (dengan token di kiri dan
        # kanannya) di teks pelajaran sampai unit batas: bentuk ubahan seperti ついたら dinilai dari pemakaiannya.
        i = 0
        while i < len(toks):
            tok, kind = toks[i]
            if tok == '＊' or kind == 'punct': i += 1; continue
            if kind == 'unknown':
                j = i
                while j < len(toks) and toks[j][1] == 'unknown' and toks[j][0] != '＊': j += 1
                chunk = ''.join(x for x, _ in toks[i:j])
                left = toks[i - 1][0] if i > 0 and toks[i-1][1] == 'word' else ''
                ntok += 1; chars += len(chunk)
                if chunk in allow: known += 1
                elif (left + chunk) in seen_text or (chunk in seen_text and len(chunk) >= 3): known += 1
                else: bad.append(f'?{left}{chunk}')
                i = j; continue
            ntok += 1; chars += len(tok)
            fu = first.get(tok)
            if tok in allow or (fu is not None and pos[fu] <= lim): known += 1
            else: bad.append(f'{tok}({fu})')
            i += 1
    pct = 100 * known / max(ntok, 1)
    print(f'{name}: {chars} kar, {ntok} token, dikenal {pct:.0f}%, masalah: {bad}')
    return bad
NAMES = ['クロ', 'ミコ', 'アトム', 'エース', 'モチ', 'ひろしま', 'ふくおか', 'おかやま', 'くらしき']

if __name__ == '__main__':
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import naskah
    total = 0
    for letter in naskah.LETTERS + getattr(naskah, 'LETTERS_KOBE', []):
        total += len(check(letter['id'], letter['limit'], [p[0] for p in letter['paras']], names=NAMES))
        frame, _, _, model, accept = letter['reply']
        total += len(check(letter['id'] + ' balasan', letter['limit'], [frame.replace('へ', '') + '。', model, *accept], names=NAMES))
    print('Total masalah:', total)
    sys.exit(1 if total else 0)
