"""Obrolan, cerita, surat, dan tiket Yokohama yang langsung tersambung ke tahap Paw, sama seperti kota N3 dan Shizuoka.
Pemeriksaannya memakai kamus Paw di n3/kegiatan_osaka.py (mewarisi ShizuokaKamus): tiap kalimat hanya boleh memuat kata,
pola, dan kanji yang sudah diajarkan sampai Paw pemicunya.

Ritme per tahap peta Paw sama dengan Nagoya: obrolan setelah Paw pertama tahap, cerita setelah Paw kedua, surat setelah
tahapnya selesai.
"""
from contextlib import contextmanager

import core
from n2.kegiatan_shizuoka import ShizuokaKamus
from n3.kegiatan_osaka import chat, story

FIRST = 193
_LEGACY_LETTER_STAGES = [2, 3, 5, 6, 8, 9, 11, 12]
ACTIVITY_STAGES = list(range(1, 13))
# Tahap lama 58..65 (kartu kota Yokohama, n2/kota8.py) dipetakan berurutan ke tahap peta Paw yang punya kegiatan.
LETTER_STAGE = {
    **{58 + i: k for i, k in enumerate(_LEGACY_LETTER_STAGES)},
    **{8000 + k: k for k in ACTIVITY_STAGES if k not in _LEGACY_LETTER_STAGES},
}
CHAT_PAWS = [f'paw-{FIRST + 2 * (k - 1)}' for k in ACTIVITY_STAGES]
STORY_PAWS = [f'paw-{FIRST + 2 * (k - 1) + 1}' for k in ACTIVITY_STAGES]
LETTER_LIMIT = {sid: f'paw-{FIRST + 2 * k - 1}' for sid, k in LETTER_STAGE.items()}
# Potongan tata bahasa Yokohama tanpa butir sendiri (teks tetap templat Paw), selain yang sudah ada untuk N3.
GRAMMAR = {
    'にさいして': 'pada saat (resmi)', 'さいして': 'pada saat (resmi)',
    'をけいきに': 'menjadikan titik balik', 'けいきに': 'sebagai titik balik',
    'にさきだって': 'menjelang', 'さきだって': 'menjelang',
    'をとわず': 'tanpa memandang', 'とわず': 'tanpa memandang',
    'はもとより': 'bukan hanya', 'もとより': 'bukan hanya',
    'だけあって': 'sesuai reputasi', 'だけに': 'justru karena', 'ばかりに': 'hanya gara-gara',
    'からして': 'dilihat dari … saja', 'につけて': 'setiap kali',
    'をめぐって': 'seputar', 'めぐって': 'seputar',
    'をふまえて': 'mempertimbangkan', 'ふまえて': 'mempertimbangkan',
    'にもとづいて': 'berdasarkan', 'もとづいて': 'berdasarkan',
    'にかけては': 'kalau soal keahlian', 'にして': 'sekaligus / pada tahap',
    'というものだ': 'memang begitulah', 'というものです': 'memang begitulah',
    'というものではない': 'tidak berarti begitu saja', 'というものではありません': 'tidak berarti begitu saja',
    'ものがある': 'terasa mendalam', 'ものがあります': 'terasa mendalam',
    'ものなら': 'kalau memang bisa', 'ものを': 'padahal seandainya',
    'てならない': 'terasa sangat', 'てなりません': 'terasa sangat', 'でなりません': 'terasa sangat',
    'てやまない': 'tiada henti', 'てやみません': 'tiada henti', 'でやみません': 'tiada henti',
    'にたえない': 'tak tertahan / sangat mendalam', 'にたえません': 'tak tertahan / sangat mendalam', 'たえません': 'tak tertahan / sangat mendalam',
    'のすえに': 'setelah proses panjang', 'すえに': 'setelah proses panjang',
    'のあげく': 'ujung-ujungnya', 'あげく': 'ujung-ujungnya',
    'のあまり': 'karena terlalu', 'あまり': 'karena terlalu',
    'きり': 'sejak itu tak lagi', 'ことなく': 'tanpa sama sekali', 'せずに': 'tanpa',
    'ずにはおかない': 'pasti (melakukan) / tak bisa tidak', 'ずにはおきません': 'pasti (melakukan) / tak bisa tidak',
    'させずにはおかない': 'pasti membuat', 'させずにはおきません': 'pasti membuat',
    'される': 'di- (pasif)', 'されます': 'di- (pasif)', 'されました': 'di- (pasif, lampau)',
    'ざるをえない': 'terpaksa harus', 'ざるをえません': 'terpaksa harus', 'ざるをえませんでした': 'terpaksa harus',
    'せざるをえません': 'terpaksa harus', 'せざるをえませんでした': 'terpaksa harus',
    'ありえます': 'mungkin terjadi', 'ありえません': 'mustahil terjadi', 'おこりえます': 'bisa terjadi',
    'うる': 'mungkin terjadi', 'えない': 'mustahil terjadi',
    'のみならず': 'tidak hanya (resmi)',
    'をかわきりに': 'dimulai dari', 'かわきりに': 'dimulai dari',
    'にほかならない': 'tidak lain adalah', 'にほかなりません': 'tidak lain adalah',
    'にかぎったことではない': 'tidak terbatas pada', 'にかぎったことではありません': 'tidak terbatas pada',
    'とあれば': 'kalau demi / kalau memang', 'とすると': 'kalau benar begitu', 'にせよ': 'baik … maupun … (resmi)',
    'とのことだ': 'katanya (resmi)', 'とのことです': 'katanya (resmi)',
    'とされている': 'dianggap sebagai', 'とされています': 'dianggap sebagai',
    'とみえる': 'tampaknya', 'とみえて': 'tampaknya', 'とみえます': 'tampaknya',
    'かぎりだ': 'sungguh sangat', 'かぎりです': 'sungguh sangat',
    'かぎりでは': 'sejauh yang saya tahu',
    'をかぎりに': 'berakhir di batas', 'かぎりに': 'berakhir di batas',
    'てこそ': 'justru setelah', 'でこそ': 'justru setelah',
    'てからというもの': 'sejak itu terus berubah', 'でからというもの': 'sejak itu terus berubah',
    'からというもの': 'sejak itu terus berubah',
    'しだいだ': 'begitulah kronologinya', 'しだいです': 'begitulah kronologinya',
    'こくて': 'tebal / pekat (kabut, rasa)', 'うつくしい': 'indah / cantik',
    'おどろかせ': 'membuat terkejut / takjub',
    'おどろかせずにはおきません': 'pasti membuat terkejut / takjub',
    'ためとあれば': 'kalau demi',
}
# Bacaan kanji/ubahan tambahan untuk kegiatan Yokohama (dimuat sesudah kata Paw agar ejaan Paw tetap didahulukan).
READINGS = [
    ('望んで', 'のぞんで', 'mengharapkan', 'wish for'),
    ('望んでやみません', 'のぞんでやみません', 'tiada henti mengharapkan', 'endlessly wish for'),
    ('聞けば', 'きけば', 'kalau bertanya / mendengar', 'if asking / listening'),
    ('変える', 'かえる', 'mengubah', 'to change'),
    ('山下公園', 'やましたこうえん', 'Taman Yamashita', 'Yamashita Park'),
    ('住める', 'すめる', 'bisa tinggal', 'can live'),
]


