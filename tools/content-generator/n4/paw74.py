"""Paw 74 (Kota 4 Kobe · Pemetaan tahap 7 · Jalan-jalan Kitano, sifat orang): みたいなN、らしい / に見える / がる、たがる.

Spesifikasi sumber Pemetaan Kobe Paw 66 (`docs/arsip/Pemetaan_Kobe_N4_atum.md`), dipecah ulang oleh `kobe24.py`.
- 3 pola: `mitaina-rashii` (seperti / khas), `ni-mieru` (kesan yang terlihat, bukan fakta), `garu-tagaru` (perasaan
  orang lain).
- 6 kanji: 春 夏 秋 冬 (musim), 服 (服), 妹 (妹).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        n4_word('kitano', 'きたの', 'Kitano (kawasan di Kobe)', 'Kitano (a district in Kobe)', '北野'),
        n4_word('ijinkan', 'いじんかん', 'rumah bergaya Barat (Ijinkan)', 'Western-style house (Ijinkan)', '異人館'),
        n4_word('yooroppa', 'ヨーロッパ', 'Eropa', 'Europe'),
        form('mitaina', 'みたいな', 'seperti', 'like (a)'),
        form('rashii-khas', 'らしい', 'khas', 'typical of'),
        n4_word('ningyou', 'にんぎょう', 'boneka', 'doll', '人形'),
        form('atarashiku', 'あたらしく', 'baru (bentuk く)', 'new (ku-form)', '新しく'),
        form('takaku', 'たかく', 'mahal (bentuk く)', 'expensive (ku-form)', '高く'),
        form('ikitagatteimasu', 'いきたがっています', 'ingin pergi (orang lain)', 'wants to go (someone else)', '行きたがっています'),
        form('samugatteimasu', 'さむがっています', 'kedinginan (orang lain)', 'feels cold (someone else)', '寒がっています'),
        form('hoshigatteimasu', 'ほしがっています', 'menginginkan (orang lain)', 'wants (someone else)', '欲しがっています'),
        form('toritagatteimasu', 'とりたがっています', 'ingin memotret (orang lain)', 'wants to take (someone else)', '撮りたがっています'),
        n4_word('yasashisou', 'やさしそう', 'kelihatan baik hati', 'looks kind', '優しそう'),
    ]

    p = N4Paw(
        74,
        text('Jalan-jalan di Kitano', 'A walk in Kitano'),
        words,
        [],
        {
            'mitaina-rashii': {
                'title': 'NみたいなN、Nらしい',
                'reason': text(
                    'Pakai NみたいなN untuk "seperti N" dan Nらしい untuk "khas N" atau "benar-benar N".',
                    'Use NみたいなN for "like N" and Nらしい for "typical of N".',
                ),
            },
            'ni-mieru': {
                'title': 'Nに見える、Aく見える',
                'reason': text(
                    'Pakai 〜に見えます untuk kesan dari yang kamu lihat, bukan fakta tentang orang itu.',
                    'Use 〜に見えます for an impression from what you see, not a fact about the person.',
                ),
            },
            'garu-tagaru': {
                'title': 'Aがる、Vたがる',
                'reason': text(
                    'Pakai 〜がっています atau 〜たがっています untuk perasaan atau keinginan orang lain yang terlihat.',
                    'Use 〜がっています or 〜たがっています for what someone else visibly feels or wants.',
                ),
            },
        },
        prev='paw-73',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('春', 'spring', 'はる'),
        p.make_carrier('夏', 'summer', 'なつ'),
        p.make_carrier('秋', 'autumn', 'あき'),
        p.make_carrier('冬', 'winter', 'ふゆ'),
        p.make_carrier('服', 'clothes', 'ふく'),
        p.make_carrier('妹', 'younger-sister', 'いもうと'),
    ]

    EUROPE = L('{kitano}には{yooroppa}{mitaina}{building}が{many-a}です',
               'Di Kitano banyak gedung yang seperti di Eropa.',
               'Kitano has many European-style buildings.', 'mitaina-rashii')
    KOBE = L('{kobe}{rashii-khas}{scenery}です',
             'Pemandangannya khas Kobe.',
             'It is a very Kobe kind of view.', 'mitaina-rashii')
    NINGYOU = L('{younger-sister}は{ningyou}{mitaina}{clothes}が{like-na}です',
                'Adik perempuan saya suka baju seperti boneka.',
                'My younger sister likes doll-like clothes.', 'mitaina-rashii')
    HARU = L('{spring}{rashii-khas}{tenki}です',
             'Cuacanya khas musim semi.',
             'It is real spring weather.', 'mitaina-rashii')

    SENSEI = L('あの{person}は{teacher}に{miemasu}',
               'Orang itu kelihatan seperti guru.',
               'That person looks like a teacher.', 'ni-mieru')
    OTONA = L('{younger-sister}は{adult}に{miemasu}',
              'Adik perempuan saya kelihatan seperti orang dewasa.',
              'My younger sister looks like an adult.', 'ni-mieru')
    ATARASHII = L('この{ijinkan}は{atarashiku}{miemasu}',
                  'Rumah bergaya Barat ini kelihatan baru.',
                  'This Western-style house looks new.', 'ni-mieru')
    TAKAI = L('この{clothes}は{takaku}{miemasu}',
              'Baju ini kelihatan mahal.',
              'These clothes look expensive.', 'ni-mieru')

    IKITAGARU = L('{younger-sister}は{kitano}へ{ikitagatteimasu}',
                  'Adik perempuan saya ingin pergi ke Kitano.',
                  'My younger sister wants to go to Kitano.', 'garu-tagaru')
    SAMUGARU = L('{child}が{samugatteimasu}',
                 'Anaknya kedinginan.',
                 'The child is feeling cold.', 'garu-tagaru')
    HOSHIGARU = L('{friend}は{new}{clothes}を{hoshigatteimasu}',
                  'Teman saya menginginkan baju baru.',
                  'My friend wants new clothes.', 'garu-tagaru')
    TORITAGARU = L('{younger-sister}は{photo}を{toritagatteimasu}',
                   'Adik perempuan saya ingin memotret.',
                   'My younger sister wants to take photos.', 'garu-tagaru')

    YASASHI = L('{ijinkan}の{person}は{yasashisou}です',
                'Orang di rumah bergaya Barat itu kelihatan baik hati.',
                'The person at the Western-style house looks kind.', None)

    groups = {
        'kitano': ['kitano', 'ijinkan', 'yooroppa', 'mitaina'],
        'typical': ['rashii-khas', 'ningyou', 'yasashisou'],
        'look': ['atarashiku', 'takaku', 'miemasu'],
        'want': ['ikitagatteimasu', 'samugatteimasu', 'hoshigatteimasu', 'toritagatteimasu'],
    }

    steps = [
        step(
            'one',
            'Seperti dan khas',
            'Like and typical',
            [
                {'words': [*groups['kitano'], 'rashii-khas', 'ningyou']},
                p.pattern(
                    'mitaina-rashii',
                    'Pakai NみたいなN untuk "seperti N" dan Nらしい untuk "khas N": こうべらしいけしきです.',
                    'Use NみたいなN for "like N" and Nらしい for "typical of N": こうべらしいけしきです.',
                    EUROPE,
                    KOBE,
                ),
                {'carrier': '春'},
                {'carrier': '夏'},
                {'carrier': '妹'},
            ],
            [
                understand('s1-listen-europe', 'listen', [EUROPE], [KOBE], [NINGYOU]),
                understand('s1-read-haru', 'read', [HARU], [NINGYOU], [EUROPE]),
                p.carrier_q('s1-carrier-haru', 'spring', ['spring', 'summer', 'autumn']),
                p.carrier_q('s1-carrier-imouto', 'younger-sister', ['younger-sister', 'friend', 'child']),
                p.write(
                    's1-write-europe',
                    'mitaina-rashii',
                    '{kitano}には{yooroppa}{mitaina}{building}が{many-a}です',
                    'Katakan: “Di Kitano banyak gedung yang seperti di Eropa.”',
                    'Say: “Kitano has many European-style buildings.”',
                ),
                p.write(
                    's1-write-kobe',
                    'mitaina-rashii',
                    '{kobe}{rashii-khas}{scenery}です',
                    'Katakan: “Pemandangannya khas Kobe.”',
                    'Say: “It is a very Kobe kind of view.”',
                ),
                p.write(
                    's1-write-haru',
                    'mitaina-rashii',
                    '{spring}{rashii-khas}{tenki}です',
                    'Katakan: “Cuacanya khas musim semi.”',
                    'Say: “It is real spring weather.”',
                ),
                match('s1-match-kitano', groups['kitano']),
            ],
        ),
        step(
            'two',
            'Kelihatannya',
            'It looks',
            [
                {'words': ['atarashiku', 'takaku', 'yasashisou']},
                p.pattern(
                    'ni-mieru',
                    'Pakai Nにみえます atau Aくみえます untuk kesan dari yang kamu lihat: あのひとはせんせいにみえます.',
                    'Use Nにみえます or Aくみえます for what something looks like: あのひとはせんせいにみえます.',
                    SENSEI,
                    ATARASHII,
                ),
                {'carrier': '秋'},
                {'carrier': '冬'},
            ],
            [
                understand('s2-listen-sensei', 'listen', [SENSEI], [OTONA], [EUROPE]),
                understand('s2-read-takai', 'read', [TAKAI], [ATARASHII], [SENSEI]),
                p.carrier_q('s2-carrier-aki', 'autumn', ['autumn', 'winter', 'spring']),
                p.carrier_q('s2-carrier-fuyu', 'winter', ['winter', 'summer', 'autumn']),
                p.write(
                    's2-write-sensei',
                    'ni-mieru',
                    'あの{person}は{teacher}に{miemasu}',
                    'Katakan: “Orang itu kelihatan seperti guru.”',
                    'Say: “That person looks like a teacher.”',
                ),
                p.write(
                    's2-write-otona',
                    'ni-mieru',
                    '{younger-sister}は{adult}に{miemasu}',
                    'Katakan: “Adik perempuan saya kelihatan seperti orang dewasa.”',
                    'Say: “My younger sister looks like an adult.”',
                ),
                p.write(
                    's2-write-takai',
                    'ni-mieru',
                    'この{clothes}は{takaku}{miemasu}',
                    'Katakan: “Baju ini kelihatan mahal.”',
                    'Say: “These clothes look expensive.”',
                ),
                match('s2-match-typical', groups['typical']),
                match('s2-match-look', groups['look']),
                understand('s2-listen-yasashii', 'listen', [YASASHI], [ATARASHII], [KOBE]),
            ],
        ),
        step(
            'three',
            'Perasaan orang lain',
            'How others feel',
            [
                {'words': groups['want']},
                p.pattern(
                    'garu-tagaru',
                    'Untuk perasaan orang lain, pakai がっています atau たがっています: いもうとはきたのへいきたがっています.',
                    'For how someone else feels, use がっています or たがっています: いもうとはきたのへいきたがっています.',
                    IKITAGARU,
                    SAMUGARU,
                ),
                {'carrier': '服'},
            ],
            [
                understand('s3-listen-ikitagaru', 'listen', [IKITAGARU], [TORITAGARU], [OTONA]),
                understand('s3-read-hoshigaru', 'read', [HOSHIGARU], [SAMUGARU], [IKITAGARU]),
                p.carrier_q('s3-carrier-fuku', 'clothes', ['clothes', 'ningyou', 'photo']),
                p.write(
                    's3-write-ikitagaru',
                    'garu-tagaru',
                    '{younger-sister}は{kitano}へ{ikitagatteimasu}',
                    'Katakan: “Adik perempuan saya ingin pergi ke Kitano.”',
                    'Say: “My younger sister wants to go to Kitano.”',
                ),
                p.write(
                    's3-write-samugaru',
                    'garu-tagaru',
                    '{child}が{samugatteimasu}',
                    'Katakan: “Anaknya kedinginan.”',
                    'Say: “The child is feeling cold.”',
                ),
                p.write(
                    's3-write-hoshigaru',
                    'garu-tagaru',
                    '{friend}は{new}{clothes}を{hoshigatteimasu}',
                    'Katakan: “Teman saya menginginkan baju baru.”',
                    'Say: “My friend wants new clothes.”',
                ),
                match('s3-match-want', groups['want']),
            ],
        ),
        step(
            'four',
            'Sore di Kitano',
            'An afternoon in Kitano',
            [],
            [
                understand('s4-listen-mix', 'listen', [EUROPE, SENSEI], [KOBE, OTONA], [HARU, TAKAI]),
                understand('s4-read-mix', 'read', [NINGYOU, IKITAGARU], [HARU, SAMUGARU], [KOBE, HOSHIGARU]),
                understand('s4-read-toritagaru', 'read', [TORITAGARU], [YASASHI], [ATARASHII]),
                p.write(
                    's4-write-ningyou',
                    'mitaina-rashii',
                    '{younger-sister}は{ningyou}{mitaina}{clothes}が{like-na}です',
                    'Katakan: “Adik perempuan saya suka baju seperti boneka.”',
                    'Say: “My younger sister likes doll-like clothes.”',
                ),
                p.write(
                    's4-write-atarashii',
                    'ni-mieru',
                    'この{ijinkan}は{atarashiku}{miemasu}',
                    'Katakan: “Rumah bergaya Barat ini kelihatan baru.”',
                    'Say: “This Western-style house looks new.”',
                ),
                p.write(
                    's4-write-toritagaru',
                    'garu-tagaru',
                    '{younger-sister}は{photo}を{toritagatteimasu}',
                    'Katakan: “Adik perempuan saya ingin memotret.”',
                    'Say: “My younger sister wants to take photos.”',
                ),
                match('s4-match-mix', ['ijinkan', 'mitaina', 'takaku', 'samugatteimasu']),
            ],
        ),
        step(
            'palm',
            'Tantangan akhir',
            'Final challenge',
            [],
            [
                p.write(
                    'palm-rashii',
                    'mitaina-rashii',
                    '{kobe}{rashii-khas}{scenery}です',
                    'Katakan: “Pemandangannya khas Kobe.”',
                    'Say: “It is a very Kobe kind of view.”',
                ),
                p.write(
                    'palm-mieru',
                    'ni-mieru',
                    '{younger-sister}は{adult}に{miemasu}',
                    'Katakan: “Adik perempuan saya kelihatan seperti orang dewasa.”',
                    'Say: “My younger sister looks like an adult.”',
                ),
                p.write(
                    'palm-garu',
                    'garu-tagaru',
                    '{child}が{samugatteimasu}',
                    'Katakan: “Anaknya kedinginan.”',
                    'Say: “The child is feeling cold.”',
                ),
                understand('palm-read', 'read', [EUROPE, TAKAI], [HARU, SENSEI], [NINGYOU, ATARASHII]),
                understand('palm-listen', 'listen', [KOBE, HOSHIGARU], [EUROPE, IKITAGARU], [HARU, TORITAGARU]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-mitai',
                    'mitaina-rashii',
                    '{kitano}には{yooroppa}{mitaina}{building}が{many-a}です',
                    'Katakan: “Di Kitano banyak gedung yang seperti di Eropa.”',
                    'Say: “Kitano has many European-style buildings.”',
                ),
                p.write(
                    'rev-mieru',
                    'ni-mieru',
                    'この{clothes}は{takaku}{miemasu}',
                    'Katakan: “Baju ini kelihatan mahal.”',
                    'Say: “These clothes look expensive.”',
                ),
                p.write(
                    'rev-garu',
                    'garu-tagaru',
                    '{friend}は{new}{clothes}を{hoshigatteimasu}',
                    'Katakan: “Teman saya menginginkan baju baru.”',
                    'Say: “My friend wants new clothes.”',
                ),
                understand('rev-read-otona', 'read', [OTONA], [SENSEI], [NINGYOU]),
                understand('rev-listen-samugaru', 'listen', [SAMUGARU], [HOSHIGARU], [TAKAI]),
                understand('rev-listen', 'listen', [EUROPE, IKITAGARU], [KOBE, SAMUGARU], [HARU, TORITAGARU]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw74():
    """Bangun Paw 74 (spesifikasi sumber Pemetaan Kobe Paw 66) secara bersih."""
    return _build()
