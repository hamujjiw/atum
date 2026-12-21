"""Pecah Fukuoka (Paw 1-18) dan Hiroshima (Paw 19-36) menjadi masing-masing 24 Paw (total 48 Paw N5)
serta seimbangkan kartu tiap jari agar semua jari di seluruh Paw N5 maksimal 4 sesi.

Keputusan pemilik (15 Desember 2026):
- Fukuoka 18 -> 24 Paw (memecah 6 Paw terberat: 4, 10, 11, 14, 16, 17).
- Hiroshima 18 -> 24 Paw (memecah 6 Paw terberat: 20, 23, 24, 25, 28, 30).
- N4 dan N3 bergeser +12 (Okayama 49-72, Kobe 73-96, Osaka 97-120, Kyoto 121-144, Nagoya 145-168).
- Nol kata hilang, nol pola hilang, nol rekaman suara Azure baru.
"""
import copy
import re
import json
import os

_CLIPS_CACHE = None


def _known_clips():
    global _CLIPS_CACHE
    if _CLIPS_CACHE is None:
        root = os.path.normpath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
        path = os.path.join(root, 'src', 'assets', 'voice', 'index.json')
        _CLIPS_CACHE = set(json.load(open(path, encoding='utf-8')).get('clips', {}).keys())
    return _CLIPS_CACHE


def _has_recorded_clip(line):
    from ejaan import kana_of
    clips = _known_clips()
    jp = line.get('jp', '')
    return jp in clips or kana_of(jp) in clips

FUKUOKA_SPLITS = (4, 10, 11, 14, 16, 17)
HIROSHIMA_SPLITS = (20, 23, 24, 25, 28, 30)
N5_SPLITS = frozenset(FUKUOKA_SPLITS + HIROSHIMA_SPLITS)


def _build_old_to_new():
    mapping = {}
    cur = 1
    for old_n in range(1, 37):
        if old_n in N5_SPLITS:
            mapping[old_n] = [cur, cur + 1]
            cur += 2
        else:
            mapping[old_n] = [cur]
            cur += 1
    assert cur == 49, cur
    for old_n in range(37, 157):
        mapping[old_n] = [old_n + 12]
    return mapping


OLD_TO_NEW = _build_old_to_new()
NEW_TO_OLD = {new_n: old_n for old_n, news in OLD_TO_NEW.items() for new_n in news}

# Konfigurasi 12 Paw yang dipecah: (judul A, judul B, pola A, pola B, langkah A, langkah B, kanji A, kanji B).
SPLIT_SPECS = {
    4: {
        'titles': (
            ('Hitung barang satu sampai sepuluh', 'Count items from one to ten'),
            ('Satuan benda dan jumlah orang', 'Counters and counting people'),
        ),
        'patterns': (['tsu'], ['counter', 'people']),
        'steps': (['one', 'two'], ['three', 'four']),
        'carriers': (['一', '二', '三', '四'], ['五', '六', '七', '八']),
    },
    10: {
        'titles': (
            ('Baca jam dan waktu kegiatan', 'Tell time and schedule'),
            ('Baca tanggal, bulan, dan umur', 'Read dates, months, and age'),
        ),
        'patterns': (['ji', 'when'], ['date', 'age']),
        'steps': (['one', 'two'], ['three', 'four']),
        'carriers': (['時', '分', '半'], ['日', '月', '年']),
    },
    11: {
        'titles': (
            ('Ceritakan kebiasaan sehari-hari', 'Talk about daily habits'),
            ('Ceritakan yang jarang atau tidak dilakukan', 'Talk about what you rarely or never do'),
        ),
        'patterns': (['freq'], ['masen', 'amari']),
        'steps': (['one'], ['two', 'three']),
        'carriers': (['毎', '朝', '夜'], []),
    },
    14: {
        'titles': (
            ('Pergi dan pulang ke tujuan', 'Go and return to a destination'),
            ('Datang dan berangkat dari tempat asal', 'Come and depart from a place'),
        ),
        'patterns': (['ni-iku', 'he-iku'], ['kara-kuru']),
        'steps': (['one', 'two'], ['three']),
        'carriers': (['行'], ['来']),
    },
    16: {
        'titles': (
            ('Ajak teman melakukan kegiatan', 'Invite a friend to do something'),
            ('Tawarkan bantuan dan pilih opsi', 'Offer help and choose options'),
        ),
        'patterns': (['masenka', 'mashou'], ['mashouka', 'ka', 'to-ya']),
        'steps': (['one'], ['two', 'three']),
        'carriers': (['見'], []),
    },
    17: {
        'titles': (
            ('Ceritakan kegiatan yang sudah dilakukan', 'Talk about what you did'),
            ('Ceritakan yang belum dilakukan dan asal kedatangan', 'Talk about what you did not do and where you came from'),
        ),
        'patterns': (['mashita'], ['masendeshita', 'kara-kimashita']),
        'steps': (['one'], ['two', 'three']),
        'carriers': ([], []),
    },
    20: {
        'titles': (
            ('Ceritakan keadaan badan dan sakit', 'Describe how your body feels'),
            ('Ceritakan sifat lampau dan gabungkan sifat', 'Describe past states and link adjectives'),
        ),
        'patterns': (['itai'], ['i-past', 'adj-link']),
        'steps': (['one'], ['two', 'three']),
        'carriers': (['目'], []),
    },
    23: {
        'titles': (
            ('Minta tolong dengan 〜てください', 'Make polite requests with -te kudasai'),
            ('Bentuk て Grup 1 dan arah di stasiun', 'Group 1 te-form and station directions'),
        ),
        'patterns': (['te-kudasai'], ['te-form']),
        'steps': (['one'], ['two', 'three']),
        'carriers': (['今', '休'], ['入', '出']),
    },
    24: {
        'titles': (
            ('Minta izin dan pahami larangan', 'Ask permission and understand rules'),
            ('Urutan kegiatan dan arah mata angin', 'Sequence actions and compass directions'),
        ),
        'patterns': (['temoii', 'tewa-ikemasen'], ['te-seq']),
        'steps': (['one', 'two'], ['three']),
        'carriers': ([], ['東', '西', '北', '南', '口']),
    },
    25: {
        'titles': (
            ('Ceritakan yang sedang berlangsung', 'Describe actions in progress'),
            ('Ceritakan keadaan dan apa yang diketahui', 'Describe ongoing states and what you know'),
        ),
        'patterns': (['te-imasu'], ['te-state', 'shitte']),
        'steps': (['one'], ['two', 'three']),
        'carriers': (['書', '読'], []),
    },
    28: {
        'titles': (
            ('Sampaikan larangan lembut', 'Make gentle negative requests'),
            ('Sampaikan kewajiban dan pengecualian', 'Express obligations and exceptions'),
        ),
        'patterns': (['naide'], ['nakereba', 'nakutemo']),
        'steps': (['one'], ['two', 'three']),
        'carriers': (['魚', '花', '子'], []),
    },
    30: {
        'titles': (
            ('Ceritakan pengalaman pernah mencoba', 'Talk about past experiences'),
            ('Ceritakan urutan dan perubahan keadaan', 'Describe sequences and changes'),
        ),
        'patterns': (['ta-koto'], ['te-kara', 'ni-naru']),
        'steps': (['one'], ['two', 'three']),
        'carriers': (['空'], []),
    },
}


