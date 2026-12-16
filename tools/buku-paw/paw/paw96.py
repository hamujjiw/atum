from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-96',
    series='Kobe · Tahap 12 · Pamit dari Kobe',
    goals=[
        'menyampaikan harapan baik bagi diri sendiri atau lawan bicara memakai V(kamus)といいですね',
        'menyatakan kontras yang mengecewakan ("padahal ...") memakai 〜のに',
        'berpamitan hangat menutup perjalanan N4 di 神戸 dengan お世話になりました dan また会えるといいですね',
        'membaca dan menulis 4 kanji penutup N4: 残 念 世 迎',
    ],
    warmup=[
        fill('野菜を切った後で、なべに入れます', '後で', lead='Lengkapi:', hint='sesudah memotong'),
        fill('もっと日本語を勉強すればよかったです', 'よかったです', lead='Lengkapi:', hint='seharusnya belajar'),
        fill('早く来ればよかったです', '来れば', lead='Lengkapi:', hint='seharusnya datang'),
    ],
    vocab=[
        ('Harapan dan menyambut', ['aeru', 'toiidesune', 'mukaeru-v', 'mukaeni']),
        ('Kontras padahal (のに)', ['noni', 'yakusokushita', 'kimasendeshita', 'benkyoushita', 'nareta']),
    ],
    trace=[],
    spell=['aeru', 'nareta'],
    patterns=[
        Pattern(
            'to-ii',
            'V(kamus)といいですね: menyampaikan harapan "semoga ..."',
            'V(kamus) / bentuk biasa + といいですね',
            examples=[
                'また会えるといいですね',
                '明日晴れるといいですね',
                '新しい町でも友だちが出来るといいですね',
            ],
            body='Pola *〜といいですね* dipakai untuk menyampaikan *harapan atau doa baik* bagi lawan bicara maupun '
                 'untuk kalian berdua (*また会えるといいですね*, *明日晴れるといいですね*, *新しい町でも友だちが出来るといいですね*). '
                 'Di depannya pakai kata kerja bentuk kamus (sering juga bentuk potensial seperti *会える*, *出来る*).',
            tips=[
                'Akhiran といいですね dipakai kepada teman atau lawan bicara agar harapan bersama terdengar hangat dan ramah.',
                'Ungkapan お世話になりました、また会えるといいですね adalah penutup pamitan yang sangat indah dan alami di Jepang.',
            ],
            exercise=[
                fill('また会えるといいですね', 'といいですね', hint='semoga'),
                order('新しい町でも友だちが出来るといいですね', ['新しい', '町', 'でも', '友だち', 'が', '出来る', 'といいですね']),
                write('Tulis ke teman: "Semoga kamu sempat naik shinkansen."', 'しんかんせんに間に合うといいですね'),
            ],
        ),
        Pattern(
            'noni-padahal',
            'Vた・Aのに (padahal): hasil yang bertentangan dengan harapan',
            'bentuk biasa (N / なA + な) + のに、 + hasil yang mengecewakan / tak terduga',
            examples=[
                '神戸になれたのに、ひっこすことになりました',
                'やくそくしたのに、友だちは来ませんでした',
                '天気がよかったのに、雨がふりだしました',
            ],
            body='Partikel sambung *のに* berarti *"padahal"* — menyambungkan kenyataan dengan hasil yang *tidak sesuai '
                 'harapan*, sehingga terasa rasa *kecewa, kaget, atau sayang sekali* (*神戸になれたのに、ひっこすことになりました*, '
                 '*天気がよかったのに、雨がふりだしました*). Berbeda dari ても ("walaupun", netral), のに selalu membawa emosi.',
            tips=[
                'Kata benda dan kata sifat な memakai な sebelum のに (bukan だ). Kata kerja dan kata sifat い langsung menempel (なれたのに, 天気がよかったのに).',
                'Bedakan dua fungsi のに di N4: V(kamus)のに + 便利 (Paw 60, "untuk kegunaan ...") vs kalimat + のに、hasil tak terduga ("padahal ...").',
            ],
            exercise=[
                fill('神戸になれたのに、ひっこすことになりました', 'のに', hint='padahal'),
                order('やくそくしたのに、友だちは来ませんでした', ['やくそくした', 'のに、', '友だち', 'は', '来ませんでした']),
                write('Tulis: "Padahal sudah belajar, tesnya gagal."', '勉強したのに、テストはだめでした'),
            ],
        ),
    ],
    kanji_words={
        '残': [('残念', 'ざんねん', 'sayang sekali'), ('残業', 'ざんぎょう', 'lembur')],
        '念': [('残念', 'ざんねん', 'sayang sekali')],
        '世': [('お世話になりました', 'おせわになりました', 'terima kasih atas bantuan Anda'), ('お世話になる', 'おせわになる', 'menerima bantuan')],
        '迎': [('迎える', 'むかえる', 'menjemput, menyambut'), ('迎えに', 'むかえに', 'untuk menjemput')],
    },
    dialog={
        'title': 'Sampai jumpa, 神戸',
        'intro': 'Tiba waktunya Rina pindah dari Kobe ke kota berikutnya. Ia berpamitan hangat dengan Tanaka.',
        'lines': [
            ('Rina', '神戸になれたのに、ひっこすことになりました'),
            ('Tanaka', '天気がよかったのに、雨がふりだしました'),
            ('Tanaka', '新しい町でも友だちが出来るといいですね'),
            ('Rina', '明日晴れるといいですね'),
            ('Rina', 'お世話になりました、また会えるといいですね'),
        ],
        'questions': [
            ask('Apa yang disayangkan Rina saat harus pindah dari Kobe?', 'Padahal ia sudah terbiasa tinggal di Kobe, tetapi harus pindah (神戸になれたのに、ひっこすことになりました).'),
            ask('Harapan baik apa yang diucapkan Tanaka untuk Rina di kota barunya?', 'Semoga di kota baru juga mendapat teman (新しい町でも友だちが出来るといいですね).'),
            ask('Bagaimana Rina menutup pamitannya kepada Tanaka?', 'Dengan mengucapkan terima kasih atas bantuan selama ini dan berharap bisa bertemu lagi (お世話になりました、また会えるといいですね).'),
        ],
    },
    culture=[
        (
            'Makna dalam dari お世話になりました',
            'Saat pindah rumah, pindah kerja, atau lulus di Jepang, お世話になりました adalah ungkapan terima kasih paling '
            'penting. Secara harfiah berarti "saya telah banyak merepotkan dan dibantu oleh Anda", menunjukkan rasa hormat atas semua kebaikan selama ini.',
        ),
        (
            'Menutup tahap N4 dari 神戸 menuju perjalanan berikutnya',
            'Setelah menuntaskan perjalanan dari Okayama hingga hidup mandiri di 神戸 (Paw 49–96), kamu telah '
            'menguasai seluruh inti pola kalimat dan 192 kanji N4 — bekal kuat untuk berinteraksi sehari-hari di Jepang maupun melangkah ke tingkat N3.',
        ),
    ],
    final=[
        read('神戸になれたのに、ひっこすことになりました'),
        read('お世話になりました、また会えるといいですね'),
        fill('天気がよかったのに、雨がふりだしました', 'のに', lead='Lengkapi:', hint='padahal'),
        kanji_write(('ざんねん', '残念'), ('おせわになりました', 'お世話になりました'), ('むかえる', '迎える')),
    ],
    can=[
        'menyampaikan harapan baik dengan hangat memakai V(kamus)といいですね',
        'menyatakan kontras yang mengecewakan memakai 〜のに ("padahal")',
        'membaca dan menulis kanji 残 念 世 迎',
    ],
)
