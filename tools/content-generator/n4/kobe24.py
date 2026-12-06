"""Kobe 24 Paw (`docs/Rancangan_N4_48_Paw_atum.md` bagian 4, disetujui pemilik 3 Desember 2026, pilihan B).

Spesifikasi sumber Kobe (`paw61.py` sampai `paw76.py`, 16 Paw, 48 pola, 96 kanji) dibagi ulang oleh `split24` menjadi
24 Paw seperti Okayama: 2 pola baru, 1 pola ulang, dan 4 kanji per Paw, 12 tahap. Kanji yang kata pembawanya baru
dikenalkan di Paw sesudahnya ikut digeser ke Paw itu (`word_first`).
"""
from n4.kobe_batch1 import build_kobe_batch1
from n4.okayama24 import build_okayama24
from n4.split24 import split24

FIRST = 61
# Seperti Okayama 24, tetapi soal membaca (L03, lalu L04) dan pasangan (L05) didahulukan, supaya tiap Paw Kobe masuk
# pengecualian N4-lebih-banyak-membaca (L03 paling sedikit 12%, L04 paling banyak 18,6%; keputusan pemilik 5 Desember 2026).
KOBE_ROLES = {
    'recognize': ['L03', 'L04', 'L05', 'L02', 'L06', 'L09', 'L03w', 'L02w'],
    'produce': ['L04', 'L07', 'L06', 'L09', 'L04w'],
    'mix': ['L03', 'L04', 'L05', 'L07', 'L02', 'L06', 'L09', 'L03w', 'L04w', 'L02w'],
    'review': ['L03', 'L04', 'L05', 'L07', 'L02', 'L06', 'L09', 'L04w', 'L03w', 'L02w'],
    'any': ['L04', 'L03', 'L05', 'L02', 'L07', 'L06', 'L09', 'L02j', 'L03w', 'L04w', 'L02w', 'L02wj'],
}

# Judul Paw baru (bagian 4 Rancangan, tabel Kobe 24 Paw).
TITLES = [
    ('Mulai tinggal di Kobe', 'Starting life in Kobe'),
    ('Jadwal dan kebiasaan baru', 'New schedule and habits'),
    ('Aturan sampah', 'Garbage rules'),
    ('Minta tolong tetangga', 'Asking the neighbors'),
    ('Pesan dan dugaan', 'Messages and guesses'),
    ('Paket salah alamat', 'The misdelivered parcel'),
    ('Rumah tetap hangat', 'Keeping the home warm'),
    ('Ke klinik', 'Going to the clinic'),
    ('Gejala dan pelabuhan', 'Symptoms and the port'),
    ('Mendaki Rokko', 'Climbing Rokko'),
    ('Cuaca mulai berubah', 'The weather starts to change'),
    ('Hujan tiba-tiba', 'Sudden rain'),
    ('Papan balai warga', 'The community board'),
    ('Pengumuman dan kereta', 'Notices and trains'),
    ('Hampir ketinggalan kereta', 'Almost missing the train'),
    ('Siaga bencana', 'Disaster readiness'),
    ('Latihan dan kerja bakti', 'Drill and cleanup'),
    ('Kerja bakti', 'Community cleanup'),
    ('Ngobrol di kafe', 'Chatting at a café'),
    ('Kebiasaan dan Kitano', 'Habits and Kitano'),
    ('Jalan-jalan di Kitano', 'A walk in Kitano'),
    ('Masak nabe', 'Cooking nabe'),
    ('Sesudah makan', 'After the meal'),
    ('Sampai jumpa, Kobe', 'See you, Kobe'),
]


def build_kobe24(with_sessions=True, assume_clips=True):
    prior = build_okayama24(with_sessions=False, assume_clips=assume_clips)
    old = build_kobe_batch1(with_sessions=False, assume_clips=assume_clips)
    return split24(old, FIRST, TITLES, KOBE_ROLES, with_sessions=with_sessions, assume_clips=assume_clips,
                   prior_paws=prior, word_first=True)
