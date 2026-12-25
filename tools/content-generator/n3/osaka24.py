"""Kota 5 Osaka (N3): Paw 85–108, 24 Paw dalam 12 tahap (`docs/arsip/Rancangan_N3_atum.md`).

Sama seperti Kobe: 16 Paw sumber (48 pola) dibagi `split24` menjadi 24 Paw dengan 2 pola baru dan 1 pola ulang per Paw,
tetapi kanjinya 5 per Paw (120 kanji N3). Kanji N3 hanya ditampilkan selama Osaka dibangun, jadi Paw 1–84 tidak
berubah.
"""
from ejaan import extend_level
from n3 import osaka_a, osaka_b
from n3.kanji_osaka import CARRIERS
from n4.kobe24 import build_kobe24
from n4.split24 import split24

FIRST = 97
KANJI_PER = 5

# Sesi N3 sama pendeknya dengan Kobe (13 sesi per Paw), jadi pilihan isi sesi mendahulukan pilih kalimat (L04) dan
# pasangan (L05), dan soal tulis (L07) paling akhir, supaya porsi ketiganya tetap di patokan N5 (Cetak Biru). Dipakai
# juga oleh Kyoto dan Nagoya.
N3_ROLES = {
    'recognize': ['L04', 'L03', 'L05', 'L02', 'L06', 'L09', 'L03w', 'L02w'],
    'produce': ['L04', 'L06', 'L09', 'L07', 'L04w'],
    'mix': ['L04', 'L05', 'L03', 'L02', 'L06', 'L09', 'L07', 'L03w', 'L04w', 'L02w'],
    'review': ['L04', 'L05', 'L03', 'L02', 'L06', 'L09', 'L07', 'L04w', 'L03w', 'L02w'],
    'any': ['L04', 'L05', 'L03', 'L02', 'L06', 'L09', 'L07', 'L02j', 'L03w', 'L04w', 'L02w', 'L02wj'],
}

SOURCES = [osaka_a.s1, osaka_a.s2, osaka_a.s3, osaka_a.s4, osaka_a.s5, osaka_a.s6, osaka_a.s7, osaka_a.s8,
           osaka_b.s9, osaka_b.s10, osaka_b.s11, osaka_b.s12, osaka_b.s13, osaka_b.s14, osaka_b.s15, osaka_b.s16]

TITLES = [
    ('Baru tiba di Osaka', 'Just arrived in Osaka'),
    ('Hari pertama kerja', 'First day at work'),
    ('Aturan kantor', 'Office rules'),
    ('Kota kuliner', 'Food city'),
    ('Pengin banget', 'Dying for it'),
    ('Belanja di pasar', 'Market shopping'),
    ('Ngobrol santai', 'Casual chat'),
    ('Tiap kali lewat', 'Every time I pass'),
    ('Sekalian jalan', 'While I am out'),
    ('Kebiasaan buruk', 'Bad habits'),
    ('Festival Tenjin', 'Tenjin Festival'),
    ('Habis festival', 'After the festival'),
    ('Rencana batal', 'Plans that fell through'),
    ('Beda daerah', 'Different regions'),
    ('Rapat kantor', 'Office meeting'),
    ('Panggung komedi', 'Comedy stage'),
    ('Makin lama makin', 'More and more'),
    ('Di tengah hujan', 'In the middle of the rain'),
    ('Bantu tetangga', 'Helping neighbors'),
    ('Kenangan lama', 'Old memories'),
    ('Kunci belajar', 'The key to learning'),
    ('Dibanding kota lain', 'Compared to other cities'),
    ('Apa pun yang terjadi', 'No matter what'),
    ('Sampai jumpa, Osaka', 'See you, Osaka'),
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


def build_osaka_sources():
    return [build(kanji) for build, kanji in zip(SOURCES, _kanji_chunks())]


def build_osaka24(with_sessions=True, assume_clips=True, prior=None):
    if prior is None:
        prior = build_kobe24(with_sessions=False, assume_clips=assume_clips)
    extend_level(c for c, _, _ in CARRIERS)
    try:
        old = build_osaka_sources()
        return split24(old, FIRST, TITLES, N3_ROLES, with_sessions=with_sessions, assume_clips=assume_clips,
                       prior_paws=prior, word_first=True, kanji_per=KANJI_PER, lean_writes=True)
    finally:
        extend_level(())
