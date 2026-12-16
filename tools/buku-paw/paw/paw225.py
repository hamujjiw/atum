from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-225',
    series='Tokyo · Tahap 5 · Keputusan dan hukum',
    goals=[
        'membayangkan perasaan dari posisi orang lain memakai Nにしたら',
        'menilai sesuatu berdasarkan sudut atau patokan memakai Nからいうと',
        'mengenal kosakata evaluasi karier, reputasi, dan berkas lamaran',
        'membaca dan menulis 5 kanji N2: 評 批 締 印 署',
    ],
    warmup=[
        fill('昇進しただけでは、せいこうしたことにはなりません', 'ことにはなりません', lead='Lengkapi:', hint='bukan berarti'),
        fill('人事部としては、採用のルールを守るべきです', 'としては', lead='Lengkapi:', hint='sebagai'),
        fill('私としては、この選択がいちばん良いと思います', 'としては', lead='Lengkapi:', hint='dari posisi saya'),
    ],
    vocab=[
        ('Evaluasi dan karier', ['hyouban', 'hihan', 'hyouka', 'shoukyuu', 'keireki', 'tenshoku', 'gyouseki']),
        ('Lamaran dan standar', ['mejirushi', 'shomei', 'shigan', 'kijun', 'koyou', 'koumuin']),
    ],
    trace=['hihan', 'koyou'],
    spell=['kijun', 'shigan'],
    patterns=[
        Pattern(
            'ni-shitara',
            'Nにしたら: bagi / dari perasaan N',
            'N(orang) + にしたら + perasaan atau penilaian',
            examples=['学生にしたら、採用の試験は難しいです', '両親にしたら、子供の選択が心配です'],
            body='Pola *Nにしたら* mengajak lawan bicara menempatkan diri di posisi orang lain ("kalau jadi N, pasti merasa ..."). Bagian belakang biasanya berupa kata sifat perasaan atau penilaian seperti 心配です, うれしいです, atau 難しいです.',
            tips=[
                'Berbeda dari としては yang bisa untuk lembaga dan diri sendiri, にしたら khusus untuk membayangkan sudut pandang orang lain.',
                'Hindari memakai ✗{私にしたら}; gunakan kata orang seperti 社員にしたら, 両親にしたら, atau 学生にしたら.',
            ],
            exercise=[
                fill('学生にしたら、採用の試験は難しいです', 'にしたら', hint='bagi / jika jadi'),
                order('両親にしたら、子供の選択が心配です', ['両親にしたら、', '子供の選択が', '心配です']),
                write('Tulis: "Bagi orang tua, pilihan anak selalu jadi bahan khawatir."', '両親にしたら、子供の選択が心配です'),
            ],
        ),
        Pattern(
            'kara-iu-to',
            'Nからいうと: dilihat dari sudut / patokan N',
            'N + からいうと + penilaian atau kesimpulan',
            examples=['評判からいうと、まるのうちの会社は人気があります', 'きじゅんからいうと、この志願書類は良いです'],
            body='Pola *Nからいうと* menyampaikan penilaian yang bertumpu pada satu tolok ukur, fakta, atau sudut pandang tertentu seperti lokasi, standar, atau reputasi. Polanya sering dipakai untuk memberi evaluasi objektif.',
            tips=[
                'N umumnya berupa kata benda patokan atau aspek penilaian, misalnya きじゅん, 評判, atau 場所.',
                'Memiliki bentuk serupa yang agak lebih resmi seperti *kara ieba* dan *kara itte*, dengan makna dasar yang sama.',
            ],
            exercise=[
                fill('評判からいうと、まるのうちの会社は人気があります', 'からいうと', hint='dilihat dari'),
                order('きじゅんからいうと、この志願書類は良いです', ['きじゅん', 'からいうと、', 'この志願書類は', '良いです']),
                write('Tulis: "Dilihat dari standar, berkas lamaran ini sudah bagus."', 'きじゅんからいうと、この志願書類は良いです'),
            ],
        ),
    ],
    kanji_words={
        '評': [('評判', 'ひょうばん', 'reputasi, ulasan')],
        '批': [('批判', 'ひはん', 'kritik')],
        '締': [('締め切り', 'しめきり', 'batas waktu')],
        '印': [('目印', 'めじるし', 'tanda patokan')],
        '署': [('署名', 'しょめい', 'tanda tangan')],
    },
    dialog={
        'title': 'Menilai berkas lamaran dan kantor baru',
        'intro': 'Sambil memeriksa berkas lamaran menjelang batas waktu, Tanaka dan Rina membahas sudut pandang mahasiswa, karyawan, serta reputasi perusahaan di Marunouchi dan Shinjuku.',
        'lines': [
            ('Rina', '人事部としては、採用のルールを守るべきです'),
            ('Tanaka', '学生にしたら、採用の試験は難しいです'),
            ('Rina', '社員にしたら、批判より良いひょうかがうれしいです'),
            ('Tanaka', '評判からいうと、まるのうちの会社は人気があります'),
            ('Rina', '場所からいうと、都庁は新宿駅の近くにあって便利です'),
        ],
        'questions': [
            ask('Apa yang lebih menyenangkan bagi karyawan menurut Rina?', 'Evaluasi yang baik lebih menyenangkan daripada kritik (社員にしたら、批判より良いひょうかがうれしいです).'),
            ask('Mengapa Balai Kota Tokyo praktis dilihat dari lokasinya?', 'Karena berada dekat dari Stasiun Shinjuku (場所からいうと、都庁は新宿駅の近くにあって便利です).'),
        ],
    },
    culture=[
        (
            'Dari stempel *hanko* ke 署名 di kantor Jepang',
            'Secara tradisi, banyak dokumen kantor di Jepang membutuhkan stempel nama *hanko* sebagai tanda sah. Kini, semakin banyak instansi pemerintah dan perusahaan di Tokyo menerima 署名 tulis tangan maupun persetujuan digital.',
        ),
        (
            'Stasiun Shinjuku sebagai simpul transit raksasa',
            'Stasiun 新宿 dikenal sebagai stasiun kereta tersibuk di dunia dengan jutaan penumpang setiap hari dan ratusan pintu keluar. Papan penunjuk warna dan 目印 seperti jalur bawah tanah memudahkan akses menuju 都庁.',
        ),
    ],
    final=[
        read('社員にしたら、批判より良いひょうかがうれしいです'),
        read('場所からいうと、都庁は新宿駅の近くにあって便利です'),
        write('Tulis: "Bagi mahasiswa, ujian perekrutan terasa sangat sulit."', '学生にしたら、採用の試験は難しいです'),
        kanji_write(('ひょうばん', '評判'), ('ひはん', '批判'), ('しめきり', '締め切り'), ('めじるし', '目印'), ('しょめい', '署名')),
    ],
    can=[
        'membayangkan perasaan dari posisi orang lain memakai Nにしたら',
        'menilai sesuatu berdasarkan patokan tertentu memakai Nからいうと',
        'membaca dan menulis kanji 評 批 締 印 署',
    ],
)
