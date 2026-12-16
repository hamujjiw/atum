"""Kota 9 Yokohama (N2): 24 Paw (193–216) dari 16 Paw sumber (yokohama_a, yokohama_b), disusun seperti Shizuoka.

Peran tiap Paw (latihan, ulangan, ujian tahap) sama dengan kota N3/N2; 120 kanji N2 Yokohama 5 per Paw.
"""
from ejaan import extend_level
from n2 import yokohama_a, yokohama_b
from n2.kanji_shizuoka import CARRIERS as SHIZUOKA_CARRIERS
from n2.kanji_yokohama import CARRIERS
from n2.shizuoka24 import build_shizuoka24
from n3.kanji_kyoto import CARRIERS as KYOTO_CARRIERS
from n3.kanji_nagoya import CARRIERS as NAGOYA_CARRIERS
from n3.kanji_osaka import CARRIERS as OSAKA_CARRIERS
from n3.kyoto24 import build_kyoto24
from n3.nagoya24 import build_nagoya24
from n3.osaka24 import N3_ROLES, build_osaka24
from n4.kobe24 import build_kobe24
from n4.okayama24 import build_okayama24
from n4.split24 import split24

FIRST = 193
KANJI_PER = 5

SOURCES = [
    yokohama_a.s1, yokohama_a.s2, yokohama_a.s3, yokohama_a.s4,
    yokohama_a.s5, yokohama_a.s6, yokohama_a.s7, yokohama_a.s8,
    yokohama_b.s9, yokohama_b.s10, yokohama_b.s11, yokohama_b.s12,
    yokohama_b.s13, yokohama_b.s14, yokohama_b.s15, yokohama_b.s16,
]

TITLES = [
    ('Pelabuhan Yokohama', 'Port of Yokohama'),
    ('Menjelang pelayaran', 'Ahead of the voyage'),
    ('Pecinan Chukagai', 'Yokohama Chinatown'),
    ('Gudang Bata Merah', 'Red Brick Warehouse'),
    ('Pameran seni teluk', 'Bay art exhibition'),
    ('Kantor & bisnis', 'Office & business'),
    ('Proyek & kerja tim', 'Projects & teamwork'),          # paw-199: ni-motozuite, ni-kakete-wa (s5)
    ('Prestasi & mata uang', 'Results & currency'),         # paw-200: ni-shite, to-iu-mono-da (s5+s6)
    ('Uang & ekonomi', 'Money & economy'),                  # paw-201: to-iu-mono-dewa-nai, mono-ga-aru (s6)
    ('Taman Yamashita & pantai', 'Yamashita Park & beach'), # paw-202: mono-nara, mono-wo (s7)
    ('Pesisir & cuaca badai', 'Coast & storm weather'),     # paw-203: koto-wa-koto-da-ga, te-naranai (s7+s8)
    ('Siaga bencana & harapan', 'Disaster safety & hope'),  # paw-204: te-yamanai, ni-taenai (s8)
    ('Sejarah pelabuhan', 'Port history'),                  # paw-205: sue-ni, ageku (s9)
    ('Warisan & gaya hidup', 'Heritage & lifestyle'),       # paw-206: no-amari, kiri (s9+s10)
    ('Gaya hidup modern', 'Modern lifestyle'),              # paw-207: koto-naku, zu-ni-wa-okanai (s10)
    ('Rapat & negosiasi', 'Meetings & negotiation'),        # paw-208: zaru-wo-enai, uru-enai (s11)
    ('Usulan & jalur kereta', 'Proposals & rail lines'),    # paw-209: nomi-narazu, wo-kawakiri-ni (s11+s12)
    ('Jalur kereta teluk', 'Bay rail lines'),               # paw-210: ni-hoka-naranai, ni-kagitta-koto-dewa-nai (s12)
    ('Layanan pelanggan', 'Customer service'),              # paw-211: to-areba, to-suru-to (s13)
    ('Layanan & kabar baru', 'Service & latest news'),      # paw-212: ni-seyo, to-no-koto-da (s13+s14)
    ('Media & berita kota', 'Media & city news'),
    ('Festival pelabuhan', 'Harbor festival'),
    ('Kenangan Yokohama', 'Memories of Yokohama'),
    ('Menuju Tokyo', 'Bound for Tokyo'),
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


def build_yokohama_sources():
    return [build(kanji) for build, kanji in zip(SOURCES, _kanji_chunks())]


def build_yokohama24(with_sessions=True, assume_clips=True, prior=None):
    if prior is None:
        ok = build_okayama24(with_sessions=False, assume_clips=assume_clips)
        kb = build_kobe24(with_sessions=False, assume_clips=assume_clips)
        os_p = build_osaka24(with_sessions=False, assume_clips=assume_clips, prior=kb)
        ky = build_kyoto24(with_sessions=False, assume_clips=assume_clips, prior=os_p)
        ng = build_nagoya24(with_sessions=False, assume_clips=assume_clips, prior=[*ok, *kb, *os_p, *ky])
        sh = build_shizuoka24(with_sessions=False, assume_clips=assume_clips, prior=[*ok, *kb, *os_p, *ky, *ng])
        prior = [*ok, *kb, *os_p, *ky, *ng, *sh]
    extend_level(c for c, _, _ in [*OSAKA_CARRIERS, *KYOTO_CARRIERS, *NAGOYA_CARRIERS, *SHIZUOKA_CARRIERS, *CARRIERS])
    try:
        old = build_yokohama_sources()
        return split24(old, FIRST, TITLES, N3_ROLES, with_sessions=with_sessions, assume_clips=assume_clips,
                       prior_paws=prior, word_first=True, kanji_per=KANJI_PER, lean_writes=True)
    finally:
        extend_level(())
