from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-119',
    series='Osaka · Tahap 12 · Pamit dari Osaka',
    goals=[
        'menyatakan penilaian mengejutkan ("untuk ukuran N ...") memakai Nにしては',
        'menyatakan tekad tak tergoyahkan ("sekalipun ..., tetap ...") dengan たとえ〜ても',
        'mengenal kosakata tingkat kemahiran dan tekad perpisahan',
        'membaca dan menulis 5 kanji N3: 束 列 遊 迷 夢',
    ],
    warmup=[
        fill('去年にくらべて、かんこうきゃくが増えました', 'にくらべて', lead='Lengkapi:', hint='dibandingkan'),
        fill('ねんれいのわりにわかいです', 'わりに', lead='Lengkapi:', hint='untuk ukuran'),
        fill('神戸にくらべて、おおさかは人口が多いです', '人口', lead='Lengkapi:', hint='jumlah penduduk'),
    ],
    vocab=[
        ('Tingkat kemahiran', ['shoshinsha', 'umai', 'ryuuchou', 'fukuzatsu', 'tanjun', 'saiten']),
        ('Tekad dan kenangan', ['tatoe', 'hanaretemo', 'wasuremasen', 'wakare', 'deai', 'saikai']),
    ],
    trace=['tatoe', 'umai'],
    spell=['ryuuchou', 'shoshinsha'],
    patterns=[
        Pattern(
            'nishitewa',
            'Nにしては: untuk ukuran N (di luar dugaan)',
            'N + にしては + hasil yang mengejutkan',
            examples=['外国人にしては、日本語が上手です', '初心者にしては、うまいです'],
            body='Gunakan *Nにしては* saat kenyataan yang kita lihat jauh melampaui atau menyimpang dari patokan kategori N ("untuk ukuran pemula, dia jago sekali", "untuk ukuran musim dingin, cuacanya hangat").',
            tips=[
                'Bedakan わりに (bisa memakai kata kerja/sifat + のわりに) dengan にしては (lebih sering menempel pada kategori kata benda tanpa の: 初心者にしては).',
            ],
            exercise=[
                fill('初心者にしては、うまいです', 'にしては', hint='untuk ukuran'),
                order('外国人にしては、日本語が上手です', ['外国人', 'にしては、', '日本語が', '上手です']),
                write('Tulis: "Untuk ukuran musim dingin, cuacanya hangat."', '冬にしては、あたたかいです'),
            ],
        ),
        Pattern(
            'tatoe-temo',
            'たとえ〜ても: sekalipun ..., tetap ...',
            'たとえ + V(て) / A(くて) / N(で) + も + tekad',
            examples=['たとえおおさかをはなれても、忘れません', 'たとえ雨が降っても、お祭りに行きます'],
            body='Pasangan *たとえ ... ても* menekankan pengandaian ekstrem ("sekalipun jauh", "biarpun hujan") yang tidak akan menggoyahkan tekad atau hasil di klausa belakang.',
            tips=[
                'たとえ di awal kalimat selalu menuntut pasangan 〜ても (atau 〜でも) di akhir klausa syarat; jangan lupa memasangkannya.',
            ],
            exercise=[
                fill('たとえ雨が降っても、お祭りに行きます', 'たとえ', hint='sekalipun'),
                order('たとえおおさかをはなれても、忘れません', ['たとえ', 'おおさかを', 'はなれても、', '忘れません']),
                write('Tulis: "Sekalipun sulit, saya berniat terus."', 'たとえ難しくても、続けるつもりです'),
            ],
        ),
    ],
    kanji_words={
        '束': [('花束', 'はなたば', 'buket bunga')],
        '列': [('行列', 'ぎょうれつ', 'antrean panjang')],
        '遊': [('遊ぶ', 'あそぶ', 'bermain')],
        '迷': [('迷う', 'まよう', 'tersesat')],
        '夢': [('夢', 'ゆめ', 'mimpi, cita-cita')],
    },
    dialog={
        'title': 'Pujian dan janji sebelum pindah kota',
        'intro': 'Menjelang kepindahan Rina ke Kyoto, Sato memuji kemampuan bahasa Jepangnya dan Rina mengungkapkan kenangannya terhadap Osaka.',
        'lines': [
            ('Sato', '外国人にしては、日本語が上手です'),
            ('Rina', '初心者にしては、うまいです'),
            ('Sato', '冬にしては、あたたかいです'),
            ('Rina', 'たとえおおさかをはなれても、忘れません'),
            ('Sato', 'たとえ雨が降っても、お祭りに行きます'),
        ],
        'questions': [
            ask('Pujian apa yang diberikan Sato kepada Rina?', 'Untuk ukuran orang asing, bahasa Jepangnya jago.'),
            ask('Janji apa yang diucapkan Rina menjelang meninggalkan Osaka?', 'Sekalipun meninggalkan Osaka, ia tidak akan melupakannya.'),
        ],
    },
    culture=[
        (
            'Pujian bahasa Jepang yang sopan di Jepang',
            'Saat memuji kemampuan orang lain, hindari memakai 外国人にしては secara sembarangan karena sebagian orang bisa merasa dibanding-bandingkan; cukup puji langsung 日本語が上手です agar selalu terasa hangat.',
        ),
        (
            'Tanda しょしんしゃ (stiker Wakaba) di jalan raya',
            'Di Jepang, pengemudi pemula (しょしんしゃ) wajib menempelkan stiker berbentuk tunas daun hijau-kuning (Wakaba mark) di mobil selama satu tahun pertama agar pengendara lain memberi ruang lebih sabar.',
        ),
    ],
    final=[
        read('外国人にしては、日本語が上手です'),
        read('冬にしては、あたたかいです'),
        write('Tulis: "Sekalipun meninggalkan Osaka, saya tidak akan lupa."', 'たとえおおさかをはなれても、忘れません'),
        kanji_write(('はなたば', '花束'), ('ぎょうれつ', '行列'), ('あそぶ', '遊ぶ'), ('まよう', '迷う'), ('ゆめ', '夢')),
    ],
    can=[
        'mengungkapkan kesan di luar dugaan dengan Nにしては',
        'menyatakan tekad kuat memakai たとえ〜ても',
        'membaca dan menulis kanji 束 列 遊 迷 夢',
    ],
)
