from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-93',
    series='Kobe · Tahap 11 · Kitano dan nabe',
    goals=[
        'menyampaikan kesan tampilan luar ("kelihatan seperti ...") memakai Nに見えます dan いAく見えます',
        'menceritakan perasaan atau keinginan orang lain yang terlihat dari luar memakai 〜がっています dan 〜たがっています',
        'bercerita tentang jalan-jalan di kawasan 北野 (Kitano) bersama keluarga dan teman',
        'membaca dan menulis 4 kanji: 冬 服 妹 野',
    ],
    warmup=[
        fill('毎日歩くことにしています', 'ことにしています', lead='Lengkapi:', hint='membiasakan diri'),
        fill('夜はコーヒーを飲まないことにしています', '飲まない', lead='Lengkapi:', hint='tidak minum'),
        fill('春らしい天気です', 'らしい', lead='Lengkapi:', hint='khas musim semi'),
    ],
    vocab=[
        ('Kelihatan seperti (〜に見える)', ['atarashiku', 'takaku', 'yasashisou']),
        ('Perasaan dan keinginan orang lain', ['ikitagatteimasu', 'samugatteimasu', 'hoshigatteimasu', 'toritagatteimasu']),
    ],
    trace=[],
    spell=['takaku', 'atarashiku'],
    patterns=[
        Pattern(
            'ni-mieru',
            'Nに見えます・いAく見えます: "kelihatan seperti ..."',
            'N + に見えます · いA(く) + 見えます',
            examples=[
                'あの人は先生に見えます',
                'このいじんかんは新しく見えます',
            ],
            body='Pola *に見えます / く見えます* menyatakan *kesan yang tampak di mata kita* — belum tentu faktanya '
                 'begitu (*あの人は先生に見えます* = kelihatan seperti guru; *このいじんかんは新しく見えます* = tampak baru '
                 'padahal rumah lama). Kata benda dan kata sifat な memakai *に*, sedangkan kata sifat い ganti い menjadi *く*.',
            tips=[
                'Perhatikan sambungannya: kata benda memakai に (先生に見えます, 大人に見えます), sedangkan kata sifat い memakai く (新しく見えます, 高く見えます).',
                'Jangan salah pakai が見えます (terlihat secara fisik, seperti 山から海が見えます) dengan に見えます ("tampak seperti...").',
            ],
            exercise=[
                fill('あの人は先生に見えます', 'に見えます', hint='kelihatan seperti'),
                order('この服は高く見えます', ['この', '服', 'は', '高く', '見えます']),
                write('Tulis: "Adik perempuan saya kelihatan seperti orang dewasa."', '妹は大人に見えます'),
            ],
        ),
        Pattern(
            'garu-tagaru',
            'Aがる・Vたがる: perasaan atau keinginan orang lain',
            'A(buang い) + がっています · V(pangkal ます) + たがっています',
            examples=[
                '妹は北野へ行きたがっています',
                '子どもが寒がっています',
            ],
            body='Dalam bahasa Jepang, kata perasaan langsung (寒い, ほしい) dan keinginan (行きたい) dipakai '
                 'untuk *diri sendiri*. Saat menceritakan perasaan atau keinginan *orang ketiga* berdasarkan tingkah '
                 'laku yang terlihat, ganti い terakhir menjadi *がっています* (*寒い → 寒がっています*, *ほしい → ほしがっています*, '
                 '*行きたい → 行きたがっています*, *写真をとりたがっています*).',
            tips=[
                'Untuk orang ketiga, pakai 妹は北野へ行きたがっています, bukan ✗{妹は北野へ行きたいです} dalam pernyataan langsung.',
                'Perhatikan bahwa objek barang yang diinginkan orang lain berubah memakai partikel を: 新しい服をほしがっています.',
            ],
            exercise=[
                fill('妹は北野へ行きたがっています', '行きたがっています', hint='ingin pergi (orang lain)'),
                order('妹は写真をとりたがっています', ['妹は', '写真', 'を', 'とりたがっています']),
                write('Tulis: "Teman saya menginginkan baju baru."', '友だちは新しい服をほしがっています'),
            ],
        ),
    ],
    kanji_words={
        '冬': [('冬', 'ふゆ', 'musim dingin')],
        '服': [('服', 'ふく', 'baju, pakaian')],
        '妹': [('妹', 'いもうと', 'adik perempuan')],
        '野': [('北野', 'きたの', 'Kitano (kawasan di Kobe)')],
    },
    dialog={
        'title': 'Jalan-jalan bersama adik di kawasan 北野',
        'intro': 'Rina dan Tanaka berjalan menyusuri jalan menanjak di kawasan Kitano Ijinkan sambil mengamati bangunan dan pengunjung.',
        'lines': [
            ('Rina', '妹は北野へ行きたがっています'),
            ('Tanaka', 'このいじんかんは新しく見えます'),
            ('Rina', 'いじんかんの人はやさしそうです'),
            ('Tanaka', 'あの人は先生に見えます'),
            ('Rina', '子どもが寒がっています'),
        ],
        'questions': [
            ask('Ke mana adik perempuan Rina ingin pergi?', 'Ke kawasan Kitano (北野へ行きたがっています).'),
            ask('Bagaimana kesan Tanaka saat melihat gedung いじんかん dan orang di sana?', 'Gedungnya kelihatan baru (新しく見えます) dan orang itu kelihatan seperti guru (先生に見えます).'),
            ask('Apa yang tampak sedang dirasakan anak kecil yang dilihat Rina?', 'Kedinginan (子どもが寒がっています).'),
        ],
    },
    culture=[
        (
            'Rumah-rumah terawat di 北野 (Kobe)',
            'Meskipun dibangun lebih dari seratus tahun lalu, banyak いじんかん di 北野 — seperti Rumah Kazamidori '
            'berbata merah — dirawat sangat rapi sehingga masih tampak segar (新しく見えます) untuk dijelajahi dan difoto.',
        ),
        (
            'Mengapa memakai 〜がっています untuk orang lain',
            'Bahasa Jepang membedakan tegas apa yang kita rasakan sendiri dan apa yang kita amati pada orang lain. '
            'Akhiran 〜がっています menunjukkan rasa hormat bahwa kita tidak menebak isi hati orang secara mutlak, melainkan melihat dari ekspresinya.',
        ),
    ],
    final=[
        read('このいじんかんは新しく見えます'),
        read('妹は北野へ行きたがっています'),
        write('Tulis: "Baju ini kelihatan mahal."', 'この服は高く見えます'),
        kanji_write(('ふゆ', '冬'), ('ふく', '服'), ('いもうと', '妹'), ('きたの', '北野')),
    ],
    can=[
        'menyampaikan kesan tampilan luar memakai Nに見えます dan いAく見えます',
        'menceritakan perasaan dan keinginan orang ketiga memakai 〜がっています dan 〜たがっています',
        'membaca dan menulis kanji 冬 服 妹 野',
    ],
)
