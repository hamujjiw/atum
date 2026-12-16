from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-152',
    series='Nagoya · Tahap 4 · Rasa Nagoya',
    goals=[
        'mengontraskan dua keadaan berbeda atau berjalan bersamaan memakai 〜いっぽうで',
        'menyatakan pilihan yang lebih baik daripada pilihan yang tak disukai dengan 〜くらいなら',
        'mengenal kosakata kawasan Osu, jalan pintas, dan perubahan menu',
        'membaca dan menulis 5 kanji N3: 適 煙 完 候 抜',
    ],
    warmup=[
        fill('てばさきがおいしいものだから、食べすぎました', 'ものだから', lead='Lengkapi:', hint='soalnya'),
        fill('食堂は安いはんめん、種類が少ないです', 'はんめん', lead='Lengkapi:', hint='di sisi lain'),
        fill('名古屋の気候は、夏が暑いはんめん、冬は寒いです', '気候', lead='Lengkapi:', hint='iklim'),
    ],
    vocab=[
        ('Perubahan menu dan tren', ['kansei', 'menyuu', 'owarimashita', 'herimashita', 'yunyuu', 'tamotsu', 'enerugi']),
        ('Berjalan ke Osu', ['oosu', 'nukemichi', 'aruite', 'shimin', 'shisetsu', 'hanni', 'tonikaku']),
    ],
    trace=['oosu', 'kansei'],
    spell=['menyuu', 'nukemichi'],
    patterns=[
        Pattern(
            'ippou-de',
            '〜いっぽうで: sementara itu / di sisi lain ...',
            'V(biasa) / いA / なA + な + いっぽうで + keadaan lain',
            examples=['彼はたばこを吸わないいっぽうで、お酒はよく飲みます', '新しいメニューが完成したいっぽうで、古いメニューは終わりました'],
            body='Gunakan *〜いっぽうで* untuk menjajarkan dua sisi yang berbeda atau dua tren yang berjalan bersamaan ("menu baru selesai, sementara menu lama berakhir", "kafe bertambah, sementara kantin berkurang").',
            tips=[
                'Bedakan 一方です di akhir kalimat (terus berubah ke satu arah) dengan いっぽうで di tengah kalimat (mengontraskan dua hal berbeda).',
            ],
            exercise=[
                fill('新しいメニューが完成したいっぽうで、古いメニューは終わりました', 'いっぽうで', hint='sementara di sisi lain'),
                order('彼はたばこを吸わないいっぽうで、お酒はよく飲みます', ['彼は', 'たばこを吸わない', 'いっぽうで、', 'お酒はよく飲みます']),
                write('Tulis: "Kafe bertambah, sementara kantin berkurang."', 'きっさてんが増えるいっぽうで、食堂はへりました'),
            ],
        ),
        Pattern(
            'kurai-nara',
            '〜くらいなら: daripada ..., lebih baik / mending ...',
            'V(kamus) + くらいなら + pilihan yang lebih disukai',
            examples=['電車を待つくらいなら、歩いて行きます', '高い店で買うくらいなら、おおすで買うほうがいいです'],
            body='Pakai *V(kamus)くらいなら* saat kamu benar-benar tidak menyukai opsi di depan sehingga lebih memilih opsi alternatif di belakang ("daripada menunggu kereta lama-lama, mending jalan kaki saja").',
            tips=[
                'Hal yang tidak disukai selalu diletakkan di depan くらいなら, dan pilihan yang lebih disukai di belakang (sering memakai ほうがいいです).',
            ],
            exercise=[
                fill('電車を待つくらいなら、歩いて行きます', 'くらいなら', hint='daripada'),
                order('高い店で買うくらいなら、おおすで買うほうがいいです', ['高い店で', '買うくらいなら、', 'おおすで', '買うほうがいいです']),
                write('Tulis: "Daripada jalannya macet, mending lewat jalan pintas."', '道がこむくらいなら、抜け道を使うほうがいいです'),
            ],
        ),
    ],
    kanji_words={
        '適': [('適当', 'てきとう', 'asal-asalan')],
        '煙': [('煙', 'けむり', 'asap')],
        '完': [('完成', 'かんせい', 'selesai dibuat')],
        '候': [('気候', 'きこう', 'iklim')],
        '抜': [('抜け道', 'ぬけみち', 'jalan pintas')],
    },
    dialog={
        'title': 'Jalan kaki menuju kawasan Osu',
        'intro': 'Sambil mencari jalan menuju kawasan belanja Osu, Yuki dan Rina mengobrol tentang kafe, kantin, dan rute tercepat.',
        'lines': [
            ('Yuki', 'きっさてんが増えるいっぽうで、食堂はへりました'),
            ('Rina', '名古屋の気候は、夏が暑いはんめん、冬は寒いです'),
            ('Yuki', '新しいメニューが完成したいっぽうで、古いメニューは終わりました'),
            ('Rina', '電車を待つくらいなら、歩いて行きます'),
            ('Yuki', '高い店で買うくらいなら、おおすで買うほうがいいです'),
        ],
        'questions': [
            ask('Kenapa Rina memilih jalan kaki?', 'Karena daripada menunggu kereta, ia lebih memilih berjalan kaki (電車を待つくらいなら、歩いて行きます).'),
            ask('Perubahan apa yang terjadi pada kafe dan kantin menurut Yuki?', 'Kafe bertambah (きっさてんが増える), sementara kantin berkurang (食堂はへりました).'),
        ],
    },
    culture=[
        (
            'おおす (Osu), pusat belanja meriah di Nagoya',
            'Kawasan おおす di tengah Nagoya berpusat di Kuil Osu Kannon dengan lorong pertokoan beratap yang padat: mulai dari toko baju bekas, elektronik, barang antik, hingga jajanan kaki lima dengan harga bersahabat.',
        ),
        (
            'Saus miso merah (Hatcho Miso) khas Aichi',
            'みそカツ memakai miso merah gelap khas Prefektur Aichi yang difermentasi lama sehingga aromanya pekat dan gurih manis. Bagi sebagian pendatang rasanya butuh adaptasi, tapi bagi warga lokal inilah rasa rumah.',
        ),
    ],
    final=[
        read('新しいメニューが完成したいっぽうで、古いメニューは終わりました'),
        read('高い店で買うくらいなら、おおすで買うほうがいいです'),
        write('Tulis: "Daripada nunggu kereta, mending jalan kaki."', '電車を待つくらいなら、歩いて行きます'),
        kanji_write(('てきとう', '適当'), ('けむり', '煙'), ('かんせい', '完成'), ('きこう', '気候'), ('ぬけみち', '抜け道')),
    ],
    can=[
        'mengontraskan dua tren atau sisi berbeda memakai 〜いっぽうで',
        'menyatakan pilihan alternatif yang lebih disukai memakai 〜くらいなら',
        'membaca dan menulis kanji 適 煙 完 候 抜',
    ],
)
