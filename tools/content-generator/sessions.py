"""Pemecah langkah Paw menjadi beberapa sesi.

Jari 1 sampai 3 tiga sesi, jari 4 dua sesi, telapak satu sesi 12 soal, Ulang satu sesi 16 soal. Jari yang kartunya
banyak mendapat sesi tambahan (paling banyak empat) supaya tiap sesi mengenalkan paling banyak lima kata. Tiap
sesi punya tugas sendiri: sesi 1 mengenali (baca, dengar, jodohkan), sesi 2 menghasilkan (pilih kalimat, susun,
isi partikel, tulis), sesi 3 mencampur dengan materi Paw dan jari sebelumnya. Jenis soal tidak pernah sama dua kali
berturut-turut, dan soal yang persis sama tidak muncul dua kali di seluruh jalur. Soal hanya memakai kata dan pola
yang sudah dikenalkan, dan soal dengar hanya memakai kalimat yang sudah punya klip suara.
"""
import functools
import itertools
import json
import math
import os
import re

import rapi
from ejaan import DEFAULT_READING, KANA_OF, USED, carrier_spellings, display, kana_of
from urutan_sah import urutan_lain
from kata_mirip import mirip
from pawkit import KNOWN, KNOWN_SPELLINGS, NAMES, TEMPLATES, text
from pawkit import hira as hira_of

BASE = {'one': 3, 'two': 3, 'three': 3, 'four': 2, 'palm': 1, 'review': 1}
SIZE = {'palm': 12, 'review': 16}
TOE_SIZE = 12
# G10: kata/kanji baru per sesi; dua bila sesi itu juga mengenalkan pola.
MAX_NEW = 3
MAX_NEW_WITH_PATTERN = 2
MAX_TOE_SESSIONS = 4
MAX_MATCH_SESSIONS = 4
MIN_SESSION = 6
# G7: soal yang melatih pola baru sebelum soal tulis pertamanya (scripts/check-paw-sessions.mjs).
PRACTICE = 2
STAND_INS = 3
FIRST_N3_PAW = 97
# Penyeimbangan porsi materi baru/lama hanya aktif untuk Paw 1-168 (N5-N3); Paw 169-264 (N2 terkunci) tetap utuh.
ACTIVE_MAX_PAW = 168
# G17: batas sisipan drill materi Paw lama (age=2) per sesi sebelum berhenti lebih pendek (minimal MIN_SESSION).
OLD_CAP = {'recognize': 2, 'produce': 2, 'mix': 2, 'palm': 2, 'review': 2}
# G19: jari 1 sampai 3; soal tulis (L07) paling banyak dua per sesi di jari itu.
FINGERS = ('one', 'two', 'three')
MAX_WRITES = 2
WORD_CAP = 4
PARTICLES = ['は', 'も', 'の', 'が', 'を', 'に', 'で', 'へ', 'と', 'や', 'から', 'まで']
# Partikel yang sama-sama benar di kalimat yang sama, jadi tidak dipakai sebagai pengecoh satu sama lain.
CONFUSABLE = [{'は', 'が'}, {'に', 'へ'}, {'は', 'も'}, {'は', 'を'}]
ROLES = {
    'recognize': ['L03w', 'L02w', 'L04w', 'L05', 'L03', 'L02', 'L09', 'L06'],
    'produce': ['L04', 'L05', 'L07', 'L06', 'L09', 'L04w'],
    'mix': ['L05', 'L06', 'L02', 'L04', 'L09', 'L03', 'L07', 'L03w', 'L04w', 'L02w'],
    'palm': ['L06', 'L02', 'L09', 'L04', 'L03'],
    'any': ['L03', 'L04', 'L02', 'L06', 'L09', 'L07', 'L05', 'L02j', 'L03w', 'L04w', 'L02w', 'L02wj'],
    # Untuk Paw 1-168 seimbang: dahulukan drill kata standar (L03w/L04w/L02w) sebelum L05/L02j dan tahan L02wj
    # (kata dengar->pilih ejaan) agar Pass 1 tidak membanjiri L02j; `any` tetap utuh untuk Paw N2 terkunci (169-264).
    'anyBalanced': ['L03', 'L04', 'L02', 'L06', 'L09', 'L07', 'L03w', 'L04w', 'L02w', 'L05', 'L02j'],
    'review': ['L02', 'L03', 'L06', 'L04', 'L09', 'L07', 'L04w', 'L03w', 'L02w', 'L05'],
    'build': ['L06', 'L07', 'L06j'],
}
BUILD = ('L06', 'L07')
# G7: produksi (susun, ketik, isi partikel) menunggu sampai kata baru dikenali dan kalimatnya dipahami.
PRODUCTION = ('L06', 'L06j', 'L07', 'L09')
PLAYER = {'read': 'L03', 'carrier': 'L03', 'listen': 'L02', 'match': 'L05', 'write': 'L07'}
ROOT = os.path.join(os.path.dirname(__file__), '..', '..')


def player_type(exercise):
    return exercise['type'] if exercise['kind'] == 'drill' else PLAYER[exercise['kind']]


SILENT_CHARS = re.compile(r'[ゃゅょぁぃぅぇぉャュョァィゥェォ。、？！?!\s]')


def has_clip(jp):
    """Teks ini akan punya rekaman. Ditentukan aturan, bukan isi src/assets/voice/index.json, supaya `npm run voice`
    tidak diam-diam mengubah soal hasil generator (fd7145f8): kata satu suku kata sengaja tanpa klip (isSilent di
    voice.ts), sisanya direkam `npm run voice`, dan check:content memperingatkan teks yang belum punya klip."""
    return bool(jp) and len(SILENT_CHARS.sub('', kana_of(jp))) > 1


def has_slow_clip(jp):
    # Tombol pelan di soal dengar juga butuh rekamannya; npm run voice merekam versi pelan teks soal dengar.
    return has_clip(jp)


_VOICE_CLIPS = None


def _is_recorded(jp):
    """Periksa apakah teks sudah punya rekaman di src/assets/voice/index.json (termasuk bentuk kananya)."""
    global _VOICE_CLIPS
    if _VOICE_CLIPS is None:
        idx_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'assets', 'voice', 'index.json')
        try:
            with open(idx_path, encoding='utf-8') as f:
                _VOICE_CLIPS = set(json.load(f).get('clips', {}).keys())
        except OSError:
            _VOICE_CLIPS = set()
    if not _VOICE_CLIPS:
        return True
    plain = re.sub(r'[。？！?!]+$', '', jp or '')
    return any(cand in _VOICE_CLIPS for cand in (jp, plain, kana_of(jp), kana_of(plain)))


@functools.lru_cache(maxsize=None)
def sense(meaning):
    """Arti tanpa catatan ragam: "tiba (sopan)" dan "tiba" sama-sama "tiba"."""
    return re.sub(r'^to ', '', re.sub(r'\s*\(.*\)$', '', meaning)).lower()


# G44 (Pedoman): soal sesi Paw hanya melatih materi Paw itu atau paling jauh 6 Paw sebelumnya; Paw 1 sampai 6 boleh
# saling memakai. Pengecoh soal pilih harus mirip jawabannya.
WINDOW = 6
SIMILAR = 0.6
SHAPE_PARTICLES = ('は', 'が', 'を', 'に', 'で', 'へ', 'と', 'も', 'から', 'まで')

# G47 (Pedoman): soal isian (L09) di Paw nomor ISIAN_FROM ke atas hanya dari tabel kurasi pola_isian.json, yang menutup
# bagian kalimat yang membentuk pola Paw itu. Dibaca juga scripts/check-g47.mjs.
ISIAN_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pola_isian.json')
ISIAN_MARK = re.compile(r'【([^】|]+)(?:\|([^】]+))?】')


def load_isian():
    """Tabel isian: kalimat Paw -> baris {paw, key, before, after, written, shown, wrong, flags}. `written` tertulis di
    kalimat Paw, `shown` jadi pilihan (kana kalau kalimat Paw menulisnya dengan kanji, 【kanji|kana】). `flags` ('arti',
    'paw') dibaca latsol_pola.py: baris bertanda tidak masuk Latihan soal."""
    with open(ISIAN_FILE, encoding='utf-8') as file:
        data = json.load(file)
    # Kata yang terbelah rumpang karena jawabannya tampil dalam kana (助け + あう dari 助け合う): ejaan campuran itu masuk
    # kamus tampilan supaya potongan sebelum rumpang dibaca たすけ, bukan 助 じょ (scripts/check-fill-reading.mjs).
    for spelling, kana, meaning in data.get('kamus', []):
        USED.setdefault(spelling, {}).setdefault(kana, {'jp': kana, 'meaning': {'id': meaning, 'en': ''}})
    rows = {}
    for paw, key, marked, wrong, *flags in data['baris']:
        found = ISIAN_MARK.search(marked)
        before, after, written = marked[:found.start()], marked[found.end():], found.group(1)
        jp = before + written + after
        if jp in rows:
            raise SystemExit(f'pola_isian.json: kalimat dobel {jp}')
        rows[jp] = {'paw': paw, 'key': key, 'before': before, 'after': after, 'written': written,
                    'shown': found.group(2) or written, 'wrong': list(wrong), 'flags': {flag for group in flags for flag in group}}
    return data['dari_paw'], rows


ISIAN_FROM, ISIAN = load_isian()


class _Born(dict):
    """Tabel kata atau kalimat yang mencatat nomor Paw tempat tiap entri pertama kali masuk."""

    def __init__(self, owner, *args):
        super().__init__(*args)
        self.owner = owner

    def __setitem__(self, key, value):
        if key not in self:
            self.owner.born.setdefault((id(self), key), self.owner.current)
        super().__setitem__(key, value)


def _ending(jp):
    return re.sub(r'[。？！?!、\s]+$', '', jp)[-2:]


@functools.lru_cache(maxsize=None)
def _lcs_ratio(a, b):
    if not a or not b:
        return 0
    row = [0] * (len(b) + 1)
    for ca in a:
        prev = 0
        for j, cb in enumerate(b, 1):
            prev, row[j] = row[j], prev + 1 if ca == cb else max(row[j], row[j - 1])
    return row[-1] / max(len(a), len(b))


# Kata jawab dan kata ganti orang tidak membuat dua kalimat mirip: はい、たべます dan はい、がくせいです beda pola dan
# predikat sama sekali (G44 poin 2).
WEAK_WORDS = {'yes', 'no', 'yeah', 'cas-yes', 'cas-no', 'self', 'you'}


YES_WORDS = {'yes', 'yeah', 'cas-yes'}
NO_WORDS = {'no', 'cas-no'}


def polarity(line):
    words = set(line.get('words', []))
    jp = line['jp']
    if words & YES_WORDS and jp.startswith(('はい', 'ええ', 'うん')):
        return 'yes'
    if words & NO_WORDS and jp.startswith(('いいえ', 'ううん')):
        return 'no'
    return None


def yes_no_flip(a, b):
    """Jawaban pendek berlawanan tanpa kata isi (はい、いいですよ / いいえ、だめです) tetap pasangan yang adil."""
    pa, pb = polarity(a), polarity(b)
    return bool(pa and pb and pa != pb and not set(content_keys(a)) - WEAK_WORDS
                and not set(content_keys(b)) - WEAK_WORDS)


VERBAL_CLASSES = ('verb', 'form', 'adjective')


def _entry(key):
    return KNOWN.get(key) or NAMES.get(key)


def core_stems(line):
    """Kata kerja, bentuk, dan kata sifat kalimat: kuncinya dan dua huruf awal bacaannya (たべます/たべた sama)."""
    return _core_stems(tuple(line.get('words', [])))


@functools.lru_cache(maxsize=None)
def _core_stems(words):
    keys = [k for k in words if _entry(k) and word_class(_entry(k)) in VERBAL_CLASSES]
    return frozenset(keys), frozenset(hira_of(_entry(k)['jp'])[:2] for k in keys)


def same_core(a, b):
    keys_a, stems_a = core_stems(a)
    keys_b, stems_b = core_stems(b)
    return bool(keys_a & keys_b or stems_a & stems_b)


@functools.lru_cache(maxsize=None)
def _sentence_stem(jp):
    body = re.sub(r'か$', '', re.sub(r'[。？?！!]+$', '', jp))
    ending = max((e for e, _, _ in TENSE_ENDINGS if body.endswith(e) and len(body) > len(e)), key=len, default='')
    return body[:len(body) - len(ending)] if ending else None


def same_sentence(a, b):
    """Kalimat yang sama, hanya beda sangkal, kala, atau tanya (あめじゃなかったです / あめでしたか)."""
    stem = _sentence_stem(a['jp'])
    return stem is not None and stem == _sentence_stem(b['jp'])


def similar_lines(a, b):
    """G44 poin 2: pengecoh berbagi pola atau kata kerja inti dengan jawabannya, atau kalimat yang sama dengan sangkal,
    kala, atau tanya lain, atau jawaban ya/tidak berlawanan, atau teksnya hampir sama. Berbagi kata benda saja tidak
    cukup (やさいをきったあとで… / じゅんばんになべの…)."""
    if a.get('pattern') and a.get('pattern') == b.get('pattern'):
        return True
    if same_core(a, b) or same_sentence(a, b) or yes_no_flip(a, b):
        return True
    return _lcs_ratio(a['jp'], b['jp']) >= SIMILAR


QUESTION_JP = {'なに', 'なん', 'いつ', 'どこ', 'だれ', 'どなた', 'どう', 'どれ', 'どの', 'いくら', 'いくつ', 'どうして',
               'なぜ', 'どちら', 'どっち', 'どんな', 'なんで', 'どのくらい', 'どうやって'}
TIME_EN = re.compile(r"\b(day|days|week|month|year|morning|noon|afternoon|evening|night|today|tomorrow|yesterday|now|"
                     r"o'clock|minute|minutes|hour|hours|monday|tuesday|wednesday|thursday|friday|saturday|sunday|"
                     r"spring|summer|autumn|winter|every|weekend|holiday|later|soon|already|still|before|after)\b")


FORM_ENDINGS = sorted(['ませんでした', 'ましょうか', 'ましょう', 'ました', 'ません', 'ますか', 'ます', 'なかった', 'ないで',
                       'ない', 'たかった', 'たいです', 'たい', 'ています', 'ている', 'ていた', 'てください', 'でください',
                       'すぎます', 'すぎる', 'そうです', 'そう', 'やすい', 'にくい', 'ければ', 'れば', 'えば', 'たら', 'だら',
                       'ても', 'でも',
                       'られます', 'られる', 'させます', 'させる', 'ろ', 'て', 'で', 'た', 'だ', 'う', 'る', 'く', 'い'],
                      key=len, reverse=True)


def form_of(jp):
    """Akhiran bentuk kata kerja atau sifat (ましょう, ました, れば, ...), akhiran terpanjang yang cocok."""
    return next((ending for ending in FORM_ENDINGS if jp.endswith(ending) and len(jp) > len(ending)), '')


def same_verb_or_form(a, b):
    """G44: pengecoh soal kata kerja, bentuk, atau sifat berbagi kata dasarnya (dua huruf awal) atau bentuknya."""
    ja, jb = hira_of(a['jp']), hira_of(b['jp'])
    return ja[:2] == jb[:2] or (form_of(ja) != '' and form_of(ja) == form_of(jb))


ADJECTIVE_KEYS = frozenset(json.load(open(os.path.join(os.path.dirname(__file__), 'kelas_kata.json')))['adjective'])


def word_class(word):
    """G44: kelas kata kasar untuk pengecoh soal kata (penanda pola, bentuk, kata tanya, waktu, kerja, sifat, benda)."""
    mid, en, key = word['meaning']['id'], word['meaning']['en'].lower(), word['key']
    # Bentuk kata kerja (はらわなくても, …いいです) tetap bentuk walau artinya memakai elipsis.
    if word.get('form'):
        return 'form'
    if '...' in mid or '…' in mid or '...' in en or '…' in en:
        return 'marker'
    if word['jp'] in QUESTION_JP or en.split(' ')[0] in ('what', 'when', 'where', 'who', 'how', 'which', 'why'):
        return 'question'
    if key.endswith('-t') or TIME_EN.search(en):
        return 'time'
    if en.startswith('to ') or key.endswith('-v'):
        return 'verb'
    if key.endswith('-a') or key.endswith('-na') or key in ADJECTIVE_KEYS:
        return 'adjective'
    return 'noun'


# Aturan nama tempat berlaku di semua Paw, termasuk 96 Paw N2 yang masih terkunci.
PLACE_RULE_UNTIL = 264
NOT_PLACE_ID = {'TV', 'Wi-Fi'}
MONTH_EN = re.compile(r'^(January|February|March|April|May|June|July|August|September|October|November|December)$')


def is_place(word):
    """G44: nama tempat atau nama diri (Tokyo, Kastel Okayama), dikenali dari arti yang berhuruf besar di kedua bahasa.
    Nama tempat di antara kata biasa, atau sebaliknya, membuat jawabannya ketahuan tanpa tahu artinya."""
    mid, en = word['meaning']['id'], word['meaning']['en']
    return (mid[:1].isupper() and en[:1].isupper() and mid not in NOT_PLACE_ID and not MONTH_EN.match(en)
            and word_class(word) == 'noun')


