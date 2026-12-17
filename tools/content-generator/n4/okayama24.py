"""Okayama 24 Paw (`docs/Rancangan_N4_48_Paw_atum.md`, disetujui pemilik 3 Desember 2026: "oke Okayama 24").

Isi Okayama lama (16 Paw, 48 pola, 96 kanji di `paw37.py` sampai `paw52.py`) disusun ulang menjadi 24 Paw yang seringan N5:
tiap Paw mengenalkan 2 pola (jari 1 dan 2, diambil utuh dari jari pola Paw lama beserta kata, kartu, dan soalnya), jari 3
mengulang satu pola dari beberapa Paw sebelumnya sambil mengenalkan 4 kanji, lalu jari 4, telapak, dan Ingat lagi disusun
dari kalimat kedua pola itu. Urutan pola dan kanji tetap urutan lama, jadi beban naik tetap halus.

Spesifikasi Paw lama tetap menjadi sumber kalimat dan kata; berkas ini hanya membagi ulang.
"""
from n4.batch3 import build_okayama_all
from n4.split24 import split24

# Paw Okayama baru lebih pendek, jadi pengisi sesi mendahulukan menulis (L07) dan pasangan (L05) sebelum susun kalimat
# (L06) dan pilih kanji (L09), supaya porsinya setara N5.
OKAYAMA_ROLES = {
    'recognize': ['L03', 'L05', 'L02', 'L06', 'L09', 'L03w', 'L02w'],
    'produce': ['L04', 'L07', 'L06', 'L09', 'L04w'],
    'mix': ['L07', 'L05', 'L02', 'L04', 'L03', 'L06', 'L09', 'L03w', 'L04w', 'L02w'],
    'review': ['L04', 'L07', 'L05', 'L02', 'L03', 'L06', 'L09', 'L04w', 'L03w', 'L02w'],
    'any': ['L03', 'L04', 'L02', 'L07', 'L05', 'L06', 'L09', 'L02j', 'L03w', 'L04w', 'L02w', 'L02wj'],
}
FIRST = 49

# Judul Paw baru (bagian 3 Rancangan, tabel Okayama 24 Paw).
TITLES = [
    ('Tiba dan bertanya', 'Arriving and asking'),
    ('Minta tolong dan bisa', 'Asking for help and can do'),
    ('Bisa atau tidak di kedai', 'Can or cannot at the diner'),
    ('Kafe dekat stasiun', 'A café near the station'),
    ('Kamar sudah siap', 'The room is ready'),
    ('Bersiap menginap', 'Getting ready to stay'),
    ('Rencana ke pulau', 'Plans for the island'),
    ('Mencoba dan menyarankan', 'Trying and suggesting'),
    ('Di klinik', 'At the clinic'),
    ('Cara ke Korakuen', 'How to get to Korakuen'),
    ('Kalau dan supaya', 'If and so that'),
    ('Belajar dan menabung', 'Studying and saving'),
    ('Toko oleh-oleh', 'The souvenir shop'),
    ('Memilih dan kabar festival', 'Choosing and festival news'),
    ('Cuaca hari festival', 'Festival day weather'),
    ('Hari sial', 'An unlucky day'),
    ('Buatan Okayama dan kerja', 'Made in Okayama and work'),
    ('Kerja paruh waktu', 'Part-time work'),
    ('Di museum', 'At the museum'),
    ('Menjelaskan dan menyambut tamu', 'Explaining and welcoming guests'),
    ('Melayani tamu di penginapan', 'Serving guests at the ryokan'),
    ('Bicara sopan tentang diri', 'Speaking humbly about yourself'),
    ('Minta tolong dan bersiap', 'Asking politely and getting ready'),
    ('Sampai jumpa, Okayama', 'See you, Okayama'),
]


def build_okayama24(with_sessions=True, assume_clips=True):
    old = build_okayama_all(with_sessions=False, assume_clips=assume_clips)
    return split24(old, FIRST, TITLES, OKAYAMA_ROLES, with_sessions=with_sessions, assume_clips=assume_clips)


def kanji_paws():
    """Nomor Paw baru tiap kanji Okayama (4 per Paw, urutan lama)."""
    old = build_okayama_all(with_sessions=False)
    carriers = [c['char'] for paw in old for c in paw['carriers']]
    return {char: FIRST + index // 4 for index, char in enumerate(carriers)}
