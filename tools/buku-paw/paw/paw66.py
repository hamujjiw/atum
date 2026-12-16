from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-66',
    series='Okayama · Tahap 9 · Kena dan kerja',
    goals=[
        'memakai bentuk kausatif untuk makna mengizinkan atau membiarkan orang lain melakukan sesuatu',
        'meminta izin secara sopan dengan V(kausatif)てください dan V(kausatif)ていただけませんか',
        'mengenal ungkapan sopan di tempat kerja seperti おつかれさま, しつれいします, dan しょうちしました',
        'membaca dan menulis 4 kanji: 帰 許 頼 運',
    ],
    warmup=[
        fill('びじゅつかんでイベントが開かれています', '開かれています', lead='Lengkapi:', hint='sedang diadakan'),
        fill('店長はスタッフに店をそうじさせます', 'に', lead='Isi partikel:', hint='orang yang disuruh'),
        fill('店長はスタッフに店をそうじさせます', 'そうじさせます', lead='Lengkapi:', hint='menyuruh membersihkan'),
    ],
    vocab=[
        ('Mengizinkan dan meminta izin', ['yurusu-v', 'jiyuuni', 'yasumasemashita', 'erabasemasu', 'kaerasete-kudasai', 'kaerasete-itadakemasenka', 'yasumasete-kudasai', 'tetsudawasete-kudasai']),
        ('Kerja paruh waktu dan etika', ['matasaremashita', 'hayaku', 'shouchishimashita', 'tasukarimasu', 'hayabiki', 'chikoku', 'otsukaresama', 'shitsureishimasu']),
    ],
    trace=[],
    spell=[],
    patterns=[
        Pattern(
            'shieki-kyoka',
            '〜させる (mengizinkan): membiarkan orang lain melakukan hal yang ia mau',
            'atasan / orang tua + は + orang + を/に + V(kausatif)ます',
            examples=[
                '店長はスタッフをきゅうけいで休ませました',
                '店長はスタッフにじゆうにシフトを選ばせます',
            ],
            body='Bentuk kausatif yang sama tidak selalu berarti "memaksa/menyuruh". Jika hal itu memang diinginkan '
                 'oleh orangnya (beristirahat, memilih jadwal dengan bebas), maknanya menjadi *mengizinkan* atau '
                 '*membiarkan* (*休ませました*, *選ばせます*).',
            tips=[
                'Perhatikan partikelnya: 休む intransitif → スタッフをきゅうけいで休ませました; 選ぶ transitif (ada シフトを) → スタッフにじゆうにシフトを選ばせます.',
            ],
            exercise=[
                fill('店長はスタッフをきゅうけいで休ませました', '休ませました', hint='mengizinkan beristirahat'),
                fill('店長はスタッフにじゆうにシフトを選ばせます', '選ばせます', hint='membiarkan memilih'),
                fill('店長はスタッフにじゆうにシフトを選ばせます', 'に', hint='partikel penerima izin'),
            ],
        ),
        Pattern(
            'sasete-kudasai',
            'V(kausatif)てください・ていただけませんか: meminta izin dengan sopan',
            'V(kausatif)て + ください ("izinkan saya ...") · 〜ていただけませんか (sangat sopan)',
            examples=[
                '今日は早く帰らせてください',
            ],
            body='Saat kamu ingin meminta izin melakukan sesuatu ("izinkan saya pulang lebih awal / istirahat / membantu"), '
                 'ubah kata kerjamu ke kausatif bentuk て lalu tambahkan *ください* (*帰らせてください*, *やすませてください*). '
                 'Kepada atasan atau dalam situasi resmi, pakai versi yang lebih halus: *かえらせていただけませんか*.',
            tips=[
                'Beda 帰る + てください ("Tolong Anda pulang") vs 帰らせてください ("Tolong izinkan saya pulang"); jangan tertukar!',
            ],
            exercise=[
                fill('今日は早く帰らせてください', '帰らせて', hint='izinkan pulang'),
                fill('今日は早く帰らせてください', '早く', hint='lebih awal'),
            ],
        ),
    ],
    kanji_words={
        '帰': [('帰る', 'かえる', 'pulang')],
        '許': [('許す', 'ゆるす', 'mengizinkan')],
        '頼': [('頼む', 'たのむ', 'meminta tolong')],
        '運': [('運ぶ', 'はこぶ', 'mengangkut')],
    },
    dialog={
        'title': 'Izin pulang lebih awal saat kerja paruh waktu',
        'intro': 'Rina bercerita tentang manajernya yang baik lalu meminta izin pulang lebih awal karena kurang enak badan.',
        'lines': [
            ('Rina', '店長はスタッフにじゆうにシフトを選ばせます'),
            ('Tanaka', 'ほんとうにすごいと思います'),
            ('Rina', '今日は早く帰らせてください'),
            ('Tanaka', 'どうしたんですか'),
            ('Rina', 'あたまが痛いんです'),
            ('Tanaka', '今日はゆっくり休んだほうがいいです'),
        ],
        'questions': [
            ask('Apa kebaikan manajer menurut Rina?', 'Manajer membiarkan staf memilih jadwal shift dengan bebas (じゆうにシフトを選ばせます).'),
            ask('Mengapa Rina meminta izin pulang lebih awal?', 'Karena kepalanya sakit (あたまが痛いんです).'),
        ],
    },
    culture=[
        (
            'おつかれさま dan しつれいします di tempat kerja',
            'Saat berpapasan dengan rekan kerja atau selesai shift, orang Jepang mengucapkan おつかれさま ("terima kasih '
            'atas kerja kerasnya"). Bila pamit pulang duluan (はやびき), tambahkan しつれいします sebagai tanda sopan.',
        ),
        (
            'Tepat waktu dan kabar kalau ちこく',
            'Di tempat kerja Jepang, datang tepat waktu sangat dihargai. Jika benar-benar terpaksa terlambat (ちこく) '
            'atau harus izin pulang cepat (はやびき), selalu kabari manajer seawal mungkin dengan sopan.',
        ),
    ],
    final=[
        read('店長はスタッフにじゆうにシフトを選ばせます'),
        read('今日は早く帰らせてください'),
        fill('店長はスタッフをきゅうけいで休ませました', '休ませました', lead='Lengkapi:', hint='mengizinkan istirahat'),
        kanji_write(('かえる', '帰る'), ('ゆるす', '許す'), ('たのむ', '頼む'), ('はこぶ', '運ぶ')),
    ],
    can=[
        'memahami dan memakai bentuk kausatif untuk makna mengizinkan atau membiarkan',
        'meminta izin secara sopan dengan 帰らせてください dan かえらせていただけませんか',
        'membaca dan menulis kanji 帰 許 頼 運',
    ],
)
