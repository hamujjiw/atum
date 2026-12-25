"""Pembagi kota N4 menjadi 24 Paw (`docs/Rancangan_N4_48_Paw_atum.md`), dipakai Okayama dan Kobe.

Isi 16 Paw lama (48 pola, 96 kanji) disusun ulang menjadi 24 Paw: tiap Paw mengenalkan 2 pola (jari 1 dan 2, diambil utuh
dari jari pola Paw lama beserta kata, kartu, dan soalnya), jari 3 mengulang satu pola dari beberapa Paw sebelumnya sambil
mengenalkan 4 kanji, lalu jari 4, telapak, dan Ingat lagi disusun dari kalimat kedua pola itu. Urutan pola dan kanji tetap
urutan lama, jadi beban naik tetap halus.
"""
import copy
import itertools

import rapi
from kata_mirip import MULAI_PAW, mirip
from n4.common import N4_KNOWN, attach_n4_sessions, match, step, text, understand

PAWS = 24


def _pattern_steps(old):
    """Jari pola Paw lama berurutan: (paw lama, kunci pola, langkah)."""
    out = []
    for paw in old:
        for st in paw['steps']:
            keys = [c['pattern'] for c in st['cards'] if 'pattern' in c]
            if keys:
                out.append((paw, keys[0], st))
    return out


def groups_of(words, words_by_key=None, near=False):
    """Kata dibagi per empat untuk soal pasangan; sisa kurang dari tiga digabung ke kelompok sebelumnya. Dengan
    `words_by_key`, kata yang artinya sama dengan kata lain di kelompok itu (G20, misalnya ひつよう dan ひつようがあります
    sama-sama "perlu") ditukar dengan kata sesudahnya, supaya ubin pasangan tidak kembar.
    `near`: kata yang artinya hampir sama (kata_mirip.py) dipisah ke kelompok lain (`_groups_apart`)."""
    words = list(words)
    if near:
        return _groups_apart(words, words_by_key)
    meaning = lambda k: (words_by_key or {}).get(k, {}).get('meaning', {}).get('id', k)  # noqa: E731
    if words_by_key:
        for j in range(len(words)):
            start = j - j % 4
            if meaning(words[j]) not in {meaning(w) for w in words[start:j]}:
                continue
            swap = next((m for m in range(j + 1, len(words))
                         if meaning(words[m]) not in {meaning(w) for w in words[start:j]}), None)
            if swap is not None:
                words[j], words[swap] = words[swap], words[j]
    groups = [words[j:j + 4] for j in range(0, len(words), 4)]
    if len(groups) > 1 and len(groups[-1]) < 3:
        tail = groups.pop()
        groups[-1] = groups[-1] + tail
    return groups


def _clash(key, group, words_by_key):
    """Kata `key` tidak boleh sekelompok pasangan dengan `group`: arti atau bunyinya kembar, atau artinya hampir sama."""
    word = words_by_key.get(key)
    return any(word is not None and other is not None and (word['jp'] == other['jp'] or mirip(word, other))
               for other in (words_by_key.get(w) for w in group if w != key))


def _groups_apart(words, words_by_key):
    """Kelompok berempat tanpa dua kata yang artinya hampir sama. Sisa kurang dari tiga dititipkan ke kelompok lain; yang
    tetap tidak muat jadi kelompok kecil sendiri (`_padded` menambahinya)."""
    groups = []
    for w in words:
        place = next((g for g in groups if len(g) < 4 and not _clash(w, g, words_by_key)), None)
        if place is None:
            groups.append([w])
        else:
            place.append(w)
    for small in [g for g in groups if len(g) < 3]:
        for w in list(small):
            place = next((g for g in groups if g is not small and 3 <= len(g) < 6 and not _clash(w, g, words_by_key)), None)
            if place is not None:
                small.remove(w)
                place.append(w)
    return [g for g in groups if g]


