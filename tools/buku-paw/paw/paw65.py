from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-65',
    series='Okayama · Tahap 9 · Kena dan kerja',
    goals=[
        'menyatakan fakta umum, produk, atau acara tanpa menyebut pelakunya dengan Nは(tempat)でV(pasif)ています',
        'menyatakan menyuruh orang lain melakukan sesuatu memakai bentuk kausatif Nに/をVさせます',
        'mengenal kosakata kerja paruh waktu seperti スタッフ, シフト, レジ, dan ざいこ',
        'membaca dan menulis 4 kanji: 壊 割 働 早',
    ],
    warmup=[
        fill('先生に褒められました', '褒められました', lead='Lengkapi:', hint='dipuji'),
        fill('道で雨に降られました', '降られました', lead='Lengkapi:', hint='kehujanan'),
        fill('先生に怒られました', 'に', lead='Isi partikel:', hint='oleh guru'),
    ],
    vocab=[
        ('Fakta umum (pasif)', ['bijutsukan', 'sekaijuu', 'tsukurareteimasu', 'hirakareteimasu', 'aishite-rarete']),
        ('Tempat kerja dan tugas', ['sutaffu', 'shifuto', 'zangyou', 'reji', 'zaiko', 'souji', 'kyouryoku', 'hayai-early', 'hakobu-v', 'makaseru-v', 'makasemasu']),
        ('Menyuruh (kausatif)', ['hakobasemashita', 'tetsudawasemashita', 'soujisaseru', 'hatarakasemasu']),
    ],
    trace=[],
    spell=['reji', 'zaiko'],
    patterns=[
        Pattern(
            'ukemi-de',
            'Nは(tempat)でV(pasif)ています: tempat dibuat atau diadakan',
            'benda / acara + が/は + tempat + で + V(pasif)ています',
            examples=[
                'びじゅつかんでイベントが開かれています',
            ],
            body='Saat menjelaskan fakta umum — seperti di mana sebuah produk dibuat, acara diadakan, atau tempat '
                 'dikenal luas — kita tidak perlu menyebut siapa pelakunya. Gabungkan bentuk pasif dengan *ています* '
                 '(*開かれています*, *つくられています*, *しられています*).',
            tips=[
                'Tempat berlangsungnya acara atau pembuatan memakai partikel で: びじゅつかんでイベントが開かれています.',
                'Pola pasif fakta ini tidak terasa negatif/merugikan; fungsinya netral untuk menjelaskan informasi umum.',
            ],
            exercise=[
                fill('びじゅつかんでイベントが開かれています', '開かれています', hint='sedang diadakan'),
                fill('びじゅつかんでイベントが開かれています', 'で', hint='di (tempat acara)'),
                order('びじゅつかんでイベントが開かれています', ['びじゅつかん', 'で', 'イベント', 'が', '開かれています']),
            ],
        ),
        Pattern(
            'shieki',
            'Nに/をV(kausatif)させます: menyuruh orang melakukan sesuatu',
            'pemberi perintah + は + orang + に/を + V(kausatif)させます',
            examples=[
                '店長はスタッフに店をそうじさせます',
            ],
            body='Bentuk *kausatif* menyatakan "menyuruh" seseorang melakukan sesuatu. Untuk golongan I, ubah vokal '
                 'akhir *u* menjadi *a* lalu tambah *せます* (*働く → はたらかせます*, *はこぶ → はこばせました*). '
                 'Untuk golongan II, ganti る dengan *させます*; dan *します* menjadi *させます* (*そうじさせます*). '
                 'Jika kalimat sudah punya objek *を*, orang yang disuruh memakai partikel *に*.',
            tips=[
                'Hindari memakai を dua kali: karena ada 店を, orangnya memakai に → 店長はスタッフに店をそうじさせます, bukan ✗{店長はスタッフを店をそうじさせます}.',
                'Bila kata kerjanya intransitif (tidak punya objek を), orang yang disuruh memakai を.',
            ],
            exercise=[
                fill('店長はスタッフに店をそうじさせます', 'そうじさせます', hint='menyuruh membersihkan'),
                fill('店長はスタッフに店をそうじさせます', 'に', hint='orang yang disuruh'),
                order('店長はスタッフに店をそうじさせます', ['店長', 'は', 'スタッフ', 'に', '店', 'を', 'そうじさせます']),
            ],
        ),
    ],
    kanji_words={
        '壊': [('壊す', 'こわす', 'merusak (transitif)'), ('壊れて', 'こわれて', 'rusak (bentuk て)')],
        '割': [('割る', 'わる', 'memecahkan (transitif)'), ('割れやすい', 'われやすい', 'mudah pecah')],
        '働': [('働く', 'はたらく', 'bekerja'), ('働きます', 'はたらきます', 'bekerja (sopan)')],
        '早': [('早い', 'はやい', 'lebih awal, cepat (waktu)')],
    },
    dialog={
        'title': 'Suasana kerja paruh waktu dekat museum',
        'intro': 'Rina menceritakan jadwal kerja paruh waktunya di kafe dekat museum seni di Okayama kepada Tanaka.',
        'lines': [
            ('Rina', 'びじゅつかんでイベントが開かれています'),
            ('Rina', '店長はスタッフに店をそうじさせます'),
            ('Rina', 'はっきり聞こえるように、大きいこえで話します'),
            ('Tanaka', '先生に褒められましたから、ほっとしました'),
        ],
        'questions': [
            ask('Acara apa yang sedang berlangsung di dekat tempat kerja Rina?', 'Di museum seni sedang diadakan acara (びじゅつかんでイベントが開かれています).'),
            ask('Apa tugas yang disuruh manajer toko kepada para staf?', 'Membersihkan toko (店をそうじさせます).'),
            ask('Kenapa Rina berbicara dengan suara keras?', 'Supaya terdengar jelas (はっきり聞こえるように).'),
        ],
    },
    culture=[
        (
            'Kerja paruh waktu (シフト dan レジ) di Jepang',
            'Pelajar internasional di Jepang sering bekerja paruh waktu di kafe atau toko suvenir. Menjaga kebersihan '
            'toko (そうじ), mengecek ざいこ (stok), dan saling bekerja sama (きょうりょく) sangat ditekankan oleh manajer.',
        ),
        (
            'Kapan pasif fakta dipakai di papan pengumuman',
            'Di museum seni (びじゅつかん) dan kemasan produk lokal Okayama, kalimat berakhiran 〜られています sering '
            'muncul untuk menjelaskan kapan bangunan dibuat atau acara rutin yang sedang digelar.',
        ),
    ],
    final=[
        read('びじゅつかんでイベントが開かれています'),
        read('店長はスタッフに店をそうじさせます'),
        fill('はっきり聞こえるように、大きいこえで話します', '聞こえる', lead='Lengkapi:', hint='terdengar jelas'),
        kanji_write(('こわす', '壊す'), ('わる', '割る'), ('はたらく', '働く'), ('はやい', '早い')),
    ],
    can=[
        'menjelaskan fakta umum atau acara dengan Nは(tempat)でV(pasif)ています',
        'membuat kalimat kausatif Nに/をVさせます dengan partikel に dan を yang tepat',
        'membaca dan menulis kanji 壊 割 働 早',
    ],
)
