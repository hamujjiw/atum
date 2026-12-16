from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-19',
    series='Fukuoka · Tahap 10 · Jalan bareng',
    goals=[
        'menyebut kendaraan atau sarana perjalanan memakai partikel で (電車で行きます)',
        'menandai tempat dilakukannya kegiatan dengan partikel で (としょかんで勉強します)',
        'menyebut teman beraktivitas memakai partikel と (友だちと公園に行きます)',
        'membaca dan menulis 3 kanji transportasi: 電 車 駅',
    ],
    warmup=[
        fill('インドネシアから来ます', 'から', lead='Isi partikel:', hint='dari Indonesia'),
        fill('友だちは駅から来ます', '来ます', lead='Lengkapi:', hint='datang'),
        fill('八時に駅に着きます', 'に', lead='Isi partikel:', hint='di jam delapan'),
    ],
    vocab=[
        ('Kendaraan dan tiket', ['train', 'subway', 'shinkansen', 'bicycle', 'car', 'taxi', 'airplane', 'automobile', 'ticket']),
        ('Gerak dan arah', ['ride-v', 'ride-masu', 'get-off-v', 'get-off-masu', 'walk-v', 'walk-masu', 'stop-v', 'stop-masu', 'cross-v', 'turn-v', 'straight', 'north', 'meter']),
        ('Jarak dan kecepatan', ['near-a', 'far-a', 'fast-a', 'slow-a']),
    ],
    trace=['train', 'bicycle', 'station'],
    spell=['car', 'ticket', 'walk-masu', 'fast-a'],
    patterns=[
        Pattern(
            'de-tool',
            'NでV: menyebut kendaraan atau sarana',
            'kendaraan + で + (tujuan + に) + 行きます / 帰ります · なにで行きますか',
            examples=['電車で学校に行きます', 'ひこうきでにほんに行きます', 'タクシーで家に帰ります', 'なにで行きますか'],
            body='Partikel *で* di belakang nama kendaraan berarti "naik / menggunakan ...". Polanya: *kendaraan + で + tujuan + に + 行きます*. '
                 'Untuk bertanya "pergi naik apa?", pakai *なにで行きますか*.',
            tips=[
                'Kendaraan memakai で (電車で行きます), bukan ✗{電車に行きます}.',
                'Kalau memakai kata kerja 乗ります ("naik"), kendaraannya justru memakai に: 駅で電車に乗ります.',
            ],
            exercise=[
                fill('電車で学校に行きます', 'で', hint='naik / dengan'),
                order('タクシーで家に帰ります', ['タクシーで', '家に', '帰ります']),
                write('Tulis: "Saya pergi ke taman naik sepeda."', '自転車で公園に行きます'),
            ],
        ),
        Pattern(
            'de-place',
            'TempatでV: menandai tempat berlangsungnya kegiatan',
            'tempat + で + kegiatan (Vます)',
            examples=['としょかんで勉強します', '駅で降ります', '駅で電車に乗ります', '公園で歩きます'],
            body='Partikel *で* juga dipakai untuk *tempat di mana kamu melakukan aksi*, seperti belajar di perpustakaan '
                 '(*としょかんで勉強します*), turun di stasiun (*駅で降ります*), atau berjalan di taman (*公園で歩きます*). '
                 'Ingat bedanya dengan に: *に* untuk keberadaan (います/あります) dan tujuan (行きます), sedangkan *で* untuk aksi.',
            tips=[
                'Di perpustakaan belajar adalah としょかんで勉強します, bukan ✗{としょかんに勉強します}.',
            ],
            exercise=[
                fill('としょかんで勉強します', 'で', hint='di (tempat aksi)'),
                order('駅で電車に乗ります', ['駅で', '電車に', '乗ります']),
                write('Tulis: "Busnya berhenti di halte."', 'バスはバスていで止まります'),
            ],
        ),
        Pattern(
            'to',
            'NとV: melakukan kegiatan bersama seseorang',
            'orang + と + kegiatan · だれと行きますか',
            examples=['友だちと公園に行きます', 'ははと店に行きます', 'かぞくと食べます', 'だれと行きますか'],
            body='Untuk menyatakan "bersama / dengan (seseorang)", tempelkan partikel *と* tepat di belakang orangnya: '
                 '*友だちと* ("bersama teman"), *ははと* ("bersama ibu"), *かぞくと* ("bersama keluarga"). Tanya dengan '
                 '*だれと行きますか* ("Pergi dengan siapa?").',
            tips=[
                'Jangan tertukar: orang (bersama siapa) memakai と, sedangkan kendaraan memakai で.',
            ],
            exercise=[
                fill('友だちと公園に行きます', 'と', hint='bersama'),
                order('ははと店に行きます', ['ははと', '店に', '行きます']),
                write('Tulis: "Saya belajar bersama teman."', '友だちと勉強します'),
            ],
        ),
    ],
    kanji_words={
        '電': [('電車', 'でんしゃ', 'kereta')],
        '車': [('車', 'くるま', 'mobil'), ('電車', 'でんしゃ', 'kereta')],
        '駅': [('駅', 'えき', 'stasiun')],
    },
    dialog={
        'title': 'Berangkat bersama ke taman',
        'intro': 'Tanaka dan Rina membahas transportasi dan rencana jalan-jalan akhir pekan.',
        'lines': [
            ('Tanaka', 'なにで行きますか'),
            ('Rina', '電車で学校に行きます'),
            ('Tanaka', '駅で降ります'),
            ('Rina', 'だれと行きますか'),
            ('Tanaka', '友だちと公園に行きます'),
            ('Rina', '公園で歩きます'),
        ],
        'questions': [
            ask('Rina pergi ke sekolah naik apa?', 'Naik kereta (電車で学校に行きます).'),
            ask('Tanaka pergi ke taman bersama siapa?', 'Bersama teman (友だちと公園に行きます).'),
            ask('Apa beda fungsi で di 電車で学校に行きます dan di 公園で歩きます?', 'Di 電車で menandai kendaraan ("naik kereta"), sedangkan di 公園で menandai tempat aksi ("di taman").'),
        ],
    },
    culture=[
        (
            'Kereta di Jepang: 電車, ちかてつ, dan しんかんせん',
            'Kereta dalam kota disebut 電車, kereta bawah tanah disebut ちかてつ, dan kereta peluru antarkota disebut '
            'しんかんせん. Di Fukuoka, stasiun Hakata menghubungkan ketiganya sekaligus.',
        ),
        (
            'Antre rapi di peron 駅',
            'Penumpang menunggu kereta di garis antrean yang ditandai di lantai peron. Saat pintu terbuka, orang yang '
            'turun (*降ります*) selalu dipersilakan keluar dulu sebelum penumpang baru naik (*乗ります*).',
        ),
    ],
    final=[
        read('しんかんせんで行きます'),
        read('かぞくと食べます'),
        write('Tulis: "Saya naik mobil."', '車で行きます'),
        kanji_write(('でんしゃ', '電車'), ('くるま', '車'), ('えき', '駅')),
    ],
    can=[
        'menyebut kendaraan perjalanan memakai NでV',
        'menandai tempat dilakukannya kegiatan dengan TempatでV',
        'menyebut teman beraktivitas dengan NとV dan bertanya だれと行きますか',
        'membaca dan menulis kanji 電 車 駅',
    ],
    minutes=45,
)
