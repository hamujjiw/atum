"""Okayama 24 Paw (`docs/Rancangan_N4_48_Paw_atum.md`, disetujui pemilik 3 Desember 2026: "oke Okayama 24").

Isi Okayama lama (16 Paw, 48 pola, 96 kanji di `paw37.py` sampai `paw52.py`) disusun ulang menjadi 24 Paw yang seringan N5:
tiap Paw mengenalkan 2 pola (jari 1 dan 2, diambil utuh dari jari pola Paw lama beserta kata, kartu, dan soalnya), jari 3
mengulang satu pola dari beberapa Paw sebelumnya sambil mengenalkan 4 kanji, lalu jari 4, telapak, dan Ingat lagi disusun
dari kalimat kedua pola itu. Urutan pola dan kanji tetap urutan lama, jadi beban naik tetap halus.

Spesifikasi Paw lama tetap menjadi sumber kalimat dan kata; berkas ini hanya membagi ulang.
"""
import copy

from n4.batch3 import build_okayama_all
from n4.common import attach_n4_sessions, match, step, text, understand

PAWS = 24
# Paw Okayama baru lebih pendek, jadi pengisi sesi mendahulukan menulis (L07) dan pasangan (L05) sebelum susun kalimat
# (L06) dan pilih kanji (L09), supaya porsinya setara N5.
OKAYAMA_ROLES = {
    'recognize': ['L03', 'L05', 'L02', 'L06', 'L09', 'L03w', 'L02w'],
    'produce': ['L04', 'L07', 'L06', 'L09', 'L04w'],
    'mix': ['L07', 'L05', 'L02', 'L04', 'L03', 'L06', 'L09', 'L03w', 'L04w', 'L02w'],
    'review': ['L04', 'L07', 'L05', 'L02', 'L03', 'L06', 'L09', 'L04w', 'L03w', 'L02w'],
    'any': ['L03', 'L04', 'L02', 'L07', 'L05', 'L06', 'L09', 'L02j', 'L03w', 'L04w', 'L02w', 'L02wj'],
}
FIRST = 37

# Judul Paw baru (bagian 3 Rancangan, tabel Okayama 24 Paw).
TITLES = [
    ('Tiba dan bertanya', 'Arriving and asking'),
    ('Minta tolong dan bisa', 'Asking for help and can do'),
    ('Bisa atau tidak di kedai', 'Can or cannot at the diner'),
    ('Kafe dekat stasiun', 'A café near the station'),
    ('Kamar sudah siap', 'The room is ready'),
    ('Bersiap menginap', 'Getting ready to stay'),
    ('Rencana ke pulau', 'Plans for the island'),
    ('Mencoba dan menyarankan', 'Trying and suggesting'),
    ('Di klinik', 'At the clinic'),
    ('Cara ke Korakuen', 'How to get to Korakuen'),
    ('Kalau dan supaya', 'If and so that'),
    ('Belajar dan menabung', 'Studying and saving'),
    ('Toko oleh-oleh', 'The souvenir shop'),
    ('Memilih dan kabar festival', 'Choosing and festival news'),
    ('Cuaca hari festival', 'Festival day weather'),
    ('Hari sial', 'An unlucky day'),
    ('Barang rusak di tempat kerja', 'Broken things at work'),
    ('Kerja paruh waktu', 'Part-time work'),
    ('Di museum', 'At the museum'),
    ('Menjelaskan dan menyambut tamu', 'Explaining and welcoming guests'),
    ('Melayani tamu di kafe', 'Serving guests at the café'),
    ('Bicara sopan tentang diri', 'Speaking humbly about yourself'),
    ('Minta tolong dan bersiap', 'Asking politely and getting ready'),
    ('Sampai jumpa, Okayama', 'See you, Okayama'),
]


def _pattern_steps(old):
    """Jari pola Paw lama berurutan: (paw lama, kunci pola, langkah)."""
    out = []
    for paw in old:
        for st in paw['steps']:
            keys = [c['pattern'] for c in st['cards'] if 'pattern' in c]
            if keys:
                out.append((paw, keys[0], st))
    return out


def groups_of(words):
    """Kata dibagi per empat untuk soal pasangan; sisa kurang dari tiga digabung ke kelompok sebelumnya."""
    groups = [words[j:j + 4] for j in range(0, len(words), 4)]
    if len(groups) > 1 and len(groups[-1]) < 3:
        tail = groups.pop()
        groups[-1] = groups[-1] + tail
    return groups


def _lines(exercises):
    for q in exercises:
        if q['kind'] in ('listen', 'read'):
            for choice in q['choices']:
                yield from choice


