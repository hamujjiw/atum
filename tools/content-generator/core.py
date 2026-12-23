"""Inti generator konten atum (kurikulum Kota 1: 16 unit dalam 8 tahap).

Berkas spesifikasi tiap tahap (mnn1/t1.py sampai t8.py) memakai fungsi di sini lewat `from core import *`.
Semua teks Indonesia ditulis bersama terjemahan Inggrisnya; build.py menulis kamus content/i18n/en.json.

Aturan soal yang dijaga generator:
- Kata baru hanya dikenalkan di awal sesi (soal gambar atau "Apa artinya?"), paling banyak 3 per sesi.
  Sisanya soal kalimat: susun kalimat dua arah, isi bagian kosong, pilih kalimat, dengar, arti, ubah bentuk.
- Pola baru dikenalkan lewat soal arti kalimat (L03) dengan kartu penjelasan di awal sesi.
- Isi bagian kosong selalu satu kata utuh (bukan satu partikel) dan diberi terjemahan kalimatnya.
"""
import json
import os
import random
import unicodedata
import re
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.environ.get('CONTENT_ROOT') or os.path.normpath(os.path.join(HERE, '..', '..', 'content'))

KANJI_RE = re.compile(r'[一-龯々]')
PUNCT = '。、？！…「」'
TARGET = 12
INTRO_MAX = 3
LESSON_BARE = 2

_old_items = json.load(open(f'{ROOT}/items.json'))
OLD_ITEMS = {i['id']: i for i in _old_items}
KANA_ITEMS = [i for i in _old_items if i['type'] == 'kana']
KANA_BY_JP = {i['jp']: i for i in KANA_ITEMS}
OLD_EN = json.load(open(f'{ROOT}/i18n/en.json'))
try:
    import subprocess
    OLD_EN = {**json.loads(subprocess.run(['git', 'show', 'HEAD:content/i18n/en.json'], cwd=HERE, check=True,
                                          capture_output=True, text=True).stdout), **OLD_EN}
    _head = json.loads(subprocess.run(['git', 'show', 'HEAD:content/items.json'], cwd=HERE, check=True,
                                      capture_output=True, text=True).stdout)
    OLD_ITEMS = {**{i['id']: i for i in _head}, **OLD_ITEMS}
except Exception:  # noqa: BLE001 - tanpa git cukup berkas yang ada
    pass

ITEMS = {}
EN = {}
DICT = {}
UNIT_OF = {}
POS = {}
VERBS = {}
UNIT_WORDS = {}
UNIT_KANJI = {}
UNIT_ITEMS = {}
UNIT_SENTS = {}
UNIT_META = {}
UNIT_EXTRA = {}
UNITS = []
STAGES = {}
ALL_SENTS = []
USED_TOKENS = set()
ALWAYS_GLOSS = set()
TAUGHT = set()
CUR = {'unit': None, 'stage': None, 'lesson': 0}
OUT = {'units': {}, 'exams': {}, 'checkpoints': [], 'focus': []}


def en(text, english):
    """Catat terjemahan Inggris untuk teks Indonesia. Teks yang sama harus selalu punya terjemahan yang sama."""
    if text is None or english is None:
        return
    old = EN.get(text)
    if old is not None and old != english:
        raise SystemExit(f'terjemahan bentrok untuk "{text}": "{old}" dan "{english}"')
    EN[text] = english


# ---------- romaji ----------
_ROMA = {
    'あ': 'a', 'い': 'i', 'う': 'u', 'え': 'e', 'お': 'o', 'か': 'ka', 'き': 'ki', 'く': 'ku', 'け': 'ke', 'こ': 'ko',
    'さ': 'sa', 'し': 'shi', 'す': 'su', 'せ': 'se', 'そ': 'so', 'た': 'ta', 'ち': 'chi', 'つ': 'tsu', 'て': 'te', 'と': 'to',
    'な': 'na', 'に': 'ni', 'ぬ': 'nu', 'ね': 'ne', 'の': 'no', 'は': 'ha', 'ひ': 'hi', 'ふ': 'fu', 'へ': 'he', 'ほ': 'ho',
    'ま': 'ma', 'み': 'mi', 'む': 'mu', 'め': 'me', 'も': 'mo', 'や': 'ya', 'ゆ': 'yu', 'よ': 'yo',
    'ら': 'ra', 'り': 'ri', 'る': 'ru', 'れ': 're', 'ろ': 'ro', 'わ': 'wa', 'を': 'o', 'ん': 'n',
    'が': 'ga', 'ぎ': 'gi', 'ぐ': 'gu', 'げ': 'ge', 'ご': 'go', 'ざ': 'za', 'じ': 'ji', 'ず': 'zu', 'ぜ': 'ze', 'ぞ': 'zo',
    'だ': 'da', 'ぢ': 'ji', 'づ': 'zu', 'で': 'de', 'ど': 'do', 'ば': 'ba', 'び': 'bi', 'ぶ': 'bu', 'べ': 'be', 'ぼ': 'bo',
    'ぱ': 'pa', 'ぴ': 'pi', 'ぷ': 'pu', 'ぺ': 'pe', 'ぽ': 'po', 'ゔ': 'vu',
    'ぁ': 'a', 'ぃ': 'i', 'ぅ': 'u', 'ぇ': 'e', 'ぉ': 'o',
}
_YOON = {'ゃ': 'a', 'ゅ': 'u', 'ょ': 'o'}
_LONG = {'a': 'ā', 'i': 'ī', 'u': 'ū', 'e': 'ē', 'o': 'ō'}


def romaji_of(kana):
    """Hepburn dengan makron seperti butir lama: きょう kyō, がっこう gakkō, せんせい sensei, コーヒー kōhī."""
    text = ''.join(chr(ord(c) - 0x60) if 'ァ' <= c <= 'ヶ' else c for c in kana)
    out = []
    i = 0
    while i < len(text):
        c = text[i]
        nxt = text[i + 1] if i + 1 < len(text) else ''
        if c == 'ー':
            if out and out[-1] and out[-1][-1] in _LONG:
                out[-1] = out[-1][:-1] + _LONG[out[-1][-1]]
            i += 1
            continue
        if c == 'っ':
            r = _ROMA.get(nxt, '')
            out.append('t' if r.startswith('ch') else r[:1])
            i += 1
            continue
        if nxt in _YOON and c in _ROMA:
            base = _ROMA[c]
            out.append(base[:-1] + _YOON[nxt] if base in ('shi', 'chi', 'ji') else base[:-1] + 'y' + _YOON[nxt])
            i += 2
            continue
        if nxt and nxt in 'ぁぃぅぇぉ' and c in _ROMA:
            out.append(_ROMA[c][:-1] + _ROMA[nxt])
            i += 2
            continue
        if c == 'ん':
            out.append("n'" if nxt and nxt in 'あいうえおやゆよ' else 'n')
            i += 1
            continue
        out.append(_ROMA.get(c, c))
        i += 1
    res = ''.join(out)
    for a, b in (('ou', 'ō'), ('oo', 'ō'), ('uu', 'ū'), ('aa', 'ā')):
        res = res.replace(a, b)
    return res


# ---------- kamus ----------
def add_entry(jp, kana, meaning, english, item=None, pos=None, form='base', romaji=None, gloss=True):
    """Tulisan yang dikenali pemotong kalimat. `gloss`: ikut ditulis ke glossary.json kalau dipakai."""
    old = DICT.get(jp)
    if old and old.get('item') and (not item or (old['item'] != item and old['form'] in ('base', 'masu'))):
        return
    DICT[jp] = {'kana': kana, 'romaji': romaji or romaji_of(kana), 'meaning': meaning, 'en': english,
                'item': item, 'pos': pos, 'form': form, 'gloss': gloss}
    en(meaning, english)


def gloss(jp, kana, meaning, english, romaji=None, always=False, pos='x'):
    """Kata fungsi, nama, atau ungkapan untuk petunjuk ketuk (tidak masuk SRS)."""
    add_entry(jp, kana, meaning, english, pos=pos, romaji=romaji)
    if always:
        ALWAYS_GLOSS.add(jp)
    return jp


def name(jp, kana, romaji, meaning, english):
    return gloss(jp, kana, meaning, english, romaji=romaji, pos='name')


def _register(id_, item, pos, english, form='base', entry=True):
    if id_ in ITEMS:
        raise SystemExit(f'butir ganda {id_}')
    ITEMS[id_] = item
    UNIT_OF[id_] = CUR['unit']
    POS[id_] = pos
    UNIT_WORDS.setdefault(CUR['unit'], []).append(id_)
    # `entry=False`: tulisan yang sama dengan kata fungsi (に, さん) tidak dimasukkan ke pemotong kalimat.
    if entry:
        add_entry(item['jp'], item.get('kana', item['jp']), item['meaning'], english, item=id_, pos=pos, form=form,
                  romaji=item.get('romaji'), gloss=False)
    en(item['meaning'], english)


def _old(key, meaning, english, emoji):
    """Arti, terjemahan, dan emoji dari butir lama dengan id yang sama, kalau tidak ditulis."""
    old = OLD_ITEMS.get(f'vocab:{key}', {})
    meaning = meaning or old.get('meaning')
    english = english or EN.get(meaning) or OLD_EN.get(meaning)
    if not meaning or not english:
        raise SystemExit(f'vocab:{key} butuh arti dan terjemahan')
    if emoji is None:
        emoji = old.get('emoji')
    return meaning, english, emoji or None


def word(key, jp, kana=None, meaning=None, english=None, emoji=None, pos='n', romaji=None, entry=True):
    """Kata benda atau ungkapan. `key` menjadi id `vocab:key`. Arti yang kosong diambil dari butir lama.
    `emoji=False` berarti tanpa gambar walau butir lamanya punya."""
    id_ = f'vocab:{key}'
    kana = kana or jp
    if id_ in ITEMS:
        # Kata yang sudah dikenalkan di kota sebelumnya dipakai lagi; bentuk kanjinya berlaku mulai unit ini.
        if ITEMS[id_]['kana'] != kana:
            raise SystemExit(f'butir ganda {id_}')
        if jp != ITEMS[id_]['jp'] and KANJI_RE.search(jp):
            kanji_form(key, jp)
            if jp not in DICT:
                old = ITEMS[id_]
                add_entry(jp, kana, old['meaning'], EN[old['meaning']], item=id_, pos=POS[id_], romaji=old['romaji'],
                          gloss=False)
        return id_
    meaning, english, emoji = _old(key, meaning, english, emoji)
    item = {'id': id_, 'type': 'vocab', 'jp': jp, 'kana': kana, 'romaji': romaji or romaji_of(kana),
            'meaning': meaning, 'audioText': kana}
    if emoji:
        item['emoji'] = emoji
    _register(id_, item, pos, english, entry=entry)
    return id_


COLLECT_MAX = 4
COLLECT = {}  # unit -> id kata koleksi


def collect(kana, emoji, meaning, english, key=None, jp=None):
    """Kata koleksi untuk tab Kata (Pedoman G39): butir vocab biasa, ikut `words` unit yang sedang ditulis, tapi tidak
    dipakai soal pelajaran dan tidak dihitung "kenalkan dulu". Paling banyak COLLECT_MAX per unit."""
    uid = CUR['unit']
    mine = COLLECT.setdefault(uid, [])
    if len(mine) >= COLLECT_MAX:
        raise SystemExit(f'{uid}: paling banyak {COLLECT_MAX} kata koleksi per unit')
    # `key` dan `jp` untuk id lama yang tidak mengikuti romaji otomatis (パスポート) atau kata lama berkanji (花).
    key = key or romaji_of(kana).replace('ā', 'aa').replace('ī', 'ii').replace('ū', 'uu').replace('ē', 'ei').replace('ō', 'ou')
    id_ = f'vocab:{key}'
    # Tulisannya masuk pemotong kalimat supaya kota sesudahnya bisa mengenalkan kata ini lewat `new=`; selama belum
    # dikenalkan, kalimat yang memakainya tetap ditolak.
    word(key, jp or kana, kana, meaning, english, emoji)
    if not ITEMS[id_].get('emoji'):
        raise SystemExit(f'{uid}: kata koleksi {kana} butuh emoji')
    mine.append(id_)
    UNIT_ITEMS[uid].append(id_)
    return id_


# ---------- kata kerja dan kata sifat ----------
_GI = dict(zip('うくぐすつぬぶむる', 'いきぎしちにびみり'))
_GA = dict(zip('うくぐすつぬぶむる', 'わかがさたなばまら'))
_GTE = {'う': 'って', 'つ': 'って', 'る': 'って', 'む': 'んで', 'ぶ': 'んで', 'ぬ': 'んで', 'く': 'いて', 'ぐ': 'いで',
        'す': 'して'}
_POLITE = {'masu': 'ます', 'masen': 'ません', 'mashita': 'ました', 'masendeshita': 'ませんでした', 'masenka': 'ませんか',
           'mashou': 'ましょう', 'mashouka': 'ましょうか', 'tai': 'たい'}


def _stems(dj, dk, group):
    """(pangkal ます, bentuk te, bentuk nai, bentuk ta) sebagai pasangan (tulisan, kana)."""
    if group == 'suru':
        bj, bk = dj[:-2], dk[:-2]
        return (bj + 'し', bk + 'し'), (bj + 'して', bk + 'して'), (bj + 'しない', bk + 'しない'), (bj + 'した', bk + 'した')
    if group == 'kuru':
        if dj.endswith('来る'):
            pj, pk = dj[:-2] + '来', dk[:-2]
            return (pj, pk + 'き'), (pj + 'て', pk + 'きて'), (pj + 'ない', pk + 'こない'), (pj + 'た', pk + 'きた')
        pj, pk = dj[:-2], dk[:-2]
        return (pj + 'き', pk + 'き'), (pj + 'きて', pk + 'きて'), (pj + 'こない', pk + 'こない'), (pj + 'きた', pk + 'きた')
    if group == 'ru':
        bj, bk = dj[:-1], dk[:-1]
        return (bj, bk), (bj + 'て', bk + 'て'), (bj + 'ない', bk + 'ない'), (bj + 'た', bk + 'た')
    last = dk[-1]
    bj, bk = dj[:-1], dk[:-1]
    te = 'って' if group == 'iku' else _GTE[last]
    ta = te[:-1] + ('だ' if te.endswith('で') else 'た')
    if dk == 'ある':
        return (bj + 'り', bk + 'り'), (bj + 'って', bk + 'って'), ('ない', 'ない'), (bj + 'った', bk + 'った')
    return (bj + _GI[last], bk + _GI[last]), (bj + te, bk + te), (bj + _GA[last] + 'ない', bk + _GA[last] + 'ない'), \
        (bj + ta, bk + ta)


def verb_forms(dj, dk, group):
    (ij, ik), (tj, tk), (nj, nk), (aj, ak) = _stems(dj, dk, group)
    forms = {name_: (ij + suffix, ik + suffix) for name_, suffix in _POLITE.items()}
    forms.update({
        'takunai': (ij + 'たくない', ik + 'たくない'), 'te': (tj, tk), 'nai': (nj, nk),
        'nakatta': (nj[:-1] + 'かった', nk[:-1] + 'かった'), 'naide': (nj + 'で', nk + 'で'),
        'nakereba': (nj[:-1] + 'ければ', nk[:-1] + 'ければ'), 'nakute': (nj[:-1] + 'くて', nk[:-1] + 'くて'),
        'ta': (aj, ak), 'tara': (aj + 'ら', ak + 'ら'), 'tari': (aj + 'り', ak + 'り'), 'dict': (dj, dk),
        'temo': (tj + 'も', tk + 'も'),
    })
    # Pangkal ます (およぎに行きます). Pangkal satu huruf kana dilewati supaya tidak memotong kata lain.
    if len(ij) >= 2 or KANJI_RE.search(ij):
        forms['stem'] = (ij, ik)
    return forms


_FORM_ID = {
    'masen': 'tidak {m}', 'mashita': '{m} (lampau)', 'masendeshita': 'tidak {m} (lampau)',
    'masenka': 'maukah {m}? (ajakan)', 'mashou': 'ayo {m}', 'mashouka': 'bagaimana kalau {m}?',
    'tai': 'ingin {m}', 'takunai': 'tidak ingin {m}', 'te': '{m} (bentuk te)', 'nai': 'tidak {m} (bentuk nai)',
    'nakatta': 'tidak {m} (lampau, bentuk biasa)', 'naide': 'tanpa {m}, jangan {m}', 'nakereba': 'kalau tidak {m}',
    'nakute': 'tidak {m} (bentuk te)', 'ta': '{m} (bentuk ta)', 'tara': 'kalau sudah {m}',
    'tari': '{m} (dan lain-lain)', 'dict': '{m} (bentuk kamus)', 'temo': 'walaupun {m}',
    'stem': '{m} (pangkal kata kerja)',
}
_FORM_EN = {
    'masen': "don't {m}", 'mashita': '{m} (past)', 'masendeshita': "didn't {m}",
    'masenka': "won't you {m}?", 'mashou': "let's {m}", 'mashouka': 'shall we {m}?',
    'tai': 'want to {m}', 'takunai': "don't want to {m}", 'te': '{m} (te-form)', 'nai': "don't {m} (nai-form)",
    'nakatta': "didn't {m} (plain)", 'naide': "without {m}ing, don't {m}", 'nakereba': "if (you) don't {m}",
    'nakute': "not {m} (te-form)", 'ta': '{m} (ta-form)', 'tara': 'when/if (you) {m}',
    'tari': '{m} (and so on)', 'dict': '{m} (dictionary form)', 'temo': 'even if (you) {m}',
    'stem': '{m} (verb stem)',
}


