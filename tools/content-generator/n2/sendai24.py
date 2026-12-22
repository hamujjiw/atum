"""Kota 11 Sendai (N2): 24 Paw (241–264) dari 16 Paw sumber (sendai_a, sendai_b), disusun seperti Tokyo.

Peran tiap Paw (latihan, ulangan, ujian tahap) sama dengan kota N3/N2; 120 kanji N2 Sendai 5 per Paw.
"""
from ejaan import extend_level
from n2 import sendai_a, sendai_b
from n2.kanji_sendai import CARRIERS
from n2.kanji_shizuoka import CARRIERS as SHIZUOKA_CARRIERS
from n2.kanji_tokyo import CARRIERS as TOKYO_CARRIERS
from n2.kanji_yokohama import CARRIERS as YOKOHAMA_CARRIERS
from n2.shizuoka24 import build_shizuoka24
from n2.tokyo24 import build_tokyo24
from n2.yokohama24 import build_yokohama24
from n3.kanji_kyoto import CARRIERS as KYOTO_CARRIERS
from n3.kanji_nagoya import CARRIERS as NAGOYA_CARRIERS
from n3.kanji_osaka import CARRIERS as OSAKA_CARRIERS
from n3.kyoto24 import build_kyoto24
from n3.nagoya24 import build_nagoya24
from n3.osaka24 import N3_ROLES, build_osaka24
from n4.kobe24 import build_kobe24
from n4.okayama24 import build_okayama24
from n4.split24 import split24

FIRST = 241
KANJI_PER = 5

SOURCES = [
    sendai_a.s1, sendai_a.s2, sendai_a.s3, sendai_a.s4,
    sendai_a.s5, sendai_a.s6, sendai_a.s7, sendai_a.s8,
    sendai_b.s9, sendai_b.s10, sendai_b.s11, sendai_b.s12,
    sendai_b.s13, sendai_b.s14, sendai_b.s15, sendai_b.s16,
]

TITLES = [
    ('Tiba di Sendai', 'Arriving in Sendai'),
    ('Jalan Aoba', 'Aoba-dori Avenue'),
    ('Sake & bumbu Tohoku', 'Tohoku sake & seasonings'),
    ('Gyutan & lauk Sendai', 'Gyutan & Sendai dishes'),
    ('Rasa ringan & laut', 'Light flavors & the sea'),
    ('Teluk & harta Matsushima', 'Matsushima Bay & treasures'),
    ('Embun beku & kalender', 'Frost & calendars'),
    ('Angin musim & senjata', 'Seasonal storms & arms'),
    ('Date Masamune', 'Date Masamune'),
    ('Rumah & kimono', 'Home & kimono'),
    ('Rumah tradisi & Zao', 'Traditional homes & Zao'),
    ('Satwa Gunung Zao', 'Mount Zao wildlife'),
    ('Mineral & air', 'Minerals & water'),
    ('Geologi & angka', 'Geology & numbers'),
    ('Tingkat & ujian', 'Levels & exams'),
    ('Kertas & persiapan festival', 'Paper & festival prep'),
    ('Kokeshi & ruang baca', 'Kokeshi & reading rooms'),
    ('Perpustakaan & arsip', 'Libraries & archives'),
    ('Tulisan & kecenderungan', 'Writing & tendencies'),
    ('Kampus, sastra & tubuh', 'Campus, literature & body'),
    ('Tubuh & kesehatan', 'Body & health'),
    ('Klinik & upah', 'Clinics & wages'),
    ('Ekonomi & Tanabata', 'Economy & Tanabata'),
    ('Tanabata & puncak N2', 'Tanabata & N2 finale'),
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


def build_sendai_sources():
    return [build(kanji) for build, kanji in zip(SOURCES, _kanji_chunks())]


def build_sendai24(with_sessions=True, assume_clips=True, prior=None):
    if prior is None:
        ok = build_okayama24(with_sessions=False, assume_clips=assume_clips)
        kb = build_kobe24(with_sessions=False, assume_clips=assume_clips)
        os_p = build_osaka24(with_sessions=False, assume_clips=assume_clips, prior=kb)
        ky = build_kyoto24(with_sessions=False, assume_clips=assume_clips, prior=os_p)
        ng = build_nagoya24(with_sessions=False, assume_clips=assume_clips, prior=[*ok, *kb, *os_p, *ky])
        sh = build_shizuoka24(with_sessions=False, assume_clips=assume_clips, prior=[*ok, *kb, *os_p, *ky, *ng])
        yk = build_yokohama24(with_sessions=False, assume_clips=assume_clips, prior=[*ok, *kb, *os_p, *ky, *ng, *sh])
        tk = build_tokyo24(with_sessions=False, assume_clips=assume_clips, prior=[*ok, *kb, *os_p, *ky, *ng, *sh, *yk])
        prior = [*ok, *kb, *os_p, *ky, *ng, *sh, *yk, *tk]
    extend_level(c for c, _, _ in [*OSAKA_CARRIERS, *KYOTO_CARRIERS, *NAGOYA_CARRIERS,
                                   *SHIZUOKA_CARRIERS, *YOKOHAMA_CARRIERS, *TOKYO_CARRIERS, *CARRIERS])
    try:
        old = build_sendai_sources()
        return split24(old, FIRST, TITLES, N3_ROLES, with_sessions=with_sessions, assume_clips=assume_clips,
                       prior_paws=prior, word_first=True, kanji_per=KANJI_PER, lean_writes=True)
    finally:
        extend_level(())
