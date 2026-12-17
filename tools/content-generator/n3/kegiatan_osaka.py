"""Obrolan, cerita, surat, dan tiket Osaka yang langsung tersambung ke tahap Paw (keputusan pemilik 8 Desember 2026:
"Sambungkan ke tahap Paw", tanpa unit lama baru).

Osaka tidak punya unit lama, jadi kalimat kegiatan tidak bisa diperiksa terhadap butir unit. Di sini kamus pelajaran
(core.DICT) dipinjam sementara dan ditambah kata Paw 1–108 serta bentuk kanji yang sudah berlaku, lalu setiap kalimat
dipotong dan ditolak kalau memuat kata, pola, atau kanji yang belum diajarkan sampai Paw pemicunya. Tambahan kamus
dibuang lagi setelah selesai, supaya isi kota lain tidak berubah.

Ritme per tahap peta Paw (sama dengan Kobe, delapan dari dua belas tahap): obrolan terbuka setelah Paw pertama tahap,
cerita setelah Paw kedua, dan surat setelah tahapnya selesai.
"""
from contextlib import contextmanager
import re

import core
from ejaan import level_kanji

FIRST = 97
# Tahap peta Paw Osaka yang punya kegiatan; tahap lama 34..41 (kartu kota) dipetakan berurutan ke tahap ini.
_LEGACY_LETTER_STAGES = [2, 3, 5, 6, 8, 9, 11, 12]
ACTIVITY_STAGES = list(range(1, 13))
LETTER_STAGE = {
    **{34 + i: k for i, k in enumerate(_LEGACY_LETTER_STAGES)},
    **{5000 + k: k for k in ACTIVITY_STAGES if k not in _LEGACY_LETTER_STAGES},
}
CHAT_PAWS = [f'paw-{FIRST + 2 * (k - 1)}' for k in ACTIVITY_STAGES]
STORY_PAWS = [f'paw-{FIRST + 2 * (k - 1) + 1}' for k in ACTIVITY_STAGES]
LETTER_LIMIT = {sid: f'paw-{FIRST + 2 * k - 1}' for sid, k in LETTER_STAGE.items()}
NAMES = [('おおさか', 'おおさか', 'Osaka')]
# Potongan tata bahasa dan tasrif yang tidak punya butir sendiri (di Paw ditulis sebagai teks tetap di luar slot kata):
# boleh muncul tanpa butir, sama seperti teks tetap templat Paw. Kata isi tetap harus kata yang sudah diajarkan.
GRAMMAR = {
    'たまりません': 'tidak tahan (ingin sekali)', 'ついで': 'sekalian', 'がち': 'cenderung', 'さえ': 'bahkan',
    'たいして': 'tidak begitu', 'わけにはいきません': 'tidak boleh begitu saja', 'こそ': 'justru', 'わりに': 'dibanding',
    'だらけ': 'penuh dengan', 'とたん': 'begitu (langsung)', 'いわれました': 'dikatakan', 'なろう': 'mari menjadi', 'くせに': 'padahal',
}


# Koreksi bacaan kanji kontekstual khusus audioText (karena kamus Paw mendaftarkan bacaan pertama: 時=じ, 日=にち, 何=なに).
AUDIO_READINGS = (
    ('つかれた時', 'つかれたとき'),
    ('ねびきの日', 'ねびきのひ'),
    ('何でも', 'なんでも'),
    ('寒い日', 'さむいひ'),
    ('四月', 'しがつ'),
    ('七月', 'しちがつ'),
    ('九月', 'くがつ'),
    ('今夜', 'こんや'),
    ('今朝', 'けさ'),
)
_TRAIL_PUNCT_RE = re.compile(r'[、。？！]+$')


def audio_kana(text, name_tag='{nama}'):
    """Kana untuk audioText; `{nama}` dipertahankan berikut tanda baca pemisah tepat sebelumnya."""
    for src, dst in AUDIO_READINGS:
        text = text.replace(src, dst)
    parts = text.split(name_tag)
    out = []
    for i, p in enumerate(parts):
        if not p:
            out.append('')
            continue
        k = core.kana_of(p)
        if i < len(parts) - 1:
            m = _TRAIL_PUNCT_RE.search(p.rstrip())
            if m:
                k += m.group(0)[-1]
        out.append(k)
    return name_tag.join(out).strip('、。？！ ')


def paw_num(paw_id):
    return int(paw_id.split('-')[1])