class _BornSet(set):
    """Pola yang sudah dikenalkan, dengan nomor Paw tempat pola itu pertama masuk."""

    def __init__(self, owner, *args):
        super().__init__(*args)
        self.owner = owner

    def add(self, key):
        # Pola yang diajarkan lagi di Paw lain dihitung dari Paw terbarunya.
        born = self.owner.born
        born[('pattern', key)] = max(born.get(('pattern', key), 0), self.owner.current)
        super().add(key)


class Pool:
    """Kata dan kalimat yang sudah dikenalkan, dengan asalnya (0 jari ini, 1 jari lain di Paw ini, 2 Paw lalu)
    dan nomor Paw tempat pertama dikenalkan (`born`, untuk jendela G44)."""

    def __init__(self):
        self.current = 0
        self.born = {}
        self.words = _Born(self)
        self.lines = _Born(self)
        self.patterns = _BornSet(self)
        self._ver = 0
        self._cache = {}

    def born_of(self, is_word, key):
        table = self.words if is_word else self.lines
        return self.born.get((id(table), key), 0)

    def fresh(self, is_word, key):
        """Masih di jendela G44 untuk Paw yang sedang dibangun. Kalimat dinilai dari materinya: paling tidak satu
        kata atau polanya dikenalkan di jendela itu."""
        if self.current <= WINDOW:
            return True
        floor = self.current - WINDOW
        if is_word:
            return self.born_of(True, key) >= floor
        entry = self.lines.get(key)
        line = entry[0] if entry else None
        if not line:
            return False
        if line.get('pattern') and self.born.get(('pattern', line['pattern']), 0) >= floor:
            return True
        return any(self.born_of(True, w) >= floor for w in line.get('words', []) if w in self.words)

    def bump(self):
        self._ver += 1
        self._cache.clear()

    def copy(self):
        other = Pool()
        other.current = self.current
        other.words, other.lines = _Born(other, self.words), _Born(other, self.lines)
        other.patterns = _BornSet(other, self.patterns)
        other.born = {(id(other.words), key): self.born_of(True, key) for key in self.words}
        other.born.update({(id(other.lines), key): self.born_of(False, key) for key in self.lines})
        other.born.update({key: value for key, value in self.born.items() if key[0] == 'pattern'})
        return other

    def age(self, rank):
        for table in (self.words, self.lines):
            for key, (item, old) in table.items():
                table[key] = (item, max(old, rank))
        self.bump()

    def sorted_entries(self, is_word):
        key = ('sorted', is_word)
        cached = self._cache.get(key)
        if cached is None:
            source = self.words if is_word else self.lines
            cached = [(age, -self.born_of(is_word, key), -n, other)
                      for n, (key, (other, age)) in enumerate(source.items())
                      if other is not None and self.fresh(is_word, key)]
            cached.sort(key=lambda entry: entry[:3])
            cached = [(entry[0], entry[2], entry[3]) for entry in cached]
            self._cache[key] = cached
        return cached

    def near(self, a, b):
        """G44: arti keduanya hampir sama (kata_mirip.py), jadi tidak boleh jadi pengecoh satu sama lain."""
        return mirip(a, b, self.current)

    def place_entries(self):
        """Semua nama tempat yang sudah dikenalkan, terbaru dulu. Tanpa jendela G44: di 6 Paw terakhir sering hanya ada
        satu nama tempat, dan nama kota lama tetap pengecoh yang wajar untuk nama tempat baru."""
        key = 'place_entries'
        cached = self._cache.get(key)
        if cached is None:
            found = [(age, -self.born_of(True, key_), -n, other)
                     for n, (key_, (other, age)) in enumerate(self.words.items())
                     if other is not None and is_place(other)]
            found.sort(key=lambda entry: (entry[1], entry[0], entry[2]))
            cached = [(entry[0], entry[2], entry[3]) for entry in found]
            self._cache[key] = cached
        return cached

    def sorted_words(self):
        key = 'sorted_words'
        cached = self._cache.get(key)
        if cached is None:
            cached = [w for key, (w, _) in sorted(self.words.items(), key=lambda pair: pair[1][1])
                      if w is not None and self.fresh(True, key)]
            self._cache[key] = cached
        return cached

    def blank_meta(self):
        key = 'blank_meta'
        cached = self._cache.get(key)
        if cached is None:
            known = {line['jp'] for line, _ in self.lines.values()}
            seen = {t for line, _ in self.lines.values() for t in tokens_of(line)}
            particles = [p for p in PARTICLES if p in seen]
            cached = (known, particles)
            self._cache[key] = cached
        return cached


def paw01_line(paw, line):
    words = {w['key']: w for w in paw['words']}
    pattern = paw['patterns'][line['pattern']]
    topic, predicate = words[line['topic']], words[line['predicate']]
    jp = f"{topic['jp']}{pattern['topic']}{predicate['jp']}{pattern['ending']}"
    from paw02 import PARTS
    PARTS.setdefault(jp, [(line['topic'], None), (None, pattern['topic']), (line['predicate'], None),
                          (None, pattern['ending'])])
    pid, pen = predicate['meaning']['id'], predicate['meaning']['en']
    article = 'an' if pen[0].lower() in 'aeiou' else 'a'
    you = line['topic'] == 'you'
    who, be, isnt = ('Kamu', 'You are', 'You aren’t') if you else ('Saya', 'I am', 'I’m not')
    if line['pattern'] == 'deny':
        meaning = text(f'{who} bukan {pid}.', f'{isnt} {article} {pen}.')
    else:
        meaning = text(f'{who} adalah {pid}.', f'{be} {article} {pen}.')
    return {'pattern': line['pattern'], 'words': [line['topic'], line['predicate']], 'jp': jp, 'meaning': meaning}


def lines_of(paw, step):
    convert = (lambda line: paw01_line(paw, line)) if paw['id'] == 'paw-01' else (lambda line: line)
    found = []
    for card in step['cards']:
        found += [convert(line) for line in card.get('examples', [])]
    for exercise in step['exercises']:
        if exercise['kind'] in ('read', 'listen'):
            found += [convert(line) for line in exercise['lines']]
    return [line for line in found if '。' not in line['jp'] and line['jp']]


def paw01_extra(paw, words):
    """Paw 01 hanya punya kalimat peran; kata peran yang dikenalkan di jari 4 dijadikan kalimat yang sama."""
    roles = ['student', 'teacher', 'pupil', 'exchange', 'japanese', 'indonesian']
    return [paw01_line(paw, {'pattern': p, 'topic': t, 'predicate': r})
            for t in ('self', 'you') if t in words for r in roles if r in words
            for p in ('identity', 'deny')]


# G44 poin 3: jawaban tidak boleh ketahuan dari satu kata. Pokok kalimat (kata sebelum は/が) sama di semua pilihan,
# dan setiap kata isi jawaban (benda, nama, tempat, angka, waktu) muncul juga di minimal satu pengecoh.
CONTENT_CLASSES = ('noun', 'time')


def _forms(key):
    entry = KNOWN.get(key) or NAMES.get(key)
    if not entry:
        return []
    return [entry['jp'], *entry.get('spellings', []), *KNOWN_SPELLINGS.get(key, [])]


def subject_of(line):
    return _subject(line['jp'], tuple(line.get('words', [])))


@functools.lru_cache(maxsize=None)
def _subject(jp, words):
    ends = [f for k in words for f in _forms(k) if f]
    for i in range(1, len(jp)):
        if jp[i] in 'はが' and any(jp[:i].endswith(f) for f in ends):
            return jp[:i]
    return ''


def is_content(entry):
    """Kata isi: benda, nama, tempat, angka, dan waktu. Kata bertanda bentuk (form) ikut dihitung kalau bukan bentuk
    kata kerja atau sifat, misalnya nama tempat おおはらびじゅつかん."""
    kind = word_class(entry)
    return kind in CONTENT_CLASSES or (kind == 'form' and not form_of(hira_of(entry['jp'])))


def content_keys(line):
    return [k for k in line.get('words', []) if (entry := KNOWN.get(k) or NAMES.get(k)) and is_content(entry)]


def fair_pair(answer, candidates, ok=None):
    """Dua pengecoh berpokok sama yang bersama-sama memuat semua kata isi jawaban, atau None. `ok` menyaring
    pasangan yang membuat soal timpang (G46)."""
    subject = subject_of(answer)
    same = [c for c in candidates if subject_of(c) == subject and not tense_only(answer, c)]
    need = content_keys(answer)
    for i, first in enumerate(same):
        for second in same[i + 1:]:
            if all(k in first.get('words', []) or k in second.get('words', []) for k in need) and (
                    ok is None or ok([first, second])):
                return [first, second]
    return None


# Varian jawaban untuk soal pilih kalimat Jepang (L04): bentuk akhir lain dari pola yang sudah diajarkan, jadi
# pokok dan kata isinya sama tetapi artinya salah. Pasangan (akhiran, ganti, Paw paling awal).
VARIANT_ENDINGS = [
    ('ませんでした', 'ました', 23), ('ませんでした', 'ません', 23),
    ('ました', 'ませんでした', 23), ('ました', 'ます', 22),
    ('ません', 'ます', 14), ('ません', 'ませんでした', 23),
    ('ます', 'ません', 14), ('ます', 'ました', 22),
    ('くなかったです', 'かったです', 27), ('くなかったです', 'くないです', 27),
    ('かったです', 'くなかったです', 27), ('かったです', 'いです', 27),
    ('くないです', 'いです', 25), ('くないです', 'かったです', 27),
    ('じゃなかったです', 'でした', 24), ('じゃなかったです', 'じゃないです', 24),
    ('じゃないです', 'です', 3), ('じゃないです', 'でした', 24),
    ('でした', 'じゃなかったです', 24), ('でした', 'です', 24),
    ('いです', 'くないです', 25), ('いです', 'かったです', 27),
    ('です', 'じゃないです', 3), ('です', 'でした', 24),
]
# Akhiran sopan: (akhiran, sangkal, lampau). Bahasa Indonesia tidak menandai kala, jadi pengecoh yang hanya beda
# kala dari jawabannya ikut benar, kecuali arti jawabannya punya penanda waktu yang tegas (G44 poin 3).
TENSE_ENDINGS = [
    ('ませんでした', True, True), ('ました', False, True), ('ません', True, False), ('ます', False, False),
    ('くなかったです', True, True), ('かったです', False, True), ('くないです', True, False), ('いです', False, False),
    ('じゃなかったです', True, True), ('でした', False, True), ('じゃないです', True, False), ('です', False, False),
]
# "lalu" hanya sebagai frasa waktu (minggu lalu), bukan "kemudian".
PAST_MARK = re.compile(r'\b(kemarin|tadi|sudah|dulu|pernah|telah|waktu itu|baru saja|(?:minggu|bulan|tahun|hari|pekan)'
                       r' lalu|yang lalu)\b', re.I)
NOW_MARK = re.compile(r'\b(besok|nanti|sekarang|akan)\b', re.I)


@functools.lru_cache(maxsize=None)
def tense_parses(jp):
    body = re.sub(r'か$', '', re.sub(r'[。？?！!]+$', '', jp))
    return [(body[:-len(e)], neg, past) for e, neg, past in TENSE_ENDINGS if body.endswith(e) and len(body) > len(e)]


def tense_twin(answer, other):
    """Kala jawaban (True = lampau) kalau kedua kalimat sama kecuali kalanya, atau None."""
    for stem, neg, past in tense_parses(answer):
        for stem2, neg2, past2 in tense_parses(other):
            if stem == stem2 and neg == neg2 and past != past2:
                return past
    return None


def tense_marked(meaning, past):
    # Penanda di anak kalimat "yang ..." menerangkan kata benda, bukan kata kerja utama, jadi kalimat ber-"yang"
    # tidak dihitung bertanda.
    meaning = meaning or ''
    if re.search(r'\byang\b', meaning, re.I):
        return False
    return bool((PAST_MARK if past else NOW_MARK).search(meaning))


def tense_only(answer, other):
    """Pengecoh yang hanya beda kala dari jawaban, tanpa penanda waktu di arti jawaban: ikut benar."""
    past = tense_twin(answer['jp'], other['jp'])
    return past is not None and not tense_marked(answer['meaning']['id'], past)


# Ganti pola mirip yang sudah diajarkan sampai Paw itu, didahulukan dari bentuk waktu/sangkal: pelajar membedakan
# pola Paw ini, bukan hanya positif dan negatif. Tiap kelompok: (akhiran, Paw pola). Bentuk sebelum akhiran tetap sama,
# dan artinya memang beda (bukan sinonim yang juga benar).
PATTERN_SWAPS = [
    # sesudah bentuk biasa: dikatakan / kabarnya / menurutku / mungkin / seharusnya
    [('といわれています', 85), ('と言われています', 85), ('そうです', 62), ('とおもいます', 47), ('と思います', 47),
     ('かもしれません', 57)],
    [('ことにしました', 73), ('ことになりました', 73)],
    [('ことにします', 73), ('ことになります', 73)],
    [('ことにしています', 92), ('ようにしています', 74)],
    [('てしまいました', 54), ('ておきました', 54), ('てみました', 56)],
    [('でしまいました', 54), ('でおきました', 54), ('でみました', 56)],
    [('つもりです', 55), ('よていです', 74), ('予定です', 74)],
    [('たことがあります', 41), ('たばかりです', 72), ('たところです', 71)],
    [('だことがあります', 41), ('だばかりです', 72), ('だところです', 71)],
    [('なければなりません', 39), ('なくてもいいです', 39)],
    [('てくれました', 46), ('てもらいました', 46)],
    [('ようになりました', 60), ('ようにしています', 74)],
]


def pattern_variants(body, paw):
    out = []
    for group in PATTERN_SWAPS:
        found = next(((e, n) for e, n in group if body.endswith(e) and n <= paw), None)
        if not found:
            continue
        stem = body[:-len(found[0])]
        # そうです sesudah pangkal kata sifat (甘そう, おいしそう) berarti "kelihatannya", bukan kabar; pangkal itu tidak
        # bisa disambung かもしれません atau と思います (甘かもしれません mustahil). Tukar hanya sesudah bentuk biasa.
        if found[0] == 'そうです' and not re.search(r'(?:[うくぐすつぬぶむるいただ]|ない)$', kana_of(stem)):
            break
        for other, since in group:
            if other == found[0] or since > paw or (other == 'かもしれません' and stem.endswith('だ')):
                continue
            # Ejaan yang sama dengan ejaan lain (と言われています/といわれています) bukan pengecoh.
            if other.replace('言', 'い') == found[0].replace('言', 'い') or other.replace('予定', 'よてい') == found[0].replace('予定', 'よてい'):
                continue
            out.append(stem + other)
        break
    return out


_TAIL = re.compile(r'(か)?([。？?！!]*)$')


def choice_trains(lines):
    """Pola kalimat pengecoh (sejajar dengan pilihan sesudah jawaban), untuk check:content seperti `trains`."""
    trains = [line.get('pattern') for line in lines]
    return {'choiceTrains': trains} if any(trains) else {}


def fair_choices(choices):
    """Pilihan soal baca/dengar karangan (daftar dialog) adil menurut kalimat pertamanya."""
    # Kalimat pengecoh yang hanya beda kala dari kalimat jawaban di posisi yang sama ikut benar.
    if any(tense_only(choices[0][i] if len(choices[0]) > 1 else choices[0][0], line)
           for choice in choices[1:] for i, line in enumerate(choice) if i < len(choices[0])):
        return False
    if len(choices[0]) > 1:
        # Pilihan dialog: kata isi dialog jawaban muncul juga di dialog pengecoh mana pun. Pokok tiap kalimat boleh
        # beda, karena bedanya sering justru yang diuji (これ/それ di dialog kosoa).
        others = [line for choice in choices[1:] for line in choice]
        return all(any(k in o.get('words', []) for o in others)
                   for line in choices[0] for k in content_keys(line))
    answer, others = choices[0][0], [choice[0] for choice in choices[1:]]
    subject = subject_of(answer)
    return all(subject_of(o) == subject for o in others) and all(
        any(k in o.get('words', []) for o in others) for k in content_keys(answer))


_SPELL_NORM = [('言', 'い'), ('思', 'おも'), ('予定', 'よてい')]


def _norm(text):
    for kanji, kana in _SPELL_NORM:
        text = text.replace(kanji, kana)
    return text


FIXED_NEGATIVES = ('なければなりません', 'なければいけません', 'なくてはなりません', 'なくてはいけません', 'てはいけません',
                   'ではいけません', 'かもしれません')
# Ungkapan sopan tetap yang tidak pernah diubah ke bentuk negatif/lampau mekanis (mis. ありがとうございませんでした).
FIXED_EXPRESSIONS = ('ありがとうございました', 'ありがとうございます', 'おはようございます',
                     'おめでとうございます', 'ごちそうさまでした')
I_ADJ_ENDINGS = ('くなかったです', 'かったです', 'くないです', 'いです')
NOUN_ENDINGS = ('じゃなかったです', 'じゃないです', 'でした', 'です')


