"""Obrolan, cerita, surat, dan tiket Kyoto yang langsung tersambung ke tahap Paw, sama seperti Osaka (keputusan pemilik
8 Desember 2026: "Sambungkan ke tahap Paw", tanpa unit lama baru). Pemeriksaannya memakai kamus Paw di
n3/kegiatan_osaka.py: tiap kalimat hanya boleh memuat kata, pola, dan kanji yang sudah diajarkan sampai Paw pemicunya.

Ritme per tahap peta Paw sama dengan Osaka: obrolan setelah Paw pertama tahap, cerita setelah Paw kedua, surat setelah
tahapnya selesai.
"""
from contextlib import contextmanager

import core
from n3.kegiatan_osaka import Kamus, chat, story

FIRST = 121
_LEGACY_LETTER_STAGES = [2, 3, 5, 6, 8, 9, 11, 12]
ACTIVITY_STAGES = list(range(1, 13))
# Tahap lama 42..49 (kartu kota Kyoto, n3/kota6.py) dipetakan berurutan ke tahap peta Paw yang punya kegiatan.
LETTER_STAGE = {
    **{42 + i: k for i, k in enumerate(_LEGACY_LETTER_STAGES)},
    **{6000 + k: k for k in ACTIVITY_STAGES if k not in _LEGACY_LETTER_STAGES},
}
CHAT_PAWS = [f'paw-{FIRST + 2 * (k - 1)}' for k in ACTIVITY_STAGES]
STORY_PAWS = [f'paw-{FIRST + 2 * (k - 1) + 1}' for k in ACTIVITY_STAGES]
LETTER_LIMIT = {sid: f'paw-{FIRST + 2 * k - 1}' for sid, k in LETTER_STAGE.items()}
# Potongan tata bahasa Kyoto tanpa butir sendiri (teks tetap templat Paw), selain yang sudah ada untuk Osaka.
GRAMMAR = {
    'いらい': 'sejak', 'しか': 'hanya', 'とおり': 'sesuai', 'からでないと': 'kalau belum', 'ずにすみ': 'tidak perlu',
    'ちゅうしん': 'pusat', 'はじめ': 'mulai dari', 'うえで': 'setelah', 'ないことには': 'kalau tidak',
    'につれて': 'seiring', 'にかけて': 'sampai', 'にわたって': 'selama', 'にそって': 'menyusuri',
    'をとおして': 'melalui', 'ごと': 'setiap', 'したがって': 'mengikuti', 'ともに': 'bersama',
    'くわえて': 'ditambah', 'かぎりません': 'belum tentu', 'というより': 'lebih tepatnya',
    'からといって': 'hanya karena', 'ちがいありません': 'pasti', 'きまっています': 'sudah pasti',
    'しょうがありません': 'tidak tertahan', 'いられません': 'tidak bisa tidak', 'おそれ': 'kekhawatiran',
    'ぎみ': 'agak', 'せいか': 'mungkin karena', 'ばかりでなく': 'bukan hanya', 'もちろん': 'tentu saja',
    'むけ': 'untuk', 'ともかく': 'nanti dulu', 'なんて': 'masa sih', 'しだい': 'begitu',
    'きっかけ': 'awal mula', 'ものの': 'meski', 'としても': 'kalaupun', 'もとに': 'berdasarkan',
}


# Tujuan berikutnya (Nagoya) muncul di surat penutup Kyoto (paw-144), sebelum vocab:paw-145:nagoya dikenalkan.
NAMES = [('名古屋', 'なごや', 'Nagoya'), ('なごや', 'なごや', 'Nagoya')]
# Bacaan gabungan khusus bulan agar tokenizer tidak memecah 四+月 -> よんがつ atau 七+月 -> なながつ.
READINGS = [
    ('四月', 'しがつ', 'April', 'April'),
    ('七月', 'しちがつ', 'Juli', 'July'),
    ('九月', 'くがつ', 'September', 'September'),
    ('知り合いました', 'しりあいました', 'berkenalan (lampau)', 'got acquainted'),
]


class KyotoKamus(Kamus):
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
                added_names = []
                for jp, kana, romaji in NAMES:
                    if jp not in core.DICT:
                        core.DICT[jp] = {'kana': kana, 'romaji': romaji.lower(), 'meaning': romaji, 'en': romaji,
                                         'item': None, 'pos': 'name', 'form': 'base', 'gloss': False}
                        added_names.append(jp)
                for jp, kana, meaning, en in READINGS:
                    if jp not in core.DICT:
                        core.DICT[jp] = {'kana': kana, 'romaji': core.romaji_of(kana), 'meaning': meaning, 'en': en,
                                         'item': None, 'pos': 'x', 'form': 'base', 'gloss': False}
                        added_names.append(jp)
                try:
                    yield self
                finally:
                    for jp in added_names:
                        del core.DICT[jp]
        finally:
            for jp in added:
                del core.DICT[jp]


def build_activities(paws):
    """Obrolan dan cerita Kyoto, dalam urutan Paw."""
    from n3 import cerita_kyoto, obrolan_kyoto
    kamus = KyotoKamus(paws)
    with kamus.active():
        chats = [chat(kamus, *spec) for spec in obrolan_kyoto.CHATS]
        stories = [story(kamus, spec) for spec in cerita_kyoto.STORIES]
    if [c['unit'] for c in chats] != CHAT_PAWS:
        raise SystemExit(f'obrolan Kyoto harus di {CHAT_PAWS}')
    if [s['unit'] for s in stories] != STORY_PAWS:
        raise SystemExit(f'cerita Kyoto harus di {STORY_PAWS}')
    kamus.gloss.setdefault('何でも', {'jp': '何でも', 'kana': 'なんでも', 'romaji': 'nandemo', 'meaning': 'apa saja', 'form': True})
    kamus.gloss.setdefault('九月', {'jp': '九月', 'kana': 'くがつ', 'romaji': 'kugatsu', 'meaning': 'September'})
    return kamus, chats, stories
