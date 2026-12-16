from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-54',
    series='Okayama · Tahap 3 · Kamar dan ryokan',
    goals=[
        'menyatakan tindakan persiapan lebih dulu dengan Vておきます',
        'menyatakan penyesalan karena telanjur terjadi atau selesai tuntas dengan Vてしまいました',
        'mengenal kosakata berkemas dan kejadian tak terduga saat menginap di 旅館',
        'membaca dan menulis 4 kanji: 旅 館 置 忘',
    ],
    warmup=[
        fill('駅から近いです。それに静かです', 'それに', lead='Lengkapi:', hint='lagipula'),
        fill('にぎやかだから、友だちと行きます', 'だから', lead='Lengkapi:', hint='karena ramai'),
        order('ドアが閉めてあります', ['ドア', 'が', '閉めて', 'あります']),
    ],
    vocab=[
        ('Berkemas dan merapikan', ['suutsukeesu', 'arakajime', 'katazukeru-v', 'naraberu-v', 'shimau-v', 'sonomama']),
        ('Bentuk -te persiapan', ['shimatte', 'tabete']),
        ('Kejadian tak terduga', ['otosu-v', 'wasurete', 'kowarete', 'otoshite', 'machigaete', 'nakushite']),
    ],
    trace=['sonomama', 'arakajime'],
    spell=['suutsukeesu', 'otosu-v', 'shimau-v'],
    patterns=[
        Pattern(
            'te-okimasu',
            'Vておきます: melakukan persiapan lebih dulu / membiarkan begitu',
            'Vて + おきます ("siapkan dulu" / "biarkan tetap begitu")',
            examples=[
                '旅館をよやくしておきます',
                'タオルをここに置いておきます',
                '電気とエアコンはそのままにしておきます',
            ],
            body='Pola *Vておきます* punya dua fungsi praktis: (1) melakukan sesuatu *lebih awal sebagai persiapan* '
                 'untuk nanti (*旅館をよやくしておきます*), dan (2) *membiarkan suatu keadaan tetap seperti semula* '
                 'untuk sementara (*そのままにしておきます*).',
            tips=[
                'Dalam bentuk 〜ておきます, kata おきます ditulis dengan hiragana (bukan kanji 置く) karena berfungsi sebagai pola tata bahasa.',
                'Bandingkan: sekadar menaruh (置く) vs タオルをここに置いておきます (menaruh dulu supaya nanti mudah dipakai).',
            ],
            exercise=[
                fill('旅館をよやくしておきます', 'ておきます', hint='pesan dulu sebagai persiapan'),
                order('タオルをここに置いておきます', ['タオル', 'をここに', '置いて', 'おきます']),
                write('Tulis: "Lampu dan AC-nya saya biarkan begitu saja."', '電気とエアコンはそのままにしておきます'),
            ],
        ),
        Pattern(
            'te-shimaimashita',
            'Vてしまいました: "aduh, telanjur ..." / selesai tuntas',
            'Vて + しまいました',
            examples=[
                'かぎを忘れてしまいました',
            ],
            body='Tempelkan *しまいました* sesudah bentuk て untuk mengungkapkan rasa *menyesal atau kaget* karena '
                 'sesuatu yang tidak diinginkan telanjur terjadi (lupa, hilang, rusak, salah jalan). Pola ini juga '
                 'dipakai untuk tindakan yang *selesai sampai habis* (misalnya habis dimakan).',
            tips=[
                'Bentuk biasa 忘れる / わすれた hanya laporan netral, sedangkan かぎを忘れてしまいました langsung menyampaikan rasa "aduh, gawat!".',
                'Perhatikan pasangan bentuk て sebelum しまいました: 忘れて, なくして, まちがえて, こわれて.',
            ],
            exercise=[
                fill('かぎを忘れてしまいました', '忘れて', hint='lupa'),
                order('かぎを忘れてしまいました', ['かぎ', 'を', '忘れて', 'しまいました']),
                ask('Apa nuansa yang ditambahkan akhiran しまいました pada kalimat かぎを忘れてしまいました?', 'Menambahkan nuansa menyesal atau kaget ("aduh, kunci telanjur ketinggalan").'),
            ],
        ),
    ],
    kanji_words={
        '旅': [('旅館', 'りょかん', 'penginapan tradisional Jepang'), ('旅行', 'りょこう', 'perjalanan wisata')],
        '館': [('旅館', 'りょかん', 'penginapan tradisional Jepang')],
        '置': [('置く', 'おく', 'meletakkan'), ('置いて', 'おいて', 'meletakkan (bentuk て)')],
        '忘': [('忘れる', 'わすれる', 'lupa')],
    },
    dialog={
        'title': 'Persiapan masuk 旅館',
        'intro': 'Rina dan Tanaka menyiapkan kamar penginapan, tetapi ada satu barang yang telanjur ketinggalan.',
        'lines': [
            ('Tanaka', '旅館をよやくしておきます'),
            ('Rina', 'タオルをここに置いておきます'),
            ('Tanaka', '電気とエアコンはそのままにしておきます'),
            ('Rina', 'ドアが閉めてあります'),
            ('Tanaka', 'かぎを忘れてしまいました'),
        ],
        'questions': [
            ask('Persiapan apa yang dilakukan Tanaka sebelum perjalanan?', 'Memesan penginapan tradisional lebih dulu (旅館をよやくしておきます).'),
            ask('Di mana Rina meletakkan handuk?', 'Di sini (ここに置いておきます).'),
            ask('Masalah apa yang menimpa Tanaka di akhir percakapan?', 'Ia telanjur melupakan kuncinya (かぎを忘れてしまいました).'),
        ],
    },
    culture=[
        (
            'Memesan 旅館 jauh-jauh hari (あらかじめ)',
            '旅館 populer di Okayama dan Kurashiki sering cepat penuh saat akhir pekan atau libur panjang. Mengurus '
            'reservasi dan jadwal makan malam lebih dulu (よやくしておきます) adalah kebiasaan penting saat wisata di Jepang.',
        ),
        (
            'Jika barang tertinggal di penginapan',
            'Bila kamu telanjur melupakan barang (忘れてしまいました) di kamar 旅館, segera hubungi resepsionis. '
            'Penginapan Jepang terkenal teliti menyimpan barang tertinggal dan sering bisa mengirimkannya lewat kurir.',
        ),
    ],
    final=[
        read('旅館をよやくしておきます'),
        read('かぎを忘れてしまいました'),
        write('Tulis: "Saya taruh handuknya di sini dulu."', 'タオルをここに置いておきます'),
        kanji_write(('りょかん', '旅館'), ('りょこう', '旅行'), ('おく', '置く'), ('わすれる', '忘れる')),
    ],
    can=[
        'menyatakan persiapan atau membiarkan suatu keadaan dengan Vておきます',
        'mengungkapkan penyesalan karena telanjur terjadi dengan Vてしまいました',
        'membaca dan menulis kanji 旅 館 置 忘',
    ],
)
