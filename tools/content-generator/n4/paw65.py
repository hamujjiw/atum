"""Paw 65 (Kota 4 Kobe · Tahap 3 · Menjaga Badan Tetap Hangat): (〜くする／にする / 〜まま / 〜間).

Mengikuti `docs/arsip/Pemetaan_Kobe_N4_atum.md` (paw-57, kini paw-65) dan Tabel 3 `docs/Penyelarasan_Pola_N4_atum.md`:
- 3 pola tata bahasa: `ku-suru`, `mama`, `aida` (うちに／ないうちに dan っぱなし ditunda ke N3).
- 5 kanji N4 baru: 冷 (冷たい), 温 (温泉), 消 (消す), 寝 (寝る), 窓 (窓).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        form('shimasu-make', 'します', 'membuat jadi', 'to make (something) become'),
        form('shizuka-ni', 'しずかに', 'jadi tenang', 'quiet (as a change)', '静かに'),
        form('suzushiku', 'すずしく', 'jadi sejuk', 'cool (as a change)', '涼しく'),
        n4_word('danbou', 'だんぼう', 'pemanas ruangan', 'heater', '暖房'),
        n4_word('ondo', 'おんど', 'suhu', 'temperature', '温度'),
        n4_word('shitsudo', 'しつど', 'kelembapan', 'humidity', '湿度'),
        n4_word('kashitsuki', 'かしつき', 'pelembap udara', 'humidifier', '加湿器'),
        n4_word('kansou-suru', 'かんそうする', 'kering (udara)', 'to be dry (air)', '乾燥する'),
        form('mama', 'まま', 'tetap dalam keadaan itu', 'as it is, left that way'),
        form('aketa', 'あけた', 'yang sudah dibuka', 'opened', '開けた'),
        form('tsuketa', 'つけた', 'yang sudah dinyalakan', 'turned on'),
        form('shimeta', 'しめた', 'yang sudah ditutup', 'closed', '閉めた'),
        n4_word('moufu', 'もうふ', 'selimut', 'blanket', '毛布'),
        n4_word('yutanpo', 'ゆたんぽ', 'botol air panas', 'hot-water bottle', '湯たんぽ'),
        n4_word('atsugi', 'あつぎ', 'pakaian tebal berlapis', 'bundled-up clothes', '厚着'),
        n4_word('hiekomu', 'ひえこむ', 'jadi sangat dingin', 'to get very cold', '冷え込む'),
        form('tsuketeimasu', 'つけています', 'terus menyalakan', 'keep (it) on'),
        form('neteiru', 'ねている', 'sedang tidur', 'sleeping', '寝ている'),
        n4_word('kanki', 'かんき', 'ganti udara', 'airing out', '換気'),
        n4_word('madogiwa', 'まどぎわ', 'dekat jendela', 'by the window', '窓際'),
    ]

    p = N4Paw(
        65,
        text('Tetap hangat di rumah', 'Staying warm at home'),
        words,
        [],
        {
            'ku-suru': {
                'title': 'A-く／Na-に + する',
                'reason': text(
                    'Pakai 〜くします／〜にします untuk sengaja mengubah keadaan sesuatu.',
                    'Use 〜くします／〜にします to change how something is on purpose.',
                ),
            },
            'mama': {
                'title': 'Vたまま',
                'reason': text(
                    'Pakai 〜たまま untuk keadaan yang dibiarkan tetap sama.',
                    'Use 〜たまま for a state that is left as it is.',
                ),
            },
            'aida': {
                'title': 'N の／V-ている + 間',
                'reason': text(
                    'Pakai 〜間 (tanpa に) untuk kegiatan yang berlangsung sepanjang waktu itu.',
                    'Use 〜間 (without に) for something that goes on the whole time.',
                ),
            },
        },
        prev='paw-64',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('冷', 'cold', 'つめ'),
        p.make_carrier('温', 'onsen', 'おん'),
        p.make_carrier('消', 'turn-off', 'け', 'turn-off-masu'),
        p.make_carrier('寝', 'sleep-v', 'ね', 'sleep-masu'),
        p.make_carrier('窓', 'window', 'まど'),
    ]

    HEYA_ATATAKAKU = L('{room}を{warm-ku}{shimasu-make}',
                       'Saya menghangatkan kamar.',
                       'I make the room warm.', 'ku-suru')
    EAKON_ATATAKAKU = L('{eakon}で{room}を{warm-ku}{shimasu-make}',
                        'Saya menghangatkan kamar dengan AC (pemanas).',
                        'I warm the room with the air conditioner.', 'ku-suru')
    DANBOU_ATATAKAKU = L('{danbou}で{room}を{warm-ku}{shimasu-make}',
                         'Saya menghangatkan kamar dengan pemanas.',
                         'I warm the room with the heater.', 'ku-suru')
    YORU_SHIZUKA = L('{night}は{room}を{shizuka-ni}{shimasu-make}',
                     'Malam hari saya membuat kamar tenang.',
                     'At night I keep the room quiet.', 'ku-suru')

    MADO_AKETA = L('{window}を{aketa}{mama}です',
                   'Jendelanya masih dibiarkan terbuka.',
                   'The window is still left open.', 'mama')
    DENKI_MAMA = L('{denki}を{tsuketa}{mama}{sleep-masu}',
                   'Saya tidur dengan lampu tetap menyala.',
                   'I sleep with the light left on.', 'mama')
    EAKON_MAMA = L('{eakon}を{tsuketa}{mama}{sleep-masu}',
                   'Saya tidur dengan AC tetap menyala.',
                   'I sleep with the air conditioner left on.', 'mama')
    MADO_SHIMETA = L('{window}を{shimeta}{mama}です',
                     'Jendelanya tetap tertutup.',
                     'The window stays closed.', 'mama')

    YORU_AIDA = L('{night}の{aida}{zutto}{danbou}を{tsuketeimasu}',
                  'Sepanjang malam saya terus menyalakan pemanas.',
                  'I keep the heater on all night.', 'aida')
    NETEIRU_AIDA = L('{neteiru}{aida}{zutto}{kashitsuki}を{tsuketeimasu}',
                     'Selama tidur, saya terus menyalakan pelembap udara.',
                     'I keep the humidifier on the whole time I sleep.', 'aida')
    FUYU_AIDA = L('{winter}の{aida}{zutto}{eakon}を{tsuketeimasu}',
                  'Sepanjang musim dingin saya terus menyalakan AC (pemanas).',
                  'I keep the air conditioner on all winter.', 'aida')

    groups = {
        'make-g': ['shimasu-make', 'shizuka-ni', 'suzushiku', 'danbou'],
        'room-g': ['ondo', 'shitsudo', 'kashitsuki', 'kansou-suru'],
        'mama-g': ['mama', 'aketa', 'tsuketa', 'shimeta'],
        'warm-g': ['moufu', 'yutanpo', 'atsugi', 'hiekomu'],
        'aida-g': ['tsuketeimasu', 'neteiru', 'kanki', 'madogiwa'],
    }

    steps = [
        step(
            'one',
            'Kamar jadi hangat',
            'A warm room',
            [
                {'words': [*groups['make-g'], *groups['room-g']]},
                p.pattern(
                    'ku-suru',
                    'Pakai 〜くします untuk mengubah keadaan: へやをあたたかくします.',
                    'Use 〜くします to change a state: へやをあたたかくします.',
                    HEYA_ATATAKAKU,
                    YORU_SHIZUKA,
                ),
                {'carrier': '冷'},
                {'carrier': '温'},
            ],
            [
                understand('s1-listen-heya', 'listen', [HEYA_ATATAKAKU], [YORU_SHIZUKA], [DANBOU_ATATAKAKU]),
                understand('s1-read-danbou', 'read', [DANBOU_ATATAKAKU], [EAKON_ATATAKAKU], [YORU_SHIZUKA]),
                p.carrier_q('s1-carrier-tsumetai', 'cold', ['cold', 'warm', 'cold-weather']),
                p.carrier_q('s1-carrier-onsen', 'onsen', ['onsen', 'room', 'eakon']),
                p.write(
                    's1-write-heya',
                    'ku-suru',
                    '{room}を{warm-ku}{shimasu-make}',
                    'Katakan: “Saya menghangatkan kamar.”',
                    'Say: “I make the room warm.”',
                ),
                p.write(
                    's1-write-shizuka',
                    'ku-suru',
                    '{night}は{room}を{shizuka-ni}{shimasu-make}',
                    'Katakan: “Malam hari saya membuat kamar tenang.”',
                    'Say: “At night I keep the room quiet.”',
                ),
                match('s1-match-make', groups['make-g']),
                match('s1-match-room', groups['room-g']),
                understand('s1-listen-eakon', 'listen', [EAKON_ATATAKAKU], [DANBOU_ATATAKAKU], [HEYA_ATATAKAKU]),
            ],
        ),
        step(
            'two',
            'Dibiarkan begitu',
            'Left as it is',
            [
                {'words': [*groups['mama-g'], *groups['warm-g']]},
                p.pattern(
                    'mama',
                    'Pakai 〜たまま untuk keadaan yang dibiarkan: まどをあけたままです.',
                    'Use 〜たまま for a state left as it is: まどをあけたままです.',
                    MADO_AKETA,
                    DENKI_MAMA,
                ),
                {'carrier': '消'},
                {'carrier': '寝'},
            ],
            [
                understand('s2-listen-mado', 'listen', [MADO_AKETA], [MADO_SHIMETA], [HEYA_ATATAKAKU]),
                understand('s2-read-denki', 'read', [DENKI_MAMA], [EAKON_MAMA], [MADO_AKETA]),
                p.carrier_q('s2-carrier-kesu', 'turn-off', ['turn-off', 'turn-on', 'close-tr']),
                p.carrier_q('s2-carrier-neru', 'sleep-v', ['sleep-v', 'drink-v', 'turn-on']),
                p.write(
                    's2-write-mado',
                    'mama',
                    '{window}を{aketa}{mama}です',
                    'Katakan: “Jendelanya masih dibiarkan terbuka.”',
                    'Say: “The window is still left open.”',
                ),
                p.write(
                    's2-write-eakon',
                    'mama',
                    '{eakon}を{tsuketa}{mama}{sleep-masu}',
                    'Katakan: “Saya tidur dengan AC tetap menyala.”',
                    'Say: “I sleep with the air conditioner left on.”',
                ),
                match('s2-match-mama', groups['mama-g']),
                match('s2-match-warm', groups['warm-g']),
                understand('s2-listen-shimeta', 'listen', [MADO_SHIMETA], [DENKI_MAMA], [DANBOU_ATATAKAKU]),
            ],
        ),
        step(
            'three',
            'Sepanjang malam',
            'All night',
            [
                {'words': groups['aida-g']},
                p.pattern(
                    'aida',
                    'Pakai 〜のあいだ untuk kegiatan sepanjang waktu: よるのあいだずっとだんぼうをつけています.',
                    'Use 〜のあいだ for something that goes on the whole time: よるのあいだずっとだんぼうをつけています.',
                    YORU_AIDA,
                    FUYU_AIDA,
                ),
                {'carrier': '窓'},
            ],
            [
                understand('s3-listen-yoru', 'listen', [YORU_AIDA], [FUYU_AIDA], [DENKI_MAMA]),
                understand('s3-read-neteiru', 'read', [NETEIRU_AIDA], [YORU_AIDA], [MADO_SHIMETA]),
                p.carrier_q('s3-carrier-mado', 'window', ['window', 'room', 'futon']),
                p.write(
                    's3-write-yoru',
                    'aida',
                    '{night}の{aida}{zutto}{danbou}を{tsuketeimasu}',
                    'Katakan: “Sepanjang malam saya terus menyalakan pemanas.”',
                    'Say: “I keep the heater on all night.”',
                ),
                p.write(
                    's3-write-fuyu',
                    'aida',
                    '{winter}の{aida}{zutto}{eakon}を{tsuketeimasu}',
                    'Katakan: “Sepanjang musim dingin saya terus menyalakan AC (pemanas).”',
                    'Say: “I keep the air conditioner on all winter.”',
                ),
                match('s3-match-aida', groups['aida-g']),
                understand('s3-listen-neteiru', 'listen', [NETEIRU_AIDA], [EAKON_MAMA], [YORU_SHIZUKA]),
            ],
        ),
        step(
            'four',
            'Malam yang dingin',
            'A cold night',
            [],
            [
                understand('s4-listen-mix', 'listen', [YORU_AIDA, MADO_SHIMETA], [FUYU_AIDA, MADO_AKETA], [HEYA_ATATAKAKU, DENKI_MAMA]),
                understand('s4-read-mix', 'read', [DANBOU_ATATAKAKU, EAKON_MAMA], [EAKON_ATATAKAKU, DENKI_MAMA], [YORU_SHIZUKA, NETEIRU_AIDA]),
                match('s4-match-mix', ['shimasu-make', 'mama', 'danbou', 'moufu']),
                p.write(
                    's4-write-denki',
                    'mama',
                    '{denki}を{tsuketa}{mama}{sleep-masu}',
                    'Katakan: “Saya tidur dengan lampu tetap menyala.”',
                    'Say: “I sleep with the light left on.”',
                ),
                p.write(
                    's4-write-danbou',
                    'ku-suru',
                    '{danbou}で{room}を{warm-ku}{shimasu-make}',
                    'Katakan: “Saya menghangatkan kamar dengan pemanas.”',
                    'Say: “I warm the room with the heater.”',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan akhir',
            'Final challenge',
            [],
            [
                p.write(
                    'palm-ku',
                    'ku-suru',
                    '{eakon}で{room}を{warm-ku}{shimasu-make}',
                    'Katakan: “Saya menghangatkan kamar dengan AC (pemanas).”',
                    'Say: “I warm the room with the air conditioner.”',
                ),
                p.write(
                    'palm-mama',
                    'mama',
                    '{window}を{shimeta}{mama}です',
                    'Katakan: “Jendelanya tetap tertutup.”',
                    'Say: “The window stays closed.”',
                ),
                p.write(
                    'palm-aida',
                    'aida',
                    '{neteiru}{aida}{zutto}{kashitsuki}を{tsuketeimasu}',
                    'Katakan: “Selama tidur, saya terus menyalakan pelembap udara.”',
                    'Say: “I keep the humidifier on the whole time I sleep.”',
                ),
                understand('palm-read', 'read', [NETEIRU_AIDA, MADO_AKETA], [YORU_AIDA, MADO_SHIMETA], [HEYA_ATATAKAKU, EAKON_MAMA]),
                understand('palm-listen', 'listen', [FUYU_AIDA, DENKI_MAMA], [YORU_AIDA, EAKON_MAMA], [YORU_SHIZUKA, DANBOU_ATATAKAKU]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-ku',
                    'ku-suru',
                    '{room}を{warm-ku}{shimasu-make}',
                    'Katakan: “Saya menghangatkan kamar.”',
                    'Say: “I make the room warm.”',
                ),
                p.write(
                    'rev-mama',
                    'mama',
                    '{window}を{aketa}{mama}です',
                    'Katakan: “Jendelanya masih dibiarkan terbuka.”',
                    'Say: “The window is still left open.”',
                ),
                p.write(
                    'rev-aida',
                    'aida',
                    '{night}の{aida}{zutto}{danbou}を{tsuketeimasu}',
                    'Katakan: “Sepanjang malam saya terus menyalakan pemanas.”',
                    'Say: “I keep the heater on all night.”',
                ),
                understand('rev-read-eakon', 'read', [EAKON_MAMA], [DENKI_MAMA], [FUYU_AIDA]),
                understand('rev-listen-shizuka', 'listen', [YORU_SHIZUKA], [HEYA_ATATAKAKU], [MADO_SHIMETA]),
                understand('rev-listen', 'listen', [EAKON_ATATAKAKU, NETEIRU_AIDA], [DANBOU_ATATAKAKU, YORU_AIDA], [MADO_AKETA, DENKI_MAMA]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw65():
    """Bangun Paw 65 (Kota 4 Kobe · Tahap 3) secara bersih."""
    return _build()
