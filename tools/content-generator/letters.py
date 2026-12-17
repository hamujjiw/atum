"""Generator surat Tegami (Hiroshima dan Okayama): ubah naskah di tegami/naskah.py jadi content/letters.json.

Naskah hanya berisi teks utuh. Di sini tiap paragraf dipotong lewat kamus yang sama dengan pelajaran, ditolak kalau
memuat butir yang belum diajarkan sampai unit terakhir tahap pemicunya, ditulis ulang dengan bentuk kanji unit itu,
lalu dibagi jadi lembar. Dipanggil build.py setelah soal pelajaran dirender (`compile_letters`).
"""
import os
import random
import re
import sys

import core

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tegami'))
import naskah  # noqa: E402
import naskah_osaka  # noqa: E402
import naskah_kyoto  # noqa: E402
import naskah_nagoya  # noqa: E402
import naskah_shizuoka  # noqa: E402
import naskah_yokohama  # noqa: E402
import naskah_tokyo  # noqa: E402
import naskah_sendai  # noqa: E402


SENDERS = {'atum', 'miko', 'ace', 'mochi', 'bersama'}
PAPERS = SENDERS
NAME_TAG = '{nama}'
# Nama kucing pengguna menggantikan クロ/Kuro, nama contoh di naskah (batas kata Latin agar Kuromon tidak terganti).
NAMEHOLDER_JP = 'クロ'
NAMEHOLDER_ID = 'Kuro'
NAMEHOLDER_ID_RE = re.compile(rf'\b{re.escape(NAMEHOLDER_ID)}\b')
SHEET_MAX = 110
# Kertas surat di HP 360 px memuat sekitar 14 huruf per baris dan 11 baris isi; tiap paragraf mulai di baris baru.
LINE_CHARS = 14
SHEET_LINES = 11
NEW_MAX = 5
KNOWN_MIN = 0.98
QUESTIONS = (2, 3)
# Nama yang tidak dihitung sebagai kata baru; yang belum ada di kamus pelajaran didaftarkan sebagai nama supaya bisa diketuk.
CATS = [('ミコ', 'みこ', 'Miko'), ('アトム', 'あとむ', 'Atum'), ('エース', 'えーす', 'Ace'), ('モチ', 'もち', 'Mochi')]
PLACES = [('ひろしま', 'Hiroshima'), ('ふくおか', 'Fukuoka'), ('おかやま', 'Okayama'), ('くらしき', 'Kurashiki'), ('こうべ', 'Kobe')]
NAMES = [jp for jp, _, _ in CATS] + [jp for jp, _ in PLACES]
# Ungkapan Paw Okayama (paw-44 & paw-50) yang sudah diajarkan sebelum surat pemicunya, agar selaras di Tegami.
OKAYAMA_PAW_TOKENS = [
    ('k2-u8', 'ちょきんしています', 'ちょきんしています', 'sedang menabung', 'saving money'),
    ('k2-u14', 'おすわりください', 'おすわりください', 'silakan duduk', 'please have a seat'),
]

LETTERS = []


def para(jp, meaning=None, english=None, kind='body'):
    """Satu paragraf: teks Jepang, terjemahan Indonesia dan Inggris. `{nama}` diganti nama kucing pengguna."""
    return {'kind': kind, 'jp': jp, 'meaning': meaning, 'english': english}


def nw(jp, meaning, english, kana=None):
    """Kata baru yang dikenalkan surat ini; jadi butir kata dengan asal surat itu."""
    return {'jp': jp, 'meaning': meaning, 'english': english, 'kana': kana or jp}


def ask(prompt, english, answer, english_answer, wrong):
    """Soal paham: pilihan Indonesia. `wrong` berisi (teks, terjemahan)."""
    return {'prompt': prompt, 'english': english, 'answer': (answer, english_answer), 'wrong': wrong}


def reply(frame, prompt, english, model, accept=()):
    """Balasan: kerangka `{pengirim}さんへ`, contoh utama, dan balasan lain yang wajar."""
    return {'frame': frame, 'prompt': prompt, 'english': english, 'model': model, 'accept': list(accept)}


