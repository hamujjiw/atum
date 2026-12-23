from jftbuku import Bab, Hari, Kata, Teks, Ungkapan, soal

BAB = Bab(
    16, 'Cuaca, berita, dan darurat', 'Weather, news, and emergencies', 'Sehari-hari: ramalan cuaca, gempa, dan minta tolong',
    cando=[95, 126, 127, 128, 166, 256, 289, 292, 293, 305],
    bisa=['mengerti ramalan cuaca dan berita pendek', 'mengikuti pengumuman waktu gempa', 'menelepon ambulans dan minta tolong'],
    paw=[62, 63, 88, 89],
    hari=[
        Hari('Ramalan cuaca', [
            Kata('{降水確率|こうすいかくりつ}', 'peluang hujan', 'chance of rain', '{明日|あした}の {降水確率|こうすいかくりつ}は {高|たか}いです。', 'Peluang hujan besok tinggi.', 'The chance of rain tomorrow is high.'),
            Kata('{最高気温|さいこうきおん}', 'suhu tertinggi', 'highest temperature', '{最高気温|さいこうきおん}は {三十五度|さんじゅうごど}です。', 'Suhu tertingginya 35 derajat.', 'The high will be 35 degrees.'),
            Kata('{流行|はや}る', 'sedang musim, ngetren', 'to be going around', '{冬|ふゆ}は かぜが {流行|はや}ります。', 'Musim dingin banyak yang kena flu.', 'Colds go around in winter.'),
        ], [
            ('【{降水確率|こうすいかくりつ}】が {高|たか}いなので、かさを {持|も}ちます。', 'Peluang hujannya tinggi, jadi saya bawa payung.'),
            ('{今日|きょう}の 【{最高気温|さいこうきおん}】は {五度|ごど}で、とても {寒|さむ}いです。', 'Suhu tertinggi hari ini 5 derajat, dingin sekali.'),
        ]),
        Hari('Gempa', [
            Kata('{避難|ひなん}', 'mengungsi', 'evacuation', '{学校|がっこう}に {避難|ひなん}して ください。', 'Tolong mengungsi ke sekolah.', 'Please evacuate to the school.'),
            Kata('{津波|つなみ}', 'tsunami', 'tsunami', '{津波|つなみ}が {来|き}ます。{高|たか}い {所|ところ}へ！', 'Tsunami datang. Ke tempat tinggi!', 'A tsunami is coming. Go to high ground!'),
            Kata('{震度|しんど}', 'skala guncangan', 'seismic intensity', '{震度|しんど} {五|ご}の {地震|じしん}が ありました。', 'Ada gempa dengan skala guncangan 5.', 'There was an earthquake of intensity 5.'),
        ], [
            ('{海|うみ}の {近|ちか}くに いる {人|ひと}は、【{津波|つなみ}】に {注意|ちゅうい}して ください。', 'Yang ada di dekat laut, hati-hati tsunami.'),
            ('{火事|かじ}の {時|とき}は、{外|そと}に 【{避難|ひなん}】します。', 'Waktu kebakaran, kita mengungsi ke luar.'),
        ]),
        Hari('Telepon darurat', [
            Kata('{救急車|きゅうきゅうしゃ}', 'ambulans', 'ambulance', '{救急車|きゅうきゅうしゃ}を {呼|よ}んで ください！', 'Tolong panggil ambulans!', 'Please call an ambulance!'),
            Kata('{警察|けいさつ}', 'polisi', 'police', 'さいふを {盗|ぬす}まれて、{警察|けいさつ}に {行|い}きました。', 'Dompet saya dicuri, jadi saya ke polisi.', 'My wallet was stolen, so I went to the police.'),
            Kata('{消防車|しょうぼうしゃ}', 'mobil pemadam', 'fire engine', '{赤|あか}い {消防車|しょうぼうしゃ}が {来|き}ました。', 'Mobil pemadam yang merah datang.', 'A red fire engine came.'),
        ], [
            ('{火事|かじ}です！【{消防車|しょうぼうしゃ}】を {呼|よ}んで ください。', 'Kebakaran! Tolong panggil pemadam.'),
            ('{人|ひと}が {倒|たお}れたので、【{救急車|きゅうきゅうしゃ}】を {呼|よ}びました。', 'Ada orang pingsan, jadi saya panggil ambulans.'),
        ]),
        Hari('Bersiap', [
            Kata('{防災|ぼうさい}', 'siaga bencana', 'disaster preparedness', '{九月|くがつ}に {防災|ぼうさい}の {訓練|くんれん}が あります。', 'Bulan September ada latihan siaga bencana.', 'There is a disaster drill in September.'),
            Kata('{非常食|ひじょうしょく}', 'makanan darurat', 'emergency food', '{非常食|ひじょうしょく}を {三日分|みっかぶん} {買|か}って おきます。', 'Saya siapkan makanan darurat untuk tiga hari.', 'I keep three days of emergency food.'),
            Kata('{放送|ほうそう}', 'siaran, pengumuman', 'broadcast', '{町|まち}の {放送|ほうそう}を よく {聞|き}いて ください。', 'Dengarkan baik-baik pengumuman kota.', 'Please listen carefully to the town broadcast.'),
        ], [
            ('かばんに 【{非常食|ひじょうしょく}】と {水|みず}を {入|い}れて おきます。', 'Saya masukkan makanan darurat dan air ke tas.'),
            ('{駅|えき}の 【{放送|ほうそう}】が よく {聞|き}こえませんでした。', 'Pengumuman stasiunnya kurang terdengar.'),
        ]),
    ],
    ungkapan=[
        Ungkapan('{助|たす}けて ください！', 'Tolong!', 'Help!', 'Teriakkan kalau kamu dalam bahaya.'),
        Ungkapan('{救急車|きゅうきゅうしゃ}を {呼|よ}んで ください。', 'Tolong panggil ambulans.', 'Please call an ambulance.', 'Nomor ambulans dan pemadam di Jepang 119, polisi 110.'),
        Ungkapan('{場所|ばしょ}は {駅|えき}の {前|まえ}です。', 'Tempatnya di depan stasiun.', 'It is in front of the station.', 'Di telepon, sebut tempatnya dengan patokan.'),
        Ungkapan('けがは ありませんか。', 'Tidak ada yang luka?', 'Are you hurt?', 'Menanyakan orang lain sesudah kejadian.'),
    ],
    dialog={
        'judul': 'Sesudah gempa', 'konteks': 'Ace dan Miko di kantor waktu gempa terjadi.',
        'baris': [
            ('ace', 'わあ、{大|おお}きい {地震|じしん}でしたね。', 'Wah, gempanya besar.', 'Wow, that was a big earthquake.'),
            ('miko', '{震度|しんど} {五|ご}だそうです。けがは ありませんか。', 'Katanya skala 5. Tidak luka?', 'They say it was intensity 5. Are you hurt?'),
            ('ace', 'だいじょうぶです。{外|そと}に {避難|ひなん}しますか。', 'Tidak apa-apa. Kita keluar?', 'I\'m fine. Shall we evacuate?'),
            ('miko', 'はい。エレベーターは {使|つか}わないで、{非常口|ひじょうぐち}から {出|で}ましょう。', 'Iya. Jangan pakai lift, keluar lewat pintu darurat.', 'Yes. Don\'t use the lift. Let\'s go out by the emergency exit.'),
            ('ace', '{放送|ほうそう}が {聞|き}こえます。{津波|つなみ}は {来|こ}ないそうです。', 'Ada pengumuman. Katanya tidak ada tsunami.', 'I can hear the broadcast. They say there will be no tsunami.'),
            ('miko', 'よかった。{家族|かぞく}に {電話|でんわ}しましょう。', 'Syukurlah. Ayo telepon keluarga.', 'Good. Let\'s call our families.'),
        ],
        'tanya': [
            ('Ace terluka waktu gempa.', False, 'だいじょうぶです: tidak apa-apa.'),
            ('Mereka keluar naik lift.', False, 'Lewat {非常口|ひじょうぐち}, pintu darurat.'),
            ('Tidak ada tsunami.', True, '{津波|つなみ}は {来|こ}ないそうです.'),
        ],
    },
    teks=[
        Teks('formulir', 'Ramalan cuaca di koran.', '{明日|あした}の {天気|てんき}', [
            ('{町|まち}', '{天気|てんき}', '{最高気温|さいこうきおん}'),
            ('{東京|とうきょう}', '{晴|は}れ', '{三十度|さんじゅうど}'),
            ('{大阪|おおさか}', '{雨|あめ}', '{二十六度|にじゅうろくど}'),
            ('{広島|ひろしま}', 'くもり', '{二十八度|にじゅうはちど}'),
            '{大阪|おおさか}は {風|かぜ}も {強|つよ}いでしょう。かぜが {流行|はや}って いるので、マスクを つけましょう。',
        ], [('Kota mana yang perlu bawa payung?', 'Osaka ({大阪|おおさか})'), ('Yang paling panas kota mana?', 'Tokyo, 30 derajat ({東京|とうきょう})')],
            '～でしょう di ramalan cuaca artinya diperkirakan.'),
        Teks('papan', 'Papan di taman dekat rumah.', '{避難|ひなん}{場所|ばしょ}', [
            '{震度|しんど} {五|ご}より {大|おお}きい {地震|じしん}の {時|とき}は、この {公園|こうえん}に {来|き}て ください。', '{津波|つなみ}の {時|とき}は、{学校|がっこう}の {三階|さんがい}へ。', '{防災|ぼうさい}の ために、{水|みず}と {非常食|ひじょうしょく}が あります。',
        ], [('Waktu gempa, pergi ke mana?', 'Ke taman ini (この {公園|こうえん})'), ('Kalau tsunami?', 'Ke lantai 3 sekolah ({学校|がっこう}の {三階|さんがい})')]),
    ],
    giliran=('Kamu melihat orang jatuh di tangga stasiun. Tulis apa yang kamu katakan lewat telepon 119.', '{救急車|きゅうきゅうしゃ}を お{願|ねが}いします。{人|ひと}が {階段|かいだん}で {転|ころ}びました。{場所|ばしょ}は {駅|えき}の {北口|きたぐち}です。', 'Tolong ambulans. Ada orang jatuh di tangga. Tempatnya di pintu utara stasiun.'),
    soal=[
        soal('konteks', ['けいさつ', 'はいしゃ', 'うりば'], ['けいさつ'], 'Dompet dicuri, lapornya ke けいさつ (polisi).', text='さいふを ぬすまれたので、（　）に 電話しました。'),
        soal('baca', ['つよい', 'よわい', 'さむい'], ['つよい'], '強い dibaca つよい (kencang, kuat).', text='今日は 風が 強いですね。', mark='強い'),
        soal('kanjiPas', ['高い', '近い', '安い'], ['たかい'], 'Waktu つなみ, lari ke 高い 所 (tempat tinggi).', text='つなみの 時は、（　）所へ 行って ください。'),
        soal('pilih', ['そうです', 'たいです', 'ましょう', 'ません'], ['ふる'], '～そうです sesudah bentuk biasa artinya katanya.', ask='Ace mendengar ramalan cuaca. Pilih yang masuk ke kurung.', passage='エース：ニュースを 聞きました。\n　　　　あしたは 雨が ふる（　）。\nミコ：じゃあ、かさが いりますね。'),
        soal('pilih', ['出ろ', '出て', '出た', '出る'], ['にげろ'], 'Dalam keadaan darurat dipakai bentuk perintah: 出ろ.', ask='Kebakaran di gedung. Orang di luar berteriak. Pilih yang masuk ke kurung.', passage='「火事だ！早く 外に（　）！」'),
        soal('ungkapan', ['けがは ありませんか', 'おきゃくさまですか', 'おかわりは いかがですか'], ['けが'], 'Sesudah jatuh, yang ditanya けがは ありませんか.', ask='Mochi terpeleset di depan Miko.', passage='ミコ：だいじょうぶですか。（　）。\nモチ：はい、だいじょうぶです。'),
        soal('obrolan', ['Payung', 'Topi', 'Jaket'], ['こうすいかくりつ'], 'こうすいかくりつが たかい, jadi かさを.', ask='Ace mau keluar rumah. Miko menyuruh membawa apa?', audio=[('ace', 'いってきます。きょうは あついですね。'), ('miko', 'ごごの こうすいかくりつが たかいですよ。かさを もって いって ください。'), ('ace', 'あ、そうですね。ありがとう。')]),
        soal('layanan', ['Ada orang jatuh', 'Ada kebakaran', 'Ada pencuri'], ['かじ'], 'かじです dan しょうぼうしゃ: kebakaran.', ask='Ace menelepon nomor darurat. Apa yang terjadi?', audio=[('guide', 'どう しましたか。'), ('ace', 'かじです。しょうぼうしゃを おねがいします。'), ('guide', 'ばしょは どこですか。'), ('ace', 'えきの まえの ラーメンやです。'), ('guide', 'わかりました。けいさつも すぐ いきます。')]),
        soal('pengumuman', ['Ke sekolah', 'Ke stasiun', 'Ke pantai'], ['ひなん'], 'がっこうに ひなんして ください: mengungsi ke sekolah.', ask='Kamu dengar pengumuman kota. Harus pergi ke mana?', audio=[('guide', 'まちの ほうそうです。つよい たいふうが きて います。'), ('guide', 'がっこうに ひなんして ください。'), ('guide', 'うみには ちかづかないで ください。')]),
        soal('pesan', ['家に いる', '早く 来る', '電車で 来る'], ['たいふう'], '家に いて ください: diminta di rumah saja.', ask='Ada pesan dari kepala toko. Besok Ace harus apa?', passage='あしたは 強い たいふうが 来ます。\n電車も うんきゅうです。\n店は 休みです。\n家に いて ください。'),
        soal('info', ['水', 'お茶', 'お金'], ['ぼうさい'], '水は 一人 三本: yang disiapkan air.', ask='Kamu baca kertas siaga bencana. Tiap orang perlu 3 botol apa?', passage='ぼうさいの じゅんび\nひじょうしょく　三日\n水　　　　　　　一人 三本'),
        soal('info', ['二十八', '三十', '三十三'], ['さいこうきおん'], 'さいこうきおん 三十三: suhu tertingginya 33 derajat.', ask='Kamu lihat ramalan cuaca. Paling panas berapa derajat?', passage='あしたの 天気　はれ\nさいこうきおん　三十三\n今日より 三つ 高いです。\nなつの かぜが はやって います。'),
    ],
    kucing='miko',
)
