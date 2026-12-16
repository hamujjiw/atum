from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-255',
    series='Sendai · Tahap 8 · Standar & Festival',
    goals=[
        'mengungkapkan keraguan apakah sesuatu benar-benar terjadi memakai はたして〜か',
        'menekankan betapa tinggi tingkat suatu sifat atau keadaan memakai いかに〜か',
        'mengenal kosakata tingkat kemampuan, ujian masuk, norma, kamus, dan suhu di bawah nol',
        'membaca dan menulis 5 kanji N2: 兆 零 級 範 典',
    ],
    warmup=[
        fill('地質のノートを最後までよみかえします', 'かえします', lead='Lengkapi:', hint='membaca ulang'),
        fill('今年の倍率はせいぜい二倍です', 'せいぜい', lead='Lengkapi:', hint='paling banyak'),
        fill('旅行の費用はせいぜいごせんえんです', 'せいぜい', lead='Lengkapi:', hint='paling banyak'),
    ],
    vocab=[
        ('Tingkat dan ujian', ['shokyuu', 'chuukyuu', 'joukyuu', 'gakuryoku', 'doukyuusei', 'tensuu', 'manten']),
        ('Rujukan dan tanda', ['nyuushi', 'kihan', 'jiten', 'shutten', 'reika', 'kizashi']),
    ],
    trace=['jiten', 'nyuushi'],
    spell=['joukyuu', 'manten'],
    patterns=[
        Pattern(
            'hatashite',
            'はたして〜か: apakah benar-benar ...?',
            'はたして + kalimat tanya (〜でしょうか / 〜か)',
            examples=['はたして試験に合格できるでしょうか', 'はたして上級の授業にすすめるでしょうか'],
            body='Kata *はたして* diletakkan di awal kalimat tanya untuk menekankan *keraguan, cemas, atau rasa ingin tahu yang kuat*: *"apakah benar-benar ...?"*. Polanya kerap muncul saat menantikan hasil ujian, cuaca esok hari, atau kabar penting.',
            tips=[
                'はたして selalu berpasangan dengan bentuk tanya seperti でしょうか atau か di akhir kalimat.',
                'Hindari memakainya untuk pertanyaan fakta ringan; gunakan saat hasilnya belum pasti dan terasa menegangkan.',
            ],
            exercise=[
                fill('はたして試験に合格できるでしょうか', 'はたして', hint='apakah benar-benar'),
                order('はたして上級の授業にすすめるでしょうか', ['はたして', '上級の授業に', 'すすめる', 'でしょうか']),
                write('Tulis: "Apakah saya benar bisa naik ke kelas lanjut?"', 'はたして上級の授業にすすめるでしょうか'),
            ],
        ),
        Pattern(
            'ikani',
            'いかに〜か: betapa ...-nya ...',
            'いかに + いA / なA / V + か + わかる / きく',
            examples=['辞典がいかに便利かよくわかりました', '入試がいかに難しいかせんぱいにききました'],
            body='Kata *いかに* bersama *か* berarti *"betapa ..."* untuk menyoroti seberapa besar tingkat suatu sifat, pentingnya sesuatu, atau sulitnya suatu hal. Gayanya lebih tegas dan agak tertulis dibanding ungkapan sehari-hari.',
            tips=[
                'Setelah いかに, kata sifat い tetap (いかに難しいか), sedangkan kata sifat な langsung ke か (いかに便利か, いかに大切か).',
                'Klausa いかに〜か sering menjadi objek kata kerja pemahaman seperti わかりました atau ききました.',
            ],
            exercise=[
                fill('辞典がいかに便利かよくわかりました', 'いかに', hint='betapa'),
                order('入試がいかに難しいかせんぱいにききました', ['入試が', 'いかに難しいか', 'せんぱいに', 'ききました']),
                write('Tulis: "Saya dengar dari senior betapa sulitnya ujian masuk."', '入試がいかに難しいかせんぱいにききました'),
            ],
        ),
    ],
    kanji_words={
        '兆': [('一兆', 'いっちょう', 'satu triliun')],
        '零': [('零点', 'れいてん', 'nilai nol')],
        '級': [('初級', 'しょきゅう', 'tingkat dasar')],
        '範': [('規範', 'きはん', 'norma aturan')],
        '典': [('辞典', 'じてん', 'kamus referensi')],
    },
    dialog={
        'title': 'Menjelang ujian di pagi yang dingin',
        'intro': 'Sambil belajar bersama menjelang ujian di ruang hangat, Rina mengungkapkan rasa gugupnya kepada Tanaka dan berbagi kesan tentang manfaat kamus serta usaha harian.',
        'lines': [
            ('Rina', 'はたして試験に合格できるでしょうか'),
            ('Tanaka', 'はたして明日の朝は零下でしょうか'),
            ('Rina', '入試がいかに難しいかせんぱいにききました'),
            ('Tanaka', '辞典がいかに便利かよくわかりました'),
            ('Rina', '毎日の努力がいかに大切かわかります'),
        ],
        'questions': [
            ask('Apa yang dikhawatirkan Rina menjelang ujian?', 'Ia ragu apakah benar-benar bisa lulus ujian, dan sudah mendengar dari senior betapa sulitnya ujian masuk.'),
            ask('Dua hal apa yang dipahami Tanaka dan Rina di akhir percakapan?', 'Betapa praktisnya kamus referensi dan betapa pentingnya usaha setiap hari.'),
        ],
    },
    culture=[
        (
            'Musim ujian masuk di pagi bersuhu rendah',
            'Di Jepang, musim *nyuushi* (ujian masuk sekolah dan universitas) berlangsung pada Januari hingga Maret saat udara Tohoku sering turun ke *reika* (di bawah nol derajat). Keluarga dan teman biasa memberi dukungan hangat agar peserta tetap sehat.',
        ),
        (
            'Tingkat belajar dan tradisi kamus referensi',
            'Lembaga bahasa dan sekolah di Jepang membagi kemampuan ke jenjang *shokyuu* (dasar), *chuukyuu* (menengah), dan *joukyuu* (lanjut). Membuka *jiten* (kamus referensi) dan mencatat *shutten* (sumber rujukan) dibiasakan sejak dini.',
        ),
    ],
    final=[
        read('はたして上級の授業にすすめるでしょうか'),
        read('毎日の努力がいかに大切かわかります'),
        write('Tulis: "Apakah saya benar-benar bisa lulus ujian?"', 'はたして試験に合格できるでしょうか'),
        kanji_write(('いっちょう', '一兆'), ('れいてん', '零点'), ('しょきゅう', '初級'), ('きはん', '規範'), ('じてん', '辞典')),
    ],
    can=[
        'mengungkapkan keraguan dalam pertanyaan memakai はたして〜か',
        'menekankan betapa tinggi suatu sifat atau keadaan memakai いかに〜か',
        'membaca dan menulis kanji 兆 零 級 範 典',
    ],
)
