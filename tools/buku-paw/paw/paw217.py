from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-217',
    series='Tokyo · Tahap 1 · Tiba di Tokyo',
    goals=[
        'mengecualikan satu hal dari keseluruhan ("kecuali ...") memakai Nをのぞいて',
        'mengesampingkan satu hal sementara ("terlepas dari ...") memakai Nはべつとして',
        'mengenal kosakata kontur tanah, jalanan, dan ruang hijau di sekitar Tokyo',
        'membaca dan menulis 5 kanji N2: 坂 谷 丘 泉 桜',
    ],
    warmup=[
        fill('東京で働くようになってからというもの、毎日おうふくしています', 'からというもの', lead='Lengkapi:', hint='sejak saat itu terus'),
        fill('進路をかんがえたすえに、旅立ちをきめたしだいです', 'しだいです', lead='Lengkapi:', hint='begitulah ceritanya'),
        fill('横浜へきてからというもの、毎日がたのしくなりました', 'からというもの', lead='Lengkapi:', hint='sejak datang'),
    ],
    vocab=[
        ('Bentuk tanah dan jalanan', ['sakamichi', 'tani', 'oka', 'oodoori', 'shuuhen', 'chikei']),
        ('Alam kota dan permukiman', ['sakurairo', 'matsubayashi', 'ume', 'ryokuchi', 'namikimichi', 'juutakugai']),
    ],
    trace=['tani', 'oka'],
    spell=['ume', 'chikei'],
    patterns=[
        Pattern(
            'wo-nozoite',
            'Nをのぞいて: kecuali N',
            'N + をのぞいて + keadaan keseluruhan',
            examples=['坂道をのぞいて、この町の道は広いです', '丘をのぞいて、この公園は静かです'],
            body='Pola *Nをのぞいて* menandai satu bagian yang dikeluarkan dari pernyataan umum ("kecuali N"). Bagian belakang menjelaskan kondisi seluruh sisa kelompok atau wilayah tersebut secara netral, misalnya saat menggambarkan jalan atau taman.',
            tips=[
                'N selalu berupa kata benda yang langsung diikuti partikel を, seperti 坂道をのぞいて dan 丘をのぞいて.',
                'Saat menerangkan kata benda di belakangnya, bentuk penghubungnya memakai partikel の di akhir frasa (*wo nozoita* N).',
            ],
            exercise=[
                fill('坂道をのぞいて、この町の道は広いです', 'をのぞいて', hint='kecuali'),
                order('丘をのぞいて、この公園は静かです', ['丘を', 'のぞいて、', 'この公園は', '静かです']),
                write('Tulis: "Kecuali bukit kecilnya, taman ini tenang."', '丘をのぞいて、この公園は静かです'),
            ],
        ),
        Pattern(
            'wa-betsu-toshite',
            'Nはべつとして: terlepas dari N',
            'N + はべつとして + penilaian atau poin utama',
            examples=['味はべつとして、梅の色はとてもきれいです', '値段はべつとして、桜色の服が好きです'],
            body='Pola *Nはべつとして* mengesampingkan satu faktor untuk sementara agar kamu bisa fokus pada penilaian utama. Faktor N biasanya tidak ikut dinilai, atau secara halus dianggap kurang ideal, namun pembicara ingin menyoroti sisi lainnya.',
            tips=[
                'Berbeda dari をのぞいて yang mengeluarkan anggota, はべつとして menahan satu aspek (seperti 値段 atau 味) dari pembahasan.',
                'Sering dipakai sebelum pujian pada aspek lain, seperti 味はべつとして sebelum memuji warna bunga prem.',
            ],
            exercise=[
                fill('味はべつとして、梅の色はとてもきれいです', 'はべつとして', hint='terlepas dari'),
                order('値段はべつとして、桜色の服が好きです', ['値段は', 'べつとして、', '桜色の服が', '好きです']),
                write('Tulis: "Terlepas dari harganya, saya suka baju warna merah muda sakura."', '値段はべつとして、桜色の服が好きです'),
            ],
        ),
    ],
    kanji_words={
        '坂': [('坂道', 'さかみち', 'jalan menanjak')],
        '谷': [('谷', 'たに', 'lembah')],
        '丘': [('丘', 'おか', 'bukit kecil')],
        '泉': [('温泉', 'おんせん', 'pemandian air panas, onsen')],
        '桜': [('桜色', 'さくらいろ', 'merah muda sakura')],
    },
    dialog={
        'title': 'Langkah pertama menyusuri Tokyo',
        'intro': 'Baru saja pindah dari Yokohama ke Tokyo, Rina berjalan santai bersama Tanaka sambil mengamati jalanan, taman hutan pinus, dan deretan toko di sekitar permukiman barunya.',
        'lines': [
            ('Rina', '横浜をはなれるのは惜しいですが、東京へいくことになったしだいです'),
            ('Tanaka', '坂道をのぞいて、この町の道は広いです'),
            ('Rina', '大通りをのぞいて、この町の道はせまいです'),
            ('Tanaka', '場所はべつとして、松林の公園はとても静かです'),
            ('Rina', '値段はべつとして、桜色の服が好きです'),
        ],
        'questions': [
            ask('Bagaimana kesan Tanaka tentang jalan di kota itu?', 'Kecuali jalan menanjaknya, jalan di kota itu lebar (坂道をのぞいて、この町の道は広いです).'),
            ask('Apa yang disukai Rina tanpa memikirkan harganya?', 'Ia menyukai baju warna merah muda sakura (値段はべつとして、桜色の服が好きです).'),
        ],
    },
    culture=[
        (
            'Tanjakan Yamanote dan lembah di jantung Tokyo',
            'Meski tampak datar dari stasiun, Tokyo penuh 坂道 dan 谷. Wilayah perbukitan barat (*Yamanote*) seperti Kagurazaka dan Azabu memiliki ratusan tanjakan bernama, sedangkan Shibuya dan Yotsuya berada di cekungan lembah.',
        ),
        (
            'Menyambut 梅 sebelum musim 桜 di ibu kota',
            'Di Tokyo, warga sudah menikmati mekarnya bunga prem (梅) sejak Februari di Kuil Yushima Tenjin atau Taman Hanegi. Sekitar sebulan kemudian, barulah 桜 bermekaran serempak di sepanjang Chidorigafuchi dan taman kota.',
        ),
    ],
    final=[
        read('坂道をのぞいて、この町の道は広いです'),
        read('場所はべつとして、松林の公園はとても静かです'),
        write('Tulis: "Kecuali jalan raya utamanya, jalan di kota ini sempit."', '大通りをのぞいて、この町の道はせまいです'),
        kanji_write(('さかみち', '坂道'), ('たに', '谷'), ('おか', '丘'), ('おんせん', '温泉'), ('さくらいろ', '桜色')),
    ],
    can=[
        'mengecualikan satu bagian dari keseluruhan memakai Nをのぞいて',
        'mengesampingkan satu aspek sementara memakai Nはべつとして',
        'membaca dan menulis kanji 坂 谷 丘 泉 桜',
    ],
)