def _padded(groups, words, words_by_key):
    """Kelompok kecil dari `_groups_apart` ditambah kata lain Paw itu sampai tiga kata."""
    for g in groups:
        for w in words:
            if len(g) >= 3:
                break
            if w not in g and not _clash(w, g, words_by_key):
                g.append(w)
    return [g for g in groups if len(g) >= 3]


def assert_distinct_matches(paw):
    """G20: ubin soal pasangan tidak boleh kembar artinya. Generator gagal daripada meloloskan soal cacat."""
    meaning = {w['key']: w['meaning']['id'] for w in paw['words']}
    for st in paw['steps']:
        for q in st['exercises']:
            if q.get('kind') != 'match':
                continue
            known = [meaning[k] for k in q['words'] if k in meaning]
            assert len(known) == len(set(known)), f"{paw['id']} {q['key']}: arti ubin pasangan kembar {known}"


def _word_first(carriers, fingers, words_by_key, per=4):
    """`per` kanji per Paw menurut urutan lama, tetapi hanya kanji yang kata pembawanya sudah dikenal di Paw itu."""
    seen, queue, out = set(), list(carriers), []
    for i in range(PAWS):
        for _, _, st in fingers[2 * i:2 * i + 2]:
            seen.update(w for c in st['cards'] for w in c.get('words', []))
        ready = [c for c in queue if c['word'] not in words_by_key or c['word'] in seen]
        assert len(ready) >= per, f'Paw ke-{i + 1}: kanji dengan kata dikenal kurang dari {per}'
        take = ready[:per]
        out.append(take)
        queue = [c for c in queue if c not in take]
    return out


def tidy_understand(key, kind, answer, *distractors, pools=(), words=None):
    """Soal dialog susunan otomatis yang lolos G46 (pilihan seimbang) dan G44 (pengecoh mirip dan adil). Kalimat
    pengecoh diganti dulu, dengan perubahan sesedikit mungkin; kalau tetap tidak ada susunan yang lolos, kalimat jawaban
    juga diganti kalimat lain dari pola yang sama. Semua kalimat diambil dari kedua pola Paw ini."""
    from pawkit import KNOWN, NAMES  # noqa: PLC0415
    from sessions import fair_choices, is_content, similar_lines  # noqa: PLC0415 (sessions memuat n4.common)

    def content_of(line):
        # Kata kota ini belum terdaftar di KNOWN saat split24 berjalan, jadi daftar kata Paw lama ikut dipakai, sama
        # seperti pemeriksaan kata isi di generator nanti (fair_choices).
        found = []
        for k in line.get('words', []):
            entry = KNOWN.get(k) or NAMES.get(k) or (words or {}).get(k)
            if entry and is_content(entry):
                found.append(k)
        return found

    def fair(answer, candidate):
        # G44: tiap pengecoh punya kalimat berpola sama yang mirip kalimat jawaban di posisi yang sama, dan kata isi
        # jawaban muncul di pengecoh (seperti fair_choices), supaya generator tidak membuang soalnya.
        others = [line for choice in candidate['choices'][1:] for line in choice]
        covered = all(any(k in o.get('words', []) for o in others) for line in answer for k in content_of(line))
        return rapi.exercise_ok(candidate) and covered and fair_choices(candidate['choices']) and all(
            any(line.get('pattern') == answer[i].get('pattern') and similar_lines(answer[i], line)
                for i, line in enumerate(choice) if i < len(answer))
            for choice in candidate['choices'][1:])

    made = understand(key, kind, answer, *distractors)
    if len(answer) < 2 or fair(answer, made):
        return made
    everything = [x for p in pools for x in p]

    def pool_of(line):
        return next((p for p in pools if any(x is line for x in p)), [line])

    def options_for(line, same_pattern_only=False):
        pool = pool_of(line)
        others = [x for x in pool if x is not line]
        if not same_pattern_only:
            others += [x for x in everything if not any(x is y for y in pool)]
        return [line, *others]

    slots = [(n, i, line) for n, choice in enumerate(distractors) for i, line in enumerate(choice)]
    options = [options_for(line) for _, _, line in slots]

    def search(answer):
        taken = {tuple(x['jp'] for x in answer)}
        best = None
        for pick in itertools.product(*[range(len(o)) for o in options]):
            changed = sum(1 for p in pick if p)
            if best and changed >= best[0]:
                continue
            rebuilt = [list(choice) for choice in distractors]
            for (n, i, _), option, p in zip(slots, options, pick):
                rebuilt[n][i] = option[p]
            shapes = {tuple(x['jp'] for x in choice) for choice in rebuilt}
            if len(shapes) < len(rebuilt) or shapes & taken:
                continue
            if any(len({x['jp'] for x in choice}) < len(choice) for choice in rebuilt):
                continue
            candidate = understand(key, kind, answer, *rebuilt)
            if fair(answer, candidate):
                best = (changed, candidate)
        return best[1] if best else None

    found = search(answer)
    if found:
        return found
    answer_options = [options_for(line, same_pattern_only=True) for line in answer]
    picks = sorted(itertools.product(*[range(len(o)) for o in answer_options]), key=lambda p: sum(1 for x in p if x))
    for pick in picks[1:]:
        other = [option[p] for option, p in zip(answer_options, pick)]
        if len({x['jp'] for x in other}) < len(other):
            continue
        found = search(other)
        if found:
            return found
    return made


