"""Pemeriksa Pedoman Kurikulum (G4, G16, G19, G20, G21) atas soal yang sudah dibangun di core.OUT.

Dipanggil build.py setelah run_specs(). Kota yang ditulis dengan `city(..., strict=True)` ditolak bila ada
pelanggaran; kota lain hanya diberi peringatan yang diringkas di akhir build. audit.py memakai `analyze()` untuk
laporan angka per kota. Semua pemeriksaan membaca keluaran akhir (OUT), jadi berlaku sama untuk semua spesifikasi.
"""
import re
from collections import Counter, defaultdict

import core

KOSOADO = ('これ', 'それ', 'あれ', 'この', 'その', 'あの', 'ここ', 'そこ', 'あそこ', 'こちら', 'そちら', 'あちら')
KOSOADO_ID = re.compile(r'\b(ini|itu|sini|situ|sana)\b', re.I)
TASK_INSTR = {'Pilih kalimat yang pas', 'Pilih jawaban yang pas'}
FORM_INSTRS = {i for i, _ in core.FORM_INSTR.values()}
# Rentang proporsi G19 (persen): pengenalan, pemahaman, produksi (terbimbing dan produksi), tugas.
PROPORTION = {
    'sesi1': ((25, 35), (35, 45), (15, 25), (0, 10)),
    'sesi2': ((10, 20), (25, 35), (30, 40), (15, 25)),
    'paw4': ((0, 10), (20, 30), (20, 30), (40, 50)),
    'ulangan': ((0, 15), (25, 35), (20, 30), (30, 100)),
}
GROUPS = ('pengenalan', 'pemahaman', 'produksi', 'tugas')
DEMO_WORDS = ('これ', 'それ', 'あれ', 'この', 'その', 'あの', 'ここ', 'そこ', 'あそこ')


def _norm_id(text):
    return re.sub(r'[^\w ]', '', text.lower()).strip()


def _sent_maps():
    by_jp = {}
    for s in core.ALL_SENTS:
        by_jp.setdefault(s.jp, s)
    return by_jp


def _is_letter(q):
    return bool(q['items']) and all(i.startswith('kana:') for i in q['items'])


def _sent_jp(q, sents):
    """Teks Jepang kalimat yang ditanyakan soal ini, atau None kalau soalnya tentang satu kata atau huruf."""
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
    return jp if jp in sents else None


def _group(q, sents):
    if _is_letter(q):
        return 'huruf'
    t = q['type']
    ins = q.get('instruction')
    if ins in TASK_INSTR:
        return 'tugas'
    if t in ('L06', 'L07', 'L09') or ins in FORM_INSTRS:
        return 'produksi'
    if t == 'L05':
        return 'pengenalan'
    return 'pemahaman' if _sent_jp(q, sents) else 'pengenalan'


def _question_lists():
    """(uid, lesson, session, questions) berurutan di semua unit, tanpa ulangan."""
    for uid in core.UNITS:
        for li, les in enumerate(core.OUT['units'][uid]['lessons']):
            for si, sess in enumerate(les['sessions']):
                yield uid, li, si, len(les['sessions']), sess['questions'], sess.get('cards') or []


def _item_kind(item):
    return item.split(':', 1)[0]


def _tokens_known(text, known):
    """Item kosakata dan pola dari kalimat Jepang `text` yang belum ada di `known` (kosong kalau semua dikenal)."""
    try:
        parts = core.segment(text)
    except SystemExit:
        return []
    out = []
    for tok, kind in parts:
        if kind != 'w':
            continue
        item = core.DICT.get(tok, {}).get('item')
        if item and item.startswith('vocab:') and item not in known:
            out.append(tok)
    return out


