from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-15',
    series='Fukuoka, Tahap 8: Jadwal dan ciri',
    goals=[
        'menyebut rentang waktu dan hari dengan pola 〜から〜まで',
        'membedakan perkiraan titik jam (〜ごろ) dan perkiraan durasi (〜くらい)',
        'menanyakan jadwal atau tanggal acara dengan いつですか',
        'membaca dan menulis 5 kanji jadwal: 午 前 後 曜 間',
    ],
    warmup=[
        fill('コーヒーを飲みません', '飲みません', lead='Lengkapi:', hint='tidak minum'),
        fill('あまりテレビを見ません', 'あまり', lead='Lengkapi:', hint='jarang'),
        fill('ときどきテレビを見ます', 'ときどき', lead='Lengkapi:', hint='kadang-kadang'),
    ],
    vocab=[
        ('Nama hari', ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']),
        ('Waktu dan durasi', ['am', 'pm', 'hours-time', 'now-t', 'when-q']),
        ('Hari dan libur', ['two-days-ago', 'two-days-later', 'every-week', 'every-month', 'day-off', 'summer-break']),
        ('Mulai, selesai, buka, tutup', ['begin-v', 'begin-masu', 'end-v', 'end-masu', 'open-v', 'open-masu', 'shut-v', 'shut-masu']),
    ],
    trace=['am', 'day-off'],
    spell=['when-q', 'now-t', 'hours-time', 'sun'],
    patterns=[
        Pattern(
            'kara',
            '〜から〜まで: dari ... sampai ...',
            'waktu / hari awal + から + waktu / hari akhir + まで + です / Vます',
            examples=['土曜日から日曜日までです', '火曜日から木曜日まで休みます', '店は午前十時から午後八時までです'],
            body='Partikel *から* menandai titik mulai ("dari") dan *まで* menandai titik akhir ("sampai") untuk hari, '
                 'bulan, maupun jam. *午前* (a.m.) dan *午後* (p.m.) selalu ditaruh di depan jam (*午前十時から午後八時まで*).',
            tips=[
                'Urutan selalu waktu dulu baru partikel: 午前十時から ("dari jam 10 pagi"), bukan ✗{から午前十時}.',
            ],
            exercise=[
                fill('火曜日から木曜日まで休みます', 'まで', hint='sampai'),
                fill('店は午前十時から午後八時までです', 'から', hint='dari'),
                order('土曜日から日曜日までです', ['土曜日から', '日曜日まで', 'です']),
            ],
        ),
        Pattern(
            'goro',
            '〜ごろ、〜くらい: "sekitar" untuk jam vs lama waktu',
            'titik jam + ごろ; lama waktu (時間) + くらい',
            examples=['六時ごろ起きます', '店は午後八時ごろ閉まります', '一時間くらい勉強します'],
            body='Keduanya berarti "sekitar", tetapi pemakaiannya berbeda jelas: *ごろ* untuk *titik waktu* (sekitar jam 6), '
                 'sedangkan *くらい* untuk *durasi atau lamanya waktu* (sekitar 1 jam). Perhatikan bahwa sesudah ごろ '
                 'atau くらい, partikel に tidak wajib dipasang.',
            tips=[
                'Jangan tertukar: jam pakai ごろ (六時ごろ), durasi pakai くらい (一時間くらい), bukan ✗{一時間ごろ}.',
            ],
            exercise=[
                fill('六時ごろ起きます', 'ごろ', hint='sekitar (jam)'),
                fill('一時間くらい勉強します', 'くらい', hint='sekitar (durasi)'),
                order('二時間くらい休みます', ['二時間くらい', '休みます']),
            ],
        ),
        Pattern(
            'itsu',
            'いつですか: bertanya "kapan?"',
            'acara / topik + は + いつですか; いつ + Vますか',
            examples=['休みはいつですか', 'いつ始まりますか', '夏休みはいつからですか'],
            body='Pakai *いつ* untuk menanyakan "kapan?" secara umum, baik hari, tanggal, maupun bulan. Kamu juga bisa '
                 'menggabungkannya dengan から (*いつからですか* = "mulai kapan?"). Kata いつ *tidak memakai partikel に*.',
            tips=[
                'Jangan menambah に di belakang いつ: ✗{いつに始まりますか} → いつ始まりますか.',
            ],
            exercise=[
                fill('休みはいつですか', 'いつ', hint='kapan'),
                order('夏休みはいつからですか', ['夏休み', 'は', 'いつから', 'ですか']),
            ],
        ),
    ],
    kanji_words={
        '午': [('午前', 'ごぜん', 'pagi (a.m.)'), ('午後', 'ごご', 'siang/sore (p.m.)')],
        '前': [('午前', 'ごぜん', 'pagi (a.m.)')],
        '後': [('午後', 'ごご', 'siang/sore (p.m.)')],
        '曜': [('日曜日', 'にちようび', 'Minggu'), ('月曜日', 'げつようび', 'Senin')],
        '間': [('時間', 'じかん', 'waktu / lama jam')],
    },
    dialog={
        'title': 'Mengecek jadwal toko dan libur',
        'intro': 'Rina bertanya tentang jam buka toko dan jadwal libur kepada Tanaka.',
        'lines': [
            ('Rina', '休みはいつですか'),
            ('Tanaka', '土曜日から日曜日までです'),
            ('Rina', '夏休みはいつからですか'),
            ('Tanaka', '夏休みは八月からです'),
            ('Rina', '店は午前十時から午後八時までです'),
            ('Tanaka', '一時間くらい勉強します'),
        ],
        'questions': [
            ask('Hari apa libur yang disebutkan Tanaka?', 'Dari Sabtu sampai Minggu (土曜日から日曜日まで).'),
            ask('Mulai bulan apa libur musim panasnya?', 'Mulai bulan Agustus (八月からです).'),
            ask('Dari jam berapa sampai jam berapa toko itu buka?', 'Dari jam 10 pagi (午前十時) sampai jam 8 malam (午後八時).'),
        ],
    },
    culture=[
        (
            'Nama hari dari unsur alam',
            'Tujuh hari Jepang memakai kanji unsur alam: 日 (matahari, Minggu), 月 (bulan, Senin), 火 (api, Selasa), '
            '水 (air, Rabu), 木 (pohon, Kamis), 金 (emas, Jumat), dan 土 (tanah, Sabtu).',
        ),
        (
            'Jadwal libur musim panas di Jepang',
            'Sekolah dan universitas di Jepang biasanya memulai *夏休み* (libur musim panas) pada akhir Juli hingga Agustus. '
            'Jam buka toko di papan depan juga hampir selalu ditulis dengan format 午前〜午後 atau angka 24 jam.',
        ),
    ],
    final=[
        read('店は午後八時ごろ閉まります'),
        read('火曜日から木曜日まで休みます'),
        write('Tulis: "Kapan mulainya?"', 'いつ始まりますか'),
        kanji_write(('ごぜん', '午前'), ('ごご', '午後'), ('じかん', '時間')),
    ],
    can=[
        'menyebut rentang waktu dan hari dengan 〜から〜まで',
        'membedakan 〜ごろ (sekitar jam) dan 〜くらい (sekitar durasi)',
        'bertanya waktu acara memakai いつですか dan いつからですか',
        'membaca dan menulis kanji 午 前 後 曜 間',
    ],
    minutes=45,
)
