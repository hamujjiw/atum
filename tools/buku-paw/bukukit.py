"""Pembuat Buku Paw: lembar belajar A4 satu Paw, dicetak ke PDF oleh render.mjs.

Isi Jepang diambil dari content/paw-*.json, tidak dikarang di sini. Spesifikasi tiap Paw (paw/pawNN.py) hanya
memilih kalimat dan kata dari materi, lalu menambahkan teks Indonesia: penjelasan, "Sering keliru", soal, budaya.
Pemeriksa (`check`) menolak buku kalau ada kalimat di luar materi, kanji yang belum dipelajari, atau kunci
jawaban yang tidak cocok. Kalimat tanpa rekaman Azure hanya diperingatkan (npm run voice).

Teks Indonesia di spesifikasi memakai tanda kecil:
- *tebal*                 huruf tebal
- ✗{どれは}               contoh salah (dicoret, tidak diperiksa ke materi)
Huruf Jepang di teks dibungkus <span lang="ja"> otomatis dan diperiksa ke materi Paw sampai Paw ini.
"""
import base64
import html
import io
import json
import math
import os
import re

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CONTENT = os.path.join(ROOT, 'content')
SITE = 'https://atum.pet'
ROW = 12  # kotak tulis maksimal per baris (13 mm)
MAX_PAGES = 8

JP_RUN = re.compile(r'[぀-ヿ㐀-鿿々〆ー、、。＋〜！？]+')
KANJI = re.compile(r'[㐀-鿿々]')
KANJI_RUN = re.compile(r'[㐀-鿿々]+|[^㐀-鿿々]+')
PUNCT = re.compile(r'[。、？！?!.,\s]')
NO_START = re.compile(r'[ゃゅょぁぃぅぇぉゎャュョァィゥェォヮー]')

# Daftar nama kota dan 12 tahap per kota (selaras dengan src/strings/id.ts dan src/domain/pawMap.ts).
CITY_STAGES = [
    ('Fukuoka', [
        'Kenalan', 'Benda dan angka', 'Satuan dan pesan makan', 'Makan dan rasa',
        'Sekitarmu', 'Jam dan tanggal', 'Hari-harimu', 'Jadwal dan ciri',
        'Arah dan tujuan', 'Jalan bareng', 'Tawaran dan cerita', 'Kemarin',
    ]),
    ('Hiroshima', [
        'Kesukaan dan badan', 'Kesan dan belajar', 'Keahlian dan minta tolong', 'Arah dan izin',
        'Urutan dan aksi', 'Keadaan dan keinginan', 'Bandingkan dan larangan', 'Aturan dan kemampuan',
        'Pengalaman dan perubahan', 'Bentuk biasa dan penjelas', 'Waktu dan saling bantu', 'Pendapat dan rencana',
    ]),
    ('Okayama', [
        'Tiba dan minta tolong', 'Kedai dan kafe', 'Kamar dan ryokan', 'Rencana dan mencoba',
        'Klinik dan jalan', 'Supaya dan menabung', 'Oleh-oleh dan kabar', 'Cuaca dan hari sial',
        'Kena dan kerja', 'Museum dan tamu', 'Sopan di kafe', 'Pamit dari Okayama',
    ]),
    ('Kobe', [
        'Mulai tinggal di Kobe', 'Sampah dan tetangga', 'Pesan dan paket', 'Rumah hangat dan klinik',
        'Pelabuhan dan Rokko', 'Cuaca berubah', 'Balai warga', 'Kereta dan siaga bencana',
        'Kerja bakti', 'Kafe dan kebiasaan', 'Kitano dan nabe', 'Pamit dari Kobe',
    ]),
    ('Osaka', [
        'Tiba di Osaka', 'Kerja di Osaka', 'Kota kuliner', 'Pasar dan obrolan',
        'Jalan-jalan kota', 'Kebiasaan sehari-hari', 'Musim festival', 'Rencana dan rapat',
        'Tawa Osaka', 'Cuaca dan kejadian', 'Tetangga dan kenangan', 'Pamit dari Osaka',
    ]),
    ('Kyoto', [
        'Tiba di Kyoto', 'Rumah kayu', 'Kuil dan sejarah', 'Upacara teh',
        'Daun merah', 'Sungai Kamo', 'Kerajinan Kyoto', 'Kampus Kyoto',
        'Bahasa halus', 'Fushimi Inari', 'Perasaan', 'Pamit dari Kyoto',
    ]),
    ('Nagoya', [
        'Tiba di Nagoya', 'Kastil dan kuil', 'Cuaca Nagoya', 'Rasa Nagoya',
        'Jalan-jalan di Osu', 'Menara TV', 'Pabrik mobil', 'Kereta masa depan',
        'Akuarium', 'Dragons', 'Inuyama', 'Pamit dari Nagoya',
    ]),
    ('Shizuoka', [
        'Tiba & Fuji', 'Teh & Sungai', 'Shiraito & Sunpu', 'Shimizu & Kuliner',
        'Panen & Kebun', 'Pesisir Izu', 'Onsen Atami', 'Hamamatsu',
        'Danau Hamana', 'Kereta & Kriya', 'Tekstil & Mesin', 'Sehat & Pamit',
    ]),
    ('Yokohama', [
        'Pelabuhan Yokohama', 'Pecinan dan Gudang Bata', 'Seni dan bisnis', 'Pasar dan kerja tim',
        'Prestasi dan ekonomi', 'Taman Yamashita', 'Pantai dan cuaca teluk', 'Harapan dan sejarah',
        'Gaya hidup dan rapat', 'Kereta dan layanan', 'Media dan festival', 'Menuju Tokyo',
    ]),
    ('Tokyo', [
        'Tiba di Tokyo', 'Shibuya dan Asakusa', 'Tradisi dan Akihabara', 'Marunouchi',
        'Keputusan dan hukum', 'Alam dan sains', 'Kampus dan riset', 'Sastra dan keseharian',
        'Aturan publik', 'Opini kritis', 'Perubahan zaman', 'Puncak Tokyo',
    ]),
    ('Sendai', [
        'Tiba di Sendai', 'Sake & Gyutan', 'Teluk Matsushima', 'Musim Tohoku',
        'Aoba & Kimono', 'Zao & Satwa', 'Geologi & Kriya', 'Standar & Festival',
        'Pustaka & Media', 'Sastra & Kampus', 'Sehat & Ekonomi', 'Tanabata & Puncak',
    ]),
]


def series_of(number):
    """Label seri baku Buku Paw: `<Kota>, Tahap <1..12>: <Judul Tahap>`."""
    city_idx = (number - 1) // 24
    city_pos = (number - 1) % 24
    stage = city_pos // 2 + 1
    if 0 <= city_idx < len(CITY_STAGES):
        city_name, stages = CITY_STAGES[city_idx]
        stage_title = stages[stage - 1] if 0 <= stage - 1 < len(stages) else f'Tahap {stage}'
        return f'{city_name}, Tahap {stage}: {stage_title}'
    return f'Tahap {stage}'


# ---------- data materi ----------

_PAW_CACHE = {}
_PAW_EXTRACT_CACHE = {}
_CLIPS_CACHE = None
_STROKES_CACHE = None
_GLOSSARY_CACHE = None
_GLOSSARY_LONGEST = 1
_KANJI_READINGS_CACHE = None
_ASSET_CACHE = {}
_CAT_CACHE = {}
_FONT_CACHE = {}


def _load(name):
    with open(os.path.join(CONTENT, name), encoding='utf-8') as f:
        return json.load(f)


def _load_paw(n):
    if n not in _PAW_CACHE:
        _PAW_CACHE[n] = _load(f'paw-{n:02d}.json')
    return _PAW_CACHE[n]


def _get_clips():
    global _CLIPS_CACHE
    if _CLIPS_CACHE is None:
        voice = _load('../src/assets/voice/index.json')
        _CLIPS_CACHE = {key.split('|', 1)[-1] for key in voice['clips']}
    return _CLIPS_CACHE


def _get_strokes():
    global _STROKES_CACHE
    if _STROKES_CACHE is None:
        _STROKES_CACHE = _load('strokes-kanji.json')['strokes']
    return _STROKES_CACHE


def _get_glossary():
    """Kamus bacaan kana (selaras dengan contentService.ts) untuk furigana G36/G45 dan pencocokan audio."""
    global _GLOSSARY_CACHE, _GLOSSARY_LONGEST
    if _GLOSSARY_CACHE is not None:
        return _GLOSSARY_CACHE, _GLOSSARY_LONGEST
    gloss = {}
    for entry in _load('glossary.json'):
        gloss[entry['jp']] = entry.get('kana')
    for item in _load('items.json'):
        if item.get('type') == 'vocab' and not item.get('letter'):
            kana = item.get('kana')
            for jp in [item['jp']] + ([item['kanji']] if item.get('kanji') else []):
                gloss[jp] = kana if (kana and kana != jp) else None
    for city in _load('stages.json').get('cities', []):
        if city.get('kanji') and city.get('kana'):
            gloss.setdefault(city['kanji'], city['kana'])
    _GLOSSARY_CACHE = gloss
    _GLOSSARY_LONGEST = max((len(k) for k in gloss), default=1)
    return _GLOSSARY_CACHE, _GLOSSARY_LONGEST


def _ensure_glossary_paw(n):
    """Tambahkan kata/ejaan kanji dari Paw n ke kamus bacaan sebagai cadangan."""
    global _GLOSSARY_LONGEST
    gloss, _ = _get_glossary()
    data = _load_paw(n)
    words_by_key = {}
    for w in data.get('words', []):
        words_by_key[w['key']] = w
        if w['jp'] not in gloss:
            gloss[w['jp']] = None
            if len(w['jp']) > _GLOSSARY_LONGEST:
                _GLOSSARY_LONGEST = len(w['jp'])
        for sp in w.get('spellings', []):
            if KANJI.search(sp) and sp not in gloss:
                gloss[sp] = w['jp']
                if len(sp) > _GLOSSARY_LONGEST:
                    _GLOSSARY_LONGEST = len(sp)
    for c in data.get('carriers', []):
        if KANJI.search(c['jp']) and c['jp'] not in gloss:
            w = words_by_key.get(c['word'])
            if w:
                gloss[c['jp']] = w['jp']
                if len(c['jp']) > _GLOSSARY_LONGEST:
                    _GLOSSARY_LONGEST = len(c['jp'])


