"""Kota 7 Nagoya (N3): 24 Paw (133–156) dari 16 Paw sumber (nagoya_a, nagoya_b), disusun seperti Kyoto.

Peran tiap Paw (latihan, ulangan, ujian tahap) sama dengan Kobe, Osaka, dan Kyoto; 120 kanji Nagoya 5 per Paw.
"""
from ejaan import extend_level
from n3 import nagoya_a, nagoya_b
from n3.kanji_kyoto import CARRIERS as KYOTO_CARRIERS
from n3.kanji_nagoya import CARRIERS
from n3.kanji_osaka import CARRIERS as OSAKA_CARRIERS
from n3.kyoto24 import build_kyoto24
from n3.osaka24 import N3_ROLES
from n4.split24 import split24

FIRST = 133
KANJI_PER = 5

SOURCES = [
    nagoya_a.s1, nagoya_a.s2, nagoya_a.s3, nagoya_a.s4, nagoya_a.s5, nagoya_a.s6, nagoya_a.s7, nagoya_a.s8,
    nagoya_b.s9, nagoya_b.s10, nagoya_b.s11, nagoya_b.s12, nagoya_b.s13, nagoya_b.s14, nagoya_b.s15, nagoya_b.s16,
]

TITLES = [
    ('Baru tiba di Nagoya', 'Just arrived in Nagoya'),
    ('Justru hari ini', 'Of all days'),
    ('Kastil Nagoya', 'Nagoya Castle'),
    ('Kuil Atsuta', 'Atsuta Shrine'),
    ('Sepenuh hati', 'With all my heart'),
    ('Ramalan cuaca', 'Weather forecast'),
    ('Sarapan kafe', 'Cafe breakfast'),
    ('Rasa Nagoya', 'Nagoya flavors'),
    ('Jalan-jalan di Osu', 'Strolling Osu'),
    ('Belanja di Osu', 'Shopping in Osu'),
    ('Menara TV', 'The TV tower'),
    ('Di balik panggung', 'Backstage'),
    ('Pabrik mobil', 'The car factory'),
    ('Kerja di pabrik', 'Factory work'),
    ('Kereta masa depan', 'Trains of the future'),
    ('Museum kereta', 'The railway museum'),
    ('Akuarium pelabuhan', 'The port aquarium'),
    ('Laut dalam', 'The deep sea'),
    ('Dragons menang', 'The Dragons win'),
    ('Sampai akhir', 'To the very end'),
    ('Inuyama', 'Inuyama'),
    ('Kabar keluarga', 'Family news'),
    ('Berita kota', 'City news'),
    ('Sampai jumpa, Nagoya', 'Goodbye, Nagoya'),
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


def build_nagoya_sources():
    return [build(kanji) for build, kanji in zip(SOURCES, _kanji_chunks())]


def build_nagoya24(with_sessions=True, assume_clips=True, prior=None):
    if prior is None:
        prior = build_kyoto24(with_sessions=False, assume_clips=assume_clips)
    extend_level(c for c, _, _ in [*OSAKA_CARRIERS, *KYOTO_CARRIERS, *CARRIERS])
    try:
        old = build_nagoya_sources()
        return split24(old, FIRST, TITLES, N3_ROLES, with_sessions=with_sessions, assume_clips=assume_clips,
                       prior_paws=prior, word_first=True, kanji_per=KANJI_PER, lean_writes=True)
    finally:
        extend_level(())
