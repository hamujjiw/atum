"""Kota 8 Shizuoka (N2): 24 Paw (169–192) dari 16 Paw sumber (shizuoka_a, shizuoka_b), disusun seperti Nagoya.

Peran tiap Paw (latihan, ulangan, ujian tahap) sama dengan kota N3/N2; 120 kanji N2 Shizuoka 5 per Paw.
"""
from ejaan import extend_level
from n2 import shizuoka_a, shizuoka_b
from n2.kanji_shizuoka import CARRIERS
from n3.kanji_kyoto import CARRIERS as KYOTO_CARRIERS
from n3.kanji_nagoya import CARRIERS as NAGOYA_CARRIERS
from n3.kanji_osaka import CARRIERS as OSAKA_CARRIERS
from n3.kyoto24 import build_kyoto24
from n3.nagoya24 import build_nagoya24
from n3.osaka24 import N3_ROLES, build_osaka24
from n4.kobe24 import build_kobe24
from n4.okayama24 import build_okayama24
from n4.split24 import split24

FIRST = 169
KANJI_PER = 5

SOURCES = [
    shizuoka_a.s1, shizuoka_a.s2, shizuoka_a.s3, shizuoka_a.s4,
    shizuoka_a.s5, shizuoka_a.s6, shizuoka_a.s7, shizuoka_a.s8,
    shizuoka_b.s9, shizuoka_b.s10, shizuoka_b.s11, shizuoka_b.s12,
    shizuoka_b.s13, shizuoka_b.s14, shizuoka_b.s15, shizuoka_b.s16,
]

TITLES = [
    ('Tiba di Shizuoka', 'Arriving in Shizuoka'),
    ('Kaki Gunung Fuji', 'Foot of Mt. Fuji'),
    ('Kebun teh hijau', 'Green tea fields'),
    ('Sungai Oi & lembah', 'Oi River & valley'),
    ('Air Terjun Shiraito', 'Shiraito Falls'),
    ('Kastil Sunpu', 'Sunpu Castle'),
    ('Pelabuhan Shimizu', 'Port of Shimizu'),
    ('Pasar ikan & kuliner', 'Fish market & cuisine'),
    ('Pertanian & panen', 'Farming & harvest'),
    ('Kebun buah & mikan', 'Orchards & mikan'),
    ('Flora & pesisir', 'Flora & coastline'),
    ('Semenanjung Izu', 'Izu Peninsula'),
    ('Onsen Atami', 'Atami hot springs'),
    ('Relaksasi & nada', 'Relaxation & melody'),
    ('Hamamatsu kota musik', 'Hamamatsu music city'),
    ('Danau Hamana', 'Lake Hamana'),
    ('Satwa danau & rel', 'Lake wildlife & rails'),
    ('Kereta uap Oigawa', 'Oigawa steam train'),
    ('Kriya & lak tradisional', 'Crafts & lacquerware'),
    ('Tekstil & industri', 'Textiles & industry'),
    ('Mesin & pengukuran', 'Machines & measurement'),
    ('Tubuh & kebugaran', 'Body & fitness'),
    ('Kesehatan & cuaca', 'Health & weather'),
    ('Menuju Yokohama', 'Bound for Yokohama'),
]


def _kanji_chunks():
    """120 kanji dibagi ke 16 Paw sumber (8 dan 7 bergantian); `split24` membaginya lagi 5 per Paw."""
    out, i = [], 0
    for n in range(16):
        size = 8 if n % 2 == 0 else 7
        out.append(CARRIERS[i:i + size])
        i += size
    assert i == len(CARRIERS) == 120, i
    return out


def build_shizuoka_sources():
    return [build(kanji) for build, kanji in zip(SOURCES, _kanji_chunks())]


def build_shizuoka24(with_sessions=True, assume_clips=True, prior=None):
    if prior is None:
        ok = build_okayama24(with_sessions=False, assume_clips=assume_clips)
        kb = build_kobe24(with_sessions=False, assume_clips=assume_clips)
        os_p = build_osaka24(with_sessions=False, assume_clips=assume_clips, prior=kb)
        ky = build_kyoto24(with_sessions=False, assume_clips=assume_clips, prior=os_p)
        ng = build_nagoya24(with_sessions=False, assume_clips=assume_clips, prior=[*ok, *kb, *os_p, *ky])
        prior = [*ok, *kb, *os_p, *ky, *ng]
    extend_level(c for c, _, _ in [*OSAKA_CARRIERS, *KYOTO_CARRIERS, *NAGOYA_CARRIERS, *CARRIERS])
    try:
        old = build_shizuoka_sources()
        return split24(old, FIRST, TITLES, N3_ROLES, with_sessions=with_sessions, assume_clips=assume_clips,
                       prior_paws=prior, word_first=True, kanji_per=KANJI_PER, lean_writes=True)
    finally:
        extend_level(())
