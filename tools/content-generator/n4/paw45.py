"""Paw 45 (Kota 3 Okayama · Tahap 5 · Kelihatannya dan Katanya): Kelihatannya Enak (〜そう / 〜すぎる / 〜やすい・にくい).

Mengikuti blueprint `docs/Pemetaan_Okayama_N4_atum.md` (paw-45 ← k2-u9):
- 3 pola tata bahasa: `sou-mitame`, `sugimasu`, `yasui-nikui`.
- 6 kanji N4 baru: 重 (重い), 軽 (軽い), 甘 (甘い), 買 (買い物 / 買う), 物 (買い物), 選 (選ぶ).
- 27 kosakata kunci blueprint (22 kata baru + 5 kata dasar N5 yang dirujuk silang:
  `sweet`, `shopping`, `box`, `fukuro`, `sturdy`, ditambah pangkal kata sifat & kata kerja
  untuk templat pola `〜そうです`, `〜すぎます`, dan `〜やすい/にくい`).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        # --- Kosakata baru khusus paw-45 ---
        n4_word('omoi-a', 'おもい', 'berat', 'heavy', '重い'),
        n4_word('karui-a', 'かるい', 'ringan', 'light (weight)', '軽い'),
        n4_word('shinamono', 'しなもの', 'barang dagangan', 'goods, merchandise', '品物'),
        n4_word('erabu-v', 'えらぶ', 'memilih', 'to choose, to select', '選ぶ'),
        n4_word('masukatto', 'マスカット', 'anggur muscat khas Okayama', 'Okayama muscat grapes'),
        n4_word('jamu', 'ジャム', 'selai', 'jam'),
        n4_word('zerii', 'ゼリー', 'jeli (buah)', 'jelly'),
        n4_word('bizenyaki', 'びぜんやき', 'keramik Bizen khas Okayama', 'Bizen pottery', '備前焼'),
        n4_word('jiinzu', 'ジーンズ', 'celana jin, denim Kojima', 'jeans, Kojima denim'),
        n4_word('saizu', 'サイズ', 'ukuran', 'size'),
        n4_word('dezain', 'デザイン', 'desain', 'design'),
        n4_word('katai-a', 'かたい', 'keras', 'hard, firm', '硬い'),
        n4_word('yawarakai-a', 'やわらかい', 'lembut, empuk', 'soft, tender', '柔らかい'),
        n4_word('suppai-a', 'すっぱい', 'asam', 'sour', '酸っぱい'),
        n4_word('nigai-a', 'にがい', 'pahit', 'bitter', '苦い'),
        n4_word('shoppai-a', 'しょっぱい', 'asin', 'salty'),
        n4_word('mochiyasui', 'もちやすい', 'mudah dibawa / dipegang', 'easy to carry / hold', '持ちやすい'),
        n4_word('wareyasui', 'われやすい', 'mudah pecah', 'fragile, easy to break', '割れやすい'),
        n4_word('hakiyasui', 'はきやすい', 'nyaman / mudah dipakai (celana/sepatu)', 'comfortable to wear (pants/shoes)', '履きやすい'),
        n4_word('pittari', 'ぴったり', 'pas sekali', 'perfect fit, exact'),
        n4_word('nedan', 'ねだん', 'harga', 'price', '値段'),
        n4_word('kiniiru-v', 'きにいる', 'menyukai, cocok di hati', 'to like, to be pleased with', '気に入る'),
        # --- Pangkal & bentukan untuk pola そう / すぎる / やすい・にくい ---
        form('amasou', 'あまそう', 'kelihatannya manis', 'looks sweet', '甘そう'),
        form('oishisou', 'おいしそう', 'kelihatannya enak', 'looks delicious', '美味しそう'),
        form('yosasou', 'よさそう', 'kelihatannya bagus', 'looks good', '良さそう'),
        form('omosasou', 'おもそう', 'kelihatannya berat', 'looks heavy', '重そう'),
        form('karusou', 'かるそう', 'kelihatannya ringan', 'looks light', '軽そう'),
        form('takasugimasu', 'たかすぎます', 'terlalu mahal', 'too expensive', '高すぎます'),
        form('omosugimasu', 'おもすぎます', 'terlalu berat', 'too heavy', '重すぎます'),
        form('amasugimasu', 'あますぎます', 'terlalu manis', 'too sweet', '甘すぎます'),
        form('ookisugimasu', 'おおきすぎます', 'terlalu besar', 'too big', '大きすぎます'),
        form('tabesugimashita', 'たべすぎました', 'terlalu banyak makan', 'ate too much', '食べすぎました'),
        form('mochinikui', 'もちにくい', 'sulit dibawa / dipegang', 'hard to carry / hold', '持ちにくい'),
        form('erabiyasui', 'えらびやすい', 'mudah dipilih', 'easy to choose', '選びやすい'),
        form('tsukaiyasui', 'つかいやすい', 'mudah dipakai', 'easy to use', '使いやすい'),
        form('kiniirimashita', 'きにいりました', 'suka, cocok (lampau)', 'liked it', '気に入りました'),
    ]

    p = N4Paw(
        45,
        text('Kelihatannya enak', 'Looks delicious'),
        words,
        [],
        {
            'sou-mitame': {
                'title': 'A(pangkal) / V(pangkal ます)そうです',
                'reason': text(
                    'Buang い pada kata sifat い (atau pakai pangkal ます) lalu tambah そうです untuk menyatakan kesan dari tampilan luar ("kelihatannya ~"). Untuk いい, pakai よさそう.',
                    'Drop い from い-adjectives (or use the ます-stem) + そうです to express visual impressions ("looks ~"). For いい, use よさそう.',
                ),
            },
            'sugimasu': {
                'title': 'A(pangkal) / V(pangkal ます)すぎます',
                'reason': text(
                    'Tambahkan すぎます pada pangkal kata sifat atau kata kerja untuk menyatakan "terlalu ~" (melebihi batas nyaman).',
                    'Attach すぎます to an adjective or verb stem to say "too ~" (excessive).',
                ),
            },
            'yasui-nikui': {
                'title': 'V(pangkal ます)やすい・にくい',
                'reason': text(
                    'Tambahkan やすい (mudah di-~) atau にくい (sulit di-~) pada pangkal ます kata kerja untuk menilai kemudahan suatu barang atau tindakan.',
                    'Attach やすい (easy to ~) or にくい (hard to ~) to a verb ます-stem to describe how easy or hard something is.',
                ),
            },
        },
        prev='paw-44',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('重', 'omoi-a', 'おも'),
        p.make_carrier('軽', 'karui-a', 'かる'),
        p.make_carrier('甘', 'sweet', 'あま'),
        p.make_carrier('買', 'shopping', 'か', 'buy-v'),
        p.make_carrier('物', 'shopping', 'もの', 'shinamono'),
        p.make_carrier('選', 'erabu-v', 'えら'),
    ]

    # --- Langkah 1: sou-mitame ---
    MOMO_AMASOU = L('{this-n}{momo}は{amasou}です', 'Buah persik ini kelihatannya manis.', 'This peach looks sweet.', 'sou-mitame')
    MASUKATTO_OISHISOU = L('{okayama}の{masukatto}は{oishisou}です', 'Anggur muscat Okayama kelihatannya enak.', 'Okayama muscat grapes look delicious.', 'sou-mitame')
    JAMU_OISHISOU = L('{momo}の{jamu}も{zerii}も{oishisou}です', 'Selai persik maupun jelinya kelihatannya enak.', 'Both the peach jam and jelly look delicious.', 'sou-mitame')
    HAKO_OMOSOU = L('{that-n}{box}は{omosasou}です', 'Kotak itu kelihatannya berat.', 'That box looks heavy.', 'sou-mitame')
    FUKURO_KARUSOU = L('{this-n}{fukuro}は{karusou}です', 'Kantong ini kelihatannya ringan.', 'This bag looks light.', 'sou-mitame')
    DEZAIN_YOSASOU = L('{bizenyaki}の{dezain}が{yosasou}です', 'Desain keramik Bizen itu kelihatannya bagus.', 'The design of that Bizen pottery looks good.', 'sou-mitame')
    YAWARAKAI_LINE = L('{kibidango}は{yawarakai-a}し、{amasou}です', 'Kibidango-nya empuk dan kelihatannya manis.', 'The kibidango is soft and looks sweet.', 'sou-mitame')

    # --- Langkah 2: sugimasu & yasui-nikui ---
    NEDAN_TAKASUGI = L('{this-n}{shinamono}は{nedan}が{takasugimasu}', 'Barang ini harganya terlalu mahal.', 'This item is too expensive.', 'sugimasu')
    SAIZU_OOKISUGI = L('{this-n}{jiinzu}は{saizu}が{ookisugimasu}', 'Celana jin ini ukurannya terlalu besar.', 'These jeans are too big.', 'sugimasu')
    HAKO_OMOSUGI = L('{suutsukeesu}は{omosugimasu}', 'Kopernya terlalu berat.', 'The suitcase is too heavy.', 'sugimasu')
    ZERII_AMASUGI = L('{this-n}{zerii}は{chotto-n4}{amasugimasu}', 'Jeli ini agak terlalu manis.', 'This jelly is a bit too sweet.', 'sugimasu')
    TABESUGI = L('{kibidango}を{tabesugimashita}', 'Saya terlalu banyak makan kibidango.', 'I ate too much kibidango.', 'sugimasu')
    HAKO_MOCHIYASUI = L('{this-n}{box}は{karui-a}し、{mochiyasui}です', 'Kotak ini ringan dan mudah dibawa.', 'This box is light and easy to carry.', 'yasui-nikui')
    BIZEN_WAREYASUI = L('{bizenyaki}は{wareyasui}から、{fukuro}に{oite}あります', 'Karena keramik Bizen mudah pecah, sudah ditaruh di kantong.', 'Because Bizen pottery is fragile, it has been put in a bag.', 'yasui-nikui')
    JIINZU_HAKIYASUI = L('{this-n}{jiinzu}は{sturdy}で{hakiyasui}です', 'Celana jin ini kuat dan nyaman dipakai.', 'These jeans are sturdy and comfortable to wear.', 'yasui-nikui')
    OMOI_MOCHINIKUI = L('{omoi-a}{box}は{mochinikui}です', 'Kotak yang berat sulit dibawa.', 'A heavy box is hard to carry.', 'yasui-nikui')
    SHOP_ERABIYASUI = L('{this-n}{shop}は{souvenir}が{erabiyasui}です', 'Toko ini oleh-olehnya mudah dipilih.', 'Souvenirs are easy to choose at this shop.', 'yasui-nikui')

    # --- Langkah 3: perbandingan rasa & belanja ---
    TASTE_COMPARE = L('{suppai-a}{jamu}より{sweet}{jamu}が{kiniirimashita}',
                      'Saya lebih suka selai manis daripada selai asam.',
                      'I liked the sweet jam better than the sour jam.', 'yasui-nikui')
    NIGAI_SHOPPAI = L('{nigai-a}{tea}も{shoppai-a}{sweets}も{oishisou}です',
                      'Teh pahit maupun camilan asin kelihatannya enak.',
                      'Both the bitter tea and the salty snack look tasty.', 'sou-mitame')
    KATAI_TSUKAI = L('{katai-a}{box}は{sturdy}で{tsukaiyasui}です',
                     'Kotak yang keras itu kuat dan mudah dipakai.',
                     'The firm box is sturdy and easy to use.', 'yasui-nikui')
    PITTARI_LINE = L('{saizu}が{pittari}で、{hakiyasui}です',
                     'Ukurannya pas sekali dan nyaman dipakai.',
                     'The size is a perfect fit and comfortable to wear.', 'yasui-nikui')

    groups = {
        'weight': ['omoi-a', 'karui-a', 'katai-a', 'yawarakai-a', 'pittari'],
        'okayama-goods': ['masukatto', 'jamu', 'zerii', 'bizenyaki', 'jiinzu'],
        'shop-terms': ['shinamono', 'erabu-v', 'saizu', 'dezain', 'nedan'],
        'tastes': ['suppai-a', 'nigai-a', 'shoppai-a', 'kiniiru-v', 'kiniirimashita'],
        'sou-f': ['amasou', 'oishisou', 'yosasou', 'omosasou', 'karusou'],
        'sugi-f': ['takasugimasu', 'omosugimasu', 'amasugimasu', 'ookisugimasu', 'tabesugimashita'],
        'yasui-f': ['mochiyasui', 'wareyasui', 'hakiyasui', 'mochinikui', 'erabiyasui', 'tsukaiyasui'],
    }

    steps = [
        step(
            'one',
            'Kelihatannya manis & enak',
            'Looks sweet and tasty',
            [
                {'words': [*groups['weight'], *groups['okayama-goods'], *groups['sou-f'], 'dezain']},
                p.pattern(
                    'sou-mitame',
                    'Buang い di akhir kata sifat い lalu tambah そうです: あまい → あまそうです (kelihatannya manis). Untuk いい jadi よさそうです.',
                    'Drop the final い from い-adjectives and add そうです: あまい → あまそうです (looks sweet). いい becomes よさそうです.',
                    MOMO_AMASOU,
                    DEZAIN_YOSASOU,
                ),
                {'carrier': '重'},
                {'carrier': '軽'},
                {'carrier': '甘'},
            ],
            [
                understand('s1-listen-amasou', 'listen', [MOMO_AMASOU], [MASUKATTO_OISHISOU], [JAMU_OISHISOU]),
                understand('s1-read-hako', 'read', [HAKO_OMOSOU], [FUKURO_KARUSOU], [DEZAIN_YOSASOU]),
                understand('s1-read-yawaraka', 'read', [YAWARAKAI_LINE], [MOMO_AMASOU], [HAKO_OMOSOU]),
                p.carrier_q('s1-carrier-omoi', 'omoi-a', ['omoi-a', 'karui-a', 'katai-a']),
                p.carrier_q('s1-carrier-karui', 'karui-a', ['karui-a', 'omoi-a', 'yawarakai-a']),
                p.carrier_q('s1-carrier-amai', 'sweet', ['sweet', 'omoi-a', 'karui-a']),
                p.write(
                    's1-write-amasou',
                    'sou-mitame',
                    '{this-n}{momo}は{amasou}です',
                    'Lihat buah persik di etalase: buah persik ini kelihatannya manis.',
                    'Looking at the peaches: this peach looks sweet.',
                ),
                p.write(
                    's1-write-yosasou',
                    'sou-mitame',
                    '{bizenyaki}の{dezain}が{yosasou}です',
                    'Puji keramik Bizen: desain keramik Bizen itu kelihatannya bagus.',
                    'Compliment the Bizen pottery: its design looks good.',
                ),
                match('s1-match-weight', groups['weight']),
                match('s1-match-goods', groups['okayama-goods']),
                match('s1-match-sou', groups['sou-f']),
            ],
        ),
        step(
            'two',
            'Terlalu berat & mudah dibawa',
            'Too heavy & easy to carry',
            [
                {'words': ['shinamono', 'erabu-v', 'saizu', 'nedan', *groups['sugi-f'], *groups['yasui-f']]},
                p.pattern(
                    'sugimasu',
                    'Pakai pangkal + すぎます saat sesuatu berlebihan: たかすぎます (terlalu mahal), おもすぎます (terlalu berat), たべすぎました (terlalu banyak makan).',
                    'Use stem + すぎます when something is excessive: たかすぎます (too expensive), おもすぎます (too heavy), たべすぎました (ate too much).',
                    NEDAN_TAKASUGI,
                    TABESUGI,
                ),
                p.pattern(
                    'yasui-nikui',
                    'Pakai pangkal ます + やすい (mudah) atau にくい (sulit): もちやすい (mudah dibawa), われやすい (mudah pecah), もちにくい (sulit dibawa).',
                    'Use ます-stem + やすい (easy) or にくい (hard): もちやすい (easy to carry), われやすい (fragile), もちにくい (hard to carry).',
                    HAKO_MOCHIYASUI,
                    OMOI_MOCHINIKUI,
                ),
                {'carrier': '買'},
                {'carrier': '物'},
                {'carrier': '選'},
            ],
            [
                understand('s2-listen-sugi', 'listen', [NEDAN_TAKASUGI], [SAIZU_OOKISUGI], [HAKO_OMOSUGI]),
                understand('s2-read-yasui', 'read', [HAKO_MOCHIYASUI], [BIZEN_WAREYASUI], [JIINZU_HAKIYASUI]),
                p.carrier_q('s2-carrier-kaimono', 'shopping', ['shopping', 'shinamono', 'nedan']),
                p.carrier_q('s2-carrier-erabu', 'erabu-v', ['erabu-v', 'shopping', 'shinamono']),
                p.write(
                    's2-write-sugi',
                    'sugimasu',
                    '{this-n}{shinamono}は{nedan}が{takasugimasu}',
                    'Komentari harga: barang ini harganya terlalu mahal.',
                    'Comment on the price: this item is too expensive.',
                ),
                p.write(
                    's2-write-yasui',
                    'yasui-nikui',
                    '{this-n}{box}は{karui-a}し、{mochiyasui}です',
                    'Bilang kotak ini ringan dan mudah dibawa.',
                    'Say this box is light and easy to carry.',
                ),
                match('s2-match-shop', groups['shop-terms']),
                match('s2-match-sugi', groups['sugi-f']),
                match('s2-match-yasui', groups['yasui-f']),
            ],
        ),
        step(
            'three',
            'Bandingkan sebelum beli',
            'Compare before buying',
            [
                {'words': groups['tastes']},
            ],
            [
                understand('s3-listen-compare', 'listen', [TASTE_COMPARE], [NIGAI_SHOPPAI], [ZERII_AMASUGI]),
                understand('s3-read-pittari', 'read', [PITTARI_LINE], [KATAI_TSUKAI], [SHOP_ERABIYASUI]),
                p.write(
                    's3-write-pittari',
                    'yasui-nikui',
                    '{saizu}が{pittari}で、{hakiyasui}です',
                    'Puji celana jin yang dicoba: ukurannya pas sekali dan nyaman dipakai.',
                    'Praise the jeans you tried on: the size is a perfect fit and comfortable to wear.',
                ),
                p.write(
                    's3-write-amasugi',
                    'sugimasu',
                    '{this-n}{zerii}は{chotto-n4}{amasugimasu}',
                    'Bilang jeli ini agak terlalu manis.',
                    'Say this jelly is a bit too sweet.',
                ),
                match('s3-match-tastes', groups['tastes']),
            ],
        ),
        step(
            'four',
            'Memilih oleh-oleh khas Okayama',
            'Picking Okayama souvenirs',
            [],
            [
                understand('s4-listen-shop1', 'listen', [MASUKATTO_OISHISOU, HAKO_MOCHIYASUI], [MOMO_AMASOU, NEDAN_TAKASUGI], [DEZAIN_YOSASOU, BIZEN_WAREYASUI]),
                understand('s4-read-shop2', 'read', [JIINZU_HAKIYASUI, PITTARI_LINE], [SAIZU_OOKISUGI, OMOI_MOCHINIKUI], [TASTE_COMPARE, SHOP_ERABIYASUI]),
                p.write(
                    's4-write-masukatto',
                    'sou-mitame',
                    '{okayama}の{masukatto}は{oishisou}です',
                    'Bilang anggur muscat Okayama kelihatannya enak.',
                    'Say Okayama muscat grapes look delicious.',
                ),
                p.write(
                    's4-write-nikui',
                    'yasui-nikui',
                    '{omoi-a}{box}は{mochinikui}です',
                    'Bilang kotak yang berat sulit dibawa.',
                    'Say a heavy box is hard to carry.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan Toko Oleh-oleh Okayama',
            'Okayama souvenir shop challenge',
            [],
            [
                p.write(
                    'palm-sou',
                    'sou-mitame',
                    '{that-n}{box}は{omosasou}です',
                    'Tebak dari tampilannya: kotak itu kelihatannya berat.',
                    'Judge by sight: that box looks heavy.',
                ),
                p.write(
                    'palm-sugi',
                    'sugimasu',
                    '{kibidango}を{tabesugimashita}',
                    'Mengaku ke teman: saya terlalu banyak makan kibidango.',
                    'Confess to your friend: I ate too much kibidango.',
                ),
                p.write(
                    'palm-yasui',
                    'yasui-nikui',
                    '{this-n}{shop}は{souvenir}が{erabiyasui}です',
                    'Bilang toko ini oleh-olehnya mudah dipilih.',
                    'Say souvenirs are easy to choose at this shop.',
                ),
                understand('palm-listen', 'listen', [MOMO_AMASOU, HAKO_MOCHIYASUI], [SAIZU_OOKISUGI, PITTARI_LINE], [NEDAN_TAKASUGI, SHOP_ERABIYASUI]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-sou',
                    'sou-mitame',
                    '{this-n}{fukuro}は{karusou}です',
                    'Bilang kantong ini kelihatannya ringan.',
                    'Say this bag looks light.',
                ),
                p.write(
                    'rev-sugi',
                    'sugimasu',
                    '{this-n}{jiinzu}は{saizu}が{ookisugimasu}',
                    'Bilang celana jin ini ukurannya terlalu besar.',
                    'Say these jeans are too big.',
                ),
                p.write(
                    'rev-yasui',
                    'yasui-nikui',
                    '{this-n}{jiinzu}は{sturdy}で{hakiyasui}です',
                    'Bilang celana jin ini kuat dan nyaman dipakai.',
                    'Say these jeans are sturdy and comfortable to wear.',
                ),
                understand('rev-listen', 'listen', [DEZAIN_YOSASOU, BIZEN_WAREYASUI], [MASUKATTO_OISHISOU, ZERII_AMASUGI], [YAWARAKAI_LINE, KATAI_TSUKAI]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw45():
    return _build()


PAW45 = build_paw45()