def tokenize_jp(text):
    """Potong teks Jepang jadi segmen kamus (algoritma sama dengan src/domain/hints.ts)."""
    gloss, longest = _get_glossary()
    n = len(text)
    inf = 10**9
    cost = [inf] * (n + 1)
    frm = [0] * (n + 1)
    known = [False] * (n + 1)
    lsize = [0] * (n + 1)
    cost[0] = 0
    for i in range(n):
        base = cost[i]
        if base >= inf:
            continue
        ch = text[i]
        step = 0 if PUNCT.match(ch) else 1000
        if base + step + 1 < cost[i + 1] or (base + step + 1 == cost[i + 1] and lsize[i + 1] > 1):
            cost[i + 1] = base + step + 1
            frm[i + 1] = i
            known[i + 1] = False
            lsize[i + 1] = 1
        if step == 0:
            continue
        limit = min(longest, n - i)
        for sz in range(1, limit + 1):
            sub = text[i : i + sz]
            if sub not in gloss:
                continue
            if i + sz < n and NO_START.match(text[i + sz]):
                continue
            cur = cost[i + sz]
            if base + 1 < cur or (base + 1 == cur and sz < lsize[i + sz]):
                cost[i + sz] = base + 1
                frm[i + sz] = i
                known[i + sz] = True
                lsize[i + sz] = sz
    pieces = []
    end = n
    while end > 0:
        start = frm[end]
        pieces.append((text[start:end], known[end]))
        end = start
    pieces.reverse()
    return pieces


def kana_of(text):
    """Bacaan kana teks Jepang (untuk mencocokkan rekaman suara G45 dan memeriksa bacaan)."""
    if not KANJI.search(text):
        return text
    gloss, _ = _get_glossary()
    return ''.join((gloss[seg] or seg) if is_known else seg for seg, is_known in tokenize_jp(text))


def norm(jp):
    return jp.replace(' ', '').replace('　', '').rstrip('。')


def end_punct(text):
    t = norm(text)
    return t if t.endswith(('。', '？', '！', '?', '!')) else t + '。'


def _put_sentence(out, jp, meaning):
    key = norm(jp)
    if not key:
        return
    if meaning is not None and (key not in out or out[key] is None):
        out[key] = meaning
    else:
        out.setdefault(key, meaning)


def _extract_paw(n, words_so_far):
    """Kumpulkan kata, nama, kanji, judul pola, dan seluruh kalimat resmi dari Paw `n`."""
    if n in _PAW_EXTRACT_CACHE:
        return _PAW_EXTRACT_CACHE[n]
    data = _load_paw(n)
    _ensure_glossary_paw(n)
    words = {w['key']: {**w, 'paw': n} for w in data.get('words', [])}
    names = {nm['key']: {**nm, 'paw': n} for nm in data.get('names', [])}
    carriers = {c['char']: {**c, 'paw': n} for c in data.get('carriers', [])}
    pattern_titles = []
    for pval in data.get('patterns', {}).values():
        if isinstance(pval, dict) and isinstance(pval.get('title'), str):
            pattern_titles.append(pval['title'])

    all_words = {**words_so_far, **words}
    sentences = {}

    # 1. Contoh kalimat di kartu kanji carrier (N4/N3).
    for c in data.get('carriers', []):
        ex = c.get('example')
        if isinstance(ex, dict) and isinstance(ex.get('jp'), str) and isinstance(ex.get('meaning'), dict):
            _put_sentence(sentences, ex['jp'], ex['meaning'])

    # 3. Seluruh langkah: kartu pola, read/listen, write, dan drill (L02/L03/L04/L06/L09).
    def walk(node):
        if isinstance(node, dict):
            kind = node.get('kind')
            if kind == 'drill':
                dtype = node.get('type')
                if dtype in ('L02', 'L03') and node.get('trains') and isinstance(node.get('jp'), str):
                    choices = node.get('choices')
                    ans_idx = node.get('answer', 0)
                    if isinstance(choices, list) and 0 <= ans_idx < len(choices) and isinstance(choices[ans_idx], dict):
                        _put_sentence(sentences, node['jp'], choices[ans_idx])
                elif dtype == 'L04' and node.get('trains') and isinstance(node.get('meaning'), dict):
                    choices = node.get('choices')
                    ans_idx = node.get('answer', 0)
                    if isinstance(choices, list) and 0 <= ans_idx < len(choices) and isinstance(choices[ans_idx], str):
                        _put_sentence(sentences, choices[ans_idx], node['meaning'])
                elif dtype == 'L06' and isinstance(node.get('meaning'), dict):
                    jp = node.get('jp') or ''.join(node.get('tokens', []))
                    if jp:
                        _put_sentence(sentences, jp, node['meaning'])
                    for alt in node.get('alternatives', ()):
                        if isinstance(alt, list):
                            _put_sentence(sentences, ''.join(alt), node['meaning'])
                elif dtype == 'L09' and isinstance(node.get('meaning'), dict):
                    choices = node.get('choices')
                    ans_idx = node.get('answer', 0)
                    if isinstance(choices, list) and 0 <= ans_idx < len(choices) and isinstance(choices[ans_idx], str):
                        jp = (node.get('before') or '') + choices[ans_idx] + (node.get('after') or '')
                        if jp:
                            _put_sentence(sentences, jp, node['meaning'])
                return
            if isinstance(node.get('pattern'), str) and isinstance(node.get('title'), str):
                pattern_titles.append(node['title'])
            if isinstance(node.get('jp'), str) and isinstance(node.get('meaning'), dict):
                _put_sentence(sentences, node['jp'], node['meaning'])
            if kind == 'write':
                if isinstance(node.get('example'), str):
                    prompt = node.get('prompt')
                    meaning = None
                    if (isinstance(prompt, dict) and isinstance(prompt.get('id'), str)
                            and prompt['id'].startswith('Katakan: ')):
                        mid = prompt['id'][len('Katakan: '):].strip().strip('“”"')
                        men = (prompt.get('en') or '').removeprefix('Say: ').strip().strip('“”"')
                        if mid:
                            mid = mid[0].upper() + mid[1:]
                            men = (men[0].upper() + men[1:]) if men else mid
                            meaning = {'id': mid, 'en': men}
                    _put_sentence(sentences, node['example'], meaning)
                elif data.get('id') == 'paw-02' and node.get('target') in ('ask', 'relation', 'also'):
                    tgt = node['target']
                    subj = node.get('subject')
                    pred = node.get('predicate')
                    if pred in all_words and (subj is None or subj in all_words):
                        pref = all_words[subj]['jp'] if subj else ''
                        suf = all_words[pred]['jp']
                        jp = f'{suf}ですか' if tgt == 'ask' else f'{pref}{"の" if tgt == "relation" else "も"}{suf}です'
                        _put_sentence(sentences, jp, None)
            for value in node.values():
                walk(value)
        elif isinstance(node, list):
            for value in node:
                walk(value)

    walk(data.get('steps', []))

    # 3. Cadangan Paw 01: jalankan sesudah `walk` supaya terjemahan kurasi drill (dengan artikel a/an) diprioritaskan.
    if data.get('id') == 'paw-01':
        pats = data.get('patterns', {})

        def add_paw01_line(line):
            pat_key = line.get('pattern')
            t_key = line.get('topic')
            p_key = line.get('predicate')
            if pat_key not in pats or t_key not in all_words or p_key not in all_words:
                return
            pat = pats[pat_key]
            tw, pw = all_words[t_key], all_words[p_key]
            jp = tw['jp'] + pat['topic'] + pw['jp'] + pat['ending']
            t_id = tw['meaning']['id']
            p_id = pw['meaning']['id']
            t_en = tw['meaning'].get('en', t_id)
            p_en = pw['meaning'].get('en', p_id)
            if p_en and not p_en.lower().startswith(('a ', 'an ', 'the ')):
                art = 'an' if p_en[0].lower() in 'aeiou' else 'a'
                p_en = f'{art} {p_en}'
            verb_en = 'are' if t_key == 'you' else 'am'
            if pat_key == 'deny':
                mid = f'{t_id[:1].upper()}{t_id[1:]} bukan {p_id}.'
                men = f'{t_en[:1].upper()}{t_en[1:]} {verb_en} not {p_en}.'
            else:
                mid = f'{t_id[:1].upper()}{t_id[1:]} adalah {p_id}.'
                men = f'{t_en[:1].upper()}{t_en[1:]} {verb_en} {p_en}.'
            _put_sentence(sentences, jp, {'id': mid, 'en': men})

        for step in data.get('steps', []):
            for card in step.get('cards', []):
                for ex in card.get('examples', []):
                    if isinstance(ex, dict) and 'topic' in ex and 'predicate' in ex:
                        add_paw01_line(ex)
            for ex in step.get('exercises', []):
                kind = ex.get('kind')
                if kind in ('read', 'listen'):
                    for ln in ex.get('lines', []):
                        if isinstance(ln, dict) and 'topic' in ln:
                            add_paw01_line(ln)
                    for ch in ex.get('choices', []):
                        for ln in ch:
                            if isinstance(ln, dict) and 'topic' in ln:
                                add_paw01_line(ln)
                elif kind == 'write':
                    if isinstance(ex.get('npc'), dict) and 'topic' in ex['npc']:
                        add_paw01_line(ex['npc'])
                    if ex.get('role') and ex.get('target') in ('topic', 'deny'):
                        add_paw01_line({
                            'pattern': 'deny' if ex['target'] == 'deny' else 'identity',
                            'topic': 'self',
                            'predicate': ex['role'],
                        })

    extracted = (words, names, carriers, sentences, pattern_titles)
    _PAW_EXTRACT_CACHE[n] = extracted
    return extracted


# Arti kalimat yang di Paw hanya jadi contoh jawaban soal tulis (perintahnya bukan terjemahan kalimat itu).
WRITE_MEANINGS = {
    'サービスもよいし、親切だし': {
        'id': 'Pelayanannya bagus, ramah pula.',
        'en': 'The service is good, and the staff are kind too.',
    },
}


