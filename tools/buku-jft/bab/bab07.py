from jftbuku import Bab, Hari, Kata, Teks, Ungkapan, soal

BAB = Bab(
    7, 'Jalan dan gedung umum', 'Getting around town', 'Di luar: bertanya jalan, perpustakaan, dan gedung olahraga',
    cando=[22, 24, 27, 28, 64, 66, 68, 71],
    bisa=['bertanya dan mengikuti arah jalan', 'membaca jam buka gedung umum', 'meminjam dan mengembalikan barang'],
    paw=[10, 45, 58, 75],
    hari=[
        Hari('Di jalan', [
            Kata('{大通|おおどお}り', 'jalan besar', 'main street', '{大通|おおどお}りを まっすぐ {行|い}って ください。', 'Lurus saja di jalan besar.', 'Go straight along the main street.'),
            Kata('{目印|めじるし}', 'patokan', 'landmark', '{目印|めじるし}は {赤|あか}い ビルです。', 'Patokannya gedung merah.', 'The landmark is a red building.'),
            Kata('{歩道橋|ほどうきょう}', 'jembatan penyeberangan', 'footbridge', '{歩道橋|ほどうきょう}を {渡|わた}って、{左|ひだり}です。', 'Lewat jembatan penyeberangan, lalu di kiri.', 'Cross the footbridge and it is on the left.'),
        ], [
            ('{何|なに}か 【{目印|めじるし}】は ありますか。', 'Ada patokannya?'),
            ('{車|くるま}が {多|おお}いので、【{歩道橋|ほどうきょう}】を {渡|わた}りましょう。', 'Mobilnya banyak, ayo lewat jembatan penyeberangan.'),
        ]),
        Hari('Di dalam gedung', [
            Kata('{案内図|あんないず}', 'denah', 'floor map', '{案内図|あんないず}は {入口|いりぐち}に あります。', 'Denahnya ada di pintu masuk.', 'The floor map is at the entrance.'),
            Kata('{地下|ちか}', 'lantai bawah tanah', 'basement', '{食堂|しょくどう}は {地下|ちか} {一階|いっかい}です。', 'Kantinnya di lantai bawah tanah 1.', 'The cafeteria is on basement level 1.'),
            Kata('{駐輪場|ちゅうりんじょう}', 'parkir sepeda', 'bicycle parking', '{自転車|じてんしゃ}は {駐輪場|ちゅうりんじょう}に {止|と}めて ください。', 'Taruh sepeda di parkir sepeda.', 'Please park your bicycle in the bicycle parking.'),
        ], [
            ('トイレが わからない {時|とき}は 【{案内図|あんないず}】を {見|み}ます。', 'Kalau tidak tahu letak toilet, saya lihat denah.'),
            ('エレベーターで 【{地下|ちか}】に {下|お}ります。', 'Saya turun ke bawah tanah naik lift.'),
        ]),
        Hari('Jam buka', [
            Kata('{開館|かいかん}', 'gedung buka', 'opening', '{図書館|としょかん}は {九時|くじ}に {開館|かいかん}します。', 'Perpustakaan buka pukul 9.', 'The library opens at 9.'),
            Kata('{休館日|きゅうかんび}', 'hari tutup gedung', 'closed day', '{休館日|きゅうかんび}は {月曜日|げつようび}です。', 'Hari tutupnya Senin.', 'It is closed on Mondays.'),
            Kata('{利用|りよう}', 'pemakaian', 'use', 'プールを {利用|りよう}する {人|ひと}は、{受付|うけつけ}に {来|き}て ください。', 'Yang mau memakai kolam, silakan ke resepsionis.', 'If you want to use the pool, please come to reception.'),
        ], [
            ('{今日|きょう}は 【{休館日|きゅうかんび}】なので、{入|はい}れません。', 'Hari ini hari tutup, jadi tidak bisa masuk.'),
            ('この {部屋|へや}は だれでも 【{利用|りよう}】できます。', 'Ruangan ini bisa dipakai siapa saja.'),
        ]),
        Hari('Pinjam dan bayar', [
            Kata('{返却|へんきゃく}', 'pengembalian', 'return', '{本|ほん}の {返却|へんきゃく}は {二階|にかい}です。', 'Pengembalian buku di lantai dua.', 'Books are returned on the second floor.'),
            Kata('{期限|きげん}', 'batas waktu', 'deadline', '{返却|へんきゃく}の {期限|きげん}は {二週間|にしゅうかん}です。', 'Batas pengembaliannya dua minggu.', 'You must return it within two weeks.'),
            Kata('{有料|ゆうりょう}', 'berbayar', 'paid', 'ここの {駐輪場|ちゅうりんじょう}は {有料|ゆうりょう}です。', 'Parkir sepeda di sini berbayar.', 'The bicycle parking here is not free.'),
        ], [
            ('【{期限|きげん}】までに {本|ほん}を {返|かえ}さなければ なりません。', 'Bukunya harus dikembalikan sebelum batas waktu.'),
            ('{無料|むりょう}では なく、【{有料|ゆうりょう}】です。', 'Bukan gratis, tapi berbayar.'),
        ]),
    ],
    ungkapan=[
        Ungkapan('{図書館|としょかん}は どう {行|い}けば いいですか。', 'Kalau mau ke perpustakaan lewat mana?', 'How do I get to the library?', 'Cara umum bertanya jalan.'),
        Ungkapan('{二|ふた}つ{目|め}の {信号|しんごう}を {右|みぎ}に {曲|ま}がって ください。', 'Belok kanan di lampu merah kedua.', 'Turn right at the second traffic light.', '～つ{目|め} artinya yang ke sekian.'),
        Ungkapan('{歩|ある}いて {何分|なんぷん}ぐらいですか。', 'Jalan kaki kira-kira berapa menit?', 'About how many minutes on foot?', 'Untuk memutuskan jalan kaki atau naik bus.'),
        Ungkapan('{初|はじ}めて {利用|りよう}するんですが。', 'Saya baru pertama kali memakai ini.', 'This is my first time using this.', 'Diucapkan ke petugas supaya dijelaskan dari awal.'),
    ],
    dialog={
        'judul': 'Ke perpustakaan', 'konteks': 'Ace bertanya jalan ke Miko, lalu soal jam bukanya.',
        'baris': [
            ('ace', 'すみません、{図書館|としょかん}は どう {行|い}けば いいですか。', 'Maaf, ke perpustakaan lewat mana?', 'Excuse me, how do I get to the library?'),
            ('miko', 'この {大通|おおどお}りを まっすぐ {行|い}って、{歩道橋|ほどうきょう}を {渡|わた}って ください。', 'Lurus di jalan besar ini, lalu lewat jembatan penyeberangan.', 'Go straight along this main street and cross the footbridge.'),
            ('ace', '{目印|めじるし}は ありますか。', 'Ada patokannya?', 'Is there a landmark?'),
            ('miko', '{白|しろ}い ビルの {隣|となり}です。{自転車|じてんしゃ}は {地下|ちか}の {駐輪場|ちゅうりんじょう}に {止|と}めて くださいね。', 'Di sebelah gedung putih. Sepedanya taruh di parkir bawah tanah, ya.', 'It is next to a white building. Park your bicycle in the basement, please.'),
            ('ace', '{今日|きょう}は {開|あ}いて いますか。', 'Hari ini buka?', 'Is it open today?'),
            ('miko', 'ええ。{休館日|きゅうかんび}は {月曜日|げつようび}ですから、だいじょうぶです。', 'Iya. Tutupnya hari Senin, jadi tidak apa-apa.', 'Yes. It is closed on Mondays, so you are fine.'),
        ],
        'tanya': [
            ('Perpustakaan ada di sebelah gedung putih.', True, '{白|しろ}い ビルの {隣|となり}です.'),
            ('Sepeda ditaruh di depan gedung.', False, 'Tempatnya di {地下|ちか}, bawah tanah.'),
            ('Hari ini hari Senin.', False, 'Senin tutup, sedangkan hari ini buka.'),
        ],
    },
    teks=[
        Teks('papan', 'Papan di depan perpustakaan kota.', '{図書館|としょかん}の ご{案内|あんない}', [
            ('{開館|かいかん}', '{九時|くじ}から {七時|しちじ}まで'),
            ('{休館日|きゅうかんび}', '{毎週|まいしゅう} {月曜日|げつようび}'),
            ('{返却|へんきゃく}', '{二週間|にしゅうかん}まで'),
            ('コピー', '{有料|ゆうりょう}（{一枚|いちまい} {十円|じゅうえん}）'),
        ], [('Perpustakaan tutup pukul berapa?', 'Pukul 7 malam ({七時|しちじ}まで)'), ('Fotokopi 5 lembar bayar berapa?', '50 yen ({一枚|いちまい} {十円|じゅうえん})')],
            'Kata dengan {館|かん} dipakai untuk gedung: {開館|かいかん}, {休館日|きゅうかんび}, {図書館|としょかん}.'),
        Teks('pesan', 'Pesan dari perpustakaan.', '{件名|けんめい}：{本|ほん}の {返却|へんきゃく}', [
            'エースさま', '{今月|こんげつ} {五日|いつか}が {期限|きげん}の {本|ほん}が {一|ひと}つ あります。', '{早|はや}く お{返|かえ}しください。', '{閉|し}まって いる {時|とき}は、{入口|いりぐち}の {箱|はこ}に {入|い}れて ください。',
        ], [('Apa yang belum dilakukan Ace?', 'Mengembalikan satu buku ({返却|へんきゃく})'), ('Kalau gedungnya tutup, bukunya ditaruh di mana?', 'Di kotak depan pintu masuk ({入口|いりぐち}の {箱|はこ})')]),
    ],
    giliran=('Tulis petunjuk jalan dari stasiun ke rumah atau tempat kerjamu untuk seorang teman.', '{駅|えき}を {出|で}て、まっすぐ {行|い}って ください。{一|ひと}つ{目|め}の {信号|しんごう}を {左|ひだり}に {曲|ま}がります。', 'Keluar dari stasiun, lurus. Belok kiri di lampu merah pertama.'),
    soal=[
        soal('konteks', ['きげん', 'うんちん', 'ばんごう'], ['きげん'], 'Batas waktu mengembalikan buku itu きげん.', text='この 本の（　）は 金曜日です。早く かえして ください。'),
        soal('baca', ['みぎ', 'ひだり', 'みなみ'], ['みぎ'], '右 dibaca みぎ (kanan). Kiri itu 左（ひだり）.', text='二つ目の 道を 右に まがって ください。', mark='右'),
        soal('kanjiPas', ['休み', '終わり', '始まり'], ['やすみ'], 'きゅうかんび adalah hari tutup, jadi 休み (libur).', text='月曜日は きゅうかんびです。プールは（　）です。'),
        soal('pilih', ['行けば', '行くと', '行って', '行くなら'], ['いけば'], 'どう 行けば いいですか adalah cara bertanya jalan.', ask='Ace bertanya jalan. Pilih yang masuk ke kurung.', passage='エース：すみません、駅へは どう（　）\n　　　　いいですか。\nミコ：この 道を まっすぐです。'),
        soal('pilih', ['と', 'ので', 'のに', 'ても'], ['まがって'], '～と: kalau belok, tempatnya pasti kelihatan. Cocok untuk petunjuk jalan.', ask='Miko memberi petunjuk. Pilih yang masuk ke kurung.', passage='ミコ：右に まがる（　）、\n　　　病院が ありますよ。\nエース：ありがとうございます。'),
        soal('ungkapan', ['どのくらいですか', 'いくらですか', 'どなたですか'], ['くらい'], 'Dijawab 十分, jadi yang ditanya lamanya: どのくらいですか.', ask='Ace mau jalan kaki ke perpustakaan.', passage='エース：歩いて（　）。\nミコ：十分ぐらいです。'),
        soal('obrolan', ['Gedung putih', 'Toko bunga', 'Bank'], ['めじるし'], 'めじるしは はなやさんです: patokannya toko bunga.', ask='Miko memberi petunjuk ke rumahnya. Patokannya apa?', audio=[('ace', 'ミコさんの うちは どこですか。'), ('miko', 'おおどおりの ぎんこうを みぎに まがって ください。'), ('miko', 'めじるしは はなやさんです。その となりですよ。')]),
        soal('layanan', ['Lantai 1', 'Lantai 2', 'Lantai bawah tanah'], ['へんきゃく'], 'へんきゃくは にかいです. Lantai satu untuk meminjam.', ask='Ace di perpustakaan. Mengembalikan buku di lantai berapa?', audio=[('ace', 'すみません、ほんを かえしたいんですが。'), ('guide', 'あんないずを みて ください。いっかいは かりる ところです。'), ('guide', 'へんきゃくは にかいです。エレベーターを ごりようください。')]),
        soal('pengumuman', ['Gedungnya mau tutup', 'Gedungnya baru buka', 'Ada kebakaran'], ['しまります'], 'まもなく しまります: sebentar lagi tutup.', ask='Kamu dengar ini di gedung olahraga. Artinya apa?', audio=[('guide', 'ごりよう ありがとうございます。'), ('guide', 'まもなく しまります。'), ('guide', 'わすれものが ないように、おきを つけください。')]),
        soal('pesan', ['花屋の 前', '駅の 中', '店の うしろ'], ['みせ'], 'その 前に います: di depan toko bunga (花屋) tadi.', ask='Ada pesan dari Miko. Miko menunggu di mana?', passage='駅を 出て、左に 来て ください。\nほどうきょうの 下に 花屋が あります。\nその 前に います。'),
        soal('info', ['九時', '七時', '五時'], ['かいかん'], 'かいかん 九時: buka pukul 9.', ask='Kamu mau ke gedung ini pagi-pagi. Bukanya pukul berapa?', passage='かいかん　九時から 七時まで\nプール　　五時まで\n休み　　　水曜日'),
        soal('info', ['お金が いる', 'カードが いる', '予定が いる'], ['ゆうりょう'], 'ゆうりょう artinya berbayar, jadi perlu uang.', ask='Kamu mau menaruh sepeda di sini. Apa artinya?', passage='駅前 ちゅうりんじょう\nゆうりょう　一日 百円'),
    ],
    kucing='ace',
)
