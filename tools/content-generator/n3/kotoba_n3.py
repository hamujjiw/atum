"""Generator dan pemeriksa paket Kotoba N3 tematik (content/kotoba-n3.json).

Disusun dari pengetahuan kosakata level JLPT N3 per tema (tanpa menyalin dari buku atau situs mana pun).
Gelombang 1: 400 kata di 14 tema (penghubung & adverbia, katakana kerja & harian, kata kerja inti &
pasangan transitif/intransitif, kata sifat i & na).
Gelombang 2: 400 kata di 14 tema (kata benda sosial, kerja, layanan, harian, hubungan, belajar,
alam, waktu/ukuran, abstrak, serta lanjutan kata kerja, kata sifat, keterangan, dan katakana).
"""
import json
import os
import re

from n3.kotoba_n3_g1_adverbs import THEMES as ADVERB_THEMES
from n3.kotoba_n3_g1_katakana import THEMES as KATAKANA_THEMES
from n3.kotoba_n3_g1_verbs import THEMES as VERB_THEMES
from n3.kotoba_n3_g1_adjectives import THEMES as ADJECTIVE_THEMES
from n3.kotoba_n3_g2_nouns_a import THEMES as NOUN_A_THEMES
from n3.kotoba_n3_g2_nouns_b import THEMES as NOUN_B_THEMES
from n3.kotoba_n3_g2_extra import THEMES as EXTRA_THEMES

KANJI_RE = re.compile(r'[一-龯々]')
KANJI_RUN_RE = re.compile(r'[一-龯々]+|[^一-龯々]+')
KANA_ONLY_RE = re.compile(r'^[ぁ-ゖァ-ヶー]+$')
DASH_RE = re.compile(r'[-–—]')
SENTENCE_END_RE = re.compile(r'[.?]$')
INFORMAL_ID_RE = re.compile(r'\b(aku|kamu|gue|gua|lo|lu|nggak|gak|ga|enggak)\b', re.I)
VALID_CLASSES = frozenset({'adverb', 'noun', 'verb', 'adjective', 'time'})


def furigana_aligns(text, kana):
    """Memastikan furiganaParts (src/domain/hints.ts) mencocokkan setiap gugus kanji secara unik tanpa ambigu."""
    if not KANJI_RE.search(text):
        return text == kana
    runs = KANJI_RUN_RE.findall(text)
    pat_greedy = '^' + ''.join('(.+)' if KANJI_RE.search(r) else re.escape(r) for r in runs) + '$'
    pat_lazy = '^' + ''.join('(.+?)' if KANJI_RE.search(r) else re.escape(r) for r in runs) + '$'
    mg = re.match(pat_greedy, kana)
    ml = re.match(pat_lazy, kana)
    if not mg or not ml or mg.groups() != ml.groups():
        return False
    # Pastikan tiap bacaan gugus kanji bukan string kosong dan murni kana.
    return all(bool(g) and KANA_ONLY_RE.match(g) for g in mg.groups())


def load_paw_baseline(root):
    """Membaca 2.664 kata Paw 1-168 dan 652 kanji yang diajarkan (N5-N3)."""
    paw_keys = set()
    paw_jp = set()
    paw_spellings = set()
    taught_kanji = set()
    for n in range(1, 169):
        path = os.path.join(root, f'paw-{n:02d}.json')
        if not os.path.exists(path):
            continue
        with open(path, encoding='utf-8') as f:
            paw = json.load(f)
        for c in paw.get('carriers', []):
            if isinstance(c, dict) and c.get('char'):
                taught_kanji.add(c['char'])
            elif isinstance(c, str):
                taught_kanji.add(c)
        for w in paw.get('words', []):
            paw_keys.add(w['key'])
            paw_jp.add(w['jp'])
            for sp in w.get('spellings') or []:
                paw_spellings.add(sp)
    return paw_keys, paw_jp, paw_spellings, taught_kanji


def all_themes():
    return [
        *ADVERB_THEMES,
        *KATAKANA_THEMES,
        *VERB_THEMES,
        *ADJECTIVE_THEMES,
        *NOUN_A_THEMES,
        *NOUN_B_THEMES,
        *EXTRA_THEMES,
    ]


def to_hira(text):
    return ''.join(chr(ord(c) - 0x60) if 0x30A1 <= ord(c) <= 0x30F6 else c for c in text)