def letter(id_, stage, sender, place, paper, title, english_title, paras, new, questions, reply_, limit=None):
    LETTERS.append({'id': id_, 'stage': stage, 'sender': sender, 'place': place, 'paper': paper, 'title': title,
                    'english_title': english_title, 'paras': paras, 'new': new, 'questions': questions,
                    'reply': reply_, 'limit': limit})


def from_naskah(d):
    """Naskah (tegami/naskah.py) ke bentuk letter(): pembuka dan tanda tangan ditambahkan di sini."""
    paras = [para(f'{NAME_TAG}さんへ', kind='to')]
    paras += [para(jp, mean, eng) for jp, mean, eng in d['paras']]
    paras.append(para(d['sign'], kind='from'))
    questions = [ask(q, qe, ids[0], ens[0], list(zip(ids[1:], ens[1:]))) for q, qe, ids, ens in d['ask']]
    frame, prompt, english, model, accept = d['reply']
    return dict(id_=d['id'], stage=d['stage'], sender=d['sender'], place=d['place'].lower(), paper=d['sender'],
                title=d['title'][0], english_title=d['title'][1], paras=paras,
                new=[nw(*n) for n in d['new']], questions=questions,
                reply_=reply(frame, prompt, english, model, accept), limit=d['limit'])


def register_names():
    for jp, kana, romaji in CATS:
        if jp not in core.DICT:
            core.name(jp, kana, romaji, f'{romaji} (kucing temanmu)', f'{romaji} (your cat friend)')
    for jp, romaji in PLACES:
        if jp not in core.DICT:
            core.name(jp, jp, romaji, romaji, romaji)
    for _, jp, kana, meaning, english in OKAYAMA_PAW_TOKENS:
        if jp not in core.DICT:
            core.gloss(jp, kana, meaning, english, always=True)


# Tahap yang suratnya dinonaktifkan sementara (Hiroshima baru, sampai naskahnya ditulis ulang).
SKIP_STAGES = set()


def define_all():
    LETTERS.clear()
    for d in naskah.LETTERS + naskah.LETTERS_KOBE:
        if d['stage'] not in SKIP_STAGES:
            letter(**from_naskah(d))


def _fail(letter_id, message):
    raise SystemExit(f'{letter_id}: {message}')


def _chars(text):
    """Panjang tanpa tanda baca, spasi, dan {nama}."""
    return len(re.sub(rf'[{re.escape(core.PUNCT)}\s]|{re.escape(NAME_TAG)}', '', text))


def _with_name(text):
    return NAMEHOLDER_ID_RE.sub(NAME_TAG, text.replace(NAMEHOLDER_JP, NAME_TAG))


def _stage_last_unit(stage):
    if stage not in core.STAGES:
        return None
    return core.STAGES[stage][-1]


class Known:
    """Butir dan tulisan yang sudah diajarkan sampai unit `limit` (dari soal yang sudah dirender)."""

    def __init__(self, units, limit):
        at = core.UNITS.index(limit)
        self.items = {i for u in core.UNITS[:at + 1] for i in core.UNIT_ITEMS.get(u, [])}
        self.tokens = set()
        seen = set()
        for u in core.UNITS[:at + 1]:
            for text in _jp_strings(units[u]):
                if text not in seen:
                    seen.add(text)
                    self.tokens.update(t for t, kind in core.segment(text) if kind == 'w')
        for since, jp, *_ in OKAYAMA_PAW_TOKENS:
            if since in core.UNITS and core.UNITS.index(since) <= at:
                self.tokens.add(jp)


def _jp_strings(obj):
    if isinstance(obj, str):
        if core.JP_RE.search(obj) and not re.search(r'[A-Za-z]', obj):
            yield obj
    elif isinstance(obj, list):
        for x in obj:
            yield from _jp_strings(x)
    elif isinstance(obj, dict):
        for k, v in obj.items():
            if k not in ('audioText', 'items', 'id'):
                yield from _jp_strings(v)