def analyze():
    """Kembalikan {'violations': [(kota, kode, uid, lokasi, pesan)], 'stats': {kota: {...}}}."""
    sents = _sent_maps()
    viol = []
    stats = defaultdict(lambda: defaultdict(list))
    seen_items = set()
    unit_sent_count = defaultdict(Counter)
    paw_sents = defaultdict(set)
    paw_fresh = defaultdict(set)

    def add(uid, code, where, msg):
        viol.append((core.UNIT_CITY[uid], code, uid, where, msg))

    for uid, li, si, nsess, qs, cards in _question_lists():
        cid = core.UNIT_CITY[uid]
        st = stats[cid]
        where = f'{uid} paw {li + 1} sesi {si + 1}'
        sess_seen_before = set(seen_items)
        known = set(seen_items)
        for c in cards:
            known.update(c.get('items', []))
        counts = Counter()
        new_pat = []
        groups = Counter()
        sent_qs = defaultdict(list)
        letters = 0
        fresh = set()
        for n, q in enumerate(qs):
            g = _group(q, sents)
            groups[g] += 1
            if g == 'huruf':
                letters += 1
            sj = _sent_jp(q, sents)
            if sj:
                sent_qs[sj].append(n)
            for it in q['items']:
                if _item_kind(it) == 'kana':
                    continue
                counts[it] += 1
                if it not in sess_seen_before:
                    fresh.add(it)
                    if it.startswith('pattern:') and it not in new_pat:
                        new_pat.append(it)
            _check_question(q, n, uid, where, sents, known, add)
            known.update(q['items'])
        # G16
        for it, c in counts.items():
            if it.startswith('vocab:') and c > 4:
                add(uid, 'G16-kata', where, f'{it} muncul {c} kali (batas 4)')
            elif it.startswith('pattern:') and it not in new_pat and c > 4:
                add(uid, 'G16-pola-lama', where, f'{it} muncul {c} kali (batas 4)')
        for it in new_pat:
            idx = [n for n, q in enumerate(qs) if it in q['items']]
            distinct = {_sent_jp(qs[n], sents) or f'#{n}' for n in idx}
            if len(idx) > 6:
                add(uid, 'G16-pola-baru', where, f'{it} muncul {len(idx)} kali di sesi perkenalannya (batas 6)')
            elif len(distinct) < min(4, len(idx)):
                add(uid, 'G16-pola-baru', where, f'{it}: hanya {len(distinct)} kalimat berbeda (minimal 4)')
        for sj, idx in sent_qs.items():
            if len(idx) > 2:
                add(uid, 'G16-kalimat-sesi', where, f'kalimat {sj} muncul {len(idx)} kali (batas 2)')
            elif len(idx) == 2 and idx[1] - idx[0] <= 3:
                add(uid, 'G16-kalimat-sesi', where, f'kalimat {sj} diulang terlalu dekat (jarak {idx[1] - idx[0]})')
            unit_sent_count[uid][sj] += len(idx)
        if letters > 3:
            add(uid, 'G16-huruf', where, f'{letters} soal huruf (batas 3)')
        if li < 3 and not fresh:
            add(uid, 'G16-tanpa-baru', where, 'sesi tanpa butir baru')
        if si == 1:
            asked = list(sent_qs)
            unseen = [x for x in asked if x not in paw_sents[(uid, li)]]
            if asked and len(unseen) * 2 < len(asked):
                add(uid, 'G16-sesi2', where, f'hanya {len(unseen)} dari {len(asked)} kalimat yang baru (minimal 50%)')
        paw_sents[(uid, li)].update(sent_qs)
        paw_fresh[(uid, li)] |= fresh
        # G19
        non_letter = sum(v for k, v in groups.items() if k != 'huruf')
        row = 'paw4' if li == 3 else ('sesi1' if si == 0 else 'sesi2')
        _check_proportion(uid, where, groups, non_letter, PROPORTION[row], add)
        l6 = [n for n, q in enumerate(qs) if q['type'] == 'L06']
        if len(l6) > 3:
            add(uid, 'G19-L06', where, f'{len(l6)} soal susun (batas 3)')
        for it in new_pat:
            first = next(n for n, q in enumerate(qs) if it in q['items'])
            if qs[first]['type'] == 'L06':
                add(uid, 'G19-L06', where, f'soal pertama pola baru {it} adalah soal susun')
        if sum(1 for q in qs if q['type'] == 'L05') > 1:
            add(uid, 'G19-L05', where, 'lebih dari 1 soal pasangkan')
        # G4: sesi terakhir paw
        if si == nsess - 1:
            tasks = sum(1 for q in qs if _group(q, sents) == 'tugas')
            if tasks < 2:
                add(uid, 'G4', where, f'{tasks} soal bukti di sesi terakhir paw (minimal 2)')
        # statistik
        top = max(counts.values()) if counts else 0
        st['top'].append(top)
        st['six'].append(1 if top >= 6 else 0)
        st['nonew'].append(0 if fresh else 1)
        if si < 2:
            for k in GROUPS:
                st[f'{"s1" if si == 0 else "s2"}-{k}'].append(
                    groups[k] * 100 / non_letter if non_letter else 0)
        seen_items.update(it for q in qs for it in q['items'])
    for (uid, li), got in paw_fresh.items():
        stats[core.UNIT_CITY[uid]]['paw-nonew'].append(0 if got else 1)
    for uid in core.UNITS:
        cnt = unit_sent_count[uid]
        for sj, c in cnt.items():
            if c > 4:
                add(uid, 'G16-kalimat-unit', uid, f'kalimat {sj} muncul {c} kali di unit (batas 4)')
        stats[core.UNIT_CITY[uid]]['unit-top'].append(max(cnt.values()) if cnt else 0)
    for uid, clash in core.LETTER_PAIRS:
        add(uid, 'G27-huruf-mirip', uid, f'huruf mirip dikenalkan di satu sesi: {clash}')
    _check_kanji(add)
    _check_tests(sents, viol, stats)
    _check_translations(sents, viol)
    return {'violations': viol, 'stats': stats}