def build(root, en_dict=None):
    paw_keys, paw_jp, paw_spellings, taught_kanji = load_paw_baseline(root)
    paw_hira = {to_hira(x) for x in paw_jp}
    themes_in = all_themes()
    errors = []
    seen_keys = set()
    seen_kana = set()
    seen_hira = set()
    seen_jp = set()
    by_key = {}
    en_seen = {}

    def reg_en(id_text, en_text, where):
        if not id_text or not en_text:
            errors.append(f'{where}: teks ID atau EN kosong')
            return
        if id_text in en_seen and en_seen[id_text] != en_text:
            errors.append(f'{where}: bentrok terjemahan EN untuk {id_text!r}: {en_seen[id_text]!r} vs {en_text!r}')
        en_seen[id_text] = en_text
        if en_dict is not None:
            en_dict[id_text] = en_text

    themes_out = []
    total_words = 0

    for theme in themes_in:
        tid = theme['id']
        cat = theme['category']
        title_id = theme['title']
        title_en = theme['titleEn']
        if DASH_RE.search(title_id) or DASH_RE.search(title_en):
            errors.append(f'tema {tid}: judul mengandung tanda pisah')
        reg_en(title_id, title_en, f'tema {tid}')

        words_out = []
        theme_meanings = set()
        for raw in theme['words']:
            key = raw['key']
            jp = raw['jp']
            kana = raw['kana']
            wclass = raw['wordClass']
            mid = raw['meaning']
            men = raw['en']
            ex = raw['example']
            where = f'{tid}/{key}'

            if not re.fullmatch(r'[a-z0-9-]+', key):
                errors.append(f'{where}: key tidak valid')
            if key in paw_keys or key in seen_keys:
                errors.append(f'{where}: key duplikat ({key})')
            if jp in paw_jp or jp in paw_spellings or jp in seen_jp:
                errors.append(f'{where}: tulisan duplikat ({jp})')
            if kana in paw_jp or kana in seen_kana or to_hira(kana) in paw_hira or to_hira(kana) in seen_hira:
                errors.append(f'{where}: bacaan kana duplikat ({kana})')
            if not KANA_ONLY_RE.match(kana):
                errors.append(f'{where}: kana bukan kana murni ({kana})')
            if not furigana_aligns(jp, kana):
                errors.append(f'{where}: furigana kata tidak cocok ({jp} vs {kana})')
            if wclass not in VALID_CLASSES:
                errors.append(f'{where}: wordClass tidak valid ({wclass})')
            if DASH_RE.search(mid) or DASH_RE.search(men):
                errors.append(f'{where}: arti mengandung tanda pisah ({mid!r} / {men!r})')
            if mid in theme_meanings:
                errors.append(f'{where}: arti sama di dalam satu tema ({mid!r})')
            theme_meanings.add(mid)

            ex_jp, ex_kana, ex_id, ex_en = ex
            if not furigana_aligns(ex_jp, ex_kana):
                errors.append(f'{where}: furigana contoh kalimat tidak cocok ({ex_jp} vs {ex_kana})')
            if DASH_RE.search(ex_id) or DASH_RE.search(ex_en):
                errors.append(f'{where}: contoh kalimat mengandung tanda pisah ({ex_id!r} / {ex_en!r})')
            if not SENTENCE_END_RE.search(ex_id) or not SENTENCE_END_RE.search(ex_en):
                errors.append(f'{where}: terjemahan contoh harus diakhiri titik atau tanda tanya ({ex_id!r})')
            if INFORMAL_ID_RE.search(ex_id):
                errors.append(f'{where}: terjemahan Indonesia harus sopan ({ex_id!r})')

            # Contoh kalimat ditulis dengan kanji baku (G45); furigana_aligns di atas menjamin penyelarasan ruby unik.

            seen_keys.add(key)
            seen_jp.add(jp)
            seen_kana.add(kana)
            seen_hira.add(to_hira(kana))

            reg_en(mid, men, where)
            reg_en(ex_id, ex_en, f'{where} contoh')

            entry = {
                'id': f'kn3-{key}',
                'key': key,
                'jp': jp,
                'kana': kana,
                'wordClass': wclass,
                'meaning': mid,
                'example': {
                    'jp': ex_jp,
                    'kana': ex_kana,
                    'meaning': ex_id,
                },
            }
            if raw.get('audioText') and raw['audioText'] != kana:
                entry['audioText'] = raw['audioText']
            if raw.get('pair'):
                entry['pair'] = raw['pair']
                entry['pairRole'] = raw['pairRole']
            by_key[key] = entry
            words_out.append(entry)
            total_words += 1

        themes_out.append({
            'id': tid,
            'category': cat,
            'title': title_id,
            'words': words_out,
        })

    # Periksa kesimetrisan pasangan transitif/intransitif.
    for key, entry in by_key.items():
        pair = entry.get('pair')
        if not pair:
            continue
        other = by_key.get(pair)
        if not other or other.get('pair') != key:
            errors.append(f'pasangan {key} <-> {pair}: tidak simetris atau tidak ditemukan')
        if entry.get('pairRole') not in ('vi', 'vt') or other and other.get('pairRole') == entry.get('pairRole'):
            errors.append(f'pasangan {key} <-> {pair}: peran vi/vt harus berlawanan')

    if errors:
        raise SystemExit('Kotoba N3 tidak valid:\n  ' + '\n  '.join(errors[:60]) +
                         (f'\n  ... dan {len(errors) - 60} kesalahan lain' if len(errors) > 60 else ''))

    return {
        'version': 1,
        'wave': 2,
        'totalWords': total_words,
        'themes': themes_out,
    }


def write(root, en_dict=None):
    data = build(root, en_dict)
    path = os.path.join(root, 'kotoba-n3.json')
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write('\n')
    return data
