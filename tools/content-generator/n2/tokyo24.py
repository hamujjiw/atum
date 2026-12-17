"""Kota 10 Tokyo (N2): 24 Paw (217–240) dari 16 Paw sumber (tokyo_a, tokyo_b), disusun seperti Shizuoka dan Yokohama.

Peran tiap Paw (latihan, ulangan, ujian tahap) sama dengan kota N3/N2; 120 kanji N2 Tokyo 5 per Paw.
"""
from ejaan import extend_level
from n2 import tokyo_a, tokyo_b
from n2.kanji_shizuoka import CARRIERS as SHIZUOKA_CARRIERS
from n2.kanji_tokyo import CARRIERS
from n2.kanji_yokohama import CARRIERS as YOKOHAMA_CARRIERS
from n2.shizuoka24 import build_shizuoka24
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

FIRST = 217
KANJI_PER = 5

SOURCES = [
    tokyo_a.s1, tokyo_a.s2, tokyo_a.s3, tokyo_a.s4,
    tokyo_a.s5, tokyo_a.s6, tokyo_a.s7, tokyo_a.s8,
    tokyo_b.s9, tokyo_b.s10, tokyo_b.s11, tokyo_b.s12,
    tokyo_b.s13, tokyo_b.s14, tokyo_b.s15, tokyo_b.s16,
]

TITLES = [
    ('Tiba di Tokyo', 'Arriving in Tokyo'),
    ('Pesona Shibuya & Ginza', 'Shibuya & Ginza charm'),
    ('Tren & toko legendaris', 'Trends & historic shops'),
    ('Pengrajin Asakusa', 'Asakusa artisans'),
    ('Kaligrafi & Akihabara', 'Calligraphy & Akihabara'),
    ('Rekayasa presisi', 'Precision engineering'),
    ('Kantor Marunouchi', 'Marunouchi offices'),
    ('Balai Kota & rekrutmen', 'City Hall & hiring'),
    ('Evaluasi & sudut pandang', 'Evaluation & viewpoints'),
    ('Hukum & peradilan', 'Law & the courts'),
    ('Aturan & pelestarian', 'Rules & conservation'),
    ('Lingkungan & alam kota', 'Urban ecology & nature'),
    ('Kuliah & riset kampus', 'Lectures & campus research'),
    ('Ingatan & sastra Tokyo', 'Memory & Tokyo literature'),
    ('Apresiasi seni & karya', 'Art appreciation & works'),
    ('Keseharian di Tokyo', 'Daily life in Tokyo'),
    ('Rumah tangga & disiplin', 'Home life & discipline'),
    ('Etika & norma publik', 'Ethics & public norms'),
    ('Logika & argumen kritis', 'Logic & critical claims'),
    ('Sikap tenang & inovasi', 'Calm mind & innovation'),
    ('Arsitektur & perubahan', 'Architecture & change'),
    ('Tekad & pencapaian', 'Resolve & achievement'),
    ('Bimbingan & kelulusan', 'Guidance & graduation'),
    ('Langit bintang Tokyo', 'Starry skies of Tokyo'),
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


def build_tokyo_sources():
    return [build(kanji) for build, kanji in zip(SOURCES, _kanji_chunks())]


def build_tokyo24(with_sessions=True, assume_clips=True, prior=None):
    if prior is None:
        ok = build_okayama24(with_sessions=False, assume_clips=assume_clips)
        kb = build_kobe24(with_sessions=False, assume_clips=assume_clips)
        os_p = build_osaka24(with_sessions=False, assume_clips=assume_clips, prior=kb)
        ky = build_kyoto24(with_sessions=False, assume_clips=assume_clips, prior=os_p)
        ng = build_nagoya24(with_sessions=False, assume_clips=assume_clips, prior=[*ok, *kb, *os_p, *ky])
        sh = build_shizuoka24(with_sessions=False, assume_clips=assume_clips, prior=[*ok, *kb, *os_p, *ky, *ng])
        yk = build_yokohama24(with_sessions=False, assume_clips=assume_clips, prior=[*ok, *kb, *os_p, *ky, *ng, *sh])
        prior = [*ok, *kb, *os_p, *ky, *ng, *sh, *yk]
    extend_level(c for c, _, _ in [*OSAKA_CARRIERS, *KYOTO_CARRIERS, *NAGOYA_CARRIERS,
                                   *SHIZUOKA_CARRIERS, *YOKOHAMA_CARRIERS, *CARRIERS])
    try:
        old = build_tokyo_sources()
        return split24(old, FIRST, TITLES, N3_ROLES, with_sessions=with_sessions, assume_clips=assume_clips,
                       prior_paws=prior, word_first=True, kanji_per=KANJI_PER, lean_writes=True)
    finally:
        extend_level(())