class Material:
    """Semua yang sudah dikenalkan sampai Paw `number`."""

    def __init__(self, number):
        self.number = number
        self.paw = _load_paw(number)
        self.words = {}
        self.names = {}
        self.sentences = {}
        self.kanji = {}
        self.pattern_titles = []
        for n in range(1, number + 1):
            words, names, carriers, sents, pt = _extract_paw(n, self.words)
            for k, w in words.items():
                self.words.setdefault(k, w)
            for k, nm in names.items():
                self.names.setdefault(k, nm)
            for ch, c in carriers.items():
                self.kanji.setdefault(ch, c)
            for sk, sm in sents.items():
                if sm is not None and (sk not in self.sentences or self.sentences[sk] is None):
                    self.sentences[sk] = sm
                else:
                    self.sentences.setdefault(sk, sm)
            self.pattern_titles.extend(pt)
        for jp, meaning in WRITE_MEANINGS.items():
            if norm(jp) in self.sentences and self.sentences[norm(jp)] is None:
                self.sentences[norm(jp)] = meaning
        self.own_words = [w['key'] for w in self.paw.get('words', [])]
        self.clips = _get_clips()
        self.strokes = _get_strokes()
        # Kanji yang boleh tampil di teks/contoh (G45): kanji yang sudah diajarkan + kanji yang muncul di kalimat/carrier resmi Paw 1..N.
        allowed = set(self.kanji)
        for s in self.sentences:
            allowed.update(KANJI.findall(s))
        for c in self.kanji.values():
            allowed.update(KANJI.findall(c['jp']))
        self.allowed_kanji = allowed
        sent_kana = [kana_of(s) for s in self.sentences if KANJI.search(s)]
        self.corpus = [
            *self.sentences,
            *sent_kana,
            *(w['jp'] for w in self.words.values()),
            *(nm['jp'] for nm in self.names.values()),
            *(c['jp'] for c in self.kanji.values()),
            *(c['reading'] for c in self.kanji.values()),
            *(s for w in self.words.values() for s in w.get('spellings', [])),
            *self.pattern_titles,
        ]

    def word(self, key):
        assert key in self.words, f'kata "{key}" belum dikenalkan sampai Paw {self.number}'
        return self.words[key]

    def meaning(self, jp):
        return self.sentences.get(norm(jp))

    def has_clip(self, jp):
        key = norm(jp)
        return key in self.clips or kana_of(key) in self.clips

    def learned(self, text):
        return all(ch in self.kanji for ch in KANJI.findall(text))

    def allowed_text_kanji(self, text):
        return all(ch in self.allowed_kanji for ch in KANJI.findall(text))

    def kanji_form(self, word):
        """Ejaan kanji kata ini kalau semua kanjinya sudah dipelajari, selain itu kosong."""
        for spelling in word.get('spellings', []):
            if KANJI.search(spelling) and self.learned(spelling):
                return spelling
        for c in self.kanji.values():
            if c.get('word') == word['key'] and KANJI.search(c['jp']) and self.learned(c['jp']):
                return c['jp']
        return ''


# ---------- butir soal ----------

class Item:
    kind = ''


class Fill(Item):
    """Kalimat materi dengan satu bagian dikosongkan: `fill('リナさんはわたしのともだちです', 'の', 'Rina teman saya')`."""
    kind = 'fill'

    def __init__(self, sentence, answer, hint='', lead='', occurrence=0):
        self.sentence, self.answer, self.hint, self.lead = sentence, answer, hint, lead
        self.occurrence = occurrence


class Write(Item):
    """Perintah Indonesia, jawabannya kalimat materi."""
    kind = 'write'

    def __init__(self, prompt, sentence, lead=''):
        self.prompt, self.sentence, self.lead = prompt, sentence, lead


class Order(Item):
    """Susun potongan jadi kalimat materi. Potongan ditulis urut benar; buku mengacaknya tetap."""
    kind = 'order'

    def __init__(self, sentence, parts):
        self.sentence, self.parts = sentence, parts


class Read(Item):
    """Baca kalimat materi, tulis artinya. Kunci = arti dari materi."""
    kind = 'read'

    def __init__(self, sentence):
        self.sentence = sentence


class KanjiWrite(Item):
    """Tulis kata dengan kanji yang sudah dipelajari: `KanjiWrite('ほん', '本')`."""
    kind = 'kanji'

    def __init__(self, *pairs):
        self.pairs = pairs


class Ask(Item):
    """Pertanyaan pemahaman berbahasa Indonesia dengan kunci bebas."""
    kind = 'ask'

    def __init__(self, question, answer):
        self.question, self.answer = question, answer


fill, write, order, read, kanji_write, ask = Fill, Write, Order, Read, KanjiWrite, Ask


class Pattern:
    def __init__(self, key, heading, formula, examples, body, tips=(), exercise=(), scene=None, exercise_title=None):
        self.key, self.heading, self.formula = key, heading, formula
        self.examples, self.body, self.tips = examples, body, list(tips)
        self.exercise, self.scene, self.exercise_title = list(exercise), scene, exercise_title


class Book:
    def __init__(self, paw, series, goals, warmup, vocab, trace, spell, patterns, kanji_words, dialog, culture, final,
                 can, minutes=40, title=None, kana_practice=(), trace_extra=0, kana_extra=0, kanji_extra=0):
        self.number = int(paw.split('-')[1])
        self.m = Material(self.number)
        self.title = title or self.m.paw.get('title', {}).get('id', f'Paw {self.number:02d}')
        self.series = series or series_of(self.number)
        self.goals, self.warmup, self.vocab = goals, warmup, vocab
        self.trace, self.spell, self.patterns = list(trace), list(spell), patterns
        self.kanji_words, self.dialog, self.culture, self.final = kanji_words, dialog, culture, final
        self.can, self.minutes = can, minutes
        self.kana_practice = list(kana_practice)
        self.trace_extra = trace_extra
        self.kana_extra = kana_extra
        self.kanji_extra = kanji_extra
        self.errors, self.warnings = [], []

    # ---------- pemeriksa ----------

    def _err(self, message):
        self.errors.append(message)

    def _sentence(self, jp, where, audio=True):
        key = norm(jp)
        if key not in self.m.sentences:
            self._err(f'{where}: kalimat 「{jp}」 tidak ada di materi Paw 1–{self.number}')
        elif audio and not self.m.sentences[key]:
            self._err(f'{where}: 「{jp}」 hanya contoh jawaban, tidak punya arti di materi')
        elif audio and not self.m.has_clip(key):
            self.warnings.append(f'{where}: 「{jp}」 belum punya rekaman (halaman dengar tidak berbunyi)')
        if not self.m.allowed_text_kanji(jp):
            self._err(f'{where}: 「{jp}」 memakai kanji yang belum dikenalkan di materi')

    def _free_text(self, text, where):
        stripped = re.sub(r'✗\{[^}]*\}', '', text)
        for run in JP_RUN.findall(stripped):
            for piece in re.split(r'[、、。＋〜！？/／]+', run):
                if not piece or piece in 'はもののをがかですじゃないです':
                    continue
                if not any(piece in known for known in self.m.corpus):
                    self._err(f'{where}: 「{piece}」 tidak ditemukan di materi sampai Paw {self.number}')
                if not self.m.allowed_text_kanji(piece):
                    self._err(f'{where}: 「{piece}」 memakai kanji yang belum dikenalkan di materi')

    def _item(self, item, where):
        if isinstance(item, Fill):
            self._sentence(item.sentence, where, audio=False)
            sent = norm(item.sentence)
            if item.answer not in sent:
                self._err(f'{where}: jawaban 「{item.answer}」 tidak ada di 「{item.sentence}」')
            elif sent.count(item.answer) <= item.occurrence:
                self._err(f'{where}: kemunculan ke-{item.occurrence + 1} dari 「{item.answer}」 tidak ada di 「{item.sentence}」')
            self._free_text(item.hint + item.lead, where)
        elif isinstance(item, Write):
            self._sentence(item.sentence, where, audio=False)
            self._free_text(item.prompt + item.lead, where)
        elif isinstance(item, Order):
            self._sentence(item.sentence, where, audio=False)
            if len(item.parts) < 2:
                self._err(f'{where}: soal susun butuh minimal 2 potongan')
            if ''.join(item.parts) != norm(item.sentence):
                self._err(f'{where}: potongan {item.parts} tidak membentuk 「{item.sentence}」')
        elif isinstance(item, Read):
            self._sentence(item.sentence, where)
            if not self.m.meaning(item.sentence):
                self._err(f'{where}: 「{item.sentence}」 tidak punya arti di materi')
        elif isinstance(item, KanjiWrite):
            for kana, kanji in item.pairs:
                if not self.m.learned(kanji):
                    self._err(f'{where}: {kanji} memakai kanji yang belum dipelajari')
                matches_word = any(w['jp'] == kana and kanji in w.get('spellings', ()) for w in self.m.words.values())
                matches_carrier = any(
                    c['jp'] == kanji and (c['reading'] == kana or self.m.words.get(c['word'], {}).get('jp') == kana)
                    for c in self.m.kanji.values()
                )
                matches_reading = kana_of(kanji) == kana and any(kanji in s for s in self.m.sentences)
                if not (matches_word or matches_carrier or matches_reading):
                    self._err(f'{where}: {kana} → {kanji} tidak cocok dengan kata di materi')
        elif isinstance(item, Ask):
            self._free_text(item.question + item.answer, where)

    def check(self):
        self.errors, self.warnings = [], []
        for text in self.goals + self.can:
            self._free_text(text, 'target')
        for i, item in enumerate(self.warmup, 1):
            self._item(item, f'pemanasan {i}')
        for _, keys in self.vocab:
            for key in keys:
                if key not in self.m.words:
                    self._err(f'kosakata: kata "{key}" belum dikenalkan sampai Paw {self.number}')
                    continue
                word = self.m.word(key)
                if key not in self.m.own_words:
                    self._err(f'kosakata: "{key}" bukan kata Paw ini')
                if not self.m.has_clip(word['jp']):
                    self.warnings.append(f'kosakata: {word["jp"]} belum punya rekaman')
        listed = {key for _, keys in self.vocab for key in keys}
        missing = [key for key in self.m.own_words if key not in listed]
        if missing:
            self._err(f'kosakata: kata Paw ini belum ditampilkan: {missing}')
        for key in self.trace + self.spell:
            if key not in self.m.words:
                self._err(f'latihan kosakata: kata "{key}" belum dikenalkan sampai Paw {self.number}')
        for label, keys in self.kana_practice:
            self._free_text(label, 'latihan kana')
            for key in keys:
                if key not in self.m.own_words:
                    self._err(f'latihan kana: "{key}" bukan kata Paw ini')
                if key not in self.m.words:
                    self._err(f'latihan kana: kata "{key}" belum dikenalkan sampai Paw {self.number}')
        for pattern in self.patterns:
            where = f'pola {pattern.key}'
            for example in pattern.examples:
                self._sentence(example, where)
            self._free_text(pattern.heading + pattern.formula + pattern.body + ''.join(pattern.tips), where)
            for i, item in enumerate(pattern.exercise, 1):
                self._item(item, f'{where} soal {i}')
        for char, words in self.kanji_words.items():
            if char not in self.m.kanji or self.m.kanji[char]['paw'] != self.number:
                self._err(f'kanji {char}: bukan kanji Paw ini')
            if char not in self.m.strokes:
                self._err(f'kanji {char}: tidak ada data goresan')
            for jp, reading, _ in words:
                if not self.m.allowed_text_kanji(jp):
                    self._err(f'kanji {char}: contoh {jp} memakai kanji yang belum dikenalkan di materi')
                self._free_text(reading, f'kanji {char}')
        own = [c for c, v in self.m.kanji.items() if v['paw'] == self.number]
        for char in own:
            if char not in self.kanji_words:
                self._err(f'kanji {char} dari Paw ini belum ditampilkan')
        for speaker, line in self.dialog['lines']:
            self._sentence(line, 'percakapan')
        for i, item in enumerate(self.dialog['questions'], 1):
            self._item(item, f'pemahaman {i}')
        for title, body in self.culture:
            self._free_text(f'{title} {body}', 'budaya')
        for i, item in enumerate(self.final, 1):
            self._item(item, f'cek akhir {i}')
        return self.errors

    def manifest(self):
        """Data audio untuk halaman publik /dengar/paw-NN."""
        vocab_items = []
        for group_title, keys in self.vocab:
            for key in keys:
                word = self.m.word(key)
                vocab_items.append({
                    'key': key,
                    'group': group_title,
                    'jp': word['jp'],
                    'kanji': self.m.kanji_form(word),
                    'id': word['meaning']['id'],
                    'en': word['meaning'].get('en', word['meaning']['id']),
                })
        pattern_items = []
        for p in self.patterns:
            examples = []
            for example in p.examples:
                text = norm(example)
                meaning = self.m.meaning(example) or {'id': '', 'en': ''}
                examples.append({
                    'jp': text,
                    'id': meaning['id'],
                    'en': meaning.get('en', meaning['id']),
                })
            pattern_items.append({
                'key': p.key,
                'heading': p.heading,
                'examples': examples,
            })
        dialog_lines = []
        for who, line in self.dialog['lines']:
            text = norm(line)
            meaning = self.m.meaning(line) or {'id': '', 'en': ''}
            dialog_lines.append({
                'who': who,
                'jp': text,
                'id': meaning['id'],
                'en': meaning.get('en', meaning['id']),
            })
        return {
            'pawId': f'paw-{self.number:02d}',
            'number': self.number,
            'title': self.title,
            'series': self.series,
            'tahap': _tahap_of(self.number),
            'vocab': vocab_items,
            'patterns': pattern_items,
            'dialog': {
                'title': self.dialog['title'],
                'lines': dialog_lines,
            },
        }

    # ---------- tampilan ----------

    def build(self):
        return Renderer(self).html()