def build_okayama24(with_sessions=True, assume_clips=True):
    old = build_okayama_all(with_sessions=False, assume_clips=assume_clips)
    fingers = _pattern_steps(old)
    assert len(fingers) == 2 * PAWS, len(fingers)
    carriers = [c for paw in old for c in paw['carriers']]
    assert len(carriers) == 4 * PAWS, len(carriers)
    words_by_key = {w['key']: w for paw in old for w in paw['words']}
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

    okayama_words = set(words_by_key)
    known = set()

    def usable(words):
        return all(w not in okayama_words or w in known for w in words)

    paws = []
    for i in range(PAWS):
        number = FIRST + i
        pid = f'paw-{number:02d}'
        (_, key_a, step_a), (_, key_b, step_b) = fingers[2 * i], fingers[2 * i + 1]
        own = {key_a, key_b}
        review_key = fingers[2 * i - 3][1] if i >= 2 else None
        kanji = carriers[4 * i:4 * i + 4]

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
        matched = {w for st in (one, two) for q in st['exercises'] if q['kind'] == 'match' for w in q['words']}

        # Jari 3: kanji Paw ini dan ulang satu pola lama (kalimat tanpa label pola).
        three_cards = [{'carrier': c['char']} for c in kanji]
        three_ex = []
        for c in kanji:
            others = [x['word'] for x in carriers if x['word'] != c['word']][:2]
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

        la = [x for x in lines_of[key_a].values() if usable(x['words'])]
        lb = [x for x in lines_of[key_b].values() if usable(x['words'])]
        wa = [x for x in writes_of[key_a].values() if usable(x['words'])]
        wb = [x for x in writes_of[key_b].values() if usable(x['words'])]
        assert len(la) >= 2 and len(lb) >= 2 and wa and wb, (pid, len(la), len(lb), len(wa), len(wb))
        # Kata yang belum dilatih di jari 1 dan 2 dilatih di jari 4 (pasangan paling sedikit 3 kata).
        loose = [w for w in introduced if w not in matched]
        practice = [loose[j:j + 4] for j in range(0, len(loose), 4)]
        if practice and len(practice[-1]) < 3:
            extra = [w for w in introduced if w not in practice[-1]][: 3 - len(practice[-1])]
            practice[-1] += extra
        # Jari 3 juga menulis ulang kedua pola Paw ini dan memasangkan katanya, supaya porsi L07 dan L05 setara N5.
        three_ex += [
            dict(copy.deepcopy(wa[-1]), key='s3-write-a'),
            dict(copy.deepcopy(wb[-1]), key='s3-write-b'),
            *([dict(copy.deepcopy(wa[1]), key='s3-write-a2')] if len(wa) > 1 else []),
            # Satu pasangan saja: dua L05 dalam satu sesi tidak boleh.
            match('s3-match-1', list(groups_of(introduced)[0])),
        ]
        three = step('three', 'Ulang dan kanji', 'Review and kanji', three_cards, three_ex)
        four = step('four', 'Latihan gabungan', 'Mixed practice', [], [
            understand('s4-listen-mix', 'listen', [la[0], lb[0]], [la[1], lb[1]], [la[2 % len(la)], lb[2 % len(lb)]]),
            # Satu kalimat per soal baca (supaya bank ujian tahap punya cukup kalimat utuh), diselingi soal tulis.
            understand('s4-read-a', 'read', [la[0]], [la[1]], [lb[0]]),
            dict(copy.deepcopy(wa[0]), key='s4-write-a'),
            understand('s4-read-b', 'read', [lb[1]], [lb[0]], [la[1]]),
            dict(copy.deepcopy(wb[0]), key='s4-write-b'),
            understand('s4-read-mix', 'read', [lb[1], la[1]], [lb[0], la[0]], [lb[2 % len(lb)], la[2 % len(la)]]),
            dict(copy.deepcopy(wa[1 % len(wa)]), key='s4-write-a2'),
            dict(copy.deepcopy(wb[1 % len(wb)]), key='s4-write-b2'),
            *(match(f's4-match-{n + 1}', g) for n, g in enumerate(practice or [list(groups_of(introduced)[-1])])),
        ])
        palm = step('palm', 'Tantangan', 'Challenge', [], [
            dict(copy.deepcopy(wa[1 % len(wa)]), key='palm-write-a'),
            dict(copy.deepcopy(wb[1 % len(wb)]), key='palm-write-b'),
            dict(copy.deepcopy(wa[2 % len(wa)]), key='palm-write-a2'),
            dict(copy.deepcopy(wb[2 % len(wb)]), key='palm-write-b2'),
            understand('palm-listen', 'listen', [la[0], lb[1]], [lb[0], la[1]], [la[1], lb[0]]),
        ])
        groups = groups_of(introduced)
        review = step('review', 'Ingat lagi', 'Recall it', [], [
            dict(copy.deepcopy(wa[-1]), key='rev-write-a'),
            *([understand('rev-read-a', 'read', [la[2]], [la[0]], [lb[1]])] if len(la) > 2 else []),
            dict(copy.deepcopy(wb[-1]), key='rev-write-b'),
            *([understand('rev-read-b', 'read', [lb[2]], [lb[1]], [la[0]])] if len(lb) > 2 else []),
            dict(copy.deepcopy(wa[0]), key='rev-write-a2'),
            dict(copy.deepcopy(wb[0]), key='rev-write-b2'),
            understand('rev-listen', 'listen', [lb[0], la[-1]], [la[0], lb[-1]], [lb[1], la[1]]),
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
            'title': text(*TITLES[i]),
            'words': [copy.deepcopy(words_by_key[w]) for w in introduced if w in words_by_key],
            'carriers': copy.deepcopy(kanji),
            'patterns': {k: pattern_meta[k] for k in (key_a, key_b)},
            'steps': [one, two, three, four, palm, review],
        })
    if with_sessions:
        attach_n4_sessions(paws, assume_clips=assume_clips, roles=OKAYAMA_ROLES)
    return paws


def kanji_paws():
    """Nomor Paw baru tiap kanji Okayama (4 per Paw, urutan lama)."""
    old = build_okayama_all(with_sessions=False)
    carriers = [c['char'] for paw in old for c in paw['carriers']]
    return {char: FIRST + index // 4 for index, char in enumerate(carriers)}