class YokohamaKamus(ShizuokaKamus):
    @contextmanager
    def active(self):
        added = []
        for jp, meaning in GRAMMAR.items():
            if jp not in core.DICT:
                core.DICT[jp] = {'kana': jp, 'romaji': core.romaji_of(jp), 'meaning': meaning, 'en': '',
                                 'item': None, 'pos': 'aux', 'form': 'base', 'gloss': False}
                added.append(jp)
        try:
            with super().active():
                added_readings = []
                for jp, kana, meaning, en in READINGS:
                    if jp not in core.DICT:
                        core.DICT[jp] = {'kana': kana, 'romaji': core.romaji_of(kana), 'meaning': meaning, 'en': en,
                                         'item': None, 'pos': 'x', 'form': 'base', 'gloss': False}
                        added_readings.append(jp)
                try:
                    yield self
                finally:
                    for jp in added_readings:
                        del core.DICT[jp]
        finally:
            for jp in added:
                del core.DICT[jp]


def build_activities(paws):
    """Obrolan dan cerita Yokohama, dalam urutan Paw."""
    from n2 import cerita_yokohama, obrolan_yokohama
    kamus = YokohamaKamus(paws)
    with kamus.active():
        chats = [chat(kamus, *spec) for spec in obrolan_yokohama.CHATS]
        stories = [story(kamus, spec) for spec in cerita_yokohama.STORIES]
    if [c['unit'] for c in chats] != CHAT_PAWS:
        raise SystemExit(f'obrolan Yokohama harus di {CHAT_PAWS}')
    if [s['unit'] for s in stories] != STORY_PAWS:
        raise SystemExit(f'cerita Yokohama harus di {STORY_PAWS}')
    return kamus, chats, stories