_GERUND_IRR = {
    'be': 'being', 'can': 'being able to', 'have': 'having', 'do': 'doing', 'go': 'going',
    'see': 'seeing', 'eat': 'eating', 'lie': 'lying', 'die': 'dying', 'tie': 'tying',
    'put': 'putting', 'get': 'getting', 'sit': 'sitting', 'run': 'running', 'cut': 'cutting',
    'drop': 'dropping', 'stop': 'stopping', 'step': 'stepping', 'forget': 'forgetting',
    'begin': 'beginning', 'swim': 'swimming', 'shop': 'shopping', 'plan': 'planning',
    'wrap': 'wrapping', 'shut': 'shutting', 'skip': 'skipping', 'trip': 'tripping',
    'chat': 'chatting', 'slip': 'slipping', 'hit': 'hitting', 'let': 'letting', 'set': 'setting',
    'win': 'winning', 'open': 'opening', 'listen': 'listening', 'visit': 'visiting',
    'enter': 'entering', 'happen': 'happening', 'offer': 'offering', 'order': 'ordering',
    'remember': 'remembering', 'answer': 'answering', 'travel': 'traveling', 'cancel': 'canceling',
}
_PP_IRR = {
    'be': 'been', 'become': 'become', 'begin': 'begun', 'bite': 'bitten', 'blow': 'blown',
    'break': 'broken', 'bring': 'brought', 'build': 'built', 'buy': 'bought', 'catch': 'caught',
    'choose': 'chosen', 'come': 'come', 'cost': 'cost', 'cut': 'cut', 'do': 'done',
    'draw': 'drawn', 'drink': 'drunk', 'drive': 'driven', 'eat': 'eaten', 'fall': 'fallen',
    'feel': 'felt', 'find': 'found', 'fly': 'flown', 'forget': 'forgotten', 'forgive': 'forgiven',
    'get': 'gotten', 'give': 'given', 'go': 'gone', 'grow': 'grown', 'have': 'had',
    'hear': 'heard', 'hide': 'hidden', 'hit': 'hit', 'hold': 'held', 'hurt': 'hurt',
    'keep': 'kept', 'know': 'known', 'lay': 'laid', 'lead': 'led', 'leave': 'left',
    'lend': 'lent', 'let': 'let', 'lose': 'lost', 'make': 'made', 'mean': 'meant',
    'meet': 'met', 'pay': 'paid', 'put': 'put', 'read': 'read', 'ride': 'ridden',
    'ring': 'rung', 'rise': 'risen', 'run': 'run', 'say': 'said', 'see': 'seen',
    'sell': 'sold', 'send': 'sent', 'set': 'set', 'show': 'shown', 'shut': 'shut',
    'sing': 'sung', 'sit': 'sat', 'sleep': 'slept', 'speak': 'spoken', 'spend': 'spent',
    'stand': 'stood', 'steal': 'stolen', 'stick': 'stuck', 'swim': 'swum', 'take': 'taken',
    'teach': 'taught', 'tear': 'torn', 'tell': 'told', 'think': 'thought', 'throw': 'thrown',
    'understand': 'understood', 'wake': 'woken', 'wear': 'worn', 'win': 'won', 'write': 'written',
    'step': 'stepped', 'drop': 'dropped', 'stop': 'stopped', 'plan': 'planned', 'wrap': 'wrapped',
}
_ID_PASSIVE = {
    'berjalan kaki': 'untuk berjalan kaki', 'belajar': 'dipelajari', 'berbicara': 'dibicarakan',
    'berkata': 'dikatakan', 'bertemu': 'ditemui', 'minta': 'diminta', 'tahu': 'diketahui',
    'mengerti': 'dimengerti', 'melihat': 'dilihat', 'membaca': 'dibaca', 'membawa': 'dibawa',
    'membuat': 'dibuat', 'memakai': 'dipakai', 'memanggil': 'dipanggil', 'memarahi': 'dimarahi',
    'memuji': 'dipuji', 'memilih': 'dipilih', 'meminum': 'diminum', 'meminjam': 'dipinjam',
    'mencuri': 'dicuri', 'mencuci': 'dicuci', 'mencari': 'dicari', 'mencoba': 'dicoba',
    'menulis': 'ditulis', 'menunggu': 'ditunggu', 'menutup': 'ditutup', 'menolong': 'ditolong',
    'mendorong': 'didorong', 'menginjak': 'diinjak', 'mengambil': 'diambil', 'mengajar': 'diajar',
    'mengajak': 'diajak', 'mengirim': 'dikirim', 'menggunakan': 'digunakan', 'mengubah': 'diubah',
    'mengundang': 'diundang', 'mengingat': 'diingat', 'mengenalkan': 'dikenalkan',
    'mengeluarkan': 'dikeluarkan', 'mengembalikan': 'dikembalikan', 'merusak': 'dirusak',
    'menyalakan': 'dinyalakan', 'menyiapkan': 'disiapkan', 'menyimpan': 'disimpan',
    'menanyakan': 'ditanyakan', 'mendengar': 'didengar', 'membuka': 'dibuka', 'membeli': 'dibeli',
    'membayar': 'dibayar', 'membantu': 'dibantu', 'memberi': 'diberi', 'makan': 'dimakan',
    'minum': 'diminum', 'masuk': 'dimasuki', 'naik': 'dinaiki', 'turun': 'kehujanan',
    'memfoto': 'difoto', 'mengambil foto': 'difoto', 'menyuruh': 'disuruh', 'menggunakan': 'digunakan',
}


def _sense(text):
    """Ambil arti pertama yang dipisah `;` atau `,` di luar tanda kurung agar `ada (orang, hewan)` tidak terpotong."""
    depth = 0
    for i, ch in enumerate(text):
        if ch in '(（':
            depth += 1
        elif ch in ')）' and depth > 0:
            depth -= 1
        elif depth == 0 and ch in ';,':
            return text[:i].strip()
    return text.strip()


def _split_note(phrase):
    m = re.match(r'^(.*?)(\s*\([^)]*\))$', phrase)
    return (m.group(1), m.group(2)) if m else (phrase, '')


def _en_gerund(phrase):
    head, note = _split_note(phrase)
    parts = head.split(' ', 1)
    first, rest = parts[0], (' ' + parts[1] if len(parts) > 1 else '')
    if first in _GERUND_IRR:
        form = _GERUND_IRR[first]
    elif first.endswith('e') and not first.endswith(('ee', 'ye', 'oe')):
        form = first[:-1] + 'ing'
    else:
        form = first + 'ing'
    return form + rest + note


def _en_pp(phrase):
    head, note = _split_note(phrase)
    parts = head.split(' ', 1)
    first, rest = parts[0], (' ' + parts[1] if len(parts) > 1 else '')
    if first in _PP_IRR:
        form = _PP_IRR[first]
    elif first.endswith('e'):
        form = first + 'd'
    elif len(first) >= 2 and first.endswith('y') and first[-2] not in 'aeiou':
        form = first[:-1] + 'ied'
    else:
        form = first + 'ed'
    return form + rest + note


def _id_passive(phrase):
    head, note = _split_note(phrase)
    if head in _ID_PASSIVE:
        return _ID_PASSIVE[head] + note
    parts = head.split(' ', 1)
    first, rest = parts[0], (' ' + parts[1] if len(parts) > 1 else '')
    if first in _ID_PASSIVE:
        return _ID_PASSIVE[first] + rest + note
    if first.startswith(('di', 'ter')):
        return head + note
    return 'di' + head + note


def _format_id_gloss(template, m):
    if 'di-{m}' in template:
        return template.replace('di-{m}', _id_passive(m))
    return template.format(m=m)


def _format_en_gloss(template, me, suffix=''):
    out = template
    if '{m} too much' in out and suffix == 'すぎました':
        head, note = _split_note(me)
        past = 'ate' if head == 'eat' else _en_pp(head)
        return out.replace('{m} too much', f'{past} too much{note}')
    if '{m}-ed' in out:
        out = out.replace('{m}-ed', _en_pp(me))
    if '{m}ing' in out:
        out = out.replace('{m}ing', _en_gerund(me))
    if 'without {m}' in out:
        out = out.replace('without {m}', f'without {_en_gerund(me)}')
    if 'had {m}' in out:
        out = out.replace('had {m}', f'had {_en_pp(me)}')
    if 'left {m}' in out:
        out = out.replace('left {m}', f'left {_en_pp(me)}')
    return out.format(m=me)


def _verb_gloss(vid, form, m, me):
    mi = _FORM_ID[form].format(m=m)
    mie = _format_en_gloss(_FORM_EN[form], me)
    if vid == 'vocab:dekimasu':
        en_map = {
            'masen': "can't", 'mashita': 'could', 'masendeshita': "couldn't",
            'masenka': "can't (you)?", 'mashou': "let's be able to", 'mashouka': 'shall we be able to?',
            'tai': 'want to be able to', 'takunai': "don't want to be able to",
            'te': 'be able to (te-form)', 'nai': "can't (nai-form)", 'nakatta': "couldn't (plain)",
            'naide': 'without being able to', 'nakereba': "if (you) can't",
            'nakute': 'not able to (te-form)', 'ta': 'could (ta-form)',
            'tara': 'when/if (you) can', 'dict': 'be able to (dictionary form)',
            'temo': 'even if (you) can',
        }
        return mi, en_map.get(form, mie)
    if vid == 'vocab:imasu':
        _, note = _split_note(me)
        id_map = {
            'masenka': 'tidakkah ada (orang, hewan)?',
            'mashou': 'ayo tetap di sini (orang, hewan)',
            'mashouka': 'bagaimana kalau tetap di sini?',
        }
        en_map = {
            'masen': f"there isn't{note}", 'mashita': f'there was{note}',
            'masendeshita': f"there wasn't{note}", 'masenka': f"isn't there{note}?",
            'mashou': f"let's stay{note}", 'mashouka': f'shall we stay{note}?',
            'tai': f'want to stay{note}', 'takunai': f"don't want to stay{note}",
            'te': f'be{note} (te-form)', 'nai': f"there isn't{note} (nai-form)",
            'nakatta': f"there wasn't{note} (plain)", 'naide': f'without staying{note}',
            'nakereba': f"if there isn't{note}", 'nakute': f'not being there{note}',
            'ta': f'there was{note} (ta-form)', 'tara': f'if there is{note}',
            'temo': f'even if there is{note}',
        }
        return id_map.get(form, mi), en_map.get(form, mie)
    if vid == 'vocab:arimasu':
        if form == 'masenka':
            return 'tidak ada? (tanya)', "isn't there any?"
        if form == 'mashou':
            return 'mungkin ada', 'there may be'
    if vid == 'vocab:wasuremasu' and form == 'masenka':
        return 'tidak lupa?', "don't you forget?"
    if me.startswith('be ') and form in ('tara', 'temo', 'masen', 'nakereba'):
        pred = me[3:]
        be_map = {
            'tara': f'when/if (you) are {pred}',
            'temo': f'even if (you) are {pred}',
            'masen': f"aren't {pred}",
            'nakereba': f"if (you) aren't {pred}",
        }
        return mi, be_map[form]
    return mi, mie


def verb(key, dj, dk, group, meaning=None, english=None, emoji=None):
    """Kata kerja diajarkan dalam bentuk ます. Bentuk lain masuk kamus supaya kalimat bisa dipotong dan diketuk."""
    id_ = f'vocab:{key}'
    if id_ in ITEMS:
        # Kata kerja yang sudah dikenalkan di kota sebelumnya (misalnya ちがいます sebagai ungkapan di Fukuoka).
        mj, mk = verb_forms(dj, dk, group)['masu']
        if ITEMS[id_]['kana'] != mk:
            raise SystemExit(f'butir ganda {id_}')
        if mj != ITEMS[id_]['jp'] and KANJI_RE.search(mj):
            kanji_form(key, mj)
        return id_
    meaning, english, emoji = _old(key, meaning, english, emoji)
    forms = verb_forms(dj, dk, group)
    mj, mk = forms['masu']
    item = {'id': id_, 'type': 'vocab', 'jp': mj, 'kana': mk, 'romaji': romaji_of(mk), 'meaning': meaning,
            'audioText': mk}
    if emoji:
        item['emoji'] = emoji
    _register(id_, item, 'v', english, form='masu')
    VERBS[id_] = forms
    VERB_GROUP[id_] = group
    m, me = _sense(meaning), _sense(english)
    for form, (fj, fk) in forms.items():
        if form != 'masu':
            mi, mie = _verb_gloss(id_, form, m, me)
            add_entry(fj, fk, mi, mie, item=id_, pos='v', form=form)
    return id_


VERB_GROUP = {}
_GE = dict(zip('うくぐすつぬぶむる', 'えけげせてねべめれ'))
_POT = {'pot': ('ます', 'bisa {m}', 'can {m}'), 'potmasen': ('ません', 'tidak bisa {m}', "can't {m}"),
        'potmashita': ('ました', 'bisa {m} (lampau)', 'could {m}'),
        'potdict': ('る', 'bisa {m} (bentuk kamus)', 'can {m} (plain)'),
        'potnai': ('ない', 'tidak bisa {m} (bentuk biasa)', "can't {m} (plain)")}


def potential(vid):
    """Bentuk potensial kata kerja (読めます, 食べられます, 来られます). Dipanggil hanya untuk kata kerja yang dipakai
    dalam bentuk ini, supaya pemotongan kalimat di unit lain tidak berubah."""
    dj, dk = VERBS[vid]['dict']
    group = VERB_GROUP[vid]
    if group == 'suru':
        pj, pk = dj[:-2] + 'でき', dk[:-2] + 'でき'
    elif group == 'kuru':
        pj, pk = (dj[:-2] + '来られ', dk[:-2] + 'こられ') if dj.endswith('来る') else (dj[:-2] + 'こられ', dk[:-2] + 'こられ')
    elif group == 'ru':
        pj, pk = dj[:-1] + 'られ', dk[:-1] + 'られ'
    else:
        pj, pk = dj[:-1] + _GE[dk[-1]], dk[:-1] + _GE[dk[-1]]
    m, me = _sense(ITEMS[vid]['meaning']), _sense(EN[ITEMS[vid]['meaning']])
    for form, (suffix, mi, mie) in _POT.items():
        fj, fk = pj + suffix, pk + suffix
        VERBS[vid][form] = (fj, fk)
        add_entry(fj, fk, mi.format(m=m), mie.format(m=me), item=vid, pos='v', form=form)
    return vid


_GO = dict(zip('うくぐすつぬぶむる', 'おこごそとのぼもろ'))
# Bentuk tambahan kata kerja untuk Kota 3 (Okayama). Tiap jenis: akhiran sesudah pangkalnya, arti, terjemahan.
_CONJ = {
    'vol': {'': ('ayo {m} (bentuk ajakan biasa)', "let's {m} (plain volitional)")},
    'pass': {'ます': ('di-{m} (pasif)', 'be {m}-ed (passive)'), 'ました': ('di-{m} (pasif, lampau)', 'was {m}-ed'),
             'ません': ('tidak di-{m} (pasif)', 'not be {m}-ed'), 'る': ('di-{m} (pasif, bentuk kamus)', 'be {m}-ed (plain)'),
             'た': ('di-{m} (pasif, bentuk ta)', 'was {m}-ed (plain)'), 'て': ('di-{m} (pasif, bentuk te)', 'be {m}-ed (te-form)')},
    'caus': {'ます': ('menyuruh atau membiarkan {m}', 'make or let (someone) {m}'),
             'ました': ('menyuruh {m} (lampau)', 'made (someone) {m}'),
             'ません': ('tidak menyuruh {m}', "don't make (someone) {m}"),
             'て': ('menyuruh {m} (bentuk te)', 'make (someone) {m} (te-form)'),
             'る': ('menyuruh {m} (bentuk kamus)', 'make (someone) {m} (plain)')},
    'ba': {'': ('kalau {m}', 'if (you) {m}')},
    'cpass': {'ます': ('terpaksa {m} (disuruh)', 'be made to {m}'),
              'ました': ('terpaksa {m} (disuruh, lampau)', 'was made to {m}'),
              'た': ('terpaksa {m} (disuruh, bentuk ta)', 'was made to {m} (plain)'),
              'て': ('terpaksa {m} (disuruh, bentuk te)', 'be made to {m} (te-form)')},
}


def conj(vid, *kinds):
    """Bentuk ajakan biasa (行こう), pasif (読まれます), kausatif (読ませます), kausatif-pasif (待たされます,
    食べさせられます; kata kerja -u memakai bentuk pendek kecuali yang berakhir す), dan bentuk ば (読めば). Dipanggil
    hanya untuk kata kerja yang dipakai dalam bentuk itu, seperti potential()."""
    dj, dk = VERBS[vid]['dict']
    group = VERB_GROUP[vid]
    m, me = _sense(ITEMS[vid]['meaning']), _sense(EN[ITEMS[vid]['meaning']])
    for kind in kinds:
        if group == 'suru':
            base = {'vol': 'しよう', 'pass': 'され', 'caus': 'させ', 'cpass': 'させられ', 'ba': 'すれば'}[kind]
            pj, pk = dj[:-2] + base, dk[:-2] + base
        elif group == 'kuru':
            kana = {'vol': 'こよう', 'pass': 'こられ', 'caus': 'こさせ', 'cpass': 'こさせられ', 'ba': 'くれば'}[kind]
            pj, pk = (dj[:-2] + '来' + kana[1:], dk[:-2] + kana) if dj.endswith('来る') else (dj[:-2] + kana, dk[:-2] + kana)
        elif group == 'ru':
            tail = {'vol': 'よう', 'pass': 'られ', 'caus': 'させ', 'cpass': 'させられ', 'ba': 'れば'}[kind]
            pj, pk = dj[:-1] + tail, dk[:-1] + tail
        else:
            last = dk[-1]
            tail = {'vol': _GO[last] + 'う', 'pass': _GA[last] + 'れ', 'caus': _GA[last] + 'せ',
                    'cpass': _GA[last] + ('せられ' if last == 'す' else 'され'), 'ba': _GE[last] + 'ば'}[kind]
            pj, pk = dj[:-1] + tail, dk[:-1] + tail
        for suffix, (mi, mie) in _CONJ[kind].items():
            if kind == 'pass' and vid == 'vocab:furimasu':
                fi = _format_id_gloss(mi.replace('di-{m}', 'kehujanan'), m)
                fe = (mie.replace('be {m}-ed', 'get rained on')
                      .replace('was {m}-ed', 'got rained on')
                      .replace('not be {m}-ed', 'not get rained on'))
            else:
                fi = _format_id_gloss(mi, m)
                fe = _format_en_gloss(mie, me)
            fj, fk = pj + suffix, pk + suffix
            form = kind + suffix
            VERBS[vid][form] = (fj, fk)
            add_entry(fj, fk, fi, fe, item=vid, pos='v', form=form)
            c = len(os.path.commonprefix([dj, fj]))
            _follow_kanji(dj, fj, fk, len(dj) - c, fj[c:])
    return vid


def _follow_kanji(base_jp, fj, fk, cut, suffix):
    """Bentuk baru dari kata yang sudah punya bentuk kanji (kanji_form) ikut ditulis dengan kanji: `cut` huruf
    di ujung bentuk dasarnya diganti `suffix`."""
    if base_jp in KANJI_FORMS and fj not in KANJI_FORMS:
        surface, uid = KANJI_FORMS[base_jp]
        surface = surface[:len(surface) - cut] + suffix
        entry = DICT[fj]
        KANJI_FORMS[fj] = (surface, uid)
        add_entry(surface, fk, entry['meaning'], entry['en'], item=entry['item'], pos=entry['pos'],
                  form=entry['form'], romaji=entry['romaji'], gloss=entry['gloss'])
        DICT[surface]['kanji_form'] = True


def compound(item, base, suffix, meaning, english, form=None):
    """Bentuk kata kerja atau kata sifat ditambah akhiran sebagai satu potongan milik kata itu, misalnya
    買っておきます (bentuk te + おきます) atau 聞きながら (pangkal + ながら). Dipakai untuk akhiran yang tulisannya
    bentrok dengan kata lain di kamus (おきます, みます, そうです). `meaning` dan `english` boleh memuat {m}."""
    table = VERBS.get(item) or ADJ.get(item)
    if base == 'masu' and item in VERBS:
        bj, bk = ITEMS[item]['jp'], ITEMS[item]['kana']
    else:
        bj, bk = table[base]
    m, me = _sense(ITEMS[item]['meaning']), _sense(EN[ITEMS[item]['meaning']])
    fj, fk = bj + suffix, bk + suffix
    name_ = form or f'{base}+{suffix}'
    table[name_] = (fj, fk)
    add_entry(fj, fk, _format_id_gloss(meaning, m), _format_en_gloss(english, me, suffix=suffix),
              item=item, pos=POS[item], form=name_)
    _follow_kanji(bj, fj, fk, 0, suffix)
    return fj