class Kamus:
    """Kata Paw dan bentuk kanji untuk memeriksa kalimat kegiatan Osaka."""

    def __init__(self, paws):
        self.first = {}      # id butir kata Paw -> nomor Paw yang pertama mengenalkannya
        self.app_id = {}     # kunci kata -> id yang dipakai aplikasi (Paw terakhir yang memuat kunci itu)
        self.surfaces = {}   # tulisan -> (kana, id butir)
        self.patterns = {}   # kunci pola -> nomor Paw
        self.kanji = {}      # kanji Osaka -> nomor Paw
        for paw in paws:
            for word in paw.get('words', []):
                self.app_id[word['key']] = f"vocab:{paw['id']}:{word['key']}"
        for paw in paws:
            n = paw_num(paw['id'])
            for word in paw.get('words', []):
                item = self.app_id[word['key']]
                self.first.setdefault(item, n)
                meaning = word.get('meaning')
                meaning = meaning.get('id', '') if isinstance(meaning, dict) else (meaning or '')
                for surface in [word['jp'], *word.get('spellings', [])]:
                    self.surfaces.setdefault(surface, (word['jp'], item, meaning))
            for key in paw.get('patterns', {}):
                self.patterns.setdefault(key, n)
            if n >= FIRST:
                for carrier in paw.get('carriers', []):
                    self.kanji.setdefault(carrier['char'], n)
        self.base_kanji = set(level_kanji()) - set(self.kanji)
        self.gloss = {}      # token kalimat kegiatan -> entri glossary.json (bacaan ketuk di obrolan, cerita, surat)
        self.collect = None  # daftar temuan saat menyisir semua naskah sekaligus (alat bantu, bukan build)

    def fail(self, message):
        if self.collect is None:
            raise SystemExit(message)
        self.collect.append(message)

    @contextmanager
    def active(self):
        """Pasang kata Paw dan bentuk kanji ke kamus pelajaran selama blok ini saja."""
        added = []

        def put(jp, entry):
            if jp not in core.DICT:
                core.DICT[jp] = entry
                added.append(jp)

        for kana, (form, _) in list(core.KANJI_FORMS.items()):
            if kana in core.DICT:
                put(form, dict(core.DICT[kana]))
        for surface, (kana, item, meaning) in self.surfaces.items():
            put(surface, {'kana': kana, 'romaji': core.romaji_of(kana), 'meaning': meaning, 'en': '', 'item': item,
                          'pos': 'n', 'form': 'base', 'gloss': False})
        for jp, meaning in GRAMMAR.items():
            put(jp, {'kana': jp, 'romaji': core.romaji_of(jp), 'meaning': meaning, 'en': '', 'item': None,
                     'pos': 'aux', 'form': 'base', 'gloss': False})
        for jp, kana, romaji in NAMES:
            put(jp, {'kana': kana, 'romaji': romaji.lower(), 'meaning': romaji, 'en': romaji, 'item': None,
                     'pos': 'name', 'form': 'base', 'gloss': False})
        try:
            yield self
        finally:
            for jp in added:
                del core.DICT[jp]

    def known(self, item, limit):
        """Butir sudah diajarkan sampai Paw `limit`: butir lama (semua kota sebelum Osaka) atau kata Paw ≤ limit."""
        if item in self.first:
            return self.first[item] <= limit
        return item in core.ITEMS

    def kanji_ok(self, char, limit):
        return char in self.base_kanji or self.kanji.get(char, 10 ** 6) <= limit

    def check(self, where, jp, limit, pats=()):
        """Potong `jp` dan kembalikan (butir, token); gagal kalau ada yang belum diajarkan sampai Paw `limit`."""
        items, tokens, run = [], [], ''
        for tok, kind in [*core.segment(jp.replace('{nama}', '')), ('', 'p')]:
            if kind == 'u':
                run += tok
                continue
            if run:
                self.fail(f'{where}: kata tidak dikenal "{run}" di "{jp}"')
                run = ''
            if kind == 'p':
                continue
            tokens.append(tok)
            item = core.DICT[tok].get('item')
            if item and item.startswith('vocab:'):
                if not self.known(item, limit):
                    self.fail(f'{where}: {item} belum diajarkan sampai paw-{limit}: {jp}')
                items.append(item)
        # Kanji yang belum diajarkan hanya boleh muncul di tulisan kata Paw yang sudah diajarkan (tampil dengan furigana,
        # sama seperti di Paw-nya sendiri); di luar itu kanjinya harus sudah dipelajari.
        spelled = {c for tok in tokens if tok in self.surfaces for c in core.KANJI_RE.findall(tok)}
        for c in core.KANJI_RE.findall(jp):
            if c not in spelled and not self.kanji_ok(c, limit):
                self.fail(f'{where}: kanji {c} belum diajarkan sampai paw-{limit}: {jp}')
        for key in pats:
            if self.patterns.get(key, 10 ** 6) > limit and f'pattern:{key}' not in core.ITEMS:
                self.fail(f'{where}: pola {key} belum diajarkan sampai paw-{limit}')
        core.USED_TOKENS.update(tokens)
        for tok in tokens:
            e = core.DICT[tok]
            entry = {'jp': tok, **({'kana': e['kana']} if e['kana'] != tok else {}), 'romaji': e['romaji'],
                     'meaning': e['meaning']}
            self.gloss.setdefault(tok, entry)
        return list(dict.fromkeys([f'pattern:{k}' for k in pats] + items)), tokens

    def audio(self, jp):
        return audio_kana(jp)