def _check_kanji(add):
    """G34: kanji dikenalkan di unit yang belum punya kata dikenal yang memakainya."""
    for uid in core.UNITS:
        idx = core.UNITS.index(uid)
        for kid in core.UNIT_KANJI.get(uid, []):
            ch = kid[6:]
            used = any(i['type'] == 'vocab' and core.unit_index(core.UNIT_OF.get(i['id'], '')) in range(0, idx + 1)
                       and ch in (i.get('kanji') or i['jp']) for i in core.ITEMS.values())
            used = used or any(ch in form and core.unit_index(u) <= idx for form, u in core.KANJI_FORMS.values())
            if not used:
                add(uid, 'G34-kanji-tanpa-kata', uid, f'kanji {ch} belum punya kata dikenal yang memakainya')


def _check_proportion(uid, where, groups, total, ranges, add):
    if not total:
        return
    tol = 50 / total
    for k, (lo, hi) in zip(GROUPS, ranges):
        pct = groups[k] * 100 / total
        if pct < lo - tol or pct > hi + tol:
            add(uid, 'G19-proporsi', where, f'{k} {pct:.0f}% (rentang {lo}-{hi}%)')


def _check_tests(sents, viol, stats):
    for uid in core.UNITS:
        test = core.OUT['units'][uid].get('test')
        if not test:
            continue
        qs = test['questions']
        groups = Counter(_group(q, sents) for q in qs)
        total = sum(v for k, v in groups.items() if k != 'huruf')
        cid = core.UNIT_CITY[uid]
        _check_proportion(uid, f'{uid} ulangan', groups, total, PROPORTION['ulangan'],
                          lambda u, c, w, m: viol.append((cid, c, u, w, m)))