# ---------- render HTML ----------

def joined(text):
    """Kata ulang ("lain-lain") tidak pernah dipotong di tanda hubungnya."""
    return re.sub(r'\b[a-z]+-[a-z]+\b', lambda m: f'<span style="white-space:nowrap">{m.group(0)}</span>', text)


def esc(value):
    return html.escape(value, quote=False)


_VOICED = {
    'か': ('が',), 'き': ('ぎ',), 'く': ('ぐ',), 'け': ('げ',), 'こ': ('ご',),
    'さ': ('ざ',), 'し': ('じ',), 'す': ('ず',), 'せ': ('ぜ',), 'そ': ('ぞ',),
    'た': ('だ',), 'ち': ('ぢ', 'じ'), 'つ': ('づ', 'ず'), 'て': ('で',), 'と': ('ど',),
    'は': ('ば', 'ぱ'), 'ひ': ('び', 'ぴ'), 'ふ': ('ぶ', 'ぷ'), 'へ': ('べ', 'ぺ'), 'ほ': ('ぼ', 'ぽ'),
}


def _kata_to_hira(text):
    return ''.join(chr(ord(ch) - 0x60) if '\u30a1' <= ch <= '\u30f6' else ch for ch in text)


def _get_kanji_readings():
    """Peta bacaan on/kun tiap kanji dari content/items.json (selaras dengan kanjiReadingMap di readingLetters.ts)."""
    global _KANJI_READINGS_CACHE
    if _KANJI_READINGS_CACHE is not None:
        return _KANJI_READINGS_CACHE
    readings = {}
    for item in _load('items.json'):
        if item.get('type') != 'kanji':
            continue
        found = []
        for field in (item.get('on', ''), item.get('kun', '')):
            for raw in re.split(r'[、,、]', field):
                cleaned = re.sub(r'[（(].*?[）)]|[.．].*$', '', raw).strip()
                cleaned = _kata_to_hira(cleaned)
                if cleaned and cleaned not in found:
                    found.append(cleaned)
        readings[item['jp']] = found
    _KANJI_READINGS_CACHE = readings
    return _KANJI_READINGS_CACHE


def _reading_variants(reading):
    """Bentuk bacaan satu kanji di dalam kata: dasar, rendaku di depan, dan っ di belakang."""
    out = [reading]
    seen = {reading}
    head = reading[:1]
    for voiced in _VOICED.get(head, ()):
        cand = voiced + reading[1:]
        if cand not in seen:
            seen.add(cand)
            out.append(cand)
    for form in list(out):
        if len(form) > 1 and form[-1] in 'つくちき':
            cand = form[:-1] + 'っ'
            if cand not in seen:
                seen.add(cand)
                out.append(cand)
    return out


def _split_kanji_run(run, reading, readings):
    """Bagi bacaan kelompok kanji ke tiap kanjinya bila tepat ada satu pembagian cocok (port splitKanjiRun)."""
    chars = list(run)
    whole = [(run, reading)]
    if len(chars) <= 1:
        return whole
    options = []
    for idx, ch in enumerate(chars):
        own = readings.get(chars[idx - 1] if idx > 0 else '') if ch == '々' else readings.get(ch)
        if not own:
            return whole
        opts = []
        seen = set()
        for r in own:
            for v in _reading_variants(r):
                if v not in seen:
                    seen.add(v)
                    opts.append(v)
        if not opts:
            return whole
        options.append(opts)
    found = []

    def walk(index, rest, taken):
        if len(found) > 1:
            return
        if index == len(chars):
            if not rest:
                found.append(taken)
            return
        for opt in options[index]:
            if rest.startswith(opt):
                walk(index + 1, rest[len(opt):], taken + [opt])

    walk(0, _kata_to_hira(reading), [])
    if len(found) != 1:
        return whole
    only = found[0]
    return [(chars[i], only[i]) for i in range(len(chars))]


def _furigana_parts(word, kana):
    """Bagi kata berkanji jadi potongan (teks, bacaan_or_None), sama seperti hints.ts."""
    runs = KANJI_RUN.findall(word)
    if not runs:
        return [(word, None)]
    pat = '^' + ''.join('(.+)' if KANJI.search(r) else re.escape(r) for r in runs) + '$'
    m = re.match(pat, kana)
    if not m:
        return [(word, kana)]
    out = []
    grp = 1
    for r in runs:
        if KANJI.search(r):
            out.append((r, m.group(grp)))
            grp += 1
        else:
            out.append((r, None))
    return out


def _furi_atoms(text, learned):
    """Pecah teks utuh jadi daftar atom `(start, end, teks, bacaan_or_None)` memakai pembacaan per-kanji (G36/G45).

    Kanji yang sudah dipelajari mendapat `bacaan=None` (tetap polos), sedangkan kanji belum dipelajari
    mendapat bacaan per hurufnya (port `unreadKanjiPartsFor` dari src/domain/readingLetters.ts), dan jatuh ke
    ruby gabungan hanya untuk bacaan yang tidak bisa dibagi (mis. jukujikun 今日/大人).
    """
    if not KANJI.search(text):
        return [(i, i + 1, ch, None) for i, ch in enumerate(text)]
    gloss, _ = _get_glossary()
    readings = _get_kanji_readings()
    atoms = []
    offset = 0
    for seg, is_known in tokenize_jp(text):
        seg_len = len(seg)
        if KANJI.search(seg) and is_known and gloss.get(seg):
            pos = offset
            for part, reading in _furigana_parts(seg, gloss[seg]):
                if not reading:
                    for ch in part:
                        atoms.append((pos, pos + 1, ch, None))
                        pos += 1
                    continue
                chars = list(part)

                def _is_known(ch, idx):
                    if not KANJI.search(ch):
                        return True
                    target = chars[idx - 1] if (ch == '々' and idx > 0) else ch
                    return target in learned

                if all(_is_known(ch, i) for i, ch in enumerate(chars)):
                    for ch in part:
                        atoms.append((pos, pos + 1, ch, None))
                        pos += 1
                    continue
                split = _split_kanji_run(part, reading, readings)
                p_off = 0
                for piece, kana in split:
                    piece_chars = list(piece)
                    piece_known = all(_is_known(ch, p_off + j) for j, ch in enumerate(piece_chars))
                    p_off += len(piece_chars)
                    if piece_known:
                        for ch in piece:
                            atoms.append((pos, pos + 1, ch, None))
                            pos += 1
                    else:
                        atoms.append((pos, pos + len(piece), piece, kana))
                        pos += len(piece)
        else:
            pos = offset
            for ch in seg:
                atoms.append((pos, pos + 1, ch, None))
                pos += 1
        offset += seg_len
    return atoms


def _render_atoms(atoms):
    """Gabungkan atom berurutan (polos dengan polos, ruby belum dipelajari dengan ruby) lalu render HTML."""
    merged = []
    for txt, reading in atoms:
        if merged and merged[-1][1] and reading:
            prev_t, prev_r = merged[-1]
            merged[-1] = (prev_t + txt, prev_r + reading)
        elif merged and not merged[-1][1] and not reading:
            prev_t, _ = merged[-1]
            merged[-1] = (prev_t + txt, None)
        else:
            merged.append((txt, reading))
    out = []
    for txt, reading in merged:
        if reading:
            out.append(f'<ruby>{esc(txt)}<rt>{esc(reading)}</rt></ruby>')
        else:
            out.append(esc(txt))
    return ''.join(out)


def _render_slice(full_atoms, start, end, learned):
    """Render rentang `[start, end)` dari atom kalimat utuh agar potongan kata (mis. 暑かった dari 暑かったです) menjaga bacaannya."""
    if start >= end:
        return ''
    selected = []
    for a_start, a_end, txt, reading in full_atoms:
        if a_end <= start or a_start >= end:
            continue
        if a_start >= start and a_end <= end:
            selected.append((txt, reading))
        else:
            # Potongan jatuh di tengah satu satuan tak terbagi (mis. jukujikun): jatuh ke pembacaan potongan itu.
            clipped = txt[max(0, start - a_start) : min(a_end, end) - a_start]
            for _, _, c_txt, c_r in _furi_atoms(clipped, learned):
                selected.append((c_txt, c_r))
    return _render_atoms(selected)


def furi_inner(text, learned):
    """Teks Jepang → HTML isi (tanpa span luar): kanji yang belum dipelajari diberi <ruby> per kanji (G36/G45)."""
    if not KANJI.search(text):
        return esc(text)
    atoms = _furi_atoms(text, learned)
    return _render_atoms([(txt, reading) for _, _, txt, reading in atoms])