def _check_text(lid, text, known, new_surfaces, stats):
    """Potong `text`, tolak butir yang belum diajarkan, dan kembalikan (id butir kata, token) yang dipakai."""
    masked = text.replace(NAME_TAG, '')
    items, tokens = [], []
    for tok, kind in core.segment(masked):
        if kind == 'p':
            continue
        if kind == 'u':
            _fail(lid, f'huruf atau kata tidak dikenal di "{text}": {tok}')
        entry = core.DICT[tok]
        if entry.get('pos') == 'name' or tok in NAMES:
            tokens.append(tok)
            continue
        stats['tokens'] += 1
        if tok in new_surfaces:
            stats['new'] += 1
            items.append(new_surfaces[tok])
            tokens.append(tok)
            continue
        item = entry.get('item')
        if item and item not in known.items:
            _fail(lid, f'"{tok}" ({item}) belum diajarkan sampai unit batas surat: {text}')
        if tok not in known.tokens:
            _fail(lid, f'"{tok}" belum pernah muncul di pelajaran sampai unit batas surat: {text}')
        stats['known'] += 1
        tokens.append(tok)
        if item and item.startswith('vocab:'):
            items.append(item)
    return list(dict.fromkeys(items)), tokens


def _sheets(lid, paras):
    """Bagi paragraf jadi lembar (paling banyak SHEET_MAX karakter); paragraf tidak dipotong."""
    for p in paras:
        if _chars(p['jp']) > SHEET_MAX:
            _fail(lid, f'paragraf {_chars(p["jp"])} karakter, lebih dari {SHEET_MAX}: {p["jp"]}')
    sheets, cur, size, lines = [], [], 0, 0
    last = paras[-1]
    for p in paras:
        n = _chars(p['jp'])
        rows = -(-len(p['jp']) // LINE_CHARS)
        if cur and (size + n > SHEET_MAX or lines + rows > SHEET_LINES):
            sheets.append(cur)
            cur, size, lines = [], 0, 0
        cur.append(p)
        size += n
        lines += rows
    sheets.append(cur)
    if len(sheets) > 1 and len(sheets[-1]) == 1 and len(sheets[-2]) > 2:
        sheets[-1].insert(0, sheets[-2].pop())
    # Tanda tangan selalu di lembar terakhir; kalau lembar itu melebihi batas, paragraf terakhir sebelumnya pindah ke
    # lembar baru bersama tanda tangan.
    assert sheets[-1][-1] is last
    return [{'paras': s} for s in sheets]


def _registered_new(lid, new):
    surfaces = {}
    for n in new:
        key = f'letter-{core.romaji_of(n["kana"])}'
        id_ = core.word(key, n['jp'], n['kana'], n['meaning'], n['english'], emoji=False, entry=n['jp'] not in core.DICT)
        core.ITEMS[id_]['letter'] = lid
        # Butir surat bukan bagian dari daftar kata unit mana pun.
        words = core.UNIT_WORDS.get(core.CUR['unit'], [])
        if id_ in words:
            words.remove(id_)
        surfaces[n['jp']] = id_
    return surfaces


# Hiroshima 24 Paw (12 tahap peta): 7 surat (surat-h3..h9, tahap lama 4..8, 20, 21) dipetakan monoton mulai tahap 3
# (selaras tes placement-migration-safety) sampai tahap 12 agar surat-h9 terbuka setelah paw-hiroshima-ujian / paw-48.
HIROSHIMA24_LETTER_TAHAP = {4: 3, 5: 5, 6: 6, 7: 8, 8: 9, 20: 11, 21: 12}
# Okayama 24 Paw (docs/Rancangan_N4_48_Paw_atum.md): tahap lama t berakhir di tahap peta Paw ceil(3t/2), jadi surat
# tahap lama 9..16 (Okayama Tahap 1..8) terbuka setelah tahap peta Paw yang memuat akhir materinya.
OKAYAMA24_LETTER_TAHAP = {9: 2, 10: 3, 11: 5, 12: 6, 13: 8, 14: 9, 15: 11, 16: 12}
# Kobe juga 24 Paw dalam 12 tahap peta, jadi tahap lama 22..29 (Kobe Tahap 1..8) mengikuti rumus yang sama.
OKAYAMA24_LETTER_TAHAP.update({22: 2, 23: 3, 24: 5, 25: 6, 26: 8, 27: 9, 28: 11, 29: 12})
OKAYAMA24_LETTER_TAHAP.update(HIROSHIMA24_LETTER_TAHAP)


def compile_letters(units):
    """Susun `content/letters.json` dari LETTERS. Semua pemeriksaan Bagian 7.3 PRD Tegami ada di sini."""
    define_all()
    register_names()
    out, seen_stages, learned = [], {}, {}
    last_unit = core.CUR['unit']
    order = [sid for cid in core.CITIES for sid in core.CITY_STAGES[cid]]
    for lt in sorted(LETTERS, key=lambda x: order.index(x['stage']) if x['stage'] in order else -1):
        lid = lt['id']
        if lt['sender'] not in SENDERS:
            _fail(lid, f'pengirim tidak dikenal: {lt["sender"]}')
        if lt['paper'] not in PAPERS:
            _fail(lid, f'kertas tidak dikenal: {lt["paper"]}')
        if lt['place'] not in core.CITIES:
            _fail(lid, f'kota pengirim tidak dikenal: {lt["place"]}')
        unit = _stage_last_unit(lt['stage'])
        if unit is None:
            _fail(lid, f'tahap {lt["stage"]} tidak dikenal')
        if lt['limit'] and lt['limit'] != unit:
            _fail(lid, f'unit batas {lt["limit"]} bukan unit terakhir tahap {lt["stage"]} ({unit})')
        if lt['stage'] in seen_stages:
            _fail(lid, f'tahap {lt["stage"]} sudah punya surat {seen_stages[lt["stage"]]}')
        seen_stages[lt['stage']] = lid
        if len(lt['new']) > NEW_MAX:
            _fail(lid, f'{len(lt["new"])} kata baru, paling banyak {NEW_MAX}')
        if not QUESTIONS[0] <= len(lt['questions']) <= QUESTIONS[1]:
            _fail(lid, f'soal paham harus {QUESTIONS[0]} sampai {QUESTIONS[1]}')
        if lt['paras'][0]['kind'] != 'to' or lt['paras'][-1]['kind'] != 'from':
            _fail(lid, 'paragraf pertama harus pembuka dan terakhir tanda tangan')

        core.CUR['unit'] = unit
        known = Known(units, unit)
        known.items |= set(learned.values())
        known.tokens |= set(learned)
        new_surfaces = _registered_new(lid, lt['new'])
        stats = {'tokens': 0, 'known': 0, 'new': 0}

        paras = []
        for p in lt['paras']:
            jp = _with_name(p['jp'])
            meaning = _with_name(p['meaning']) if p['meaning'] else None
            english = _with_name(p['english']) if p['english'] else None
            items, tokens = _check_text(lid, jp, known, new_surfaces, stats)
            core.USED_TOKENS.update(tokens)
            shown = core.render_text(jp, unit)
            entry = {'kind': p['kind'], 'jp': shown, 'audioText': _audio(jp)}
            if meaning:
                entry['meaning'] = meaning
                core.en(meaning, english)
            entry['items'] = items
            paras.append(entry)
        if stats['tokens'] and (stats['known'] + stats['new']) / stats['tokens'] < KNOWN_MIN:
            _fail(lid, 'token yang dikenal di bawah 98%')

        questions = _questions(lid, lt['questions'])

        rp = lt['reply']
        reply_out = None
        if rp:
            core.en(rp['prompt'], rp['english'])
            for text in [rp['model'], *rp['accept']]:
                _check_text(lid, text, known, new_surfaces, {'tokens': 0, 'known': 0, 'new': 0})
            _check_text(lid, rp['frame'], known, new_surfaces, {'tokens': 0, 'known': 0, 'new': 0})

            def pair(text):
                return {'text': core.render_text(text, unit), 'reading': _audio(text)}
            reply_out = {'frame': core.render_text(rp['frame'], unit), 'prompt': rp['prompt'],
                         'model': pair(rp['model']), 'accept': [pair(t) for t in rp['accept']]}

        sheets = _sheets(lid, paras)
        core.en(lt['title'], lt['english_title'])
        entry = {'id': lid, 'stage': lt['stage'], 'sender': lt['sender'], 'place': lt['place'],
                 'paper': lt['paper'], 'title': lt['title'], 'sheets': sheets,
                 'newItems': list(new_surfaces.values()), 'questions': questions}
        if reply_out:
            entry['reply'] = reply_out
        entry['chars'] = sum(_chars(p['jp']) for p in paras)
        if lt['stage'] in OKAYAMA24_LETTER_TAHAP:
            entry['pawStage'] = OKAYAMA24_LETTER_TAHAP[lt['stage']]
        out.append(entry)
        learned.update(new_surfaces)
        print(f'{lid}: {entry["chars"]} karakter, {len(sheets)} lembar, token {stats["tokens"]} '
              f'(baru {stats["new"]}), kata baru {len(new_surfaces)}')
    core.CUR['unit'] = last_unit
    return {'letters': out}


def _questions(lid, raw_questions):
    """Soal paham: pilihan diacak tetap per surat, jawaban jadi indeks."""
    questions = []
    for raw in raw_questions:
        # Nama contoh Kuro di soal paham jadi {nama}, sama dengan isi surat.
        q = {
            'prompt': _with_name(raw['prompt']),
            'english': _with_name(raw['english']),
            'answer': (_with_name(raw['answer'][0]), _with_name(raw['answer'][1])),
            'wrong': [(_with_name(t), _with_name(e)) for t, e in raw['wrong']],
        }
        core.en(q['prompt'], q['english'])
        core.en(q['answer'][0], q['answer'][1])
        for text, eng in q['wrong']:
            core.en(text, eng)
        choices = [q['answer'][0]] + [t for t, _ in q['wrong']]
        if len(set(choices)) != len(choices):
            _fail(lid, f'pilihan soal paham kembar: {choices}')
        if not 3 <= len(choices) <= 4:
            _fail(lid, f'soal paham harus punya 3 atau 4 pilihan: {q["prompt"]}')
        random.Random(f'{lid}:{q["prompt"]}').shuffle(choices)
        questions.append({'prompt': q['prompt'], 'choices': choices, 'answer': choices.index(q['answer'][0])})
    return questions


def _audio(text):
    """Kana untuk suara; `{nama}` tetap dibiarkan supaya pembuat suara memutuskan."""
    from n3.kegiatan_osaka import audio_kana
    return audio_kana(text, NAME_TAG)


def compile_paw_letters(kamus, city='osaka'):
    """Surat kota tanpa unit lama (Osaka: tegami/naskah_osaka.py, Kyoto: tegami/naskah_kyoto.py,
    Nagoya: tegami/naskah_nagoya.py): batasnya Paw terakhir
    tahap peta pemicunya, diperiksa dengan kamus Paw (n3/kegiatan_osaka.py). Teks ditulis apa adanya, tanpa render
    bentuk kanji."""
    from n3.kegiatan_osaka import paw_num
    if city == 'kyoto':
        from n3.kegiatan_kyoto import LETTER_LIMIT, LETTER_STAGE
        source = naskah_kyoto.LETTERS_KYOTO
    elif city == 'nagoya':
        from n3.kegiatan_nagoya import LETTER_LIMIT, LETTER_STAGE
        source = naskah_nagoya.LETTERS_NAGOYA
    elif city == 'shizuoka':
        from n2.kegiatan_shizuoka import LETTER_LIMIT, LETTER_STAGE
        source = naskah_shizuoka.LETTERS_SHIZUOKA
    elif city == 'yokohama':
        from n2.kegiatan_yokohama import LETTER_LIMIT, LETTER_STAGE
        source = naskah_yokohama.LETTERS_YOKOHAMA
    elif city == 'tokyo':
        from n2.kegiatan_tokyo import LETTER_LIMIT, LETTER_STAGE
        source = naskah_tokyo.LETTERS_TOKYO
    elif city == 'sendai':
        from n2.kegiatan_sendai import LETTER_LIMIT, LETTER_STAGE
        source = naskah_sendai.LETTERS_SENDAI
    elif city == 'n5':
        from kegiatan_n5n4 import EXTRA_LETTERS_N5 as source, LETTER_LIMIT_N5 as LETTER_LIMIT, LETTER_STAGE_N5 as LETTER_STAGE
    elif city == 'n4':
        from kegiatan_n5n4 import EXTRA_LETTERS_N4 as source, LETTER_LIMIT_N4 as LETTER_LIMIT, LETTER_STAGE_N4 as LETTER_STAGE
    else:
        from n3.kegiatan_osaka import LETTER_LIMIT, LETTER_STAGE
        source = naskah_osaka.LETTERS_OSAKA
    register_names()
    out, seen = [], set()
    with kamus.active():
        for d in source:
            lt = from_naskah(d)
            lid = lt['id_']
            if lt['sender'] not in SENDERS or lt['paper'] not in PAPERS:
                _fail(lid, f'pengirim atau kertas tidak dikenal: {lt["sender"]}')
            if lt['place'] not in core.CITIES:
                _fail(lid, f'kota pengirim tidak dikenal: {lt["place"]}')
            if lt['stage'] not in LETTER_STAGE or lt['limit'] != LETTER_LIMIT[lt['stage']]:
                _fail(lid, f'tahap {lt["stage"]} harus berbatas {LETTER_LIMIT.get(lt["stage"])}')
            if lt['stage'] in seen:
                _fail(lid, f'tahap {lt["stage"]} sudah punya surat')
            seen.add(lt['stage'])
            if lt['new']:
                _fail(lid, 'surat kota tanpa unit lama tidak mengenalkan kata baru')
            if not QUESTIONS[0] <= len(lt['questions']) <= QUESTIONS[1]:
                _fail(lid, f'soal paham harus {QUESTIONS[0]} sampai {QUESTIONS[1]}')
            limit = paw_num(lt['limit'])
            paras = []
            for p in lt['paras']:
                jp = _with_name(p['jp'])
                meaning = _with_name(p['meaning']) if p['meaning'] else None
                english = _with_name(p['english']) if p['english'] else None
                items, _ = kamus.check(lid, jp, limit)
                entry = {'kind': p['kind'], 'jp': jp, 'audioText': _audio(jp)}
                if meaning:
                    entry['meaning'] = meaning
                    core.en(meaning, english)
                entry['items'] = items
                paras.append(entry)
            rp = lt['reply_']
            core.en(rp['prompt'], rp['english'])
            for t in [rp['frame'], rp['model'], *rp['accept']]:
                kamus.check(lid, t, limit)
            reply_out = {'frame': rp['frame'], 'prompt': rp['prompt'],
                         'model': {'text': rp['model'], 'reading': _audio(rp['model'])},
                         'accept': [{'text': t, 'reading': _audio(t)} for t in rp['accept']]}
            core.en(lt['title'], lt['english_title'])
            entry = {'id': lid, 'stage': lt['stage'], 'sender': lt['sender'], 'place': lt['place'],
                     'paper': lt['paper'], 'title': lt['title'], 'sheets': _sheets(lid, paras), 'newItems': [],
                     'questions': _questions(lid, lt['questions']), 'reply': reply_out,
                     'chars': sum(_chars(p['jp']) for p in paras), 'pawStage': LETTER_STAGE[lt['stage']]}
            out.append(entry)
            print(f'{lid}: {entry["chars"]} karakter, {len(entry["sheets"])} lembar')
    return out