def _check_question(q, n, uid, where, sents, known, add):
    here = f'{where} soal {n + 1}'
    t, p = q['type'], q.get('prompt', {})
    ins = q.get('instruction')
    # G21: soal bentuk wajib punya explanation.
    form = ins in FORM_INSTRS or ins == core.PARTICLE_INSTR
    if t == 'L09' and ins != core.PARTICLE_INSTR:
        blank = q.get('answer', '')
        form = form or blank in DEMO_WORDS
    if form and not q.get('explanation'):
        add(uid, 'G21', here, 'soal bentuk tanpa explanation')
    # G20 no. 3: prompt satu frasa benda untuk produksi 〜です
    if t in ('L06', 'L07') and 'id' in p and 'jp' not in p and not q.get('context'):
        words = core.id_words(p['id'])
        toks = q.get('tokens') or []
        if len(words) <= 2 and toks[-1:] == ['です'] and not q.get('alternatives_jp'):
            add(uid, 'G20-satu-frasa', here, f'prompt "{p["id"]}" hanya satu frasa untuk 〜です')
    # G20 no. 4: jawaban setara tidak dipakai sebagai pengecoh
    alts = set(q.get('alternatives_jp') or [])
    if alts and any(c in alts for c in q.get('choices', [])):
        add(uid, 'G20-alt-pengecoh', here, 'alt_jp dipakai sebagai pengecoh')
    # G20 no. 5: pengecoh hampir sama dengan jawaban
    if t in ('L02', 'L04', 'L09') and not _is_letter(q) and q.get('answer') and q.get('choices'):
        ref = _near_key(q['answer'])
        for c in q['choices']:
            if c != q['answer'] and ref and _near_key(c) == ref:
                add(uid, 'G20-pengecoh-mirip', here, f'pengecoh "{c}" hampir sama dengan jawaban "{q["answer"]}"')
    # G20 no. 9: pengecoh belum dikenal
    if t in ('L02', 'L04') and not _is_letter(q) and q.get('choices') and q.get('answer'):
        for c in q['choices']:
            if c == q['answer']:
                continue
            bad = _tokens_known(c, known | set(q['items']))
            if bad:
                add(uid, 'G20-pengecoh-baru', here, f'pengecoh "{c}" memuat kata yang belum dikenal: {bad}')
    # G20 no. 7: pengecoh arti kalimat yang juga benar (teks Indonesia sama dengan jawaban)
    if t == 'L03' and p.get('jp') in sents and q.get('choices'):
        ref = _norm_id(q['answer'])
        for c in q['choices']:
            if c != q['answer'] and _norm_id(c) == ref:
                add(uid, 'G20-arti-benar', here, f'pengecoh "{c}" sama dengan jawaban')
    if t == 'L04' and 'id' in p and 'jp' not in p:
        ref = _norm_id(p['id'])
        for c in q.get('choices', []):
            s = sents.get(c)
            if s and c != q.get('answer') and _norm_id(s.id) == ref:
                add(uid, 'G20-arti-benar', here, f'pengecoh "{c}" punya arti yang sama dengan prompt')


def _near_key(text):
    s = re.sub(r'[。、？！…「」\s]', '', text)
    s = s.replace('はい', '').replace('です', '')
    return ''.join(sorted(s))


def _check_translations(sents, viol):
    """G20 no. 1, 2, dan 6 pada kalimat (S), per kota."""
    by_text = defaultdict(dict)
    for s in core.ALL_SENTS:
        uid = s.unit
        if uid not in core.UNIT_CITY or s.focus:
            continue
        cid = core.UNIT_CITY[uid]
        jp = s.jp.replace('ここのつ', '').replace('こちらこそ', '').replace('ねこの', '').replace('おこのみ', '').replace('はこの', '').replace('これから', '')
        has_k = any(k in jp for k in KOSOADO)
        # "hari ini", "minggu ini", dan sejenisnya adalah kata waktu (今日, 今週), bukan kata tunjuk.
        idt = re.sub(r'\b(hari|minggu|malam|pagi|siang|sore|bulan|tahun) ini\b', '', s.id, flags=re.I)
        has_id = bool(KOSOADO_ID.search(idt))
        if not getattr(s, 'topic_itu', False):
            if has_id and not has_k:
                viol.append((cid, 'G20-kata-tunjuk', uid, s.jp, f'"{s.id}" memuat ini/itu/sini/sana tanpa kata tunjuk'))
            elif has_k and not has_id:
                viol.append((cid, 'G20-kata-tunjuk', uid, s.jp, f'"{s.id}" tanpa kata tunjuk padahal Jepangnya memuat'))
        if 'ありがとう' in s.jp:
            polite = 'ございま' in s.jp
            if polite and re.search(r'makasih', s.id, re.I):
                viol.append((cid, 'G20-sopan', uid, s.jp, f'"{s.id}": bentuk sopan harus "Terima kasih"'))
            if not polite and re.search(r'terima kasih', s.id, re.I):
                viol.append((cid, 'G20-sopan', uid, s.jp, f'"{s.id}": bentuk santai harus "Makasih"'))
        by_text[cid].setdefault(_norm_id(s.id), set()).add(s.jp)
    for cid, texts in by_text.items():
        for text, jps in texts.items():
            if len(jps) > 1:
                viol.append((cid, 'G20-satu-teks', '-', text, f'satu teks Indonesia, {len(jps)} kalimat: {sorted(jps)}'))


