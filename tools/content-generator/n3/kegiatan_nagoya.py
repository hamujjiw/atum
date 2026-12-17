"""Obrolan, cerita, surat, dan tiket Nagoya yang langsung tersambung ke tahap Paw, sama seperti Osaka dan Kyoto
(keputusan pemilik 8 Desember 2026: "Sambungkan ke tahap Paw", tanpa unit lama baru). Pemeriksaannya memakai kamus Paw
di n3/kegiatan_osaka.py: tiap kalimat hanya boleh memuat kata, pola, dan kanji yang sudah diajarkan sampai Paw pemicunya.

Ritme per tahap peta Paw sama dengan Osaka: obrolan setelah Paw pertama tahap, cerita setelah Paw kedua, surat setelah
tahapnya selesai.
"""
from contextlib import contextmanager

import core
from n3.kegiatan_kyoto import KyotoKamus
from n3.kegiatan_osaka import chat, story

FIRST = 145
_LEGACY_LETTER_STAGES = [2, 3, 5, 6, 8, 9, 11, 12]
ACTIVITY_STAGES = list(range(1, 13))
# Tahap lama 50..57 (kartu kota Nagoya, n3/kota7.py) dipetakan berurutan ke tahap peta Paw yang punya kegiatan.
LETTER_STAGE = {
    **{50 + i: k for i, k in enumerate(_LEGACY_LETTER_STAGES)},
    **{7000 + k: k for k in ACTIVITY_STAGES if k not in _LEGACY_LETTER_STAGES},
}
CHAT_PAWS = [f'paw-{FIRST + 2 * (k - 1)}' for k in ACTIVITY_STAGES]
STORY_PAWS = [f'paw-{FIRST + 2 * (k - 1) + 1}' for k in ACTIVITY_STAGES]
LETTER_LIMIT = {sid: f'paw-{FIRST + 2 * k - 1}' for sid, k in LETTER_STAGE.items()}
# Potongan tata bahasa Nagoya tanpa butir sendiri (teks tetap templat Paw), selain yang sudah ada untuk Osaka dan Kyoto.
GRAMMAR = {
    'ともなって': 'seiring', 'おうじて': 'sesuai', 'かぎって': 'justru', 'かぎらず': 'bukan hanya',
    'というのは': 'artinya', 'といえば': 'kalau bicara soal', 'ことか': 'betapa', 'すぎません': 'hanya',
    'こめて': 'dengan penuh', 'かわって': 'menggantikan', 'はんして': 'berlawanan dengan', 'かぎり': 'selama',
    'ものだから': 'soalnya', 'はんめん': 'di sisi lain', 'いっぽうで': 'di sisi lain', 'くらいなら': 'daripada',
    'ところ': 'ternyata', 'ほどではありません': 'tidak sampai', 'どころか': 'jangankan', 'ばかりか': 'bahkan',
    'にしても': 'meskipun', 'にしろ': 'maupun', 'むき': 'cocok untuk', 'とは': 'tidak menyangka',
    'において': 'di', 'あたって': 'dalam rangka', 'こたえて': 'menanggapi', 'どころではありません': 'bukan saatnya',
    'かねません': 'bisa-bisa', 'つつあります': 'sedang terus', 'しつつあります': 'sedang terus', 'しかねます': 'sulit untuk', 'しかねません': 'bisa-bisa', 'につき': 'karena', 'からすると': 'dilihat dari',
    'いじょうは': 'karena sudah', 'そうになりました': 'hampir', 'づらい': 'susah', 'かかわらず': 'tanpa memandang',
    'にもかかわらず': 'meskipun', 'ぬきました': 'sampai tuntas', 'っこない': 'mana mungkin', 'わすれました': 'lupa',
    'つもり': 'merasa sudah', 'のことだから': 'karena dia itu', 'ものか': 'mana mungkin', 'としません': 'tidak mau',
    'かねます': 'sulit untuk', 'ながらも': 'meskipun', 'まい': 'tidak akan', 'けど': 'tapi', 'ぬきます': 'sampai tuntas',
    'いのって': 'berdoa (bentuk te)',
}
READINGS = [
    ('飛び乗りました', 'とびのりました', 'melompat naik', 'jumped onto'),
    ('通れません', 'とおれません', 'tidak bisa lewat', 'cannot pass'),
]


class NagoyaKamus(KyotoKamus):
    @contextmanager
    def active(self):
        added = []
        for jp, meaning in GRAMMAR.items():
            if jp not in core.DICT:
                core.DICT[jp] = {'kana': jp, 'romaji': core.romaji_of(jp), 'meaning': meaning, 'en': '',
                                 'item': None, 'pos': 'aux', 'form': 'base', 'gloss': False}
                added.append(jp)
        # し sendirian di kamus pelajaran hanya ejaan angka 4 (よん); di naskah Nagoya itu selalu salah potong.
        four = core.DICT.pop('し', None)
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
            if four is not None:
                core.DICT['し'] = four


def build_activities(paws):
    """Obrolan dan cerita Nagoya, dalam urutan Paw."""
    from n3 import cerita_nagoya, obrolan_nagoya
    kamus = NagoyaKamus(paws)
    with kamus.active():
        chats = [chat(kamus, *spec) for spec in obrolan_nagoya.CHATS]
        stories = [story(kamus, spec) for spec in cerita_nagoya.STORIES]
    if [c['unit'] for c in chats] != CHAT_PAWS:
        raise SystemExit(f'obrolan Nagoya harus di {CHAT_PAWS}')
    if [s['unit'] for s in stories] != STORY_PAWS:
        raise SystemExit(f'cerita Nagoya harus di {STORY_PAWS}')
    kamus.gloss.setdefault('むき', {'jp': 'むき', 'romaji': 'muki', 'meaning': 'cocok untuk'})
    return kamus, chats, stories
