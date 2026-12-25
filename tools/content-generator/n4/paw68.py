"""Paw 68 (Kota 4 Kobe · Tahap 4 · Cuaca Berubah): (V始める／V続ける／V終わる / V出す / てくる／ていく).

Mengikuti `docs/arsip/Pemetaan_Kobe_N4_atum.md` (paw-60, kini paw-68) dan Tabel 3 `docs/Penyelarasan_Pola_N4_atum.md`:
- 3 pola tata bahasa: `hajimeru`, `dasu`, `te-kuru` (tidak ditukar).
- 6 kanji N4 baru: 暑 (暑い), 続 (手続き), 動 (動く), 止 (止まる), 変 (大変), 暗 (暗い).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        form('furihajimemashita', 'ふりはじめました', 'mulai turun (hujan)', 'started to fall', '降り始めました'),
        form('furitsuzukete-imasu', 'ふりつづけています', 'terus turun', 'keeps falling', '降り続けています'),
        form('tabeowarimashita', 'たべおわりました', 'selesai makan', 'finished eating', '食べ終わりました'),
        n4_word('kosame', 'こさめ', 'hujan rintik', 'light rain', '小雨'),
        n4_word('arashi', 'あらし', 'badai', 'storm', '嵐'),
        n4_word('ooame', 'おおあめ', 'hujan lebat', 'heavy rain', '大雨'),
        n4_word('tsuyu', 'つゆ', 'musim hujan', 'rainy season', '梅雨'),
        n4_word('nami', 'なみ', 'ombak', 'wave', '波'),
        n4_word('kyuuni', 'きゅうに', 'tiba-tiba', 'suddenly', '急に'),
        form('furidashimashita', 'ふりだしました', 'tiba-tiba turun', 'suddenly started to fall', '降り出しました'),
        form('fukidashimashita', 'ふきだしました', 'tiba-tiba bertiup', 'suddenly started to blow', '吹き出しました'),
        form('nakidashimashita', 'なきだしました', 'tiba-tiba menangis', 'burst into tears', '泣き出しました'),
        n4_word('yuudachi', 'ゆうだち', 'hujan deras sore hari', 'evening shower', '夕立'),
        n4_word('dandan', 'だんだん', 'makin lama makin', 'gradually'),
        n4_word('korekara', 'これから', 'mulai sekarang', 'from now on'),
        form('harete-kimashita', 'はれてきました', 'mulai cerah', 'has cleared up', '晴れてきました'),
        form('natte-kimashita', 'なってきました', 'sudah mulai menjadi', 'has become'),
        form('natte-ikimasu', 'なっていきます', 'akan makin menjadi', 'will keep becoming'),
        form('kuraku', 'くらく', 'jadi gelap', 'dark (as a change)', '暗く'),
        form('atsuku', 'あつく', 'jadi panas', 'hot (as a change)', '暑く'),
    ]

    p = N4Paw(
        68,
        text('Cuaca berubah', 'The weather changes'),
        words,
        [],
        {
            'hajimeru': {
                'title': 'Vます + 始める／続ける／終わる',
                'reason': text(
                    'Tambah はじめる, つづける, atau おわる untuk awal, kelanjutan, dan akhir kegiatan.',
                    'Add はじめる, つづける, or おわる for the start, middle, and end of an action.',
                ),
            },
            'dasu': {
                'title': 'Vます + 出す',
                'reason': text(
                    'Tambah だす untuk sesuatu yang mulai dengan tiba-tiba.',
                    'Add だす for something that starts all of a sudden.',
                ),
            },
            'te-kuru': {
                'title': 'Vて + くる／いく',
                'reason': text(
                    'Pakai 〜てきました untuk perubahan sampai sekarang, 〜ていきます untuk perubahan ke depan.',
                    'Use 〜てきました for change up to now and 〜ていきます for change from now on.',
                ),
            },
        },
        prev='paw-67',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('暑', 'hot-weather', 'あつ'),
        p.make_carrier('続', 'tetsuzuki', 'つづ'),
        p.make_carrier('動', 'move-v', 'うご'),
        p.make_carrier('止', 'stop-v', 'と'),
        p.make_carrier('変', 'tough-na', 'へん'),
        p.make_carrier('暗', 'dark-a', 'くら'),
    ]

    AME_HAJIME = L('{night}から{rain}が{furihajimemashita}',
                   'Hujan mulai turun sejak malam.',
                   'It started raining at night.', 'hajimeru')
    YUKI_TSUZUKE = L('{zutto}{snow}が{furitsuzukete-imasu}',
                     'Salju terus turun tanpa henti.',
                     'The snow keeps on falling.', 'hajimeru')
    TABEOWARI = L('{child}が{breakfast}を{tabeowarimashita}',
                  'Anak itu selesai sarapan.',
                  'The child finished breakfast.', 'hajimeru')
    KOSAME_HAJIME = L('{mountain}で{kosame}が{furihajimemashita}',
                      'Di gunung hujan rintik mulai turun.',
                      'A light rain started on the mountain.', 'hajimeru')

    YUKI_HAJIME = L('{night}から{snow}が{furihajimemashita}',
                    'Salju mulai turun sejak malam.',
                    'It started snowing at night.', 'hajimeru')
    AME_TSUZUKE = L('{zutto}{rain}が{furitsuzukete-imasu}',
                    'Hujan terus turun tanpa henti.',
                    'The rain keeps on falling.', 'hajimeru')

    AME_DASU = L('{kyuuni}{rain}が{furidashimashita}',
                 'Tiba-tiba hujan turun.',
                 'Suddenly it started to rain.', 'dasu')
    KAZE_DASU = L('{kyuuni}{wind}が{fukidashimashita}',
                  'Tiba-tiba angin bertiup.',
                  'Suddenly the wind started to blow.', 'dasu')
    AKACHAN_DASU = L('{kyuuni}{baby}が{nakidashimashita}',
                     'Tiba-tiba bayinya menangis.',
                     'The baby burst into tears.', 'dasu')
    YUUDACHI_DASU = L('{kyuuni}{yuudachi}が{furidashimashita}',
                      'Tiba-tiba hujan deras sore turun.',
                      'Suddenly an evening shower started.', 'dasu')

    SAMUKU_KURU = L('{dandan}{cold-ku}{natte-kimashita}',
                    'Cuacanya makin lama makin dingin.',
                    'It has been getting colder.', 'te-kuru')
    KURAKU_KURU = L('{kyuuni}{sky}が{kuraku}{natte-kimashita}',
                    'Tiba-tiba langit jadi gelap.',
                    'Suddenly the sky got dark.', 'te-kuru')
    ATSUKU_IKU = L('{korekara}{atsuku}{natte-ikimasu}',
                   'Mulai sekarang cuaca akan makin panas.',
                   'From now on it will keep getting hotter.', 'te-kuru')
    HARETE_KURU = L('{dandan}{sky}が{harete-kimashita}',
                    'Langitnya makin lama makin cerah.',
                    'The sky has been clearing up.', 'te-kuru')

    groups = {
        'rain-g': ['furihajimemashita', 'furitsuzukete-imasu', 'tabeowarimashita', 'kosame'],
        'fore-g': ['arashi', 'ooame', 'tsuyu', 'nami'],
        'dasu-g': ['kyuuni', 'furidashimashita', 'fukidashimashita', 'nakidashimashita'],
        'storm-g': ['yuudachi', 'dandan', 'korekara', 'harete-kimashita'],
        'change-g': ['natte-kimashita', 'natte-ikimasu', 'kuraku', 'atsuku'],
    }

    steps = [
        step(
            'one',
            'Mulai dan terus',
            'Start and keep going',
            [
                {'words': [*groups['rain-g'], *groups['fore-g']]},
                p.pattern(
                    'hajimeru',
                    'Tambah はじめる atau つづける ke bentuk ます: あめがふりはじめました.',
                    'Add はじめる or つづける to the ます stem: あめがふりはじめました.',
                    AME_HAJIME,
                    YUKI_TSUZUKE,
                ),
                {'carrier': '暑'},
                {'carrier': '続'},
            ],
            [
                understand('s1-listen-ame', 'listen', [AME_HAJIME], [YUKI_TSUZUKE], [YUKI_HAJIME]),
                understand('s1-read-ame', 'read', [AME_TSUZUKE], [YUKI_HAJIME], [YUKI_TSUZUKE]),
                p.carrier_q('s1-carrier-atsui', 'hot-weather', ['hot-weather', 'cold-weather', 'fun-a']),
                p.carrier_q('s1-carrier-tetsuzuki', 'tetsuzuki', ['tetsuzuki', 'uketsuke', 'hokenshou']),
                p.write(
                    's1-write-yuki',
                    'hajimeru',
                    '{zutto}{snow}が{furitsuzukete-imasu}',
                    'Katakan: “Salju terus turun tanpa henti.”',
                    'Say: “The snow keeps on falling.”',
                ),
                p.write(
                    's1-write-ame',
                    'hajimeru',
                    '{zutto}{rain}が{furitsuzukete-imasu}',
                    'Katakan: “Hujan terus turun tanpa henti.”',
                    'Say: “The rain keeps on falling.”',
                ),
                match('s1-match-rain', groups['rain-g']),
                match('s1-match-fore', groups['fore-g']),
                p.write(
                    's1-write-yuki-hajime',
                    'hajimeru',
                    '{night}から{snow}が{furihajimemashita}',
                    'Katakan: “Salju mulai turun sejak malam.”',
                    'Say: “It started snowing at night.”',
                ),
                understand('s1-listen-yuki', 'listen', [YUKI_HAJIME], [AME_HAJIME], [AME_TSUZUKE]),
            ],
        ),
        step(
            'two',
            'Tiba-tiba',
            'All of a sudden',
            [
                {'words': [*groups['dasu-g'], *groups['storm-g']]},
                p.pattern(
                    'dasu',
                    'Tambah だす untuk awal yang tiba-tiba: きゅうにあめがふりだしました.',
                    'Add だす for a sudden start: きゅうにあめがふりだしました.',
                    AME_DASU,
                    AKACHAN_DASU,
                ),
                {'carrier': '動'},
                {'carrier': '止'},
            ],
            [
                understand('s2-listen-ame', 'listen', [AME_DASU], [AME_HAJIME], [KAZE_DASU]),
                understand('s2-read-kaze', 'read', [KAZE_DASU], [AME_DASU], [TABEOWARI]),
                p.carrier_q('s2-carrier-ugoku', 'move-v', ['move-v', 'run-v', 'climb-v']),
                p.carrier_q('s2-carrier-tomaru', 'stop-v', ['stop-v', 'run-v', 'watch-v']),
                p.write(
                    's2-write-kaze',
                    'dasu',
                    '{kyuuni}{wind}が{fukidashimashita}',
                    'Katakan: “Tiba-tiba angin bertiup.”',
                    'Say: “Suddenly the wind started to blow.”',
                ),
                p.write(
                    's2-write-akachan',
                    'dasu',
                    '{kyuuni}{baby}が{nakidashimashita}',
                    'Katakan: “Tiba-tiba bayinya menangis.”',
                    'Say: “The baby burst into tears.”',
                ),
                match('s2-match-dasu', groups['dasu-g']),
                match('s2-match-storm', groups['storm-g']),
                p.write(
                    's2-write-ame',
                    'dasu',
                    '{kyuuni}{rain}が{furidashimashita}',
                    'Katakan: “Tiba-tiba hujan turun.”',
                    'Say: “Suddenly it started to rain.”',
                ),
                understand('s2-listen-yuudachi', 'listen', [YUUDACHI_DASU], [KOSAME_HAJIME], [AKACHAN_DASU]),
                understand('s2-read-akachan', 'read', [AKACHAN_DASU], [YUUDACHI_DASU], [YUKI_TSUZUKE]),
            ],
        ),
        step(
            'three',
            'Makin berubah',
            'Changing more and more',
            [
                {'words': groups['change-g']},
                p.pattern(
                    'te-kuru',
                    'Pakai 〜てきました untuk perubahan sampai sekarang: だんだんさむくなってきました.',
                    'Use 〜てきました for change up to now: だんだんさむくなってきました.',
                    SAMUKU_KURU,
                    KURAKU_KURU,
                ),
                {'carrier': '変'},
                {'carrier': '暗'},
            ],
            [
                understand('s3-listen-samuku', 'listen', [SAMUKU_KURU], [KURAKU_KURU], [AME_DASU]),
                understand('s3-read-kuraku', 'read', [KURAKU_KURU], [HARETE_KURU], [KAZE_DASU]),
                p.carrier_q('s3-carrier-taihen', 'tough-na', ['tough-na', 'pretty', 'healthy']),
                p.carrier_q('s3-carrier-kurai', 'dark-a', ['dark-a', 'cold-weather', 'weak-a']),
                p.write(
                    's3-write-kuraku',
                    'te-kuru',
                    '{kyuuni}{sky}が{kuraku}{natte-kimashita}',
                    'Katakan: “Tiba-tiba langit jadi gelap.”',
                    'Say: “Suddenly the sky got dark.”',
                ),
                p.write(
                    's3-write-samuku',
                    'te-kuru',
                    '{dandan}{cold-ku}{natte-kimashita}',
                    'Katakan: “Cuacanya makin lama makin dingin.”',
                    'Say: “It has been getting colder.”',
                ),
                match('s3-match-change', groups['change-g']),
                p.write(
                    's3-write-harete',
                    'te-kuru',
                    '{dandan}{sky}が{harete-kimashita}',
                    'Katakan: “Langitnya makin lama makin cerah.”',
                    'Say: “The sky has been clearing up.”',
                ),
                understand('s3-listen-harete', 'listen', [HARETE_KURU], [KURAKU_KURU], [YUUDACHI_DASU]),
            ],
        ),
        step(
            'four',
            'Cuaca Kobe',
            'Kobe weather',
            [],
            [
                understand('s4-listen-mix', 'listen', [AME_DASU, HARETE_KURU], [AME_HAJIME, KURAKU_KURU], [KAZE_DASU, SAMUKU_KURU]),
                understand('s4-read-mix', 'read', [YUKI_TSUZUKE, ATSUKU_IKU], [KOSAME_HAJIME, SAMUKU_KURU], [AKACHAN_DASU, TABEOWARI]),
                match('s4-match-mix', ['kyuuni', 'arashi', 'kuraku', 'yuudachi']),
                p.write(
                    's4-write-ame',
                    'hajimeru',
                    '{night}から{rain}が{furihajimemashita}',
                    'Katakan: “Hujan mulai turun sejak malam.”',
                    'Say: “It started raining at night.”',
                ),
                p.write(
                    's4-write-samuku',
                    'te-kuru',
                    '{dandan}{cold-ku}{natte-kimashita}',
                    'Katakan: “Cuacanya makin lama makin dingin.”',
                    'Say: “It has been getting colder.”',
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
                    'palm-hajimeru',
                    'hajimeru',
                    '{mountain}で{kosame}が{furihajimemashita}',
                    'Katakan: “Di gunung hujan rintik mulai turun.”',
                    'Say: “A light rain started on the mountain.”',
                ),
                p.write(
                    'palm-dasu',
                    'dasu',
                    '{kyuuni}{yuudachi}が{furidashimashita}',
                    'Katakan: “Tiba-tiba hujan deras sore turun.”',
                    'Say: “Suddenly an evening shower started.”',
                ),
                p.write(
                    'palm-kuru',
                    'te-kuru',
                    '{dandan}{sky}が{harete-kimashita}',
                    'Katakan: “Langitnya makin lama makin cerah.”',
                    'Say: “The sky has been clearing up.”',
                ),
                understand('palm-read', 'read', [AME_DASU, ATSUKU_IKU], [AME_HAJIME, SAMUKU_KURU], [TABEOWARI, KAZE_DASU]),
                understand('palm-listen', 'listen', [YUKI_TSUZUKE, KURAKU_KURU], [KOSAME_HAJIME, HARETE_KURU], [AKACHAN_DASU, YUUDACHI_DASU]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-hajimeru',
                    'hajimeru',
                    '{child}が{breakfast}を{tabeowarimashita}',
                    'Katakan: “Anak itu selesai sarapan.”',
                    'Say: “The child finished breakfast.”',
                ),
                p.write(
                    'rev-dasu',
                    'dasu',
                    '{kyuuni}{rain}が{furidashimashita}',
                    'Katakan: “Tiba-tiba hujan turun.”',
                    'Say: “Suddenly it started to rain.”',
                ),
                p.write(
                    'rev-kuru',
                    'te-kuru',
                    '{korekara}{atsuku}{natte-ikimasu}',
                    'Katakan: “Mulai sekarang cuaca akan makin panas.”',
                    'Say: “From now on it will keep getting hotter.”',
                ),
                understand('rev-read-kaze', 'read', [KAZE_DASU], [AKACHAN_DASU], [KURAKU_KURU]),
                understand('rev-listen-yuki', 'listen', [YUKI_TSUZUKE], [AME_HAJIME], [HARETE_KURU]),
                understand('rev-listen', 'listen', [SAMUKU_KURU, AME_DASU], [ATSUKU_IKU, KAZE_DASU], [KOSAME_HAJIME, TABEOWARI]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw68():
    """Bangun Paw 68 (Kota 4 Kobe · Tahap 4) secara bersih."""
    return _build()
