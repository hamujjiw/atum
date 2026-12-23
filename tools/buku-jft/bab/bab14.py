from jftbuku import Bab, Hari, Kata, Teks, Ungkapan, soal

BAB = Bab(
    14, 'Teman dan janji', 'Friends and plans', 'Sehari-hari: janjian, pesta kecil, dan ucapan',
    cando=[129, 131, 133, 152, 153, 161, 162, 169, 173, 249, 251],
    bisa=['membuat dan mengubah janji', 'memberi ucapan di acara teman', 'membaca dan membalas undangan'],
    paw=[20, 36, 46, 55],
    hari=[
        Hari('Janjian', [
            Kata('{待|ま}ち{合|あ}わせ', 'janji ketemu', 'meeting up', '{待|ま}ち{合|あ}わせは {駅|えき}の {前|まえ}です。', 'Janji ketemunya di depan stasiun.', 'We are meeting in front of the station.'),
            Kata('{集合|しゅうごう}', 'berkumpul', 'gathering', '{九時|くじ}に {集合|しゅうごう}して ください。', 'Kumpul pukul 9, ya.', 'Please gather at 9.'),
            Kata('{途中|とちゅう}', 'di tengah jalan', 'on the way', '{途中|とちゅう}で {飲|の}み{物|もの}を {買|か}いました。', 'Di tengah jalan saya beli minuman.', 'I bought a drink on the way.'),
        ], [
            ('{友達|ともだち}と 【{待|ま}ち{合|あ}わせ】を して います。', 'Saya ada janji ketemu teman.'),
            ('{来|く}る 【{途中|とちゅう}】で {雨|あめ}に {降|ふ}られました。', 'Di jalan ke sini saya kehujanan.'),
        ]),
        Hari('Pesta kecil', [
            Kata('{歓迎会|かんげいかい}', 'pesta penyambutan', 'welcome party', '{新|あたら}しい スタッフの {歓迎会|かんげいかい}を します。', 'Kami adakan pesta penyambutan staf baru.', 'We are having a welcome party for the new staff.'),
            Kata('{送別会|そうべつかい}', 'pesta perpisahan', 'farewell party', '{先輩|せんぱい}の {送別会|そうべつかい}は {金曜日|きんようび}です。', 'Pesta perpisahan senior hari Jumat.', 'The farewell party for my senior is on Friday.'),
            Kata('{乾杯|かんぱい}', 'bersulang', 'cheers', 'お{茶|ちゃ}で {乾杯|かんぱい}しましょう。', 'Ayo bersulang pakai teh.', 'Let\'s toast with tea.'),
        ], [
            ('モチさんが {国|くに}へ {帰|かえ}るので、【{送別会|そうべつかい}】を します。', 'Mochi mau pulang ke negaranya, jadi kami adakan pesta perpisahan.'),
            ('みんなで コップを {持|も}って、【{乾杯|かんぱい}】！', 'Semua pegang gelas, bersulang!'),
        ]),
        Hari('Ucapan dan hadiah', [
            Kata('おめでとう', 'selamat', 'congratulations', '{誕生日|たんじょうび} おめでとう。', 'Selamat ulang tahun.', 'Happy birthday.'),
            Kata('お{祝|いわ}い', 'perayaan, hadiah', 'celebration, gift', 'けっこんの お{祝|いわ}いを {選|えら}びます。', 'Saya pilih hadiah pernikahan.', 'I choose a wedding gift.'),
            Kata('{似合|にあ}う', 'cocok dipakai', 'to suit', 'その {服|ふく}、よく {似合|にあ}いますね。', 'Baju itu cocok sekali buat kamu.', 'Those clothes really suit you.'),
        ], [
            ('{合格|ごうかく}しましたか。【おめでとう】ございます。', 'Lulus, ya? Selamat.'),
            ('{友達|ともだち}の {誕生日|たんじょうび}の 【お{祝|いわ}い】に、{花|はな}を あげました。', 'Untuk ulang tahun teman, saya beri bunga.'),
        ]),
        Hari('Teman lama dan kartu', [
            Kata('{久|ひさ}しぶり', 'lama tidak bertemu', 'long time no see', '{久|ひさ}しぶりですね。お{元気|げんき}でしたか。', 'Lama tidak bertemu. Apa kabar?', 'Long time no see. How have you been?'),
            Kata('{大切|たいせつ}', 'berharga', 'precious', 'これは {大切|たいせつ}な {写真|しゃしん}です。', 'Ini foto yang berharga.', 'This is a precious photo.'),
            Kata('{年賀状|ねんがじょう}', 'kartu tahun baru', 'New Year\'s card', '{友達|ともだち}に {年賀状|ねんがじょう}を {書|か}きます。', 'Saya tulis kartu tahun baru untuk teman.', 'I write a New Year\'s card to my friend.'),
        ], [
            ('{一月|いちがつ}に 【{年賀状|ねんがじょう}】が {五枚|ごまい} {届|とど}きました。', 'Bulan Januari datang lima kartu tahun baru.'),
            ('{国|くに}の {友達|ともだち}に {会|あ}うのは 【{久|ひさ}しぶり】です。', 'Sudah lama saya tidak bertemu teman dari negara asal.'),
        ]),
    ],
    ungkapan=[
        Ungkapan('{土曜日|どようび}、{時間|じかん}が ありますか。', 'Sabtu ada waktu?', 'Do you have time on Saturday?', 'Tanya dulu waktunya, baru mengajak.'),
        Ungkapan('{遅|おそ}く なって、ごめんなさい。', 'Maaf, aku telat.', 'Sorry I\'m late.', 'Ke teman. Ke atasan pakai {申|もう}し{訳|わけ} ありません.'),
        Ungkapan('{今日|きょう}は {楽|たの}しかったです。', 'Hari ini menyenangkan.', 'I had a good time today.', 'Waktu berpisah sesudah jalan bersama.'),
        Ungkapan('{残念|ざんねん}ですが、{行|い}けません。', 'Sayangnya aku tidak bisa datang.', 'I\'m sorry, but I can\'t go.', 'Menolak ajakan. Biasanya disusul alasan.'),
    ],
    dialog={
        'judul': 'Pesta penyambutan', 'konteks': 'Miko mengajak Mochi menyiapkan pesta untuk Ace.',
        'baris': [
            ('miko', 'モチさん、{金曜日|きんようび}の {夜|よる}、{時間|じかん}が ありますか。', 'Mochi, Jumat malam ada waktu?', 'Mochi, do you have time on Friday night?'),
            ('mochi', 'はい、ありますよ。どうしてですか。', 'Ada. Kenapa?', 'Yes, I do. Why?'),
            ('miko', 'エースさんの {歓迎会|かんげいかい}を しませんか。', 'Kita adakan pesta penyambutan buat Ace, yuk.', 'Shall we have a welcome party for Ace?'),
            ('mochi', 'いいですね。{待|ま}ち{合|あ}わせは どこですか。', 'Boleh. Ketemunya di mana?', 'Good idea. Where shall we meet?'),
            ('miko', '{駅|えき}の {北口|きたぐち}に {六時|ろくじ}です。{途中|とちゅう}で {花|はな}を {買|か}いましょう。', 'Di pintu utara stasiun pukul 6. Di jalan kita beli bunga.', 'At the north exit of the station at 6. Let\'s buy flowers on the way.'),
            ('mochi', 'じゃあ、{店|みせ}は {私|わたし}が {選|えら}びますね。{大切|たいせつ}な {日|ひ}ですから。', 'Kalau begitu, tempatnya aku yang pilih. Ini kan hari penting.', 'Then I will choose the restaurant. It is an important day.'),
        ],
        'tanya': [
            ('Pestanya untuk Mochi.', False, 'Untuk Ace (エースさんの {歓迎会|かんげいかい}).'),
            ('Mereka bertemu pukul 6 di stasiun.', True, '{駅|えき}の {北口|きたぐち}に {六時|ろくじ}.'),
            ('Miko yang memilih tempatnya.', False, 'Yang memilih Mochi.'),
        ],
    },
    teks=[
        Teks('pesan', 'Undangan dari Mochi.', '{誕生日|たんじょうび} の お{祝|いわ}い', [
            'エースさん、{久|ひさ}しぶりですね。', '{日曜日|にちようび}に うちで ミコさんの お{祝|いわ}いを します。', '{三時|さんじ}に {駅|えき}に {集合|しゅうごう}です。', 'プレゼントは いりません。', '{水曜日|すいようび}までに {返事|へんじ}を ください。',
        ], [('Kumpul di mana, pukul berapa?', 'Di stasiun pukul 3 ({三時|さんじ}に {駅|えき}に {集合|しゅうごう})'), ('Perlu bawa hadiah?', 'Tidak (プレゼントは いりません)')],
            'いりません dari {要|い}る, artinya tidak perlu.'),
        Teks('memo', 'Kartu tahun baru dari teman.', 'あけまして おめでとうございます', [
            '{去年|きょねん}は お{世話|せわ}に なりました。', '{四月|しがつ}から {大阪|おおさか}で {働|はたら}きます。', '{今年|ことし}も どうぞ よろしく。', 'アトム',
        ], [('Mulai kapan Atum bekerja di Osaka?', 'Mulai April ({四月|しがつ}から)'), ('Kartu ini dikirim di bulan apa?', 'Januari, karena ini kartu tahun baru ({年賀状|ねんがじょう})')]),
    ],
    giliran=('Balas undangan Mochi di atas: datang atau tidak, dan alasannya.', 'モチさん、ありがとうございます。{残念|ざんねん}ですが、{日曜日|にちようび}は {仕事|しごと}です。ミコさんに おめでとうと {伝|つた}えて ください。', 'Mochi, terima kasih. Sayangnya hari Minggu aku kerja. Tolong sampaikan selamat ke Miko.'),
    soal=[
        soal('konteks', ['かんぱい', 'かんそう', 'かんたん'], ['かんぱい'], 'Mengangkat gelas bersama sambil bilang かんぱい.', text='みなさん、コップを 持って ください。では、（　）！'),
        soal('baca', ['あいました', 'かいました', 'いいました'], ['あう'], '会いました dibaca あいました (bertemu).', text='駅で モチさんに 会いました。', mark='会いました'),
        soal('kanjiPas', ['元気', '電気', '天気'], ['げんき'], 'Menanyakan kabar memakai お元気ですか.', text='ねんがじょうを ありがとう。ひさしぶりですね。お（　）ですか。'),
        soal('pilih', ['くれました', 'あげました', 'やりました', 'しました'], ['くれる'], 'Orang lain memberi ke saya: くれました.', ask='Mochi bercerita soal hadiah. Pilih yang masuk ke kurung.', passage='モチ：ミコさんが わたしに\n　　　花を（　）。\nエース：よかったですね。'),
        soal('pilih', ['つもり', 'ところ', 'まま', 'はず'], ['あう'], '～つもりです artinya berniat.', ask='Ace bicara soal rencana. Pilih yang masuk ke kurung.', passage='ミコ：休みの 日は 何を しますか。\nエース：ともだちに 会う（　）です。\n　　　　もう 電話も しました。'),
        soal('ungkapan', ['おめでとう', 'ごめんなさい', 'おだいじに'], ['おめでとう'], 'Teman lulus ujian: おめでとう (selamat).', ask='Miko mendapat kabar baik dari Ace.', passage='エース：しけんに ごうかくしました。\nミコ：（　）。'),
        soal('obrolan', ['Pukul 4', 'Pukul 5', 'Pukul 6'], ['まちあわせ'], 'ごじに しましょう: jadinya pukul 5.', ask='Ace dan Miko membuat janji. Ketemu pukul berapa?', audio=[('ace', 'まちあわせは よじで いいですか。'), ('miko', 'よじは まだ しごとです。ごじに しましょう。'), ('ace', 'わかりました。えきの まえですね。')]),
        soal('layanan', ['Tiga orang', 'Lima orang', 'Tujuh orang'], ['そうべつかい'], 'ごにん + ふたり = しちにん.', ask='Mochi menelepon restoran soal pesta. Jadi berapa orang?', audio=[('mochi', 'きんようびに そうべつかいを する モチです。'), ('guide', 'はい、ごにんですね。'), ('mochi', 'すみません、ふたり ふえて、しちにんに なりました。')]),
        soal('pengumuman', ['Di depan bus', 'Di pintu keluar', 'Di lantai 2'], ['しゅうごう'], 'バスの まえに しゅうごう: kumpul di depan bus.', ask='Kamu ikut jalan-jalan bersama kantor. Kumpulnya di mana?', audio=[('guide', 'みなさん、これから じゆうじかんです。'), ('guide', 'さんじに バスの まえに しゅうごうして ください。'), ('guide', 'でぐちは にかいです。')]),
        soal('pesan', ['仕事が ある', '体が 悪い', 'お金が ない'], ['しごと'], '仕事に なりました: ada pekerjaan.', ask='Ada pesan dari Mochi. Kenapa dia tidak bisa datang?', passage='エースさん、ごめんなさい。\n日曜日は 仕事に なりました。\nざんねんですが、行けません。\nミコさんに おめでとうと 言って ください。'),
        soal('pesan', ['シャツ', 'カメラ', 'カップ'], ['にあう'], 'よく にあいます dipakai untuk baju: シャツ.', ask='Ada pesan dari Miko. Miko mendapat apa?', passage='モチさん、きのうは ありがとう。\nもらった 物を 着て みました。\nみんなが よく にあうと 言いました。\nたいせつに します。'),
        soal('info', ['金曜日', '土曜日', '日曜日'], ['かんげいかい'], 'かんげいかい 金曜日: pesta penyambutan hari Jumat.', ask='Kamu mau ikut pesta penyambutan. Hari apa?', passage='かんげいかい　金曜日　七時\nそうべつかい　土曜日　六時\n日曜日は 休みです。'),
    ],
    kucing='miko',
)
