from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-116',
    series='Osaka · Tahap 10 · Cuaca dan kejadian',
    goals=[
        'menyatakan tidak bisa melakukan/menolak sesuatu karena tuntutan sosial memakai V(kamus/ない)わけにはいかない',
        'mengenang kebiasaan masa lalu ("dulu sering ...") dengan V(た)ものだ',
        'mengenal kosakata tanggung jawab sosial, acara minum, dan masa kecil',
        'membaca dan menulis 5 kanji N3: 散 喜 押 曲 払',
    ],
    warmup=[
        fill('忘れないようにメモをします', 'ように', lead='Lengkapi:', hint='supaya'),
        fill('自転車で行けないことはないです', 'ことはない', lead='Lengkapi:', hint='bukannya tidak'),
        fill('遅れないように早く出ます', '遅れない', lead='Lengkapi:', hint='tidak terlambat'),
    ],
    vocab=[
        ('Kewajiban dan undangan', ['kotowaru-v', 'nomikai', 'tanomi', 'shiriai', 'kouryuu', 'shinyou']),
        ('Kenangan masa kecil', ['kodomonokoro', 'asonda', 'osananajimi', 'kenkashita', 'kenka', 'nakanaori']),
    ],
    trace=['tanomi', 'nomikai'],
    spell=['kotowaru-v', 'asonda'],
    patterns=[
        Pattern(
            'wake-ni-wa-ikanai',
            'V(kamus/ない)わけにはいかない: tidak bisa begitu saja ...',
            'V(kamus / ない) + わけにはいきません',
            examples=['社長の頼みをことわるわけにはいきません', '明日は試験だから、休むわけにはいきません'],
            body='Gunakan *V(kamus)わけにはいきません* saat secara fisik mungkin dilakukan, tetapi karena tanggung jawab, etika, atau keadaan kita *tidak bisa* melakukannya. Dengan bentuk *ない* (*行かないわけにはいきません*), artinya "mau tidak mau harus pergi".',
            tips=[
                'Bedakan bentuk potensial negatif ("secara fisik tidak bisa") dengan 休むわけにはいきません ("merasa tidak pantas/tidak mungkin bolos demi tanggung jawab").',
            ],
            exercise=[
                fill('社長の頼みをことわるわけにはいきません', 'わけにはいきません', hint='tidak bisa menolak begitu saja'),
                order('明日は試験だから、休むわけにはいきません', ['明日は', '試験だから、', '休む', 'わけにはいきません']),
                write('Tulis: "Saya tidak bisa tidak datang ke acara minum."', '飲み会に行かないわけにはいきません'),
            ],
        ),
        Pattern(
            'mono-da',
            'V(た)ものだ: dulu sering ... (kenangan lama)',
            'V(た) + ものです',
            examples=['おさななじみとはよくけんかしたものです'],
            body='Pola *V(た)ものです* dipakai untuk mengenang kebiasaan yang berulang kali dilakukan di masa lalu dengan perasaan rindu atau nostalgia ("dulu waktu kecil sering ..."). Sering muncul bersama *よく* atau *毎日*.',
            tips=[
                'Jangan pakai V(た)ものです untuk kejadian kemarin atau peristiwa yang cuma terjadi sekali; pola ini khusus kenangan lama yang berulang.',
            ],
            exercise=[
                fill('おさななじみとはよくけんかしたものです', 'ものです', hint='dulu sering'),
                order('おさななじみとはよくけんかしたものです', ['おさななじみとは', 'よく', 'けんかした', 'ものです']),
                write('Tulis: "Waktu pelajar, dulu saya makan udon tiap hari."', '学生の時は毎日うどんを食べたものです'),
            ],
        ),
    ],
    kanji_words={
        '散': [('散歩', 'さんぽ', 'jalan-jalan santai')],
        '喜': [('喜ぶ', 'よろこぶ', 'senang, gembira')],
        '押': [('押す', 'おす', 'menekan, mendorong')],
        '曲': [('曲がる', 'まがる', 'belok')],
        '払': [('払う', 'はらう', 'membayar')],
    },
    dialog={
        'title': 'Tugas kantor dan kenangan masa kecil',
        'intro': 'Sambil rehat sepulang kerja, Tanaka dan Sato mengobrol soal permintaan direktur, acara minum, ujian besok, dan teman masa kecil.',
        'lines': [
            ('Tanaka', '社長の頼みをことわるわけにはいきません'),
            ('Sato', '飲み会に行かないわけにはいきません'),
            ('Tanaka', '明日は試験だから、休むわけにはいきません'),
            ('Sato', 'おさななじみとはよくけんかしたものです'),
        ],
        'questions': [
            ask('Dua hal apa yang tidak bisa ditolak atau dilewatkan Tanaka dan Sato?', 'Permintaan direktur (社長の頼み) dan acara minum (飲み会).'),
            ask('Kenangan masa kecil apa yang diceritakan Sato?', 'Ia dulu sering bertengkar dengan teman masa kecilnya (おさななじみ).'),
        ],
    },
    culture=[
        (
            'Peran のみかい di perusahaan Jepang',
            'のみかい (acara minum dan makan bersama rekan kerja) di Jepang sering menjadi ajang mencairkan suasana di luar jam kantor. Peserta tidak wajib minum alkohol; minuman nonalkohol seperti teh oolong sangat umum dipesan.',
        ),
        (
            'Kegiatan warga (自治会) di permukiman Jepang',
            'Di lingkungan perumahan Jepang, ada asosiasi warga yang mengatur jadwal kebersihan, festival lokal, dan papan informasi keliling. Ikut membantu sedikit demi sedikit membuat pendatang cepat diterima tetangga.',
        ),
    ],
    final=[
        read('社長の頼みをことわるわけにはいきません'),
        read('おさななじみとはよくけんかしたものです'),
        write('Tulis: "Besok ujian, jadi saya tidak bisa bolos."', '明日は試験だから、休むわけにはいきません'),
        kanji_write(('さんぽ', '散歩'), ('よろこぶ', '喜ぶ'), ('おす', '押す'), ('まがる', '曲がる'), ('はらう', '払う')),
    ],
    can=[
        'menyatakan keterikatan tanggung jawab memakai V(kamus/ない)わけにはいきません',
        'mengenang kebiasaan masa lalu memakai V(た)ものです',
        'membaca dan menulis kanji 散 喜 押 曲 払',
    ],
)