def answer_variants(item, paw):
    """Varian jawaban L04: pola mirip yang sudah diajarkan dulu, lalu bentuk waktu atau sangkal. Kalimat tanya ですか/
    ますか, いいです, dan kalimat tanpa akhiran sopan tidak diberi varian waktu/sangkal."""
    jp = item['jp']
    tail = _TAIL.search(jp)
    body, ka, mark = jp[:tail.start()], tail.group(1) or '', tail.group(2) or ''
    out, seen = [], {_norm(jp)}

    def add(variant):
        if _norm(variant) not in seen:
            seen.add(_norm(variant))
            out.append(variant)

    for variant in pattern_variants(body, paw):
        add(variant + ka + mark)
    # Kalimat tanya tidak diberi varian waktu/sangkal: ませんか ajakan, bukan sangkal.
    if body.endswith('いいです') or ka:
        return out
    # Ungkapan sangkal tetap tidak punya bentuk positif (かえさなければなります, ふるかもしれます),
    # dan sapaan/ucapan sopan tetap tidak diberi varian mekanis (ありがとうございませんでした).
    if body.endswith(FIXED_NEGATIVES) or body.endswith(FIXED_EXPRESSIONS):
        return out
    # 〜いです bisa kata sifat い (たかいです) atau kata benda (がくせいです), jadi tidak diberi varian bentuk.
    if body.endswith('いです') and not body.endswith(('くないです', 'じゃないです')):
        return out
    matched = max((e for e, _, _ in VARIANT_ENDINGS if body.endswith(e)), key=len, default=None)
    for ending, other, since in VARIANT_ENDINGS:
        if paw < since or ending != matched:
            continue
        # くないです/かったです pasti kata sifat い; です/じゃないです/でした pasti kata benda atau sifat な.
        if ending.endswith('です') and (ending in I_ADJ_ENDINGS) != (other in I_ADJ_ENDINGS):
            continue
        variant = body[:-len(ending)] + other + ka + mark
        # Varian yang hanya beda kala hanya boleh kalau arti jawaban menandai kalanya.
        if not tense_only(item, {'jp': variant}):
            add(variant)
    return out


_TOKENS_CACHE = {}


def at_paw(line, number):
    """Kalimat Paw 2 (kana) yang dipakai lagi di Paw 3 ke atas ditulis ulang dengan ejaan Paw itu (Pedoman G45)."""
    from paw02 import PARTS
    parts = PARTS.get(line['jp'])
    if not parts or number < 3:
        return line
    jp = ''.join(display(KNOWN.get(key) or NAMES[key], number, KNOWN_SPELLINGS.get(key, [])) if key else literal
                 for key, literal in parts)
    if jp == line['jp']:
        return line
    KANA_OF.setdefault(jp, line['jp'])
    return {**line, 'jp': jp}


def old_spelling(line, number):
    """Kalimat Paw N3 lama yang masih menulis kana kata yang kanjinya sudah diajarkan (とうきょう sesudah 東京; G45)."""
    if not FIRST_N3_PAW <= number <= ACTIVE_MAX_PAW:
        return False
    for key in line['words']:
        word = KNOWN.get(key)
        if not word or word['jp'] not in line['jp']:
            continue
        spelling = display(word, number, KNOWN_SPELLINGS.get(key, []))
        if spelling != word['jp'] and spelling not in DEFAULT_READING and spelling not in line['jp']:
            return True
    return False


def shown(word, pool):
    """Ejaan kata di soal sesi Paw yang sedang disusun (Pedoman G45), sama dengan ejaannya di kalimat. Kanji berbacaan
    ganda (時 じ/とき) yang berdiri sendiri tetap kana, karena bacaannya baru pasti di dalam kalimat."""
    spelling = display(word, pool.current or 0, KNOWN_SPELLINGS.get(word['key'], []))
    return word['jp'] if spelling in DEFAULT_READING else spelling


def _ambiguous_shown(word, pool, spelling):
    """True bila ejaan kanji tunggal ini sudah dipakai kata lebih awal berbacaan berbeda (mis. 人 ひと vs にん)."""
    if spelling == word['jp']:
        return False
    born = pool.born_of(True, word['key'])
    return any(
        other is not None and other['jp'] != word['jp']
        and pool.born_of(True, key) < born and shown(other, pool) == spelling
        for key, (other, _) in pool.words.items()
    )


def tokens_of(line):
    cache_key = (line['jp'], tuple(line['words']))
    cached = _TOKENS_CACHE.get(cache_key)
    if cached is not None:
        return cached
    form_set = {form for k in line['words'] if k in KNOWN
                for form in [KNOWN[k]['jp'], *KNOWN[k].get('spellings', []), *KNOWN_SPELLINGS.get(k, [])]}
    # Satukan 三人 agar ubin 人 tidak berdiri sendiri lalu terbaca/berbunyi ひと alih-alih にん.
    if 'three' in line['words'] and 'nin' in line['words']:
        form_set.add('三人')
    forms = sorted(form_set, key=len, reverse=True)
    jp, out, buffer, index = line['jp'], [], '', 0
    while index < len(jp):
        form = next((f for f in forms if jp.startswith(f, index)), None)
        if form:
            if buffer:
                out.append(buffer)
                buffer = ''
            out.append(form)
            index += len(form)
        elif jp[index] in '、？' and (buffer or out):
            if buffer:
                buffer += jp[index]
            else:
                out[-1] += jp[index]
            index += 1
        else:
            buffer += jp[index]
            index += 1
    if buffer:
        out.append(buffer)
    _TOKENS_CACHE[cache_key] = out
    return out


_CLAUSE_MARKERS = frozenset({
    'だ', 'ない', 'じゃない', 'ではない', 'かけて', 'にかけて', 'たびに', 'ついでに', 'ことから', 'とは',
    'はじめて', 'いらい', 'きっかけ', 'もちろん', '前に', 'あとで', 'うちに', 'あいだ', 'ように', 'ことに',
    'ながら', 'ので', 'のに', 'ために', 'とおりに', 'くせに', 'わりに', 'かわりに', 'どころか', 'まみれで',
    'まみれの', 'ことなく', 'にもかかわらず', 'にかかわらず', 'につれて', 'したがって', 'ともなって', 'としても',
})
_NON_SPLIT_PARTICLES = frozenset({'の', 'や', 'と'})
_DIRECTION_PREFIX = frozenset({'右', '左', 'まっすぐ', 'みぎ', 'ひだり'})


def reorders(tokens, line=None):
    """Urutan lain yang sama benarnya: frasa berpartikel di antara topik dan predikat boleh bertukar tempat, hanya di
    dalam klausa terakhir. Kepingan tidak pernah dipindah melewati klausa bawahan (〜たあとで、/〜て、/〜かわりに、), dan
    frasa yang berintikan kata kerja atau kata sifat (termasuk ejaan kanjinya) tidak dipindah. Koordinator の/や/と dan
    rentang から〜まで tetap menyatu; semua topik bertanda は/も dikunci di depan."""
    cut = max((i for i, token in enumerate(tokens) if '、' in token), default=-1)
    prefix, tokens = list(tokens[:cut + 1]), list(tokens[cut + 1:])
    verbal = set()
    for k in (line or {}).get('words', []):
        entry = KNOWN.get(k)
        if entry and word_class(entry) in ('verb', 'form', 'adjective'):
            verbal.update([entry['jp'], *entry.get('spellings', []), *KNOWN_SPELLINGS.get(k, []),
                           *carrier_spellings(k, entry['jp'])])
    phrases, current = [], []
    for token in tokens:
        current.append(token)
        if token in PARTICLES and token not in _NON_SPLIT_PARTICLES:
            phrases.append(current)
            current = []
    # Gabungkan rentang terikat XからYまで menjadi satu frasa agar tidak terbalik (まで…から).
    merged = []
    for phrase in phrases:
        if merged and merged[-1][-1] == 'から' and phrase[-1] == 'まで':
            merged[-1] = [*merged[-1], *phrase]
        else:
            merged.append(phrase)
    phrases = merged
    last_topic = max((i for i, phrase in enumerate(phrases) if phrase[-1] in ('は', 'も')), default=-1)
    head = phrases[:last_topic + 1]
    phrases = phrases[last_topic + 1:]
    if len(phrases) < 2 or len(phrases) > 5:
        return []
    if any(t in verbal or t in _CLAUSE_MARKERS for phrase in phrases for t in phrase[:-1]):
        return []
    tail_text = ''.join(current)
    # Jangan tukar frasa lintas kutipan/anak kalimat (ように言われました) atau pelengkap tetap になる / 右に曲がる.
    if 'ように' in tail_text or 'ことに言' in tail_text or 'と言' in tail_text or 'と思' in tail_text:
        return []
    if phrases[-1][-1] == 'に' and (
        re.match(r'^(?:なり|なっ|なる|なら)', tail_text)
        or (len(phrases[-1]) == 2 and phrases[-1][0] in _DIRECTION_PREFIX
            and re.match(r'^(?:まが|曲)', tail_text))
    ):
        return []
    fixed = prefix + [t for phrase in head for t in phrase]
    out = []
    for order in itertools.permutations(phrases):
        if list(order) != phrases:
            out.append(fixed + [t for phrase in order for t in phrase] + current)
            if len(out) >= 6:
                break
    return out


def item_ids(exercise):
    keys = set(exercise.get('words', []))
    for line in exercise.get('lines', []) + [l for c in exercise.get('choices', []) if isinstance(c, list) for l in c]:
        keys.update(line.get('words', []))
        keys.update(k for k in (line.get('topic'), line.get('predicate')) if k)
    if exercise['kind'] == 'carrier':
        keys.update([exercise['target'], *exercise.get('choices', [])])
    if exercise['kind'] == 'write' and exercise.get('role'):
        keys.add(exercise['role'])
    return keys


def signature(exercise):
    kind = exercise['kind']
    if kind == 'drill':
        return exercise['sig']
    if kind == 'match':
        return ('L05', tuple(sorted(exercise['words'])))
    if kind == 'write':
        return ('L07', exercise.get('example') or exercise['key'])
    if kind == 'carrier':
        return ('carrier', exercise['target'])
    return (PLAYER[kind], '。'.join(line.get('jp') or str(line) for line in exercise['lines']))


def sentence(exercise):
    """Kalimat atau kata yang diuji soal, untuk batas pengulangan G16 di dalam satu sesi."""
    if exercise['kind'] == 'drill':
        sig = exercise['sig']
        return sig[2] if sig[1] == 'w' else sig[1]
    if 'said' in exercise:
        return exercise['said']
    if exercise['kind'] in ('match', 'carrier'):
        return None
    return signature(exercise)[1]


def fits(exercise, out, rest=()):
    """G16: kalimat yang sama paling banyak dua kali per sesi, dengan minimal tiga soal di antaranya. G19: satu L05 per sesi."""
    if exercise['kind'] == 'match':
        return not any(e['kind'] == 'match' for e in out)
    if any(sum(word in item_ids(e) for e in out) >= WORD_CAP for word in item_ids(exercise)):
        return False
    said = sentence(exercise)
    seen = [e for e in [*out, *rest] if sentence(e) == said]
    return len(seen) < 2 and all(sentence(e) != said for e in out[-3:])


