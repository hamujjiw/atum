from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-142',
    series='Kyoto · Tahap 11 · Perasaan',
    goals=[
        'menyatakan tindakan segera begitu syarat selesai ("begitu ..., langsung ...") memakai V(ます)しだい',
        'menyatakan aksi timbal balik ("saling ...") dengan V(ます)あう',
        'mengenal kosakata kerja tim di penginapan ryokan Kyoto',
        'membaca dan menulis 5 kanji N3: 富 婚 絶 対 雑',
    ],
    warmup=[
        fill('値段はともかくデザインが良いです', 'はともかく', lead='Lengkapi:', hint='soal ... nanti dulu'),
        fill('これが安いなんてびっくりしました', 'なんて', lead='Lengkapi:', hint='masa sih'),
        fill('広告はともかく商品はけっこう良いです', 'けっこう', lead='Lengkapi:', hint='lumayan'),
    ],
    vocab=[
        ('Segera setelah (〜しだい)', ['tsuki-shidai', 'owari-shidai', 'seiton', 'shikkari', 'shuuchuu', 'kanzen']),
        ('Kerja sama timbal balik (〜あう)', ['tasuke-au', 'hanashiau', 'mukaiau', 'sekkyokuteki', 'shoukyokuteki', 'chanto', 'shinken']),
    ],
    trace=['hanashiau', 'mukaiau'],
    spell=['tsuki-shidai', 'tasuke-au'],
    patterns=[
        Pattern(
            'shidai',
            'V(ます)しだい: begitu ... selesai, langsung ...',
            'V(akar ます) + しだい + tindakan segera',
            examples=['旅館に着きしだいれんらくします', '仕事が終わりしだい帰ります'],
            body='Tempelkan *しだい* di belakang akar *ます* untuk berjanji atau menyampaikan rencana resmi bahwa begitu V terjadi, kamu akan segera melakukan tindakan berikutnya (*着きしだい* = begitu tiba, *終わりしだい* = begitu selesai).',
            tips=[
                'しだい selalu dipakai untuk rencana di masa depan, bukan untuk kejadian lampau (untuk kejadian mendadak di masa lalu pakai とたん).',
            ],
            exercise=[
                fill('仕事が終わりしだい帰ります', 'しだい', hint='begitu selesai'),
                order('駅に着きしだい電話をします', ['駅に', '着きしだい', '電話を', 'します']),
                write('Tulis: "Begitu tiba di penginapan, saya tunjukkan fotonya."', '旅館に着きしだい写真を見せます'),
            ],
        ),
        Pattern(
            'v-au',
            'V(ます)あう: saling melakukan ...',
            'V(akar ます) + あう（合う）',
            examples=['皆で助け合うことが大切です', '店長と話し合うことにしました'],
            body='Gabungkan akar *ます* dengan *合う* (*あう*) untuk membentuk kata kerja majemuk bermakna "saling" dua arah (*助け合う* = saling membantu, *話し合う* = berunding/saling bicara, *向かい合う* = duduk berhadapan).',
            tips=[
                'Subjeknya selalu melibatkan dua pihak atau lebih (皆で, 店長と, 二人が).',
            ],
            exercise=[
                fill('皆で助け合うことが大切です', '助け合う', hint='saling membantu'),
                order('店長と話し合うことにしました', ['店長と', '話し合う', 'ことに', 'しました']),
                write('Tulis: "Ini kursi untuk dua orang yang duduk berhadapan."', '二人が向かい合う席です'),
            ],
        ),
    ],
    kanji_words={
        '富': [('富じ山', 'ふじさん', 'Gunung Fuji')],
        '婚': [('けっ婚', 'けっこん', 'pernikahan')],
        '絶': [('絶対', 'ぜったい', 'pasti, harus')],
        '対': [('絶対', 'ぜったい', 'pasti, harus')],
        '雑': [('雑し', 'ざっし', 'majalah')],
    },
    dialog={
        'title': 'Kerja sambilan di ryokan Kyoto',
        'intro': 'Rina bekerja paruh waktu di penginapan tradisional Kyoto dan berkoordinasi jadwal dengan Tanaka.',
        'lines': [
            ('Rina', '旅館に着きしだいれんらくします'),
            ('Tanaka', '駅に着きしだい電話をします'),
            ('Rina', '仕事が終わりしだい帰ります'),
            ('Tanaka', '皆で助け合うことが大切です'),
            ('Rina', '店長と話し合うことにしました'),
        ],
        'questions': [
            ask('Apa yang akan segera dilakukan Rina begitu tiba di ryokan dan begitu selesai bekerja?', 'Begitu tiba di ryokan ia langsung menghubungi, dan begitu selesai kerja ia langsung pulang.'),
            ask('Apa yang diputuskan Rina lakukan bersama kepala toko?', 'Berunding / saling berbicara (店長と話し合うことにしました).'),
        ],
    },
    culture=[
        (
            'Keramahan "omotenashi" di 旅館 Kyoto',
            '旅館 (penginapan tradisional Jepang) di Kyoto terkenal dengan perhatian detail kepada tamu—mulai dari menyiapkan teh sambutan, menata futon di ruang tatami, hingga tim staf yang saling 助け合う di balik layar.',
        ),
        (
            'Ungkapan bisnis 〜しだい dalam email Jepang',
            'Di lingkungan kerja Jepang, pola V(ます)しだいれんらくします ("begitu ..., saya segera menghubungi") adalah kalimat sopan standar yang membuat rekan kerja merasa tenang dan terjadwal.',
        ),
    ],
    final=[
        read('旅館に着きしだいれんらくします'),
        read('店長と話し合うことにしました'),
        write('Tulis: "Saling membantu bersama itu penting."', '皆で助け合うことが大切です'),
        kanji_write(('ぜったい', '絶対'), ('ぜったい', '絶対')),
    ],
    can=[
        'menyatakan rencana segera setelah sesuatu selesai memakai V(ます)しだい',
        'menyatakan tindakan saling dua arah memakai V(ます)合う',
        'membaca dan menulis kanji 富 婚 絶 対 雑',
    ],
)