# ---------- obrolan ----------
def chat(kamus, paw_id, scene, intro, intro_en, turns, me=None, them=None):
    """Satu obrolan: giliran (kalimat lawan, balasan, [dua pengecoh], catatan, catatan_en, pola, ketik)."""
    limit = paw_num(paw_id)
    if scene not in core.SCENES:
        raise SystemExit(f'{paw_id}: latar {scene} tidak dikenal')
    out = []
    for n, turn in enumerate(turns):
        line, answer, wrong, note, note_en, *rest = turn
        pats = rest[0] if rest else ()
        typed = rest[1] if len(rest) > 1 else False
        if len(wrong) != 2 or answer in wrong:
            raise SystemExit(f'{paw_id}: pengecoh obrolan harus dua dan berbeda dari jawaban: {answer}')
        kamus.check(paw_id, line, limit)
        items, _ = kamus.check(paw_id, answer, limit, pats)
        for w in wrong:
            kamus.check(paw_id, w, limit)
        core.en(note, note_en)
        q = {'id': f't{n + 1}', 'type': 'L04', 'prompt': {'id': note, 'jp': line},
             'choices': [answer, *wrong], 'answer': answer, 'items': items}
        if typed:
            q['typed'] = True
        out.append(q)
    core.en(intro, intro_en)
    outfits = {k: v for k, v in (('me', me), ('them', them)) if v}
    return {'unit': paw_id, 'scene': scene, 'intro': intro, **({'outfits': outfits} if outfits else {}), 'turns': out}


# ---------- cerita ----------
def story(kamus, spec):
    paw_id = spec['unit']
    limit = paw_num(paw_id)
    if not 4 <= len(spec['panels']) <= 6 or not 2 <= len(spec['questions']) <= 3:
        raise SystemExit(f'{paw_id}: cerita harus 4-6 panel dan 2-3 pertanyaan')
    core.en(spec['title'], spec['title_en'])
    panels = []
    for p in spec['panels']:
        if p['scene'] not in core.SCENES:
            raise SystemExit(f'{paw_id}: latar cerita tidak dikenal: {p["scene"]}')
        core.en(p['caption'], p['caption_en'])
        lines = []
        for who, jp, meaning, english, *pats in p['lines']:
            if who not in core.STORY_CATS:
                raise SystemExit(f'{paw_id}: pembicara cerita tidak dikenal: {who}')
            items, _ = kamus.check(paw_id, jp, limit, pats[0] if pats else ())
            core.en(meaning, english)
            lines.append({'who': who, 'jp': jp, 'audioText': kamus.audio(jp), 'meaning': meaning, 'items': items})
        for who, mood in p['cats'].items():
            if who not in core.STORY_CATS or mood not in core.STORY_MOODS:
                raise SystemExit(f'{paw_id}: kucing atau suasana hati cerita tidak dikenal: {who} {mood}')
        outfits = p.get('outfits', {})
        cats = [{'who': who, 'mood': mood, **({'outfit': outfits[who]} if who in outfits else {})}
                for who, mood in p['cats'].items()]
        panels.append({'scene': p['scene'], 'caption': p['caption'], 'cats': cats, 'lines': lines})
    questions = [core.ask(q, qe, a[0], a[1], wrong) for q, qe, a, wrong in spec['questions']]
    return {'unit': paw_id, 'title': spec['title'], 'panels': panels, 'questions': questions}


def build_activities(paws):
    """Obrolan dan cerita Osaka, dalam urutan Paw."""
    from n3 import cerita_osaka, obrolan_osaka
    kamus = Kamus(paws)
    with kamus.active():
        chats = [chat(kamus, *spec) for spec in obrolan_osaka.CHATS]
        stories = [story(kamus, spec) for spec in cerita_osaka.STORIES]
    if [c['unit'] for c in chats] != CHAT_PAWS:
        raise SystemExit(f'obrolan Osaka harus di {CHAT_PAWS}')
    if [s['unit'] for s in stories] != STORY_PAWS:
        raise SystemExit(f'cerita Osaka harus di {STORY_PAWS}')
    return kamus, chats, stories