def adj_more(aid, *kinds):
    """Bentuk tambahan kata sifat -i: そう (kelihatannya), すぎ (terlalu), ければ (kalau)."""
    jp, kana = ADJ[aid]['base']
    m, me = _sense(ITEMS[aid]['meaning']), _sense(EN[ITEMS[aid]['meaning']])
    table = {'sou': ('そう', f'kelihatannya {m}', f'looks {me}'), 'sugi': ('すぎ', f'terlalu {m}', f'too {me}'),
             'kereba': ('ければ', f'kalau {m}', f'if {me}')}
    for kind in kinds:
        suffix, mi, mie = table[kind]
        if kana == 'いい':
            stem = 'よさ' if kind == 'sou' else 'よ'
            sj, sk = jp[:-2] + stem, stem
        else:
            sj, sk = jp[:-1], kana[:-1]
        fj, fk = sj + suffix, sk + suffix
        ADJ[aid][kind] = (fj, fk)
        add_entry(fj, fk, mi, mie, item=aid, pos='ai', form=kind)
        if kana != 'いい':
            _follow_kanji(jp, fj, fk, 1, suffix)
    return aid


ADJ = {}


def adj_i(key, jp, kana=None, meaning=None, english=None, emoji=None):
    kana = kana or jp
    id_ = word(key, jp, kana, meaning, english, emoji, pos='ai')
    if id_ in ADJ:
        return id_
    if kana == 'いい':
        sj, sk = jp[:-2] + 'よ', 'よ'
    else:
        sj, sk = jp[:-1], kana[:-1]
    m, me = _sense(ITEMS[id_]['meaning']), _sense(EN[ITEMS[id_]['meaning']])
    forms = {'kunai': ('くない', f'tidak {m}', f'not {me}'), 'katta': ('かった', f'{m} (lampau)', f'was {me}'),
             'kunakatta': ('くなかった', f'tidak {m} (lampau)', f"wasn't {me}"),
             'kute': ('くて', f'{m}, dan', f'{me} and'), 'ku': ('く', f'{m} (keterangan)', f'{me} (adverb)'),
             'kattara': ('かったら', f'kalau {m}', f'if {me}')}
    ADJ[id_] = {'base': (jp, kana), **{f: (sj + s, sk + s) for f, (s, _, _) in forms.items()}}
    for f, (s, mi, mie) in forms.items():
        add_entry(sj + s, sk + s, mi, mie, item=id_, pos='ai', form=f)
    return id_


def adj_na(key, jp, kana=None, meaning=None, english=None, emoji=None):
    return word(key, jp, kana, meaning, english, emoji, pos='an')


def kanji(char, meaning=None, english=None, on=None, kun=None, hint=None):
    """Kanji dipelajari di tab Huruf. Dicatat per unit tempat kanji itu pertama kali dipakai."""
    if f'kanji:{char}' in ITEMS:
        return
    old = OLD_ITEMS.get(f'kanji:{char}', {})
    meaning = meaning or old.get('meaning')
    english = english or EN.get(meaning) or OLD_EN.get(meaning)
    if not meaning or not english:
        raise SystemExit(f'kanji {char} butuh arti dan terjemahan')
    on = on if on is not None else old.get('on', '')
    kun = kun if kun is not None else old.get('kun', '')
    shown = lambda i: i.get('kanji') or i['jp']  # noqa: E731
    example = next((ITEMS[w] for w in UNIT_WORDS.get(CUR['unit'], []) if char in shown(ITEMS[w])), None) \
        or next((i for i in ITEMS.values() if i['type'] == 'vocab' and char in shown(i)), None)
    if example is not None and example.get('kanji'):
        example = {'jp': example['kanji'], 'kana': example['kana']}
    if example is None:
        surface = next((t for t in USED_TOKENS if char in t), None)
        if surface is None:
            raise SystemExit(f'kanji {char} belum punya contoh kata')
        example = {'jp': surface, 'kana': DICT[surface]['kana']}
    id_ = f'kanji:{char}'
    if id_ in ITEMS:
        return
    ITEMS[id_] = {'id': id_, 'type': 'kanji', 'jp': char, 'meaning': meaning, 'on': on, 'kun': kun,
                  'example': example['jp'], 'audioText': example['kana']}
    if hint:
        ITEMS[id_]['hint'] = hint[0]
        en(*hint)
    UNIT_OF[id_] = CUR['unit']
    UNIT_KANJI.setdefault(CUR['unit'], []).append(id_)
    en(meaning, english)


# Bentuk kanji untuk kata yang dikenalkan dalam kana (tugas 19, Kanji di Jalan): mulai unit `kanji_form`
# dipanggil, kata itu ditulis dengan kanji di semua soal unit itu dan sesudahnya. Unit sebelumnya tetap kana,
# jadi Tahap 1 tetap tanpa kanji. Kuncinya tulisan kana (termasuk bentuk ubahannya), isinya (kanji, unit).
KANJI_FORMS = {}
JP_RE = re.compile(r'[\u3040-\u30ff\u4e00-\u9fff]')
# Kanji baru dipakai mulai unit ini, setelah kana tamat di Fukuoka. Unit sebelumnya (PRE_KANJI) ditulis
# kana walau spesifikasinya memakai kanji, dan bentuk kanji yang ditetapkan di sana baru berlaku mulai unit ini.
KANJI_START = 'h-u1'
PRE_KANJI = set()


def kanji_unit():
    return KANJI_START if CUR['unit'] in PRE_KANJI else CUR['unit']


def kanji_form(key, surface):
    """Mulai unit ini, `vocab:key` ditulis `surface`. Okurigana yang sama di ujung ikut ke bentuk ubahannya."""
    id_ = f'vocab:{key}'
    kana = ITEMS[id_]['jp']
    n = 0
    while n < min(len(kana), len(surface)) - 1 and kana[-1 - n] == surface[-1 - n]:
        n += 1
    k_stem, s_stem = kana[:len(kana) - n], surface[:len(surface) - n]
    if not KANJI_RE.search(s_stem):
        raise SystemExit(f'bentuk kanji {surface} untuk {kana} tidak berkanji')
    for jp, entry in list(DICT.items()):
        if entry.get('item') == id_ and jp.startswith(k_stem):
            form = s_stem + jp[len(k_stem):]
            KANJI_FORMS[jp] = (form, kanji_unit())
            add_entry(form, entry['kana'], entry['meaning'], entry['en'], item=id_, pos=entry['pos'],
                      form=entry['form'], romaji=entry['romaji'], gloss=entry['gloss'])
            DICT[form]['kanji_form'] = True
    if UNIT_OF.get(id_) == CUR['unit'] and CUR['unit'] not in PRE_KANJI:
        ITEMS[id_]['jp'] = surface  # langsung dikenalkan dengan kanji
    else:
        ITEMS[id_]['kanji'] = surface
    ITEMS[id_]['kanjiFrom'] = kanji_unit()


def kana_entry(tok):
    """Bacaan kana kata berkanji, sekaligus didaftarkan ke kamus supaya bisa diketuk."""
    entry = DICT[tok]
    kana = entry['kana']
    if kana not in DICT:
        add_entry(kana, kana, entry['meaning'], entry['en'], item=entry.get('item'), pos=entry['pos'],
                  form=entry['form'], romaji=entry['romaji'], gloss=entry['gloss'])
    USED_TOKENS.add(kana)
    return kana


def render_text(text, uid):
    if not JP_RE.search(text) or re.search(r'[A-Za-z]', text):
        return text
    if uid in PRE_KANJI:
        if not KANJI_RE.search(text):
            return text
        # Sebelum kanji dimulai, kata berkanji ditulis dengan bacaannya.
        out = ''
        for tok, kind in segment(text):
            if kind == 'w' and KANJI_RE.search(tok):
                tok = kana_entry(tok)
            out += tok
        return out
    if not KANJI_FORMS:
        return text
    at = unit_index(uid)
    out = ''
    prev = None
    for tok, kind in segment(text):
        form = KANJI_FORMS.get(tok) if kind == 'w' else None
        if form and unit_index(form[1]) <= at and not _is_auxiliary(prev, tok):
            tok = form[0]
            USED_TOKENS.add(tok)
        out += tok
        prev = tok if kind == 'w' else None
    return out


# Kata bantu yang tulisannya sama dengan kata mandiri tetap kana: 書いておきます bukan 書いて起きます,
# 分かりやすい bukan 分かり安い. Kunci: butir kata, nilai: bentuk kata sebelumnya yang membuatnya bantu.
TE_AUX = {'okimasu', 'mimasu', 'kimasu', 'ikimasu', 'agemasu', 'moraimasu', 'kuremasu', 'shimaimasu', 'imasu',
          'arimasu', 'kudasai', 'misemasu'}
STEM_AUX = {'yasui', 'nikui', 'hajimemasu', 'owarimasu', 'tsuzukemasu', 'dashimasu', 'sugimasu'}


def _is_auxiliary(prev, tok):
    """`tok` memakai kana yang punya bentuk kanji mandiri, tapi di sini kata bantu sesudah bentuk te atau pangkal."""
    entry, before = DICT.get(tok), DICT.get(prev) if prev else None
    if not entry or not before or before.get('pos') != 'v':
        return False
    key = (entry.get('item') or '').removeprefix('vocab:')
    if key in TE_AUX:
        return prev[-1] in 'てで'
    if key in STEM_AUX:
        return before.get('form') == 'stem'
    return False


_KEEP = {'audioText', 'romaji', 'id', 'meaning', 'items', 'itemId'}


def render(obj, uid, key=None):
    """Tulis ulang teks Jepang di soal sesuai bentuk kanji yang sudah berlaku di unit `uid`."""
    if isinstance(obj, str):
        return obj if key in _KEEP else render_text(obj, uid)
    if isinstance(obj, list):
        return [render(x, uid, key) for x in obj]
    if isinstance(obj, dict):
        if obj.get('reading'):
            return obj  # soal cara baca: pilihannya bacaan kana
        return {k: render(v, uid, k) for k, v in obj.items()}
    return obj


SIGNS = []
SIGN_PLACES = {
    'stasiun': ('Papan di stasiun', 'Sign at the station'),
    'toko': ('Papan di toko', 'Sign at a shop'),
    'toilet': ('Papan di toilet', 'Restroom sign'),
    'lift': ('Tombol lift', 'Elevator button'),
    'tiket': ('Mesin tiket', 'Ticket machine'),
    'jalan': ('Papan di jalan', 'Street sign'),
    'restoran': ('Menu restoran', 'Restaurant menu'),
    'cuaca': ('Papan cuaca', 'Weather board'),
    'sampah': ('Tempat sampah', 'Trash bin'),
    'gedung': ('Papan di dalam gedung', 'Indoor sign'),
}
for _p, (_i, _e) in SIGN_PLACES.items():
    en(_i, _e)


def sign(jp, kana, meaning, english, place):
    """Tulisan di kota untuk soal baca papan. Semua kanjinya harus butir kanji."""
    if place not in SIGN_PLACES:
        raise SystemExit(f'tempat papan tidak dikenal: {place}')
    en(meaning, english)
    SIGNS.append({'jp': jp, 'kana': kana, 'romaji': romaji_of(kana), 'meaning': meaning,
                  'place': SIGN_PLACES[place][0]})


_PATTERN_TITLE_EN = [
    ('bentuk biasa', 'plain form'),
    ('(tanya biasa)', '(plain question)'),
    ('(kausatif-pasif)', '(causative-passive)'),
    ('(kausatif)', '(causative)'),
    ('(pasif)', '(passive)'),
    ('(alat, bahasa)', '(tool, language)'),
    ('(sifat/pangkal V)', '(adj/V-stem)'),
    ('(sifat/kamus)', '(adj/dict)'),
    ('(kamus/sifat)', '(dict/adj)'),
    ('(pangkal V)', '(V-stem)'),
    ('(pangkal)', '(stem)'),
    ('(kamus/nai)', '(dict/nai)'),
    ('(kamus)', '(dict)'),
    ('(biasa)', '(plain)'),
    ('(ajakan)', '(volitional)'),
    ('(bisa)', '(potential)'),
    ('(waktu)', '(time)'),
    ('(tempat)', '(place)'),
    ('(kendaraan)', '(vehicle)'),
    ('(orang)', '(person)'),
    ('(jumlah)', '(quantity)'),
    ('(keadaan)', '(state)'),
    ('(katanya)', '(hearsay)'),
    ('(sebab)', '(reason)'),
    ('(derajat)', '(degree)'),
    ('(V -u)', '(u-verb)'),
]


def _translate_pattern_title(title):
    out = title
    for src, dst in _PATTERN_TITLE_EN:
        out = out.replace(src, dst)
    return out


def pattern(key, jp, meaning, english, audio):
    id_ = f'pattern:{key}'
    ITEMS[id_] = {'id': id_, 'type': 'pattern', 'jp': jp, 'meaning': meaning, 'audioText': audio}
    UNIT_OF[id_] = CUR['unit']
    en(meaning, english)
    if re.search(r'[A-Za-z]', jp):
        en(jp, _translate_pattern_title(jp))
    return id_


# ---------- pemotong kalimat ----------
PLAIN_END = set('るうくぐすつぬぶむいたなだ')


def _allowed(text, i, token):
    """のに (padahal) hanya satu token sesudah bentuk biasa (行くのに, 高いのに, 休みなのに); selain itu の + に."""
    return token != 'のに' or (i > 0 and text[i - 1] in PLAIN_END)


def segment(text):
    """Potongan terbaik: sesedikit mungkin huruf tak dikenal, lalu sesedikit mungkin kata."""
    n = len(text)
    longest = max(len(k) for k in DICT)
    best = [(0, 0, None)] + [(10 ** 9, 0, None)] * n
    for i in range(n):
        cost, count, _ = best[i]
        if cost >= 10 ** 9:
            continue
        ch = text[i]
        if ch in PUNCT or ch == ' ':
            cand = (cost, count, (i, i + 1, 'p'))
            if cand[:2] < best[i + 1][:2]:
                best[i + 1] = cand
            continue
        for size in range(1, min(longest, n - i) + 1):
            if text[i:i + size] in DICT and _allowed(text, i, text[i:i + size]):
                cand = (cost, count + 1, (i, i + size, 'w'))
                if cand[:2] < best[i + size][:2]:
                    best[i + size] = cand
        cand = (cost + 1, count + 1, (i, i + 1, 'u'))
        if cand[:2] < best[i + 1][:2]:
            best[i + 1] = cand
    out, j = [], n
    while j > 0:
        a, b, kind = best[j][2]
        out.append((text[a:b], kind))
        j = a
    return list(reversed(out))


def tokenize(text):
    parts = segment(text)
    bad = [t for t, kind in parts if kind == 'u']
    if bad:
        raise SystemExit(f'kata tidak dikenal di "{text}": {bad}')
    return [t for t, kind in parts if kind == 'w']


def kana_of(text):
    out = ''
    for t, kind in segment(text):
        if kind == 'p':
            out += t if t in '、。？！' else ''
        elif t == '人' and out.endswith('インドネシア'):
            out += 'じん'
        else:
            out += DICT[t]['kana'] if t in DICT else t
    # Tanda baca di tengah tetap ada supaya suara memberi jeda (koma dan titik berbeda); yang di ujung dibuang.
    out = re.sub(r'([、。？！])[、。？！]+', r'\1', out)
    return out.strip('、。？！ ')


def id_words(text):
    return [w.strip('.,?!') for w in text.split() if w.strip('.,?!')]


def bank(text):
    return ' '.join(id_words(text))


# ---------- kalimat ----------
class S:
    """Kalimat Jepang dengan arti Indonesia dan Inggris. `alt`: urutan lain yang benar untuk bank kata Indonesia,
    `alt_en`: urutan lain untuk bank kata Inggris (kata yang sama, urutan berbeda)."""

    def __init__(self, jp, id_, english, pats=(), alt=(), alt_en=(), alt_jp=(), context=None, topic_itu=False,
                 why=None):
        if id_[-1] not in '.?!':
            raise SystemExit(f'arti kalimat harus diakhiri tanda baca: "{id_}"')
        self.jp, self.id, self.en = jp, id_, english
        self.alt_jp = [tokenize_ok(a) for a in alt_jp]
        self.context = context
        self.topic_itu = topic_itu
        # `why`: (alasan, terjemahan) untuk lembar salah soal isi kosong yang menguji kata tunjuk (G21).
        self.why = why
        if why:
            en(*why)
        if context:
            en(*context)
        self.alt = [id_words(a) for a in alt]
        self.tokens = tokenize(jp)
        USED_TOKENS.update(self.tokens)
        self.unit = CUR['unit']
        self.focus = bool(CUR.get('focus'))  # kalimat paket fokus tidak ikut pemeriksaan Pedoman kota
        self.audio = kana_of(jp)
        vocab = [DICT[t]['item'] for t in self.tokens if DICT[t].get('item') and DICT[t]['item'].startswith('vocab:')]
        self.items = list(dict.fromkeys(list(pats) + vocab))
        for i in self.items:
            if i not in ITEMS:
                raise SystemExit(f'butir {i} belum didefinisikan ({jp})')
        en(id_, english)
        orders = ' | '.join([english.rstrip('.?!')] + [a.rstrip('.?!') for a in alt_en])
        en(bank(id_), orders)
        for a in alt:
            en(bank(a), orders)
        ALL_SENTS.append(self)
        UNIT_SENTS.setdefault(CUR['unit'], []).append(self)

    def __repr__(self):
        return self.jp


def tokenize_ok(text):
    """Jawaban Jepang setara (alt_jp): semua katanya harus dikenal."""
    tokenize(text)
    return text


def extras(q, sent):
    """Tulis alternatives_jp dan context ke soal hanya kalau kalimatnya mengisinya."""
    if sent.alt_jp:
        q['alternatives_jp'] = list(sent.alt_jp)
    if sent.context:
        q['context'] = sent.context[0]
    return q


def unit_index(uid):
    return UNITS.index(uid) if uid in UNITS else -1


def cur():
    return unit_index(CUR['unit'])


def known(items):
    return all(i in TAUGHT for i in items)


# ---------- huruf di dalam pelajaran (Kota 1) ----------
# Di kota untuk pemula, huruf dikenalkan di dalam sesi: kartu kenalan (tampil otomatis di pemutar untuk huruf
# yang belum dikenal), soal baca, lalu soal dengar. Semua tulisan Jepang di soal hanya boleh memakai huruf yang
# sudah dikenalkan, jadi pengecoh dan kalimat ulangan ikut disaring.
KANA_CITIES = set()
KANA_TAUGHT = []
KANA_MAX = 4
# Urutan huruf yang belum dikenalkan di LETTER_UNITS: hiragana lalu katakana, gojuon, dakuten, lalu huruf gabungan.
LETTER_QUEUE = [i['jp'] for i in KANA_ITEMS]
UNIT_LETTERS = {}
# Soal baca huruf di ujian tahap gerbang kana.
GATE_LETTERS = 8
SMALL_YOON = 'ゃゅょャュョ'


def kana_mode():
    return STAGE_CITY.get(CUR['stage']) in KANA_CITIES