def rich(text, learned=None):
    """Teks spesifikasi → HTML: *tebal*, ✗{salah}, huruf Jepang diberi lang="ja" (+ furigana bila learned diberikan)."""
    wrong = []

    def _stash_wrong(m):
        idx = len(wrong)
        wrong.append(f'<s class="wrong">{esc(m.group(1))}</s> ✗')
        return f'\x00WRONG{idx}\x00'

    out = re.sub(r'✗\{([^}]*)\}', _stash_wrong, text)
    out = esc(out)
    out = re.sub(r'\*([^*]+)\*', r'<b>\1</b>', out)
    if learned is not None:
        out = JP_RUN.sub(lambda m: f'<span class="jp" lang="ja">{furi_inner(m.group(0), learned)}</span>', out)
    else:
        out = JP_RUN.sub(lambda m: f'<span class="jp" lang="ja">{m.group(0)}</span>', out)
    for idx, snippet in enumerate(wrong):
        out = out.replace(f'\x00WRONG{idx}\x00', snippet)
    return out


def ja(text, learned=None):
    if learned is not None:
        return f'<span class="jp" lang="ja">{furi_inner(text, learned)}</span>'
    return f'<span class="jp" lang="ja">{esc(text)}</span>'


def cells(text='', trace=0, n=None, extra_rows=0):
    if not text:
        total = n if n is not None else ROW
        return '<span class="grid" lang="ja">' + '<span class="kbox"></span>' * total + '</span>'
    chars = list(text)
    word_len = len(chars)
    per_row = max(1, ROW // word_len)
    slots = [('solid', chars)] + [('ghost', chars)] * trace
    base_rows = math.ceil(len(slots) / per_row)
    total_rows = base_rows + max(0, extra_rows)
    total_slots = total_rows * per_row
    slots += [('blank', [''] * word_len)] * (total_slots - len(slots))
    rows_html = []
    for row_index in range(total_rows):
        chunk = slots[row_index * per_row : (row_index + 1) * per_row]
        boxes = []
        for kind, word_chars in chunk:
            if kind == 'solid':
                boxes += [f'<span class="kbox solid">{esc(c)}</span>' for c in word_chars]
            elif kind == 'ghost':
                boxes += [f'<span class="kbox ghost">{esc(c)}</span>' for c in word_chars]
            else:
                boxes += ['<span class="kbox"></span>'] * word_len
        rows_html.append('<span class="grid" lang="ja">' + ''.join(boxes) + '</span>')
    return '<span class="word-grid">' + ''.join(rows_html) + '</span>'


def blank(n):
    return '<span class="boxes">' + '<span class="kbox"></span>' * n + '</span>'


def answer_rows(text):
    rows = max(1, math.ceil(len(norm(text)) / ROW))
    return '<span class="answer">' + ''.join(cells() for _ in range(rows)) + '</span>'


def _asset(path):
    if path not in _ASSET_CACHE:
        with open(os.path.join(ROOT, path), 'rb') as f:
            _ASSET_CACHE[path] = f.read()
    return _ASSET_CACHE[path]


# Urutan kucing sampul, sama dengan PAW_CATS di src/screens/buku/BukuPawScreen.tsx supaya PDF dan raknya kembar.
COVER_CATS = ('atum-happy', 'miko-wave', 'ace-cheer', 'mochi-talk', 'miko-idle', 'ace-happy',
              'atum-cheer', 'mochi-wave', 'ace-talk', 'atum-wave', 'mochi-happy')


def _cat(name):
    """Maskot 2.5D dalam bentuk gambar (tools/buku-jft/cats.mjs)."""
    if name not in _CAT_CACHE:
        png = base64.b64encode(_asset(f'tools/buku-jft/kucing/{name}.png')).decode()
        _CAT_CACHE[name] = f'data:image/png;base64,{png}'
    return _CAT_CACHE[name]


def _font(weight):
    if weight not in _FONT_CACHE:
        path = f'node_modules/@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-{weight}-normal.woff2'
        data = base64.b64encode(_asset(path)).decode()
        _FONT_CACHE[weight] = f"@font-face{{font-family:'Plus Jakarta Sans';font-weight:{weight};src:url(data:font/woff2;base64,{data}) format('woff2')}}"
    return _FONT_CACHE[weight]


_QR_SVG_FN = None


def qr(url):
    global _QR_SVG_FN
    if _QR_SVG_FN is None:
        try:
            from qrsvg import qr_svg
            _QR_SVG_FN = qr_svg
        except TypeError:
            # Python 3.9: qrsvg.py memakai anotasi `int | None` tanpa `from __future__ import annotations`.
            src_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'qrsvg.py')
            with open(src_path, encoding='utf-8') as f:
                src = 'from __future__ import annotations\n' + f.read()
            ns = {}
            exec(compile(src, src_path, 'exec'), ns)
            _QR_SVG_FN = ns['qr_svg']
    return _QR_SVG_FN(url)


PAW_MARK = ('<svg viewBox="0 0 64 64" class="pawmark"><path d="M32 30C38.5 30 43.5 33.5 47 38.5 49.5 42 51.5 45 51.5 49 51.5 53.5 48.5 56.5 44.5 56.5 41.5 56.5 40 55 37.8 55 36.3 56.8 34.3 57.8 32 57.8S27.7 56.8 26.2 55C24 55 22.5 56.5 19.5 56.5 15.5 56.5 12.5 53.5 12.5 49 12.5 45 14.5 42 17 38.5 20.5 33.5 25.5 30 32 30z"/>'
            '<ellipse cx="13" cy="28.5" rx="5.4" ry="6.8" transform="rotate(-32 13 28.5)"/><ellipse cx="24.5" cy="18" rx="5.8" ry="7.4" transform="rotate(-10 24.5 18)"/>'
            '<ellipse cx="39.5" cy="18" rx="5.8" ry="7.4" transform="rotate(10 39.5 18)"/><ellipse cx="51" cy="28.5" rx="5.4" ry="6.8" transform="rotate(32 51 28.5)"/></svg>')


def _shuffle(parts):
    """Urutan acak yang tetap: selang-seling dari belakang, dijamin tidak sama dengan urutan benar."""
    shown = parts[1::2][::-1] + parts[0::2]
    return shown if shown != parts else parts[::-1]


def _split_nth(text, sub, n):
    start = 0
    idx = -1
    for _ in range(n + 1):
        idx = text.find(sub, start)
        if idx == -1:
            break
        start = idx + len(sub)
    return text[:idx], text[idx + len(sub):]