def _text(id_text, en_text):
    return {'id': id_text, 'en': en_text}


def _words_in_card(card):
    if 'words' in card:
        return list(card['words'])
    if 'pattern' in card:
        return [w for ex in card.get('examples', []) for w in ex.get('words', [])]
    return []


def _words_in_exercise(q, carriers_by_char=None):
    kind = q.get('kind')
    if kind == 'match':
        return list(q.get('words', []))
    if kind == 'write':
        out = list(q.get('words', []))
        if q.get('context'):
            out.extend(q['context'].get('words', []))
        return out
    if kind == 'carrier':
        out = list(q.get('choices', []))
        if q.get('target'):
            out.append(q['target'])
        return out
    if kind in ('read', 'listen'):
        out = []
        for ln in q.get('lines', []):
            out.extend(ln.get('words', []))
        for ch in q.get('choices', []):
            for ln in ch:
                out.extend(ln.get('words', []))
        return out
    return []


def _groups_of(words, words_by_key):
    """Kelompokkan kata per 4 (min 3) dengan G20: arti Indonesia dan ejaan jp tidak kembar dalam satu pasangan."""
    words = list(dict.fromkeys(words))
    if not words:
        return []
    meaning = lambda k: (words_by_key.get(k) or {}).get('meaning', {}).get('id', k)  # noqa: E731
    jp_of = lambda k: (words_by_key.get(k) or {}).get('jp', k)  # noqa: E731
    for j in range(len(words)):
        start = j - j % 4
        used_m = {meaning(w) for w in words[start:j]}
        used_jp = {jp_of(w) for w in words[start:j]}
        if meaning(words[j]) not in used_m and jp_of(words[j]) not in used_jp:
            continue
        swap = next(
            (m for m in range(j + 1, len(words))
             if meaning(words[m]) not in used_m and jp_of(words[m]) not in used_jp),
            None,
        )
        if swap is not None:
            words[j], words[swap] = words[swap], words[j]
    groups = [words[j:j + 4] for j in range(0, len(words), 4)]
    if len(groups) > 1 and len(groups[-1]) < 3:
        tail = groups.pop()
        # Pastikan tidak ada bentrok arti/jp saat digabung ke kelompok terakhir.
        prev_m = {meaning(w) for w in groups[-1]}
        prev_jp = {jp_of(w) for w in groups[-1]}
        if all(meaning(w) not in prev_m and jp_of(w) not in prev_jp for w in tail):
            groups[-1] = groups[-1] + tail
        else:
            # Pinjam 1-2 kata aman dari kelompok sebelumnya agar tail >= 3.
            need = 3 - len(tail)
            tail_m = {meaning(w) for w in tail}
            tail_jp = {jp_of(w) for w in tail}
            extras = [w for w in words if w not in tail and meaning(w) not in tail_m and jp_of(w) not in tail_jp]
            groups.append(tail + extras[:need])
    return groups


def _step_item_counts(st):
    wc = sum(len(c.get('words', [])) for c in st['cards'])
    kc = sum(1 for c in st['cards'] if 'carrier' in c)
    pc = sum(1 for c in st['cards'] if 'pattern' in c)
    return wc, kc, pc


def _step_cap(st):
    _, _, pc = _step_item_counts(st)
    # G10: 4 sesi * 3 = 12, dikurangi 1 untuk setiap kartu pola (sesi berpola maks 2 kata/kanji).
    return max(0, 12 - pc)


def _remove_word_from_cards(cards, word):
    removed_card_meta = None
    out = []
    for c in cards:
        if 'words' in c and word in c['words']:
            removed_card_meta = {k: v for k, v in c.items() if k != 'words'}
            rest = [w for w in c['words'] if w != word]
            if rest:
                out.append({**c, 'words': rest})
        else:
            out.append(c)
    return out, removed_card_meta


def _append_word_to_cards(cards, word, meta=None, before_carriers=True):
    # Sisipkan ke kartu kata terakhir (sebelum kartu kanji bila before_carriers) agar G33 tetap terpenuhi.
    word_indices = [i for i, c in enumerate(cards) if 'words' in c]
    if word_indices:
        last = word_indices[-1]
        cards[last] = {**cards[last], 'words': [*cards[last]['words'], word]}
        return
    new_card = {**(meta or {}), 'words': [word]}
    if before_carriers:
        pos = next((i for i, c in enumerate(cards) if 'carrier' in c or 'pattern' in c), len(cards))
        cards.insert(pos, new_card)
    else:
        cards.append(new_card)


def _ensure_unique_keys(paw):
    used = set()
    for st in paw['steps']:
        for q in st['exercises']:
            base = q['key']
            if base not in used:
                used.add(base)
                continue
            n = 2
            while f'{base}-{n}' in used:
                n += 1
            q['key'] = f'{base}-{n}'
            used.add(q['key'])


def _collect_valid_lines(paw, allowed_words, allowed_patterns):
    """Kumpulkan kalimat unik dari semua read/listen/pattern card di paw yang kata-katanya sudah dikenal."""
    by_jp = {}
    for st in paw['steps']:
        for c in st['cards']:
            if 'pattern' in c and c['pattern'] in allowed_patterns:
                for ln in c.get('examples', []):
                    if set(ln.get('words', [])) <= allowed_words:
                        by_jp.setdefault(ln['jp'], copy.deepcopy(ln))
        for q in st['exercises']:
            if q.get('kind') in ('read', 'listen'):
                for ch in q.get('choices', []):
                    for ln in ch:
                        if set(ln.get('words', [])) <= allowed_words:
                            clean = copy.deepcopy(ln)
                            if clean.get('pattern') not in allowed_patterns:
                                clean['pattern'] = None
                            by_jp.setdefault(clean['jp'], clean)
    return list(by_jp.values())


_YN_PREFIX = ('はい、', 'いいえ、', 'ええ、', 'うん、', 'ううん、')
_WH_WORDS = ('どう', 'なに', 'なん', '何', 'どこ', 'いつ', 'だれ', 'いくつ', 'いくら', 'どちら', 'どの', 'どんな')


def _is_question(jp):
    return jp.endswith(('か', '？', '?'))


def _is_yes_no_reply(jp):
    return jp.startswith(_YN_PREFIX)


def _is_wh_question(jp):
    return _is_question(jp) and any(w in jp for w in _WH_WORDS)


def _topic_of(line):
    from sessions import subject_of
    subj = subject_of(line)
    if subj:
        return subj
    jp = line['jp']
    idx = jp.find('は', 1)
    return jp[:idx] if idx > 0 else ''


def _pair_coherent(a, b, allow_stmt_q=False, allow_unmatched_q=False):
    ja, jb = a['jp'], b['jp']
    if _is_yes_no_reply(ja):
        return False
    if _is_yes_no_reply(jb):
        return _is_question(ja) and not _is_wh_question(ja)
    if _is_question(ja):
        if _is_question(jb):
            return False
        ta, tb = _topic_of(a), _topic_of(b)
        if ta and tb and ta != tb:
            return False
        if not allow_unmatched_q and not (ta and ta == tb):
            return False
    elif _is_question(jb) and not allow_stmt_q:
        return False
    return True


_BARE_COPULA = re.compile(r'^[^はがをにでへともか]*(です|でした)[。？！?!]?$')


