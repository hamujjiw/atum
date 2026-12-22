"""Obrolan, cerita, surat, dan tiket Shizuoka yang langsung tersambung ke tahap Paw, sama seperti kota N3.
Pemeriksaannya memakai kamus Paw di n3/kegiatan_osaka.py (mewarisi NagoyaKamus): tiap kalimat hanya boleh memuat kata,
pola, dan kanji yang sudah diajarkan sampai Paw pemicunya.

Ritme per tahap peta Paw sama dengan Nagoya: obrolan setelah Paw pertama tahap, cerita setelah Paw kedua, surat setelah
tahapnya selesai.
"""
from contextlib import contextmanager

import core
from n3.kegiatan_nagoya import NagoyaKamus
from n3.kegiatan_osaka import chat, story

FIRST = 169
_LEGACY_LETTER_STAGES = [2, 3, 5, 6, 8, 9, 11, 12]
ACTIVITY_STAGES = list(range(1, 13))
# Tahap lama 74..81 (kartu kota Shizuoka, n2/kota_shizuoka.py) dipetakan berurutan ke tahap peta Paw yang punya kegiatan.
LETTER_STAGE = {
    **{74 + i: k for i, k in enumerate(_LEGACY_LETTER_STAGES)},
    **{10000 + k: k for k in ACTIVITY_STAGES if k not in _LEGACY_LETTER_STAGES},
}
CHAT_PAWS = [f'paw-{FIRST + 2 * (k - 1)}' for k in ACTIVITY_STAGES]
STORY_PAWS = [f'paw-{FIRST + 2 * (k - 1) + 1}' for k in ACTIVITY_STAGES]
LETTER_LIMIT = {sid: f'paw-{FIRST + 2 * k - 1}' for sid, k in LETTER_STAGE.items()}
# Potongan tata bahasa Shizuoka tanpa butir sendiri (teks tetap templat Paw), selain yang sudah ada untuk N3.
GRAMMAR = {
    'ならでは': 'khas (hanya dimiliki)', 'ならではの': 'yang khas',
    'にそういない': 'pasti tidak salah lagi', 'にそういありません': 'pasti tidak salah lagi',
    'そういない': 'pasti tidak salah lagi', 'そういありません': 'pasti tidak salah lagi',
    'ことのほか': 'di luar dugaan',
    'をへて': 'setelah melalui', 'へて': 'setelah melalui',
    'からなる': 'terdiri atas', 'からなります': 'terdiri atas', 'からなっています': 'terdiri atas',
    'までもなく': 'tanpa perlu',
    'かのように': 'seakan-akan', 'かのような': 'seakan-akan',
    'かとおもうと': 'baru saja …, langsung', 'かとおもったら': 'baru saja …, langsung',
    'やいなや': 'begitu …, seketika',
    'をあげて': 'seluruhnya bersama-sama', 'あげて': 'bersama-sama / menuntaskan',
    'のもとで': 'di bawah bimbingan / naungan', 'のもとに': 'di bawah naungan', 'もとで': 'di bawah naungan',
    'としての': 'sebagai (peran)',
    'をぬきにして': 'tanpa menyertakan', 'をぬきにしては': 'tanpa menyertakan',
    'ぬきにして': 'tanpa menyertakan', 'ぬきにしては': 'tanpa menyertakan',
    'といわず': 'tak pandang … maupun …',
    'ならともかく': 'kalau … sih lain soal', 'ともかく': 'lain soal',
    'にとどまらず': 'tidak terbatas pada', 'とどまらず': 'tidak terbatas pada',
    'こともあって': 'antara lain karena',
    'ばこそ': 'justru karena itulah',
    'にもまして': 'bahkan lebih dari',
    'とどうじに': 'bersamaan dengan / sekaligus', 'どうじに': 'bersamaan dengan',
    'つつ': 'sambil (resmi)',
    'をこえて': 'melewati / melampaui', 'こえて': 'melewati / melampaui',
    'につけ': 'baik saat … maupun …',
    'ともなると': 'begitu masuk / kalau sudah', 'ともなれば': 'kalau sudah mencapai',
    'ては': 'bolak-balik … lalu …',
    'やら': 'ada … ada … (campur aduk)',
    'ところがある': 'ada sisi / cenderung', 'ところがあります': 'ada sisi / cenderung',
    'あげる': 'menyelesaikan sampai tuntas', 'あげます': 'menyelesaikan sampai tuntas',
    'あげました': 'telah menuntaskan', 'あげた': 'telah menuntaskan',
    'つくす': 'sampai habis semua', 'つくします': 'sampai habis semua',
    'つくしました': 'telah habis dilakukan', 'つくした': 'telah habis dilakukan',
    'てみせる': 'pasti akan membuktikan', 'てみせます': 'pasti akan membuktikan',
    'てみせました': 'telah membuktikan', 'でみせる': 'pasti akan membuktikan',
    'でみせます': 'pasti akan membuktikan', 'でみせました': 'telah membuktikan',
    'すら': 'bahkan … pun', 'ですら': 'bahkan … pun',
    'はおろか': 'jangankan …', 'おろか': 'jangankan',
    'であれ': 'siapa / apa pun',
    'そこなう': 'gagal / terlewat', 'そこないます': 'gagal / terlewat',
    'そこないました': 'telah terlewat', 'そこなった': 'telah terlewat',
    'おくれる': 'terlambat / ketinggalan', 'おくれます': 'terlambat / ketinggalan',
    'おくれました': 'telah terlambat', 'おくれた': 'telah terlambat',
    'てからではおそい': 'terlambat kalau sudah', 'てからではおそいです': 'terlambat kalau sudah',
    'でからではおそい': 'terlambat kalau sudah', 'でからではおそいです': 'terlambat kalau sudah',
    'からではおそい': 'terlambat kalau sudah', 'からではおそいです': 'terlambat kalau sudah',
    'こそ': 'justru … inilah',
    'までもない': 'tidak perlu sampai', 'までもありません': 'tidak perlu sampai',
    'ほかない': 'tak ada pilihan selain', 'ほかありません': 'tak ada pilihan selain',
    'ほかはない': 'tak ada pilihan selain', 'ほかはありません': 'tak ada pilihan selain',
    'じょう': 'dari segi / demi', 'じょうは': 'dari segi', 'じょうの': 'terkait / dari segi',
    'ないかぎり': 'selama tidak / kecuali', 'ないかぎりは': 'selama tidak / kecuali',
    'ないわけではない': 'bukannya tidak', 'ないわけではありません': 'bukannya tidak',
    'わけではない': 'bukannya', 'わけではありません': 'bukannya',
    'ているばあいではない': 'bukan waktunya', 'ているばあいではありません': 'bukan waktunya',
    'でいるばあいではない': 'bukan waktunya', 'でいるばあいではありません': 'bukan waktunya',
    'ばあいではない': 'bukan waktunya', 'ばあいではありません': 'bukan waktunya',
    'てはいられない': 'tidak bisa terus-terusan', 'てはいられません': 'tidak bisa terus-terusan',
    'ではいられない': 'tidak bisa terus-terusan', 'ではいられません': 'tidak bisa terus-terusan',
    'ていられない': 'tidak bisa terus-terusan', 'ていられません': 'tidak bisa terus-terusan',
    'をよそに': 'tanpa menghiraukan', 'よそに': 'tanpa menghiraukan',
    'もかまわず': 'tanpa peduli pada', 'かまわず': 'tanpa peduli',
    'というところだ': 'kira-kira sekitar', 'というところです': 'kira-kira sekitar',
    'といったところだ': 'kira-kira sekitar', 'といったところです': 'kira-kira sekitar',
    'かならずしも': 'tidak selalu',
    'であるかのように': 'seakan-akan',
    'してみせます': 'akan saya buktikan',
    'してみせる': 'akan saya buktikan',
}
# Bacaan kanji/ubahan tambahan untuk kegiatan Shizuoka (dimuat sesudah kata Paw agar ejaan Paw tetap didahulukan).
READINGS = [
    ('よこはま', 'よこはま', 'Yokohama', 'Yokohama'),
    ('である', 'である', 'adalah (ragam resmi)', 'is / are (formal)'),
    ('だして', 'だして', 'mengeluarkan', 'produce / put out'),
]

# Tulisan berkanji untuk bentuk yang sudah ada di kamus dengan tulisan kana; tanpa ini 降りだしました terpotong 降り (おり).
BENTUK_KANJI = [('降りだしました', 'ふりだしました')]


class ShizuokaKamus(NagoyaKamus):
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
                for jp, kana in BENTUK_KANJI:
                    if jp not in core.DICT:
                        core.DICT[jp] = {**core.DICT[kana], 'gloss': False}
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
    """Obrolan dan cerita Shizuoka, dalam urutan Paw."""
    from n2 import cerita_shizuoka, obrolan_shizuoka
    kamus = ShizuokaKamus(paws)
    core.en('hujan mendadak', 'sudden shower')
    with kamus.active():
        chats = [chat(kamus, *spec) for spec in obrolan_shizuoka.CHATS]
        stories = [story(kamus, spec) for spec in cerita_shizuoka.STORIES]
    if [c['unit'] for c in chats] != CHAT_PAWS:
        raise SystemExit(f'obrolan Shizuoka harus di {CHAT_PAWS}')
    if [s['unit'] for s in stories] != STORY_PAWS:
        raise SystemExit(f'cerita Shizuoka harus di {STORY_PAWS}')
    return kamus, chats, stories
