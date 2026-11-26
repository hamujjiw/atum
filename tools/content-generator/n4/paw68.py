"""Paw 68 (Kota 4 Kobe · Tahap 8 · Dapur & Perpisahan Kobe): Kenangan & Sampai Jumpa, Kobe (〜ばよかった / 〜ておけばよかった・〜たらどうですか / 〜のに padahal).

Mengikuti blueprint `docs/Pemetaan_Kobe_N4_atum.md` (paw-68 ← k4-u16):
- 3 pola tata bahasa: `ba-yokatta`, `te-okeba-yokatta`, `noni-kontras`.
- 6 kanji baru slot 16 Kobe (`kanji_kobe.py`): 神 (神戸), 戸 (神戸), 残 (残念), 世 (お世話), 念 (残念), 迎 (迎える).
- 14 kosakata kunci baru Kobe (ditambah kata bentukan untuk templat kalimat + rujukan silang kata lama `kobe`, `osewaninarimashita`, `ogenkide`, `sekkaku`, `omoide`, `shuppatsu`, `wakareru-v`, `station`, `minato`, `photo`, `friend`, `everyone`, `next-door`, `hayaku`, `many`).
"""
from n4.kobe_common import KobePaw, form, kobe_word, match, step, text, understand


def _build():
    words = [
        # --- 14 kosakata kunci baru Kobe paw-68 ---
        kobe_word('arubamu', 'アルバム', 'album foto kenangan', 'photo album'),
        kobe_word('yosegaki', 'よせがき', 'kartu pesan kenangan bersama', 'group farewell message card', '寄せ書き'),
        kobe_word('owakarekai', 'おわかれかい', 'pesta perpisahan', 'farewell party', 'お別れ会'),
        kobe_word('zannen-na', 'ざんねん', 'sayang sekali, disayangkan', 'regrettable, too bad', '残念'),
        kobe_word('modoru-v', 'もどる', 'kembali (ke tempat semula)', 'to return, to go back', '戻る'),
        kobe_word('attoiuma', 'あっというま', 'sekejap mata, cepat sekali', 'in the blink of an eye', 'あっという間'),
        kobe_word('kondo', 'こんど', 'lain kali, kali ini', 'next time, this time', '今度'),
        kobe_word('mataitsuka', 'またいつか', 'sampai bertemu suatu saat nanti', 'someday again'),
        kobe_word('genkidene', 'げんきでね', 'jaga diri baik-baik ya', 'take care of yourself', '元気でね'),
        kobe_word('natsukashii', 'なつかしい', 'penuh kenangan, nostalgia', 'nostalgic, fondly remembered', '懐かしい'),
        kobe_word('osewa', 'おせわ', 'bantuan, perhatian, kebaikan', 'care, help, kindness', 'お世話'),
        kobe_word('mukaeru-v', 'むかえる', 'menyambut, menjemput', 'to welcome, to greet, to pick up', '迎える'),
        kobe_word('okiwotsukete', 'おきをつけて', 'hati-hati di jalan (hormat)', 'please take care (polite)', 'お気を付けて'),
        kobe_word('ippai-kobe', 'いっぱい', 'penuh, banyak sekali', 'full, lots of'),
        # --- Kata bentukan untuk pola ばよかった / ておけばよかった / たらどうですか / のに(padahal) ---
        form('kureba', 'くれば', 'kalau datang (bentuk -ba)', 'if I had come (-ba)', '来れば'),
        form('ikeba-k68', 'いけば', 'kalau pergi (bentuk -ba)', 'if I had gone (-ba)', '行けば'),
        form('kakanakereba', 'かかなければ', 'kalau tidak menulis (negatif -ba)', 'if I had not written (-nakereba)', '書かなければ'),
        form('tabenakereba', 'たべなければ', 'kalau tidak makan (negatif -ba)', 'if I had not eaten (-nakereba)', '食べなければ'),
        form('totteokeba', 'とっておけば', 'kalau sudah memotret duluan (-te okeba)', 'if I had taken photos beforehand', '撮っておけば'),
        form('katteokeba', 'かっておけば', 'kalau sudah membeli duluan (-te okeba)', 'if I had bought beforehand', '買っておけば'),
        form('kiiteokeba', 'きいておけば', 'kalau sudah bertanya duluan (-te okeba)', 'if I had asked beforehand', '聞いておけば'),
        form('ittaradou', 'いったらどうですか', 'bagaimana kalau pergi? (saran)', 'how about going? (suggestion)', '行ったらどうですか'),
        form('kaita-noni', 'かいた', 'sudah menulis (lampau biasa)', 'wrote (plain past)', '書いた'),
        form('nareta', 'なれた', 'sudah terbiasa (lampau biasa)', 'got used to (plain past)', '慣れた'),
        form('yokattadesu', 'よかったです', 'seharusnya dulu bagus (penyesalan)', 'would have been good (regret)'),
        form('mukaemashita', 'むかえました', 'menyambut, menjemput (lampau sopan)', 'welcomed, greeted (polite past)', '迎えました'),
        form('modorimasu', 'もどります', 'kembali (sopan)', 'return (polite)', '戻ります'),
        form('tsukuru-noni', 'つくるのに', 'untuk membuat (kegunaan)', 'for making (purpose)', '作るのに'),
    ]

    p = KobePaw(
        68,
        text('Kenangan & sampai jumpa, Kobe', 'Memories & farewell, Kobe'),
        words,
        [],
        {
            'ba-yokatta': {
                'title': 'Vばよかったです・Vなければよかったです',
                'reason': text(
                    'Pakai Vばよかったです ("seharusnya dulu saya ~") atau Vなければよかったです ("seharusnya dulu saya tidak ~") untuk mengungkapkan penyesalan atas hal yang sudah lewat.',
                    'Use Vばよかったです ("I wish I had ~") or Vなければよかったです ("I wish I had not ~") to express regret about something in the past.',
                ),
            },
            'te-okeba-yokatta': {
                'title': 'Vておけばよかったです・〜たらどうですか',
                'reason': text(
                    'Pakai Vておけばよかったです untuk menyesal karena tidak menyiapkan sesuatu lebih awal, dan Vたらどうですか untuk memberi saran reflektif ("bagaimana kalau ~?").',
                    'Use Vておけばよかったです to regret not preparing something in advance, and Vたらどうですか to offer a reflective suggestion ("how about doing ~?").',
                ),
            },
            'noni-kontras': {
                'title': '(biasa/Nな)のに (padahal)',
                'reason': text(
                    'Pakai のに sesudah bentuk biasa (kata benda/kata sifat-na + な) untuk rasa kontras emosional ("padahal ~") seperti kecewa atau sayang sekali; bedakan dengan Vのに kegunaan ("untuk ~").',
                    'Use のに after a plain form (nouns/na-adjectives + な) for an emotional contrast ("even though / despite ~") such as regret or surprise; contrast with Vのに meaning "for (purpose)".',
                ),
            },
        },
        prev='paw-67',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('神', 'kobe', 'こう'),
        p.make_carrier('戸', 'kobe', 'べ'),
        p.make_carrier('残', 'zannen-na', 'ざん'),
        p.make_carrier('世', 'osewa', 'せ'),
        p.make_carrier('念', 'zannen-na', 'ねん'),
        p.make_carrier('迎', 'mukaeru-v', 'むか'),
    ]

    # --- Langkah 1: ba-yokatta (penyesalan hangat sebelum berpisah dari Kobe) ---
    HAYAKU_BA = L('もっと{hayaku}{kobe}へ{kureba}{yokattadesu}',
                  'Seharusnya dulu saya datang ke Kobe lebih awal.',
                  'I wish I had come to Kobe earlier.', 'ba-yokatta')
    MINATO_BA = L('もういちど{minato}へ{ikeba-k68}{yokattadesu}',
                  'Seharusnya dulu saya pergi ke pelabuhan sekali lagi.',
                  'I wish I had gone to the port one more time.', 'ba-yokatta')
    ZANNEN_BA = L('{zannen-na}ですが、もっと{friend}とあえば{yokattadesu}',
                  'Sayang sekali, seharusnya dulu saya lebih sering bertemu teman.',
                  'It is a shame; I wish I had met my friends more often.', 'ba-yokatta')
    TABENAKEREBA = L('よるにおそく{tabenakereba}{yokattadesu}',
                     'Seharusnya tadi malam saya tidak makan terlalu larut.',
                     'I wish I had not eaten so late last night.', 'ba-yokatta')
    KAKANAKEREBA = L('へんなことを{kakanakereba}{yokattadesu}',
                     'Seharusnya dulu saya tidak menulis hal yang aneh.',
                     'I wish I had not written something strange.', 'ba-yokatta')
    ATTOIUMA_LINE = L('{kobe}のまいにちは{attoiuma}でした、もっとあそべば{yokattadesu}',
                      'Hari-hari di Kobe berlalu sekejap mata; seharusnya dulu saya bermain lebih banyak.',
                      'My days in Kobe flew by in a blink; I wish I had hung out more.', 'ba-yokatta')

    # --- Langkah 2: te-okeba-yokatta & noni-kontras (persiapan & rasa padahal) ---
    SHASHIN_OKEBA = L('{arubamu}のためにもっと{photo}を{totteokeba}{yokattadesu}',
                      'Demi album foto, seharusnya dulu saya sudah memotret lebih banyak foto.',
                      'For the photo album, I wish I had taken more photos beforehand.', 'te-okeba-yokatta')
    OMIYAGE_OKEBA = L('{owakarekai}のまえにおみやげを{katteokeba}{yokattadesu}',
                      'Sebelum pesta perpisahan, seharusnya saya sudah membeli oleh-oleh duluan.',
                      'Before the farewell party, I wish I had bought souvenirs in advance.', 'te-okeba-yokatta')
    KII_OKEBA = L('{next-door}のおばあさんにみちを{kiiteokeba}{yokattadesu}',
                  'Seharusnya saya sudah menanyakan jalannya dulu kepada nenek sebelah.',
                  'I wish I had asked the next-door grandma for directions in advance.', 'te-okeba-yokatta')
    TARADOU_LINE = L('{kondo}{station}のまえで{photo}をとったらどうですか、{minato}へ{ittaradou}',
                     'Lain kali bagaimana kalau berfoto di depan stasiun, bagaimana kalau pergi ke pelabuhan?',
                     'Next time how about taking a photo in front of the station, or how about going to the port?', 'te-okeba-yokatta')
    NARETA_NONI = L('{sekkaku}{kobe}に{nareta}のに、もう{shuppatsu}です',
                    'Padahal sudah susah-susah terbiasa dengan Kobe, sekarang sudah saatnya berangkat.',
                    'Even though I finally got used to Kobe, it is already time to depart.', 'noni-kontras')
    KAITA_NONI = L('{sekkaku}{yosegaki}を{kaita-noni}のに、わたすのをわすれました',
                   'Padahal sudah susah-susah menulis kartu pesan bersama, saya lupa menyerahkannya.',
                   'Even though I went to the trouble of writing the farewell card, I forgot to hand it over.', 'noni-kontras')
    ZANNEN_NONI = L('{owakarekai}は{ippai-kobe}たのしいのに、{wakareru-v}のは{zannen-na}です',
                    'Padahal pesta perpisahannya penuh kegembiraan, berpisah itu rasanya sayang sekali.',
                    'Even though the farewell party is full of joy, parting ways is regrettable.', 'noni-kontras')

    # --- Langkah 3: Kontras penutup G9 (のに padahal vs のに kegunaan vs ても / ので + keigo pamitan) ---
    CONTRAST_NONI_KONTRAS = L('{sekkaku}{station}まで{mukaemashita}のに、でんしゃがおくれました',
                              'Padahal sudah susah-susah menjemput sampai stasiun, keretanya terlambat (kontras emosional のに).',
                              'Even though I went all the way to the station to greet them, the train was delayed (emotional のに).', 'noni-kontras')
    CONTRAST_NONI_PURPOSE = L('{arubamu}を{tsukuru-noni}、{ippai-kobe}{photo}がいります',
                              'Untuk membuat album foto, diperlukan banyak sekali foto (kegunaan Vのに).',
                              'To make a photo album, lots of photos are needed (purpose Vのに).', 'noni-kontras')
    CONTRAST_TEMO = L('{kobe}をはなれても、{natsukashii}{omoide}はわすれません',
                      'Meskipun meninggalkan Kobe, kenangan penuh nostalgia tidak akan saya lupakan (netral ても).',
                      'Even if I leave Kobe, I will not forget these nostalgic memories (neutral ても).', 'noni-kontras')
    CONTRAST_KEIGO = L('{osewa}になりました、{ogenkide}、{okiwotsukete}くださいね',
                       'Terima kasih banyak atas bantuan Anda selama ini; semoga sehat selalu dan hati-hati di jalan ya.',
                       'Thank you so much for all your kindness; please stay well and take good care.', 'ba-yokatta')

    # --- Langkah 4: Pesta perpisahan & peron Stasiun Kobe ---
    FAREWELL_1 = L('{everyone}、ほんとうに{osewaninarimashita}、{yosegaki}と{arubamu}が{natsukashii}です',
                   'Semuanya, terima kasih banyak atas bantuannya selama ini; kartu pesan dan album fotonya penuh kenangan.',
                   'Everyone, thank you so much for all your help; the message card and photo album are so nostalgic.', 'noni-kontras')
    FAREWELL_2 = L('{sekkaku}{kobe}に{nareta}のに、{attoiuma}に{shuppatsu}のひを{mukaemashita}',
                   'Padahal baru terbiasa dengan Kobe, dalam sekejap mata hari keberangkatan pun tiba menyambut.',
                   'Even though I had just gotten used to Kobe, departure day arrived in the blink of an eye.', 'noni-kontras')
    FAREWELL_3 = L('{kondo}{kobe}へ{modorimasu}から、{mataitsuka}あいましょう、{genkidene}',
                   'Lain kali saya akan kembali ke Kobe, jadi sampai bertemu suatu saat nanti ya, jaga diri baik-baik!',
                   'Next time I will return to Kobe, so let us meet again someday—take care!', 'ba-yokatta')

    groups = {
        'memories': ['arubamu', 'yosegaki', 'owakarekai', 'zannen-na', 'modoru-v'],
        'parting': ['attoiuma', 'kondo', 'mataitsuka', 'genkidene', 'natsukashii'],
        'courtesy': ['osewa', 'mukaeru-v', 'okiwotsukete', 'ippai-kobe'],
        'forms-ba': ['kureba', 'ikeba-k68', 'kakanakereba', 'tabenakereba', 'totteokeba', 'katteokeba', 'kiiteokeba'],
        'forms-end': ['ittaradou', 'kaita-noni', 'nareta', 'yokattadesu', 'mukaemashita', 'modorimasu', 'tsukuru-noni'],
    }

    steps = [
        step(
            'one',
            'Seharusnya dulu & kenangan Kobe',
            'Wishes & Kobe memories',
            [
                {'words': [*groups['memories'], 'attoiuma', 'kureba', 'ikeba-k68', 'kakanakereba', 'tabenakereba', 'yokattadesu']},
                p.pattern(
                    'ba-yokatta',
                    'Pakai Vばよかったです ("seharusnya dulu ~") dan Vなければよかったです ("seharusnya dulu tidak ~") untuk penyesalan: もっとはやくこうべへくればよかったです.',
                    'Use Vばよかったです ("I wish I had ~") and Vなければよかったです ("I wish I had not ~") for regret: もっとはやくこうべへくればよかったです.',
                    HAYAKU_BA,
                    TABENAKEREBA,
                ),
                {'carrier': '神'},
                {'carrier': '戸'},
                {'carrier': '残'},
                {'carrier': '念'},
            ],
            [
                understand('s1-listen-ba', 'listen', [HAYAKU_BA], [MINATO_BA], [ZANNEN_BA]),
                understand('s1-read-nakereba', 'read', [TABENAKEREBA], [KAKANAKEREBA], [ATTOIUMA_LINE]),
                p.carrier_q('s1-carrier-kobe', 'kobe', ['kobe', 'arubamu', 'owakarekai']),
                p.carrier_q('s1-carrier-zannen', 'zannen-na', ['zannen-na', 'attoiuma', 'yosegaki']),
                p.write(
                    's1-write-hayaku',
                    'ba-yokatta',
                    'もっと{hayaku}{kobe}へ{kureba}{yokattadesu}',
                    'Ungkapkan penyesalan: seharusnya dulu kamu datang ke Kobe lebih awal.',
                    'Express regret: you wish you had come to Kobe earlier.',
                ),
                p.write(
                    's1-write-minato',
                    'ba-yokatta',
                    'もういちど{minato}へ{ikeba-k68}{yokattadesu}',
                    'Ungkapkan penyesalan: seharusnya dulu kamu pergi ke pelabuhan sekali lagi.',
                    'Express regret: you wish you had gone to the port one more time.',
                ),
                match('s1-match-memories', groups['memories']),
            ],
        ),
        step(
            'two',
            'Padahal baru terbiasa & terima kasih',
            'Regretting preparation & saying even though',
            [
                {'words': [*groups['courtesy'], 'kondo', 'mataitsuka', 'genkidene', 'natsukashii', 'totteokeba', 'katteokeba', 'kiiteokeba', *groups['forms-end']]},
                p.pattern(
                    'te-okeba-yokatta',
                    'Pakai Vておけばよかったです untuk menyesal tidak menyiapkan duluan, dan Vたらどうですか untuk saran reflektif: アルバムのためにもっとしゃしんをとっておけばよかったです.',
                    'Use Vておけばよかったです to regret not preparing ahead, and Vたらどうですか for reflective advice: アルバムのためにもっとしゃしんをとっておけばよかったです.',
                    SHASHIN_OKEBA,
                    TARADOU_LINE,
                ),
                p.pattern(
                    'noni-kontras',
                    'Pakai (biasa/Nな)のに untuk kontras emosional ("padahal ~"): せっかくこうべになれたのに、もうしゅっぱつです.',
                    'Use (plain/Nな)のに for an emotional contrast ("even though ~"): せっかくこうべになれたのに、もうしゅっぱつです.',
                    NARETA_NONI,
                    KAITA_NONI,
                ),
                {'carrier': '世'},
                {'carrier': '迎'},
            ],
            [
                understand('s2-listen-okeba', 'listen', [SHASHIN_OKEBA], [OMIYAGE_OKEBA], [KII_OKEBA]),
                understand('s2-read-noni', 'read', [NARETA_NONI], [KAITA_NONI], [ZANNEN_NONI]),
                p.carrier_q('s2-carrier-osewa', 'osewa', ['osewa', 'yosegaki', 'arubamu']),
                p.carrier_q('s2-carrier-mukaeru', 'mukaeru-v', ['mukaeru-v', 'modoru-v', 'zannen-na']),
                p.write(
                    's2-write-okeba',
                    'te-okeba-yokatta',
                    '{arubamu}のためにもっと{photo}を{totteokeba}{yokattadesu}',
                    'Katakan bahwa demi album foto, seharusnya dulu kamu sudah memotret lebih banyak foto.',
                    'Say that for the photo album, you wish you had taken more photos beforehand.',
                ),
                p.write(
                    's2-write-noni',
                    'noni-kontras',
                    '{sekkaku}{kobe}に{nareta}のに、もう{shuppatsu}です',
                    'Katakan dengan nuansa sayang sekali: padahal sudah susah-susah terbiasa dengan Kobe, sekarang sudah saatnya berangkat.',
                    'Say with a regretful tone: even though you finally got used to Kobe, it is already time to depart.',
                ),
                match('s2-match-parting', groups['parting']),
                match('s2-match-courtesy', groups['courtesy']),
            ],
        ),
        step(
            'three',
            'Kontras padahal vs kegunaan & salam hormat',
            'Contrast: even though vs purpose & polite farewell',
            [],
            [
                # Kontras eksplisit G9: のに kontras emosional vs Vのに kegunaan vs ても netral + keigo pamitan
                understand('s3-read-noni-contrast', 'read', [CONTRAST_NONI_KONTRAS], [CONTRAST_NONI_PURPOSE], [CONTRAST_TEMO]),
                understand('s3-listen-purpose', 'listen', [CONTRAST_NONI_PURPOSE], [CONTRAST_NONI_KONTRAS], [ZANNEN_NONI]),
                understand('s3-read-keigo', 'read', [CONTRAST_KEIGO], [CONTRAST_TEMO], [TARADOU_LINE]),
                p.write(
                    's3-write-noni-k',
                    'noni-kontras',
                    '{sekkaku}{station}まで{mukaemashita}のに、でんしゃがおくれました',
                    'Katakan dengan rasa kecewa bahwa padahal sudah susah-susah menjemput sampai stasiun, keretanya terlambat.',
                    'Say with disappointment that even though you went to the station to greet them, the train was delayed.',
                ),
                p.write(
                    's3-write-keigo',
                    'ba-yokatta',
                    '{osewa}になりました、{ogenkide}、{okiwotsukete}くださいね',
                    'Ucapkan salam perpisahan hormat: terima kasih banyak atas bantuan Anda, semoga sehat selalu dan hati-hati di jalan.',
                    'Give a polite farewell: thank you so much for your kindness, please stay well and take care.',
                ),
                match('s3-match-formsba', groups['forms-ba']),
                match('s3-match-formsend', groups['forms-end']),
            ],
        ),
        step(
            'four',
            'Pesta perpisahan & peron Stasiun Kobe',
            'Farewell party & Kobe Station platform',
            [],
            [
                understand('s4-listen-farewell', 'listen', [FAREWELL_1, FAREWELL_2], [NARETA_NONI, HAYAKU_BA], [SHASHIN_OKEBA, KAITA_NONI]),
                understand('s4-read-farewell3', 'read', [FAREWELL_3], [CONTRAST_TEMO], [ATTOIUMA_LINE]),
                p.write(
                    's4-write-farewell1',
                    'noni-kontras',
                    '{sekkaku}{kobe}に{nareta}のに、{attoiuma}に{shuppatsu}のひを{mukaemashita}',
                    'Ceritakan di peron stasiun bahwa padahal baru terbiasa dengan Kobe, dalam sekejap mata hari keberangkatan pun tiba menyambut.',
                    'Say on the station platform that even though you just got used to Kobe, departure day arrived in the blink of an eye.',
                ),
                p.write(
                    's4-write-farewell3',
                    'ba-yokatta',
                    '{kondo}{kobe}へ{modorimasu}から、{mataitsuka}あいましょう、{genkidene}',
                    'Ucapkan salam perpisahan hangat: lain kali kamu akan kembali ke Kobe, sampai bertemu suatu saat nanti ya, jaga diri baik-baik!',
                    'Give a warm farewell: next time you will return to Kobe, so let us meet again someday—take care!',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan akhir Kota 4 Kobe',
            'Final Kobe city challenge',
            [],
            [
                p.write(
                    'palm-ba',
                    'ba-yokatta',
                    'よるにおそく{tabenakereba}{yokattadesu}',
                    'Ungkapkan penyesalan bahwa seharusnya tadi malam kamu tidak makan terlalu larut.',
                    'Express regret that you wish you had not eaten so late last night.',
                ),
                p.write(
                    'palm-okeba',
                    'te-okeba-yokatta',
                    '{owakarekai}のまえにおみやげを{katteokeba}{yokattadesu}',
                    'Katakan bahwa sebelum pesta perpisahan, seharusnya kamu sudah membeli oleh-oleh duluan.',
                    'Say that before the farewell party, you wish you had bought souvenirs in advance.',
                ),
                p.write(
                    'palm-noni',
                    'noni-kontras',
                    '{sekkaku}{yosegaki}を{kaita-noni}のに、わたすのをわすれました',
                    'Katakan bahwa padahal sudah susah-susah menulis kartu pesan bersama, kamu lupa menyerahkannya.',
                    'Say that even though you went to the trouble of writing the farewell card, you forgot to hand it over.',
                ),
                understand('palm-listen', 'listen', [FAREWELL_1, FAREWELL_3], [CONTRAST_KEIGO, CONTRAST_NONI_KONTRAS], [OMIYAGE_OKEBA, ZANNEN_BA]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-ba',
                    'ba-yokatta',
                    'もっと{hayaku}{kobe}へ{kureba}{yokattadesu}',
                    'Ungkapkan penyesalan: seharusnya dulu kamu datang ke Kobe lebih awal.',
                    'Express regret: you wish you had come to Kobe earlier.',
                ),
                p.write(
                    'rev-okeba',
                    'te-okeba-yokatta',
                    '{next-door}のおばあさんにみちを{kiiteokeba}{yokattadesu}',
                    'Katakan bahwa seharusnya kamu sudah menanyakan jalannya dulu kepada nenek sebelah.',
                    'Say that you wish you had asked the next-door grandma for directions in advance.',
                ),
                p.write(
                    'rev-noni',
                    'noni-kontras',
                    '{owakarekai}は{ippai-kobe}たのしいのに、{wakareru-v}のは{zannen-na}です',
                    'Katakan bahwa padahal pesta perpisahannya penuh kegembiraan, berpisah itu rasanya sayang sekali.',
                    'Say that even though the farewell party is full of joy, parting ways is regrettable.',
                ),
                understand('rev-listen', 'listen', [CONTRAST_NONI_KONTRAS, FAREWELL_2], [CONTRAST_NONI_PURPOSE, KAKANAKEREBA], [CONTRAST_KEIGO, TARADOU_LINE]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw68():
    return _build()


if __name__ == '__main__':
    PAW68 = build_paw68()
    print(PAW68['id'], len(PAW68['words']), [c['char'] for c in PAW68['carriers']])