class Builder:
    def __init__(self, paws):
        self.paws = paws
        self.used = set()
        self.local = set()
        self.paw_patterns = set()
        self.failed = set()
        self.earlier = {}
        self.practised, self.written, self.stood = {}, set(), {}

    def build(self):
        pool = Pool()
        for paw in self.paws:
            self.paw(paw, pool)
            pool.age(2)

    def paw(self, paw, pool):
        self.current = paw
        pool.current = int(paw['id'].split('-')[1])
        pool.bump()
        self.local = set()
        self.paw_patterns = set()
        for exercise in (e for step in paw['steps'] for e in step['exercises']):
            self.used.add(signature(exercise))
            self.local.add(signature(exercise))
        self.counter = 0
        self.failed = set()
        self.practised, self.written, self.stood = {}, set(), {}
        for step in paw['steps']:
            pool.age(1)
            self.step(paw, step, pool)
        for step in paw['steps']:
            for exercise in step['exercises']:
                exercise.pop('sig', None)
                exercise.pop('variant', None)
                exercise.pop('said', None)

    def step(self, paw, step, pool):
        key = step['key']
        toe = key not in SIZE
        known = set(pool.words)
        groups = split_cards(step['cards'], BASE[key], toe, bootstrap=(paw['id'] == 'paw-01' and key == 'one'))
        for card in step['cards']:
            card.pop('session', None)
        lines = lines_of(paw, step)
        authored = list(step['exercises'])
        if paw['id'] == 'paw-01':
            for exercise in authored:
                if exercise['kind'] in ('read', 'listen') and len(exercise['lines']) == 1:
                    exercise['said'] = paw01_line(paw, exercise['lines'][0])['jp']
                if exercise['kind'] == 'write' and exercise.get('role'):
                    pattern = 'deny' if exercise['target'] == 'deny' else 'identity'
                    exercise['said'] = paw01_line(paw, {'pattern': pattern, 'topic': 'self', 'predicate': exercise['role']})['jp']
        chunks = None
        most = max([sum(player_type(e) == player_type(o) for o in authored) for e in authored], default=0)
        if key in SIZE and (len(authored) > SIZE[key] + 2 or 2 * most - 1 > SIZE[key] + 2):
            # Paw berat: telapak atau ulangan yang kepanjangan dibagi jadi beberapa sesi seukuran target.
            parts = max(math.ceil(len(authored) / SIZE[key]), math.ceil((2 * most - 1) / SIZE[key]))
            ordered = sorted(authored, key=player_type)
            chunks = [ordered[n::parts] for n in range(parts)]
            groups = [groups[0]] + [[] for _ in range(parts - 1)]
        balanced = 1 <= (pool.current or 0) <= ACTIVE_MAX_PAW
        sessions = []
        session_pools = []
        for index, cards in enumerate(groups):
            for card in cards:
                for word in card.get('words', []):
                    pool.words[word] = (KNOWN.get(word) or next(w for w in paw['words'] if w['key'] == word), 0)
                if 'carrier' in card:
                    pool.words['kanji:' + card['carrier']] = (None, 0)
                if 'pattern' in card:
                    pool.patterns.add(card['pattern'])
                    self.paw_patterns.add(card['pattern'])
            extra = paw01_extra(paw, pool.words) if paw['id'] == 'paw-01' else []
            for line in lines + extra:
                if self.taught(line, pool, paw) and line['jp'] not in pool.lines:
                    pool.lines[line['jp']] = (line, 0)
            pool.bump()
            if balanced:
                session_pools.append(pool)
            last = index == len(groups) - 1
            if (last and toe and not chunks and len(groups) < MAX_TOE_SESSIONS
                    and (sum(e['kind'] == 'match' for e in authored) > 1
                         or (key in FINGERS and sum(e['kind'] == 'write' for e in authored) > MAX_WRITES))):
                # G19: pasangan atau soal tulis karangan yang masih menumpuk mendapat satu sesi latihan lagi tanpa kartu baru.
                groups.append([])
                last = False
            ready = chunks[index] if chunks else [e for e in authored if last or self.teachable(e, pool, paw)]
            if not chunks and not last:
                # G19: satu L05 per sesi; pasangan karangan lainnya menunggu sesi berikutnya.
                ready = [e for n, e in enumerate(ready) if e['kind'] != 'match'
                         or not any(o['kind'] == 'match' for o in ready[:n])]
            if key in FINGERS and not last:
                # G19: soal tulis karangan lebih dari dua menunggu sesi berikutnya jari ini.
                ready = [e for n, e in enumerate(ready) if e['kind'] != 'write'
                         or sum(o['kind'] == 'write' for o in ready[:n]) < MAX_WRITES]
            authored = [e for e in authored if e not in ready]
            role = session_role(key, index, len(groups))
            has_cards = bool(cards)
            can_defer = not last or (toe and not chunks and len(groups) < MAX_TOE_SESSIONS)
            warmup, follow, deferred = (self.intro_drills(cards, ready, pool, paw, step, can_defer=can_defer)
                                        if has_cards else ([], [], []))
            if deferred and last:
                groups.append([])
            if deferred:
                # G7 langkah 2: pasangan karangan menunggu sesi berikutnya supaya kata baru sesi ini bisa dilatih
                # lewat pasangan buatan (kata tanpa pengecoh yang layak dan belum punya kalimat).
                ready = [e for e in ready if e not in deferred]
                authored += deferred
            ready = ready + warmup + follow
            same = max([sum(player_type(e) == player_type(o) for o in ready) for e in ready], default=0)
            size = max(SIZE.get(key, TOE_SIZE), len(ready), 2 * same - 1)
            skip = ('L05',) if key in SIZE else ()
            want = 3 * (size - len(ready)) + 8
            # G19: sesi kedua dan seterusnya di jari 1 sampai 3 paling tidak sepertiganya menyusun atau mengetik;
            # jari 4 (praktik) mengikuti proporsi praktiknya sendiri.
            build = math.ceil(size / 3) if key in FINGERS and index > 0 else 0
            # Jika `old_d` tidak mungkin dipilih (len(ready) >= size), jangan buang waktu membuat pass 2.
            if balanced:
                old_cap = OLD_CAP[role]
                drills = self.fill('build', pool, 2 * build + 4, paw, step, ranks=(0, 1)) if build else []
                drills += self.fill(role, pool, want, paw, step, skip, ranks=(0, 1))
                drills += self.fill('anyBalanced', pool, want - len(drills), paw, step, skip, ranks=(0, 1))
                want_old = max(2 * old_cap + 8, 12)
                old_d = []
                if len(ready) < size:
                    old_d = self.fill('build', pool, 2 * build + 4, paw, step, ranks=(2,)) if build else []
                    old_d += self.fill(role, pool, want_old, paw, step, skip, ranks=(2,))
                    old_d += self.fill('anyBalanced', pool, want_old - len(old_d), paw, step, skip, ranks=(2,))
                    for d in old_d:
                        d['_old'] = True
                exercises = self.arrange(ready, drills + old_d, size, build,
                                         MAX_WRITES if key in FINGERS else None,
                                         has_cards=has_cards, old_cap=old_cap, min_size=MIN_SESSION)
                # Simpan salinan pool beserta cache-nya untuk top-up bila sesi menyusut sesudah similar_choices.
                snap = pool.copy()
                snap._cache = dict(pool._cache)
                session_pools[-1] = snap
            else:
                drills = self.fill('build', pool, 2 * build + 4, paw, step) if build else []
                drills += self.fill(role, pool, want, paw, step, skip)
                drills += self.fill('any', pool, want - len(drills), paw, step, skip)
                exercises = self.arrange(ready, drills, size, build, MAX_WRITES if key in FINGERS else None,
                                         has_cards=has_cards)
            sessions.append({'cards': cards, 'exercises': exercises})
        while len(sessions) > 1 and len(sessions[-1]['exercises']) < MIN_SESSION:
            merged_cards = sessions[-2]['cards'] + sessions[-1]['cards']
            merged_pats = sum('pattern' in c for c in merged_cards)
            if merged_pats > 1 or _card_item_count(merged_cards) > _group_cap(merged_cards):
                break
            if sum(e['kind'] == 'match' for e in sessions[-2]['exercises'] + sessions[-1]['exercises']) > 1:
                break
            tail = sessions.pop()
            if balanced:
                session_pools[-2] = session_pools.pop()
            sessions[-1]['cards'] += tail['cards']
            merged = sessions[-1]['exercises'] + tail['exercises']
            sessions[-1]['exercises'] = self.arrange([e for e in merged if e['kind'] != 'drill' and e in step['exercises']],
                                                     [e for e in merged if not (e['kind'] != 'drill' and e in step['exercises'])],
                                                     len(merged), has_cards=bool(sessions[-1]['cards']))
        flawed = self.similar_choices(step, pool)
        if flawed:
            # G44: soal tanpa pengecoh yang layak dibuang; sesinya jadi lebih pendek.
            step['exercises'] = [e for e in step['exercises'] if id(e) not in flawed]
            for index, session in enumerate(sessions):
                left = [e for e in session['exercises'] if id(e) not in flawed]
                if balanced:
                    dropped = [e for e in session['exercises'] if id(e) in flawed]
                    left = self.stand_ins(dropped, left, session['cards'], session_pools[index], paw, step)
                # Soal yang dibuang tidak boleh membuat dua L05 atau dua L06 berdampingan atau kalimat drill
                # berulang terlalu rapat (G19), jadi urutan sisanya disusun ulang seperlunya.
                left = reorder_safely(left, has_cards=bool(session['cards']), cards=session['cards'])
                session['exercises'] = left
        self.spread_matches(sessions, known)
        if key in FINGERS:
            self.spread_writes(sessions, known, paw)
            self.balance_build(sessions, known, paw if balanced else None)
        if balanced:
            self.top_up_sessions(sessions, session_pools, paw, step)
            self.practise_new(sessions, session_pools, paw, step)
        for session in sessions:
            # Soal yang tidak bisa dibuat (G44 poin 3) bisa membuat dua jenis soal sama berdampingan.
            session['exercises'] = reorder_safely(session['exercises'], has_cards=bool(session['cards']),
                                                   cards=session['cards'])
            for exercise in session['exercises']:
                exercise.pop('_warmup', None)
                exercise.pop('_cover', None)
                exercise.pop('_needed', None)
                exercise.pop('_old', None)
            step['exercises'] += [e for e in session['exercises'] if e not in step['exercises']]
            session['exercises'] = [e['key'] for e in session['exercises']]
        step['sessions'] = sessions

    def stand_ins(self, dropped, left, cards, pool, paw, step):
        """G7 langkah 2: soal baca dan dengar karangan yang dibuang G44 melatih pola baru Paw ini, jadi kalimatnya tetap
        dilatih lewat soal tanpa pengecoh kalimat: susun arti, isian pola, atau susun kalimat. Tanpa ini pola itu hanya
        punya soal tulis. Paling banyak `STAND_INS` per pola, supaya porsi jenis soal lain tetap di rentang Cetak Biru."""
        own = {card['pattern'] for st in paw['steps'] for card in st['cards'] if 'pattern' in card}
        turn = ['L06j', 'L09', 'L06']
        for exercise in dropped:
            for line in exercise.get('lines', []):
                known = pool.lines.get(line.get('jp'), (None,))[0]
                if not known or known.get('pattern') not in own or known['pattern'] not in pool.patterns:
                    continue
                if sum(sentence(e) == known['jp'] for e in left) >= 2 or self.stood.get(known['pattern'], 0) >= STAND_INS:
                    continue
                for kind in list(turn):
                    drill = self.drill(kind, known, False, pool, paw, step)
                    if not drill or drill['sig'] in self.local or drill['variant'] in self.used:
                        continue
                    trial = reorder_safely([*left, drill], has_cards=bool(cards), cards=cards)
                    if not _valid_order(trial, cards):
                        continue
                    self.used.add(drill['variant'])
                    self.local.add(drill['sig'])
                    self.counter += 1
                    drill['key'] = f"{step['key']}-{self.counter:02d}-{kind.lower()}"
                    left = trial
                    self.stood[known['pattern']] = self.stood.get(known['pattern'], 0) + 1
                    turn.append(turn.pop(turn.index(kind)))
                    break
        return left

    def practise_new(self, sessions, session_pools, paw, step):
        """G7: soal tulis pertama pola baru butuh `PRACTICE` soal lain yang melatih pola itu sebelumnya, di sesi yang sama
        atau sebelumnya. Kalau belum ada, sesinya ditambah susun arti, isian, atau susun kalimat pola itu; urutannya
        ditata `pola_dulu.py`."""
        own = {card['pattern'] for st in paw['steps'] for card in st['cards'] if 'pattern' in card}

        def count(exercises, pattern):
            return sum(pattern in trained(e) for e in exercises if e['kind'] != 'write')

        for index, session in enumerate(sessions):
            exs, cards = session['exercises'], session['cards']
            fresh = {e['target'] for e in exs if e['kind'] == 'write' and e['target'] in own} - self.written
            for pattern in sorted(fresh):
                lines = [line for line, _ in session_pools[index].lines.values()
                         if line and line.get('pattern') == pattern]
                for kind, line in itertools.product(('L06j', 'L09', 'L06'), lines):
                    if self.practised.get(pattern, 0) + count(exs, pattern) >= PRACTICE:
                        break
                    drill = self.drill(kind, line, False, session_pools[index], paw, step)
                    if not drill or drill['sig'] in self.local or drill['variant'] in self.used:
                        continue
                    trial = reorder_safely([*exs, drill], has_cards=bool(cards), cards=cards)
                    if len(trial) > 18 or not _valid_order(trial, cards):
                        continue
                    self.used.add(drill['variant'])
                    self.local.add(drill['sig'])
                    self.counter += 1
                    drill['key'] = f"{step['key']}-{self.counter:02d}-{kind.lower()}"
                    exs[:] = trial
            self.written |= fresh
            for pattern in own:
                self.practised[pattern] = self.practised.get(pattern, 0) + count(exs, pattern)

    def similar_choices(self, step, pool):
        """G44: pengecoh soal baca dan dengar karangan yang tidak mirip jawabannya diganti kalimat lain yang sudah
        diajarkan di jendela 6 Paw dan mirip jawabannya (pola sama dulu). Kalau tidak ada, pilihan itu dibuang selama
        masih ada dua pilihan."""
        lines = [line for key, (line, _) in pool.lines.items() if line and pool.fresh(False, key)]

        def resolved(line):
            # Kalimat ulangan tanpa label pola tetap dinilai dengan pola asalnya.
            known = pool.lines.get(line['jp'], (None,))[0]
            return known if known and not line.get('pattern') else line

        flawed = set()
        own = {card['pattern'] for st in self.current['steps'] for card in st['cards'] if 'pattern' in card}
        for exercise in step['exercises']:
            if exercise['kind'] not in ('read', 'listen') or len(exercise.get('choices', [])) < 2:
                continue
            if not all('jp' in line for choice in exercise['choices'] for line in choice):
                continue
            answer = exercise['choices'][0]
            used = {line['jp'] for choice in exercise['choices'] for line in choice}
            # Kalimat pengecoh karangan ini sendiri (はい、いいですよ) juga boleh dipakai ulang.
            known_jp = {line['jp'] for line in lines}
            candidates_all = lines + [line for choice in exercise['choices'][1:] for line in choice
                                      if line['jp'] not in known_jp and line.get('meaning')]
            meanings = {sense(line['meaning']['id']) for line in answer}
            meanings_en = {sense(line['meaning']['en']) for line in answer}

            def clash(line):
                # Arti Indonesia atau Inggris yang sama dengan kalimat jawaban membuat pilihan kembar.
                return sense(line['meaning']['id']) in meanings or sense(line['meaning']['en']) in meanings_en
            kept = [answer]
            for choice in exercise['choices'][1:]:
                # Pilihan dialog cukup mirip di salah satu kalimatnya.
                if any(similar_lines(resolved(answer[i]), resolved(line))
                       for i, line in enumerate(choice) if i < len(answer)):
                    kept.append(choice)
                    continue
                fixed = []
                for index, line in enumerate(choice):
                    target = answer[index] if index < len(answer) else answer[-1]
                    if similar_lines(resolved(target), resolved(line)):
                        fixed.append(line)
                        continue
                    pick = next((other for other in sorted(candidates_all, key=lambda o: o.get('pattern') != target.get('pattern'))
                                 if other['jp'] not in used and not clash(other)
                                 and similar_lines(target, other)), None)
                    if not pick:
                        fixed = None
                        break
                    used.add(pick['jp'])
                    # Label pola Paw lain dilepas, seperti kalimat pola lama di soal karangan.
                    fixed.append(pick if pick.get('pattern') in own else {**pick, 'pattern': None})
                if fixed:
                    kept.append(fixed)
            def tidy(choices):
                # G46: pilihan sebentuk, terjemahannya rapi, dan panjangnya seimbang.
                return rapi.exercise_ok({**exercise, 'choices': choices, 'answer': 0})

            if len(kept) >= 2 and (not fair_choices(kept) or not tidy(kept)):
                # G44 poin 3: pengecoh diganti dua kalimat berpokok sama yang memuat kata isi jawaban. G46: pilihan
                # yang timpang juga disusun ulang dengan cara yang sama.
                def label(line):
                    return line if line.get('pattern') in own else {**line, 'pattern': None}

                def swap_for(target, taken, shortest=False):
                    # Pola sama dulu lalu terjemahan yang lebih pendek, atau terpendek saja. 'near': panjang
                    # terjemahan paling dekat dengan kalimat yang diganti (G46).
                    def rank(o):
                        size = len(o['meaning']['id'])
                        if shortest == 'near':
                            return (o.get('pattern') != target.get('pattern'), abs(size - len(target['meaning']['id'])))
                        return (False if shortest else o.get('pattern') != target.get('pattern'), size)
                    order = sorted(candidates_all, key=rank)
                    return next((o for o in order
                                 if o['jp'] not in taken and not clash(o)
                                 and similar_lines(target, o) and not tense_only(target, o)), None)

                if len(answer) == 1:
                    candidates = [o for o in sorted(candidates_all, key=lambda o: o.get('pattern') != answer[0].get('pattern'))
                                  if o['jp'] != answer[0]['jp'] and not clash(o)
                                  and similar_lines(answer[0], o)]
                    pair = fair_pair(answer[0], candidates, lambda two: tidy([answer, *[[p] for p in two]]))
                    kept = [answer, *[[label(p)] for p in pair]] if pair else []
                else:
                    # Dialog: tiap pengecoh mempertahankan satu kalimat jawaban dan mengganti kalimat lain dengan
                    # kalimat mirip yang sudah diajarkan, jadi kata isi jawaban ada di pengecoh dan bedanya harus
                    # didengar.
                    # Pilihan dialog tampil sebagai terjemahan semua kalimatnya, jadi panjang totalnya dibatasi supaya
                    # layar tetap muat tanpa gulir di 375 x 660. Kalau kalimat berpola sama terlalu panjang, dicoba
                    # kalimat mirip yang terpendek.
                    def width(choices, lang):
                        return sum(len(' / '.join(l['meaning'][lang] for l in c)) for c in choices)

                    # Soal baca juga menampilkan dialog Jepangnya, jadi pilihannya tidak boleh lebih panjang dari
                    # pilihan karangan; soal dengar boleh 10% di atasnya atau sampai 340 karakter.
                    def allowed(lang):
                        original = width(exercise['choices'], lang)
                        return original if exercise['kind'] == 'read' else max(1.1 * original, 340)

                    def rebuild(shortest):
                        # Pengganti tiap kalimat (paling banyak tiga). Dua pengecoh boleh mengganti kalimat berbeda
                        # (didahulukan) atau kalimat yang sama dengan dua pengganti berbeda, misalnya kalimat berpola
                        # saat kalimat lainnya tidak punya padanan yang mirip.
                        taken = {line['jp'] for line in answer}
                        options = []
                        for index in range(len(answer)):
                            used_here = set(taken)
                            for _ in range(3):
                                pick = swap_for(answer[index], used_here, shortest)
                                if not pick:
                                    break
                                used_here.add(pick['jp'])
                                options.append((index, pick))
                        pairs = [(a, b) for n, a in enumerate(options) for b in options[n + 1:]
                                 if a[1]['jp'] != b[1]['jp']]
                        pairs.sort(key=lambda pair: pair[0][0] == pair[1][0])
                        for pair in pairs:
                            built = [answer] + [[label(pick) if i == index else line for i, line in enumerate(answer)]
                                                for index, pick in pair]
                            if fair_choices(built) and tidy(built) and all(
                                    width(built, lang) <= allowed(lang) for lang in ('id', 'en')):
                                return built
                        return []

                    kept = rebuild(False) or rebuild(True) or rebuild('near')
            if len(kept) >= 2:
                exercise['choices'] = kept
            else:
                flawed.add(id(exercise))
        return flawed

    def spread_matches(self, sessions, known):
        """G19: pasangan karangan yang menumpuk di satu sesi pindah ke sesi lain jari ini yang belum punya L05."""
        taught = []
        for session in sessions:
            known = known | {w for card in session['cards'] for w in card.get('words', [])}
            taught.append(known)
        for index, session in enumerate(sessions):
            matches = [e for e in session['exercises'] if e['kind'] == 'match']
            moved = False
            for extra in [e for e in matches if 'sig' not in e][1 if all('sig' not in e for e in matches) else 0:]:
                # Sesi lain tanpa L05, atau yang L05-nya buatan generator (diganti pasangan karangan ini).
                def room(t):
                    there = [e for e in sessions[t]['exercises'] if e['kind'] == 'match']
                    return not there or len(there) == 1 and 'sig' in there[0] and not there[0].get('_needed')
                target = next((t for t in range(len(sessions)) if t != index
                               and set(extra['words']) <= taught[t] and room(t)), None)
                if target is None:
                    continue
                session['exercises'].remove(extra)
                there = sessions[target]['exercises']
                made = next((n for n, e in enumerate(there) if e['kind'] == 'match'), None)
                if made is None:
                    there.insert(len(there) // 2, extra)
                else:
                    self.used.discard(there[made]['sig'])
                    there[made] = extra
                moved = True
            if moved:
                own = session['exercises']
                build = sum(player_type(e) in BUILD for e in own)
                session['exercises'] = self.arrange(
                    [e for e in own if e['kind'] != 'drill'],
                    [e for e in own if e['kind'] == 'drill'],
                    len(own),
                    build,
                    has_cards=bool(session['cards']),
                )

    def spread_writes(self, sessions, known, paw):
        """G19: soal tulis karangan (L07) di jari 1 sampai 3 paling banyak dua per sesi."""
        own = {card['pattern'] for st in paw['steps'] for card in st['cards'] if 'pattern' in card}
        waiting = (self.waiting_patterns(sessions, paw) if int(paw['id'].split('-')[1]) <= ACTIVE_MAX_PAW
                   else [frozenset()] * len(sessions))
        taught, pats, seen_pats = [], [], set()
        for session in sessions:
            known = known | {w for card in session['cards'] for w in card.get('words', [])}
            seen_pats = seen_pats | {card['pattern'] for card in session['cards'] if 'pattern' in card}
            taught.append(known)
            pats.append(seen_pats)
        for index, session in enumerate(sessions):
            writes = [e for e in session['exercises'] if e['kind'] == 'write']
            while len(writes) > MAX_WRITES:
                extra = writes.pop()
                need_words = item_ids(extra)
                target_pat = extra.get('target')
                dest = next(
                    (
                        t for t in reversed(range(len(sessions)))
                        if t != index
                        and sum(e['kind'] == 'write' for e in sessions[t]['exercises']) < MAX_WRITES
                        and need_words <= taught[t]
                        and (target_pat not in own or target_pat in pats[t])
                    ),
                    None,
                )
                if dest is None:
                    break
                session['exercises'].remove(extra)
                sessions[dest]['exercises'].append(extra)
                swap = next(
                    (
                        e for e in reversed(sessions[dest]['exercises'][:-1])
                        if e['kind'] == 'drill' and e.get('_warmup') is None and e.get('_cover') is None
                        and not e.get('_needed') and player_type(e) != 'L07' and player_type(e) != 'L05'
                        and item_ids(e) <= taught[index]
                        and not trained(e) & waiting[index]
                    ),
                    None,
                )
                if swap is not None:
                    sessions[dest]['exercises'].remove(swap)
                    session['exercises'].append(swap)

    def waiting_patterns(self, sessions, paw):
        """Pola baru Paw ini yang kartunya belum tampil sampai akhir tiap sesi; soalnya tidak boleh pindah ke sesi itu."""
        def shown(cards):
            return {card['pattern'] for card in cards if 'pattern' in card}
        here = shown([card for session in sessions for card in session['cards']])
        own = {p for step in paw['steps'] for p in shown(step['cards'])}
        waiting, out = own - (self.paw_patterns - here), []
        for session in sessions:
            waiting = waiting - shown(session['cards'])
            out.append(waiting)
        return out

    def balance_build(self, sessions, known, paw=None):
        """G19: pastikan sesi ke-2 dan seterusnya di jari 1 sampai 3 minimal sepertiga L06/L07."""
        waiting = self.waiting_patterns(sessions, paw) if paw else [frozenset()] * len(sessions)
        taught = []
        seen = set(known)
        for session in sessions:
            seen = seen | {w for card in session['cards'] for w in card.get('words', [])}
            taught.append(seen)
        for index in range(1, len(sessions)):
            exs = sessions[index]['exercises']
            while len(exs) < 18 and 3 * sum(player_type(e) in BUILD for e in exs) < len(exs):
                moved = None
                for donor_idx in range(len(sessions)):
                    if donor_idx == index:
                        continue
                    donor = sessions[donor_idx]['exercises']
                    if len(donor) <= 4:
                        continue
                    d_build = sum(player_type(e) in BUILD for e in donor)
                    if donor_idx > 0 and 3 * (d_build - 1) < len(donor) - 1:
                        continue
                    cand = next(
                        (
                            e for e in reversed(donor)
                            if e['kind'] == 'drill' and player_type(e) == 'L06'
                            and e.get('_warmup') is None and e.get('_cover') is None
                            and not e.get('_needed') and item_ids(e) <= taught[index]
                            and not trained(e) & waiting[index]
                        ),
                        None,
                    )
                    if cand is None and donor_idx == 0 and sum(e['kind'] == 'write' for e in exs) < MAX_WRITES:
                        cand = next((e for e in reversed(donor) if e['kind'] == 'write'
                                     and not trained(e) & waiting[index]), None)
                    if cand is not None:
                        donor.remove(cand)
                        exs.append(cand)
                        swap = next(
                            (
                                e for e in reversed(exs[:-1])
                                if e['kind'] == 'drill' and player_type(e) in ('L02', 'L03', 'L04')
                                and e.get('_warmup') is None and e.get('_cover') is None
                                and not e.get('_needed') and item_ids(e) <= taught[donor_idx]
                                and not trained(e) & waiting[donor_idx]
                            ),
                            None,
                        )
                        if swap is not None and (donor_idx == 0 or 3 * (d_build - 1) >= len(donor)):
                            exs.remove(swap)
                            donor.append(swap)
                        moved = cand
                        break
                if moved is None:
                    break

    def make_word_drill(self, word_key, kinds, pool, paw, step):
        entry = pool.words.get(word_key)
        if not entry or entry[0] is None:
            return None
        item = entry[0]
        for kind in kinds:
            base = kind.replace('w', '')
            quick = (base, 'w', item['jp'])
            if quick in self.local or quick in self.failed:
                continue
            for shift in range(3):
                drill = self.drill(base, item, True, pool, paw, step, shift)
                if not drill or drill['sig'] in self.local:
                    break
                if drill['variant'] in self.used:
                    continue
                self.used.add(drill['variant'])
                self.local.add(drill['sig'])
                self.counter += 1
                drill['key'] = f"{step['key']}-{self.counter:02d}-{base.lower()}"
                return drill
            if base.startswith('L02') and not has_slow_clip(item['jp']):
                self.failed.add(quick)
        return None

    def make_line_drill_for_word(self, word_key, kinds, pool, paw, step):
        lines = sorted(
            ((k, line) for k, (line, _age) in pool.lines.items()
             if line is not None and word_key in line.get('words', []) and pool.fresh(False, k)),
            key=lambda entry: -pool.born_of(False, entry[0]),
        )
        for kind in kinds:
            shifts = 1 if kind in ('L09', 'L07') else (6 if kind == 'L06' else 3)
            for _k, line in lines:
                quick = (kind, line['jp'])
                if quick in self.local or quick in self.failed:
                    continue
                for shift in range(shifts):
                    drill = self.drill(kind, line, False, pool, paw, step, shift)
                    if not drill or drill['sig'] in self.local:
                        break
                    if drill['variant'] in self.used:
                        continue
                    self.used.add(drill['variant'])
                    self.local.add(drill['sig'])
                    self.counter += 1
                    drill['key'] = f"{step['key']}-{self.counter:02d}-{kind.lower()}"
                    return drill
        return None

    def intro_drills(self, cards, ready, pool, paw, step, can_defer=False):
        """Jamin tiap kata baru di session.cards dapat minimal 1 soal pengenalan kata langsung setelah kartunya
        + minimal 1 soal tambahan (kalimat atau kata lain) di sesi yang sama."""
        fresh_words = []
        for card in cards:
            for w in card.get('words', []):
                if w in pool.words and pool.words[w][0] is not None and w not in fresh_words:
                    fresh_words.append(w)
        warmup, follow = [], []
        for wi, w in enumerate(fresh_words):
            pref = ('L03w', 'L02w', 'L04w') if wi % 2 == 0 else ('L02w', 'L03w', 'L04w')
            d1 = self.make_word_drill(w, pref, pool, paw, step)
            if d1 is None:
                d1 = self.make_line_drill_for_word(w, ('L03', 'L02', 'L04'), pool, paw, step)
            if d1 is not None:
                d1['_warmup'] = (wi // 2, wi)
                warmup.append(d1)
            # Hitungan latihan mengikuti pemutar: soal tulis karangan tidak dihitung (G7 langkah 2), dan soal baca
            # atau dengar karangan juga tidak, karena bisa dibuang G44 kalau pengecohnya tidak layak.
            uses = sum(w in practice_ids(e) for e in ready + warmup if _sure(e))
            if uses < 2:
                d2 = self.make_line_drill_for_word(w, ('L03', 'L02', 'L04', 'L06'), pool, paw, step)
                if d2 is None:
                    alt = tuple(k for k in ('L04w', 'L02w', 'L03w') if d1 is None or k.replace('w', '') != d1.get('type'))
                    d2 = self.make_word_drill(w, alt, pool, paw, step)
                if d2 is not None:
                    d2['_cover'] = w
                    follow.append(d2)
        deferred = []
        if step['key'] not in SIZE:
            missing = [w for w in fresh_words if not any(w in practice_ids(e) for e in ready + warmup + follow if _sure(e))]
            matches = [e for e in ready if e['kind'] == 'match']
            must = missing
            if missing and matches and not can_defer:
                # Sesi terakhir jari: gabungkan kata baru yang belum terlatih ke soal pasangan karangan
                # yang sudah ada (bila aman G20) agar tidak menumpuk 2 L05 dalam satu sesi.
                target_m = matches[0]
                used_m = {pool.words[k][0]['meaning']['id'] for k in target_m['words']
                          if k in pool.words and pool.words[k][0]}
                used_s = {hira_of(pool.words[k][0]['jp']) for k in target_m['words']
                          if k in pool.words and pool.words[k][0]}
                still = []
                for w in missing:
                    ent = pool.words.get(w)
                    if ent and ent[0]:
                        mid, snd = ent[0]['meaning']['id'], hira_of(ent[0]['jp'])
                        if (w not in target_m['words'] and mid not in used_m and snd not in used_s
                                and not any(pool.near(ent[0], pool.words[k][0]) for k in target_m['words']
                                            if k in pool.words and pool.words[k][0])):
                            target_m['words'] = [*target_m['words'], w]
                            used_m.add(mid)
                            used_s.add(snd)
                            continue
                    still.append(w)
                missing = still
                must = missing
            if missing and matches and can_defer:
                # Kata yang hanya dilatih pasangan karangan ikut masuk pasangan buatan yang menggantikannya.
                others = [e for e in ready + warmup + follow if e['kind'] != 'match' and _sure(e)]
                must = missing + [w for w in fresh_words if w not in missing
                                  and not any(w in practice_ids(e) for e in others)]
            if missing and (not matches or can_defer):
                m = self.make_match_for_words(must, pool, step, every=bool(matches))
                if m is not None:
                    m['_warmup'] = (len(fresh_words) // 2, len(fresh_words))
                    m['_needed'] = True
                    warmup.append(m)
                    deferred = matches
                elif matches:
                    # Cadangan bila make_match_for_words gagal (mis. sig sudah dipakai): gabung ke matches[0].
                    target_m = matches[0]
                    others = [e for e in ready + warmup + follow if e['kind'] != 'match' and _sure(e)]

                    def rivals(word):
                        entry = pool.words.get(word)
                        return [k for k in target_m['words'] if entry and entry[0] and k in pool.words
                                and pool.words[k][0] and pool.near(entry[0], pool.words[k][0])]
                    for w in missing:
                        if w not in target_m['words']:
                            # Kata yang artinya hampir sama keluar dari pasangan kalau sudah dilatih soal lain.
                            clash = rivals(w)
                            if clash and all(any(k in practice_ids(e) for e in others) for k in clash):
                                target_m['words'] = [k for k in target_m['words'] if k not in clash]
                            target_m['words'] = [*target_m['words'], w]
            # G7: bila sesi ini punya kartu pola, pastikan ada minimal 1 soal bukan warmup-kata dan bukan produksi
            # agar soal tepat sesudah kartu pola (slot pertama `not _warmup_word_question`) tidak terpaksa L06/L07/L09.
            pat_cards = [c for c in cards if 'pattern' in c]
            if pat_cards:
                intro_set = {w for c in cards for w in (c['words'] if 'words' in c else
                                                        ['kanji:' + c['carrier']] if 'carrier' in c else [])}
                def _is_pat_landing(e):
                    return not _warmup_word_question(e, intro_set) and player_type(e) not in PRODUCTION
                if not any(_sure(e) and _is_pat_landing(e) for e in ready + warmup + follow):
                    pat_words = [w for c in pat_cards for ex in c.get('examples', []) for w in ex.get('words', [])]
                    recent_words = sorted(
                        (k for k, (w, _) in pool.words.items() if w is not None and k not in intro_set and pool.fresh(True, k)),
                        key=lambda k: -pool.born_of(True, k),
                    )
                    # Utamakan kalimat dari kata contoh pola yang bukan kata baru sesi ini, lalu kalimat segar lain, lalu kata segar.
                    cand_words = list(dict.fromkeys([w for w in pat_words if w not in intro_set] + recent_words[:12]))
                    sd = None
                    for pw in cand_words:
                        cand = self.make_line_drill_for_word(pw, ('L04', 'L02', 'L03'), pool, paw, step)
                        if cand is not None and _is_pat_landing(cand):
                            sd = cand
                            break
                    if sd is None:
                        for pw in recent_words[:12]:
                            cand = self.make_word_drill(pw, ('L04w', 'L02w', 'L03w'), pool, paw, step)
                            if cand is not None and _is_pat_landing(cand):
                                sd = cand
                                break
                    if sd is not None:
                        sd['_warmup'] = (len(fresh_words) // 2 + 1, 0)
                        warmup.append(sd)
        return warmup, follow, deferred

    def make_match_for_words(self, must_words, pool, step, every=False):
        """Buat satu soal pasangan (L05) yang pasti menyertakan kata baru yang belum punya pengecoh sekelas. Kalau
        susunan kata yang sama sudah pernah dipakai, kata pengisinya digeser."""
        fillers = sorted(
            (k for k, (w, _age) in pool.words.items() if w is not None and k not in must_words and pool.fresh(True, k)),
            key=lambda k: -pool.born_of(True, k),
        )
        for skip in range(max(1, len(fillers) - 1)):
            chosen = []
            meanings, sounds = set(), set()
            for k in list(must_words) + fillers[skip:]:
                entry = pool.words.get(k)
                if not entry or entry[0] is None:
                    continue
                w = entry[0]
                mid, snd = w['meaning']['id'], hira_of(w['jp'])
                if mid in meanings or snd in sounds or any(pool.near(w, pool.words[c][0]) for c in chosen):
                    continue
                meanings.add(mid)
                sounds.add(snd)
                chosen.append(k)
                if len(chosen) >= 4:
                    break
            if len(chosen) < 3 or not any(w in chosen for w in must_words):
                return None
            if every and not all(w in chosen for w in must_words):
                return None
            sig = ('L05', tuple(sorted(chosen)))
            if sig in self.used:
                continue
            self.used.add(sig)
            self.counter += 1
            return {'key': f"{step['key']}-{self.counter:02d}-l05", 'kind': 'match', 'words': chosen, 'sig': sig}
        return None

    def top_up_sessions(self, sessions, session_pools, paw, step):
        """Tambal sesi yang menyusut di bawah MIN_SESSION atau kurang porsi L06/L07 (G19) sesudah
        `similar_choices` dan `balance_build`, mengutamakan drill Paw ini lalu materi Paw lama."""
        key = step['key']
        in_fingers = key in FINGERS

        def release(drill):
            self.used.discard(drill.get('variant'))
            self.local.discard(drill.get('sig'))
            if drill['kind'] == 'match':
                self.used.discard(drill.get('sig'))

        for index, session in enumerate(sessions):
            exs = session['exercises']
            cards = session['cards']
            has_cards = bool(cards)
            need_build = in_fingers and index > 0
            sp = session_pools[index]
            role = session_role(key, index, len(sessions))
            has_pat = any('pattern' in c for c in cards)
            intro_set = {w for c in cards for w in (c['words'] if 'words' in c else
                                                    ['kanji:' + c['carrier']] if 'carrier' in c else [])}
            while len(exs) < 18:
                built = sum(player_type(e) in BUILD for e in exs)
                short_size = len(exs) < MIN_SESSION
                short_build = need_build and 3 * built < len(exs)
                need_g7 = has_cards and not g7_ok(cards, exs)
                if not short_size and not short_build and not need_g7:
                    break
                want_build = short_build or (need_build and 3 * built < len(exs) + 1)
                has_match = any(e['kind'] == 'match' for e in exs)
                skip = ('L05',) if (key in SIZE or has_match) else ()
                if need_g7:
                    plan = (('recognize', (0, 1)), ('anyBalanced', (0, 1)), ('any', (0, 1)),
                            ('recognize', (2,)), ('anyBalanced', (2,)), ('any', (2,)))
                elif short_build and not short_size:
                    plan = (('build', (0, 1)), ('build', (2,)))
                elif short_build:
                    plan = (('build', (0, 1)), ('build', (2,)), (role, (0, 1)), ('anyBalanced', (0, 1)),
                            ('any', (0, 1)), (role, (2,)), ('anyBalanced', (2,)), ('any', (2,)))
                elif want_build:
                    plan = (('build', (0, 1)), (role, (0, 1)), ('anyBalanced', (0, 1)), ('any', (0, 1)),
                            ('build', (2,)), (role, (2,)), ('anyBalanced', (2,)), ('any', (2,)))
                else:
                    plan = ((role, (0, 1)), ('anyBalanced', (0, 1)), ('any', (0, 1)),
                            (role, (2,)), ('anyBalanced', (2,)), ('any', (2,)))
                writes_now = sum(player_type(e) == 'L07' for e in exs)
                word_counts = {}
                for e in exs:
                    for w in item_ids(e):
                        word_counts[w] = word_counts.get(w, 0) + 1
                picked = None
                for strict_cap in (True, False):
                    if picked is not None:
                        break
                    for p_role, p_ranks in plan:
                        cands = self.fill(p_role, sp, 10, paw, step, skip, ranks=p_ranks)
                        for ci, cand in enumerate(cands):
                            ct = player_type(cand)
                            if in_fingers and ct == 'L07' and writes_now >= MAX_WRITES:
                                release(cand)
                                continue
                            if cand['kind'] == 'match' and has_match:
                                release(cand)
                                continue
                            if need_g7 and (ct in PRODUCTION
                                            or (has_pat and _warmup_word_question(cand, intro_set))):
                                release(cand)
                                continue
                            if strict_cap and any(word_counts.get(w, 0) >= WORD_CAP for w in item_ids(cand)):
                                release(cand)
                                continue
                            trial = reorder_safely(exs + [cand], has_cards=has_cards, cards=cards)
                            if _valid_order(trial, cards) and not (
                                    has_cards and exercise_stage(trial[0]) == 2
                                    and any(exercise_stage(o) < 2 for o in trial)):
                                picked = (cand, trial)
                                for rest_c in cands[ci + 1:]:
                                    release(rest_c)
                                break
                            release(cand)
                        if picked is not None:
                            break
                if picked is None:
                    break
                exs[:] = picked[1]
            if need_build:
                fresh = {w for c in cards for w in c.get('words', [])}
                while len(exs) > 4 and 3 * sum(player_type(e) in BUILD for e in exs) < len(exs):
                    practiced = {}
                    for e in exs:
                        for w in practice_ids(e):
                            practiced[w] = practiced.get(w, 0) + 1
                    order = sorted(
                        range(len(exs)),
                        key=lambda i: (0 if exs[i].get('_old') else 1, -i),
                    )
                    dropped = None
                    for i in order:
                        cand = exs[i]
                        if (cand['kind'] != 'drill' or player_type(cand) in BUILD
                                or cand.get('_warmup') is not None or cand.get('_cover') is not None
                                or cand.get('_needed')):
                            continue
                        if any(practiced.get(w) == 1 for w in practice_ids(cand) if w in fresh):
                            continue
                        trial = reorder_safely(exs[:i] + exs[i + 1:], has_cards=has_cards, cards=cards)
                        if _valid_order(trial, cards):
                            dropped = (cand, trial)
                            break
                    if dropped is None:
                        break
                    release(dropped[0])
                    exs[:] = dropped[1]

    def arrange(self, authored, drills, size, build=0, writes=None, has_cards=False, old_cap=None,
                min_size=MIN_SESSION):
        """Urutkan soal sesi: jenis soal tidak sama dua kali berturut-turut, G7 bertahap setelah kartu baru,
        dan jenis yang jarang didahulukan."""
        out, rest, extra = [], list(authored), list(drills)
        ids_cache = {id(e): item_ids(e) for e in rest + extra}
        sent_cache = {id(e): sentence(e) for e in rest + extra}
        type_cache = {id(e): player_type(e) for e in rest + extra}
        stage_cache = {id(e): exercise_stage(e) for e in rest + extra}
        old_cache = {id(e): bool(e.get('_old')) for e in rest + extra}
        word_counts = {}
        out_sent_counts = {}
        rest_sent_counts = {}
        for e in rest:
            s = sent_cache[id(e)]
            rest_sent_counts[s] = rest_sent_counts.get(s, 0) + 1
        has_match_out = False
        used_counts = {}
        left_counts = {}
        for e in rest:
            t = type_cache[id(e)]
            left_counts[t] = left_counts.get(t, 0) + 1
        build_out = 0
        rest_build = sum(type_cache[id(e)] in BUILD for e in rest)
        old_used = 0
        rest_ids = {id(e) for e in rest}
        opening_limit = min(4, max(2, size // 3)) if has_cards else 0
        while rest or (len(out) < size and extra):
            prev = [type_cache[id(e)] for e in out[-2:]]
            near = {sent_cache[id(e)] for e in out[-3:]}
            near_non_none = near - {None}
            fit_extra = []
            if len(out) < size:
                for e in extra:
                    if e['kind'] == 'match':
                        if not has_match_out:
                            fit_extra.append(e)
                        continue
                    eids = ids_cache[id(e)]
                    if any(word_counts.get(w, 0) >= WORD_CAP for w in eids):
                        continue
                    if (writes is not None and type_cache[id(e)] == 'L07'
                            and used_counts.get('L07', 0) + left_counts.get('L07', 0) >= writes):
                        continue
                    said = sent_cache[id(e)]
                    if out_sent_counts.get(said, 0) + rest_sent_counts.get(said, 0) < 2 and said not in near:
                        fit_extra.append(e)
            if old_cap is not None and old_used >= old_cap:
                fit_new = [e for e in fit_extra if not old_cache[id(e)]]
                fit_old = [e for e in fit_extra if old_cache[id(e)]]
                pool = rest + fit_new
                options = [e for e in pool if not prev or type_cache[id(e)] != prev[-1]]
                if not options and fit_old:
                    non_adj_old = [e for e in fit_old if not prev or type_cache[id(e)] != prev[-1]]
                    need_size = len(out) + len(rest) < min_size
                    need_g19 = build > 0 and 3 * (build_out + rest_build) < len(out) + len(rest)
                    if rest or need_size:
                        options = non_adj_old
                    elif need_g19:
                        old_builds = [e for e in non_adj_old if type_cache[id(e)] in BUILD]
                        if old_builds:
                            options = old_builds
                        elif any(type_cache[id(e)] in BUILD for e in fit_old):
                            options = non_adj_old
            else:
                pool = rest + fit_extra if len(out) < size else rest
                options = [e for e in pool if not prev or type_cache[id(e)] != prev[-1]]
            if not options:
                if not rest:
                    break
                options = rest[:1]
            # Soal karangan yang jenisnya menumpuk didahulukan, supaya tidak tersisa berderet di akhir sesi.
            if old_cap is not None:
                new_fit_count = sum(not old_cache[id(e)] for e in fit_extra)
                est_total = min(size, max(min_size, len(out) + len(rest) + new_fit_count + max(0, old_cap - old_used)))
                rem = est_total - len(out)
                build_target = math.ceil(est_total / 3) if build else 0
            else:
                rem = size - len(out)
                build_target = build
            urgent = {kind for kind, cnt in left_counts.items() if cnt > 0 and 2 * cnt + 1 >= rem}
            has_warmup = any(e.get('_warmup') is not None for e in options)
            opening = has_cards and (len(out) < opening_limit or has_warmup)
            build_needed = build_target - build_out
            short = build_needed > 0 and (
                not has_cards
                or (not has_warmup and len(out) >= 2)
                or 2 * build_needed >= rem - 1
            )
            if old_cap is not None:
                has_new_build = any(not old_cache[id(e)] and type_cache[id(e)] in BUILD for e in rest + fit_extra)
                need_old_build = short and not has_new_build
                options.sort(key=lambda e: (
                    sent_cache[id(e)] in near_non_none,
                    1 if (has_cards and len(out) == 0 and stage_cache[id(e)] == 2) else 0,
                    (0, e['_warmup']) if (has_cards and e.get('_warmup') is not None and not urgent) else (1, (0, 0)),
                    old_cache[id(e)] and not (need_old_build and type_cache[id(e)] in BUILD),
                    stage_cache[id(e)] if (opening and not urgent) else 0,
                    short and type_cache[id(e)] not in BUILD,
                    build > 0 and build_needed <= 0 and id(e) not in rest_ids and type_cache[id(e)] in BUILD,
                    type_cache[id(e)] not in urgent or id(e) not in rest_ids,
                    -left_counts.get(type_cache[id(e)], 0) if urgent else 0,
                    type_cache[id(e)] in prev,
                    used_counts.get(type_cache[id(e)], 0),
                    id(e) not in rest_ids,
                ))
            else:
                options.sort(key=lambda e: (
                    sent_cache[id(e)] in near_non_none,
                    1 if (has_cards and len(out) == 0 and stage_cache[id(e)] == 2) else 0,
                    (0, e['_warmup']) if (has_cards and e.get('_warmup') is not None and not urgent) else (1, (0, 0)),
                    stage_cache[id(e)] if (opening and not urgent) else 0,
                    short and type_cache[id(e)] not in BUILD,
                    build > 0 and build_needed <= 0 and id(e) not in rest_ids and type_cache[id(e)] in BUILD,
                    type_cache[id(e)] not in urgent or id(e) not in rest_ids,
                    -left_counts.get(type_cache[id(e)], 0) if urgent else 0,
                    type_cache[id(e)] in prev,
                    used_counts.get(type_cache[id(e)], 0),
                    id(e) not in rest_ids,
                ))
            pick = options[0]
            pid = id(pick)
            if pid in rest_ids:
                rest.remove(pick)
                rest_ids.remove(pid)
                s = sent_cache[pid]
                rest_sent_counts[s] -= 1
                t = type_cache[pid]
                left_counts[t] -= 1
                if t in BUILD:
                    rest_build -= 1
            else:
                extra.remove(pick)
                if old_cache[pid]:
                    old_used += 1
            out.append(pick)
            if pick['kind'] == 'match':
                has_match_out = True
            for w in ids_cache[pid]:
                word_counts[w] = word_counts.get(w, 0) + 1
            s = sent_cache[pid]
            out_sent_counts[s] = out_sent_counts.get(s, 0) + 1
            t = type_cache[pid]
            used_counts[t] = used_counts.get(t, 0) + 1
            if t in BUILD:
                build_out += 1
        for drill in extra:
            self.used.discard(drill.get('variant'))
            self.local.discard(drill.get('sig'))
            if old_cap is not None and drill['kind'] == 'match':
                self.used.discard(drill.get('sig'))
        trim_floor = min_size if old_cap is not None else TOE_SIZE
        while build and len(out) > trim_floor and 3 * build_out < len(out):
            if old_cap is not None:
                order = sorted(range(len(out)), key=lambda i: (0 if old_cache[id(out[i])] else 1, -i))
            else:
                order = range(len(out) - 1, -1, -1)
            drop = next((i for i in order
                         if out[i]['kind'] == 'drill' and type_cache[id(out[i])] not in BUILD
                         and out[i].get('_warmup') is None and out[i].get('_cover') is None
                         and not out[i].get('_needed')), None)
            if drop is None:
                break
            removed = out.pop(drop)
            self.used.discard(removed.get('variant'))
            self.local.discard(removed.get('sig'))
        return out

    def teachable(self, exercise, pool, paw):
        own = {card['pattern'] for step in paw['steps'] for card in step['cards'] if 'pattern' in card}
        patterns = {line['pattern'] for line in exercise.get('lines', []) if 'pattern' in line}
        if exercise['kind'] == 'write':
            if paw['id'] == 'paw-01':
                patterns.add('deny' if exercise['target'] == 'deny' else 'identity')
            else:
                patterns.add(exercise['target'])
        known = set(pool.words)
        if exercise['kind'] == 'carrier':
            chars = {'kanji:' + c for c in exercise.get('chars', [])}
            if not ('kanji:' + exercise['target'] in known or chars and chars <= known):
                return False
        return item_ids(exercise) - self.earlier_words(paw, pool) <= known and patterns & own <= self.paw_patterns

    def earlier_words(self, paw, pool):
        """Kata dari kota sebelumnya yang tidak ada di pool kota ini (歴史 dari Okayama di Paw Kyoto). Kalimat karangan yang
        memakainya tetap boleh dilatih; kata Paw ini sendiri tetap menunggu kartunya. Paw N2 terkunci tidak berubah."""
        if (pool.current or 0) > ACTIVE_MAX_PAW:
            return frozenset()
        if paw['id'] not in self.earlier:
            self.earlier[paw['id']] = frozenset(KNOWN) - {w['key'] for w in paw['words']}
        return self.earlier[paw['id']]

    def taught(self, line, pool, paw):
        own = {card['pattern'] for step in paw['steps'] for card in step['cards'] if 'pattern' in card}
        if line['pattern'] in own and line['pattern'] not in pool.patterns:
            return False
        earlier = self.earlier_words(paw, pool)
        return all(k in pool.words or k not in KNOWN or k in earlier for k in line['words'])

    def fill(self, role, pool, count, paw, step, skip=(), ranks=None):
        if count <= 0:
            return []
        types = [kind for kind in ROLES[role] if kind not in skip]
        if ranks is None:
            ranks = (0, 1, 2) if role != 'mix' else (2, 1, 0)
            mix_alt = role == 'mix'
        else:
            mix_alt = False
        cap = count if role == 'build' else max(2, math.ceil(count / 4))
        chosen, made, last_len, empty = [], {}, -1, set()
        while len(chosen) < count and len(chosen) != last_len:
            last_len = len(chosen)
            for kind in types:
                if len(chosen) >= count or made.get(kind, 0) >= cap:
                    continue
                order = ranks if not mix_alt or len(chosen) % 2 == 0 else (0, 1, 2)
                if (kind, order) in empty:
                    continue
                drill = self.make(kind, pool, order, paw, step)
                if drill:
                    made[kind] = made.get(kind, 0) + 1
                    chosen.append(drill)
                else:
                    empty.add((kind, order))
        return chosen

    def make(self, kind, pool, ranks, paw, step):
        words = 'w' in kind
        if kind == 'L05':
            return self.match(pool, ranks, step)
        base = kind.replace('w', '')
        source = pool.words if words else pool.lines
        # G44: hanya materi di jendela 6 Paw, yang terbaru dulu.
        cache_key = ('make_entries', words)
        entries = pool._cache.get(cache_key)
        if entries is None:
            entries = sorted(((key, item, age) for key, (item, age) in source.items()
                              if item is not None and pool.fresh(words, key)),
                             key=lambda entry: -pool.born_of(words, entry[0]))
            pool._cache[cache_key] = entries
        for rank in ranks:
            for key, item, age in entries:
                if age != rank:
                    continue
                quick = (base, 'w', item['jp']) if words else (base, item['jp'])
                if quick in self.local or quick in self.failed:
                    continue
                no_drill_key = ('no_drill', paw['id'], quick)
                if no_drill_key in pool._cache:
                    continue
                # Satu soal sekali per Paw; Paw berikutnya boleh menanyakan materi lama dengan pengecoh lain.
                shifts = 1 if base in ('L09', 'L07') else (6 if base in ('L06', 'L06j') else 3)
                drill = None
                for shift in range(shifts):
                    drill = self.drill(base, item, words, pool, paw, step, shift)
                    if not drill or drill['sig'] in self.local:
                        if shift == 0 and not drill:
                            pool._cache[no_drill_key] = True
                        break
                    if drill['variant'] in self.used:
                        continue
                    self.used.add(drill['variant'])
                    self.local.add(drill['sig'])
                    self.counter += 1
                    drill['key'] = f"{step['key']}-{self.counter:02d}-{base.lower()}"
                    return drill
                if base in ('L06', 'L07', 'L06j', 'L09') or (base.startswith('L02') and not has_slow_clip(item['jp'])):
                    self.failed.add(quick)
        return None

    def match(self, pool, ranks, step):
        # Kalau satu peringkat tidak cukup, kata dari semua peringkat di jendela G44 digabung (terbaru dulu).
        # Saat pass khusus Paw ini (2 tidak di ranks), gabungan dibatasi pada peringkat di `ranks`.
        allowed = None if 2 in ranks else set(ranks)
        for rank in (*ranks, None):
            keys = [k for k, (w, age) in pool.words.items()
                    if w is not None and (age in allowed if rank is None and allowed is not None
                                          else rank is None or age == rank)
                    and pool.fresh(True, k)]
            if rank is None:
                keys.sort(key=lambda k: -pool.born_of(True, k))
            # G20: ubin pasangan tidak boleh kembar, baik artinya maupun bunyinya (よんで: panggil dan baca).
            meanings, sounds = set(), set()
            keys = [k for k in keys if not (pool.words[k][0]['meaning']['id'] in meanings
                                             or hira_of(pool.words[k][0]['jp']) in sounds
                                             or meanings.add(pool.words[k][0]['meaning']['id'])
                                             or sounds.add(hira_of(pool.words[k][0]['jp'])))]
            for start in range(0, max(0, len(keys) - 2)):
                group = keys[start:start + 4]
                sig = ('L05', tuple(sorted(group)))
                if any(pool.near(pool.words[x][0], pool.words[y][0]) for x, y in itertools.combinations(group, 2)):
                    continue
                if len(group) >= 3 and sig not in self.used:
                    self.used.add(sig)
                    self.counter += 1
                    return {'key': f"{step['key']}-{self.counter:02d}-l05", 'kind': 'match', 'words': group, 'sig': sig}
        return None

    def drill(self, kind, item, is_word, pool, paw, step, shift=0):
        made = self.question(kind, item, is_word, pool, paw, step, shift)
        if made and not is_word and not rapi.exercise_ok(made):
            return None  # G46: soal timpang tidak dibuat; penyusun sesi memilih soal lain.
        if made:
            choices = frozenset(c if isinstance(c, str) else c['id']
                                for c in made.get('choices', []) + made.get('distractors', []))
            made['variant'] = (made['sig'], choices)
        return made

    def question(self, kind, item, is_word, pool, paw, step, shift):
        if not is_word:
            item = at_paw(item, pool.current or 0)
            if '2つ' in item['jp'] or old_spelling(item, pool.current or 0):
                return None
        jp, meaning = (shown(item, pool) if is_word else item['jp']), item['meaning']
        if is_word and 1 <= (pool.current or 0) <= WINDOW and _ambiguous_shown(item, pool, jp):
            return None
        words = [item['key']] if is_word else list(item['words'])
        sig = (kind, jp) if not is_word else (kind, 'w', jp)
        base = {'kind': 'drill', 'type': kind, 'words': words, 'sig': sig}
        # Pola yang dilatih soal kalimat ikut dicatat: soal karangan yang membawa labelnya bisa dibuang (G44 poin 3),
        # dan check:content tetap harus tahu pola itu. Bukan `pattern`, supaya tidak dibaca sebagai label pola Paw ini.
        if not is_word and item.get('pattern'):
            base['trains'] = item['pattern']
        if kind in ('L03', 'L02', 'L02j', 'L04'):
            if kind in ('L02', 'L02j') and not has_slow_clip(jp):
                return None
            others = self.others(item, is_word, pool)
            if shift:
                if len(others) < 2 + shift:
                    return None
                others = others[shift:]
            if not is_word:
                def tidy(pair):
                    # G46: pilihan sebentuk dan seimbang panjangnya.
                    if kind in ('L04', 'L02j'):
                        return rapi.jp_ok([jp, *[p['jp'] for p in pair]])
                    return rapi.exercise_ok({'kind': 'drill', 'type': kind, 'answer': 0,
                                             'choices': [meaning, *[p['meaning'] for p in pair]]})
                fair = fair_pair(item, others, tidy)
                if not fair:
                    # Pasangan adil jarang ada di 6 kalimat terdekat; baru cari lebih jauh kalau perlu.
                    wider = self.others(item, is_word, pool, limit=40, subject=subject_of(item))
                    others = wider[shift:] if shift else wider
                    fair = fair_pair(item, others, tidy)
                if fair:
                    others = fair
                elif kind == 'L04':
                    # Tanpa pasangan kalimat yang adil, pengecohnya varian bentuk akhir jawaban itu sendiri.
                    subject = subject_of(item)
                    real = [o for o in others if subject_of(o) == subject and not tense_only(item, o)
                            and all(k in o.get('words', []) for k in content_keys(item))][:1]
                    variants = [v for v in answer_variants(item, pool.current or 0) if _is_recorded(v)]
                    choices = [*[o['jp'] for o in real], *variants][:2]
                    if len(choices) < 2:
                        return None
                    return {**base, 'meaning': meaning, 'choices': [jp, *choices], 'answer': 0,
                            **choice_trains(real)}
                else:
                    return None
            if len(others) < 2:
                return None
            if not is_word:
                base = {**base, **choice_trains(others[:2])}
            if kind in ('L03', 'L02'):
                # 十 sendirian dibaca じゅう (angka 10), jadi kata とお (sepuluh buah) ditanyakan dalam kana.
                if is_word and (item['jp'], jp) == ('とお', '十'):
                    jp = item['jp']
                return {**base, 'jp': jp, 'choices': [meaning, *[o['meaning'] for o in others[:2]]], 'answer': 0}
            if kind == 'L02j':
                return {**base, 'type': 'L02', 'jp': jp, 'choices': [jp, *[shown(o, pool) if is_word else o['jp']
                                                                           for o in others[:2]]], 'answer': 0}
            return {**base, 'meaning': meaning, 'choices': [jp, *[shown(o, pool) if is_word else o['jp']
                                                                  for o in others[:2]]], 'answer': 0}
        if is_word:
            return None
        if kind == 'L06j':
            # Susun arti dari kalimat Jepang yang didengar dan dibaca; ubinnya kata bahasa Indonesia.
            if not has_clip(jp) or not _is_recorded(jp) or len(meaning['id'].rstrip('.!?').split()) < 3:
                return None
            decoy = self.decoy_meaning(item, pool, shift)
            if not decoy:
                return None
            return {**base, 'type': 'L06', 'jp': jp, 'meaning': meaning, 'decoys': [decoy]}
        tokens = tokens_of(item)
        if kind == 'L06':
            if len(tokens) < 3 or ''.join(tokens) != jp:
                return None
            orders = reorders(tokens, item)
            orders += [o for o in urutan_lain(jp, tokens, int(paw['id'].split('-')[1])) if o not in orders]
            decoy = self.decoy(item, tokens, pool, shift)
            if not decoy:
                return None
            return {**base, 'meaning': meaning, 'tokens': tokens, 'distractors': [decoy],
                    **({'alternatives': orders} if orders else {})}
        if kind == 'L09':
            return self.blank(base, item, tokens, pool)
        if kind == 'L07':
            owner = TEMPLATES.get(jp)
            if not owner or owner[0].id != paw['id'] or item['pattern'] not in paw.get('patterns', {}):
                return None
            if any('\u3040' <= c <= '\u30ff' or '\u4e00' <= c <= '\u9fff' for c in meaning['id'] + meaning['en']):
                return None
            maker, template = owner
            return {'kind': 'write', 'target': item['pattern'],
                    'prompt': text(f'Tulis: “{meaning["id"]}”', f'Write: “{meaning["en"]}”'),
                    'accept': [maker.regex(template)], 'example': jp, 'words': words, 'sig': ('L07', jp)}
        return None

    def decoy(self, item, tokens, pool, shift=0):
        """Satu ubin pengecoh: kata lain yang sudah diajarkan, artinya beda dari semua kata di kalimat."""
        said_words = [w for k in item['words'] for w in [pool.words.get(k, (None,))[0]] if w]
        meanings = {w['meaning']['id'] for w in said_words}
        tok_set = set(tokens)
        item_jp = item['jp']
        recent = []
        for w in pool.sorted_words():
            wjp = shown(w, pool)
            if wjp in tok_set or wjp in item_jp or w['meaning']['id'] in meanings:
                continue
            if any(pool.near(w, said) for said in said_words):
                continue
            if wjp.isascii() and any(c.isalpha() for c in wjp):
                continue
            if any('a' <= c.lower() <= 'z' for c in wjp):
                continue
            recent.append(wjp)
            if len(recent) >= 6:
                break
        if not recent:
            return None
        return recent[(sum(map(ord, item_jp)) + shift) % len(recent)]

    def decoy_meaning(self, item, pool, shift=0):
        said0, said1 = item['meaning']['id'].lower(), item['meaning']['en'].lower()
        item_words = set(item['words'])
        said_words = [w for k in item['words'] for w in [pool.words.get(k, (None,))[0]] if w]
        recent = []
        for w in pool.sorted_words():
            if w['key'] in item_words:
                continue
            mid = w['meaning']['id']
            if '(' in mid or mid.lower() in said0 or w['meaning']['en'].lower() in said1:
                continue
            if any(pool.near(w, said) for said in said_words):
                continue
            recent.append(w['meaning'])
            if len(recent) >= 6:
                break
        if not recent:
            return None
        return recent[(sum(map(ord, item['jp'])) + shift) % len(recent)]

    def blank(self, base, item, tokens, pool):
        known, particles = pool.blank_meta()
        if (pool.current or 0) >= ISIAN_FROM:
            # G47: bagian kalimat yang ditutup adalah bagian pola yang dilatih, dari baris tabel kurasi. Pengecoh yang
            # kalimatnya sudah dikenal Paw dilewati; dua dari tiga pengecoh dipakai, bergilir menurut nomor Paw supaya
            # kalimat yang sama diuji lagi dengan pengecoh lain di Paw berikutnya.
            row = ISIAN.get(item['jp'])
            if not row or row['key'] != item.get('pattern'):
                return None
            wrong = [w for w in row['wrong'] if row['before'] + w + row['after'] not in known]
            if len(wrong) < 2:
                return None
            start = (pool.current or 0) % len(wrong)
            picks = [wrong[(start + i) % len(wrong)] for i in range(2)]
            return {**base, 'meaning': item['meaning'], 'before': row['before'], 'after': row['after'],
                    'choices': [row['shown'], *picks], 'answer': 0, 'sig': ('L09', item['jp'], 0)}
        for index, token in enumerate(tokens):
            if token not in PARTICLES or index == 0:
                continue
            before, after = ''.join(tokens[:index]), ''.join(tokens[index + 1:])
            wrong = [p for p in particles if p != token and {p, token} not in CONFUSABLE
                     and before + p + after not in known]
            if len(wrong) < 2:
                continue
            return {**base, 'meaning': item['meaning'], 'before': before, 'after': after,
                    'choices': [token, *wrong[:2]], 'answer': 0, 'sig': ('L09', item['jp'], index)}
        return None

    def others(self, item, is_word, pool, limit=6, subject=None):
        """Pengecoh: materi terbaru dulu, pola yang sama dulu, digilir supaya tidak selalu sama."""
        cache_key = ('others', is_word, item['jp'], item['meaning']['id'], item['meaning']['en'],
                     item.get('pattern'), limit, subject, pool.current)
        cached = pool._cache.get(cache_key)
        if cached is not None:
            return cached
        entries = pool.sorted_entries(is_word)
        item_jp = item['jp']
        item_id = sense(item['meaning']['id'])
        item_en = sense(item['meaning']['en'])
        item_pattern = item.get('pattern')
        early = entries
        if is_word and 1 <= (pool.current or 0) <= PLACE_RULE_UNTIL:
            if is_place(item):
                entries = pool.place_entries()
            else:
                early = entries = [entry for entry in entries if not is_place(entry[2])]
        found = []
        found_jps = set()
        found_ids = set()
        found_ens = set()
        for _, _, other in entries:
            ojp = other['jp']
            if ojp == item_jp or ojp in found_jps:
                continue
            oid = sense(other['meaning']['id'])
            if oid == item_id or oid in found_ids:
                continue
            oen = sense(other['meaning']['en'])
            if oen == item_en or oen in found_ens:
                continue
            if subject is not None and subject_of(other) != subject:
                continue
            if not is_word and not similar_lines(item, other):
                continue
            if is_word and word_class(other) != word_class(item):
                continue
            if is_word and pool.near(item, other):
                continue
            if tense_only(item, other):
                continue
            if is_word and word_class(item) in ('form', 'verb', 'adjective') and not same_verb_or_form(item, other):
                continue
            same = not is_word and other.get('pattern') == item_pattern
            found.append((not same, other))
            found_jps.add(ojp)
            found_ids.add(oid)
            found_ens.add(oen)
            if len(found) >= limit:
                break
        if is_word and len(found) < 2 and 1 <= (pool.current or 0) <= WINDOW:
            # Paw 1-6: G44 belum mewajibkan kelas kata sama; tambah pengecoh kata awal tanpa bentrok arti/kala
            # agar kata tunggal seperti だれ/どなた di Paw 2 dan kata bantu bilangan di Paw 4-5 tetap punya soal kata.
            item_shown = shown(item, pool)
            found_shown = {shown(o, pool) for _, o in found}
            for _, _, other in early:
                ojp = other['jp']
                if ojp == item_jp or ojp in found_jps:
                    continue
                oshown = shown(other, pool)
                if oshown == item_shown or oshown in found_shown or _ambiguous_shown(other, pool, oshown):
                    continue
                oid = sense(other['meaning']['id'])
                if oid == item_id or oid in found_ids:
                    continue
                oen = sense(other['meaning']['en'])
                if oen == item_en or oen in found_ens:
                    continue
                if tense_only(item, other):
                    continue
                found.append((True, other))
                found_jps.add(ojp)
                found_shown.add(oshown)
                found_ids.add(oid)
                found_ens.add(oen)
                if len(found) >= 2:
                    break
        found.sort(key=lambda pair: pair[0])
        picks = [o for _, o in found]
        if len(picks) > 2:
            turn = sum(map(ord, item_jp)) % (len(picks) - 1)
            picks = [picks[0], *picks[1 + turn:], *picks[1:1 + turn]]
        res = picks if is_word else [at_paw(o, pool.current or 0) for o in picks]
        pool._cache[cache_key] = res
        return res


def trained(exercise):
    """Pola yang dilatih soal ini: pola yang ditulis, pola drill, atau pola kalimat baca dan dengar. Paw 01 menamai jenis
    salah soal tulisnya, bukan polanya: `topic` menulis kalimat AはBです."""
    kind = exercise['kind']
    named = exercise.get('target') if kind == 'write' else exercise.get('trains') if kind == 'drill' else None
    return {'identity' if named == 'topic' else named, *(line.get('pattern') for line in exercise.get('lines', []))} - {None}


def practice_ids(exercise):
    """Butir yang dilatih soal menurut pemutar (`pawQuestions.ts`, `itemsOf` di scripts/check-paw-sessions.mjs):
    drill dan pasangan memakai kata-katanya, soal tulis tanpa butir, kartu kanji per huruf, baca dan dengar kata
    kalimatnya (atau predikatnya)."""
    kind = exercise['kind']
    if kind in ('drill', 'match'):
        return list(exercise.get('words', []))
    if kind == 'write':
        return []
    if kind == 'carrier':
        return ['kanji:' + c for c in exercise.get('chars', [])]
    out = []
    for line in exercise.get('lines', []):
        for key in (line['words'] if 'words' in line else [line.get('predicate')]):
            if key not in out:
                out.append(key)
    return out


def _sure(exercise):
    """Soal yang pasti tetap di sesinya: soal baca dan dengar karangan bisa dibuang G44 (`similar_choices`)."""
    return not (exercise['kind'] in ('read', 'listen') and 'sig' not in exercise)


SENTENCE_PUNCT = re.compile(r'[。？！?!]')
MICRO_BATCH = 2


def _warmup_word_question(exercise, intro):
    if exercise.get('kind') in ('read', 'listen'):
        return False
    kind = player_type(exercise)
    if kind == 'L05':
        return True
    if kind not in ('L02', 'L03', 'L04'):
        return False
    ids = practice_ids(exercise)
    if len(ids) != 1 or ids[0] not in intro:
        return False
    said = (exercise.get('jp') or '') if kind in ('L02', 'L03') else ''
    return not SENTENCE_PUNCT.search(said)


def card_slots(cards, exercises):
    """Jadwal kartu seperti pemutar (`buildInterleavedCards` di src/domain/pawInterleave.ts): indeks soal ->
    jumlah kartu yang tampil tepat sebelum soal itu (G7)."""
    schedule = {}
    if not cards:
        return schedule

    def push(slot, count):
        if count:
            schedule[slot] = schedule.get(slot, 0) + count

    items = [w for card in cards for w in (card['words'] if 'words' in card else
                                           ['kanji:' + card['carrier']] if 'carrier' in card else [])]
    patterns = sum('pattern' in card for card in cards)
    if not exercises:
        push(0, len(items) + patterns)
        return schedule
    intro = set(items)
    last = 0
    for start in range(0, len(items), MICRO_BATCH):
        batch = items[start:start + MICRO_BATCH]
        if start == 0:
            push(0, len(batch))
            continue
        first = next((n for n, e in enumerate(exercises) if set(practice_ids(e)) & set(batch)), -1)
        limit = first if first >= 0 else start
        slot = max(last, min(start, limit, len(exercises) - 1))
        push(slot, len(batch))
        last = slot
    if patterns:
        if not items:
            push(0, patterns)
        else:
            first = next((n for n, e in enumerate(exercises) if not _warmup_word_question(e, intro)), -1)
            push(max(last, min(first, len(exercises) - 1)) if first >= 0 else 0, patterns)
    return schedule


def g7_ok(cards, exercises):
    """G7: soal tepat sesudah tiap kelompok kartu bukan produksi, dan tidak ada soal kalimat/pola sebelum kartu pola."""
    slots = card_slots(cards, exercises)
    if not all(slot >= len(exercises) or player_type(exercises[slot]) not in PRODUCTION for slot in slots):
        return False
    if any('pattern' in card for card in cards):
        intro = {w for card in cards for w in (card['words'] if 'words' in card else
                                               ['kanji:' + card['carrier']] if 'carrier' in card else [])}
        pat_slot = max(slots, default=0)
        if any(not _warmup_word_question(e, intro) for e in exercises[:pat_slot]):
            return False
    return True


def _drill_text(exercise):
    if exercise['kind'] != 'drill':
        return None
    if exercise.get('type') == 'L09' and 'before' in exercise:
        return exercise['before'] + exercise['choices'][exercise['answer']] + exercise['after']
    return exercise.get('jp')


def _fits_order(order, nxt):
    if order and player_type(nxt) == player_type(order[-1]):
        return False
    text = _drill_text(nxt)
    if not text:
        return True
    seen = [n for n, e in enumerate(order) if _drill_text(e) == text]
    return len(seen) < 2 and all(len(order) - n > 3 for n in seen)


def exercise_stage(exercise):
    """Tahap kesulitan G7: 0 = pengenalan kata/kanji/pasangan, 1 = pemahaman kalimat, 2 = produksi (L06/L07/L09)."""
    kind = player_type(exercise)
    if kind in PRODUCTION:
        return 2
    if (
        exercise.get('_warmup') is not None
        or kind == 'L05'
        or exercise.get('kind') == 'carrier'
        or (exercise.get('kind') == 'drill' and len(exercise.get('words', [])) == 1)
    ):
        return 0
    return 1


def _valid_order(order, cards):
    for index, exercise in enumerate(order):
        if not _fits_order(order[:index], exercise):
            return False
    return not cards or g7_ok(cards, order)


def reorder_safely(exercises, has_cards=False, cards=None):
    """Susun ulang seperlunya supaya jenis soal yang sama tidak berdampingan, kalimat drill tidak berulang rapat, dan
    soal tepat sesudah tiap kelompok kartu (G7, jadwal `card_slots`) bukan produksi."""
    ordered = []
    for index, exercise in enumerate(exercises):
        if index == 0 and has_cards and exercise_stage(exercise) == 2 and any(exercise_stage(o) < 2 for o in exercises):
            break
        if not _fits_order(ordered, exercise):
            break
        ordered.append(exercise)
    else:
        if not cards or g7_ok(cards, exercises):
            return exercises
    # Perubahan sekecil mungkin dulu: pindahkan satu soal, yang paling dekat dulu, supaya susunan arrange() (soal
    # pengenalan di depan) tetap terjaga.
    n = len(exercises)
    moves = sorted(((i, j) for i in range(n) for j in range(n) if i != j), key=lambda m: (abs(m[0] - m[1]), -m[0]))
    for i, j in moves:
        trial = list(exercises)
        trial.insert(j, trial.pop(i))
        if (_valid_order(trial, cards) and not (has_cards and exercise_stage(trial[0]) == 2
                                                and any(exercise_stage(o) < 2 for o in trial))):
            return trial
    # Cari urutan yang sah dengan runut balik (dibatasi): jenis yang paling banyak tersisa dicoba lebih dulu.
    budget = [20000]
    has_non_prod = any(exercise_stage(o) < 2 for o in exercises)

    def search(out, rest, slots):
        if not rest:
            return out if not slots or g7_ok(cards, out) else None
        budget[0] -= 1
        if budget[0] < 0:
            return None
        left = {}
        for e in rest:
            left[player_type(e)] = left.get(player_type(e), 0) + 1
        tried = set()
        for e in sorted(
            rest,
            key=lambda e: (
                1 if (slots and len(out) < 8 and has_non_prod and exercise_stage(e) == 2) else 0,
                1 if (not out and has_cards and has_non_prod and exercise_stage(e) == 2) else 0,
                -left[player_type(e)],
                rest.index(e),
            ),
        ):
            sig = (player_type(e), _drill_text(e))
            if sig in tried or not _fits_order(out, e):
                continue
            tried.add(sig)
            found = search(out + [e], [r for r in rest if r is not e], slots)
            if found:
                return found
        return None

    found = search([], list(exercises), bool(cards))
    if found:
        return found
    budget[0] = 20000
    base = search([], list(exercises), False) or list(exercises)
    if not cards or g7_ok(cards, base):
        return base
    # G7: tukar soal seperlunya (satu atau dua kali tukar) sampai tidak ada produksi tepat sesudah kartu.
    n = len(base)
    pairs = [(i, j) for i in range(n) for j in range(i + 1, n)]
    for i, j in pairs:
        trial = list(base)
        trial[i], trial[j] = trial[j], trial[i]
        if _valid_order(trial, cards):
            return trial
    for i, j in pairs:
        first = list(base)
        first[i], first[j] = first[j], first[i]
        for k, m in pairs:
            trial = list(first)
            trial[k], trial[m] = trial[m], trial[k]
            if _valid_order(trial, cards):
                return trial
    return base


def session_role(key, index, total):
    if key in ('palm', 'review'):
        return key
    if index == 0:
        return 'recognize'
    if index == total - 1 and total > 2:
        return 'mix'
    return 'produce' if index == 1 or key == 'four' else 'mix'


def _card_item_count(group):
    return sum(len(c.get('words', [])) + (1 if 'carrier' in c else 0) for c in group)


def _group_cap(group):
    has_pattern = any('pattern' in c for c in group)
    return MAX_NEW_WITH_PATTERN if has_pattern else MAX_NEW


def _pattern_needed(card):
    needed = {k for line in card.get('examples', []) for k in line.get('words', [])}
    needed |= {line.get(k) for line in card.get('examples', []) for k in ('topic', 'predicate') if line.get(k)}
    return needed


def _pop_overflow_item(group, prefer_skip=()):
    """Ambil satu kartu kanji atau satu kata terakhir dari group untuk dipindah ke sesi berikutnya."""
    for idx in range(len(group) - 1, -1, -1):
        if 'carrier' in group[idx]:
            return ('carrier', group.pop(idx))
    for skip in (prefer_skip, ()):
        for idx in range(len(group) - 1, -1, -1):
            words = group[idx].get('words')
            if not words:
                continue
            for wi in range(len(words) - 1, -1, -1):
                if words[wi] not in skip:
                    word = words.pop(wi)
                    template = {k: v for k, v in group[idx].items() if k != 'words'}
                    if not words:
                        group.pop(idx)
                    return ('word', (word, template))
    return None


def _push_item(group, moved):
    kind, payload = moved
    if kind == 'carrier':
        group.append(payload)
        return
    word, template = payload
    for card in group:
        if 'words' in card and all(card.get(k) == v for k, v in template.items()):
            card['words'].append(word)
            return
    group.append({**template, 'words': [word]})


def _rebalance_g10(groups, bootstrap=False):
    """Pastikan setiap sesi memenuhi G10: maks 1 pola, maks 3 kata/kanji baru (atau maks 2 bila ada kartu pola)."""
    s = 0
    while s < len(groups):
        group = groups[s]
        patterns_all = [c for c in group if 'pattern' in c]
        while len(patterns_all) > 1:
            extra_p = patterns_all.pop()
            group.remove(extra_p)
            if s + 1 >= len(groups):
                groups.append([])
            groups[s + 1].append(extra_p)
        # Paw 01 jari 1 sesi 1 mulai dari 0 kata dikenal: butuh 3 kata awal (わたし、がくせい、せんせい) untuk membentuk
        # 2 kalimat pembanding dan pilihan ganda 3 opsi bersama kartu pola pertama 〜は〜です.
        cap = 3 if (bootstrap and s == 0) else _group_cap(group)
        # Sebar 4 kanji di S1 jadi 2 + 2 ke S2 kalau S2 masih kosong (N4/N3 jari 3).
        target = 2 if (
            s == 0
            and not any('pattern' in c for c in group)
            and _card_item_count(group) == 4
            and s + 1 < len(groups)
            and _card_item_count(groups[s + 1]) == 0
            and all('carrier' in c for c in group)
        ) else cap
        while _card_item_count(group) > target:
            patterns = [c for c in group if 'pattern' in c]
            needed = set().union(*(_pattern_needed(p) for p in patterns)) if patterns else set()
            moved = _pop_overflow_item(group, prefer_skip=needed)
            if moved is None:
                break
            if s + 1 >= len(groups):
                groups.append([])
            _push_item(groups[s + 1], moved)
            if moved[0] == 'word':
                moved_word = moved[1][0]
                for p in list(patterns):
                    if moved_word in _pattern_needed(p) and p in group:
                        group.remove(p)
                        groups[s + 1].append(p)
            cap = _group_cap(group)
            target = min(target, cap)
        s += 1
    return groups


def split_cards(cards, base, toe, bootstrap=False):
    if any('session' in card for card in cards):
        # Kartu yang sudah menentukan sesinya sendiri (Paw 01 dan Paw N4/N3) tetap diseimbangkan terhadap G10.
        need = max((card.get('session', 0) + 1 for card in cards), default=0)
        groups = [[] for _ in range(max(base, need))]
        for card in cards:
            copied = {k: (list(v) if k == 'words' else v) for k, v in card.items() if k != 'session'}
            groups[card.get('session', 0)].append(copied)
        return _rebalance_g10(groups, bootstrap=bootstrap)
    items = [(i, w) for i, card in enumerate(cards) for w in card.get('words', [])]
    items += [(i, None) for i, card in enumerate(cards) if 'carrier' in card]
    patterns = [card for card in cards if 'pattern' in card]
    need = math.ceil((len(items) + len(patterns)) / MAX_NEW) if items else 1
    count = max(base, min(MAX_TOE_SESSIONS, need)) if toe else base
    if not items:
        return [list(cards)] + [[] for _ in range(count - 1)]
    ordered = sorted(items, key=lambda pair: pair[0])
    q, r = divmod(len(ordered), count)
    groups = [[] for _ in range(count)]
    pos = 0
    for session in range(count):
        take = q + (1 if session < r else 0)
        for i, w in ordered[pos:pos + take]:
            card = cards[i]
            if 'carrier' in card:
                groups[session].append(card)
            elif groups[session] and groups[session][-1].get('_from') == i:
                groups[session][-1]['words'].append(w)
            else:
                groups[session].append({**card, 'words': [w], '_from': i})
        pos += take
    for card in patterns:
        needed = _pattern_needed(card)
        at = max([s for s in range(count) for c in groups[s] for k in c.get('words', []) if k in needed],
                 default=0)
        groups[at].append(card)
    for group in groups:
        for card in group:
            card.pop('_from', None)
    return _rebalance_g10(groups)


def add_sessions(paws):
    Builder(paws).build()
    return paws


def type_ranges(city):
    """Rentang proporsi jenis soal per Paw dari pengecualian Cetak Biru kota (scripts/city-blueprint-exceptions.json)."""
    with open(os.path.join(ROOT, 'scripts', 'city-blueprint-exceptions.json'), encoding='utf-8') as file:
        data = json.load(file)
    return {e['metric'][5:]: tuple(e['range']) for e in data['exceptions']
            if e['city'] == city and e.get('metric', '').startswith('type:')}


def build_share(paw):
    """Proporsi L06/L07 di jari 1–3 satu Paw, dihitung seperti `buildShare` di scripts/city-metrics.mjs."""
    built, total = 0, 0
    for step in paw['steps']:
        if step['key'] not in ('one', 'two', 'three'):
            continue
        by_key = {e['key']: e for e in step['exercises']}
        for session in step.get('sessions') or [{'exercises': list(by_key)}]:
            for key in session['exercises']:
                total += 1
                built += player_type(by_key[key]) in ('L06', 'L07')
    return built / total if total else 0


def type_share(paw, kind):
    """Proporsi satu jenis soal dalam satu Paw, dihitung seperti `type:*` di scripts/city-metrics.mjs."""
    hit, total = 0, 0
    for step in paw['steps']:
        by_key = {e['key']: e for e in step['exercises']}
        for session in step.get('sessions') or [{'exercises': list(by_key)}]:
            for key in session['exercises']:
                total += 1
                hit += player_type(by_key[key]) == kind
    return hit / total if total else 0


def practice_needed(paw):
    """Soal (sesi, kunci) yang tidak boleh dibuang karena pola barunya pas-pasan dilatih sebelum soal tulis pertama (G7)."""
    own = {card['pattern'] for step in paw['steps'] for card in step['cards'] if 'pattern' in card}
    seen, done, needed = {}, set(), set()
    for step in paw['steps']:
        by_key = {e['key']: e for e in step['exercises']}
        for sidx, session in enumerate(step.get('sessions', [])):
            written = set()
            for key in session['exercises']:
                for pattern in (trained(by_key[key]) & own) - done:
                    if by_key[key]['kind'] == 'write':
                        written.add(pattern)
                    else:
                        seen.setdefault(pattern, []).append((step['key'], sidx, key))
            for pattern in written:
                if len(seen.get(pattern, [])) <= PRACTICE:
                    needed |= set(seen.get(pattern, []))
            done |= written
    return needed


def trim_to_ranges(paw, ranges, limit=40, build_max=None):
    """Soal pilih yang dibuang (G44) bisa menggeser proporsi jenis soal satu Paw keluar rentang Cetak Biru. Buang
    seperlunya drill hasil generator (jenis yang kelebihan, atau jenis terbanyak kalau ada jenis yang kurang) dari sesi
    terpanjang, sampai semua proporsi kembali di rentang. Soal karangan tidak pernah dibuang di sini. `build_max`:
    batas atas proporsi L06/L07 di jari 1–3 (Cetak Biru); kelebihannya dibuang dengan cara yang sama, L06 dulu."""
    pid = paw.get('id', '')
    paw_num = int(pid[4:]) if pid.startswith('paw-') and pid[4:].isdigit() else 0
    guard_order = 1 <= paw_num <= ACTIVE_MAX_PAW
    for _ in range(limit):
        counts, total, where = {}, 0, []
        built, build_total = 0, 0
        needed = practice_needed(paw) if guard_order else set()
        for step in paw['steps']:
            by_key = {e['key']: e for e in step['exercises']}
            for sidx, session in enumerate(step.get('sessions', [])):
                fresh = [w for card in session['cards'] for w in card.get('words', [])]
                practiced = {}
                for key in session['exercises']:
                    for w in practice_ids(by_key[key]):
                        practiced[w] = practiced.get(w, 0) + 1
                for key in session['exercises']:
                    exercise = by_key[key]
                    # G7 langkah 2: latihan satu-satunya untuk kata baru sesi ini tidak dibuang.
                    sole = any(practiced.get(w) == 1 for w in practice_ids(exercise) if w in fresh)
                    kind = player_type(exercise)
                    counts[kind] = counts.get(kind, 0) + 1
                    total += 1
                    if step['key'] in ('one', 'two', 'three'):
                        build_total += 1
                        built += kind in ('L06', 'L07')
                    sole = sole or (step['key'], sidx, key) in needed
                    if not sole and (exercise['kind'] == 'drill' or (key.startswith('d') and key[1:].isdigit())):
                        where.append((len(session['exercises']), kind, step, session, key, sidx))
        share = {k: counts.get(k, 0) / total for k in ranges}
        over = [k for k, (lo, hi) in ranges.items() if share[k] > hi]
        under = [k for k, (lo, hi) in ranges.items() if share[k] < lo]
        too_built = build_max is not None and build_total and built / build_total > build_max
        if not over and not under and not too_built:
            return
        def keeps_build(w, floor=8):
            # Jari 1–3 sesi kedua ke atas tetap minimal sepertiga L06/L07 (Cetak Biru); sesi 1 bebas dikurangi.
            _, kind, step, session, key, sidx = w
            if len(session['exercises']) <= floor:
                return False
            by_key = {e['key']: e for e in step['exercises']}
            if sidx > 0 and kind in ('L06', 'L07') and step['key'] in ('one', 'two', 'three'):
                built = sum(player_type(by_key[k]) in ('L06', 'L07') for k in session['exercises'])
                if (built - 1) * 3 < len(session['exercises']) - 1:
                    return False
            if guard_order:
                counts_t = {}
                for k in session['exercises']:
                    if k != key:
                        t = player_type(by_key[k])
                        counts_t[t] = counts_t.get(t, 0) + 1
                if counts_t and 2 * max(counts_t.values()) - 1 > len(session['exercises']) - 1:
                    return False
            return True

        def harms(kind):
            """Membuang satu soal jenis ini membuat jenis lain yang tadinya di rentang jadi keluar rentang."""
            for k, (lo, hi) in ranges.items():
                after = (counts.get(k, 0) - (k == kind)) / (total - 1)
                if k not in over and k not in under and not lo <= after <= hi:
                    return True
            return False

        def first_valid(opts):
            if not guard_order:
                return opts[0] if opts else None
            for w in opts:
                if harms(w[1]):
                    continue
                _, _, step, session, key, _ = w
                by_key = {e['key']: e for e in step['exercises']}
                rem = [by_key[k] for k in session['exercises'] if k != key]
                if _valid_order(reorder_safely(rem, has_cards=bool(session['cards']), cards=session['cards']),
                                session['cards']):
                    return w
            return None

        def choose(floor):
            def options(pool, kind):
                return sorted((w for w in pool if w[1] == kind and keeps_build(w, floor)),
                              key=lambda w: (0 if w[5] == 0 else 1, -w[0]))

            for kind in over:
                pick = first_valid(options(where, kind))
                if pick:
                    return pick
            if too_built:
                finger_where = [w for w in where if w[2]['key'] in ('one', 'two', 'three')]
                for kind in ('L06', 'L07'):
                    pick = first_valid(options(finger_where, kind))
                    if pick:
                        return pick
            if under:
                spare = [k for k, (lo, hi) in ranges.items() if k not in under
                         and (counts.get(k, 0) - 1) / (total - 1) >= lo]
                for kind in sorted(spare, key=lambda k: -(share[k] - ranges[k][0])):
                    pick = first_valid(options(where, kind))
                    if pick:
                        return pick
            return None

        # Sesi di atas 8 soal dulu; kalau tidak ada yang bisa dipangkas, sesi yang lebih pendek sampai MIN_SESSION.
        pick = choose(8) or (choose(MIN_SESSION) if guard_order else None)
        if pick is None:
            return
        _, _, step, session, key, _ = pick
        session['exercises'] = [k for k in session['exercises'] if k != key]
        if not any(key in other['exercises'] for other in step['sessions']):
            step['exercises'] = [e for e in step['exercises'] if e['key'] != key]
        by_key = {e['key']: e for e in step['exercises']}
        session['exercises'] = [
            e['key'] for e in reorder_safely([by_key[k] for k in session['exercises']], has_cards=bool(session['cards']),
                                              cards=session['cards'])
        ]