def single_understand(key, kind, primary, secondary, words=None, exclude=()):
    """Soal satu kalimat yang langsung lolos G44 (pokok sama, kata isi tertutup, mirip) dan G46 (rapi).

    Mengembalikan daftar kosong bila tidak ada pasangan 3 kalimat yang lolos, supaya `sessions.py` mengisi slot
    sesinya dengan drill yang sah alih-alih membuang soal sesudah kuota sesi terisi (dan menjaga Cetak Biru).
    """
    from n4.common import N4_KNOWN  # noqa: PLC0415
    from pawkit import KNOWN, KNOWN_SPELLINGS, NAMES  # noqa: PLC0415
    from sessions import is_content, similar_lines, tense_only  # noqa: PLC0415

    def entry_of(k):
        return KNOWN.get(k) or NAMES.get(k) or N4_KNOWN.get(k) or (words or {}).get(k)

    def subject_of(line):
        ends = []
        for k in line.get('words', []):
            entry = entry_of(k)
            if entry:
                ends.extend([entry['jp'], *entry.get('spellings', []), *KNOWN_SPELLINGS.get(k, [])])
        jp = line['jp']
        for idx in range(1, len(jp)):
            if jp[idx] in 'はが' and any(f and jp[:idx].endswith(f) for f in ends):
                return jp[:idx]
        return ''

    def content_of(line):
        return [k for k in line.get('words', []) if (entry := entry_of(k)) and is_content(entry)]

    pool = []
    seen_jp = set()
    for line in [*primary, *secondary]:
        if line['jp'] not in seen_jp:
            seen_jp.add(line['jp'])
            pool.append(line)
    if len(pool) < 3:
        return []
    for ans in pool:
        if ans['jp'] in exclude:
            continue
        subj = subject_of(ans)
        need = content_of(ans)
        cands = [
            o for o in pool
            if o['jp'] != ans['jp']
            and o['meaning']['id'] != ans['meaning']['id']
            and o['meaning']['en'] != ans['meaning']['en']
            and subject_of(o) == subj
            and similar_lines(ans, o)
            and not tense_only(ans, o)
        ]
        for i, first in enumerate(cands):
            for second in cands[i + 1:]:
                if (first['meaning']['id'] == second['meaning']['id']
                        or first['meaning']['en'] == second['meaning']['en']):
                    continue
                if not all(k in first.get('words', []) or k in second.get('words', []) for k in need):
                    continue
                cand = understand(key, kind, [ans], [first], [second])
                if rapi.exercise_ok(cand):
                    return [cand]
    return []