def by_city(result):
    out = defaultdict(Counter)
    for cid, code, *_ in result['violations']:
        out[cid][code] += 1
    return out


def enforce(strict_cities):
    """Tolak build untuk kota strict yang melanggar; kembalikan peringatan kota lain untuk dicetak."""
    result = analyze()
    bad = [v for v in result['violations'] if v[0] in strict_cities]
    if bad:
        for cid, code, uid, where, msg in bad[:40]:
            print(f'{code} [{cid}] {where}: {msg}')
        raise SystemExit(f'{len(bad)} pelanggaran Pedoman di kota strict')
    return result


def print_summary(result):
    counts = by_city(result)
    if not counts:
        return
    print('\nPeringatan Pedoman (kota tanpa strict):')
    for cid, c in counts.items():
        print(f'  {cid}: {sum(c.values())} ({", ".join(f"{k} {v}" for k, v in sorted(c.items()))})')


def median(xs):
    xs = sorted(xs)
    return xs[len(xs) // 2] if xs else 0


def print_audit(result):
    """Bagian audit.py: angka per kota untuk dibandingkan dengan Restrukturisasi bagian 1.3 dan 1.6."""
    counts = by_city(result)
    print('\nPedoman per kota (G4, G16, G19, G20):')
    for cid, st in result['stats'].items():
        c = counts[cid]
        n = len(st['top'])
        paws = len(st['paw-nonew'])
        print(f'\n{cid}: {paws} paw, {n} sesi')
        print(f'  butir paling sering di satu sesi, median: {median(st["top"])}')
        print(f'  sesi dengan butir muncul 6 kali atau lebih: {sum(st["six"])} ({sum(st["six"]) * 100 // max(n, 1)}%)')
        print(f'  kalimat paling sering di satu unit, paling banyak: {max(st["unit-top"], default=0)} kali')
        print(f'  sesi tanpa butir baru: {sum(st["nonew"])}; paw tanpa butir baru: {sum(st["paw-nonew"])}')
        for tag, label in (('s1', 'sesi 1'), ('s2', 'sesi 2')):
            avg = ', '.join(f'{k} {sum(st[f"{tag}-{k}"]) / max(len(st[f"{tag}-{k}"]), 1):.0f}%' for k in GROUPS)
            print(f'  proporsi {label} (rata-rata): {avg}')
        print(f'  paw tanpa soal bukti (G4): {c["G4"]} dari {paws}')
        g20 = sum(v for k, v in c.items() if k.startswith('G20'))
        g16 = sum(v for k, v in c.items() if k.startswith('G16'))
        print(f'  pelanggaran G20: {g20} ({_fmt(c, "G20")})')
        print(f'  pelanggaran G16: {g16} ({_fmt(c, "G16")})')
        print(f'  pelanggaran G19: {sum(v for k, v in c.items() if k.startswith("G19"))}, G21: {c["G21"]}')


def _fmt(c, prefix):
    return ', '.join(f'{k[len(prefix) + 1:]} {v}' for k, v in sorted(c.items()) if k.startswith(prefix))
