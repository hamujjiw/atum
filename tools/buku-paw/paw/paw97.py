from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-97',
    series='Osaka · Tahap 1 · Tiba di Osaka',
    goals=[
        'menyatakan kejadian yang baru saja berlangsung dengan pola V(た)ばかり',
        'menjelaskan aturan atau kebiasaan tetap memakai V(kamus/ない)ことになっている',
        'mengenal kosakata awal kehidupan baru di Umeda dan aturan kantor',
        'membaca dan menulis 5 kanji N3: 同 社 員 題 意',
    ],
    warmup=[
        fill('また会えるといいですね', 'といい', lead='Lengkapi:', hint='semoga bisa bertemu lagi'),
        fill('やくそくしたのに、友だちは来ませんでした', 'のに', lead='Isi penghubung:', hint='padahal sudah janji'),
        fill('明日晴れるといいですね', '晴れる', lead='Lengkapi:', hint='cerah'),
    ],
    vocab=[
        ('Kehidupan baru di Osaka', ['umeda', 'shinseikatsu', 'hikkoshita', 'naratta']),
        ('Aturan di stasiun dan kantor', ['tabako', 'suwanai', 'shain', 'seifuku']),
    ],
    trace=['umeda', 'seifuku'],
    spell=['shain', 'tabako'],
    patterns=[
        Pattern(
            'ta-bakari',
            'V(た)ばかり: baru saja terjadi',
            'V(た) + ばかりです',
            examples=['うめだの駅に着いたばかりです'],
            body='Pakai *V(た)ばかりです* saat pembicara merasa suatu peristiwa baru saja berlangsung, baik baru beberapa menit lalu maupun beberapa minggu lalu. Tempelkan langsung *ばかりです* di belakang kata kerja bentuk *た* seperti *着いた* atau *始まった*.',
            tips=[
                'Jangan pakai bentuk kamus atau bentuk ます sebelum ばかり: pakai 着いたばかりです, bukan ✗{着くばかりです} atau ✗{着きましたばかりです}.',
            ],
            exercise=[
                fill('うめだの駅に着いたばかりです', 'ばかり', hint='baru saja'),
                order('うめだの駅に着いたばかりです', ['うめだの駅', 'に', '着いた', 'ばかりです']),
                write('Tulis: "Kehidupan baru saya baru saja dimulai."', 'しんせいかつは始まったばかりです'),
            ],
        ),
        Pattern(
            'koto-ni-natteiru',
            'V(kamus)ことになっている: aturan atau ketetapan yang berlaku',
            'V(kamus / ない) + ことになっています',
            examples=['駅でたばこをすわないことになっています', '社員はせいふくを着ることになっています'],
            body='Pola *ことになっています* dipakai untuk menjelaskan peraturan, jadwal, atau kebiasaan bersama yang sudah ditetapkan pihak lain (stasiun, kantor, atau masyarakat). Untuk larangan, pakai bentuk *ない* di depannya seperti *すわないことになっています*.',
            tips=[
                'Bedakan ことになりました (keputusan yang baru saja dibuat) dengan ことになっています (aturan yang sudah berlaku terus-menerus).',
            ],
            exercise=[
                fill('社員はせいふくを着ることになっています', 'ことになっています', hint='sudah menjadi aturan'),
                order('駅でたばこをすわないことになっています', ['駅で', 'たばこを', 'すわない', 'ことになっています']),
                write('Tulis: "Sampah harus dibuang pagi hari."', 'ごみは朝出すことになっています'),
            ],
        ),
    ],
    kanji_words={
        '同': [('同じ', 'おなじ', 'sama')],
        '社': [('会社', 'かいしゃ', 'perusahaan')],
        '員': [('店員', 'てんいん', 'pegawai toko')],
        '題': [('問題', 'もんだい', 'masalah, soal')],
        '意': [('意味', 'いみ', 'arti, makna')],
    },
    dialog={
        'title': 'Hari pertama di Umeda',
        'intro': 'Rina baru turun di Stasiun Umeda dan mendapat penjelasan singkat dari Tanaka tentang aturan tempat tinggal serta kantor barunya di Osaka.',
        'lines': [
            ('Rina', 'うめだの駅に着いたばかりです'),
            ('Tanaka', '駅でたばこをすわないことになっています'),
            ('Tanaka', '部屋でたばこをすわないことになっています'),
            ('Tanaka', '社員はせいふくを着ることになっています'),
            ('Rina', 'また会えるといいですね'),
        ],
        'questions': [
            ask('Rina baru saja tiba di mana?', 'Di Stasiun Umeda (うめだの駅).'),
            ask('Dua aturan apa yang disampaikan Tanaka kepada Rina?', 'Tidak boleh merokok di stasiun dan kamar, serta karyawan wajib memakai seragam.'),
        ],
    },
    culture=[
        (
            'Labirin bawah tanah Umeda',
            'Kawasan うめだ adalah pusat bisnis utara Osaka yang menghubungkan beberapa stasiun besar (JR, Hankyu, Hanshin, dan kereta bawah tanah) lewat lorong belanja bawah tanah yang sangat luas, sampai dijuluki "Umeda Dungeon".',
        ),
        (
            'Aturan merokok di ruang publik Osaka',
            'Di banyak jalan utama dan stasiun Osaka, merokok sambil berjalan dilarang keras dan hanya boleh di area khusus merokok. Papan pengumuman sering menjelaskan aturan semacam ini dengan gaya sopan seperti ことになっています.',
        ),
    ],
    final=[
        read('うめだの駅に着いたばかりです'),
        read('部屋でたばこをすわないことになっています'),
        write('Tulis: "Karyawan wajib memakai seragam."', '社員はせいふくを着ることになっています'),
        kanji_write(('おなじ', '同じ'), ('かいしゃ', '会社'), ('てんいん', '店員'), ('もんだい', '問題'), ('いみ', '意味')),
    ],
    can=[
        'menyatakan hal yang baru saja terjadi dengan V(た)ばかりです',
        'menjelaskan aturan atau kebiasaan tetap dengan ことになっています',
        'membaca dan menulis kanji 同 社 員 題 意',
    ],
)