def _lines(exercises):
    for q in exercises:
        if q['kind'] in ('listen', 'read'):
            for choice in q['choices']:
                yield from choice


def split24(old, first, titles, roles, with_sessions=True, assume_clips=True, prior_paws=(), word_first=False,
            kanji_per=4, lean_writes=False):
    """Bagi 16 Paw lama (48 pola, 96 kanji) menjadi 24 Paw: 2 pola baru, 1 pola ulang, dan 4 kanji per Paw.

    `word_first`: kanji yang kata pembawanya baru dikenalkan di Paw sesudahnya (G33) digeser ke Paw itu, dan tempatnya
    diisi kanji berikutnya yang katanya sudah dikenal, supaya tiap Paw tetap 4 kanji.
    `kanji_per`: jumlah kanji per Paw (N3 Osaka 5, `docs/arsip/Rancangan_N3_atum.md`).
    `lean_writes`: jari 3 dan telapak masing-masing satu soal tulis lebih sedikit (N3), supaya porsi L07 tetap di patokan
    N5 walau sesi N3 lebih pendek.
    """
    fingers = _pattern_steps(old)
    assert len(fingers) == 2 * PAWS, len(fingers)
    carriers = [c for paw in old for c in paw['carriers']]
    assert len(carriers) == kanji_per * PAWS, len(carriers)
    words_by_key = {w['key']: w for paw in old for w in paw['words']}
    # Kata kartu kanji bisa berasal dari kota sebelumnya.
    known_words = {**N4_KNOWN, **words_by_key}
    pattern_meta = {k: v for paw in old for k, v in paw['patterns'].items()}
    # Kalimat contoh tiap pola, dari semua soal Paw lama (untuk jari ulang dan langkah gabungan).
    lines_of = {}
    for paw in old:
        for st in paw['steps']:
            for line in _lines(st['exercises']):
                if line['pattern']:
                    lines_of.setdefault(line['pattern'], {})[line['jp']] = line
    writes_of = {}
    for paw in old:
        for st in paw['steps']:
            for q in st['exercises']:
                if q['kind'] == 'write':
                    writes_of.setdefault(q['target'], {})[q['example']] = q

    city_words = set(words_by_key)
    known = set()
    kanji_of = [carriers[kanji_per * i:kanji_per * (i + 1)] for i in range(PAWS)]
    if word_first:
        kanji_of = _word_first(carriers, fingers, words_by_key, kanji_per)

    def usable(words):
        return all(w not in city_words or w in known for w in words)

    paws = []
    for i in range(PAWS):
        number = first + i
        pid = f'paw-{number:02d}'
        (_, key_a, step_a), (_, key_b, step_b) = fingers[2 * i], fingers[2 * i + 1]
        own = {key_a, key_b}
        review_key = fingers[2 * i - 3][1] if i >= 2 else None
        kanji = kanji_of[i]
        near = number >= MULAI_PAW

        def localize(st, new_key):
            st = copy.deepcopy(st)
            st['key'] = new_key
            st['cards'] = [c for c in st['cards'] if 'carrier' not in c]
            kept = []
            for q in st['exercises']:
                if q['kind'] == 'carrier':
                    continue
                if q['kind'] == 'write' and q['target'] not in own:
                    continue
                if q['kind'] in ('listen', 'read'):
                    for choice in q['choices']:
                        for line in choice:
                            if line['pattern'] not in own:
                                line['pattern'] = None
                kept.append(q)
            st['exercises'] = kept
            return st

        one = localize(step_a, 'one')
        two = localize(step_b, 'two')
        introduced = [w for st in (one, two) for c in st['cards'] for w in c.get('words', [])]
        known.update(introduced)

        # Jari 3: kanji Paw ini dan ulang satu pola lama (kalimat tanpa label pola).
        three_cards = [{'carrier': c['char']} for c in kanji]
        three_ex = []
        same_paw = list(dict.fromkeys(x['word'] for x in kanji if usable([x['word']])))
        earlier = list(dict.fromkeys(
            x['word'] for x in reversed(carriers[:kanji_per * (i + 1)])
            if x['word'] not in same_paw and usable([x['word']])
        ))
        fallback = list(dict.fromkeys(
            x['word'] for x in carriers
            if x['word'] not in same_paw and x['word'] not in earlier and usable([x['word']])
        ))
        for idx_c, c in enumerate(kanji):
            own_others = [w for w in same_paw if w != c['word']]
            shift = (i + idx_c) % len(own_others) if own_others else 0
            own_others = own_others[shift:] + own_others[:shift]
            others = [w for w in [*own_others, *earlier, *fallback]
                      if not mirip(known_words[c['word']], known_words[w], number)][:2]
            three_ex.append({'key': f's3-carrier-{c["char"]}', 'kind': 'carrier', 'target': c['word'],
                             'chars': [x['char'] for x in kanji if x['word'] == c['word']],
                             'choices': [c['word'], *others]})
        # Kanji dengan kata yang sama cukup satu soal.
        seen = set()
        three_ex = [q for q in three_ex if not (q['target'] in seen or seen.add(q['target']))]
        if review_key:
            rev = [x for x in lines_of[review_key].values() if usable(x['words'])][:3]
            plain = [dict(line, pattern=None) for line in rev]
            if len(plain) >= 3:
                three_ex.append(understand('s3-listen-ulang', 'listen', [plain[0]], [plain[1]], [plain[2]]))
                three_ex.append(understand('s3-read-ulang', 'read', [plain[1]], [plain[2]], [plain[0]]))

        # Seimbangkan jari 1 dan 2 agar tidak melebihi batas G10 4 sesi (maks 11 kata per jari berpola):
        # kata berlebih beserta soal non-match yang memakainya dipindah ke jari 3 (yang hanya punya 4 kanji = 8 slot kosong).
        # Kata tetap disisipkan sebelum kartu kanji agar G33 tetap terpenuhi, dan 0 kata hilang.
        def _ex_words(q):
            if q['kind'] == 'write':
                return list(q.get('words', [])) + (q['context'].get('words', []) if q.get('context') else [])
            if q['kind'] in ('read', 'listen'):
                return [w for ch in q.get('choices', []) for ln in ch for w in ln.get('words', [])]
            return []

        moved_to_three = []
        two_used = {
            w for c in two['cards'] if 'pattern' in c
            for ex in c.get('examples', []) for w in ex.get('words', [])
        } | {
            w for q in two['exercises']
            for w in (q.get('words', []) if q['kind'] == 'match' else _ex_words(q))
        }
        for st in (one, two):
            forbidden = two_used if st is one else set()
            while sum(len(c.get('words', [])) for c in st['cards']) > 11:
                step_words = [w for c in st['cards'] for w in c.get('words', [])]
                pat_words = {
                    w for c in st['cards'] if 'pattern' in c
                    for ex in c.get('examples', []) for w in ex.get('words', [])
                }
                cands = [w for w in step_words if w not in pat_words and w not in forbidden]
                if not cands:
                    cands = [w for w in step_words if w not in pat_words] or list(step_words)
                cands.sort(key=lambda w: (sum(1 for q in st['exercises'] if q['kind'] != 'match' and w in _ex_words(q)),
                                          -step_words.index(w)))
                chosen = cands[0]
                new_cards = []
                for c in st['cards']:
                    if 'words' in c and chosen in c['words']:
                        rest = [w for w in c['words'] if w != chosen]
                        if rest:
                            new_cards.append({**c, 'words': rest})
                    else:
                        new_cards.append(c)
                st['cards'] = new_cards
                moved_to_three.append(chosen)
                kept_ex = []
                for q in st['exercises']:
                    if q['kind'] != 'match' and chosen in _ex_words(q):
                        three_ex.append(q)
                    elif q['kind'] == 'match' and chosen in q['words']:
                        rest = [w for w in q['words'] if w != chosen]
                        if len(rest) >= 3:
                            q['words'] = rest
                            kept_ex.append(q)
                    else:
                        kept_ex.append(q)
                st['exercises'] = kept_ex
                if st is one and chosen in two_used:
                    # Jika kata dipakai di jari 2, pindahkan soal non-match jari 2 terkait ke jari 3 juga.
                    kept_two = []
                    for q in two['exercises']:
                        if q['kind'] != 'match' and chosen in _ex_words(q):
                            three_ex.append(q)
                        elif q['kind'] == 'match' and chosen in q['words']:
                            rest = [w for w in q['words'] if w != chosen]
                            if len(rest) >= 3:
                                q['words'] = rest
                                kept_two.append(q)
                        else:
                            kept_two.append(q)
                    two['exercises'] = kept_two
            # Batasi authored match di jari 1 & 2 maks 1 (sisanya ditutup jari 4) agar 4 sesi tidak bentrok L05.
            m_seen = 0
            capped = []
            for q in st['exercises']:
                if q['kind'] == 'match':
                    if m_seen < 1:
                        capped.append(q)
                        m_seen += 1
                else:
                    capped.append(q)
            st['exercises'] = capped

        if moved_to_three:
            three_cards = [{'words': moved_to_three}] + three_cards
        introduced = [w for st in (one, two) for c in st['cards'] for w in c.get('words', [])] + moved_to_three
        matched = {w for st in (one, two) for q in st['exercises'] if q['kind'] == 'match' for w in q['words']}

        la = [x for x in lines_of[key_a].values() if usable(x['words'])]
        lb = [x for x in lines_of[key_b].values() if usable(x['words'])]
        wa = [x for x in writes_of[key_a].values() if usable(x['words'])]
        wb = [x for x in writes_of[key_b].values() if usable(x['words'])]
        assert len(la) >= 2 and len(lb) >= 2 and wa and wb, (pid, len(la), len(lb), len(wa), len(wb))
        # Kata yang belum dilatih di jari 1 dan 2 dilatih di jari 4 (pasangan paling sedikit 3 kata, maks 4 pasangan
        # agar jari 4 tidak pernah melampaui 4 sesi).
        loose = [w for w in introduced if w not in matched]
        practice = groups_of(loose, words_by_key, near) if loose else []
        if near:
            practice = _padded(practice, introduced, words_by_key)
        if practice and len(practice[-1]) < 3:
            extra = [w for w in introduced if w not in practice[-1]][: 3 - len(practice[-1])]
            practice[-1] += extra
        while len(practice) > 4:
            tail = practice.pop()
            for w in tail:
                wm = (words_by_key.get(w) or {}).get('meaning', {}).get('id', w)
                wjp = (words_by_key.get(w) or {}).get('jp', w)
                target_g = next(
                    (g for g in sorted(practice, key=len)
                     if not (near and _clash(w, g, words_by_key)) and all((words_by_key.get(x) or {}).get('meaning', {}).get('id', x) != wm for x in g)
                     and all((words_by_key.get(x) or {}).get('jp', x) != wjp for x in g)),
                    practice[-1],
                )
                target_g.append(w)
        # Jari 3 juga menulis ulang kedua pola Paw ini dan memasangkan katanya, supaya porsi L07 dan L05 setara N5.
        three_ex += [
            dict(copy.deepcopy(wa[-1]), key='s3-write-a'),
            dict(copy.deepcopy(wb[-1]), key='s3-write-b'),
            *([dict(copy.deepcopy(wa[1]), key='s3-write-a2')] if len(wa) > 1 and not lean_writes else []),
            # Satu pasangan saja: dua L05 dalam satu sesi tidak boleh.
            match('s3-match-1', list(groups_of(introduced, words_by_key, near)[0])),
        ]
        three = step('three', 'Ulang dan kanji', 'Review and kanji', three_cards, three_ex)
        four = step('four', 'Latihan gabungan', 'Mixed practice', [], [
            *single_understand('s4-listen-mix', 'listen', la, lb, words=words_by_key),
            # Satu kalimat per soal baca (supaya bank ujian tahap punya cukup kalimat utuh), diselingi soal tulis.
            understand('s4-read-a', 'read', [la[0]], [la[1]], [lb[0]]),
            dict(copy.deepcopy(wa[0]), key='s4-write-a'),
            understand('s4-read-b', 'read', [lb[1]], [lb[0]], [la[1]]),
            dict(copy.deepcopy(wb[0]), key='s4-write-b'),
            *single_understand('s4-read-mix', 'read', lb, la, words=words_by_key,
                               exclude={la[0]['jp'], lb[1]['jp']}),
            dict(copy.deepcopy(wa[1 % len(wa)]), key='s4-write-a2'),
            dict(copy.deepcopy(wb[1 % len(wb)]), key='s4-write-b2'),
            *(match(f's4-match-{n + 1}', g) for n, g in enumerate(practice or [list(groups_of(introduced, words_by_key, near)[-1 if not near else 0])])),
        ])
        palm = step('palm', 'Tantangan', 'Challenge', [], [
            dict(copy.deepcopy(wa[1 % len(wa)]), key='palm-write-a'),
            dict(copy.deepcopy(wb[1 % len(wb)]), key='palm-write-b'),
            *([] if lean_writes else [dict(copy.deepcopy(wa[2 % len(wa)]), key='palm-write-a2')]),
            dict(copy.deepcopy(wb[2 % len(wb)]), key='palm-write-b2'),
            *single_understand('palm-listen', 'listen', la, lb, words=words_by_key),
        ])
        groups = groups_of(introduced, words_by_key, near)
        if near:
            groups = _padded(groups, introduced, words_by_key)
        review = step('review', 'Ingat lagi', 'Recall it', [], [
            dict(copy.deepcopy(wa[-1]), key='rev-write-a'),
            *([understand('rev-read-a', 'read', [la[2]], [la[0]], [lb[1]])] if len(la) > 2 else []),
            dict(copy.deepcopy(wb[-1]), key='rev-write-b'),
            *([understand('rev-read-b', 'read', [lb[2]], [lb[1]], [la[0]])] if len(lb) > 2 else []),
            dict(copy.deepcopy(wa[0]), key='rev-write-a2'),
            dict(copy.deepcopy(wb[0]), key='rev-write-b2'),
            *single_understand('rev-listen', 'listen', lb, la, words=words_by_key),
            *(match(f'rev-match-{n + 1}', g) for n, g in enumerate(groups)),
        ])
        # Kunci soal unik dalam satu Paw.
        used = set()
        for st in (one, two, three, four, palm, review):
            for q in st['exercises']:
                base, n = q['key'], 2
                while q['key'] in used:
                    q['key'] = f'{base}-{n}'
                    n += 1
                used.add(q['key'])
        paws.append({
            'id': pid,
            'prev': f'paw-{number - 1:02d}',
            'title': text(*titles[i]),
            'words': [copy.deepcopy(words_by_key[w]) for w in introduced if w in words_by_key],
            'carriers': copy.deepcopy(kanji),
            'patterns': {k: pattern_meta[k] for k in (key_a, key_b)},
            'steps': [one, two, three, four, palm, review],
        })
    for paw in paws:
        assert_distinct_matches(paw)
    if with_sessions:
        attach_n4_sessions(paws, assume_clips=assume_clips, prior_paws=prior_paws, roles=roles)
    return paws
