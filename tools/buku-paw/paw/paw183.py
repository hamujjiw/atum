from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-183',
    series='Shizuoka · Tahap 8 · Hamamatsu',
    goals=[
        'menyatakan sesuatu dilakukan sampai habis tanpa sisa memakai V(ます)つくす',
        'menegaskan tekad kuat untuk membuktikan suatu hal dengan Vてみせる',
        'mengenal kosakata partitur, konser, musisi, dan alat musik di Hamamatsu',
        'membaca dan menulis 5 kanji N2: 鐘 響 譜 鼓 聴',
    ],
    warmup=[
        fill('この旅館はすこし古いところがあります', 'ところがあります', lead='Lengkapi:', hint='punya bagian'),
        fill('はままつで笛をつくりあげました', 'あげました', lead='Lengkapi:', hint='selesaikan'),
        fill('彼は長い歌をうたいあげました', 'あげました', lead='Lengkapi:', hint='sampai tuntas'),
    ],
    vocab=[
        ('Notasi, nada, dan bunyi', ['fumen', 'onpu', 'neiro', 'waon', 'kodou', 'chouryoku', 'utagoe']),
        ('Konser, musisi, dan instrumen', ['taiko', 'baiorin', 'choushuu', 'ongakukai', 'ongakuka', 'kyokumei']),
    ],
    trace=['ongakukai', 'chouryoku'],
    spell=['fumen', 'baiorin'],
    patterns=[
        Pattern(
            'tsukusu',
            'V(ます)つくす: melakukan V sampai habis',
            'V(akar ます) + つくす / つくしました',
            examples=['譜面を全部よみつくしました', 'れんしゅうを全部やりつくしました'],
            body='Pola *Vつくす* menempel pada akar *ます* kata kerja untuk menyatakan suatu tindakan dilakukan *sampai tuntas dan tak bersisa* (*よみつくしました* = membaca habis semua; *やりつくしました* = mengerahkan seluruh latihan). Sering dipadukan dengan kata *全部*.',
            tips=[
                'Bedakan dari あげる (Paw 182): あげる fokus pada selesainya satu karya, sedangkan つくす menekankan "semuanya sampai habis, tidak ada yang tersisa".',
                'Pola ini menggambarkan semangat total, misalnya mendengarkan seluruh musik (ききつくしました) atau mencoba semua cara.',
            ],
            exercise=[
                fill('譜面を全部よみつくしました', 'つくしました', hint='sampai habis'),
                order('れんしゅうを全部やりつくしました', ['れんしゅうを', '全部', 'やりつくしました']),
                write('Tulis: "Saya menyelesaikan semua latihan sepenuhnya."', 'れんしゅうを全部やりつくしました'),
            ],
        ),
        Pattern(
            'te-miseru',
            'Vてみせる: bertekad pasti membuktikan V',
            'V(bentuk て) + みせる / みせます',
            examples=['音楽会でバイオリンをひいてみせます', 'きっと有名な音楽家になってみせます'],
            body='Selain arti harfiah "memperlihatkan cara melakukan V", pola *Vてみせる* menyatakan *tekad kuat pembicara* untuk pasti berhasil dan membuktikannya (*きっと〜なってみせます* = pasti akan menjadi ...). Sering diperkuat kata keterangan *きっと*.',
            tips=[
                'Gunakan untuk tekad diri sendiri (orang pertama) di depan orang lain atau saat menyemangati diri sendiri.',
                'Jangan tertukar dengan *te miru* ("mencoba"): *te miru* terasa ingin mencoba dulu, sedangkan てみせる tegas penuh keyakinan.',
            ],
            exercise=[
                fill('音楽会でバイオリンをひいてみせます', 'てみせます', hint='pasti buktikan'),
                order('きっと有名な音楽家になってみせます', ['きっと', '有名な音楽家に', 'なってみせます']),
                write('Tulis: "Saya pasti akan menjadi musisi terkenal."', 'きっと有名な音楽家になってみせます'),
            ],
        ),
    ],
    kanji_words={
        '鐘': [('鐘', 'かね', 'lonceng')],
        '響': [('響き', 'ひびき', 'gema, alunan bunyi')],
        '譜': [('譜面', 'ふめん', 'partitur, lembaran not')],
        '鼓': [('太鼓', 'たいこ', 'genderang, taiko')],
        '聴': [('聴力', 'ちょうりょく', 'daya dengar')],
    },
    dialog={
        'title': 'Semangat menjelang konser di Hamamatsu',
        'intro': 'Di depan aula konser Hamamatsu, Rina dan Tanaka berbincang tentang persiapan latihan musik yang padat dan impian tampil di atas panggung.',
        'lines': [
            ('Tanaka', 'はままつの音楽をききつくしました'),
            ('Rina', '譜面を全部よみつくしました'),
            ('Tanaka', 'れんしゅうを全部やりつくしました'),
            ('Rina', '音楽会でバイオリンをひいてみせます'),
            ('Tanaka', '次の音楽会でせいこうしてみせます'),
        ],
        'questions': [
            ask('Apa yang sudah dibaca habis oleh Rina?', 'Seluruh partitur (譜面を全部よみつくしました).'),
            ask('Tekad apa yang diucapkan Tanaka untuk konser berikutnya?', 'Ia pasti akan sukses pada konser berikutnya (次の音楽会でせいこうしてみせます).'),
        ],
    },
    culture=[
        (
            'Act City Hamamatsu dan ruang konser harmonika',
            'Ikon modern kota Hamamatsu adalah menara Act City yang dirancang menyerupai bentuk harmonika. Di kompleks ini terdapat aula konser akustik besar yang menjadi tuan rumah Kompetisi Piano Internasional Hamamatsu.',
        ),
        (
            'Jaringan Kota Kreatif Musik UNESCO',
            'Hamamatsu adalah kota pertama di Asia yang bergabung dalam UNESCO Creative Cities Network bidang musik pada 2014. Sepanjang tahun, warga dan pelajar rutin menggelar pertunjukan musik jalanan, orkes tiup, hingga festival band.',
        ),
    ],
    final=[
        read('はままつの音楽をききつくしました'),
        read('次の音楽会でせいこうしてみせます'),
        write('Tulis: "Saya membaca seluruh partitur sampai habis."', '譜面を全部よみつくしました'),
        kanji_write(('かね', '鐘'), ('ひびき', '響き'), ('ふめん', '譜面'), ('たいこ', '太鼓'), ('ちょうりょく', '聴力')),
    ],
    can=[
        'menyatakan tindakan dilakukan sampai habis tanpa sisa memakai V(ます)つくす',
        'menegaskan tekad kuat untuk membuktikan sesuatu dengan Vてみせる',
        'membaca dan menulis kanji 鐘 響 譜 鼓 聴',
    ],
)
