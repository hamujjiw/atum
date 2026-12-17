from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-216',
    series='Yokohama · Tahap 12 · Menuju Tokyo',
    goals=[
        'menyatakan perubahan besar yang terus berlangsung sejak satu kejadian memakai Vてからというもの',
        'menutup penjelasan resmi kronologi ("begitulah duduk perkaranya") dengan 〜しだいだ',
        'mengenal kosakata perjalanan pulang-pergi, pengantaran, dan langkah ke depan',
        'membaca dan menulis 5 kanji N2: 往 還 惜 慕 伸',
    ],
    warmup=[
        fill('今月をかぎりに、古い倉庫の展示が終わります', 'をかぎりに', lead='Lengkapi:', hint='sebagai batas akhir'),
        fill('努力してこそ、能力は伸びるでしょう', 'てこそ', lead='Lengkapi:', hint='justru setelah'),
        fill('横浜にすんでこそ、潮風のよさが分かります', 'でこそ', lead='Lengkapi:', hint='justru setelah'),
    ],
    vocab=[
        ('Perjalanan dan tujuan', ['oufuku', 'katamichi', 'shuppatsu-n2', 'yukisaki', 'miokuri', 'demukae', 'ijuu']),
        ('Kabar, kembali, dan rasa', ['kikoku', 'henkan', 'henkyaku', 'tayori', 'shitau', 'oshii']),
    ],
    trace=['shitau', 'oshii'],
    spell=['tayori', 'kikoku'],
    patterns=[
        Pattern(
            'te-kara-to-iu-mono',
            'Vてからというもの: sejak ... (terus berubah)',
            'V(て) + からというもの + keadaan baru berkelanjutan',
            examples=['東京で働くようになってからというもの、毎日おうふくしています', '横浜へきてからというもの、毎日がたのしくなりました'],
            body='Pola *てからというもの* menggambarkan perubahan besar yang langsung muncul setelah satu peristiwa penting dan terus berlanjut hingga kini. Nuansanya jauh lebih kuat daripada "sejak" biasa karena menekankan titik ubah nyata.',
            tips=[
                'Sering dipakai untuk kejadian yang mengubah kebiasaan hidup (misalnya 毎日おうふくしています atau 毎日がたのしくなりました).',
                'Hindari memakai pola ini untuk kejadian yang baru berlangsung sebentar atau hanya terjadi sekali saja.',
            ],
            exercise=[
                fill('東京で働くようになってからというもの、毎日おうふくしています', 'てからというもの', hint='sejak ... terus'),
                order('横浜へきてからというもの、毎日がたのしくなりました', ['横浜へきて', 'からというもの、', '毎日が', 'たのしくなりました']),
                write('Tulis: "Sejak ke Yokohama, tiap hari terus menyenangkan."', '横浜へきてからというもの、毎日がたのしくなりました'),
            ],
        ),
        Pattern(
            'shidai-da',
            '〜しだいだ: begitulah duduk perkaranya',
            'V(た/kamus) + しだいだ / しだいです',
            examples=['横浜をはなれるのは惜しいですが、東京へいくことになったしだいです', '感謝をつたえたくて、贈り物をおくったしだいです'],
            body='Gunakan *しだいです* di akhir kalimat untuk merangkum alasan atau urutan kejadian yang melatarbelakangi keputusanmu secara sopan dan resmi. Lazim dipakai dalam surat perpisahan, pidato, maupun laporan kerja.',
            tips=[
                'Hampir selalu mengikuti kata kerja bentuk lampau た (きめたしだいです, おくったしだいです, なったしだいです).',
                'Posisinya menutup penjelasan kronologi; berikan alasannya dulu di depan sebelum mengakhiri dengan しだいです.',
            ],
            exercise=[
                fill('横浜をはなれるのは惜しいですが、東京へいくことになったしだいです', 'しだいです', hint='begitulah'),
                order('感謝をつたえたくて、贈り物をおくったしだいです', ['感謝を', 'つたえたくて、', '贈り物を', 'おくったしだいです']),
                write('Tulis: "Ingin berterima kasih, begitulah saya kirim kado."', '感謝をつたえたくて、贈り物をおくったしだいです'),
            ],
        ),
    ],
    kanji_words={
        '往': [('往復', 'おうふく', 'pulang-pergi')],
        '還': [('返還', 'へんかん', 'pengembalian')],
        '惜': [('惜しい', 'おしい', 'sayang sekali')],
        '慕': [('慕う', 'したう', 'mengagumi, merindukan')],
        '伸': [('伸びる', 'のびる', 'tumbuh, berkembang')],
    },
    dialog={
        'title': 'Pamit dari Yokohama menuju Tokyo',
        'intro': 'Di peron Stasiun Yokohama menjelang keberangkatan menuju Tokyo, Rina menyerahkan bingkisan kecil kepada Tanaka dan menjelaskan keputusannya.',
        'lines': [
            ('Rina', '横浜へきてからというもの、毎日がたのしくなりました'),
            ('Tanaka', '先生を慕うようになってからというもの、成績が伸びるようになりました'),
            ('Rina', '進路をかんがえたすえに、旅立ちをきめたしだいです'),
            ('Tanaka', '東京で働くようになってからというもの、毎日おうふくしています'),
            ('Rina', '感謝をつたえたくて、贈り物をおくったしだいです'),
        ],
        'questions': [
            ask('Bagaimana keputusan berangkat diambil oleh Rina?', 'Setelah memikirkan arah masa depan (進路をかんがえたすえに).'),
            ask('Mengapa Rina memberikan bingkisan kepada Tanaka?', 'Karena ingin menyampaikan rasa terima kasih (感謝をつたえたくて).'),
        ],
    },
    culture=[
        (
            'Menuntaskan 24 Paw Yokohama menuju Tokyo',
            'Selamat! Kamu telah menjelajahi Pelabuhan Yokohama, Chukagai, Akarenga, Taman Yamashita, hingga jalur kereta teluk sambil menguasai 48 pola dan 120 kanji baru. Kini pintu menuju kota Tokyo terbuka di depanmu.',
        ),
        (
            'Koneksi cepat Yokohama ke jantung Tokyo',
            'Dari Stasiun Yokohama, kereta cepat menuju Shibuya, Shinagawa, dan Tokyo hanya memakan waktu sekitar 25–30 menit. Banyak pekerja dan pelajar yang menikmati tenangnya kota teluk sambil おうふく ke Tokyo tiap hari.',
        ),
    ],
    final=[
        read('横浜へきてからというもの、毎日がたのしくなりました'),
        read('横浜をはなれるのは惜しいですが、東京へいくことになったしだいです'),
        write('Tulis: "Ingin berterima kasih, begitulah saya kirim kado."', '感謝をつたえたくて、贈り物をおくったしだいです'),
        kanji_write(('へんかん', '返還'), ('おしい', '惜しい'), ('したう', '慕う'), ('のびる', '伸びる')),
    ],
    can=[
        'menyatakan perubahan besar yang terus berlangsung memakai Vてからというもの',
        'menutup penjelasan resmi kronologi keputusan memakai 〜しだいだ',
        'membaca dan menulis kanji 往 還 惜 慕 伸',
    ],
)
