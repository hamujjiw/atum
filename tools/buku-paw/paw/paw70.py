from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-70',
    series='Okayama · Tahap 11 · Sopan di kafe',
    goals=[
        'merendahkan tindakan diri sendiri dengan kenjougo khusus (申します, 参ります, おります, いたします, いただきます)',
        'menawarkan bantuan dengan sopan memakai おV(pangkal ます)します dan ごNします',
        'menggunakan ungkapan ramah seperti ごえんりょなく, どうぞよろしく, dan まことに',
        'membaca dan menulis 4 kanji: 申 参 届 送',
    ],
    warmup=[
        fill('どうぞ、こちらの席にお座りください', 'お座りください', lead='Lengkapi:', hint='silakan duduk'),
        fill('フロントでしょうしょうお待ちください', 'お待ちください', lead='Lengkapi:', hint='mohon tunggu'),
        fill('朝食のあと、お客様はチェックアウトしてお帰りになります', 'お帰りになります', lead='Lengkapi:', hint='pulang (hormat)'),
    ],
    vocab=[
        ('Kenjougo khusus dan salam', ['aisatsu', 'jikoshoukai', 'makotoni', 'douzoyoroshiku', 'mousu-v', 'moushimasu', 'mairimasu', 'mairimashita', 'orimasu', 'itashimasu', 'ukagau-v', 'ukagaimasu']),
        ('Bantuan sopan dan etika', ['itadakimasu-n4', 'orei', 'goenryonaku', 'renrakusaki', 'todoku-v', 'todokeru-v', 'tasukeru-v', 'omochishimasu', 'goannaishimasu', 'ookurishimasu', 'otodokeshimasu']),
    ],
    trace=[],
    spell=[],
    patterns=[
        Pattern(
            'kenjougo-tokushu',
            'まいります・おります・いたします・申します・いただきます: kenjougo khusus',
            '申します (bernama) · 参ります (pergi/datang) · おります (ada) · いたします (melakukan) · うかがいます (berkunjung)',
            examples=[
                '私は岡山から参りました、じこしょうかいをいたします',
                '私は岡山におります、どうぞよろしく',
            ],
            body='Kebalikan dari sonkeigo adalah *kenjougo* (bahasa rendah hati): kita *merendahkan tindakan sendiri* '
                 'untuk menghormati lawan bicara, tamu, atau guru. Pasangan khusus yang paling sering muncul saat '
                 'じこしょうかい dan melayani tamu: *言う → 申します*, *行く / 来る → 参ります (参りました)*, *いる → おります*, '
                 '*する → いたします*, *聞く / 行く → うかがいます*, dan *もらう / 食べる → いただきます*.',
            tips=[
                'Kenjougo hanya dipakai untuk tindakan diri sendiri (atau kelompok sendiri), BUKAN untuk tamu atau guru: jangan berkata ✗{先生は参りました}.',
            ],
            exercise=[
                fill('私は岡山から参りました、じこしょうかいをいたします', '参りました', hint='telah datang (rendah hati)'),
                fill('私は岡山におります、どうぞよろしく', 'おります', hint='tinggal / ada (rendah hati)'),
                fill('私は岡山から参りました、じこしょうかいをいたします', 'いたします', hint='melakukan (rendah hati)'),
            ],
        ),
        Pattern(
            'o-shimasu',
            'おV(pangkal ます)します・ごNします: menawarkan bantuan dengan sopan',
            'お + V(pangkal ます) + します · ご + kata benda する + します',
            examples=[
                'メールでれんらくさきをお届けします',
            ],
            body='Saat menawarkan bantuan kepada tamu atau orang yang dihormati ("biar saya bawakan / antarkan / '
                 'sampaikan / pandu"), gunakan *お + pangkal ます + します* (*お届けします*, *おおくりします*, '
                 '*おもちします*) atau *ご + kata benda + します* untuk kata serapan Tionghoa (*ごあんないします*).',
            tips=[
                'Bedakan akhiran keduanya: お〜になります (tindakan tamu/atasan) vs お〜します (tindakan kita sendiri untuk membantu tamu).',
            ],
            exercise=[
                fill('メールでれんらくさきをお届けします', 'お届けします', hint='saya sampaikan (rendah hati)'),
                fill('駅までお送りします、ごえんりょなくどうぞ', 'お送りします', hint='biar saya antar'),
                fill('駅までお送りします、ごえんりょなくどうぞ', 'ごえんりょなく', hint='jangan sungkan'),
            ],
        ),
    ],
    kanji_words={
        '申': [('申します', 'もうします', 'bernama (rendah hati)')],
        '参': [('参ります', 'まいります', 'pergi / datang (rendah hati)')],
        '届': [('届ける', 'とどける', 'mengantarkan')],
        '送': [('送る', 'おくる', 'mengirim')],
    },
    dialog={
        'title': 'Melayani tamu dengan ramah di penginapan',
        'intro': 'Staf penginapan menyambut tamu di resepsionis lalu menawarkan pengiriman info kontak melalui surel.',
        'lines': [
            ('Staf', 'フロントでしょうしょうお待ちください'),
            ('Staf', 'どうぞ、こちらの席にお座りください'),
            ('Staf', 'メールでれんらくさきをお届けします'),
            ('Staf', '朝食のあと、お客様はチェックアウトしてお帰りになります'),
        ],
        'questions': [
            ask('Bagaimana cara staf menyampaikan info kontak kepada tamu?', 'Melalui surel (メールでれんらくさきをお届けします).'),
            ask('Mana kalimat yang memakai bentuk rendah hati (kenjougo) dan mana yang memakai bentuk hormat (sonkeigo)?', 'お届けします adalah bentuk rendah hati (tindakan staf), sedangkan お座りください, お待ちください, dan お帰りになります adalah bentuk hormat untuk tamu.'),
        ],
    },
    culture=[
        (
            'Omotenashi: memadukan sonkeigo dan kenjougo',
            'Dalam pelayanan Jepang (kafe, toko, 旅館), staf selalu meninggikan tindakan お客様 (お座りください) sekaligus '
            'merendahkan tindakan sendiri (お届けします, お送りします). Keseimbangan ini menjadi inti keramahan Jepang.',
        ),
        (
            'Nuansa hangat ごえんりょなく',
            'Orang Jepang cenderung sungkan merepotkan orang lain. Dengan menambahkan ごえんりょなくどうぞ ("jangan '
            'sungkan, silakan"), tuan rumah atau staf memberi ruang nyaman agar tamu tidak ragu menerima bantuan.',
        ),
    ],
    final=[
        read('メールでれんらくさきをお届けします'),
        read('私は岡山におります、どうぞよろしく'),
        fill('駅までお送りします、ごえんりょなくどうぞ', 'ごえんりょなく', lead='Lengkapi:', hint='jangan sungkan'),
        kanji_write(('もうします', '申します'), ('まいります', '参ります'), ('とどける', '届ける'), ('おくる', '送る')),
    ],
    can=[
        'mengenali dan memakai kenjougo khusus 申します, 参ります, おります, いたします, いただきます',
        'menawarkan bantuan dengan rendah hati memakai おVします dan ごNします',
        'membaca dan menulis kanji 申 参 届 送',
    ],
)
