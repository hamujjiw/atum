from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-104',
    series='Osaka, Tahap 4: Pasar dan obrolan',
    goals=[
        'menyatakan kesan "kayak ..." atau sifat "gampang ..." memakai 〜っぽい',
        'menyatakan hal yang selalu berulang setiap kali dengan 〜たびに',
        'mengenal kosakata jalan Midosuji, sifat, dan kenangan',
        'membaca dan menulis 5 kanji N3: 経 最 現 当 治',
    ],
    warmup=[
        fill('会議は明日だっけ', 'だっけ', lead='Lengkapi:', hint='... ya?'),
        fill('たこやきなんかどうですか', 'なんか', lead='Lengkapi:', hint='misalnya'),
        fill('きげんは今日だっけ', 'きげん', lead='Lengkapi:', hint='batas waktu'),
    ],
    vocab=[
        ('Kesan dan sifat', ['wasureppoi', 'osakajin', 'seikaku', 'taishoku', 'tokuni', 'jissai']),
        ('Tempat dan aksi', ['midousuji', 'omoidashimasu', 'kawarimasu', 'shutchou', 'juutai', 'houdou-n3', 'jouhou']),
    ],
    trace=['seikaku', 'midousuji'],
    spell=['osakajin', 'wasureppoi'],
    patterns=[
        Pattern(
            'ppoi',
            'N／V(ます)っぽい: terasa seperti / gampang ...',
            'N / V(akar ます) + っぽいです',
            examples=['私は忘れっぽいです', 'その人はおおさかじんっぽいです'],
            body='Akhiran *っぽい* menempel pada kata benda untuk arti "terkesan seperti" (*おおさかじんっぽい*, *子どもっぽい*), atau pada akar *ます* untuk kecenderungan (*忘れっぽい* = gampang lupa). Seluruh bentuknya berfungsi seperti kata sifat *い*.',
            tips=[
                'Saat berubah ke bentuk negatif atau lampau, っぽい ikut aturan kata sifat い (akhiran い berubah seperti kata sifat い biasa), bukan kata sifat な.',
            ],
            exercise=[
                fill('私は忘れっぽいです', '忘れっぽい', hint='pelupa'),
                order('その人はおおさかじんっぽいです', ['その人は', 'おおさかじん', 'っぽいです']),
                write('Tulis: "Baju ini kesannya kekanak-kanakan."', 'この服は子どもっぽいです'),
            ],
        ),
        Pattern(
            'tabini',
            'V(kamus)／Nのたびに: setiap kali ...',
            'V(kamus) / N + の + たびに + hasil yang selalu sama',
            examples=['おおさかに来るたびにたこやきを食べます', 'この歌を聞くたびにかぞくを思い出します'],
            body='Pakai *たびに* untuk menyatakan bahwa setiap kali peristiwa pertama terjadi, peristiwa kedua selalu ikut terjadi. Kata kerja memakai bentuk kamus langsung (*来るたびに*, *聞くたびに*), sedangkan kata benda dihubungkan dengan *の* sebelum *たびに*.',
            tips=[
                'Jangan pakai たびに untuk rutinitas waktu yang pasti setiap hari seperti ✗{毎朝のたびに}; gunakan untuk peristiwa atau kesempatan berulang.',
            ],
            exercise=[
                fill('おおさかに来るたびにたこやきを食べます', 'たびに', hint='setiap kali'),
                order('この歌を聞くたびにかぞくを思い出します', ['この歌を', '聞くたびに', 'かぞくを', '思い出します']),
                write('Tulis: "Setiap kali pindahan, saya membeli perabot."', '引っ越しのたびに家具を買います'),
            ],
        ),
    ],
    kanji_words={
        '経': [('経験', 'けいけん', 'pengalaman')],
        '最': [('最悪', 'さいあく', 'parah sekali, sial banget')],
        '現': [('現金', 'げんきん', 'uang tunai')],
        '当': [('本当', 'ほんとう', 'sungguh')],
        '治': [('治る', 'なおる', 'sembuh')],
    },
    dialog={
        'title': 'Jalan-jalan di sepanjang Midosuji',
        'intro': 'Sambil menyusuri jalan utama Midosuji, Rina dan Yuki saling bercerita tentang kebiasaan mereka tiap berada di Osaka.',
        'lines': [
            ('Yuki', 'おおさかに来るたびにたこやきを食べます'),
            ('Rina', '引っ越しのたびに家具を買います'),
            ('Yuki', 'その人はおおさかじんっぽいです'),
            ('Rina', '私は忘れっぽいです'),
            ('Yuki', 'この歌を聞くたびにかぞくを思い出します'),
        ],
        'questions': [
            ask('Apa yang selalu dilakukan Rina setiap kali pindahan?', 'Membeli perabot (家具を買います).'),
            ask('Apa yang teringat oleh Yuki setiap kali mendengar lagu itu?', 'Ia teringat keluarganya (かぞくを思い出します).'),
        ],
    },
    culture=[
        (
            'Jalan utama みどうすじ dengan deretan pohon ginkgo',
            'みどうすじ adalah bulevar ikonik sepanjang sekitar 4 km yang menghubungkan Umeda dan Namba. Setiap musim gugur, ratusan pohon ginkgo di sepanjang jalan ini menguning serentak.',
        ),
        (
            'Karakter ceria おおさかじん',
            'Warga Osaka (おおさかじん) dikenal ramah, ekspresif, suka bercanda, dan cepat akrab dengan orang baru. Gaya bicaranya yang hangat menjadi salah satu daya tarik utama Kansai.',
        ),
    ],
    final=[
        read('その人はおおさかじんっぽいです'),
        read('この歌を聞くたびにかぞくを思い出します'),
        write('Tulis: "Setiap kali datang ke Osaka, saya makan takoyaki."', 'おおさかに来るたびにたこやきを食べます'),
        kanji_write(('けいけん', '経験'), ('さいあく', '最悪'), ('げんきん', '現金'), ('ほんとう', '本当'), ('なおる', '治る')),
    ],
    can=[
        'mengungkapkan kesan atau kecenderungan dengan 〜っぽい',
        'menyatakan hal yang selalu berulang memakai V(kamus)／Nのたびに',
        'membaca dan menulis kanji 経 最 現 当 治',
    ],
)