# Unit yang menamatkan kana setelah kota pemula: huruf yang belum dikenalkan (huruf gabungan, katakana bertitik)
# dikenalkan di sesi seperti di Kota 1, tapi tanpa pemanasan kata. Di akhir unit terakhirnya semua kana sudah
# dikenalkan.
# Sejak Fukuoka baru (R2) semua kana tamat di Fukuoka, jadi tidak ada lagi unit penamat di Hiroshima.
LETTER_UNITS = ()


def letters_mode():
    return kana_mode() or CUR['unit'] in LETTER_UNITS


def strict():
    """Unit yang sedang ditulis milik kota `strict` (Pedoman): penyusun sesi dan pemeriksaannya berbeda."""
    return UNIT_CITY.get(CUR['unit']) in STRICT_CITIES and not CUR.get('focus')


def shown(text):
    """Tulisan yang tampil di unit ini (sebelum kanji dimulai, kata berkanji ditulis kana)."""
    return render_text(text, CUR['unit'])


def letters(text):
    """Huruf yang dihitung di teks: きゃ satu huruf, っ, ー, dan huruf kecil lain tidak dihitung."""
    out = []
    i = 0
    while i < len(text):
        c = text[i]
        nxt = text[i + 1] if i + 1 < len(text) else ''
        if nxt and nxt in SMALL_YOON and c + nxt in KANA_BY_JP:
            out.append(c + nxt)
            i += 2
            continue
        if c in KANA_BY_JP:
            out.append(c)
        i += 1
    return out


def readable(text, extra=()):
    if not letters_mode() or strict():
        return True
    taught = set(KANA_TAUGHT) | set(extra)
    return all(c in taught for c in letters(shown(text)))


def _romaji_choices(letter, n=2):
    """Pengecoh bunyi: huruf yang mirip dulu, lalu huruf yang sudah dikenal, lalu huruf lain di aksara sama."""
    item = KANA_BY_JP[letter]
    script = item['id'].split(':')[1]
    same = [i for i in KANA_ITEMS if i['id'].split(':')[1] == script and i['romaji'] != item['romaji']]
    taught = [i for i in same if i['jp'] in KANA_TAUGHT]
    random.shuffle(taught)
    rest = [i for i in same if i not in taught and len(i['jp']) == len(letter)]
    random.shuffle(rest)
    out = []
    for i in taught + rest:
        if i['romaji'] not in out:
            out.append(i['romaji'])
        if len(out) >= n:
            break
    return out


def _letter_read(s, letter):
    item = KANA_BY_JP[letter]
    s.add({'type': 'L01', 'prompt': {'jp': letter}, 'choices': [item['romaji']] + _romaji_choices(letter, 3),
           'answer': item['romaji'], 'items': [item['id']]})


def _letter_listen(s, letter):
    item = KANA_BY_JP[letter]
    script = item['id'].split(':')[1]
    others = [c for c in KANA_TAUGHT if c != letter and KANA_BY_JP[c]['id'].split(':')[1] == script
              and KANA_BY_JP[c]['romaji'] != item['romaji']]
    if len(others) < 2:
        return False
    random.shuffle(others)
    # Empat pilihan kalau sudah ada cukup huruf yang dikenal, supaya papan 2 x 2 penuh.
    s.add({'type': 'L02', 'audioText': letter, 'choices': [letter] + others[:3], 'answer': letter,
           'items': [item['id']]})
    return True


def _confusable_groups():
    """Kelompok huruf mirip, dibaca langsung dari src/domain/confusable.ts supaya hanya ada satu sumber."""
    src = open(os.path.join(ROOT, '..', 'src', 'domain', 'confusable.ts'), encoding='utf-8').read()
    groups = []
    for name in ('HIRA_GROUPS', 'KATA_GROUPS'):
        start = src.find(f'const {name} = [')
        if start >= 0:
            groups += re.findall(r"'([^']+)'", src[start:src.index(']', start)])
    if not groups:
        # Sejak 2813a871 daftar ini dipecah per aksara dan pembacaan lama diam-diam menghasilkan daftar kosong.
        raise SystemExit('Kelompok huruf mirip tidak terbaca dari src/domain/confusable.ts (HIRA_GROUPS, KATA_GROUPS)')
    return groups


CONFUSABLE = _confusable_groups()
LETTER_PAIRS = []  # (unit, kelompok, huruf) yang dikenalkan bersama di satu sesi; dilaporkan pedoman.py


def confusable_clash(letters_):
    """Pasangan huruf dari kelompok mirip yang sama di dalam `letters_` (huruf gabungan tidak dihitung)."""
    out = []
    for group in CONFUSABLE:
        hit = [c for c in dict.fromkeys(letters_) if len(c) == 1 and c in group]
        if len(hit) > 1:
            out.append(''.join(hit))
    return out


def teach_letters(s, texts, extra=''):
    """Kenalkan huruf baru dari teks sesi ini (paling banyak KANA_MAX). Di LETTER_UNITS sisa kuotanya diisi huruf
    yang belum pernah dikenalkan, urut tabel, supaya semua kana tamat di unit terakhirnya."""
    fresh = []
    for c in letters(extra) + [c for t in texts for c in letters(shown(t))]:
        if c not in KANA_TAUGHT and c not in fresh:
            fresh.append(c)
    if CUR['unit'] in LETTER_UNITS:
        for c in LETTER_QUEUE:
            if len(fresh) >= KANA_MAX:
                break
            if c not in KANA_TAUGHT and c not in fresh:
                fresh.append(c)
    if len(fresh) > KANA_MAX:
        raise SystemExit(f'{CUR["unit"]}: paling banyak {KANA_MAX} huruf baru per sesi, ada {len(fresh)}: '
                         f'{"".join(fresh)}')
    for clash in confusable_clash(fresh):
        LETTER_PAIRS.append((CUR['unit'], clash))
    for c in fresh:
        _letter_read(s, c)
        KANA_TAUGHT.append(c)
        UNIT_LETTERS.setdefault(CUR['unit'], []).append(c)
    for c in fresh[:2]:
        _letter_listen(s, c)
    return fresh


# ---------- huruf di kota strict (Pedoman G24, G27, G28) ----------
# Huruf tidak lagi menentukan kata: kalimat boleh memuat huruf yang belum dikenalkan (romaji dan suara tetap).
# Tiap sesi mengenalkan paling banyak STRICT_LETTERS huruf, diambil dari kata paw itu dulu, lalu dari kalimatnya;
# kalau jumlah huruf yang sudah dikenalkan tertinggal dari laju rencana kota, sisa kuotanya diisi urut tabel supaya
# semua kana tamat di unit KANA_END. Huruf bertitik menunggu huruf dasarnya, huruf gabungan menunggu huruf
# dasarnya dan や/ゆ/よ, dan dua huruf dari kelompok mirip tidak pernah dikenalkan di sesi yang sama.
STRICT_LETTERS = 3
KANA_END = None
LETTER_PLAN = {}  # kota -> jumlah sesi pelajaran yang direncanakan
LETTER_DONE = Counter()  # kota -> sesi pelajaran yang sudah dibuat
_SMALL_TO_FULL = dict(zip('ゃゅょャュョ', 'やゆよヤユヨ'))


def _letter_chain(c):
    """Huruf yang harus dikenalkan supaya `c` bisa dikenalkan (prasyarat dulu), tanpa yang sudah dikenalkan."""
    out = []
    if len(c) == 2:
        for p in (c[0], _SMALL_TO_FULL[c[1]]):
            out += _letter_chain(p)
    else:
        d = unicodedata.normalize('NFD', c)
        if len(d) > 1:
            out += _letter_chain(d[0])
    out.append(c)
    return [x for x in dict.fromkeys(out) if x not in KANA_TAUGHT]


def _pick_letters(cands, fresh):
    for c in cands:
        for x in _letter_chain(c):
            if len(fresh) >= STRICT_LETTERS:
                return
            if x in fresh or x not in KANA_BY_JP:
                continue
            if confusable_clash(fresh + [x]):
                break  # anggota pasangan mirip menunggu sesi lain; huruf sesudahnya di rantai ikut menunggu
            fresh.append(x)


