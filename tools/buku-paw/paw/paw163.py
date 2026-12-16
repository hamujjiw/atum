from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-163',
    series='Nagoya · Tahap 10 · Dragons',
    goals=[
        'menyatakan tidak terpengaruh oleh syarat atau kondisi apa pun memakai Nにかかわらず',
        'menyatakan hasil mengejutkan yang berlawanan dengan keadaan ("meskipun ...") dengan Nにもかかわらず',
        'mengenal kosakata bisbol, tim Chunichi Dragons Nagoya, dan dukungan penggemar',
        'membaca dan menulis 5 kanji N3: 勝 負 投 打 点',
    ],
    warmup=[
        fill('かいだんで転びそうになりました', 'そうになりました', lead='Lengkapi:', hint='hampir terjadi'),
        fill('深い所の魚は見づらいです', 'づらい', lead='Lengkapi:', hint='susah dilihat'),
        fill('この靴は歩きづらいです', '歩き', lead='Lengkapi:', hint='berjalan'),
    ],
    vocab=[
        ('Tim dan pertandingan bisbol', ['doragonzu', 'katsu', 'makeru', 'ouen', 'nageru', 'utsu', 'hibiku']),
        ('Skor dan persaingan', ['tanoshimu', 'tokuten', 'makemashita', 'ichii', 'arasou', 'yaburu', 'tasu', 'tsukamu']),
    ],
    trace=['ouen', 'tokuten'],
    spell=['katsu', 'makeru'],
    patterns=[
        Pattern(
            'ni-kakawarazu',
            'Nにかかわらず: tanpa memandang N / apa pun N-nya',
            'N / AかBか + にかかわらず + tetap berlaku',
            examples=['勝つか負けるかにかかわらず、ファンはドラゴンズをおうえんします', '天気にかかわらず、試合はあります'],
            body='Gunakan *にかかわらず* untuk menegaskan bahwa suatu aturan, kegiatan, atau dukungan berlaku sama *tanpa memandang* usia, cuaca, atau hasil menang-kalah (*天気にかかわらず*, *ねんれいにかかわらず*).',
            tips=[
                'Perhatikan satu huruf も yang mengubah arti total: にかかわらず = "tanpa memandang", sedangkan にもかかわらず = "meskipun (padahal sudah begitu)".',
            ],
            exercise=[
                fill('天気にかかわらず、試合はあります', 'にかかわらず', hint='apa pun / tanpa memandang'),
                order('勝つか負けるかにかかわらず、ファンはドラゴンズをおうえんします', ['勝つか負けるか', 'にかかわらず、', 'ファンは', 'ドラゴンズをおうえんします']),
                write('Tulis: "Tanpa memandang umur, semua bisa menikmati bisbol."', 'ねんれいにかかわらず、野球を楽しむことができます'),
            ],
        ),
        Pattern(
            'ni-mo-kakawarazu',
            'Nにもかかわらず: meskipun / walaupun N (di luar dugaan)',
            'N / V(biasa) / A + にもかかわらず + hasil tak terduga',
            examples=['雨にもかかわらず、ファンがたくさん来ました', 'ドラゴンズは得点が多いにもかかわらず、負けました'],
            body='Tambahkan *も* menjadi *にもかかわらず* untuk menyatakan pertentangan kuat dalam gaya rapi/berita ("meski hujan deras, penggemar tetap membludak", "meski skornya banyak, ternyata kalah").',
            tips=[
                'Kata benda langsung menempel tanpa だ (雨にもかかわらず), sedangkan kata sifat い dan kata kerja langsung bentuk biasa (得点が多いにもかかわらず).',
            ],
            exercise=[
                fill('雨にもかかわらず、ファンがたくさん来ました', 'にもかかわらず', hint='meskipun'),
                order('ドラゴンズは得点が多いにもかかわらず、負けました', ['ドラゴンズは', '得点が多い', 'にもかかわらず、', '負けました']),
                write('Tulis: "Meski hujan, banyak penggemar datang."', '雨にもかかわらず、ファンがたくさん来ました'),
            ],
        ),
    ],
    kanji_words={
        '勝': [('勝つ', 'かつ', 'menang')],
        '負': [('負ける', 'まける', 'kalah')],
        '投': [('投げる', 'なげる', 'melempar')],
        '打': [('打つ', 'うつ', 'memukul')],
        '点': [('得点', 'とくてん', 'skor')],
    },
    dialog={
        'title': 'Menyemangati Chunichi Dragons di Nagoya',
        'intro': 'Sato mengajak Rina menonton pertandingan bisbol di Nagoya dan menceritakan fanatisme pendukung Chunichi Dragons.',
        'lines': [
            ('Sato', '天気にかかわらず、試合はあります'),
            ('Rina', '雨にもかかわらず、ファンがたくさん来ました'),
            ('Sato', '勝つか負けるかにかかわらず、ファンはドラゴンズをおうえんします'),
            ('Rina', 'ドラゴンズは得点が多いにもかかわらず、負けました'),
            ('Sato', 'ねんれいにかかわらず、野球を楽しむことができます'),
        ],
        'questions': [
            ask('Apa yang tetap dilakukan penggemar Dragons menang atau kalah?', 'Mereka tetap mendukung Dragons (ファンはドラゴンズをおうえんします).'),
            ask('Hasil mengejutkan apa yang dialami Dragons walau sudah mencetak banyak skor?', 'Mereka tetap kalah (得点が多いにもかかわらず、負けました).'),
        ],
    },
    culture=[
        (
            'Chunichi ドラゴンズ, kebanggaan warga Nagoya',
            'ドラゴンズ (Chunichi Dragons) adalah tim bisbol profesional kebanggaan Nagoya yang bermarkas di Vantelin Dome Nagoya. Karena stadionnya berkubah tertutup, pertandingan bisa digelar 天気にかかわらず (hujan maupun cerah).',
        ),
        (
            'Budaya おうえん (yel-yel) bisbol Jepang',
            'Menonton 野球 di stadion Jepang sangat meriah karena setiap pemain punya lagu sorakan khusus dan kelompok suporter memainkan terompet serta menepukkan tongkat sorak kompak sepanjang pertandingan.',
        ),
    ],
    final=[
        read('天気にかかわらず、試合はあります'),
        read('ドラゴンズは得点が多いにもかかわらず、負けました'),
        write('Tulis: "Meski hujan, banyak penggemar datang."', '雨にもかかわらず、ファンがたくさん来ました'),
        kanji_write(('かつ', '勝つ'), ('まける', '負ける'), ('なげる', '投げる'), ('うつ', '打つ'), ('とくてん', '得点')),
    ],
    can=[
        'menyatakan ketidakterikatan pada syarat apa pun memakai Nにかかわらず',
        'mengungkapkan pertentangan kuat di luar dugaan memakai Nにもかかわらず',
        'membaca dan menulis kanji 勝 負 投 打 点',
    ],
)