class Renderer:
    def __init__(self, book):
        self.b = book
        self.m = book.m
        self.learned = set(book.m.kanji)
        self.key = []  # (judul, [jawaban])

    def _ja(self, text):
        return ja(text, self.learned)

    def _rich(self, text):
        return rich(text, self.learned)

    def _answer_list(self, title, items):
        if items:
            self.key.append((title, items))

    # butir soal → (html, kunci)
    def item(self, item):
        m = self.m
        if isinstance(item, Fill):
            sentence = norm(item.sentence)
            before, after = _split_nth(sentence, item.answer, item.occurrence)
            hint = f' <span class="hint-inline">({self._rich(item.hint)})</span>' if item.hint else ''
            lead = self._rich(item.lead) + ' ' if item.lead else ''
            ends_p = after.endswith(('。', '？', '！', '?', '!')) or (not after and item.answer.endswith(('。', '？', '！', '?', '!')))
            # Selesaikan bacaan pada kalimat utuh dulu supaya potongan kata (mis. 暑かった dari 暑かったです) menjaga furigananya.
            atoms = _furi_atoms(sentence, self.learned)
            left = len(before)
            right = left + len(item.answer)
            before_html = f'<span class="jp" lang="ja">{_render_slice(atoms, 0, left, self.learned)}</span>'
            answer_html = f'<span class="jp" lang="ja">{_render_slice(atoms, left, right, self.learned)}</span>'
            after_inner = _render_slice(atoms, right, len(sentence), self.learned) + ('' if ends_p else '。')
            after_html = f'<span class="jp" lang="ja">{after_inner}</span>'
            return f'{lead}{before_html}{blank(len(item.answer))}{after_html}{hint}', answer_html
        if isinstance(item, Write):
            lead = self._rich(item.lead) + ' ' if item.lead else ''
            return f'{lead}{self._rich(item.prompt)} {answer_rows(item.sentence)}', self._ja(end_punct(item.sentence))
        if isinstance(item, Order):
            sentence = norm(item.sentence)
            atoms = _furi_atoms(sentence, self.learned)
            part_htmls = []
            pos = 0
            for part in item.parts:
                part_htmls.append(_render_slice(atoms, pos, pos + len(part), self.learned))
                pos += len(part)
            shown_html = ' ／ '.join(_shuffle(part_htmls))
            return f'Susun jadi kalimat: <span class="jp" lang="ja">{shown_html}</span> {answer_rows(item.sentence)}', self._ja(end_punct(item.sentence))
        if isinstance(item, Read):
            meaning = m.meaning(item.sentence)
            return (f'<b>Baca</b>: {self._ja(end_punct(item.sentence))} Artinya: <span class="line"></span>',
                    esc(meaning['id']))
        if isinstance(item, KanjiWrite):
            parts = ' &nbsp; '.join(f'{ja(kana)} → {blank(len(kanji))}' for kana, kanji in item.pairs)
            return f'<b>Tulis kanji</b>: {parts}', ', '.join(ja(kanji) for _, kanji in item.pairs)
        if isinstance(item, Ask):
            return f'{self._rich(item.question)} <span class="line"></span>', self._rich(item.answer)
        raise TypeError(item)

    def exercise(self, tag, items, intro='', title=None):
        rows, keys = [], []
        for item in items:
            body, key = self.item(item)
            rows.append(f'<li>{body}</li>')
            keys.append(key)
        self._answer_list(title or tag, keys)
        intro = f' {self._rich(intro)}' if intro else ''
        return f'<div class="exercise"><span class="tag ex">{esc(tag)}</span>{intro}<ol>{"".join(rows)}</ol></div>'

    def vocab_table(self, title, keys):
        rows = []
        for key in keys:
            word = self.m.word(key)
            kanji = self.m.kanji_form(word)
            # Kata pendek tidak dipotong; yang panjang diberi lebar minimum supaya tidak berdiri satu dua huruf per baris.
            kana_fit = ' fit' if len(word['jp']) <= 6 else ' long'
            kanji_fit = '' if not kanji else ' fit' if len(kanji) <= 6 else ' long'
            rows.append(f'<tr><td class="kana{kana_fit}">{ja(word["jp"])}</td><td class="kanji{kanji_fit}">{ja(kanji)}</td>'
                        f'<td>{joined(esc(word["meaning"]["id"]))}</td></tr>')
        return (f'<div class="vgroup"><h4>{esc(title)}</h4><table class="vocab"><thead><tr><th>Kata</th><th>Kanji</th>'
                f'<th>Arti</th></tr></thead><tbody>{"".join(rows)}</tbody></table></div>')

    def stroke_steps(self, char):
        paths = self.m.strokes[char]
        out = []
        for i in range(len(paths)):
            drawn = ''.join(f'<path d="{d}" class="{"now" if j == i else "done"}"/>' for j, d in enumerate(paths[: i + 1]))
            out.append(f'<svg viewBox="0 0 109 109" class="step"><g>{drawn}</g><text x="6" y="18">{i + 1}</text></svg>')
        return ''.join(out)

    def write_boxes(self, char, n=10, extra_rows=0):
        paths = ''.join(f'<path d="{d}"/>' for d in self.m.strokes[char])
        solid = f'<svg viewBox="0 0 109 109" class="wbox solid"><g>{paths}</g></svg>'
        ghost = f'<svg viewBox="0 0 109 109" class="wbox trace"><g>{paths}</g></svg>'
        blank_box = '<svg viewBox="0 0 109 109" class="wbox"></svg>'
        first = solid + ghost * 2 + blank_box * max(0, n - 3)
        rows = [f'<div class="write">{first}</div>']
        for _ in range(max(0, extra_rows)):
            rows.append(f'<div class="write">{blank_box * n}</div>')
        return ''.join(rows)

    def kanji_cards(self):
        """Satu kartu per kanji (daftar, supaya judul bagian bisa dikunci bersama kartu pertama)."""
        out = []
        many = len(self.b.kanji_words) >= 6
        compact = len(self.b.kanji_words) >= 5
        card_class = 'kanji-card compact' if compact else 'kanji-card'
        box_count = 7 if many else (12 if compact else 10)
        for char, words in self.b.kanji_words.items():
            info = self.m.kanji[char]
            listed = ''.join(f'<li>{ja_ruby(jp, reading)} {esc(meaning)}</li>' for jp, reading, meaning in words)
            extra = self.b.kanji_extra.get(char, 0) if isinstance(self.b.kanji_extra, dict) else self.b.kanji_extra
            out.append(f'''<div class="{card_class}"><div class="kbig" lang="ja">{char}</div><div>
  <div class="kmeta">dibaca {ja(info["reading"])} di {ja(info["jp"])}, {len(self.m.strokes[char])} goresan</div>
  <ul class="kwords">{listed}</ul>
  <div class="steps">{self.stroke_steps(char)}</div>
  {self.write_boxes(char, box_count, extra)}</div></div>''')
        return out

    def listen(self, anchor, label):
        suffix = f'#{anchor}' if anchor else ''
        url = f'{SITE}/dengar/paw-{self.b.number:02d}{suffix}'
        return f'<div class="qrbox">{qr(url)}<span>{esc(label)}</span></div>'

    def html(self):
        b, m = self.b, self.m
        cards = self.kanji_cards()
        title = b.title
        number = b.number
        cat = _cat(COVER_CATS[number % len(COVER_CATS)])
        miko = _cat('miko-talk')
        tahap = _tahap_of(number)

        warm = self.exercise('Pemanasan', b.warmup, title='Pemanasan') if b.warmup else ''

        vocab_cols = _split_columns(b.vocab, 3 if len(m.own_words) >= 35 else 2)
        vocab = ''.join('<div>' + ''.join(self.vocab_table(t, k) for t, k in col) + '</div>' for col in vocab_cols)
        trace_extra_of = lambda key: b.trace_extra.get(key, 0) if isinstance(b.trace_extra, dict) else b.trace_extra
        kana_extra_of = lambda key: b.kana_extra.get(key, 0) if isinstance(b.kana_extra, dict) else b.kana_extra
        trace = ''.join(cells(m.word(k)['jp'], 2, extra_rows=trace_extra_of(k)) for k in b.trace)
        spell = ''.join(f'<span>{i}. {esc(m.word(k)["meaning"]["id"])} {cells(n=len(m.word(k)["jp"]))}</span>'
                        for i, k in enumerate(b.spell, 1))
        if b.spell:
            self._answer_list('Kosakata', [ja(m.word(k)['jp']) for k in b.spell])

        vocab_exercise = ''
        if b.trace or b.spell:
            parts = ['<div class="exercise"><span class="tag ex">Latihan kosakata</span>']
            if b.trace:
                parts.append(f' Lihat contoh, tebalkan yang abu-abu, lalu tulis sendiri di kotak kosong.<div class="answer">{trace}</div>')
            if b.spell:
                sub_cls = ' class="sub"' if b.trace else ''
                parts.append(f'<p{sub_cls}>Tulis dalam kana, satu huruf satu kotak.</p><div class="spell">{spell}</div>')
            parts.append('</div>')
            vocab_exercise = ''.join(parts)

        kana_section = ''
        if b.kana_practice:
            rows = []
            for label, keys in b.kana_practice:
                grids = ''.join(cells(m.word(k)['jp'], 2, extra_rows=kana_extra_of(k)) for k in keys)
                rows.append(f'<div class="keep"><p class="sub"><b>{self._rich(label)}</b></p><div class="answer">{grids}</div></div>')
            kana_section = (
                '<div class="exercise"><span class="tag ex">Latihan tulis kana</span> '
                'Lihat contoh, tebalkan huruf abu-abu, lalu lanjutkan sendiri di kotak kosong.'
                + ''.join(rows) + '</div>'
            )

        patterns = []
        for index, p in enumerate(b.patterns):
            letter = chr(65 + index)
            examples = ''.join(
                f'<div class="ex">{self._ja(end_punct(e))}<span class="id">{esc(m.meaning(e)["id"])}</span></div>' for e in p.examples)
            tips = ''.join(f'<div class="note"><img class="note-cat" src="{miko}" alt=""><div><span class="tag tip">Sering keliru</span><br>{self._rich(t)}</div></div>' for t in p.tips)
            scene = SCENES[p.scene](_cat('atum-talk'), miko) if p.scene else ''
            ex = self.exercise(p.exercise_title or f'Latihan {letter}', p.exercise) if p.exercise else ''
            # Judul, rumus, gambar, dan contoh satu blok; penjelasan dan "Sering keliru" satu blok, supaya tidak ada judul
            # atau catatan yang tertinggal sendirian di ujung halaman.
            head = f'''<div class="keep"><h3>{letter}. {self._rich(p.heading)}</h3>
  <div class="pattern"><div class="formula">{self._rich(p.formula)}</div></div>
  {scene}{examples}</div>'''
            rest = f'<div class="keep"><p class="body">{self._rich(p.body)}</p>{tips}</div>{ex}'
            patterns.append((head, rest))

        dialog = ''.join(f'<div class="turn"><div class="who">{esc(who)}</div><div>{self._ja(end_punct(line))}'
                         f'<div class="id">{esc(m.meaning(line)["id"])}</div></div></div>' for who, line in b.dialog['lines'])
        understand = self.exercise('Pemahaman', b.dialog['questions']) if b.dialog.get('questions') else ''
        culture = ''.join(f'<div><b>{self._rich(t)}</b>{self._rich(body)}</div>' for t, body in b.culture)
        final = self.exercise('Cek akhir bab', b.final, title='Cek akhir bab')
        key = ''.join(f'<div class="keyblock"><h4>{esc(t)}</h4><ol>{"".join(f"<li>{a}</li>" for a in answers)}</ol></div>'
                      for t, answers in self.key)
        goals = ''.join(f'<li>{self._rich(g)}</li>' for g in b.goals)
        can = ''.join(f'<li>{self._rich(c)}</li>' for c in b.can)
        kanji_list = ' '.join(b.kanji_words)
        paw_patterns = m.paw.get('patterns', {})
        pattern_titles = ', '.join(
            (paw_patterns[p.key].get('title') if isinstance(paw_patterns.get(p.key), dict) and paw_patterns[p.key].get('title') else p.heading.split(':', 1)[0])
            for p in b.patterns
        )

        # Nomor bagian dinamis supaya tetap urut rapi untuk Paw tanpa Kanji.
        sec = 1
        num_vocab = sec; sec += 1
        num_patterns = sec; sec += 1
        num_kanji = sec if cards else None
        if cards:
            sec += 1
        num_dialog = sec; sec += 1
        num_culture = sec; sec += 1
        num_final = sec

        toc_items = []
        if b.warmup:
            toc_items.append('<li>Pemanasan dari Paw sebelumnya</li>')
        elif b.kana_practice:
            toc_items.append('<li>Latihan tulis kana dari kata perkenalan</li>')
        vocab_toc_tail = ', lalu latihan menulisnya' if (b.trace or b.spell) else ''
        toc_items.append(f'<li>Kosakata: {len(m.own_words)} kata{vocab_toc_tail}</li>')
        toc_items.append(f'<li>Pola kalimat: {self._rich(pattern_titles)}</li>')
        if cards:
            toc_items.append(f'<li>Kanji: {ja(kanji_list)}</li>')
        toc_items.append('<li>Percakapan dan budaya</li>')
        toc_items.append('<li>Cek akhir bab dan kunci jawaban</li>')

        order_steps = (['pemanasan'] if b.warmup else []) + ['kosakata', 'pola kalimat'] + (['kanji'] if cards else []) + ['percakapan', 'cek akhir bab']
        kanji_html = ''
        if cards:
            if len(cards) >= 6:
                kanji_html = (
                    f'''<div class="keep"><h2><span class="num">{num_kanji}</span>Kanji</h2>
  <p class="hint">Merah = goresan yang sedang ditulis. Lihat contoh, tebalkan dua kotak abu-abu, lalu tulis sendiri.</p>
  <div class="kanji-grid">{"".join(cards[:2])}</div></div><div class="kanji-grid">{"".join(cards[2:])}</div>'''
                )
            else:
                kanji_html = (
                    f'''<div class="keep"><h2><span class="num">{num_kanji}</span>Kanji</h2>
  <p class="hint">Merah = goresan yang sedang ditulis. Lihat contoh, tebalkan dua kotak abu-abu, lalu tulis sendiri.</p>
  {cards[0]}</div>{"".join(cards[1:])}'''
                )

        vocab_cls = 'cols dense' if len(m.own_words) >= 35 else 'cols'
        tokens = _asset('src/styles/tokens.css').decode()
        return f'''<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Buku Paw {number}</title>
<style>{_font(600)}{_font(700)}{_font(800)}{tokens}{CSS}</style></head>
<body data-tahap="{tahap}">
<div class="page">
  <div class="cover"><div><div class="series">{esc(b.series)}</div><h1>{esc(title)}</h1><div class="paw">Paw {number:02d}</div></div>
    <img class="cover-cat" src="{cat}" alt=""></div>
  <div class="goal"><b>Setelah bab ini kamu bisa</b><ul>{goals}</ul></div>
  <div class="guide"><h3>Cara memakai bab ini</h3>
    <div class="ways">
      <div class="way"><div class="wayh">Kalau dicetak</div><p>Cetak di kertas A4, hitam putih pun cukup. Tulis jawaban langsung di kotak. Satu kotak untuk satu huruf, jadi tulisanmu boleh besar.</p></div>
      <div class="way"><div class="wayh">Kalau tidak dicetak</div><p>Baca dari HP, tablet, atau laptop. Siapkan <b>buku tulis atau kertas</b> untuk semua latihan menulis. Tulis nomor soalnya, lalu jawabanmu. Menulis dengan tangan bikin bentuk kana dan kanji lebih nempel.</p></div>
    </div>
    <div class="legend"><span><span class="kbox mini"></span> satu huruf per kotak</span><span>huruf <b class="ghost-text">abu-abu</b> = tebalkan dulu</span>
      <span><span class="tag ex">Latihan</span> kerjakan sebelum lanjut</span><span><span class="tag tip">Sering keliru</span> salah yang sering terjadi</span>
      <span><b>QR</b> pindai untuk mendengar suaranya</span></div>
    <p class="hint">Urutannya: {" → ".join(order_steps)}. Kunci jawaban ada di halaman terakhir. Cocokkan setelah selesai, bukan sebelumnya. Kira-kira {b.minutes} menit.</p>
  </div>
  <div class="toc"><div class="toc-head"><h3>Isi bab</h3>{self.listen('', f'Pindai untuk halaman dengar Paw {number:02d}.')}</div><ol>{"".join(toc_items)}</ol></div>
</div>

<div class="flow">
  {warm}
  {kana_section}
  <div class="h2row"><h2><span class="num">{num_vocab}</span>Kosakata</h2>{self.listen('kosakata', 'Pindai untuk mendengar semua kata bab ini.')}</div>
  <div class="{vocab_cls}">{vocab}</div>
  <p class="hint">Kolom kanji hanya diisi kanji yang sudah kamu pelajari. Kata lain cukup ditulis dengan kana dulu.</p>
  {vocab_exercise}

  <div class="keep"><div class="h2row"><h2><span class="num">{num_patterns}</span>Pola kalimat</h2>{self.listen('pola', 'Pindai untuk mendengar contoh kalimat.')}</div>
  {patterns[0][0]}</div>{patterns[0][1]}{''.join(head + rest for head, rest in patterns[1:])}

  {kanji_html}

  <div class="keep"><div class="h2row"><h2><span class="num">{num_dialog}</span>Percakapan: {esc(b.dialog["title"])}</h2>{self.listen('percakapan', 'Pindai untuk mendengar percakapan.')}</div>
  <p class="hint">{self._rich(b.dialog["intro"])}</p>
  <div class="dialog">{dialog}</div></div>
  {understand}
  <div class="keep"><h2><span class="num">{num_culture}</span>Budaya</h2>
  <div class="culture">{culture}</div></div>
</div>

<div class="page-last">
  <h2><span class="num">{num_final}</span>Cek akhir bab</h2>
  {final}
  <div class="stamp-row"><div><h4>Aku sudah bisa</h4><ul class="can">{can}</ul></div>
    <div class="stamp">{PAW_MARK}<span>Cap Paw {number}</span><small>tempel atau gambar cap di sini setelah semua tercentang</small></div></div>
  <div class="app"><b>Sudah lancar?</b> Kerjakan Paw {number} di aplikasi atum supaya tercatat di petamu.</div>
  <div class="key"><h2 class="keyhead"><span class="num">✓</span>Kunci jawaban</h2><div class="keys">{key}</div></div>
</div>
</body></html>'''