_NUMBER_WORDS = {'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'hour-o',
                 'age-o', 'month-o', 'gofun', 'half', 'ichiji', 'ippun'}


def _shared_topic(a, b):
    words = (set(a.get('words', [])) & set(b.get('words', []))) - _NUMBER_WORDS
    return bool(words) or bool(a.get('pattern') and a.get('pattern') == b.get('pattern'))


def _dialog_ok(a, b):
    """Dua baris dengar harus nyambung: tanya lalu jawabannya, atau dua pernyataan utuh. Potongan jawaban
    tanpa pertanyaan (たんじょうびは五月です / 二月です) atau jam lepas (二時です / 六時に食べます) ditolak."""
    if _is_question(a['jp']):
        if not _pair_coherent(a, b, allow_unmatched_q=True):
            return False
        # Jawaban ya/tidak yang menyebut kata lain harus memakai kata dari pertanyaannya (bukan kata kerja lain).
        reply_words = set(b.get('words', [])) - {'yes', 'no'} - _NUMBER_WORDS
        if _is_yes_no_reply(b['jp']) and reply_words and not reply_words & set(a.get('words', [])):
            return False
        ta, tb = _topic_of(a), _topic_of(b)
        return not tb or ta == tb
    if _is_question(b['jp']) or _BARE_COPULA.match(a['jp']) or _BARE_COPULA.match(b['jp']):
        return False
    # Dua pernyataan harus satu topik: sepola atau berbagi kata.
    return _shared_topic(a, b) and _pair_coherent(a, b)


def _make_two_line_listen(key, lines):
    """Buat soal dengar 2 kalimat dari kalimat yang SUDAH punya rekaman Azure (0 klip baru) dengan 3 pilihan G44/G46."""
    import rapi
    from sessions import fair_choices, similar_lines, tense_only

    # Hanya pakai kalimat yang sudah punya rekaman di src/assets/voice/index.json!
    clipped = [ln for ln in lines if _has_recorded_clip(ln)]
    uniq = []
    seen_id, seen_en, seen_jp = set(), set(), set()
    for ln in clipped:
        mid, men, jp = ln['meaning']['id'], ln['meaning']['en'], ln['jp']
        if mid not in seen_id and men not in seen_en and jp not in seen_jp:
            seen_id.add(mid)
            seen_en.add(men)
            seen_jp.add(jp)
            uniq.append(ln)
    assert len(uniq) >= 3, f'{key}: butuh minimal 3 kalimat berklip unik, dapat {len(uniq)}'

    def _search(require_similar, require_coherent, require_distractor_coherent=False,
                allow_stmt_q=False, allow_unmatched_q=False):
        pool = uniq if require_similar else uniq[:10]
        for i, a in enumerate(pool):
            for j, b in enumerate(pool):
                if i == j:
                    continue
                if require_coherent and not _pair_coherent(
                        a, b, allow_stmt_q=allow_stmt_q, allow_unmatched_q=allow_unmatched_q):
                    continue
                if not _dialog_ok(a, b):
                    continue
                if require_similar:
                    c_cands = [x for k, x in enumerate(pool) if k not in (i, j)
                               and similar_lines(b, x) and not tense_only(b, x)][:4]
                    d_cands = [x for k, x in enumerate(pool) if k not in (i, j)
                               and similar_lines(a, x) and not tense_only(a, x)][:4]
                else:
                    others = [x for k, x in enumerate(pool) if k not in (i, j)][:5]
                    c_cands = others
                    d_cands = others
                for c in c_cands:
                    for d in d_cands:
                        if c['jp'] == b['jp'] or d['jp'] == a['jp']:
                            continue
                        if require_distractor_coherent and not (
                                _pair_coherent(a, c, allow_stmt_q=allow_stmt_q, allow_unmatched_q=allow_unmatched_q)
                                and _pair_coherent(d, b, allow_stmt_q=allow_stmt_q, allow_unmatched_q=allow_unmatched_q)):
                            continue
                        choices = [
                            [copy.deepcopy(a), copy.deepcopy(b)],
                            [copy.deepcopy(a), copy.deepcopy(c)],
                            [copy.deepcopy(d), copy.deepcopy(b)],
                        ]
                        cand = {'key': key, 'kind': 'listen', 'lines': copy.deepcopy(choices[0]), 'choices': choices}
                        if fair_choices(choices) and rapi.exercise_ok(cand):
                            return cand
        return None

    # Hanya tanya-jawab yang nyambung (G44): baris pertama tanya, baris kedua jawabannya. Tanpa pasangan seperti
    # itu soal tidak dibuat (None); sesi lebih pendek lebih baik daripada dialog yang tidak masuk akal.
    for params in (
        (True, True, True, False, False),
        (True, True, False, False, False),
        (False, True, True, False, False),
        (False, True, False, False, False),
        (True, True, False, False, True),
        (False, True, False, False, True),
    ):
        hit = _search(*params)
        if hit is not None:
            return hit
    return None


