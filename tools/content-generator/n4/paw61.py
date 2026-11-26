"""Paw 61 (Kota 4 Kobe · Tahap 5 · Balai Warga & Sebab Akibat): Tentang Pengumuman Warga (Nについて / Nによると / Nによって・Nとして).

Mengikuti blueprint `docs/Pemetaan_Kobe_N4_atum.md` (paw-61 ← k4-u9):
- 3 pola tata bahasa: `ni-tsuite`, `ni-yoruto`, `ni-yotte-toshite`.
- 6 kanji baru slot 9 Kobe (`kanji_kobe.py`): 案 (案内), 内 (案内), 定 (予定), 説 (説明), 明 (説明), 集 (集まる).
- 15 kosakata kunci baru Kobe (ditambah kata bentukan untuk templat kalimat + rujukan silang kata lama `annai`, `yotei`, `setsumei`, `matsuri`, `ibento`, `nyuusu`, `tenkiyohou`, `town`, `park`, `gomi`, `ruuru`, `kobe`, `friend`, `everyone`).
"""
from n4.kobe_common import KobePaw, form, kobe_word, match, step, text, understand


def _build():
    words = [
        # --- 15 kosakata kunci baru Kobe paw-61 ---
        kobe_word('oshirase', 'おしらせ', 'pengumuman, pemberitahuan', 'notice, announcement', 'お知らせ'),
        kobe_word('keijiban', 'けいじばん', 'papan pengumuman', 'bulletin board', '掲示板'),
        kobe_word('chiiki', 'ちいき', 'wilayah, kawasan', 'region, local area', '地域'),
        kobe_word('jichikai', 'じちかい', 'perkumpulan warga, RT', 'neighborhood association', '自治会'),
        kobe_word('naiyou', 'ないよう', 'isi, konten', 'content, details', '内容'),
        kobe_word('sankasuru-v', 'さんかする', 'ikut serta, berpartisipasi', 'to participate', '参加する'),
        kobe_word('borantia', 'ボランティア', 'relawan', 'volunteer'),
        kobe_word('chirashi', 'ちらし', 'selebaran, brosur', 'flyer, leaflet'),
        kobe_word('sankahi', 'さんかひ', 'biaya partisipasi', 'participation fee', '参加費'),
        kobe_word('shimekiri', 'しめきり', 'batas akhir pendaftaran, tenggat', 'deadline', '締め切り'),
        kobe_word('sorezore', 'それぞれ', 'masing-masing', 'each, respectively'),
        kobe_word('atsumaru-v', 'あつまる', 'berkumpul', 'to gather, to assemble', '集まる'),
        kobe_word('chigau-kobe', 'ちがう', 'berbeda', 'to differ, to be different', '違う'),
        kobe_word('kumin-kaikan', 'かいかん', 'balai warga, gedung pertemuan', 'community hall', '会館'),
        kobe_word('moushikomi', 'もうしこみ', 'pendaftaran, permohonan', 'application, registration', '申し込み'),
        # --- Kata bentukan untuk pola について / によると / によって・として ---
        form('chigaimasu', 'ちがいます', 'berbeda (sopan)', 'is different (polite)', '違います'),
        form('sankashimasu', 'さんかします', 'ikut serta (sopan)', 'participate (polite)', '参加します'),
        form('atsumarimasu', 'あつまります', 'berkumpul (sopan)', 'gather (polite)', '集まります'),
        form('arimashita-kobe', 'ありました', 'ada, diadakan (lampau sopan)', 'was held, existed (polite)'),
        form('hanashimashita-kobe', 'はなしました', 'berbicara (lampau sopan)', 'spoke, talked (polite)', '話しました'),
        form('kakareteimasu', 'かかれています', 'tertulis (pasif keadaan)', 'is written', '書かれています'),
        form('harenaru-sou', 'はれるそうです', 'katanya akan cerah', 'they say it will be sunny', '晴れるそうです'),
        form('furu-sou', 'ふるそうです', 'katanya akan turun hujan', 'they say it will rain', '降るそうです'),
        form('hirakareru-sou', 'ひらかれるそうです', 'katanya akan diadakan', 'they say it will be held', '開かれるそうです'),
        form('muryou-sou', 'ただだそうです', 'katanya gratis', 'they say it is free'),
        form('oshiete-kobe', 'おしえてください', 'tolong beri tahu', 'please tell me', '教えてください'),
        form('hatarakimasu-kobe', 'はたらきます', 'bekerja (sopan)', 'work (polite)', '働きます'),
    ]

    p = KobePaw(
        61,
        text('Tentang pengumuman warga', 'About community notices'),
        words,
        [],
        {
            'ni-tsuite': {
                'title': 'Nについて・NについてのN',
                'reason': text(
                    'Pakai Nについて untuk menandai topik yang dibicarakan, dijelaskan, atau dicari tahu ("mengenai / tentang N").',
                    'Use Nについて to mark the topic being discussed, explained, or researched ("about / regarding N").',
                ),
            },
            'ni-yoruto': {
                'title': 'Nによると〜そうです',
                'reason': text(
                    'Pakai Nによると di awal kalimat lalu akhiri dengan 〜そうです untuk menyebut sumber informasi kabar ("menurut N, katanya ~").',
                    'Use Nによると at the start and end with 〜そうです to cite the source of hearsay information ("according to N, I heard ~").',
                ),
            },
            'ni-yotte-toshite': {
                'title': 'Nによって・Nとして',
                'reason': text(
                    'Pakai Nによって untuk menyatakan perbedaan atau ketergantungan menurut kondisi ("tergantung N / berbeda menurut N"), dan Nとして untuk menyebut peran/status ("sebagai N").',
                    'Use Nによって to express variation depending on a factor ("depending on N"), and Nとして to state a role or capacity ("as N").',
                ),
            },
        },
        prev='paw-60',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('案', 'annai', 'あん'),
        p.make_carrier('内', 'annai', 'ない'),
        p.make_carrier('定', 'yotei', 'てい'),
        p.make_carrier('説', 'setsumei', 'せつ'),
        p.make_carrier('明', 'setsumei', 'めい'),
        p.make_carrier('集', 'atsumaru-v', 'あつ'),
    ]

    # --- Langkah 1: ni-tsuite & ni-yoruto (tentang pengumuman & menurut sumber) ---
    MATSURI_TSUITE = L('{town}の{matsuri}について、{setsumei}が{arimashita-kobe}',
                       'Ada penjelasan mengenai festival lingkungan kota.',
                       'There was an explanation about the town festival.', 'ni-tsuite')
    YOTEI_TSUITE = L('{jichikai}の{yotei}について、{oshiete-kobe}',
                     'Tolong beri tahu saya mengenai jadwal perkumpulan warga.',
                     'Please tell me about the neighborhood association schedule.', 'ni-tsuite')
    NAIYOU_TSUITE = L('{ibento}の{naiyou}についての{annai}が{keijiban}にあります',
                      'Panduan mengenai isi acara ada di papan pengumuman.',
                      'A guide about the event details is on the bulletin board.', 'ni-tsuite')
    CHIRASHI_YORUTO = L('{chirashi}によると、{sankahi}は{muryou-sou}',
                        'Menurut selebaran, katanya biaya partisipasinya gratis.',
                        'According to the flyer, the participation fee is said to be free.', 'ni-yoruto')
    OSHIRASE_YORUTO = L('{oshirase}によると、{matsuri}は{park}で{hirakareru-sou}',
                        'Menurut pengumuman, katanya festivalnya akan diadakan di taman.',
                        'According to the notice, the festival will be held at the park.', 'ni-yoruto')
    TENKI_YORUTO = L('{tenkiyohou}によると、{tomorrow}は{harenaru-sou}',
                     'Menurut prakiraan cuaca, katanya besok akan cerah.',
                     'According to the weather forecast, it will be sunny tomorrow.', 'ni-yoruto')

    # --- Langkah 2: ni-yotte-toshite (berbeda menurut wilayah & sebagai relawan) ---
    CHIIKI_YOTTE = L('{chiiki}によって、{gomi}の{ruuru}が{chigaimasu}',
                     'Aturan sampah berbeda-beda tergantung wilayahnya.',
                     'Garbage rules differ depending on the local area.', 'ni-yotte-toshite')
    HITO_YOTTE = L('{person}によって、{sorezore}{yotei}が{chigaimasu}',
                   'Tergantung orangnya, jadwal masing-masing berbeda.',
                   'Depending on the person, each schedule is different.', 'ni-yotte-toshite')
    BORANTIA_TOSHITE = L('{matsuri}に{borantia}として{sankashimasu}',
                         'Saya ikut serta dalam festival sebagai relawan.',
                         'I will participate in the festival as a volunteer.', 'ni-yotte-toshite')
    KOBE_TOSHITE = L('{kobe}は{minato}の{town}としてゆうめいです',
                     'Kobe terkenal sebagai kota pelabuhan.',
                     'Kobe is famous as a port town.', 'ni-yotte-toshite')
    ATSUMARU_LINE = L('{everyone}は{kumin-kaikan}に{atsumarimasu}',
                      'Semua orang berkumpul di balai warga.',
                      'Everyone gathers at the community hall.', 'ni-yotte-toshite')
    SHIMEKIRI_LINE = L('{moushikomi}の{shimekiri}が{chirashi}に{kakareteimasu}',
                       'Batas akhir pendaftaran tertulis di selebaran.',
                       'The application deadline is written on the flyer.', 'ni-yotte-toshite')

    # --- Langkah 3: Kontras penanda topik & sumber G9 (について topik vs によると sumber vs によって variasi) ---
    CONTRAST_TSUITE = L('{kobe}の{matsuri}について{friend}と{hanashimashita-kobe}',
                        'Saya berbicara dengan teman mengenai festival Kobe (topik pembicaraan).',
                        'I talked with a friend about the Kobe festival (topic).', 'ni-tsuite')
    CONTRAST_YORUTO = L('{nyuusu}によると、{tomorrow}は{rain}が{furu-sou}',
                        'Menurut berita, katanya besok akan turun hujan (sumber kabar).',
                        'According to the news, it will rain tomorrow (source of info).', 'ni-yoruto')
    CONTRAST_YOTTE = L('{chiiki}によって、{sankahi}や{naiyou}が{chigaimasu}',
                       'Biaya partisipasi dan isi acaranya berbeda tergantung wilayahnya (variasi).',
                       'The participation fee and details vary depending on the region (variation).', 'ni-yotte-toshite')
    CONTRAST_TOSHITE = L('{jichikai}の{borantia}として{kumin-kaikan}で{hatarakimasu-kobe}',
                         'Saya bekerja di balai warga sebagai relawan perkumpulan warga (peran).',
                         'I work at the community hall as a neighborhood association volunteer (role).', 'ni-yotte-toshite')

    # --- Langkah 4: Di depan papan pengumuman balai warga Kobe ---
    BOARD_CHAT_1 = L('{keijiban}の{oshirase}によると、{matsuri}の{setsumei}は{kumin-kaikan}で{hirakareru-sou}',
                     'Menurut pengumuman di papan, katanya penjelasan festival diadakan di balai warga.',
                     'According to the bulletin board notice, the festival briefing will be held at the community hall.', 'ni-yoruto')
    BOARD_CHAT_2 = L('{moushikomi}の{shimekiri}について、{annai}の{chirashi}をよみましょう',
                     'Ayo baca selebaran panduan mengenai batas akhir pendaftaran.',
                     'Let us read the guidance flyer about the application deadline.', 'ni-tsuite')
    BOARD_CHAT_3 = L('{borantia}として{sankashimasu}、{park}に{atsumarimasu}',
                     'Saya ikut serta sebagai relawan dan berkumpul di taman.',
                     'I will join as a volunteer and gather at the park.', 'ni-yotte-toshite')

    groups = {
        'notice': ['oshirase', 'keijiban', 'chirashi', 'naiyou', 'moushikomi'],
        'community': ['chiiki', 'jichikai', 'borantia', 'kumin-kaikan', 'sankahi'],
        'action': ['sankasuru-v', 'shimekiri', 'sorezore', 'atsumaru-v', 'chigau-kobe'],
        'forms-a': ['chigaimasu', 'sankashimasu', 'atsumarimasu', 'arimashita-kobe', 'hanashimashita-kobe', 'kakareteimasu'],
        'forms-b': ['harenaru-sou', 'furu-sou', 'hirakareru-sou', 'muryou-sou', 'oshiete-kobe', 'hatarakimasu-kobe'],
    }

    steps = [
        step(
            'one',
            'Tentang acara & menurut papan pengumuman',
            'About events & according to notices',
            [
                {'words': [*groups['notice'], 'jichikai', 'sankahi', 'arimashita-kobe', 'hanashimashita-kobe', 'kakareteimasu', *groups['forms-b']]},
                p.pattern(
                    'ni-tsuite',
                    'Pakai Nについて untuk menyebut topik pembicaraan atau penjelasan ("tentang / mengenai N"): まちのまつりについて、せつめいがありました.',
                    'Use Nについて to mark the topic discussed or explained ("about / regarding N"): まちのまつりについて、せつめいがありました.',
                    MATSURI_TSUITE,
                    YOTEI_TSUITE,
                ),
                p.pattern(
                    'ni-yoruto',
                    'Pakai Nによると〜そうです untuk menyebut sumber informasi kabar ("menurut N, katanya ~"): ちらしによると、さんかひはただだそうです.',
                    'Use Nによると〜そうです to cite the source of information ("according to N, I heard ~"): ちらしによると、さんかひはただだそうです.',
                    CHIRASHI_YORUTO,
                    OSHIRASE_YORUTO,
                ),
                {'carrier': '案'},
                {'carrier': '内'},
                {'carrier': '定'},
            ],
            [
                understand('s1-listen-tsuite', 'listen', [MATSURI_TSUITE], [YOTEI_TSUITE], [NAIYOU_TSUITE]),
                understand('s1-read-yoruto', 'read', [CHIRASHI_YORUTO], [OSHIRASE_YORUTO], [TENKI_YORUTO]),
                p.carrier_q('s1-carrier-annai', 'annai', ['annai', 'oshirase', 'chirashi']),
                p.carrier_q('s1-carrier-yotei', 'yotei', ['yotei', 'naiyou', 'jichikai']),
                p.write(
                    's1-write-tsuite',
                    'ni-tsuite',
                    '{town}の{matsuri}について、{setsumei}が{arimashita-kobe}',
                    'Katakan bahwa ada penjelasan mengenai festival kota.',
                    'Say that there was an explanation about the town festival.',
                ),
                p.write(
                    's1-write-yoruto',
                    'ni-yoruto',
                    '{chirashi}によると、{sankahi}は{muryou-sou}',
                    'Katakan bahwa menurut selebaran, katanya biaya partisipasinya gratis.',
                    'Say that according to the flyer, the participation fee is free.',
                ),
                match('s1-match-notice', groups['notice']),
            ],
        ),
        step(
            'two',
            'Berbeda menurut wilayah & sebagai relawan',
            'Depending on area & as a volunteer',
            [
                {'words': ['chiiki', 'borantia', 'kumin-kaikan', *groups['action'], 'chigaimasu', 'sankashimasu', 'atsumarimasu']},
                p.pattern(
                    'ni-yotte-toshite',
                    'Pakai Nによって untuk perbedaan menurut faktor ("tergantung N"): ちいきによって、ごみのるーるがちがいます. Pakai Nとして untuk peran ("sebagai N"): ぼらんてぃあとしてさんかします.',
                    'Use Nによって for variation by factor ("depending on N"): ちいきによって、ごみのるーるがちがいます. Use Nとして for role ("as N"): ぼらんてぃあとしてさんかします.',
                    CHIIKI_YOTTE,
                    BORANTIA_TOSHITE,
                ),
                {'carrier': '説'},
                {'carrier': '明'},
                {'carrier': '集'},
            ],
            [
                understand('s2-listen-yotte', 'listen', [CHIIKI_YOTTE], [HITO_YOTTE], [ATSUMARU_LINE]),
                understand('s2-read-toshite', 'read', [BORANTIA_TOSHITE], [KOBE_TOSHITE], [SHIMEKIRI_LINE]),
                p.carrier_q('s2-carrier-setsumei', 'setsumei', ['setsumei', 'annai', 'yotei']),
                p.carrier_q('s2-carrier-atsumaru', 'atsumaru-v', ['atsumaru-v', 'sankasuru-v', 'chigau-kobe']),
                p.write(
                    's2-write-yotte',
                    'ni-yotte-toshite',
                    '{chiiki}によって、{gomi}の{ruuru}が{chigaimasu}',
                    'Katakan bahwa aturan sampah berbeda-beda tergantung wilayahnya.',
                    'Say that garbage rules differ depending on the local area.',
                ),
                p.write(
                    's2-write-toshite',
                    'ni-yotte-toshite',
                    '{matsuri}に{borantia}として{sankashimasu}',
                    'Katakan bahwa kamu ikut serta dalam festival sebagai relawan.',
                    'Say that you will participate in the festival as a volunteer.',
                ),
                match('s2-match-community', groups['community']),
                match('s2-match-action', groups['action']),
            ],
        ),
        step(
            'three',
            'Kontras について vs によると vs によって',
            'Contrast: topic vs source vs variation',
            [],
            [
                # Kontras eksplisit G9: について (topik) vs によると (sumber) vs によって (variasi) vs として (peran)
                understand('s3-read-contrast-yoruto', 'read', [CONTRAST_YORUTO], [CONTRAST_TSUITE], [TENKI_YORUTO]),
                understand('s3-listen-contrast-yotte', 'listen', [CONTRAST_YOTTE], [CONTRAST_TOSHITE], [HITO_YOTTE]),
                understand('s3-read-contrast-toshite', 'read', [CONTRAST_TOSHITE], [CONTRAST_YOTTE], [KOBE_TOSHITE]),
                p.write(
                    's3-write-contrast-tsuite',
                    'ni-tsuite',
                    '{kobe}の{matsuri}について{friend}と{hanashimashita-kobe}',
                    'Katakan dengan penanda topik bahwa kamu berbicara dengan teman mengenai festival Kobe.',
                    'Say using the topic marker that you talked with a friend about the Kobe festival.',
                ),
                p.write(
                    's3-write-contrast-yoruto',
                    'ni-yoruto',
                    '{nyuusu}によると、{tomorrow}は{rain}が{furu-sou}',
                    'Katakan dengan penanda sumber kabar bahwa menurut berita, katanya besok akan turun hujan.',
                    'Say citing the news as source that it is said to rain tomorrow.',
                ),
                match('s3-match-formsa', groups['forms-a']),
                match('s3-match-formsb', groups['forms-b']),
            ],
        ),
        step(
            'four',
            'Di depan papan pengumuman balai warga',
            'At the community hall bulletin board',
            [],
            [
                understand('s4-listen-board', 'listen', [BOARD_CHAT_1, BOARD_CHAT_2], [OSHIRASE_YORUTO, NAIYOU_TSUITE], [CHIRASHI_YORUTO, YOTEI_TSUITE]),
                understand('s4-read-board3', 'read', [BOARD_CHAT_3], [ATSUMARU_LINE], [SHIMEKIRI_LINE]),
                p.write(
                    's4-write-board1',
                    'ni-yoruto',
                    '{keijiban}の{oshirase}によると、{matsuri}の{setsumei}は{kumin-kaikan}で{hirakareru-sou}',
                    'Sampaikan bahwa menurut pengumuman di papan, katanya penjelasan festival diadakan di balai warga.',
                    'Tell your neighbor that according to the board notice, the festival briefing will be held at the community hall.',
                ),
                p.write(
                    's4-write-board3',
                    'ni-yotte-toshite',
                    '{borantia}として{sankashimasu}、{park}に{atsumarimasu}',
                    'Katakan kamu ikut serta sebagai relawan dan berkumpul di taman.',
                    'Say that you will join as a volunteer and gather at the park.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan balai warga',
            'Community board challenge',
            [],
            [
                p.write(
                    'palm-tsuite',
                    'ni-tsuite',
                    '{jichikai}の{yotei}について、{oshiete-kobe}',
                    'Mintalah penjelasan mengenai jadwal perkumpulan warga.',
                    'Ask to be told about the neighborhood association schedule.',
                ),
                p.write(
                    'palm-yoruto',
                    'ni-yoruto',
                    '{oshirase}によると、{matsuri}は{park}で{hirakareru-sou}',
                    'Katakan bahwa menurut pengumuman, katanya festival akan diadakan di taman.',
                    'Say that according to the notice, the festival will be held at the park.',
                ),
                p.write(
                    'palm-yotte',
                    'ni-yotte-toshite',
                    '{chiiki}によって、{sankahi}や{naiyou}が{chigaimasu}',
                    'Katakan bahwa biaya partisipasi dan isi acaranya berbeda tergantung wilayahnya.',
                    'Say that the participation fee and details vary depending on the local area.',
                ),
                understand('palm-listen', 'listen', [BOARD_CHAT_1, BOARD_CHAT_3], [MATSURI_TSUITE, CONTRAST_TOSHITE], [TENKI_YORUTO, CHIIKI_YOTTE]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-tsuite',
                    'ni-tsuite',
                    '{town}の{matsuri}について、{setsumei}が{arimashita-kobe}',
                    'Katakan bahwa ada penjelasan mengenai festival kota.',
                    'Say that there was an explanation about the town festival.',
                ),
                p.write(
                    'rev-yoruto',
                    'ni-yoruto',
                    '{chirashi}によると、{sankahi}は{muryou-sou}',
                    'Katakan bahwa menurut selebaran, katanya biaya partisipasinya gratis.',
                    'Say that according to the flyer, the participation fee is free.',
                ),
                p.write(
                    'rev-toshite',
                    'ni-yotte-toshite',
                    '{matsuri}に{borantia}として{sankashimasu}',
                    'Katakan bahwa kamu ikut serta dalam festival sebagai relawan.',
                    'Say that you will participate in the festival as a volunteer.',
                ),
                understand('rev-listen', 'listen', [CONTRAST_YORUTO, BOARD_CHAT_2], [CONTRAST_TSUITE, CONTRAST_YOTTE], [OSHIRASE_YORUTO, BORANTIA_TOSHITE]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw61():
    return _build()


if __name__ == '__main__':
    PAW61 = build_paw61()
    print(PAW61['id'], len(PAW61['words']), [c['char'] for c in PAW61['carriers']])