def ja_ruby(jp, reading):
    if jp == reading:
        return ja(jp)
    return f'<span class="jp" lang="ja"><ruby>{esc(jp)}<rt>{esc(reading)}</rt></ruby></span>'


def _split_columns(groups, cols=2):
    """Bagi kelompok kosakata ke beberapa kolom setinggi mungkin sama."""
    if cols == 3 and len(groups) >= 3:
        buckets = [[], [], []]
        heights = [0, 0, 0]
        for group in groups:
            idx = heights.index(min(heights))
            buckets[idx].append(group)
            heights[idx] += len(group[1]) + 2
        return [b for b in buckets if b]
    sizes = [len(keys) + 2 for _, keys in groups]
    best, cut = None, 1
    for i in range(1, len(groups) + 1):
        diff = abs(sum(sizes[:i]) - sum(sizes[i:]))
        if best is None or diff < best:
            best, cut = diff, i
    return [groups[:cut], groups[cut:]]


def _tahap_of(number):
    # Semua 7 kota memakai 24 Paw (12 tahap x 2 Paw); warna mengikuti nomor tahap di kotanya (CLAUDE.md aturan 4).
    city_index = (number - 1) % 24
    stage = city_index // 2 + 1
    return ((stage - 1) % 8) + 1


def _scene_kosoa(cat, miko):
    return f'''<div class="scene">
  <div class="fig"><img src="{cat}" alt=""><div class="hold">{BOOK_SVG}</div><div class="cap">{ja("これ")}<span>dekat <b>aku</b> (yang bicara)</span></div></div>
  <div class="fig"><img src="{miko}" alt=""><div class="hold">{PENCIL_SVG}</div><div class="cap">{ja("それ")}<span>dekat <b>kamu</b> (lawan bicara)</span></div></div>
  <div class="fig">{SCHOOL_SVG}<div class="cap">{ja("あれ")}<span>jauh dari <b>kita berdua</b></span></div></div>
</div>'''


BOOK_SVG = ('<svg viewBox="0 0 60 44" class="prop"><rect x="4" y="4" width="52" height="36" rx="4" class="fill-yama"/>'
            '<line x1="30" y1="6" x2="30" y2="38"/><line x1="10" y1="14" x2="24" y2="14" class="thin"/><line x1="10" y1="22" x2="24" y2="22" class="thin"/>'
            '<line x1="36" y1="14" x2="50" y2="14" class="thin"/></svg>')
PENCIL_SVG = ('<svg viewBox="0 0 70 24" class="prop"><path d="M6 12 18 4h42a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H18z" class="fill-beni"/>'
              '<path d="M6 12 18 4v16z" class="fill-washi"/><line x1="52" y1="4" x2="52" y2="20"/></svg>')
SCHOOL_SVG = ('<svg viewBox="0 0 120 90" class="school"><path d="M10 40h100v46H10z" class="fill-ai"/><path d="M44 40V22h32v18" class="fill-ai"/>'
              '<circle cx="60" cy="31" r="5" class="fill-white"/>' +
              ''.join(f'<rect x="{x}" y="{y}" width="12" height="10" rx="1" class="fill-white"/>' for x in (18, 38, 70, 90) for y in (48, 66)) +
              '<rect x="53" y="64" width="14" height="22" class="fill-white"/></svg>')

SCENES = {'kosoa': _scene_kosoa}