def _rebalance_paw(paw, prior_words, words_by_key):
    """Pastikan setiap jari Paw memenuhi kapasitas G10 <= 4 sesi dan authored match <= 2 per jari."""
    if paw['id'] == 'paw-01':
        return paw
    if paw['id'] == 'paw-02':
        # paw-02: jari 4 punya 10w + 3k = 13 (maks 12). Pindahkan 2 kata dari jari 4 ke jari 3 (0w + 1p).
        steps = {st['key']: st for st in paw['steps']}
        three, four = steps['three'], steps['four']
        moved = []
        for c in list(four['cards']):
            if 'words' in c and len(moved) < 2:
                take = c['words'][:2 - len(moved)]
                c['words'] = c['words'][len(take):]
                moved.extend(take)
                if not c['words']:
                    four['cards'].remove(c)
        if moved:
            three['cards'].insert(0, {'words': moved})
        # Pastikan match di jari 4 tidak terlalu banyak (pindahkan 1 match berlebih jika perlu tidak diperlukan: 3 match di 4 sesi aman).
        return paw

    carriers_by_char = {c['char']: c for c in paw.get('carriers', [])}
    paw_word_keys = {w['key'] for w in paw['words']}
    toes = [st for st in paw['steps'] if st['key'] in ('one', 'two', 'three', 'four')]
    step_by_key = {st['key']: st for st in paw['steps']}

    # 1. Jika sebuah jari punya >= 2 kartu pola (mis. paw-21 one), geser pola ekstra ke jari tanpa pola.
    for idx in range(3):
        st = toes[idx]
        pat_cards = [c for c in st['cards'] if 'pattern' in c]
        while len(pat_cards) > 1:
            target_idx = next((j for j in range(idx + 1, 3) if not any('pattern' in c for c in toes[j]['cards'])), None)
            if target_idx is None:
                break
            extra_p = pat_cards.pop()
            st['cards'].remove(extra_p)
            toes[target_idx]['cards'].append(extra_p)
            pkey = extra_p['pattern']
            # Pindahkan soal yang memakai pola ini ke target_idx.
            moved_ex = []
            kept_ex = []
            for q in st['exercises']:
                uses_p = (
                    (q['kind'] == 'write' and q.get('target') == pkey)
                    or (q['kind'] in ('read', 'listen') and any(
                        ln.get('pattern') == pkey for ln in q.get('lines', [])))
                )
                if uses_p:
                    moved_ex.append(q)
                else:
                    kept_ex.append(q)
            st['exercises'] = kept_ex
            toes[target_idx]['exercises'] = moved_ex + toes[target_idx]['exercises']

    # 2. Jika jari 1..3 melebihi kapasitas (12 - pc), geser kartu kanji dulu ke jari berikutnya (three/four)
    #    karena memindah kanji ke langkah LEBIH BELAKANG selalu aman terhadap G33.
    for idx in range(3):
        st = toes[idx]
        while True:
            wc, kc, pc = _step_item_counts(st)
            if wc + kc <= _step_cap(st):
                break
            carrier_cards = [c for c in st['cards'] if 'carrier' in c]
            if not carrier_cards:
                break
            dest_idx = next(
                (j for j in range(idx + 1, 4)
                 if sum(_step_item_counts(toes[j])[:2]) < _step_cap(toes[j])),
                None,
            )
            if dest_idx is None:
                break
            cc = carrier_cards[-1]
            ch = cc['carrier']
            st['cards'].remove(cc)
            toes[dest_idx]['cards'].append(cc)
            # Pindahkan soal carrier terkait ke dest_idx.
            moved_q = [q for q in st['exercises'] if q['kind'] == 'carrier' and ch in q.get('chars', [])]
            if moved_q:
                st['exercises'] = [q for q in st['exercises'] if q not in moved_q]
                toes[dest_idx]['exercises'].extend(moved_q)

    # 3. Jika masih ada jari 1..3 yang melebihi kapasitas (atau jari 4 melebihi kapasitas),
    #    geser kata berlebih (yang tidak dipakai contoh kartu pola jari ini) ke jari berikutnya
    #    beserta soal non-match yang memakainya.
    for idx in range(4):
        st = toes[idx]
        guard = 0
        while sum(_step_item_counts(st)[:2]) > _step_cap(st) and guard < 40:
            guard += 1
            step_words = [w for c in st['cards'] for w in c.get('words', [])]
            pat_words = {
                w for c in st['cards'] if 'pattern' in c
                for ex in c.get('examples', []) for w in ex.get('words', [])
            }
            carrier_words_here = {
                carriers_by_char[c['carrier']]['word']
                for c in st['cards'] if 'carrier' in c and c['carrier'] in carriers_by_char
            }
            for q in st['exercises']:
                if q['kind'] == 'carrier':
                    carrier_words_here.update(_words_in_exercise(q, carriers_by_char))
            candidates = [w for w in step_words if w not in pat_words and w not in carrier_words_here]
            if not candidates:
                candidates = [w for w in step_words if w not in carrier_words_here]
            if not candidates:
                break
            # Pilih tujuan dengan ruang tersisa (utamakan jari berikutnya; jika jari 4 penuh, geser ke jari lebih awal).
            dest_idx = next(
                (j for j in range(idx + 1, 4) if sum(_step_item_counts(toes[j])[:2]) < _step_cap(toes[j])),
                None,
            )
            if dest_idx is None and idx > 0:
                dest_idx = next(
                    (j for j in range(idx - 1, -1, -1) if sum(_step_item_counts(toes[j])[:2]) < _step_cap(toes[j])),
                    None,
                )
            if dest_idx is None:
                break
            # Hindari memindah kata melompati langkah antara (mis. one -> three) jika langkah antara memakai kata itu.
            mid_used = set()
            if dest_idx > idx + 1:
                for mid_i in range(idx + 1, dest_idx):
                    for c in toes[mid_i]['cards']:
                        mid_used.update(_words_in_card(c))
                    for q in toes[mid_i]['exercises']:
                        mid_used.update(_words_in_exercise(q, carriers_by_char))
            safe_cands = [w for w in candidates if w not in mid_used]
            if safe_cands:
                candidates = safe_cands

            def dep_count(w):
                return sum(
                    1 for q in st['exercises']
                    if q['kind'] != 'match' and w in _words_in_exercise(q, carriers_by_char)
                )

            # Urutkan dari kata dengan ketergantungan paling sedikit, lalu dari belakang.
            candidates.sort(key=lambda w: (dep_count(w), -step_words.index(w)))
            chosen = candidates[0]
            st['cards'], meta = _remove_word_from_cards(st['cards'], chosen)
            _append_word_to_cards(toes[dest_idx]['cards'], chosen, meta=meta, before_carriers=True)
            if dest_idx > idx:
                # Pindahkan soal non-match di st yang memakai `chosen` ke dest_idx (kecuali kalau soal itu
                # tergantung pola yang tidak ada? Pola di st sudah dikenalkan SEBELUM dest_idx, jadi selalu aman!).
                moved_q = [
                    q for q in st['exercises']
                    if q['kind'] != 'match' and chosen in _words_in_exercise(q, carriers_by_char)
                ]
                if moved_q:
                    st['exercises'] = [q for q in st['exercises'] if q not in moved_q]
                    toes[dest_idx]['exercises'] = moved_q + toes[dest_idx]['exercises']
                # Hapus `chosen` dari soal match di st (kalau tersisa < 3, buang match itu dan akan ditutup di four).
                new_ex = []
                for q in st['exercises']:
                    if q['kind'] == 'match' and chosen in q['words']:
                        rest = [w for w in q['words'] if w != chosen]
                        if len(rest) >= 3:
                            q['words'] = rest
                            new_ex.append(q)
                    else:
                        new_ex.append(q)
                st['exercises'] = new_ex

    # 4. Pastikan soal carrier berada di langkah yang sama atau sesudah kartu kanji-nya.
    seen_carriers = set()
    for idx in range(4):
        st = toes[idx]
        for c in st['cards']:
            if 'carrier' in c:
                seen_carriers.add(c['carrier'])
        kept = []
        for q in st['exercises']:
            if q['kind'] == 'carrier' and not set(q.get('chars', [])) <= seen_carriers:
                # Pindahkan ke langkah tempat semua kanji-nya sudah dikenalkan.
                placed = False
                later = set(seen_carriers)
                for j in range(idx + 1, 4):
                    for c in toes[j]['cards']:
                        if 'carrier' in c:
                            later.add(c['carrier'])
                    if set(q.get('chars', [])) <= later:
                        toes[j]['exercises'].append(q)
                        placed = True
                        break
                if not placed:
                    kept.append(q)
            else:
                kept.append(q)
        st['exercises'] = kept

    # 5. Batasi authored `match` di jari 1..3 maks 1 dan authored `write` di jari 1..3 maks 2
    #    (agar 4 sesi tidak pernah bentrok L05 atau melanggar batas 2 L07/sesi),
    #    pindahkan sisa soal tulis dan cakupan kata ke jari 4 (masih terhitung `practiced`).
    taught_so_far = set(prior_words)
    practiced = set()
    extra_writes_for_four = []
    for idx in range(3):
        st = toes[idx]
        step_words = [w for c in st['cards'] for w in c.get('words', [])]
        taught_so_far.update(step_words)
        kept = []
        m_count = 0
        w_count = 0
        for q in st['exercises']:
            if q['kind'] == 'write':
                if w_count < 2:
                    kept.append(q)
                    w_count += 1
                else:
                    extra_writes_for_four.append(q)
                continue
            if q['kind'] != 'match':
                kept.append(q)
                continue
            # Pastikan semua kata match sudah dikenalkan di langkah ini atau sebelumnya.
            valid_w = [w for w in q['words'] if w in taught_so_far]
            if len(valid_w) < 3:
                continue
            if m_count < 1:
                q['words'] = valid_w
                kept.append(q)
                practiced.update(valid_w)
                m_count += 1
        st['exercises'] = kept

    four = step_by_key['four']
    if extra_writes_for_four:
        seen_writes = {
            (q.get('target'), q.get('example'))
            for q in four['exercises']
            if q.get('kind') == 'write'
        }
        for q in extra_writes_for_four:
            sig = (q.get('target'), q.get('example'))
            if sig not in seen_writes:
                seen_writes.add(sig)
                four['exercises'].append(q)
    # Pastikan review-listen pada Paw tidak terpecah (mis. paw-47 dari paw-35) yang gagal G44/G46 diganti pilihan 2-kalimat valid.
    import rapi
    from sessions import fair_choices
    review_st = step_by_key['review']
    for ri, q in enumerate(review_st['exercises']):
        if q['kind'] == 'listen' and len(q.get('lines', [])) == 2:
            if not (fair_choices(q.get('choices', [])) and rapi.exercise_ok(q)):
                allowed = set(prior_words) | paw_word_keys
                own_p = set(paw.get('patterns', {}).keys())
                lines_pool = _collect_valid_lines(paw, allowed, own_p)
                made = None
                if len([ln for ln in lines_pool if _has_recorded_clip(ln)]) >= 3:
                    made = _make_two_line_listen(q['key'], lines_pool)
                review_st['exercises'][ri] = made
    review_st['exercises'] = [q for q in review_st['exercises'] if q is not None]
    for c in four['cards']:
        taught_so_far.update(c.get('words', []))
    # Pertahankan match di four yang masih valid, lalu tambah match untuk kata yang belum practiced.
    four_kept = []
    for q in four['exercises']:
        if q['kind'] != 'match':
            four_kept.append(q)
            continue
        valid_w = [w for w in q['words'] if w in taught_so_far]
        if len(valid_w) >= 3:
            q['words'] = valid_w
            four_kept.append(q)
            practiced.update(valid_w)
    missing_practice = [w['key'] for w in paw['words'] if w['key'] not in practiced]
    if missing_practice:
        groups = _groups_of(missing_practice, words_by_key)
        # Kalau kelompok terakhir < 3, lengkapi dengan kata lain di Paw ini yang aman (G20).
        for gi, grp in enumerate(groups):
            if len(grp) < 3:
                used_m = {(words_by_key.get(w) or {}).get('meaning', {}).get('id', w) for w in grp}
                used_jp = {(words_by_key.get(w) or {}).get('jp', w) for w in grp}
                for w in paw['words']:
                    k = w['key']
                    if k in grp:
                        continue
                    if w['meaning']['id'] not in used_m and w['jp'] not in used_jp:
                        grp.append(k)
                        used_m.add(w['meaning']['id'])
                        used_jp.add(w['jp'])
                        if len(grp) >= 3:
                            break
            four_kept.append({'key': f'four-match-extra-{gi + 1}', 'kind': 'match', 'words': grp})
            practiced.update(grp)
    # Jika four sekarang punya > 3 match (melebihi 4 sesi), gabungkan jadi max 3-4 match beranggotakan 4-5 kata
    # yang tetap mencakup semua kata belum terlatih di one..three.
    four_matches = [q for q in four_kept if q['kind'] == 'match']
    if len(four_matches) > 3:
        one_to_three_practiced = {
            w for st in toes[:3] for q in st['exercises'] if q['kind'] == 'match' for w in q['words']
        }
        need_in_four = [w['key'] for w in paw['words'] if w['key'] not in one_to_three_practiced]
        four_kept = [q for q in four_kept if q['kind'] != 'match']
        if need_in_four:
            # Bagi rata ke paling banyak 3 match (tiap match 3-6 kata).
            k_groups = min(3, max(1, (len(need_in_four) + 4) // 5))
            # Pastikan arti/jp unik per grup.
            rebuilt = _groups_of(need_in_four, words_by_key)
            while len(rebuilt) > 3:
                tail = rebuilt.pop()
                # Distribusikan elemen tail ke grup lain yang tidak bentrok arti/jp.
                for w in tail:
                    wm = (words_by_key.get(w) or {}).get('meaning', {}).get('id', w)
                    wjp = (words_by_key.get(w) or {}).get('jp', w)
                    placed = False
                    for g in sorted(rebuilt, key=len):
                        if (all((words_by_key.get(x) or {}).get('meaning', {}).get('id', x) != wm for x in g)
                                and all((words_by_key.get(x) or {}).get('jp', x) != wjp for x in g)):
                            g.append(w)
                            placed = True
                            break
                    if not placed:
                        rebuilt[-1].append(w)
            for gi, grp in enumerate(rebuilt):
                if len(grp) < 3:
                    used_m = {(words_by_key.get(w) or {}).get('meaning', {}).get('id', w) for w in grp}
                    used_jp = {(words_by_key.get(w) or {}).get('jp', w) for w in grp}
                    for w in paw['words']:
                        k = w['key']
                        if k not in grp and w['meaning']['id'] not in used_m and w['jp'] not in used_jp:
                            grp.append(k)
                            used_m.add(w['meaning']['id'])
                            used_jp.add(w['jp'])
                            if len(grp) >= 3:
                                break
                four_kept.append({'key': f'four-match-{gi + 1}', 'kind': 'match', 'words': grp})
    four['exercises'] = four_kept

    # 6. Urutkan paw['words'] mengikuti urutan kemunculan di langkah (one -> four), tidak ada yang hilang.
    card_order = [w for st in toes for c in st['cards'] for w in c.get('words', [])]
    by_k = {w['key']: w for w in paw['words']}
    paw['words'] = [by_k[k] for k in dict.fromkeys(card_order) if k in by_k]
    assert len(paw['words']) == len(paw_word_keys), (paw['id'], len(paw['words']), len(paw_word_keys))

    _ensure_unique_keys(paw)
    return paw


def _split_one_paw(old_paw, spec, new_a_num, new_b_num, prior_words, global_words):
    """Pecah satu Paw N5 lama menjadi dua Paw baru (A dan B) yang lengkap 6 langkahnya."""
    old_steps = {st['key']: st for st in old_paw['steps']}
    old_words_by_key = {w['key']: w for w in old_paw['words']}
    old_carriers_by_char = {c['char']: c for c in old_paw.get('carriers', [])}

    # Khusus paw-20: kata `what-happened` (どうしましたか) milik pola `itai` (Paw A), pindah ke old one.
    if old_paw['id'] == 'paw-20':
        for sk_src in ('two', 'three'):
            for c in list(old_steps[sk_src]['cards']):
                if 'words' in c and 'what-happened' in c['words']:
                    c['words'] = [w for w in c['words'] if w != 'what-happened']
                    if not c['words']:
                        old_steps[sk_src]['cards'].remove(c)
                    old_steps['one']['cards'][0]['words'].append('what-happened')
                    break

    # Khusus paw-23: kartu pola `te-form` tadinya menempel di `one`, padahal milik Paw B (`two`).
    te_form_card = None
    if old_paw['id'] == 'paw-23':
        for c in old_steps['one']['cards']:
            if c.get('pattern') == 'te-form':
                te_form_card = copy.deepcopy(c)
                for ex in te_form_card.get('examples', []):
                    ex['pattern'] = 'te-form'

    built = []
    running_known = set(prior_words)

    for half_idx, new_num in enumerate((new_a_num, new_b_num)):
        title_pair = spec['titles'][half_idx]
        own_patterns = list(spec['patterns'][half_idx])
        own_pattern_set = set(own_patterns)
        src_step_keys = spec['steps'][half_idx]
        own_carrier_chars = list(spec['carriers'][half_idx])
        own_carrier_set = set(own_carrier_chars)

        # Kumpulkan kartu kata, kartu pola, dan soal dari langkah sumber bagian ini.
        src_steps = []
        for sk in src_step_keys:
            st = copy.deepcopy(old_steps[sk])
            # Saring kartu kanji hanya yang milik bagian ini.
            st['cards'] = [
                c for c in st['cards']
                if ('carrier' not in c or c['carrier'] in own_carrier_set)
                and ('pattern' not in c or c['pattern'] in own_pattern_set)
            ]
            # Saring soal carrier hanya yang milik bagian ini, dan sesuaikan label pola.
            kept_ex = []
            for q in st['exercises']:
                if q['kind'] == 'carrier':
                    chars = [ch for ch in q.get('chars', []) if ch in own_carrier_set]
                    if not chars:
                        continue
                    q['chars'] = chars
                elif q['kind'] == 'write':
                    if q.get('target') not in own_pattern_set:
                        # Di paw-23 two/three, soal tulis grup 1 tadinya bertarget te-kudasai; ganti ke te-form.
                        if old_paw['id'] == 'paw-23' and half_idx == 1:
                            q['target'] = 'te-form'
                        else:
                            continue
                elif q['kind'] in ('read', 'listen'):
                    for ln in q.get('lines', []):
                        if ln.get('pattern') not in own_pattern_set:
                            ln['pattern'] = None
                    for ch in q.get('choices', []):
                        for ln in ch:
                            if ln.get('pattern') not in own_pattern_set:
                                ln['pattern'] = None
                kept_ex.append(q)
            st['exercises'] = kept_ex
            src_steps.append(st)

        # Khusus paw-04 A: tambahkan kartu kanji 一二三四 dan soal carriernya dari old four.
        if old_paw['id'] == 'paw-04' and half_idx == 0:
            extra_cards = [
                copy.deepcopy(c) for c in old_steps['four']['cards']
                if c.get('carrier') in own_carrier_set
            ]
            extra_ex = []
            for q in old_steps['four']['exercises']:
                if q['kind'] == 'carrier':
                    chars = [ch for ch in q.get('chars', []) if ch in own_carrier_set]
                    if chars:
                        nq = copy.deepcopy(q)
                        nq['chars'] = chars
                        extra_ex.append(nq)
            src_steps.append({
                'key': 'three',
                'title': _text('Kanji angka 1 sampai 4', 'Kanji for numbers 1 to 4'),
                'cards': extra_cards,
                'exercises': extra_ex,
            })

        # Khusus paw-23 B: sisipkan kartu pola `te-form` di langkah pertama bagian B dengan contoh Grup 1.
        if old_paw['id'] == 'paw-23' and half_idx == 1 and te_form_card is not None:
            g1_examples = [
                copy.deepcopy(ln)
                for q in src_steps[0]['exercises']
                if q.get('kind') in ('listen', 'read')
                for ln in q.get('lines', [])
                if ln.get('pattern') == 'te-form' and _has_recorded_clip(ln)
            ]
            if len(g1_examples) >= 2:
                te_form_card['examples'] = g1_examples[:2]
            src_steps[0]['cards'].append(te_form_card)

        # Susun 3 jari (one, two, three) dari src_steps.
        # Jika src_steps cuma 1 (mis. old one dengan 16-19 kata), bagi kata & kartunya rata ke one & two,
        # dan taruh kanji / latihan ke three!
        finger_titles_default = [
            _text('Kenali kata dan pola', 'Learn words and pattern'),
            _text('Perluas kosakata dan latihan', 'Expand vocabulary and practice'),
            _text('Mantapkan pola dan kanji', 'Reinforce pattern and kanji'),
        ]

        if len(src_steps) == 1:
            s0 = src_steps[0]
            all_w = [w for c in s0['cards'] for w in c.get('words', [])]
            p_cards = [c for c in s0['cards'] if 'pattern' in c]
            k_cards = [c for c in s0['cards'] if 'carrier' in c]
            # Bagi kata: jari 1 ambil semua kata yang dipakai contoh pola pertama (maks 9-10),
            # sisanya ke jari 2 (dan kalau masih > 11, ke jari 3).
            p1_words = {
                w for c in p_cards[:1] for ex in c.get('examples', []) for w in ex.get('words', [])
            }
            p2_words = {
                w for c in p_cards[1:2] for ex in c.get('examples', []) for w in ex.get('words', [])
            }
            w_one = [w for w in all_w if w in p1_words]
            rem = [w for w in all_w if w not in w_one]
            half_target = min(10 if p_cards[:1] else 11, max(len(w_one), (len(all_w) + 1) // 2))
            while len(w_one) < half_target and rem:
                w_one.append(rem.pop(0))
            w_two = [w for w in rem if w in p2_words]
            rem2 = [w for w in rem if w not in w_two]
            two_cap = 10 if p_cards[1:2] else 11
            while len(w_two) < two_cap and rem2:
                w_two.append(rem2.pop(0))
            w_three = rem2

            one_cards = ([{'words': w_one}] if w_one else []) + p_cards[:1]
            two_cards = ([{'words': w_two}] if w_two else []) + p_cards[1:2]
            three_cards = ([{'words': w_three}] if w_three else []) + p_cards[2:] + k_cards

            one_known = running_known | set(w_one)
            two_known = one_known | set(w_two)
            one_pats = {c['pattern'] for c in p_cards[:1]}
            two_pats = one_pats | {c['pattern'] for c in p_cards[1:2]}

            one_ex, two_ex, three_ex = [], [], []
            for q in s0['exercises']:
                if q['kind'] == 'carrier':
                    three_ex.append(q)
                    continue
                if q['kind'] == 'match':
                    # Akan dibangun ulang dengan rapi nanti.
                    continue
                qw = set(_words_in_exercise(q))
                q_pats = set()
                if q['kind'] == 'write' and q.get('target'):
                    q_pats.add(q['target'])
                elif q['kind'] in ('read', 'listen'):
                    for ln in q.get('lines', []):
                        if ln.get('pattern'):
                            q_pats.add(ln['pattern'])
                if qw <= one_known and q_pats <= one_pats:
                    one_ex.append(q)
                elif qw <= two_known and q_pats <= two_pats:
                    two_ex.append(q)
                else:
                    three_ex.append(q)

            # Tambah 1 soal match awal di one dan two jika cukup kata.
            for grp_words, target_list, tag in ((w_one, one_ex, 's1'), (w_two, two_ex, 's2')):
                if len(grp_words) >= 3:
                    grps = _groups_of(grp_words, old_words_by_key)
                    if grps:
                        target_list.append({'key': f'{tag}-match-1', 'kind': 'match', 'words': grps[0]})

            base_title = s0['title']
            f1 = {'key': 'one', 'title': base_title, 'cards': one_cards, 'exercises': one_ex}
            f2 = {'key': 'two', 'title': finger_titles_default[1], 'cards': two_cards, 'exercises': two_ex}
            f3 = {'key': 'three', 'title': finger_titles_default[2], 'cards': three_cards, 'exercises': three_ex}
            fingers = [f1, f2, f3]
        elif len(src_steps) == 2:
            # 2 langkah sumber: jadikan jari 1 & jari 2, plus jari 3 untuk kanji/kata berlebih/latihan!
            f1 = {**src_steps[0], 'key': 'one'}
            f2 = {**src_steps[1], 'key': 'two'}
            f3 = {'key': 'three', 'title': finger_titles_default[2], 'cards': [], 'exercises': []}
            fingers = [f1, f2, f3]
        else:
            f1 = {**src_steps[0], 'key': 'one'}
            f2 = {**src_steps[1], 'key': 'two'}
            f3 = {**src_steps[2], 'key': 'three'}
            fingers = [f1, f2, f3]

        # Daftar kata & kanji yang dimiliki bagian ini.
        half_word_keys = [w for st in fingers for c in st['cards'] for w in c.get('words', [])]
        half_word_keys = list(dict.fromkeys(half_word_keys))
        half_words = [copy.deepcopy(old_words_by_key[k]) for k in half_word_keys if k in old_words_by_key]
        half_carriers = [copy.deepcopy(old_carriers_by_char[ch]) for ch in own_carrier_chars if ch in old_carriers_by_char]
        half_patterns = {pk: copy.deepcopy(old_paw['patterns'][pk]) for pk in own_patterns}

        allowed_after_fingers = running_known | set(half_word_keys)

        # Kumpulkan semua soal valid dari old four, palm, review untuk membangun four, palm, review bagian ini.
        def _clean_ex(q):
            nq = copy.deepcopy(q)
            if nq['kind'] == 'carrier':
                return None
            if nq['kind'] == 'match':
                return None
            if nq['kind'] == 'write':
                if nq.get('target') not in own_pattern_set:
                    if old_paw['id'] == 'paw-23' and half_idx == 1:
                        nq['target'] = 'te-form'
                    else:
                        return None
                if not set(_words_in_exercise(nq)) <= allowed_after_fingers:
                    return None
                return nq
            if nq['kind'] in ('read', 'listen'):
                if not set(_words_in_exercise(nq)) <= allowed_after_fingers:
                    return None
                for ln in nq.get('lines', []):
                    if ln.get('pattern') not in own_pattern_set:
                        ln['pattern'] = None
                for ch in nq.get('choices', []):
                    for ln in ch:
                        if ln.get('pattern') not in own_pattern_set:
                            ln['pattern'] = None
                return nq
            return None

        # Kumpulkan bank soal tulis per pola (tanpa cue untuk palm/review) dari seluruh old_paw.
        writes_by_pat = {pk: [] for pk in own_patterns}
        two_line_listens = []
        four_candidates = []
        for sk in dict.fromkeys(('four', 'palm', 'review', *src_step_keys)):
            for q in old_steps[sk]['exercises']:
                cq = _clean_ex(q)
                if cq is None:
                    continue
                if cq['kind'] == 'write':
                    if all(x['example'] != cq['example'] for x in writes_by_pat[cq['target']]):
                        writes_by_pat[cq['target']].append(cq)
                elif cq['kind'] == 'listen' and len(cq.get('lines', [])) == 2:
                    import rapi
                    from sessions import fair_choices
                    if (any(ln.get('pattern') in own_pattern_set for ln in cq['lines'])
                            and fair_choices(cq['choices'])
                            and rapi.exercise_ok(cq)):
                        if all(x['lines'][0]['jp'] != cq['lines'][0]['jp'] or x['lines'][1]['jp'] != cq['lines'][1]['jp']
                               for x in two_line_listens):
                            two_line_listens.append(cq)
                if sk == 'four':
                    four_candidates.append(cq)

        # Pastikan setiap pola punya minimal 1 soal tulis tanpa cue.
        def _pick_write(pk, idx, prefix):
            pool = [w for w in writes_by_pat[pk] if not w.get('cue')] or writes_by_pat[pk]
            assert pool, f'old {old_paw["id"]} -> paw-{new_num:02d}: tidak ada soal tulis untuk pola {pk}'
            picked = copy.deepcopy(pool[idx % len(pool)])
            picked.pop('cue', None)
            picked['key'] = f'{prefix}-{pk}'
            return picked

        # Bangun bank kalimat untuk membuat 2-line listen bila old_paw belum punya untuk bagian ini.
        temp_paw_for_lines = {'steps': fingers}
        valid_lines = _collect_valid_lines(temp_paw_for_lines, allowed_after_fingers, own_pattern_set)
        # Tambahkan juga kalimat valid dari old four/palm/review (termasuk dari soal yang sebagian pilihannya
        # memakai kata Paw B, mis. どうしましたか di paw-20 palm-listen).
        for sk in ('four', 'palm', 'review'):
            for q in old_steps[sk]['exercises']:
                if q['kind'] in ('read', 'listen'):
                    for ch in q.get('choices', []):
                        for ln in ch:
                            if set(ln.get('words', [])) <= allowed_after_fingers and all(
                                    x['jp'] != ln['jp'] for x in valid_lines):
                                clean = copy.deepcopy(ln)
                                if clean.get('pattern') not in own_pattern_set:
                                    clean['pattern'] = None
                                valid_lines.append(clean)
        # Prioritaskan kalimat berpola milik bagian ini di depan valid_lines (supaya どうしましたか masuk palm-listen).
        valid_lines.sort(key=lambda ln: (0 if ln.get('pattern') in own_pattern_set else 1))

        # Susun jari 4 (Latihan gabungan).
        four_ex = []
        for q in four_candidates:
            if q['kind'] != 'write' or q['target'] in own_pattern_set:
                four_ex.append(copy.deepcopy(q))
        if not any(q['kind'] == 'write' for q in four_ex):
            for pk in own_patterns:
                four_ex.append(_pick_write(pk, 0, 'four-write'))
        four_step = {
            'key': 'four',
            'title': _text('Latihan gabungan', 'Mixed practice'),
            'cards': [],
            'exercises': four_ex,
        }

        # Susun Telapak (palm).
        palm_ex = [_pick_write(pk, 0, 'palm-write') for pk in own_patterns]
        # Jika old palm/review punya 2-line listen yang jawabannya (choices[0]) valid di bagian ini,
        # pertahankan jawaban aslinya dan lengkapi pengecoh valid (mis. どうしましたか di paw-20 -> paw-26).
        if not two_line_listens:
            import rapi
            from sessions import fair_choices
            for sk in ('palm', 'review'):
                for q in old_steps[sk]['exercises']:
                    if q['kind'] == 'listen' and len(q.get('lines', [])) == 2:
                        ans = copy.deepcopy(q['choices'][0])
                        if (all(set(ln.get('words', [])) <= allowed_after_fingers for ln in ans)
                                and any(ln.get('pattern') in own_pattern_set for ln in ans)):
                            for ln in ans:
                                if ln.get('pattern') not in own_pattern_set:
                                    ln['pattern'] = None
                            valid_ch = [ans]
                            for ch in q['choices'][1:]:
                                if all(set(ln.get('words', [])) <= allowed_after_fingers for ln in ch):
                                    c2 = copy.deepcopy(ch)
                                    for ln in c2:
                                        if ln.get('pattern') not in own_pattern_set:
                                            ln['pattern'] = None
                                    valid_ch.append(c2)
                            # Lengkapi jadi 3 pilihan dari valid_lines bila ada pengecoh yang gugur.
                            used_pairs = {tuple(ln['jp'] for ln in ch) for ch in valid_ch}
                            for cand in valid_lines:
                                if len(valid_ch) >= 3:
                                    break
                                pair = [copy.deepcopy(ans[0]), copy.deepcopy(cand)]
                                sig = tuple(ln['jp'] for ln in pair)
                                if sig not in used_pairs and cand['jp'] != ans[1]['jp']:
                                    used_pairs.add(sig)
                                    valid_ch.append(pair)
                            if len(valid_ch) >= 3:
                                cand_q = {
                                    'key': f'{sk}-listen',
                                    'kind': 'listen',
                                    'lines': copy.deepcopy(ans),
                                    'choices': valid_ch[:3],
                                }
                                if fair_choices(cand_q['choices']) and rapi.exercise_ok(cand_q):
                                    two_line_listens.append(cand_q)
        two_line_listens = [q for q in two_line_listens if _dialog_ok(*q['lines'])]
        if two_line_listens:
            pl = copy.deepcopy(two_line_listens[0])
            pl['key'] = 'palm-listen'
            palm_ex.append(pl)
        else:
            made = _make_two_line_listen('palm-listen', valid_lines)
            if made is not None:
                palm_ex.append(made)
        palm_step = {
            'key': 'palm',
            'title': _text('Tantangan', 'Challenge'),
            'cards': [],
            'exercises': palm_ex,
        }

        # Susun Ingat lagi (review): wajib mencakup semua pola (write tanpa cue), 1 listen 2 kalimat,
        # dan soal match untuk semua kata non-extension.
        rev_ex = [_pick_write(pk, 1, 'review-write') for pk in own_patterns]
        if len(two_line_listens) >= 2:
            rl = copy.deepcopy(two_line_listens[1])
            rl['key'] = 'review-listen'
            rev_ex.append(rl)
        elif two_line_listens and len(valid_lines) >= 3:
            made = _make_two_line_listen('review-listen', list(reversed(valid_lines)))
            if made is not None:
                rev_ex.append(made)
        elif two_line_listens:
            rl = copy.deepcopy(two_line_listens[0])
            rl['key'] = 'review-listen'
            rev_ex.append(rl)
        else:
            made = _make_two_line_listen('review-listen', list(reversed(valid_lines)))
            if made is not None:
                rev_ex.append(made)

        non_ext = [w['key'] for w in half_words if not w.get('extension')]
        for gi, grp in enumerate(_groups_of(non_ext, old_words_by_key)):
            if len(grp) < 3:
                # Lengkapi dari kata Paw ini yang aman.
                used_m = {(old_words_by_key.get(w) or {}).get('meaning', {}).get('id', w) for w in grp}
                used_jp = {(old_words_by_key.get(w) or {}).get('jp', w) for w in grp}
                for w in half_words:
                    if w['key'] not in grp and w['meaning']['id'] not in used_m and w['jp'] not in used_jp:
                        grp.append(w['key'])
                        if len(grp) >= 3:
                            break
            rev_ex.append({'key': f'review-match-{gi + 1}', 'kind': 'match', 'words': grp})

        review_step = {
            'key': 'review',
            'title': _text('Ingat lagi', 'Recall it'),
            'cards': [],
            'exercises': rev_ex,
        }

        # Pastikan semua jari punya minimal 1 latihan (khususnya jika f3 masih kosong).
        if not fingers[2]['cards'] and not fingers[2]['exercises']:
            fingers[2]['exercises'].append(_pick_write(own_patterns[-1], 0, 's3-write'))
            if len(valid_lines) >= 3:
                fingers[2]['exercises'].append({
                    'key': 's3-read-1',
                    'kind': 'read',
                    'lines': [copy.deepcopy(valid_lines[0])],
                    'choices': [[copy.deepcopy(valid_lines[0])], [copy.deepcopy(valid_lines[1])], [copy.deepcopy(valid_lines[2])]],
                })

        new_paw = {
            'id': f'paw-{new_num:02d}',
            'prev': f'paw-{new_num - 1:02d}',
            'title': _text(*title_pair),
            'words': half_words,
            'carriers': half_carriers,
            'patterns': half_patterns,
            'steps': [*fingers, four_step, palm_step, review_step],
        }
        new_paw = _rebalance_paw(new_paw, running_known, {**global_words, **old_words_by_key})
        running_known.update(w['key'] for w in new_paw['words'])
        built.append(new_paw)

    return built


def build_n5_48(old_paws):
    """Ubah 36 Paw N5 (PAW01..PAW36) menjadi 48 Paw N5 (paw-01..paw-48) dengan semua jari <= 4 sesi."""
    assert len(old_paws) == 36, len(old_paws)
    out = []
    prior_words = set()
    global_words = {}

    for old_idx, raw_paw in enumerate(old_paws, start=1):
        paw = copy.deepcopy(raw_paw)
        new_nums = OLD_TO_NEW[old_idx]
        if len(new_nums) == 2:
            a_paw, b_paw = _split_one_paw(paw, SPLIT_SPECS[old_idx], new_nums[0], new_nums[1], prior_words, global_words)
            for p in (a_paw, b_paw):
                prior_words.update(w['key'] for w in p['words'])
                for w in p['words']:
                    global_words[w['key']] = w
                out.append(p)
        else:
            new_n = new_nums[0]
            paw['id'] = f'paw-{new_n:02d}'
            if new_n > 1:
                paw['prev'] = f'paw-{new_n - 1:02d}'
            local_map = {**global_words, **{w['key']: w for w in paw['words']}}
            paw = _rebalance_paw(paw, prior_words, local_map)
            prior_words.update(w['key'] for w in paw['words'])
            for w in paw['words']:
                global_words[w['key']] = w
            out.append(paw)

    assert len(out) == 48, len(out)
    return out


def write_v13_migration(root, all_paws):
    """Tulis tabel migrasi non-destruktif v12 -> v13 (content/migrations/n5-24paw-v13.json)."""
    old_to_new = {
        f'paw-{old_n:02d}': [f'paw-{n:02d}' for n in new_nums]
        for old_n, new_nums in OLD_TO_NEW.items()
    }
    word_home = {}
    for paw in all_paws:
        for w in paw['words']:
            word_home.setdefault(w['key'], paw['id'])
    path = os.path.join(root, 'migrations', 'n5-24paw-v13.json')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        json.dump({
            'note': 'Pemetaan Paw v12 (156 Paw) ke v13 (168 Paw: Fukuoka 1-24, Hiroshima 25-48, N4/N3 +12) untuk migrasi progres non-destruktif.',
            'oldToNew': old_to_new,
            'wordHome': word_home,
        }, f, ensure_ascii=False, indent=2)
        f.write('\n')
