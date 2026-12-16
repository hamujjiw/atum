from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-86',
    series='Kobe · Tahap 7 · Balai warga',
    goals=[
        'menyatakan pengecualian ("selain ...") memakai Nいがい',
        'mengungkapkan rasa lega atas tindakan yang sudah dilakukan memakai Vてよかったです',
        'memahami pengumuman fasilitas warga dan rasa lega saat sempat mengejar kereta',
        'membaca dan menulis 4 kanji: 合 転 自 走',
    ],
    warmup=[
        fill('この公園のさくらはきれいだと言われています', '言われています', lead='Lengkapi:', hint='disebut'),
        fill('祭りはむりょうだと言うことです', 'と言うことです', lead='Lengkapi:', hint='katanya'),
        order('土曜日にこうみんかんでかいぎがあると言うことです', ['土曜日', 'に', 'こうみんかん', 'で', 'かいぎ', 'がある', 'と言うことです']),
    ],
    vocab=[
        ('Pengecualian dan layanan warga', ['igai', 'tsukaemasen', 'sanka-dekimasu', 'aiteimasu', 'sankasha', 'soudan']),
        ('Sempat dan lega di jalan', ['maniau-v', 'maniatte', 'kiite']),
    ],
    trace=['igai', 'soudan'],
    spell=['sankasha', 'maniau-v', 'kiite'],
    patterns=[
        Pattern(
            'igai',
            'Nいがい: menyatakan pengecualian "selain ..."',
            'N + いがい + (は / も / のN) + kalimat',
            examples=[
                'じゅうみんいがいはちゅうしゃじょうを使えません',
                'こうみんかんは日曜日いがい開いています',
                'けいじばんのお知らせのかいぎはじゅうみんいがいもさんかできます',
            ],
            body='Kata *いがい* ("selain ...") menempel langsung di belakang kata benda untuk mengecualikan satu hal '
                 'dari keseluruhan (*日曜日いがい開いています* = buka selain hari Minggu). Tambah *は* untuk larangan/batas '
                 '(*じゅうみんいがいはちゅうしゃじょうを使えません*), atau *も* untuk menyertakan pihak luar (*じゅうみんいがいもさんかできます*).',
            tips=[
                'いがい menempel langsung tanpa の di belakang kata benda: 日曜日いがい, bukan ✗{日曜日のいがい}.',
                'Perhatikan bedanya partikel setelah いがい: じゅうみんいがいはちゅうしゃじょうを使えません (selain warga tidak boleh) vs じゅうみんいがいもさんかできます (selain warga pun boleh ikut).',
            ],
            exercise=[
                fill('こうみんかんは日曜日いがい開いています', 'いがい', hint='selain'),
                order('じゅうみんいがいも祭りにさんかできます', ['じゅうみん', 'いがい', 'も', '祭り', 'に', 'さんかできます']),
                write('Tulis: "Selain hari Sabtu bisa konsultasi."', '土曜日いがいはそうだんが出来ます'),
            ],
        ),
        Pattern(
            'te-yokatta',
            'Vてよかったです: rasa lega "untung / syukur tadi ..."',
            'Vて + よかったです',
            examples=[
                '電車に間に合ってよかったです',
                'タクシーに乗ってよかったです',
                '早く家を出てよかったです',
            ],
            body='Saat kamu merasa *lega dan bersyukur* karena tadi sudah mengambil tindakan yang tepat, gabungkan '
                 'kata kerja bentuk *て* dengan *よかったです* (*電車に間に合ってよかったです*, *早く家を出てよかったです*, '
                 '*えきいんに聞いてよかったです*).',
            tips=[
                'Karena ini rasa lega atas hal yang sudah terjadi, selalu pakai bentuk lampau よかったです (bukan いいです).',
                'Untuk rasa lega karena *tidak* melakukan sesuatu, pakai bentuk ないで + よかったです.',
            ],
            exercise=[
                fill('電車に間に合ってよかったです', '間に合って', hint='sempat (bentuk て)'),
                order('早く家を出てよかったです', ['早く', '家', 'を', '出て', 'よかったです']),
                write('Tulis: "Untung saya bertanya ke petugas stasiun."', 'えきいんに聞いてよかったです'),
            ],
        ),
    ],
    kanji_words={
        '合': [('間に合います', 'まにあいます', 'sempat, tepat waktu'), ('間に合いません', 'まにあいません', 'tidak sempat')],
        '転': [('自転車', 'じてんしゃ', 'sepeda'), ('運転', 'うんてん', 'menyetir, mengemudi')],
        '自': [('自転車', 'じてんしゃ', 'sepeda'), ('自動車', 'じどうしゃ', 'mobil, kendaraan bermotor')],
        '走': [('走る', 'はしる', 'berlari'), ('走りましょう', 'はしりましょう', 'ayo lari')],
    },
    dialog={
        'title': 'Aturan balai warga dan lega sempat naik kereta',
        'intro': 'Rina dan Tanaka membaca aturan fasilitas balai warga lalu bergegas menuju stasiun tepat waktu.',
        'lines': [
            ('Tanaka', 'こうみんかんは日曜日いがい開いています'),
            ('Rina', 'けいじばんのお知らせのかいぎはじゅうみんいがいもさんかできます'),
            ('Tanaka', 'じゅうみんいがいはちゅうしゃじょうを使えません'),
            ('Rina', '早く家を出てよかったです'),
            ('Tanaka', '電車に間に合ってよかったです'),
        ],
        'questions': [
            ask('Hari apa balai warga tutup menurut Tanaka?', 'Hari Minggu (日曜日いがい開いています).'),
            ask('Apakah orang selain warga boleh ikut rapat dan memakai tempat parkir?', 'Boleh ikut rapat (じゅうみんいがいもさんかできます), tetapi tidak boleh memakai tempat parkir (ちゅうしゃじょうを使えません).'),
            ask('Mengapa Rina dan Tanaka merasa lega di akhir?', 'Karena berangkat dari rumah lebih awal dan sempat naik kereta.'),
        ],
    },
    culture=[
        (
            'Layanan そうだん gratis untuk warga asing di Kobe',
            'Pemerintah Kota Kobe dan pusat warga internasional menyediakan loket そうだん (konsultasi) bagi penduduk '
            'baru soal tempat tinggal, sampah, hingga kesehatan — banyak acara terbuka juga untuk じゅうみんいがい.',
        ),
        (
            'Ketepatan jadwal kereta dan kebiasaan berangkat awal',
            'Kereta lokal di kawasan Kobe–Osaka (JR, Hankyu, Hanshin) berjalan sangat tepat menit. Berangkat 10 menit '
            'lebih awal (早く家を出てよかったです) adalah kunci supaya tidak stres mengejar kereta.',
        ),
    ],
    final=[
        read('じゅうみんいがいはちゅうしゃじょうを使えません'),
        read('電車に間に合ってよかったです'),
        write('Tulis: "Untung saya naik taksi."', 'タクシーに乗ってよかったです'),
        kanji_write(('まにあいます', '間に合います'), ('じてんしゃ', '自転車'), ('はしる', '走る')),
    ],
    can=[
        'menyatakan pengecualian memakai Nいがい dengan partikel は atau も yang tepat',
        'mengungkapkan rasa lega atas keputusan yang diambil memakai Vてよかったです',
        'membaca dan menulis kanji 合 転 自 走',
    ],
)
