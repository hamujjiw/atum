"""Kota 6 Kyoto (N3): 24 Paw (109–132) dari 16 Paw sumber (kyoto_a, kyoto_b), disusun seperti Osaka.

Peran tiap Paw (latihan, ulangan, ujian tahap) sama dengan Kobe dan Osaka; 120 kanji Kyoto 5 per Paw.
"""
from ejaan import extend_level
from n3 import kyoto_a, kyoto_b
from n3.kanji_kyoto import CARRIERS
from n3.kanji_osaka import CARRIERS as OSAKA_CARRIERS
from n3.osaka24 import build_osaka24
from n3.osaka24 import N3_ROLES
from n4.split24 import split24

FIRST = 121
KANJI_PER = 5

SOURCES = [
    kyoto_a.s1, kyoto_a.s2, kyoto_a.s3, kyoto_a.s4, kyoto_a.s5, kyoto_a.s6, kyoto_a.s7, kyoto_a.s8,
    kyoto_b.s9, kyoto_b.s10, kyoto_b.s11, kyoto_b.s12, kyoto_b.s13, kyoto_b.s14, kyoto_b.s15, kyoto_b.s16,
]

TITLES = [
    ('Baru tiba di Kyoto', 'Just arrived in Kyoto'),
    ('Rumah kayu', 'The wooden house'),
    ('Aturan rumah', 'House rules'),
    ('Kuil tua', 'Old temples'),
    ('Jejak sejarah', 'Traces of history'),
    ('Upacara teh', 'Tea ceremony'),
    ('Musim momiji', 'Autumn leaves'),
    ('Sungai Kamo', 'Kamo River'),
    ('Lewat dan setiap', 'Through and every'),
    ('Kerajinan Kyoto', 'Kyoto crafts'),
    ('Baru jadi', 'Freshly made'),
    ('Kampus Kyoto', 'Kyoto campus'),
    ('Dialek Kyoto', 'Kyoto dialect'),
    ('Gerbang Fushimi', 'Fushimi gates'),
    ('Sudah pasti dan firasat', 'Of course and hunches'),
    ('Perasaan meluap', 'Strong feelings'),
    ('Terkejut dan khawatir', 'Surprise and worry'),
    ('Cuaca dan badan', 'Weather and health'),
    ('Gion Matsuri', 'Gion Festival'),
    ('Ini juga, itu juga', 'Both this and that'),
    ('Pasar Nishiki', 'Nishiki Market'),
    ('Kerja di penginapan', 'Working at the inn'),
    ('Awal mula', 'How it started'),
    ('Sampai jumpa, Kyoto', 'Goodbye, Kyoto'),
]


def _kanji_chunks():
    """120 kanji dibagi ke 16 Paw sumber (8 dan 7 bergantian); `split24` membaginya lagi 5 per Paw."""
    out, i = [], 0
    for n in range(len(SOURCES)):
        size = 8 if n % 2 == 0 else 7
        out.append(CARRIERS[i:i + size])
        i += size
    assert i == len(CARRIERS) == 120, i
    return out


def build_kyoto_sources():
    return [build(kanji) for build, kanji in zip(SOURCES, _kanji_chunks())]


def build_kyoto24(with_sessions=True, assume_clips=True, prior=None):
    if prior is None:
        prior = build_osaka24(with_sessions=False, assume_clips=assume_clips)
    extend_level(c for c, _, _ in [*OSAKA_CARRIERS, *CARRIERS])
    try:
        old = build_kyoto_sources()
        return split24(old, FIRST, TITLES, N3_ROLES, with_sessions=with_sessions, assume_clips=assume_clips,
                       prior_paws=prior, word_first=True, kanji_per=KANJI_PER, lean_writes=True)
    finally:
        extend_level(())