def teach_letters_strict(s, word_texts, other_texts):
    cid = UNIT_CITY[CUR['unit']]
    LETTER_DONE[cid] += 1
    fresh = []
    _pick_letters([c for t in word_texts for c in letters(shown(t))], fresh)
    _pick_letters([c for t in other_texts for c in letters(shown(t))], fresh)
    plan = LETTER_PLAN.get(cid)
    if plan:
        want = -(-len(LETTER_QUEUE) * LETTER_DONE[cid] // plan)
        if len(KANA_TAUGHT) + len(fresh) < want:
            _pick_letters(LETTER_QUEUE, fresh)
    for c in fresh:
        _letter_read(s, c)
        KANA_TAUGHT.append(c)
        UNIT_LETTERS.setdefault(CUR['unit'], []).append(c)
    return fresh


def _jp_strings(q):
    p = q.get('prompt', {})
    out = [p.get('jp'), p.get('before'), p.get('after')]
    out += list(q.get('choices', [])) + list(q.get('tokens', [])) + list(q.get('distractors', []))
    out += [a for pair in q.get('pairs', []) for a in pair[:1]]
    return [t for t in out if isinstance(t, str) and JP_RE.search(t)]


def check_letters(qs, cards=()):
    if not letters_mode():
        return
    texts = [t for q in qs for t in _jp_strings(q)]
    texts += [e['jp'] for c in cards for e in c.get('examples', [])]
    for t in texts:
        bad = [c for c in letters(shown(t)) if c not in KANA_TAUGHT]
        if bad:
            raise SystemExit(f'{CUR["unit"]}: huruf {"".join(bad)} di "{t}" belum dikenalkan')


# ---------- pembangun soal ----------
class Sess:
    def __init__(self, card=None):
        self.qs = []
        self.cards = card or []

    def add(self, q):
        new = [i for i in q['items'] if i not in TAUGHT]
        if new:
            word_intro = q['type'] == 'L03' or (q['type'] == 'L04' and q.get('layout') == 'picture') or (
                q['type'] in ('L01', 'L02') and all(i.startswith('kana:') for i in new))
            if not word_intro:
                raise SystemExit(f'{CUR["unit"]}: {new} belum dikenalkan sebelum soal {q["type"]}: {q}')
        q['_intro'] = bool(new)
        self.qs.append(q)
        TAUGHT.update(q['items'])
        return q

    def out(self, bare=LESSON_BARE):
        picked = []
        for q in reversed(self.qs):
            if len(picked) >= bare:
                break
            if bare_ok(q):
                picked.append(q)
        if len(picked) < bare:
            raise SystemExit(f'{CUR["unit"]}: soal tanpa bantuan kurang: {[q["type"] for q in self.qs]}')
        ending = [q for q in self.qs if any(q is p for p in picked)]
        rest = [q for q in self.qs if not any(q is p for p in picked)]
        qs = rest + [{**q, 'bare': True} for q in ending]
        d = {}
        if self.cards:
            d['cards'] = self.cards
        d['questions'] = [{'id': f'q{n + 1}', **clean(q)} for n, q in enumerate(qs)]
        return d


def clean(q):
    return {k: v for k, v in q.items() if not k.startswith('_')}


def bare_ok(q):
    if q.get('_intro') or q.get('audioText') or q.get('reading'):
        return False
    return q['type'] in ('L03', 'L04', 'L09') or (q['type'] == 'L06' and 'jp' in q.get('prompt', {}))


def _ok_word(w):
    return unit_index(UNIT_OF.get(w, '')) <= cur()


def other_words(target, n, key, emoji=False, same_pos=True):
    """Pengecoh kata: yang sudah diajarkan didahulukan, dari unit yang sama lebih dulu."""
    seen = {ITEMS[target][key]}
    pool = [w for w in ITEMS if w.startswith('vocab:') and w != target and _ok_word(w)
            and (not emoji or ITEMS[w].get('emoji')) and readable(ITEMS[w]['jp'])]
    if same_pos:
        same = [w for w in pool if POS.get(w) == POS.get(target)]
        pool = same if len(same) >= n else pool
    taught = [w for w in pool if w in TAUGHT]
    # Kata yang belum diajarkan hanya jadi pengecoh kalau kata yang sudah diajarkan belum cukup.
    later = [w for w in pool if w not in TAUGHT and (emoji or UNIT_OF.get(w) == CUR['unit'])]
    random.shuffle(taught)
    random.shuffle(later)
    taught.sort(key=lambda w: 0 if UNIT_OF.get(w) == CUR['unit'] else 1)
    out = []
    for w in taught + later:
        if ITEMS[w][key] in seen:
            continue
        seen.add(ITEMS[w][key])
        out.append(w)
        if len(out) >= n:
            break
    return out


def pic(s, w):
    ds = other_words(w, 3, 'jp', emoji=True, same_pos=False)
    s.add({'type': 'L04', 'layout': 'picture', 'prompt': {'id': ITEMS[w]['meaning']},
           'choices': [ITEMS[w]['jp']] + [ITEMS[d]['jp'] for d in ds], 'answer': ITEMS[w]['jp'], 'items': [w]})


def w_l03(s, w, n=2):
    ds = other_words(w, n, 'meaning')
    s.add({'type': 'L03', 'prompt': {'jp': ITEMS[w]['jp'], 'audioText': ITEMS[w]['audioText']},
           'choices': [ITEMS[w]['meaning']] + [ITEMS[d]['meaning'] for d in ds], 'answer': ITEMS[w]['meaning'],
           'items': [w]})


def w_l04(s, w, n=2):
    ds = other_words(w, n, 'jp')
    s.add({'type': 'L04', 'prompt': {'id': ITEMS[w]['meaning']},
           'choices': [ITEMS[w]['jp']] + [ITEMS[d]['jp'] for d in ds], 'answer': ITEMS[w]['jp'], 'items': [w]})


def intro(s, w):
    (pic if ITEMS[w].get('emoji') else w_l03)(s, w)


SMALL_KANA = 'ゃゅょぁぃぅぇぉャュョァィゥェォ'


def w_l02(s, w, n=2):
    """Dengar satu kata lalu pilih tulisannya. Kata satu suku kata tidak pernah diberi suara."""
    if len([c for c in ITEMS[w]['audioText'] if c not in SMALL_KANA]) <= 1:
        return False
    ds = other_words(w, n, 'jp')
    s.add({'type': 'L02', 'audioText': ITEMS[w]['audioText'],
           'choices': [ITEMS[w]['jp']] + [ITEMS[d]['jp'] for d in ds], 'answer': ITEMS[w]['jp'], 'items': [w]})
    return True


def w_pairs(s, words):
    s.add({'type': 'L05', 'pairs': [[ITEMS[w]['jp'], ITEMS[w]['meaning']] for w in words], 'items': list(words)})


def warmup(s, new):
    """Latihan kata sebelum kalimat untuk pemula: kata baru diulang lewat dengar dan pasangkan bersama kata
    lama, supaya pengguna yang belum tahu bahasa Jepang punya kata dulu sebelum menyusun kalimat."""
    for w in new:
        w_l02(s, w)
    olds = [w for w in other_words(new[0], 4, 'meaning', same_pos=False) if w in TAUGHT and w not in new]
    pairs = list(new) + olds[: max(0, 4 - len(new))]
    if len(pairs) >= 3:
        w_pairs(s, pairs)


def pool_sents(sent, same_unit_first=True):
    """Kalimat lain yang semua butirnya sudah dikenal, untuk pengecoh."""
    allowed = TAUGHT | set(sent.items)
    pool = [x for x in ALL_SENTS if x is not sent and unit_index(x.unit) <= cur() and set(x.items) <= allowed
            and x.jp != sent.jp and x.id != sent.id and readable(x.jp)]
    random.shuffle(pool)
    if same_unit_first:
        pool.sort(key=lambda x: 0 if x.unit == CUR['unit'] else 1)
    return pool


def similar(sent, n, key):
    toks = set(sent.tokens)
    pool = pool_sents(sent)
    pool.sort(key=lambda x: (-len(toks & set(x.tokens)), 0 if x.unit == CUR['unit'] else 1))
    # Kalimat kana dan kalimat berkanji dengan bacaan sama tampil sama setelah dirender, jadi bacaannya juga dicek.
    out, seen, heard = [], {getattr(sent, key)}, {sent.audio}
    for x in pool:
        v = getattr(x, key)
        if v in seen or x.audio in heard:
            continue
        seen.add(v)
        heard.add(x.audio)
        out.append(x)
        if len(out) >= n:
            break
    return out


def s_l03(s, sent, n=2):
    ds = similar(sent, n, 'id')
    s.add({'type': 'L03', 'prompt': {'jp': sent.jp, 'audioText': sent.audio},
           'choices': [sent.id] + [d.id for d in ds], 'answer': sent.id, 'items': sent.items})


def s_l04(s, sent, n=2):
    ds = similar(sent, n, 'jp')
    s.add({'type': 'L04', 'prompt': {'id': sent.id}, 'choices': [sent.jp] + [d.jp for d in ds],
           'answer': sent.jp, 'items': sent.items})


def s_l02(s, sent, n=2):
    ds = similar(sent, n, 'jp')
    s.add({'type': 'L02', 'audioText': sent.audio, 'choices': [sent.jp] + [d.jp for d in ds],
           'answer': sent.jp, 'items': sent.items})


SPARE = {}  # partikel atau kata fungsi pengecoh untuk susun kalimat: tulisan -> pola yang harus sudah diajarkan


def spare(jp, item=None):
    SPARE[jp] = item


def s_build(s, sent):
    """Susun kalimat Jepang dari ubin kata (arti Indonesia di atas)."""
    spares = [p for p, item in SPARE.items() if p not in sent.tokens and (item is None or item in TAUGHT)
              and _usable_token(p) and readable(p)]
    words = [ITEMS[w]['jp'] for w in ITEMS if w.startswith('vocab:') and w in TAUGHT and _ok_word(w)
             and ITEMS[w]['jp'] not in sent.tokens and POS.get(w) != 'x' and readable(ITEMS[w]['jp'])
             and ITEMS[w]['jp'] in DICT]
    random.shuffle(spares)
    random.shuffle(words)
    words.sort(key=lambda t: 0 if UNIT_OF.get(DICT[t].get('item')) == CUR['unit'] else 1)
    distractors = (words[:1] + spares[:1]) if spares else words[:2]
    s.add(extras({'type': 'L06', 'prompt': {'id': sent.id}, 'tokens': sent.tokens, 'distractors': distractors,
                  'items': sent.items}, sent))


def _plain_meaning(w):
    m = ITEMS[w]['meaning']
    return m if re.fullmatch(r'[a-z\-]+', m) and re.fullmatch(r"[a-z\-']+", EN.get(m, '')) else None


def s_trans(s, sent, n=3):
    """Terjemahkan kalimat Jepang dengan bank kata Indonesia. Pengecohnya arti kata yang sudah diajarkan."""
    tokens = id_words(sent.id)
    taken = {w.lower() for w in tokens} | {w.lower() for a in sent.alt for w in a}
    english = {w.lower() for w in EN[bank(sent.id)].replace(' | ', ' ').split()}
    pool = [w for w in ITEMS if w.startswith('vocab:') and w in TAUGHT and _ok_word(w) and _plain_meaning(w)]
    random.shuffle(pool)
    pool.sort(key=lambda w: 0 if UNIT_OF.get(w) == CUR['unit'] else 1)
    words = []
    for w in pool:
        m = _plain_meaning(w)
        if m.lower() in taken or EN[m].lower() in english:
            continue
        taken.add(m.lower())
        english.add(EN[m].lower())
        words.append(m)
        if len(words) >= n:
            break
    if strict():
        tokens = _lower_tiles(sent, tokens)
    q = {'type': 'L06', 'prompt': {'jp': sent.jp, 'audioText': sent.audio}, 'tokens': tokens,
         'distractors': words, 'items': sent.items}
    if sent.alt:
        q['alternatives'] = sent.alt
    s.add(extras(q, sent))


# Kata Indonesia dan Inggris yang tetap berhuruf kapital di bank kata (nama dan sapaan).
PROPER_ID = {'Rina', 'Tanaka', 'Yamada', 'Kim', 'John', 'Sakura', 'Midori', 'Indonesia', 'Jepang', 'Korea', 'Amerika',
             'Inggris', 'Pak', 'Bu', 'Mbak', 'Mas', 'Kak', 'Fukuoka', 'Hakata', 'Atum', 'Miko', 'Ace', 'Mochi', 'Mimi',
             'Yuki', 'Ken', 'Hana', 'Sato', 'Suzuki', 'Andi', 'Dewi', 'Budi'}


PROPER_EN = PROPER_ID | {'Japan', 'Japanese', 'Indonesian', 'Korean', 'English', 'American', 'Mr.', 'Ms.', 'OK'}


def _lower_first(text, proper):
    first, _, rest = text.partition(' ')
    base = first[:-2] if first.endswith("'s") else first
    if base.strip('.,?!') in proper or base.rstrip(',') in ('Mr.', 'Ms.', 'Mrs.') or first == 'I' or first.startswith("I'"):
        return text
    return first[:1].lower() + first[1:] + (' ' + rest if rest else '')


def _lower_tiles(sent, tokens):
    """Bank kata terjemahan tanpa huruf kapital di ubin pertama, supaya urutannya tidak bocor (nama tetap)."""
    tokens = [tokens[0] if tokens[0] in PROPER_ID else tokens[0][:1].lower() + tokens[0][1:]] + tokens[1:]
    english = EN[bank(sent.id)]
    en(' '.join(tokens), ' | '.join(_lower_first(o, PROPER_EN) for o in english.split(' | ')))
    sent.alt = [[a[0] if a[0] in PROPER_ID else a[0][:1].lower() + a[0][1:]] + a[1:] for a in sent.alt]
    for a in sent.alt:
        en(' '.join(a), EN[' '.join(tokens)])
    return tokens


# Kelompok kata utuh untuk soal isi bagian kosong yang menguji pola (bukan kosakata).
FILL_GROUPS = []


def fill_group(*words):
    FILL_GROUPS.append(list(words))


def _fill_choices(sent, blank):
    """Pengecoh untuk satu kata utuh: kelompok kata pola, atau kata sejenis dalam bentuk yang sama."""
    for group in FILL_GROUPS:
        if blank in group:
            usable = [w for w in group if w != blank and w in DICT and _usable_token(w) and readable(w)]
            random.shuffle(usable)
            if len(usable) >= 2:
                return usable[:2]
    entry = DICT[blank]
    item = entry.get('item')
    if not item:
        return None
    form = entry['form']
    pos = POS.get(item)
    cands = []
    for w in ITEMS:
        if not w.startswith('vocab:') or w == item or w not in TAUGHT or not _ok_word(w) or POS.get(w) != pos:
            continue
        if pos == 'v':
            surface = VERBS[w].get(form, (None,))[0] if form != 'masu' else ITEMS[w]['jp']
        elif pos == 'ai':
            surface = ADJ[w].get(form, (None,))[0] if form != 'base' else ITEMS[w]['jp']
        else:
            surface = ITEMS[w]['jp']
        if surface and surface in DICT and surface not in sent.tokens and surface != blank and readable(surface):
            cands.append((w, surface))
    random.shuffle(cands)
    cands.sort(key=lambda c: 0 if UNIT_OF.get(c[0]) == CUR['unit'] else 1)
    out = []
    for _, surface in cands:
        if surface not in out:
            out.append(surface)
        if len(out) >= 2:
            break
    return out if len(out) >= 2 else None


NEEDS = {}


def needs(jp, item):
    """Kata fungsi `jp` baru boleh dipakai sebagai pengecoh setelah butir `item` diajarkan."""
    NEEDS[jp] = item


def _usable_token(tok):
    item = DICT.get(tok, {}).get('item') or NEEDS.get(tok)
    return item is None or item in TAUGHT


def _whole_word(tok):
    return len(tok) >= 2 or bool(KANJI_RE.search(tok))


def fill_blank(sent, prefer=()):
    """Kata yang dikosongkan: kata utuh di kalimat, kata yang sedang dilatih didahulukan."""
    cands = []
    for i, tok in enumerate(sent.tokens):
        if not _whole_word(tok) or DICT[tok].get('pos') == 'name':
            continue
        if sent.tokens.count(tok) > 1:
            continue
        if strict() and tok in DEMO_WORDS and not sent.why:
            continue
        item = DICT[tok].get('item')
        grouped = any(tok in g for g in FILL_GROUPS)
        if not item and not grouped:
            continue
        score = 0 if item in prefer else (1 if item and UNIT_OF.get(item) == CUR['unit'] else 2)
        cands.append((score, random.random(), tok))
    cands.sort()
    for _, _, tok in cands:
        if _fill_choices(sent, tok):
            return tok
    return None


def s_fill(s, sent, blank=None, wrong=None, prefer=()):
    """Isi bagian yang kosong dengan satu kata utuh. Arti kalimat ditampilkan supaya jawabannya pasti."""
    blank = blank or fill_blank(sent, prefer)
    if blank is None:
        return False
    if not _whole_word(blank):
        raise SystemExit(f'bagian kosong harus satu kata utuh: "{blank}" di {sent.jp}')
    wrong = wrong or _fill_choices(sent, blank)
    pos, start = 0, None
    for tok in sent.tokens:
        i = sent.jp.index(tok, pos)
        if tok == blank and start is None:
            start = i
        pos = i + len(tok)
    if start is None:
        raise SystemExit(f'"{blank}" tidak ada di {sent.jp}')
    for w in wrong:
        USED_TOKENS.update(tokenize(w))
    q = {'type': 'L09', 'prompt': {'id': sent.id, 'before': sent.jp[:start], 'after': sent.jp[start + len(blank):]},
         'choices': [blank] + list(wrong), 'answer': blank, 'items': sent.items}
    if sent.why and blank in DEMO_WORDS:
        q['explanation'] = sent.why[0]
    s.add(q)
    return True


PARTICLE_INSTR = 'Pilih partikel yang pas'
en(PARTICLE_INSTR, 'Pick the right particle')


def particle(sent, part, wrong, why, english_why):
    """Soal pilih partikel untuk `extra`: satu partikel di kalimat dikosongkan, pengecohnya partikel yang sering
    tertukar oleh penutur bahasa Indonesia (landasan kurikulum bagian 4). `why` tampil di lembar salah."""
    en(why, english_why)

    def make(s):
        if sent.tokens.count(part) != 1:
            raise SystemExit(f'partikel "{part}" harus muncul tepat sekali di {sent.jp}')
        for w in wrong:
            if w == part or not _usable_token(w):
                raise SystemExit(f'pengecoh partikel "{w}" belum diajarkan ({sent.jp})')
        pos, start = 0, None
        for tok in sent.tokens:
            i = sent.jp.index(tok, pos)
            if tok == part:
                start = i
            pos = i + len(tok)
        s.add({'type': 'L09', 'instruction': PARTICLE_INSTR, 'explanation': why,
               'prompt': {'id': sent.id, 'before': sent.jp[:start], 'after': sent.jp[start + 1:]},
               'choices': [part] + list(wrong), 'answer': part, 'items': sent.items})
    return make


FORM_INSTR = {
    'neg': ('Ubah jadi bentuk negatif', 'Make it negative'),
    'past': ('Ubah jadi bentuk lampau', 'Make it past tense'),
    'pastneg': ('Ubah jadi bentuk lampau negatif', 'Make it past negative'),
    'q': ('Ubah jadi kalimat tanya', 'Make it a question'),
    'invite': ('Ubah jadi ajakan', 'Make it an invitation'),
    'want': ('Ubah jadi keinginan (〜たい)', 'Make it a wish (〜たい)'),
    'please': ('Ubah jadi permintaan (〜てください)', 'Make it a request (〜てください)'),
    'plain': ('Ubah jadi bentuk biasa', 'Make it plain form'),
    'polite': ('Ubah jadi bentuk sopan', 'Make it polite form'),
    'other': ('Pilih bentuk yang pas', 'Pick the right form'),
}
for _k, (_i, _e) in FORM_INSTR.items():
    en(_i, _e)


def s_form(s, src, target, wrong, kind):
    """Ubah bentuk: kalimat asal (dengan artinya) di atas, pilih kalimat hasil ubahannya."""
    instr = FORM_INSTR[kind][0]
    for w in wrong:
        USED_TOKENS.update(tokenize(w))
    s.add({'type': 'L04', 'instruction': instr, 'prompt': {'id': src.id, 'jp': src.jp},
           'choices': [target.jp] + list(wrong), 'answer': target.jp, 'items': target.items})


def scene(s, text, english, sent, wrong):
    en(text, english)
    s.add({'type': 'L04', 'instruction': 'Pilih kalimat yang pas', 'prompt': {'id': text},
           'choices': [sent.jp] + [w.jp for w in wrong], 'answer': sent.jp, 'items': sent.items})


en('Pilih kalimat yang pas', 'Pick the right sentence')
en('Pilih jawaban yang pas', 'Pick the right reply')


# Latar obrolan kucing untuk tiap soal balasan, dipilih dari konteksnya. Konteks baru wajib diberi latar di sini.
SCENES = {'taman', 'sekolah', 'kantor', 'rumah', 'toko', 'stasiun', 'jalan', 'restoran', 'klinik', 'museum',
          'bandara', 'kafe', 'kios'}
OUTFITS = {'jas', 'seragam', 'kemeja', 'celemek', 'jas-putih', 'petugas', 'koper'}
CHATS = []


def said(jp):
    """Kalimat yang sudah ada (dan sudah punya rekaman), dicari dari teks Jepangnya."""
    for sent in ALL_SENTS:
        if sent.jp == jp:
            return sent
    raise SystemExit(f'kalimat obrolan belum ada di pelajaran mana pun: {jp}')


def turn(line, answer, wrong, note=None, english=None, typed=False, also=()):
    """Satu giliran obrolan: lawan bicara mengucapkan `line`, kucingmu membalas `answer`. Giliran ketik boleh
    punya balasan lain yang juga wajar (`also`), supaya ketikan itu tidak dikoreksi ke contoh utama."""
    pick = lambda value: value if isinstance(value, S) else said(value)  # noqa: E731
    if also and not typed:
        raise SystemExit(f'balasan lain hanya untuk giliran ketik: {also}')
    return {'line': pick(line), 'answer': pick(answer), 'wrong': [pick(w) for w in wrong],
            'note': note, 'english': english, 'typed': typed, 'also': [pick(a) for a in also]}


def chat(uid, scene, intro, english_intro, turns, me=None, them=None, offered=True):
    """Naskah obrolan unit `uid`: satu tempat, satu peran lawan bicara, dan giliran yang saling menyambung.
    `intro` menjelaskan tempat dan peranmu; catatan tiap giliran (`note`) hanya fakta yang perlu untuk menjawab
    giliran itu. `{nama}` di teks diganti nama kucing lawan bicara. Kalimatnya hanya boleh memakai butir unit ini dan
    sebelumnya, karena obrolan baru terbuka setelah pelajaran percakapan unit ini selesai. `offered=False` menyimpan
    naskah di spesifikasi tapi tidak menulisnya ke content/chats.json (ritme kegiatan, PRD Tegami 5.3)."""
    if scene not in SCENES:
        raise SystemExit(f'{uid}: latar {scene} tidak dikenal')
    for outfit in (me, them):
        if outfit and outfit not in OUTFITS:
            raise SystemExit(f'{uid}: pakaian {outfit} tidak dikenal')
    index = UNITS.index(uid)
    later = {i for u in UNITS[index + 1:] for i in UNIT_ITEMS.get(u, [])}
    earlier = {i for u in UNITS[:index + 1] for i in UNIT_ITEMS.get(u, [])}
    out = []
    for n, t in enumerate(turns):
        for sent in [t['line'], t['answer'], *t['wrong']]:
            bad = [i for i in sent.items if i in later and i not in earlier]
            if bad:
                raise SystemExit(f'{uid}: obrolan memakai butir unit sesudahnya {bad}: {sent.jp}')
        if t['answer'].jp in [w.jp for w in t['wrong']] or len(t['wrong']) != 2:
            raise SystemExit(f'{uid}: pengecoh obrolan harus dua dan berbeda dari jawaban: {t["answer"].jp}')
        note = t['note'] or ''
        if note:
            en(note, t['english'] or '')
        q = {'id': f't{n + 1}', 'type': 'L04', 'prompt': {'id': note, 'jp': t['line'].jp},
             'choices': [t['answer'].jp] + [w.jp for w in t['wrong']], 'answer': t['answer'].jp,
             'items': t['answer'].items}
        if t['typed']:
            q['typed'] = True
        if t['also']:
            q['accept'] = [a.jp for a in t['also']]
        out.append(q)
    en(intro, english_intro)
    outfits = {k: v for k, v in (('me', me), ('them', them)) if v}
    if not offered:
        return
    CHATS.append({'unit': uid, 'scene': scene, 'intro': intro, **({'outfits': outfits} if outfits else {}),
                  'turns': out})

# ---------- cerita bergambar (tugas 22) ----------
STORIES = []
STORY_CATS = {'me', 'atum', 'miko', 'ace', 'mochi'}
STORY_MOODS = {'idle', 'happy', 'sad', 'sleep', 'cheer'}


def line(who, jp, meaning=None, english=None):
    """Satu gelembung cerita. Kalimatnya diambil dari pelajaran (`said`) supaya ada rekamannya; kalimat baru boleh
    ditulis dengan arti, tapi tetap hanya memakai butir yang sudah diajarkan."""
    if who not in STORY_CATS:
        raise SystemExit(f'pembicara cerita tidak dikenal: {who}')
    sent = jp if isinstance(jp, S) else next((x for x in ALL_SENTS if x.jp == jp), None)
    if sent is None:
        if not meaning:
            raise SystemExit(f'kalimat cerita baru butuh arti: {jp}')
        sent = S(jp, meaning, english)
    return {'who': who, 'sent': sent}


def panel(scene, caption, english_caption, cats, lines, outfits=None):
    """Satu panel: latar, narasi singkat, kucing yang tampil {nama: suasana hati}, dan gelembungnya."""
    if scene not in SCENES:
        raise SystemExit(f'latar cerita tidak dikenal: {scene}')
    for who, mood in cats.items():
        if who not in STORY_CATS or mood not in STORY_MOODS:
            raise SystemExit(f'kucing atau suasana hati cerita tidak dikenal: {who} {mood}')
    for outfit in (outfits or {}).values():
        if outfit not in OUTFITS:
            raise SystemExit(f'pakaian cerita tidak dikenal: {outfit}')
    en(caption, english_caption)
    return {'scene': scene, 'caption': caption, 'cats': cats, 'lines': lines, 'outfits': outfits or {}}


def ask(prompt, english, answer, english_answer, wrong):
    """Pertanyaan pemahaman dalam bahasa Indonesia; `wrong` berisi (teks, terjemahan)."""
    en(prompt, english)
    en(answer, english_answer)
    for text, eng in wrong:
        en(text, eng)
    choices = [answer] + [text for text, _ in wrong]
    if len(set(choices)) != len(choices):
        raise SystemExit(f'pilihan pertanyaan cerita kembar: {choices}')
    return {'prompt': prompt, 'choices': choices, 'answer': answer}


def story(uid, title, english_title, panels, questions, offered=True):
    """Cerita unit `uid`: 4 sampai 6 panel dan 2 sampai 3 pertanyaan. Hanya memakai butir unit ini dan
    sebelumnya, karena cerita terbuka setelah ulangan unitnya lulus."""
    if not 4 <= len(panels) <= 6 or not 2 <= len(questions) <= 3:
        raise SystemExit(f'{uid}: cerita harus 4-6 panel dan 2-3 pertanyaan')
    known = {i for u in UNITS[:UNITS.index(uid) + 1] for i in UNIT_ITEMS.get(u, [])}
    en(title, english_title)
    out = []
    for p in panels:
        lines_out = []
        for ln in p['lines']:
            bad = [i for i in ln['sent'].items if i not in known]
            if bad:
                raise SystemExit(f'{uid}: cerita memakai butir yang belum diajarkan {bad}: {ln["sent"].jp}')
            lines_out.append({'who': ln['who'], 'jp': ln['sent'].jp, 'audioText': ln['sent'].audio,
                              'meaning': ln['sent'].id, 'items': ln['sent'].items})
        cats = [{'who': who, 'mood': mood, **({'outfit': p['outfits'][who]} if who in p['outfits'] else {})}
                for who, mood in p['cats'].items()]
        out.append({'scene': p['scene'], 'caption': p['caption'], 'cats': cats, 'lines': lines_out})
    if offered:
        STORIES.append({'unit': uid, 'title': title, 'panels': out, 'questions': questions})


def reply(s, who, english, line, answer, wrong):
    """Soal balasan: seseorang mengucapkan `line`, pengguna memilih balasan kalimat utuh."""
    en(who, english)
    s.add({'type': 'L04', 'instruction': 'Pilih jawaban yang pas', 'prompt': {'id': who, 'jp': line.jp},
           'choices': [answer.jp] + [w.jp for w in wrong], 'answer': answer.jp, 'items': answer.items})


def card(title, body, english_body, examples, english_title=None):
    en(body, english_body)
    if re.search(r'[A-Za-z]', title):
        en(title, english_title or _translate_pattern_title(title))
    return [{'kind': 'pattern', 'title': title, 'body': body,
             'examples': [{'jp': e.jp, 'meaning': e.id, 'audioText': e.audio} for e in examples]}]


# ---------- resep sesi ----------
KINDS = ['build', 'fill', 'pick', 'trans', 'listen', 'fill', 'build', 'meaning', 'pick', 'trans', 'listen', 'fill']


def _can(kind, sent):
    if kind == 'build':
        return 2 <= len(sent.tokens) <= 9
    if kind == 'trans':
        return 2 <= len(id_words(sent.id)) <= 9
    if kind == 'listen':
        return len(sent.audio) > 2
    return True


def _ask(s, kind, sent, prefer):
    if kind == 'build':
        s_build(s, sent)
    elif kind == 'trans':
        s_trans(s, sent)
    elif kind == 'fill':
        return s_fill(s, sent, prefer=prefer)
    elif kind == 'pick':
        s_l04(s, sent)
    elif kind == 'listen':
        s_l02(s, sent)
    else:
        s_l03(s, sent)
    return True


# Pertemuan kata (landasan kurikulum bagian 7): tiap kata baru dipakai di minimal 3 sesi dalam 12 sesi
# sejak dikenalkan. SEEN mencatat nomor sesi tempat kata muncul; sesi berikutnya memakai lagi kata yang
# masih jarang lewat kalimat yang semua butirnya sudah dikenal.
SEEN = {}
CLOCK = [0]
RECYCLE_MAX = 3
RECYCLE_WINDOW = 12
RECYCLE_KINDS = ['pick', 'fill', 'meaning']


def _record(qs):
    for q in qs:
        for i in q['items']:
            if i.startswith('vocab:'):
                seen = SEEN.setdefault(i, [])
                if not seen or seen[-1] != CLOCK[0]:
                    seen.append(CLOCK[0])
    CLOCK[0] += 1


def _recycle(s, new, sents, used, asked):
    now = CLOCK[0]
    mine = {i for x in sents for i in x.items}
    thin = [w for w, seen in SEEN.items()
            if len(seen) < 3 and now - seen[0] <= RECYCLE_WINDOW and w not in new and w not in mine]
    thin.sort(key=lambda w: (len(SEEN[w]), SEEN[w][0]))
    added = 0
    for w in thin:
        if added >= RECYCLE_MAX:
            break
        if any(w in q['items'] for q in s.qs):
            continue
        pool = [x for x in ALL_SENTS if w in x.items and known(x.items) and 0 <= unit_index(x.unit) <= cur()
                and readable(x.jp)]
        random.shuffle(pool)
        pool.sort(key=lambda x: (used[x.jp], len(x.tokens)))
        kind = RECYCLE_KINDS[added % len(RECYCLE_KINDS)]
        for sent in pool:
            k = next((k for k in [kind] + RECYCLE_KINDS if _can(k, sent) and (k, sent.jp) not in asked), None)
            if k and _ask(s, k, sent, [w]):
                used[sent.jp] += 1
                asked.add((k, sent.jp))
                added += 1
                break


WORD_KINDS = ['meaning', 'pick', 'listen']


def _word_fill(s, new, target, asked):
    """Kota pemula: kalau kalimat belum cukup, sisa sesi diisi soal kata yang hurufnya sudah dikenal."""
    uid = CUR['unit']
    city_units = [u for u in UNITS if UNIT_CITY.get(u) == UNIT_CITY.get(uid)]
    pool = [w for u in city_units for w in UNIT_WORDS.get(u, []) if w in TAUGHT and readable(ITEMS[w]['jp'])]
    pool.sort(key=lambda w: (0 if w in new else 1 if UNIT_OF.get(w) == uid else 2, len(SEEN.get(w, [])),
                             random.random()))
    for kind in WORD_KINDS * 4:
        if len(s.qs) >= target and sum(bare_ok(q) for q in s.qs) >= LESSON_BARE:
            return
        if len(s.qs) >= target and kind == 'listen':
            continue
        for w in pool:
            if (kind, w) in asked or not other_words(w, 1, 'jp' if kind != 'meaning' else 'meaning'):
                continue
            if kind == 'meaning':
                w_l03(s, w)
            elif kind == 'pick':
                w_l04(s, w)
            elif not w_l02(s, w):
                continue
            asked.add((kind, w))
            break


def sesi(new=(), sents=(), card=None, fills=(), forms=(), extra=(), target=TARGET, gentle=False, kana='', tasks=()):
    """Satu sesi: kenalkan kata baru (maksimal 3), kenalkan pola lewat arti kalimat, lalu latihan kalimat.

    `fills`: (kalimat, kata kosong, [pengecoh]) yang ditentukan sendiri. `forms`: (asal, hasil, [pengecoh], jenis).
    `extra`: fungsi soal situasi atau balasan, misalnya lambda s: reply(s, ...).
    Di kota pemula, kata baru diulang dulu (`warmup`) sebelum kalimat. `gentle`: tanpa susun kalimat dan
    terjemahan, untuk sesi paling awal. `kana`: huruf yang dikenalkan lebih dulu walau belum dipakai sesi ini.
    """
    if len(new) > INTRO_MAX:
        raise SystemExit(f'{CUR["unit"]}: paling banyak {INTRO_MAX} kata baru per sesi: {new}')
    if strict():
        return strict_sesi(new, sents, card, fills, extra, tasks, target)
    s = Sess(card)
    if letters_mode():
        texts = [ITEMS[w]['jp'] for w in new] + [x.jp for x in sents]
        texts += [e['jp'] for c in (card or []) for e in c['examples']]
        teach_letters(s, texts, kana)
        if not kana_mode():
            target += len(s.qs)  # soal huruf di LETTER_UNITS menambah sesi, tidak mengganti soal kalimat
    for w in new:
        intro(s, w)
    if new and kana_mode():
        warmup(s, list(new))
    sents = list(sents)
    for sent in sents:
        if any(i not in TAUGHT for i in sent.items):
            fresh = [i for i in sent.items if i not in TAUGHT]
            if any(not i.startswith('pattern:') for i in fresh):
                raise SystemExit(f'{CUR["unit"]}: kata {fresh} di "{sent.jp}" belum dikenalkan di awal sesi')
            s_l03(s, sent)
    for f in fills:
        s_fill(s, *f)
    for f in forms:
        s_form(s, *f)
    for e in extra:
        e(s)
    used = Counter(q['prompt']['jp'] for q in s.qs if q['type'] == 'L03')
    asked = {('meaning', q['prompt']['jp']) for q in s.qs if q['type'] == 'L03'}
    _recycle(s, new, sents, used, asked)
    i = 0
    guard = 0
    while len(s.qs) < target and guard < 200:
        guard += 1
        kind = KINDS[i % len(KINDS)]
        i += 1
        if gentle and kind in ('build', 'trans'):
            kind = 'pick' if i % 2 else 'meaning'
        ready = [x for x in sents if known(x.items) and _can(kind, x) and (kind, x.jp) not in asked
                 and readable(x.jp)]
        ready.sort(key=lambda x: (used[x.jp], random.random()))
        for sent in ready:
            if _ask(s, kind, sent, new):
                used[sent.jp] += 1
                asked.add((kind, sent.jp))
                break
    if kana_mode():
        kind_of = {'L03': 'meaning', 'L04': 'pick', 'L02': 'listen'}
        _word_fill(s, new, target, {(kind_of[q['type']], q['items'][0]) for q in s.qs
                                    if q['type'] in kind_of and len(q['items']) == 1})
    if letters_mode():
        check_letters(s.qs, card or [])
    if len(s.qs) < target:
        raise SystemExit(f'{CUR["unit"]}: sesi kurang soal ({len(s.qs)})')
    _record(s.qs)
    return s.out()


# ---------- penyusun sesi kota strict (Pedoman G4, G7, G16, G19, G20) ----------
# Sesi kota `strict` disusun dengan kuota golongan soal (pengenalan, pemahaman, produksi, tugas) sesuai G19, batas
# pemakaian per butir dan per kalimat sesuai G16, dan soal bukti (tugas) di sesi terakhir tiap paw sesuai G4.
# pedoman.py tetap memeriksa hasil akhirnya; penyusun ini berusaha supaya pemeriksaan itu lolos.
STRICT_MIX = {
    'sesi1': ((25, 35), (35, 45), (15, 25), (0, 10)),
    'sesi2': ((10, 20), (25, 35), (30, 40), (15, 25)),
    'paw4': ((0, 10), (20, 30), (20, 30), (40, 50)),
    'ulangan': ((0, 15), (25, 35), (20, 30), (30, 100)),
}
STRICT_SEEN = set()  # butir yang sudah muncul di soal pelajaran kota strict
UNIT_SENT_USE = {}  # unit -> Counter kalimat di soal pelajaran
PAW_SENTS = {}  # (unit, pelajaran) -> kalimat yang sudah dipakai di paw itu
TASK_ITEMS = {}  # fungsi tugas -> (butir, kalimat jawaban)
DEMO_WORDS = ('これ', 'それ', 'あれ', 'この', 'その', 'あの', 'ここ', 'そこ', 'あそこ')
RECYCLE_STRICT = 2


def _fits(n, counts, ranges):
    tol = 50 / n
    return all(lo - tol <= c * 100 / n <= hi + tol for c, (lo, hi) in zip(counts, ranges))


def _quota(role, n, n_new, n_tasks, need_tasks):
    """Jumlah soal pengenalan, pemahaman, produksi, dan tugas untuk `n` soal (tanpa huruf)."""
    ranges = STRICT_MIX[role]
    mids = [(lo + hi) / 2 if hi < 100 else lo + 6 for lo, hi in ranges]
    best = None
    for i in range(n_new, n + 1):
        for t in range(need_tasks, min(n_tasks, n - i) + 1):
            for p in range(0, n - i - t + 1):
                c = n - i - t - p
                if not _fits(n, (i, c, p, t), ranges):
                    continue
                dev = sum(abs(x * 100 / n - m) for x, m in zip((i, c, p, t), mids))
                dev += 12 * max(0, min(2 * n_new, n) - i)
                if best is None or dev < best[0]:
                    best = (dev, (i, c, p, t))
    if not best:
        raise SystemExit(f'{CUR["unit"]} paw {CUR["lesson"]} sesi {CUR["sess"] + 1}: kuota {role} tidak bisa '
                         f'dipenuhi ({n} soal, {n_new} kata baru, {n_tasks} tugas, butuh {need_tasks})')
    return best[1]


def _near(a, b):
    """Dua tulisan Jepang hampir sama: hanya beda です, はい, tanda baca, urutan, atau yang satu memuat yang lain."""
    def key(t):
        return re.sub(r'[。、？！…「」\s]', '', t)
    ka, kb = key(a), key(b)
    if not ka or not kb:
        return False
    strip_ = lambda t: ''.join(sorted(t.replace('はい', '').replace('です', '')))
    return strip_(ka) == strip_(kb) or ka in kb or kb in ka


def _norm_id(text):
    return re.sub(r'[^\w ]', '', text.lower()).strip()


def _strict_similar(sent, n, key):
    """Pengecoh kalimat untuk kota strict: sudah dikenal, tidak hampir sama, dan artinya berbeda."""
    out = []
    for x in similar(sent, 12, key):
        if _norm_id(x.id) == _norm_id(sent.id) or _near(x.jp, sent.jp):
            continue
        if any(_near(x.jp, o.jp) or _norm_id(x.id) == _norm_id(o.id) for o in out):
            continue
        out.append(x)
        if len(out) >= n:
            break
    return out


def _sq(s, kind, sent, prefer=()):
    """Satu soal kalimat untuk kota strict. False kalau bentuk soal ini tidak bisa dibuat untuk kalimat itu."""
    if kind in ('meaning', 'pick', 'listen'):
        key = 'id' if kind == 'meaning' else 'jp'
        ds = _strict_similar(sent, 2, key)
        if len(ds) < 2:
            return False
        if kind == 'meaning':
            q = {'type': 'L03', 'prompt': {'jp': sent.jp, 'audioText': sent.audio},
                 'choices': [sent.id] + [d.id for d in ds], 'answer': sent.id}
        elif kind == 'pick':
            q = {'type': 'L04', 'prompt': {'id': sent.id}, 'choices': [sent.jp] + [d.jp for d in ds], 'answer': sent.jp}
        else:
            q = {'type': 'L02', 'audioText': sent.audio, 'choices': [sent.jp] + [d.jp for d in ds], 'answer': sent.jp}
        if sent.context and kind == 'pick':
            q['context'] = sent.context[0]
        q['items'] = sent.items
        s.add(q)
        return True
    if kind == 'fill':
        return s_fill(s, sent, prefer=prefer)
    if kind == 'build':
        s_build(s, sent)
        return True
    if kind == 'trans':
        s_trans(s, sent)
        return True
    raise SystemExit(f'bentuk soal tidak dikenal: {kind}')


def _strict_can(kind, sent):
    if not _can(kind, sent):
        return False
    if kind == 'build':
        one = len(id_words(sent.id)) <= 2 and sent.tokens[-1:] == ['です']
        return not (one and not sent.context and not sent.alt_jp)
    if kind == 'fill':
        return fill_blank(sent) is not None
    if kind == 'trans':
        return sum(1 for w in TAUGHT if w.startswith('vocab:') and _plain_meaning(w)) >= 3
    return True


def _known_others(w, n, key, emoji=False):
    """Kata lain yang sudah dikenal sebagai pengecoh (G20 no. 9), sejenis dulu, dari unit yang sama dulu."""
    pool = [x for x in ITEMS if x.startswith('vocab:') and x != w and x in TAUGHT
            and (not emoji or ITEMS[x].get('emoji')) and ITEMS[x][key] != ITEMS[w][key]
            and not _near(ITEMS[x]['jp'], ITEMS[w]['jp']) and not _same_sense(x, w)]
    random.shuffle(pool)
    pool.sort(key=lambda x: (POS.get(x) != POS.get(w), UNIT_OF.get(x) != CUR['unit']))
    out, seen = [], set()
    for x in pool:
        if ITEMS[x][key] in seen:
            continue
        seen.add(ITEMS[x][key])
        out.append(x)
        if len(out) >= n:
            break
    return out


SYNONYMS = [{'terima kasih', 'makasih'}, {'permisi', 'maaf'}, {'bukan', 'tidak'}]


def _senses(w):
    out = set()
    for part in re.sub(r'\([^)]*\)', '', ITEMS[w]['meaning']).split(','):
        part = part.strip().lower()
        if part:
            out.add(part)
            for g in SYNONYMS:
                if part in g:
                    out |= g
    return out


def _same_sense(a, b):
    """Dua kata yang artinya bertumpuk (terima kasih dan makasih) tidak saling jadi pengecoh (G20 no. 7)."""
    return bool(_senses(a) & _senses(b))


def _intro_strict(s, w):
    """Kenalkan kata: gambar kalau ada cukup kata bergambar yang sudah dikenal, selain itu soal arti."""
    if ITEMS[w].get('emoji'):
        ds = _known_others(w, 3, 'jp', emoji=True)
        if len(ds) >= 2:
            s.add({'type': 'L04', 'layout': 'picture', 'prompt': {'id': ITEMS[w]['meaning']},
                   'choices': [ITEMS[w]['jp']] + [ITEMS[d]['jp'] for d in ds], 'answer': ITEMS[w]['jp'],
                   'items': [w]})
            return 'pic'
    ds = [x for x in other_words(w, 8, 'meaning') if not _same_sense(x, w)][:2]
    s.add({'type': 'L03', 'prompt': {'jp': ITEMS[w]['jp'], 'audioText': ITEMS[w]['audioText']},
           'choices': [ITEMS[w]['meaning']] + [ITEMS[d]['meaning'] for d in ds], 'answer': ITEMS[w]['meaning'],
           'items': [w]})
    return 'meaning'


def _word_q(s, w, done=()):
    """Soal kata kedua (dengar atau arti) atau soal ingat kata lama. False kalau tidak ada bentuk yang bisa."""
    syll = len([c for c in ITEMS[w]['audioText'] if c not in SMALL_KANA])
    order = ['listen', 'pick', 'meaning']
    random.shuffle(order)
    order.sort(key=lambda k: (k in done, k != 'listen'))
    for kind in order:
        if kind == 'listen' and syll > 1:
            ds = _known_others(w, 2, 'jp')
            if len(ds) >= 2:
                s.add({'type': 'L02', 'audioText': ITEMS[w]['audioText'],
                       'choices': [ITEMS[w]['jp']] + [ITEMS[d]['jp'] for d in ds], 'answer': ITEMS[w]['jp'],
                       'items': [w]})
                return True
        elif kind == 'pick':
            ds = _known_others(w, 2, 'jp')
            if len(ds) >= 2:
                s.add({'type': 'L04', 'prompt': {'id': ITEMS[w]['meaning']},
                       'choices': [ITEMS[w]['jp']] + [ITEMS[d]['jp'] for d in ds], 'answer': ITEMS[w]['jp'],
                       'items': [w]})
                return True
        elif kind == 'meaning' and 'meaning' not in done:
            ds = _known_others(w, 2, 'meaning')
            if len(ds) >= 2:
                s.add({'type': 'L03', 'prompt': {'jp': ITEMS[w]['jp'], 'audioText': ITEMS[w]['audioText']},
                       'choices': [ITEMS[w]['meaning']] + [ITEMS[d]['meaning'] for d in ds],
                       'answer': ITEMS[w]['meaning'], 'items': [w]})
                return True
    return False


class _Budget:
    """Batas G16 di satu sesi: kata dan pola lama 4 soal, pola baru 6 soal, kalimat 2 kali (dan 4 kali per unit)."""

    def __init__(self, new_pats):
        self.cnt = Counter()
        self.new_pats = set(new_pats)
        self.sent = Counter()
        self.kinds = set()

    def ok(self, items, jp=None, kind=None):
        for i in items:
            if i.startswith('kana:'):
                continue
            if self.cnt[i] + 1 > (6 if i in self.new_pats else 4):
                return False
        if jp:
            if self.sent[jp] >= 2 or (kind, jp) in self.kinds:
                return False
            if UNIT_SENT_USE.get(CUR['unit'], Counter())[jp] + self.sent[jp] + 1 > 4:
                return False
        return True

    def take(self, items, jp=None, kind=None):
        for i in items:
            self.cnt[i] += 1
        if jp:
            self.sent[jp] += 1
            self.kinds.add((kind, jp))


def task(fn, items, jp):
    TASK_ITEMS[fn] = (list(items), jp)
    return exam_extra(fn)


def R(who, english, line, answer, wrong):
    """Soal tugas balasan: `who` mengucapkan `line`, pengguna memilih balasan `answer`."""
    return task(lambda s: reply(s, who, english, line, answer, wrong), answer.items, answer.jp)


def SC(text, english, answer, wrong):
    """Soal tugas situasi: "Kamu ... Kamu bilang ...", pengguna memilih kalimat `answer`."""
    return task(lambda s: scene(s, text, english, answer, wrong), answer.items, answer.jp)


def _role():
    if CUR['lesson'] == 4:
        return 'paw4'
    return 'sesi1' if CUR['sess'] == 0 else 'sesi2'


def _thin(w):
    seen = SEEN.get(w, [])
    return len(seen) < 3 and CLOCK[0] - seen[0] <= RECYCLE_WINDOW if seen else False


def strict_sesi(new, sents, card, fills, extra, tasks, target):
    uid, li = CUR['unit'], CUR['lesson']
    role = _role()
    last = CUR['sess'] == CUR['nsess'] - 1
    where = f'{uid} paw {li} sesi {CUR["sess"] + 1}'
    s = Sess(card)
    sents = list(sents)
    teach_letters_strict(s, [ITEMS[w]['jp'] for w in new], [x.jp for x in sents])
    letter_qs = list(s.qs)
    s.qs = []
    n = target - len(letter_qs)
    new_pats = [i for x in sents for i in x.items if i.startswith('pattern:') and i not in STRICT_SEEN]
    new_pats = list(dict.fromkeys(new_pats))
    fresh = [w for w in new if w not in STRICT_SEEN] + new_pats
    if li < 4 and not fresh:
        raise SystemExit(f'{where}: sesi tanpa butir baru (G16)')
    need = 2 if last else 0
    qi, qc, qp, qt = _quota(role, n, len(new), len(tasks), need)
    b = _Budget(new_pats)
    unit_use = UNIT_SENT_USE.setdefault(uid, Counter())
    paw_used = PAW_SENTS.setdefault((uid, li), set())
    # Tugas dipesan dulu supaya batas butir dan kalimatnya terhitung.
    chosen_tasks = []
    for fn in tasks:
        items, jp = TASK_ITEMS[fn]
        if len(chosen_tasks) < qt and b.ok(items, jp, 'task'):
            b.take(items, jp, 'task')
            chosen_tasks.append(fn)
    if len(chosen_tasks) < qt:
        raise SystemExit(f'{where}: soal tugas yang muat batas G16 kurang ({len(chosen_tasks)} dari {qt})')
    # 1. Kenalkan kata baru.
    intro_kind = {}
    for w in new:
        intro_kind[w] = _intro_strict(s, w)
        b.take([w])
    seconds = max(0, min(len(new), qi - len(new)))
    extra_i = qi - len(new) - seconds
    sent_second = []
    for k, w in enumerate(new):
        if k < seconds and _word_q(s, w, {intro_kind[w]}):
            b.take([w])
        else:
            sent_second.append(w)
            if k < seconds:
                qc += 1  # belum ada cukup kata dikenal untuk pengecoh: soal keduanya jadi soal kalimat
    intro_block = list(s.qs)
    s.qs = []
    # 2. Pemahaman: pola baru dulu lewat arti kalimat, kata yang belum dapat soal kedua, lalu kalimat lain.
    pool = list(sents)
    recycled = [x for x in ALL_SENTS if x not in pool and x.unit in UNITS[max(0, cur() - 2):cur() + 1]
                and known(x.items) and UNIT_CITY.get(x.unit) == UNIT_CITY[uid]]
    random.shuffle(recycled)
    rec_used = [0]

    def pick(kind, need_items=(), allow_new=False):
        cands = [x for x in pool + recycled if (allow_new or known(x.items)) and _strict_can(kind, x)
                 and b.ok(x.items, x.jp, kind) and all(i in x.items for i in need_items)]
        if rec_used[0] >= RECYCLE_STRICT and any(x in pool for x in cands):
            cands = [x for x in cands if x in pool]
        if not cands:
            return None
        thin = {w for w in SEEN if _thin(w)}
        cands.sort(key=lambda x: (b.sent[x.jp], role == 'sesi2' and x.jp in paw_used, x not in pool,
                                  -len(thin & set(x.items)), unit_use[x.jp], random.random()))
        return cands

    def ask(kind, need_items=(), allow_new=False, prefer=()):
        for x in pick(kind, need_items, allow_new) or []:
            if _sq(s, kind, x, prefer):
                b.take(x.items, x.jp, kind)
                if x not in pool:
                    rec_used[0] += 1
                return x
        return None

    comp_kinds = ['meaning', 'listen', 'pick']
    done_c = 0
    for pat in new_pats:
        if not ask('meaning', [pat], allow_new=True):
            raise SystemExit(f'{where}: tidak ada kalimat untuk mengenalkan {pat}')
        done_c += 1
    for w in sent_second:
        if done_c >= qc:
            break
        if ask('listen' if done_c % 2 == 0 else 'meaning', [w]) or ask('meaning', [w]) or ask('pick', [w]):
            done_c += 1
    k = 1
    guard = 0
    while done_c < qc and guard < 30:
        guard += 1
        kind = comp_kinds[k % 3]
        k += 1
        if ask(kind) or ask('meaning') or ask('pick') or ask('listen'):
            done_c += 1
        else:
            break
    if done_c < qc:
        raise SystemExit(f'{where}: kalimat untuk soal pemahaman kurang ({done_c} dari {qc}); {b.cnt.most_common(5)}')
    comp_block = list(s.qs)
    s.qs = []
    # 3. Pengenalan tambahan: pasangkan (sesi 2 ke atas) atau ingat kata lama yang masih jarang.
    for _ in range(extra_i):
        olds = [w for w in UNIT_WORDS.get(uid, []) + UNIT_WORDS.get(UNITS[cur() - 1] if cur() else uid, [])
                if w in STRICT_SEEN and w not in new and b.ok([w]) and w not in COLLECT.get(UNIT_OF.get(w), [])]
        olds = list(dict.fromkeys(olds))
        olds.sort(key=lambda w: (len(SEEN.get(w, [])), random.random()))
        if role != 'sesi1' and not any(q['type'] == 'L05' for q in s.qs) and len(olds) >= 3:
            ws = olds[:4]
            w_pairs(s, ws)
            b.take(ws)
            continue
        for w in olds:
            if _word_q(s, w):
                b.take([w])
                break
        else:
            raise SystemExit(f'{where}: tidak ada kata lama untuk soal pengenalan tambahan')
    i_block = list(s.qs)
    s.qs = []
    # 4. Produksi: soal buatan spesifikasi dulu, lalu isi kosong dan susun (L06 paling banyak 3).
    for f in fills:
        s_fill(s, *f)
        b.take(s.qs[-1]['items'])
    for e in extra:
        e(s)
        b.take(s.qs[-1]['items'])
    l06 = 0
    plan = ['fill', 'build', 'fill', 'trans', 'fill', 'build']
    k = 0
    guard = 0
    while len(s.qs) < qp and guard < 30:
        guard += 1
        kind = plan[k % len(plan)]
        k += 1
        if kind in ('build', 'trans') and l06 >= 3:
            kind = 'fill'
        x = ask(kind, prefer=new)
        if not x and kind != 'fill':
            x = ask('fill', prefer=new)
            kind = 'fill' if x else kind
        if not x and kind == 'fill' and l06 < 3:
            x = ask('build') or ask('trans')
            kind = 'build' if x else kind
        if not x:
            break
        if s.qs[-1]['type'] == 'L06':
            l06 += 1
    if len(s.qs) < qp:
        raise SystemExit(f'{where}: kalimat untuk soal produksi kurang ({len(s.qs)} dari {qp}); {b.cnt.most_common(5)}')
    prod_block = list(s.qs)
    s.qs = []
    for fn in chosen_tasks:
        fn(s)
    task_block = list(s.qs)
    # Urutan: huruf, kata baru, pemahaman (diselingi pengenalan tambahan), produksi, tugas.
    middle = list(comp_block)
    for q in i_block:
        middle.insert(random.randint(min(len(middle), len(new_pats)), len(middle)), q)
    order = letter_qs + intro_block + middle + prod_block + task_block
    for _ in range(6):
        s.qs = list(order)
        out = s.out()
        try:
            _spread(out['questions'], where)
            break
        except SystemExit as e:
            # Soal huruf tetap di depan, jadi kalimat yang sedikit tidak bisa lagi dipisah oleh soal huruf:
            # ganti satu soal kalimat yang terulang dengan soal kata (bentuk kata tidak dihitung sebagai kalimat).
            if 'terlalu dekat' not in str(e) or not _swap_dup(order, set(range(len(letter_qs + intro_block))), new, b):
                raise
    for q in out['questions']:
        jp = _q_sent(q)
        if jp:
            unit_use[jp] += 1
            paw_used.add(jp)
        STRICT_SEEN.update(q['items'])
    _record(s.qs)
    LESSON_SESSIONS[uid] = LESSON_SESSIONS.get(uid, 0) + 1
    return out


LESSON_SESSIONS = {}
_SENT_BY_JP = {}


def _q_sent(q):
    """Kalimat (teks Jepang) yang ditanyakan soal ini; sama dengan pedoman._sent_jp."""
    if not _SENT_BY_JP or len(_SENT_BY_JP) != len(ALL_SENTS):
        _SENT_BY_JP.clear()
        for x in ALL_SENTS:
            _SENT_BY_JP.setdefault(x.jp, x)
    t, p = q['type'], q.get('prompt', {})
    if t == 'L03':
        jp = p.get('jp')
    elif t == 'L02':
        jp = q.get('answer')
    elif t == 'L04':
        jp = q.get('answer') if 'id' in p and q.get('layout') != 'picture' else None
    elif t == 'L06':
        jp = p['jp'] if 'jp' in p else ''.join(q.get('tokens', []))
    elif t == 'L09':
        jp = p.get('before', '') + q.get('answer', '') + p.get('after', '')
    else:
        jp = None
    return jp if jp in _SENT_BY_JP else None


def _swap_dup(order, keep, words, b):
    """Ganti satu soal kalimat yang dipakai dua kali (bukan soal huruf, kenalan, atau tanpa bantuan) dengan soal kata."""
    uses = Counter(_q_sent(q) for q in order if _q_sent(q))
    for n in range(len(order) - 1, -1, -1):
        q = order[n]
        jp = _q_sent(q)
        if n in keep or not jp or uses[jp] < 2 or bare_ok(q) and q['type'] in ('L09', 'L06'):
            continue
        for w in words:
            if not b.ok([w]):
                continue
            tmp = Sess()
            if _word_q(tmp, w) and not any(x['type'] == tmp.qs[0]['type'] and x['items'] == tmp.qs[0]['items']
                                          and x.get('answer') == tmp.qs[0].get('answer') for x in order):
                tmp.qs[0]['_intro'] = False
                b.take([w])
                order[n] = tmp.qs[0]
                return True
    return False


def _spread(qs, where):
    """Kalimat yang sama dua kali di satu sesi harus berjarak lebih dari 3 soal (G16). Soal tanpa bantuan tetap di
    akhir; soal lain disusun ulang secara acak dengan syarat kata dan pola baru tetap dikenalkan lebih dulu."""
    def gaps_ok(seq):
        pos = {}
        for n, q in enumerate(seq):
            jp = _q_sent(q)
            if jp:
                if jp in pos and n - pos[jp] <= 3:
                    return False
                pos[jp] = n
        return True

    if gaps_ok(qs):
        return _renumber(qs)
    tail = [q for q in qs if q.get('bare')]
    head = [q for q in qs if not q.get('bare')]
    # Soal huruf baru tetap di awal sesi, sebelum soal kata dan kalimat, dalam urutan dikenalkannya.
    lead = [q for q in head if q['items'] and all(i.startswith('kana:') for i in q['items'])]
    head = [q for q in head if not any(q is x for x in lead)]
    for _ in range(3000):
        rest = list(head)
        seq = list(lead)
        while rest:
            random.shuffle(rest)
            for q in rest:
                trial = seq + [q]
                if not _order_ok(trial):
                    continue
                jp = _q_sent(q)
                if jp and any(_q_sent(x) == jp for x in trial[-4:-1]):
                    continue
                seq = trial
                rest.remove(q)
                break
            else:
                break
        if not rest and gaps_ok(seq + tail) and _order_ok(seq + tail):
            qs[:] = seq + tail
            return _renumber(qs)
    raise SystemExit(f'{where}: kalimat yang sama terlalu dekat dan tidak bisa dipisah')


def _renumber(qs):
    for n, q in enumerate(qs):
        q['id'] = f'q{n + 1}'


def _first_use(qs, n):
    seen = set()
    for q in qs[:n]:
        seen.update(q['items'])
    return any(i not in seen and i not in STRICT_SEEN for i in qs[n]['items'])


def _order_ok(qs):
    """Kata baru pertama muncul di soal kenalan kata (gambar atau arti kata), pola baru di soal arti kalimat."""
    seen = set(STRICT_SEEN)
    for q in qs:
        for i in q['items']:
            if i in seen or i.startswith('kana:'):
                continue
            if i.startswith('pattern:'):
                if q['type'] != 'L03':
                    return False
            elif not ((q['type'] == 'L04' and q.get('layout') == 'picture')
                      or (q['type'] == 'L03' and q['prompt'].get('jp') == ITEMS[i]['jp'])):
                return False
        if q['type'] in ('L02', 'L04') and not all(i.startswith('kana:') for i in q['items']):
            for c in q.get('choices', []):
                if c != q.get('answer') and any(i not in seen and i not in q['items'] for i in _choice_items(c)):
                    return False
        seen.update(q['items'])
    return True


_CHOICE_ITEMS = {}


def _choice_items(text):
    if text not in _CHOICE_ITEMS:
        try:
            parts = segment(text)
        except SystemExit:
            parts = []
        _CHOICE_ITEMS[text] = [DICT[t]['item'] for t, k in parts
                               if k == 'w' and (DICT.get(t, {}).get('item') or '').startswith('vocab:')]
    return _CHOICE_ITEMS[text]


# ---------- unit ----------
# Cadangan: unit yang urutan acaknya menghasilkan sesi yang melanggar batas kalimat (dihitung tanpa tanda baca)
# diberi garam supaya disusun ulang.
SEED_SALT = {'f-u6': '-c'}


def unit(uid, stage, title, english_title, goal, english_goal, lessons):
    """Mulai unit. `lessons`: empat (judul, judul Inggris, jenis)."""
    CUR['unit'] = uid
    CUR['stage'] = stage
    CUR['lesson'] = 0
    if KANJI_START not in UNITS and uid != KANJI_START:
        PRE_KANJI.add(uid)
    UNITS.append(uid)
    STAGES.setdefault(stage, []).append(uid)
    UNIT_CITY[uid] = STAGE_CITY[stage]
    en(title, english_title)
    en(goal, english_goal)
    for lt, le, _ in lessons:
        en(lt, le)
    UNIT_META[uid] = (stage, title, goal, lessons)
    OUT['units'][uid] = {'id': uid, 'lessons': []}
    UNIT_EXTRA[uid] = []
    UNIT_ITEMS[uid] = []
    random.seed(f'atum-{uid}{SEED_SALT.get(uid, "")}')


def lesson(*sessions):
    """Tambah satu pelajaran (tiga sesi) ke unit yang sedang ditulis. Sesi dibuat berurutan."""
    uid = CUR['unit']
    CUR['lesson'] += 1
    lid = f'{uid}-l{CUR["lesson"]}'
    before = set(TAUGHT)
    out = []
    CUR['nsess'] = len(sessions)
    for n, make in enumerate(sessions):
        CUR['sess'] = n
        out.append(make() if callable(make) else make)
    OUT['units'][uid]['lessons'].append({'id': lid, 'sessions': out})
    UNIT_ITEMS[uid] += [i for i in ITEMS if i in TAUGHT - before]


def exam_extra(fn):
    """Soal situasi atau balasan yang juga dipakai di ulangan unit dan ujian tahap."""
    UNIT_EXTRA[CUR['unit']].append(fn)
    return fn


def strip(q, prefix, n):
    return {'id': f'{prefix}{n + 1}', **clean(q)}


def _mixed(s, sents, plan, prefer=()):
    pool = list(sents)
    random.shuffle(pool)
    used = Counter()
    asked = set()
    for kind in plan:
        ready = [x for x in pool if known(x.items) and _can(kind, x) and (kind, x.jp) not in asked
                 and readable(x.jp)]
        ready.sort(key=lambda x: (used[x.jp], random.random()))
        for sent in ready:
            if _ask(s, kind, sent, prefer):
                used[sent.jp] += 1
                asked.add((kind, sent.jp))
                break


KANJI_PER_UNIT = 8
# Kanji dikenalkan bertahap: sedikit di unit pertama yang berkanji, lalu naik sampai KANJI_PER_UNIT.
KANJI_RAMP = {'h-u1': 3, 'h-u2': 5, 'h-u3': 7}
KANJI_CARRY = []


def end_unit():
    """Tutup unit: semua kata unit harus sudah diajarkan, lalu buat ulangan unit (16 soal)."""
    uid = CUR['unit']
    if (LETTER_UNITS and uid == LETTER_UNITS[-1]) or uid == KANA_END:
        left = [c for c in LETTER_QUEUE if c not in KANA_TAUGHT]
        if left:
            raise SystemExit(f'{uid}: kana belum semua dikenalkan: {"".join(left)}')
    missing = [w for w in UNIT_WORDS.get(uid, []) if w not in TAUGHT and w not in COLLECT.get(uid, [])]
    if missing:
        raise SystemExit(f'{uid}: kata belum diajarkan: {missing}')
    if len(OUT['units'][uid]['lessons']) != 4:
        raise SystemExit(f'{uid}: harus 4 pelajaran')
    # Kanji daftar N5 (butir kanji lama) yang muncul di kalimat unit ini masuk papan kanji unit ini.
    # Kanji lain tetap tampil dengan furigana tapi tidak dipelajari di tab Huruf.
    forms = [f for f, u in KANJI_FORMS.values() if u == uid]
    # Unit sebelum kanji dimulai tetap mengumpulkan kanji dari spesifikasinya, supaya kanji kata yang baru dipelajari
    # di sana (angka, jam, hari) jadi kanji pertama yang dikenalkan begitu kanji dimulai.
    texts = [x.jp if uid in PRE_KANJI else render_text(x.jp, uid) for x in UNIT_SENTS.get(uid, [])] + forms
    for text in texts:
        for ch in KANJI_RE.findall(text):
            if f'kanji:{ch}' in OLD_ITEMS or f'kanji:{ch}' in ITEMS:
                kanji(ch)
    # Urutan belajar di tab Huruf mengikuti kemunculan pertama di kalimat unit (一 dulu, baru 本).
    seen = ''.join(texts)
    fresh = sorted(UNIT_KANJI.get(uid, []), key=lambda k: (seen.find(k[6:]) % (len(seen) + 1)))
    # Paling banyak KANJI_PER_UNIT kanji baru per unit di tab Huruf (landasan dan tugas 19). Kelebihannya, misalnya
    # angka dan nama hari yang muncul bersamaan di Unit 3, dipelajari di unit berikutnya; kalimatnya tetap
    # memakai kanji itu dengan furigana.
    queue = KANJI_CARRY + fresh
    limit = 0 if uid in PRE_KANJI else KANJI_RAMP.get(uid, KANJI_PER_UNIT)
    UNIT_KANJI[uid], KANJI_CARRY[:] = queue[:limit], queue[limit:]
    for k in UNIT_KANJI[uid]:
        UNIT_OF[k] = uid
    UNIT_ITEMS[uid] = list(dict.fromkeys(UNIT_ITEMS[uid] + UNIT_KANJI.get(uid, [])))
    random.seed(f'atum-{uid}-ulangan')
    if strict():
        _strict_test(uid)
        return
    s = Sess()
    words = list(UNIT_WORDS[uid])
    random.shuffle(words)
    w_l04(s, words[0])
    w_l03(s, words[1], 3)
    extras = list(UNIT_EXTRA[uid])
    random.shuffle(extras)
    for e in extras[:2]:
        e(s)
    sents = [x for x in UNIT_SENTS[uid] if known(x.items)]
    _mixed(s, sents, ['fill', 'build', 'pick', 'listen', 'trans', 'meaning', 'build', 'fill', 'listen', 'pick'])
    bare_from = len(s.qs)
    _mixed(s, sents, ['fill', 'pick', 'trans'])
    for q in s.qs[bare_from:]:
        q['bare'] = True
    _record(s.qs)
    OUT['units'][uid]['test'] = {'id': f'{uid}-test', 'passScore': 0.8,
                                 'questions': [strip(q, 't', n) for n, q in enumerate(s.qs)]}


TEST_SIZE = 16


def _strict_test(uid):
    """Ulangan unit kota strict (G4, G19, G22): 16 soal, minimal 30% tugas, dan mulai unit ketiga kota 20 sampai 30%
    soal dari dua unit sebelumnya (kumulatif)."""
    city_units = [u for u in UNITS if UNIT_CITY[u] == UNIT_CITY[uid]]
    prev = city_units[max(0, city_units.index(uid) - 2):city_units.index(uid)] if city_units.index(uid) >= 2 else []
    s = Sess()
    used = set()
    words = [w for w in UNIT_WORDS[uid] if w in TAUGHT and w not in COLLECT.get(uid, [])]
    random.shuffle(words)
    for w in words:
        if _word_q(s, w, {'listen', 'meaning'}):
            break
    else:
        raise SystemExit(f'{uid}: ulangan tanpa soal kata')

    def sents_of(units):
        out = [x for u in units for x in UNIT_SENTS.get(u, []) if known(x.items) and x.jp not in used]
        random.shuffle(out)
        return out

    def ask(units, kinds):
        for kind in kinds:
            for x in sents_of(units):
                if _strict_can(kind, x) and _sq(s, kind, x):
                    used.add(x.jp)
                    return
        raise SystemExit(f'{uid}: ulangan kehabisan kalimat untuk {kinds}')

    own_c = ['meaning', 'listen', 'pick', 'listen', 'meaning']
    own_p = ['fill', 'build', 'fill', 'trans']
    if prev:
        own_c, own_p = own_c[:4], own_p[:3]
    for kind in own_c:
        ask([uid], [kind, 'meaning', 'pick'])
    if prev:
        ask(prev, ['listen', 'meaning', 'pick'])
    for kind in own_p:
        ask([uid], [kind, 'fill', 'build', 'trans'])
    if prev:
        ask(prev, ['fill', 'build'])
    def distinct(fns, n):
        out = []
        for fn in fns:
            jp = TASK_ITEMS.get(fn, (0, None))[1]
            if jp not in used:
                used.add(jp)
                out.append(fn)
            if len(out) >= n:
                break
        return out

    tasks = list(UNIT_EXTRA[uid])
    random.shuffle(tasks)
    old = [fn for u in prev for fn in UNIT_EXTRA[u]]
    random.shuffle(old)
    picked = distinct(tasks, 4 if prev else 6) + distinct(old, 2)
    if len(picked) < 6:
        raise SystemExit(f'{uid}: ulangan butuh 6 soal tugas, ada {len(picked)}')
    random.shuffle(picked)
    for fn in picked:
        fn(s)
    qs = s.qs
    for q in qs[-3:]:
        q['bare'] = True
    _record(qs)
    OUT['units'][uid]['test'] = {'id': f'{uid}-test', 'passScore': 0.8,
                                 'questions': [strip(q, 't', n) for n, q in enumerate(qs)]}


STAGE_META = {}
# Kota: tiap tahap milik satu kota. Nomor tahap dan unit yang tampil dihitung per kota, id tahapnya tetap global.
STRICT_CITIES = set()  # kota yang ditolak build bila melanggar Pedoman (pedoman.py)
CITIES = {}
CITY_STAGES = {}
STAGE_CITY = {}
UNIT_CITY = {}


def city(cid, name, kanji, kana, summary, english_summary, beginner=False, level=None, can=(), strict=False,
         sessions=None, kana_end=None):
    """Mulai kota baru. Tahap yang ditulis sesudahnya masuk kota ini. `beginner`: huruf dikenalkan di pelajaran.

    `level`: (nama tingkat, terjemahan) dan `can`: 3 sampai 5 (kemampuan, terjemahan) untuk kartu kota.
    """
    CUR['city'] = cid
    if strict:
        STRICT_CITIES.add(cid)
    if sessions:
        LETTER_PLAN[cid] = sessions  # laju huruf (teach_letters_strict)
    if kana_end:
        global KANA_END
        KANA_END = kana_end
    if beginner:
        KANA_CITIES.add(cid)
    CITIES[cid] = {'id': cid, 'name': name, 'kanji': kanji, 'kana': kana, 'summary': summary}
    if level:
        CITIES[cid]['level'] = level[0]
        en(*level)
    if can:
        if not 3 <= len(can) <= 5:
            raise SystemExit(f'{cid}: kemampuan kota harus 3 sampai 5')
        CITIES[cid]['canDo'] = [text for text, _ in can]
        for pair in can:
            en(*pair)
    CITY_STAGES.setdefault(cid, [])
    en(summary, english_summary)


def stage_number(sid):
    """Nomor tahap di dalam kotanya (tahap pertama Hiroshima adalah Tahap 1)."""
    return CITY_STAGES[STAGE_CITY[sid]].index(sid) + 1


def unit_number(uid):
    cid = UNIT_CITY[uid]
    return [u for u in UNITS if UNIT_CITY[u] == cid].index(uid) + 1


def _stage_city(sid):
    cid = CUR.get('city') or 'fukuoka'
    if cid not in CITIES:
        raise SystemExit(f'tahap {sid}: kota belum ditulis lewat city()')
    STAGE_CITY[sid] = cid
    if sid not in CITY_STAGES[cid]:
        CITY_STAGES[cid].append(sid)


def stage(sid, title, english_title, summary, english_summary, badge):
    _stage_city(sid)
    STAGE_META[sid] = (title, summary, badge)
    en(title, english_title)
    en(summary, english_summary)
    n = stage_number(sid)
    en(f'Ujian Tahap {n}', f'Stage {n} exam')


def stage_exam(sid):
    """Ujian tahap 18 soal dari kalimat dan situasi kedua unit di tahap itu."""
    uids = STAGES[sid]
    CUR['unit'] = uids[-1]
    random.seed(f'atum-tahap-{sid}')
    s = Sess()
    extras = [e for u in uids for e in UNIT_EXTRA[u]]
    random.shuffle(extras)
    for e in extras[:4]:
        e(s)
    words = [w for u in uids for w in UNIT_WORDS[u] if w not in COLLECT.get(u, [])]
    random.shuffle(words)
    w_l04(s, words[0])
    # Gerbang kana: ujian tahap yang menamatkan kana ikut menguji baca huruf yang baru dikenalkan di tahap itu.
    fresh_letters = [c for u in uids for c in UNIT_LETTERS.get(u, []) if u in LETTER_UNITS]
    if not fresh_letters and STAGE_CITY[sid] not in KANA_CITIES and KANJI_START not in UNITS:
        # Sejak kana tamat di Fukuoka, ujian gerbang kana (sebelum kanji dimulai) mengulang huruf yang paling akhir
        # dikenalkan: huruf gabungan dan katakana bertitik.
        fresh_letters = [c for c in KANA_TAUGHT[-60:]]
    for c in random.sample(fresh_letters, min(GATE_LETTERS, len(fresh_letters))):
        _letter_read(s, c)
    sents = [x for u in uids for x in UNIT_SENTS[u] if known(x.items)]
    _mixed(s, sents, ['fill', 'build', 'pick', 'listen', 'trans', 'meaning', 'build', 'fill', 'listen', 'pick',
                      'meaning'])
    bare_from = len(s.qs)
    _mixed(s, sents, ['fill', 'pick', 'trans', 'meaning'])
    for q in s.qs[bare_from:]:
        q['bare'] = True
    exam_id = f'tahap-{sid}-ujian'
    OUT['exams'][exam_id] = {'id': exam_id, 'passScore': 0.8,
                             'questions': [strip(q, 'e', n) for n, q in enumerate(s.qs)]}


CHECKPOINT_SIZE = 6


def checkpoint(sid):
    """Pos tes penempatan satu tahap: 6 soal, separuhnya dari tiap unit tahap itu.

    Tiap soal menguji satu pola yang pertama kali diajarkan di unit itu (pola awal, tengah, dan akhir unit),
    memakai kalimat dari pelajaran unit itu sendiri, jadi isinya sesuai konteks pelajarannya.
    """
    uids = STAGES[sid]
    CUR['unit'] = uids[-1]
    random.seed(f'atum-penempatan-{sid}')
    s = Sess()
    per = CHECKPOINT_SIZE // len(uids)
    used = set()
    plans = []
    for uid in uids:
        pats = [i for i in UNIT_ITEMS[uid] if i.startswith('pattern:')]
        if not pats:
            # Unit ungkapan (salam, terima kasih) diwakili kata unit itu yang dipakai di kalimatnya.
            said_items = {i for x in UNIT_SENTS[uid] for i in x.items}
            pats = [i for i in UNIT_ITEMS[uid] if i.startswith('vocab:') and i in said_items]
        if not pats:
            raise SystemExit(f'pos {sid}: {uid} tidak punya pola atau kata baru')
        chosen = []
        for k in range(per):
            pat = pats[round(k * (len(pats) - 1) / max(1, per - 1))]
            pool = [x for x in UNIT_SENTS[uid] if known(x.items) and x.jp not in used]
            cands = [x for x in pool if pat in x.items] or pool
            cands.sort(key=lambda x: (len(x.items), random.random()))
            if not cands:
                raise SystemExit(f'pos {sid}: {uid} kehabisan kalimat')
            used.add(cands[0].jp)
            chosen.append(cands[0])
        plans.append(chosen)
    kinds = ['meaning', 'fill', 'listen', 'pick', 'fill', 'meaning']
    for r in range(per):
        for k, chosen in enumerate(plans):
            sent = chosen[r]
            order = kinds[(r + per * k) % len(kinds):] + kinds[:(r + per * k) % len(kinds)]
            for kind in dict.fromkeys(order):
                if not _can(kind, sent):
                    continue
                if kind == 'fill':
                    if s_fill(s, sent):
                        break
                elif kind == 'listen':
                    s_l02(s, sent, 3)
                    break
                elif kind == 'pick':
                    s_l04(s, sent, 3)
                    break
                else:
                    s_l03(s, sent, 3)
                    break
            else:
                raise SystemExit(f'pos {sid}: tidak ada bentuk soal untuk "{sent.jp}"')
    if len(s.qs) != CHECKPOINT_SIZE:
        raise SystemExit(f'pos {sid}: harus {CHECKPOINT_SIZE} soal, ada {len(s.qs)}')
    OUT['checkpoints'].append({'stage': sid, 'unit': uids[-1],
                               'questions': [strip(q, f't{sid}-k', i) for i, q in enumerate(s.qs)]})


# ---------- paket fokus ----------
def focus_begin(requires):
    """Mulai menulis paket fokus: kata baru dicatat di unit `requires` dan butir yang dikenal sampai unit itu."""
    CUR['unit'] = requires
    CUR['focus'] = True
    CUR['saved'] = set(TAUGHT)
    TAUGHT.clear()
    for u in UNITS[:unit_index(requires) + 1]:
        TAUGHT.update(UNIT_ITEMS[u])


def focus(reason, title, english_title, goal, english_goal, l1, l2):
    """Paket fokus dua pelajaran (masing-masing tiga sesi, argumen `sesi`). Dipanggil setelah focus_begin."""
    uid = f'fokus-{reason}'
    requires = CUR['unit']
    before = set(TAUGHT)
    random.seed(f'atum-{uid}')
    en(title, english_title)
    en(goal, english_goal)
    data = {'id': uid, 'lessons': [{'id': f'{uid}-l1', 'sessions': [sesi(**k) for k in l1]},
                                   {'id': f'{uid}-l2', 'sessions': [sesi(**k) for k in l2]}]}
    new_items = [i for i in ITEMS if i in TAUGHT - before]
    OUT['focus'].append((data, {
        'id': uid, 'reason': reason, 'requires': requires, 'stage': UNIT_META[requires][0], 'order': 0,
        'code': 'Fokus', 'title': title, 'goal': goal, 'romajiMode': 'always', 'items': new_items,
        'lessons': [
            {'id': f'{uid}-l1', 'title': 'Kata baru', 'kind': 'kata', 'sessions': 3, 'playableSessions': 3},
            {'id': f'{uid}-l2', 'title': 'Pakai dalam kalimat', 'kind': 'pola', 'sessions': 3, 'playableSessions': 3},
        ],
        'test': {'id': f'{uid}-test', 'title': '', 'playable': False},
    }))
    TAUGHT.clear()
    for u in UNITS[:unit_index(requires) + 1]:
        TAUGHT.update(UNIT_ITEMS[u])


def focus_end():
    CUR.pop('focus', None)
    TAUGHT.clear()
    TAUGHT.update(CUR.pop('saved'))


en('Kata baru', 'New words')
en('Pakai dalam kalimat', 'Use them in sentences')
en('Fokus', 'Focus')


# ---------- ubah bentuk otomatis ----------
COPULA = {'pos': 'です', 'neg': 'じゃないです', 'past': 'でした', 'pastneg': 'じゃなかったです'}
VERB_FORM = {'pos': 'masu', 'neg': 'masen', 'past': 'mashita', 'pastneg': 'masendeshita'}
ADJ_FORM = {'pos': 'base', 'neg': 'kunai', 'past': 'katta', 'pastneg': 'kunakatta'}
FORM_PAT = {}


def form_pattern(family, form, item):
    """Bentuk `form` dari keluarga `family` ('noun', 'verb', 'adj') baru dipakai setelah pola `item` diajarkan."""
    FORM_PAT[(family, form)] = item


class Var:
    """Kalimat hasil ubah bentuk. Hanya dipakai sebagai pilihan jawaban, jadi tidak punya arti sendiri."""

    def __init__(self, jp, pats=()):
        self.jp = jp
        self.tokens = tokenize(jp)
        USED_TOKENS.update(self.tokens)
        vocab = [DICT[t]['item'] for t in self.tokens if DICT[t].get('item') and DICT[t]['item'].startswith('vocab:')]
        self.items = list(dict.fromkeys(list(pats) + vocab))


def _family(parts):
    """Letak predikat di akhir kalimat dan keluarganya: (indeks bagian, keluarga, bentuk sekarang, butir)."""
    idx = [i for i, (_, kind) in enumerate(parts) if kind == 'w']
    while idx and parts[idx[-1]][0] in ('か', 'よ', 'ね'):
        idx.pop()
    if not idx:
        return None
    last = idx[-1]
    tok = parts[last][0]
    if tok in COPULA.values():
        form = next(k for k, v in COPULA.items() if v == tok)
        prev = parts[idx[-2]][0] if len(idx) > 1 else None
        entry = DICT.get(prev, {})
        if entry.get('pos') == 'ai' and tok == 'です':
            aform = next((k for k, v in ADJ_FORM.items() if v == entry['form']), None)
            return (idx[-2], 'adj', aform, entry['item']) if aform else None
        return last, 'noun', form, None
    entry = DICT.get(tok, {})
    if entry.get('pos') == 'v':
        form = next((k for k, v in VERB_FORM.items() if v == entry['form']), None)
        return (last, 'verb', form, entry['item']) if form else None
    return None


def _surface(family, form, item):
    if family == 'noun':
        return COPULA[form]
    if family == 'verb':
        return VERBS[item]['masu'][0] if form == 'pos' else VERBS[item][VERB_FORM[form]][0]
    return ITEMS[item]['jp'] if form == 'pos' else ADJ[item][ADJ_FORM[form]][0]


def _rebuild(parts, at, surface):
    return ''.join(surface if i == at else t for i, (t, _) in enumerate(parts))


def _toggle_q(text):
    body = text.rstrip('。')
    return (body[:-1] if body.endswith('か') else body + 'か') + '。'


def _swapped(jp):
    """Kalimat berbentuk sama dengan satu kata diganti kata sekelompok (pekerjaan, negara, kata tunjuk, waktu,
    tempat), jadi artinya lain tapi kalimatnya tetap wajar. Kata lain tidak diganti supaya tidak muncul kalimat
    ngawur seperti うちを飲みます."""
    toks = tokenize(jp)
    cands = []
    for tok in toks:
        group = next((g for g in FILL_GROUPS if tok in g), None)
        if not group or toks.count(tok) > 1:
            continue
        subs = [w for w in group if w != tok and w in DICT and _usable_token(w) and w not in toks]
        if subs:
            item = DICT[tok].get('item')
            cands.append((0 if item and UNIT_OF.get(item) == CUR['unit'] else 1, random.random(), tok, subs))
    out = []
    for _, _, tok, subs in sorted(cands):
        random.shuffle(subs)
        out += [''.join(sub if t == tok else t for t, _ in segment(jp)) for sub in subs]
    return out


def _form_wrong(src, target, variants, kind):
    """Dua pengecoh ubah bentuk: bentuk lain yang sudah diajarkan, kalimat sekelompok yang artinya berubah, lalu
    versi tanya kalimat asal. Kalimat asal sendiri tidak pernah jadi pilihan, karena membingungkan."""
    fallback = [_toggle_q(src.jp)] if kind != 'q' else []
    pool = variants[:1] + _swapped(target) + variants[1:] + fallback
    wrong = [w for w in dict.fromkeys(pool) if w not in (src.jp, target)]
    if len(wrong) < 2:
        raise SystemExit(f'pengecoh ubah bentuk kurang untuk "{target}"')
    return wrong[:2]


def change(src, kind):
    """Soal ubah bentuk otomatis: positif, negatif, lampau, lampau negatif, atau jadi kalimat tanya."""
    def make(s):
        parts = segment(src.jp)
        if kind == 'q':
            target = _toggle_q(src.jp)
            fam = _family(parts)
            variants = []
            if fam:
                at, family, form, item = fam
                # Bentuk lain tetap kalimat berita, supaya jelas bukan kalimat tanya.
                for other in ('neg', 'pos', 'past'):
                    pat = FORM_PAT.get((family, other))
                    if other != form and (other == 'pos' or pat in TAUGHT):
                        variants.append(_rebuild(parts, at, _surface(family, other, item)))
            pats = [i for i in src.items if i.startswith('pattern:')] + [FORM_PAT.get(('q', 'q'))]
            s_form(s, src, Var(target, [p for p in pats if p]), _form_wrong(src, target, variants, 'q'), 'q')
            return
        fam = _family(parts)
        if not fam:
            raise SystemExit(f'tidak bisa mengubah bentuk "{src.jp}"')
        at, family, form, item = fam
        if form == kind:
            raise SystemExit(f'"{src.jp}" sudah berbentuk {kind}')
        target = _rebuild(parts, at, _surface(family, kind, item))
        variants = []
        # Lampau negatif juga negatif dan juga lampau, jadi tidak dipakai sebagai pengecoh keduanya.
        skip = {kind, form} | ({'pastneg'} if kind in ('neg', 'past') else set())
        for other in ('pos', 'neg', 'past', 'pastneg'):
            pat = FORM_PAT.get((family, other))
            if other not in skip and (other == 'pos' or pat in TAUGHT):
                variants.append(_rebuild(parts, at, _surface(family, other, item)))
        own = {v for (f, _), v in FORM_PAT.items() if f == family}
        pats = [i for i in src.items if i.startswith('pattern:') and i not in own]
        if FORM_PAT.get((family, kind)):
            pats.append(FORM_PAT[(family, kind)])
        s_form(s, src, Var(target, pats), _form_wrong(src, target, variants, kind), kind)
    return make


def change_to(src, kind, target, wrong, pats=()):
    """Soal ubah bentuk dengan hasil dan pengecoh yang ditulis sendiri."""
    return lambda s: s_form(s, src, Var(target, list(pats) + [i for i in src.items if i.startswith('pattern:')]),
                            wrong, kind)
