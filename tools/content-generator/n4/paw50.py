"""Paw 50 (Kota 3 Okayama · Tahap 7 · Bertanya dan Hormat): Bahasa Hormat (Sonkeigo — いらっしゃいます / お〜ください / お〜になります).

Mengikuti blueprint `docs/Pemetaan_Okayama_N4_atum.md` (paw-50 ← k2-u14):
- 3 pola tata bahasa: `sonkeigo-tokushu`, `o-kudasai`, `o-ni-narimasu`.
- 6 kanji N4 baru: 客 (お客様), 席 (席), 待 (待つ), 座 (座る), 茶 (お茶), 様 (お客様).
- 27 kosakata kunci blueprint (25 kata baru + 2 kata N5 yang dirujuk silang:
  `wait-v` dan `tea`, dengan `seki-seat` dibedakan dari `seki` = batuk di paw-42,
  ditambah bentuk kata kerja hormat untuk templat kalimat).
"""
from n4.common import N4Paw, form, match, n4_word, step, text, understand


def _build():
    words = [
        # --- Kosakata baru khusus paw-50 ---
        n4_word('okyakusama', 'おきゃくさま', 'tamu, pelanggan (hormat)', 'guest, customer (honorific)', 'お客様'),
        n4_word('seki-seat', 'せき', 'tempat duduk, kursi', 'seat', '席'),
        n4_word('suwaru-v', 'すわる', 'duduk', 'to sit down', '座る'),
        n4_word('sama-suffix', 'さま', 'Tuan/Nyonya (sapaan hormat)', 'Mr./Ms. (honorific suffix)', '様'),
        n4_word('irassharu-v', 'いらっしゃる', 'ada, datang, pergi (hormat)', 'to be, to come, to go (honorific)'),
        n4_word('meshiagaru-v', 'めしあがる', 'makan, minum (hormat)', 'to eat, to drink (honorific)', '召し上がる'),
        n4_word('ossharu-v', 'おっしゃる', 'berkata (hormat)', 'to say (honorific)'),
        n4_word('goranninaru-v', 'ごらんになる', 'melihat (hormat)', 'to look, to see (honorific)', 'ご覧になる'),
        n4_word('oagarikudasai', 'おあがりください', 'silakan masuk ke dalam rumah/penginapan', 'please come inside', 'お上がりください'),
        n4_word('oshibori', 'おしぼり', 'handuk basah untuk tangan', 'hot/wet hand towel', 'お絞り'),
        n4_word('zabuton', 'ざぶとん', 'bantal duduk tatami', 'floor cushion', '座布団'),
        n4_word('furonto', 'フロント', 'meja resepsionis penginapan', 'front desk'),
        n4_word('annai', 'あんない', 'panduan, memandu', 'guidance, showing around', '案内'),
        n4_word('chekkuin', 'チェックイン', 'check-in penginapan', 'check-in'),
        n4_word('chekkuauto', 'チェックアウト', 'check-out penginapan', 'check-out'),
        n4_word('onsen-n4', 'おんせん', 'pemandian air panas', 'hot spring', '温泉'),
        n4_word('yukata', 'ゆかた', 'yukata (kimono santai penginapan)', 'yukata', '浴衣'),
        n4_word('choushoku', 'ちょうしょく', 'sarapan (formal/penginapan)', 'breakfast (formal)', '朝食'),
        n4_word('yuushoku', 'ゆうしょく', 'makan malam (formal/penginapan)', 'dinner (formal)', '夕食'),
        n4_word('shachou', 'しゃちょう', 'direktur, pimpinan perusahaan', 'company president', '社長'),
        n4_word('tenin', 'てんいん', 'pegawai toko/penginapan', 'shop clerk, staff', '店員'),
        n4_word('kochira', 'こちら', 'sebelah sini (sopan)', 'this way, here (polite)'),
        n4_word('shoushou', 'しょうしょう', 'sebentar, sedikit (sopan)', 'a moment, a little (polite)', '少々'),
        n4_word('kashikomarimashita', 'かしこまりました', 'baik, segera saya laksanakan (hormat)', 'certainly, right away (honorific)'),
        n4_word('youkoso', 'ようこそ', 'selamat datang', 'welcome'),
        # --- Bentuk kata kerja hormat untuk templat kalimat ---
        form('irasshaimasu', 'いらっしゃいます', 'ada / datang / pergi (hormat sopan)', 'is / comes / goes (honorific)', 'いらっしゃいます'),
        form('irasshaimashita', 'いらっしゃいました', 'telah datang / tiba (hormat lampau)', 'came / arrived (honorific)'),
        form('meshiagarimasu', 'めしあがります', 'makan / minum (hormat sopan)', 'eats / drinks (honorific)', '召し上がります'),
        form('meshiagarimasuka', 'めしあがりますか', 'apakah Anda berkenan makan/minum? (hormat)', 'would you like to eat/drink? (honorific)', '召し上がりますか'),
        form('osshaimashita', 'おっしゃいました', 'berkata (hormat lampau)', 'said (honorific)'),
        form('goranninarimashita', 'ごらんになりました', 'melihat (hormat lampau)', 'looked at / saw (honorific)', 'ご覧になりました'),
        form('osuwarikudasai', 'おすわりください', 'silakan duduk (sopan hormat)', 'please have a seat (honorific)', 'お座りください'),
        form('omachikudasai', 'おまちください', 'mohon tunggu (sopan hormat)', 'please wait (honorific)', 'お待ちください'),
        form('ohairikudasai', 'おはいりください', 'silakan masuk (sopan hormat)', 'please come in (honorific)', 'お入りください'),
        form('oyomininarimasu', 'およみになります', 'membaca (hormat teratur)', 'reads (honorific)', 'お読みになります'),
        form('okaerininarimasu', 'おかえりになります', 'pulang (hormat teratur)', 'returns home (honorific)', 'お帰りになります'),
        form('okakininarimashita', 'おかきになりました', 'menulis (hormat lampau)', 'wrote (honorific)', 'お書きになりました'),
        form('oyasumininarimasu', 'おやすみになります', 'beristirahat / tidur (hormat)', 'rests / sleeps (honorific)', 'お休みになります'),
        form('gorankudasai', 'ごらんください', 'silakan lihat (sopan hormat)', 'please take a look (honorific)', 'ご覧ください'),
    ]

    p = N4Paw(
        50,
        text('Bahasa hormat (Sonkeigo)', 'Respectful language (Sonkeigo)'),
        words,
        [],
        {
            'sonkeigo-tokushu': {
                'title': 'いらっしゃいます・召し上がります・おっしゃいます・ご覧になります',
                'reason': text(
                    'Kata kerja hormat khusus (sonkeigo) meninggikan tindakan tamu, guru, atau atasan: いらっしゃる (ada/datang/pergi), 召し上がる (makan/minum), おっしゃる (berkata), ご覧になる (melihat). Jangan dipakai untuk diri sendiri!',
                    'Special honorific verbs (sonkeigo) elevate the actions of guests, teachers, or superiors: いらっしゃる (be/come/go), 召し上がる (eat/drink), おっしゃる (say), ご覧になる (see). Never use them for yourself!',
                ),
            },
            'o-kudasai': {
                'title': 'おV(pangkal ます)ください・ごNください',
                'reason': text(
                    'Ubah ajakan ください menjadi jauh lebih halus dan hormat untuk tamu dengan お + pangkal ます + ください (お座りください = silakan duduk, お待ちください = mohon tunggu).',
                    'Make requests much warmer and more respectful for guests with お + masu-stem + ください (お座りください = please have a seat, お待ちください = please wait).',
                ),
            },
            'o-ni-narimasu': {
                'title': 'おV(pangkal ます)になります',
                'reason': text(
                    'Bentuk hormat teratur untuk menyebut tindakan tamu, guru, atau pimpinan: お + pangkal ます + になります (お帰りになります = beliau pulang, お読みになります = beliau membaca).',
                    'Regular honorific pattern for actions of guests, teachers, or leaders: お + masu-stem + になります (お帰りになります = they return home, お読みになります = they read).',
                ),
            },
        },
        prev='paw-49',
    )
    L = p.line
    p.carriers += [
        p.make_carrier('客', 'okyakusama', 'きゃく'),
        p.make_carrier('席', 'seki-seat', 'せき'),
        p.make_carrier('待', 'wait-v', 'ま', 'omachikudasai'),
        p.make_carrier('座', 'suwaru-v', 'すわ', 'osuwarikudasai'),
        p.make_carrier('茶', 'tea', 'ちゃ'),
        p.make_carrier('様', 'okyakusama', 'さま', 'sama-suffix'),
    ]

    # --- Langkah 1: sonkeigo-tokushu (menyambut tamu & guru di Okayama) ---
    SENSEI_OKAYAMA = L('{teacher}は{tomorrow}{okayama}へ{irasshaimasu}',
                       'Guru akan datang ke Okayama besok (hormat).',
                       'The teacher is coming to Okayama tomorrow (honorific).', 'sonkeigo-tokushu')
    OKYAKU_TEA = L('{okyakusama}、{tea}を{meshiagarimasuka}',
                   'Tamu yang terhormat, apakah Anda berkenan minum teh?',
                   'Dear guest, would you like some tea?', 'sonkeigo-tokushu')
    SHACHOU_IRASSHAI = L('{shachou}は{ryokan}に{irasshaimashita}',
                         'Pak Direktur telah tiba di penginapan tradisional.',
                         'The company president has arrived at the ryokan.', 'sonkeigo-tokushu')
    SENSEI_OSSHARU = L('{teacher}は{kibidango}がおいしいと{osshaimashita}',
                       'Guru berkata bahwa kibidango itu enak (hormat).',
                       'The teacher said that kibidango is delicious (honorific).', 'sonkeigo-tokushu')
    OKYAKU_GORAN = L('{okyakusama}は{korakuen}を{goranninarimashita}',
                     'Tamu telah melihat Taman Korakuen (hormat).',
                     'The guest saw Korakuen Garden (honorific).', 'sonkeigo-tokushu')
    YOKOSO_OKAYAMA = L('{youkoso}、{okayama}の{ryokan}へ{irasshaimashita}',
                       'Selamat datang di penginapan tradisional Okayama.',
                       'Welcome to our Okayama ryokan.', 'sonkeigo-tokushu')

    # --- Langkah 2: o-kudasai & o-ni-narimasu (layanan ryokan Kurashiki-Okayama) ---
    DOUZO_SUWARU = L('{please}、{kochira}の{seki-seat}に{osuwarikudasai}',
                     'Silakan duduk di tempat duduk sebelah sini.',
                     'Please have a seat over here.', 'o-kudasai')
    SHOUSHOU_MATSU = L('{furonto}で{shoushou}{omachikudasai}',
                       'Mohon tunggu sebentar di meja resepsionis.',
                       'Please wait a moment at the front desk.', 'o-kudasai')
    DOUZO_AGARU = L('{please}{oagarikudasai}、{oshibori}と{tea}です',
                    'Silakan masuk ke dalam; ini handuk hangat dan tehnya.',
                    'Please come inside; here is a warm towel and tea.', 'o-kudasai')
    ONSEN_HAIRU = L('{yukata}で{onsen-n4}に{ohairikudasai}',
                    'Silakan masuk ke pemandian air panas dengan mengenakan yukata.',
                    'Please enter the hot spring wearing a yukata.', 'o-kudasai')
    SHACHOU_KAERU = L('{shachou}は{tomorrow}{okaerininarimasu}',
                      'Pak Direktur akan pulang besok (hormat).',
                      'The company president will return home tomorrow (honorific).', 'o-ni-narimasu')
    SENSEI_YOMU = L('{teacher}は{ryokan}の{annai}を{oyomininarimasu}',
                    'Guru membaca panduan penginapan (hormat).',
                    'The teacher reads the ryokan guide (honorific).', 'o-ni-narimasu')

    # --- Langkah 3: pemetaan 3 tingkat (biasa → sopan → hormat) & layanan ryokan ---
    ZABUTON_SUWARU = L('{zabuton}に{osuwarikudasai}、{kibidango}を{meshiagarimasuka}',
                       'Silakan duduk di bantal tatami; apakah Anda berkenan mencicipi kibidango?',
                       'Please sit on the floor cushion; would you like some kibidango?', 'o-kudasai')
    CHOKK_YASUMU = L('{yuushoku}のあと、{room}で{oyasumininarimasu}',
                     'Setelah makan malam, beliau beristirahat di kamar (hormat).',
                     'After dinner, they rest in the room (honorific).', 'o-ni-narimasu')
    CHECKIN_KASHIKO = L('{kashikomarimashita}、{chekkuin}の{annai}を{gorankudasai}',
                        'Baik, segera dilaksanakan; silakan lihat panduan check-in.',
                        'Certainly; please take a look at the check-in guide.', 'o-kudasai')
    CHECKOUT_KAERU = L('{choushoku}のあと、{okyakusama}は{chekkuauto}して{okaerininarimasu}',
                       'Setelah sarapan, tamu melakukan check-out lalu pulang (hormat).',
                       'After breakfast, the guest checks out and heads home (honorific).', 'o-ni-narimasu')
    SENSEI_KAKU = L('{teacher}は{name}を{okakininarimashita}',
                    'Guru telah menuliskan namanya (hormat).',
                    'The teacher wrote their name (honorific).', 'o-ni-narimasu')
    TENIN_ANNAI = L('{tenin}は{kochira}へ{okyakusama}を{annai}します',
                    'Pegawai memandu tamu ke sebelah sini.',
                    'The staff guides the guest this way.', 'sonkeigo-tokushu')

    groups = {
        'guest': ['okyakusama', 'seki-seat', 'suwaru-v', 'sama-suffix', 'youkoso'],
        'honorifics': ['irassharu-v', 'meshiagaru-v', 'ossharu-v', 'goranninaru-v', 'oagarikudasai'],
        'ryokan-a': ['oshibori', 'zabuton', 'furonto', 'annai', 'kochira'],
        'ryokan-b': ['chekkuin', 'chekkuauto', 'onsen-n4', 'yukata', 'choushoku', 'yuushoku'],
        'staff': ['shachou', 'tenin', 'shoushou', 'kashikomarimashita'],
        'forms-a': ['irasshaimasu', 'irasshaimashita', 'meshiagarimasu', 'meshiagarimasuka', 'osshaimashita', 'goranninarimashita'],
        'forms-b': ['osuwarikudasai', 'omachikudasai', 'ohairikudasai', 'gorankudasai', 'oyomininarimasu', 'okaerininarimasu', 'okakininarimashita', 'oyasumininarimasu'],
    }

    steps = [
        step(
            'one',
            'Menyambut tamu',
            'Welcoming guests',
            [
                {'words': [*groups['guest'], *groups['honorifics'], *groups['forms-a'], 'shachou', 'tenin', 'annai', 'kochira']},
                p.pattern(
                    'sonkeigo-tokushu',
                    'Pakai kata kerja hormat khusus untuk tindakan tamu, guru, atau pimpinan: いらっしゃいます (ada/datang/pergi), めしあがります (makan/minum), おっしゃいます (berkata), ごらんになります (melihat).',
                    'Use special honorific verbs for guests, teachers, or superiors: いらっしゃいます (be/come/go), めしあがります (eat/drink), おっしゃいます (say), ごらんになります (see).',
                    SENSEI_OKAYAMA,
                    OKYAKU_TEA,
                ),
                {'carrier': '客'},
                {'carrier': '席'},
                {'carrier': '待'},
                {'carrier': '様'},
            ],
            [
                understand('s1-listen-sensei', 'listen', [SENSEI_OKAYAMA], [OKYAKU_TEA], [SHACHOU_IRASSHAI]),
                understand('s1-read-ossharu', 'read', [SENSEI_OSSHARU], [OKYAKU_GORAN], [YOKOSO_OKAYAMA]),
                p.carrier_q('s1-carrier-okyaku', 'okyakusama', ['okyakusama', 'shachou', 'tenin']),
                p.carrier_q('s1-carrier-seki', 'seki-seat', ['seki-seat', 'annai', 'kochira']),
                p.carrier_q('s1-carrier-matsu', 'wait-v', ['wait-v', 'suwaru-v', 'irassharu-v']),
                p.write(
                    's1-write-sensei',
                    'sonkeigo-tokushu',
                    '{teacher}は{tomorrow}{okayama}へ{irasshaimasu}',
                    'Katakan dengan bahasa hormat: guru akan datang ke Okayama besok.',
                    'Say respectfully: the teacher is coming to Okayama tomorrow.',
                ),
                p.write(
                    's1-write-tea',
                    'sonkeigo-tokushu',
                    '{okyakusama}、{tea}を{meshiagarimasuka}',
                    'Tawarkan dengan hormat: tamu yang terhormat, apakah Anda berkenan minum teh?',
                    'Offer respectfully: dear guest, would you like some tea?',
                ),
                match('s1-match-guest', groups['guest']),
                match('s1-match-honorifics', groups['honorifics']),
            ],
        ),
        step(
            'two',
            'Silakan duduk & menunggu',
            'Please sit and wait',
            [
                {'words': [*groups['ryokan-a'], *groups['ryokan-b'], 'shoushou', 'kashikomarimashita', *groups['forms-b']]},
                p.pattern(
                    'o-kudasai',
                    'Persilakan tamu dengan sangat sopan memakai お + pangkal ます + ください: おすわりください (silakan duduk), おまちください (mohon tunggu).',
                    'Invite guests politely with お + masu-stem + ください: おすわりください (please sit), おまちください (please wait).',
                    DOUZO_SUWARU,
                    SHOUSHOU_MATSU,
                ),
                p.pattern(
                    'o-ni-narimasu',
                    'Untuk kata kerja lain, bentuk hormat teratur memakai お + pangkal ます + になります: おかえりになります (beliau pulang), およみになります (beliau membaca).',
                    'For other verbs, form the regular honorific with お + masu-stem + になります: おかえりになります (they go home), およみになります (they read).',
                    SHACHOU_KAERU,
                    SENSEI_YOMU,
                ),
                {'carrier': '座'},
                {'carrier': '茶'},
            ],
            [
                understand('s2-listen-suwaru', 'listen', [DOUZO_SUWARU], [SHOUSHOU_MATSU], [DOUZO_AGARU]),
                understand('s2-read-kaeru', 'read', [SHACHOU_KAERU], [SENSEI_YOMU], [ONSEN_HAIRU]),
                p.carrier_q('s2-carrier-suwaru', 'suwaru-v', ['suwaru-v', 'wait-v', 'meshiagaru-v']),
                p.carrier_q('s2-carrier-tea', 'tea', ['tea', 'oshibori', 'kibidango']),
                p.write(
                    's2-write-suwaru',
                    'o-kudasai',
                    '{please}、{kochira}の{seki-seat}に{osuwarikudasai}',
                    'Persilakan tamu: silakan duduk di tempat duduk sebelah sini.',
                    'Invite the guest: please have a seat over here.',
                ),
                p.write(
                    's2-write-matsu',
                    'o-kudasai',
                    '{furonto}で{shoushou}{omachikudasai}',
                    'Katakan dengan hormat: mohon tunggu sebentar di meja resepsionis.',
                    'Say politely: please wait a moment at the front desk.',
                ),
                p.write(
                    's2-write-kaeru',
                    'o-ni-narimasu',
                    '{shachou}は{tomorrow}{okaerininarimasu}',
                    'Sampaikan dengan hormat: Pak Direktur akan pulang besok.',
                    'Say respectfully: the company president will return home tomorrow.',
                ),
                match('s2-match-ryokan-a', groups['ryokan-a']),
                match('s2-match-ryokan-b', groups['ryokan-b']),
            ],
        ),
        step(
            'three',
            'Biasa, sopan & hormat',
            'Plain, polite & honorific',
            [],
            [
                understand('s3-listen-zabuton', 'listen', [ZABUTON_SUWARU], [CHECKIN_KASHIKO], [CHOKK_YASUMU]),
                understand('s3-read-checkout', 'read', [CHECKOUT_KAERU], [SENSEI_KAKU], [TENIN_ANNAI]),
                p.write(
                    's3-write-yomu',
                    'o-ni-narimasu',
                    '{teacher}は{ryokan}の{annai}を{oyomininarimasu}',
                    'Katakan dengan hormat: guru membaca panduan penginapan.',
                    'Say respectfully: the teacher reads the ryokan guide.',
                ),
                p.write(
                    's3-write-agaru',
                    'o-kudasai',
                    '{please}{oagarikudasai}、{oshibori}と{tea}です',
                    'Sambut tamu: silakan masuk ke dalam; ini handuk hangat dan tehnya.',
                    'Welcome the guest: please come inside; here is a warm towel and tea.',
                ),
                match('s3-match-staff', groups['staff']),
                match('s3-match-forms-a', groups['forms-a']),
                match('s3-match-forms-b', groups['forms-b']),
            ],
        ),
        step(
            'four',
            'Di resepsionis penginapan',
            'At an Okayama ryokan',
            [],
            [
                understand('s4-listen-ryokan1', 'listen', [YOKOSO_OKAYAMA, DOUZO_SUWARU], [SHOUSHOU_MATSU, ZABUTON_SUWARU], [OKYAKU_TEA, CHECKIN_KASHIKO]),
                understand('s4-read-ryokan2', 'read', [SHACHOU_IRASSHAI, CHECKOUT_KAERU], [SENSEI_OSSHARU, CHOKK_YASUMU], [OKYAKU_GORAN, ONSEN_HAIRU]),
                p.write(
                    's4-write-kashiko',
                    'o-kudasai',
                    '{kashikomarimashita}、{chekkuin}の{annai}を{gorankudasai}',
                    'Jawab tamu: baik, segera dilaksanakan; silakan lihat panduan check-in.',
                    'Reply to the guest: certainly; please take a look at the check-in guide.',
                ),
                p.write(
                    's4-write-goran',
                    'sonkeigo-tokushu',
                    '{okyakusama}は{korakuen}を{goranninarimashita}',
                    'Ceritakan dengan hormat: tamu telah melihat Taman Korakuen.',
                    'Say respectfully: the guest saw Korakuen Garden.',
                ),
            ],
        ),
        step(
            'palm',
            'Tantangan Penginapan Okayama',
            'Okayama Ryokan challenge',
            [],
            [
                p.write(
                    'palm-sonkeigo',
                    'sonkeigo-tokushu',
                    '{teacher}は{tomorrow}{okayama}へ{irasshaimasu}',
                    'Katakan dengan bahasa hormat: guru akan datang ke Okayama besok.',
                    'Say respectfully: the teacher is coming to Okayama tomorrow.',
                ),
                p.write(
                    'palm-okudasai',
                    'o-kudasai',
                    '{please}、{kochira}の{seki-seat}に{osuwarikudasai}',
                    'Persilakan tamu: silakan duduk di tempat duduk sebelah sini.',
                    'Invite the guest: please have a seat over here.',
                ),
                p.write(
                    'palm-oninaru',
                    'o-ni-narimasu',
                    '{shachou}は{tomorrow}{okaerininarimasu}',
                    'Sampaikan dengan hormat: Pak Direktur akan pulang besok.',
                    'Say respectfully: the company president will return home tomorrow.',
                ),
                understand('palm-listen', 'listen', [OKYAKU_TEA, SHOUSHOU_MATSU], [SENSEI_OSSHARU, DOUZO_AGARU], [ZABUTON_SUWARU, SENSEI_YOMU]),
            ],
        ),
        step(
            'review',
            'Ingat lagi',
            'Recall it',
            [],
            [
                p.write(
                    'rev-sonkeigo',
                    'sonkeigo-tokushu',
                    '{okyakusama}、{tea}を{meshiagarimasuka}',
                    'Tawarkan dengan hormat: tamu yang terhormat, apakah Anda berkenan minum teh?',
                    'Offer respectfully: dear guest, would you like some tea?',
                ),
                p.write(
                    'rev-okudasai',
                    'o-kudasai',
                    '{furonto}で{shoushou}{omachikudasai}',
                    'Katakan dengan hormat: mohon tunggu sebentar di meja resepsionis.',
                    'Say politely: please wait a moment at the front desk.',
                ),
                p.write(
                    'rev-oninaru',
                    'o-ni-narimasu',
                    '{teacher}は{ryokan}の{annai}を{oyomininarimasu}',
                    'Katakan dengan hormat: guru membaca panduan penginapan.',
                    'Say respectfully: the teacher reads the ryokan guide.',
                ),
                understand('rev-listen', 'listen', [SENSEI_OKAYAMA, CHECKOUT_KAERU], [SHACHOU_IRASSHAI, SENSEI_KAKU], [YOKOSO_OKAYAMA, ONSEN_HAIRU]),
                *(match(f'rev-match-{name}', keys) for name, keys in groups.items()),
            ],
        ),
    ]
    return p.build(steps)


def build_paw50():
    """Bangun Paw 50 (Kota 3 Okayama · Tahap 7) secara bersih."""
    return _build()