CSS = '''
@page { size: A4; margin: 15mm 15mm 16mm 15mm; }
:root{ --box: var(--sumi-3); --guide: color-mix(in srgb, var(--sumi-3) 45%, #fff); --ghost: color-mix(in srgb, var(--sumi-3) 42%, #fff); }
*{ box-sizing:border-box }
html{ -webkit-print-color-adjust:exact; print-color-adjust:exact; background:#fff }
body{ margin:0; background:#fff; font-family:'Plus Jakarta Sans',var(--font-jp),sans-serif; font-weight:600; color:var(--sumi); font-size:10pt; line-height:1.55 }
.jp{ font-family:var(--font-jp); font-weight:500 }
ruby{ ruby-align:center }
rt{ font-size:.5em; font-weight:500; color:var(--sumi-2) }
h1,h2,h3,h4{ margin:0 }
h2{ break-after:avoid; font-weight:800; font-size:15pt; color:var(--tahap-edge); margin:12pt 0 6pt; display:flex; align-items:center; gap:8pt }
h2 .num{ display:inline-grid; place-items:center; width:20pt; height:20pt; border-radius:6pt; background:var(--tahap); color:#fff; font-size:10pt }
h3{ font-weight:700; font-size:11.5pt; margin:10pt 0 4pt; break-after:avoid }
h4{ font-weight:700; font-size:9pt; color:var(--sumi-3); text-transform:uppercase; letter-spacing:.06em; margin:8pt 0 3pt; break-after:avoid }
p{ margin:0 0 6pt }
.page{ break-after:page }
.keep{ break-inside:avoid }
.page-last{ break-before:page }
.h2row{ display:flex; justify-content:space-between; align-items:center; break-after:avoid; margin-top:12pt }
.h2row h2{ margin:0 }
.qrbox{ display:flex; flex-direction:row-reverse; gap:8pt; align-items:center; text-align:right; font-size:8pt; color:var(--sumi-3); max-width:60mm; line-height:1.3 }
.qrbox svg{ width:15mm; height:15mm; flex:none }

.cover{ background:var(--tahap); color:#fff; border-radius:12pt; padding:14pt 16pt; display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:10pt; overflow:hidden }
.cover .series{ font-size:8.5pt; opacity:.9; letter-spacing:.08em; text-transform:uppercase }
.cover h1{ font-weight:800; font-size:22pt; line-height:1.15; margin-top:4pt }
.cover .paw{ font-weight:800; font-size:40pt; line-height:1; opacity:.92 }
.cover-cat{ width:112pt; margin:-18pt -6pt -30pt 0 }
.goal{ background:var(--tahap-soft); border:1pt solid var(--tahap); border-radius:10pt; padding:7pt 12pt; margin-bottom:8pt }
.goal b{ color:var(--tahap-edge) }
.goal ul{ margin:4pt 0 0 16pt; padding:0 }
.guide,.toc{ border:1pt solid var(--line); border-radius:12pt; padding:10pt 14pt; margin-bottom:9pt }
.ways{ display:grid; grid-template-columns:1fr 1fr; gap:10pt; margin:6pt 0 8pt }
.way{ background:var(--washi); border:1pt solid var(--line); border-radius:10pt; padding:10pt 12pt }
.wayh{ font-weight:800; font-size:11pt; margin-bottom:4pt }
.legend{ display:flex; flex-wrap:wrap; gap:6pt 16pt; font-size:9pt; align-items:center; margin-bottom:6pt }
.legend > span{ display:inline-flex; align-items:center; gap:5pt }
.legend .tag{ margin:0 }
.ghost-text{ color:var(--ghost) }
.hint{ font-size:9pt; color:var(--sumi-2) }
.hint-inline{ color:var(--sumi-2); font-size:9pt }
.toc-head{ display:flex; justify-content:space-between; align-items:center; gap:10pt; margin-bottom:2pt }
.toc-head h3{ margin:0 }
.toc ol{ margin:4pt 0 0; padding:0; list-style:none; counter-reset:t }
.toc li{ padding:3.5pt 0; border-bottom:.6pt dashed var(--line); counter-increment:t }
.toc li::before{ content:counter(t) ". "; color:var(--tahap); font-weight:800 }

.word-grid{ display:flex; flex-direction:column; gap:1.5pt; break-inside:avoid }
.grid{ display:inline-flex; flex-wrap:nowrap; padding-left:.9pt; break-inside:avoid }
.boxes{ display:inline-flex; vertical-align:middle; margin:0 4pt; padding-left:.9pt }
.kbox{ position:relative; display:inline-grid; place-items:center; width:13mm; height:13mm; border:.9pt solid var(--box); margin:0 0 -.9pt -.9pt;
 font-family:var(--font-jp); font-weight:400; font-size:26pt; line-height:1 }
.kbox::before,.kbox::after{ content:''; position:absolute; border:0 dashed var(--guide) }
.kbox::before{ left:50%; top:0; bottom:0; border-left-width:.7pt }
.kbox::after{ top:50%; left:0; right:0; border-top-width:.7pt }
.kbox.ghost{ color:var(--ghost) }
.kbox.mini{ width:5mm; height:5mm; margin:0 }
.kbox.mini::before,.kbox.mini::after{ display:none }
.answer{ display:grid; gap:5pt; margin-top:4pt; break-inside:avoid }
.spell{ display:grid; grid-template-columns:1fr 1fr; gap:6pt 14pt; font-size:9.5pt }
.spell > span{ display:grid; gap:2pt; justify-items:start }
.spell .grid{ flex-wrap:wrap }
.sub{ margin:8pt 0 2pt }

.tag{ display:inline-block; font-size:7.5pt; font-weight:700; letter-spacing:.06em; text-transform:uppercase; padding:2pt 7pt; border-radius:99pt; border:.8pt solid var(--sumi-3); background:var(--washi-2); color:var(--sumi-2); margin-bottom:4pt }
.tag.ex{ background:var(--yama-100); border-color:var(--yama-edge); color:var(--yama-800) }
.tag.tip{ background:var(--beni-100); border-color:var(--beni-600); color:var(--beni-800) }

.cols{ display:grid; grid-template-columns:1fr 1fr; gap:12pt }
table.vocab{ width:100%; border-collapse:collapse; font-size:9.5pt }
table.vocab th{ text-align:left; font-size:7.5pt; color:var(--sumi-3); font-weight:700; text-transform:uppercase; letter-spacing:.05em; border-bottom:1pt solid var(--sumi-3); padding:2pt 4pt }
table.vocab td{ border-bottom:.6pt solid var(--line); padding:2pt 4pt }
table.vocab td.fit{ white-space:nowrap } table.vocab td.long{ min-width:5.2em; text-wrap:balance }
td.kana{ font-size:12pt; width:38% } td.kanji{ font-size:12pt; color:var(--tahap-edge); width:14% }
.vgroup{ break-inside:avoid }

.pattern{ background:var(--ai-50); border-left:4pt solid var(--ai-600); border-radius:0 10pt 10pt 0; padding:8pt 12pt; margin:4pt 0 8pt; break-after:avoid }
.formula{ font-size:13pt; font-weight:700 }
.formula .jp{ font-size:14pt }
.ex{ margin:3pt 0 }
.ex .jp{ font-size:12.5pt }
.ex .id{ color:var(--sumi-2); font-size:9pt; margin-left:6pt }
.body{ margin-top:6pt }
.wrong{ text-decoration-color:var(--beni-600) }
.note{ display:grid; grid-template-columns:34pt 1fr; gap:8pt; align-items:start; background:var(--beni-100); border:1pt solid var(--beni-300); border-radius:10pt; padding:7pt 11pt; margin:6pt 0; font-size:9.3pt; break-inside:avoid }
.note-cat{ width:34pt; margin-top:-2pt }
.exercise{ border:1pt solid var(--line); border-radius:10pt; padding:8pt 12pt; margin:6pt 0 10pt; break-inside:avoid }
.exercise ol{ margin:4pt 0 0 16pt; padding:0 }
.exercise li{ margin:7pt 0; break-inside:avoid }
.line{ display:block; border-bottom:1pt solid var(--sumi-3); height:22pt }

.scene{ display:grid; grid-template-columns:1fr 1fr 1fr; align-items:end; gap:8pt; border:1pt solid var(--line); border-radius:12pt; padding:10pt 10pt 8pt;
 background:linear-gradient(transparent 70%, var(--washi) 70%); margin:4pt 0; break-inside:avoid }
.fig{ position:relative; display:grid; justify-items:center; text-align:center; font-size:8.5pt }
.fig img{ width:78pt; height:78pt; object-fit:contain }
.fig .hold{ position:absolute; top:46pt; right:10pt }
.prop{ width:38pt }
.prop line,.prop path,.prop rect,.school path,.school rect,.school circle{ stroke:var(--sumi); stroke-width:2.4; stroke-linejoin:round }
.prop line.thin{ stroke:var(--sumi-3) }
.fill-yama{ fill:var(--yama-100) } .fill-beni{ fill:var(--beni-100) } .fill-washi{ fill:var(--washi-2) } .fill-ai{ fill:var(--ai-100) } .fill-white{ fill:#fff }
.school{ width:62pt; margin-bottom:12pt }
.cap{ display:grid; margin-top:4pt; line-height:1.3 }
.cap .jp{ font-size:18pt; color:var(--tahap-edge) }

.kanji-card{ display:grid; grid-template-columns:62pt 1fr; gap:10pt; border:1pt solid var(--line); border-radius:10pt; padding:6pt 10pt; margin-bottom:6pt; break-inside:avoid }
.kbig{ font-family:var(--font-jp); font-size:48pt; line-height:1; text-align:center; color:var(--tahap-edge); align-self:center }
.kmeta{ font-size:9.5pt }
.kwords{ list-style:none; margin:3pt 0; padding:0; display:flex; flex-wrap:wrap; gap:3pt 14pt; font-size:9pt }
.kwords .jp{ font-size:12pt }
.steps{ display:flex; flex-wrap:wrap; gap:3pt; margin-top:4pt }
.write{ display:flex; flex-wrap:nowrap; gap:0; padding-left:.9pt; margin-top:4pt }
.write + .write{ margin-top:1.5pt }
svg.step{ width:30pt; height:30pt; border:.8pt solid var(--guide); border-radius:4pt; background:#fff }
svg.step path{ fill:none; stroke-width:5; stroke-linecap:round; stroke-linejoin:round }
svg.step path.done{ stroke:var(--sumi-2) } svg.step path.now{ stroke:var(--beni); stroke-width:6 }
svg.step text{ font-size:15px; fill:var(--sumi-3); font-family:'Plus Jakarta Sans' }
svg.wbox{ width:13mm; height:13mm; flex:none; border:.9pt solid var(--box); margin:0 0 0 -.9pt;
 background:linear-gradient(var(--guide),var(--guide)) center/100% .7pt no-repeat, linear-gradient(var(--guide),var(--guide)) center/.7pt 100% no-repeat }
svg.wbox.solid path{ fill:none; stroke:var(--sumi); stroke-width:4.5; stroke-linecap:round; stroke-linejoin:round }
svg.wbox.trace path{ fill:none; stroke:var(--ghost); stroke-width:4; stroke-linecap:round; stroke-linejoin:round }
.kanji-card.compact{ grid-template-columns:48pt 1fr; gap:8pt; padding:5pt 8pt; margin-bottom:5pt }
.kanji-card.compact .kbig{ font-size:36pt }
.kanji-card.compact svg.step{ width:24pt; height:24pt }
.kanji-card.compact svg.wbox{ width:11mm; height:11mm }
.kanji-grid{ display:grid; grid-template-columns:1fr 1fr; gap:6pt; margin-bottom:6pt }
.kanji-grid .kanji-card.compact{ grid-template-columns:36pt 1fr; gap:6pt; margin-bottom:0 }
.kanji-grid .kanji-card.compact .kbig{ font-size:30pt }
.kanji-grid .kanji-card.compact svg.step{ width:20pt; height:20pt }
.kanji-grid .kanji-card.compact svg.wbox{ width:9.5mm; height:9.5mm }
.cols.dense{ grid-template-columns:1fr 1fr 1fr; gap:7pt }
.cols.dense table.vocab{ font-size:8pt }
.cols.dense table.vocab td{ padding:1pt 2.5pt }
.cols.dense td.kana,.cols.dense td.kanji{ font-size:9.8pt }
.cols.dense h4{ margin:4pt 0 2pt }

.dialog{ border-radius:10pt; background:var(--washi); border:1pt solid var(--line); padding:8pt 12pt; break-inside:avoid }
.turn{ display:grid; grid-template-columns:52pt 1fr; gap:6pt; margin:5pt 0 }
.who{ font-weight:700; color:var(--tahap-edge); font-size:9pt; padding-top:3pt }
.turn .jp{ font-size:12.5pt } .turn .id{ color:var(--sumi-2); font-size:8.8pt }
.culture{ display:grid; grid-template-columns:1fr 1fr; gap:10pt; break-inside:avoid }
.culture div{ background:var(--washi); border:1pt solid var(--line); border-radius:10pt; padding:8pt 11pt; font-size:9.3pt }
.culture > div > b:first-child{ display:block; margin-bottom:2pt }

.page-last h2:first-child{ margin-top:0 }
.stamp-row{ display:grid; grid-template-columns:1fr 104pt; gap:12pt; align-items:center; break-inside:avoid }
.stamp{ border:1.4pt dashed var(--tahap); border-radius:50%; width:96pt; height:96pt; display:grid; place-items:center; text-align:center; padding:10pt; color:var(--tahap-edge) }
.stamp .pawmark{ width:26pt; height:26pt; fill:var(--tahap-soft); stroke:var(--tahap); stroke-width:1.5 }
.stamp span{ font-weight:800; font-size:10pt } .stamp small{ font-size:7pt; color:var(--sumi-3); line-height:1.3 }
.can{ list-style:none; padding:0; margin:4pt 0 }
.can li{ margin:2pt 0 } .can li::before{ content:'☐ '; color:var(--tahap) }
.app{ background:var(--ai-100); border:1pt solid var(--ai-300); border-radius:10pt; padding:8pt 12pt; font-size:9pt; margin-top:8pt }
.key{ border-top:1.4pt dashed var(--sumi-3); margin-top:10pt; padding-top:6pt; break-inside:avoid }
.keyhead{ font-size:12pt; margin:0 0 4pt }
.keys{ columns:3; column-gap:14pt; font-size:8.5pt; line-height:1.4 }
.keyblock{ break-inside:avoid }
.keys h4{ font-size:8pt; margin:3pt 0 1pt }
.keys ol{ margin:0 0 4pt 16pt; padding:0 }
.keys .jp{ font-size:9.5pt }
'''
